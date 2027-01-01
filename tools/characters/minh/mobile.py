"""Bake Minh.blend to the little-endian mesh format used by both game renderers."""
import gzip
import json
from math import cos, pi, sin, sqrt
from pathlib import Path
import struct
import sys

import bpy
from mathutils import Euler, Matrix, Vector, kdtree
from mathutils.bvhtree import BVHTree


def srgb(x):
    return round(255 * (12.92*x if x < .0031308 else 1.055*x**(1/2.4)-.055))


def simplify(points, faces, target):
    """Collapse within a material. Never let a large surface eat a small feature."""
    mesh = bpy.data.meshes.new('piece')
    mesh.from_pydata(points, [], faces)
    mesh.update()
    obj = bpy.data.objects.new('bake', mesh)
    bpy.context.collection.objects.link(obj)
    if len(faces) > target:
        modifier = obj.modifiers.new('Reduce', 'DECIMATE')
        modifier.ratio = target / len(faces)
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    data = evaluated.to_mesh()
    data.calc_loop_triangles()
    vertices = [(v.co.copy(), v.normal.copy()) for v in data.vertices]
    triangles = [tuple(f.vertices) for f in data.loop_triangles]
    evaluated.to_mesh_clear()
    bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.meshes.remove(mesh)
    return vertices, triangles


def select(name, material, target, transform, keep=None):
    obj = bpy.data.objects[name]
    mesh = obj.data
    mesh.calc_loop_triangles()
    ids = {}
    faces = []
    for tri in mesh.loop_triangles:
        if mesh.materials[tri.material_index].name != material:
            continue
        faces.append(tuple(ids.setdefault(i, len(ids)) for i in tri.vertices))
    if not ids:
        raise ValueError((name, material))
    pos = [obj.matrix_world @ mesh.vertices[i].co for i in ids]
    if keep:
        # Filter connected details such as 48 raised ribs on the cap fold.
        parent = list(range(len(pos)))

        def root(i):
            while i != parent[i]:
                parent[i] = parent[parent[i]]
                i = parent[i]
            return i

        for i, j, k in faces:
            parent[root(i)] = parent[root(j)] = root(k)
        groups = {}
        for i in range(len(pos)):
            groups.setdefault(root(i), []).append(i)
        remap = {i: j for j, i in enumerate(i for g in groups.values() if keep(g) for i in g)}
        faces = [tuple(remap[i] for i in f) for f in faces if f[0] in remap]
        pos = [pos[i] for i in remap]
    points = [transform(*p) for p in pos]
    vertices, faces = simplify(points, faces, target)
    color = tuple(map(srgb, bpy.data.materials[material].diffuse_color[:3]))
    if material == 'Cheeks':
        # Recover the painted skin after decimation by sampling the original face.
        tree = kdtree.KDTree(len(pos))
        for i, p in zip(ids, points):
            tree.insert(p, i)
        tree.balance()
        blush = mesh.color_attributes['Blush'].data
        colors = [tuple(map(srgb, blush[tree.find(p)[1]].color[:3])) for p, n in vertices]
    else:
        colors = [color] * len(vertices)
    return [(p, n, c) for (p, n), c in zip(vertices, colors)], faces


head = {'Cheeks': 790, 'Espresso': 1050, 'Honey clay': 300, 'Apricot': 100,
        'Obsidian': 250, 'Light': 62, 'Sun-kissed': 134, 'Coffee': 112,
        'Persimmon': 470, 'Tangerine': 580, 'Linen': 76, 'Trim': 43}
scarf = {'Carmine': 225, 'Chili scarf': 490, 'Scarf trim': 72}
coat = {'Navy': 82, 'Pine canvas': 310, 'Juniper': 220, 'Trim': 38,
        'Buckle edge': 95, 'Antique brass': 80, 'Honey clay': 65}
pack = {'Saddle leather': 135, 'Cognac': 325, 'Waxed boots': 355,
        'Buckle edge': 120, 'Bedroll': 172}


def parts(name, palette, transform):
    for material, budget in palette.items():
        keep = (lambda g: len(g) > 500) if material == 'Tangerine' else None
        yield select(name, material, budget, transform, keep)


def bake(pieces, *, studio=False):
    vertices, faces = [], []
    for points, triangles in pieces:
        offset = len(vertices)
        faces.extend(tuple(i+offset for i in t) for t in triangles)
        vertices.extend(points)
    tree = BVHTree.FromPolygons([p for p,n,c in vertices], faces, all_triangles=True)
    rounded = [Vector([round(1000*q) for q in p]) for p,n,c in vertices]
    ids, indices = {}, bytearray()
    for f in faces:
        a, b, c = (rounded[i] for i in f)
        if (b-a).cross(c-a).length_squared > 0:
            indices.extend(struct.pack('<HHH', *(ids.setdefault(i, len(ids)) for i in f)))
    buf = bytearray()
    for i in ids:
        p, n, color = vertices[i]
        if n.length < .5:
            raise ValueError(f'bad normal at {p}')
        # Same local occlusion as meshlib.finish, in the renderer's Y-up frame.
        u = n.orthogonal().normalized()
        v = u.cross(n)
        occ = 0.
        for j in range(12):
            h = (j+.5)/12
            ray = n*sqrt(1-h) + (u*cos(2.4*j)+v*sin(2.4*j))*sqrt(h)
            d = tree.ray_cast(p+n*.003, ray, .13)[3]
            if d is not None:
                occ += 1-d/.13
        if studio:
            # Simulate soft bounce from the ground and a warm fill on upward
            # surfaces. The game's moving sun and lamps still shade these colours.
            light = .5 + .5*n.y
            color = [min(255, c*(1.03+.13*light) + (2+5*light)*tint)
                     for c,tint in zip(color,(1.0,1.06,1.18))]
        buf.extend(struct.pack('<hhhbbbBBB', *map(int, rounded[i]), *(round(x*127) for x in n),
                               *(round(ch*(1-.44*occ/12)) for ch in color)))
    return len(ids), len(indices)//6, buf + indices


def portrait():
    def frame(x, y, z):
        return 1.98*x, 1.98*z-1.638, -1.98*y
    yield from parts('Head', head, frame)
    yield from parts('Scarf', scarf, frame)
    yield from parts('Body', coat, frame)
    yield from parts('Pack', pack, frame)


# The source arms are sculpted in a fixed pose. Rebuild the sleeve and trouser
# tubes around the existing IK axes. Only the palms and shoes keep their pose.
def tube(material, rings, segments=12):
    points, triangles = [], []
    for k, (x, radius) in enumerate(rings):
        for i in range(segments):
            angle = 2*pi*i/segments
            points.append((x, radius*cos(angle), radius*sin(angle)))
            if k:
                a = (k-1)*segments + i
                b = (k-1)*segments + (i+1)%segments
                triangles.extend([(a, b, b+segments), (a, b+segments, a+segments)])
    end = len(points)-segments
    for i in range(1, segments-1):
        triangles.extend([(0, i+1, i), (end, end+i, end+i+1)])
    vertices, triangles = simplify(points, triangles, len(triangles))
    color = tuple(map(srgb, bpy.data.materials[material].diffuse_color[:3]))
    # Bake a shallow crease where two links meet (not a lighting direction).
    lo, hi = rings[0][0], rings[-1][0]
    def shade(x):
        seam = abs(2*(x-lo)/(hi-lo)-1)**3
        return tuple(round((c+3)*(1-.21*seam)) for c in color)
    return [(p, n, shade(p.x)) for p, n in vertices], triangles


def move(piece, rot, offset=(0,0,0)):
    return [(rot @ p + Vector(offset), rot @ n, c) for p,n,c in piece[0]], piece[1]


def mobile():
    # The head rotates around the neck. Clothes and straps share the coat origin.
    def jacket(x, y, z):
        return x, z, -y

    def face(x, y, z):
        return x, z-1.30, -y

    # Decimate the 48 individual ribs separately from the fold underneath.
    # Otherwise they collapse before the larger surfaces lose any detail.
    detail = {**head, 'Cheeks': 1100, 'Espresso': 1250, 'Persimmon': 890,
              'Chestnut': 252, 'Stubble': 780, 'Coffee': 188, 'Tangerine': 765}
    def knit():
        ribs, faces = select('Head', 'Tangerine', 1120, face, lambda g: len(g) < 500)
        return [(p, n, (245, 142, 70)) for p, n, _ in ribs], faces
    yield 'farmer', [*parts('Head', detail, face), knit()]
    yield 'torso', [*parts('Body', {**coat, 'Pine canvas': 395, 'Buckle edge': 160,
                                    'Antique brass': 135}, jacket),
                    *parts('Scarf', {**scarf, 'Chili scarf': 624}, jacket)]
    yield 'minhPack', parts('Pack', {**pack, 'Olive welt': 190}, jacket)
    yield 'sleeve', [tube('Pine canvas', [(-.21,.042),(-.11,.101),(.06,.121),(.46,.117),
                                         (.78,.105),(.99,.104),(1.18,.064)])]
    yield 'minhCuff', [
        tube('Pine canvas', [(-.21,.045),(-.09,.095),(.2,.109),(.44,.102),(.52,.107),(.78,.086)]),
        tube('Juniper', [(.51,.094),(.56,.112),(.77,.11),(.85,.098)]),
        tube('Pine canvas', [(.77,.106),(.79,.112),(.83,.109),(.84,.092)]),
        move(tube('Buckle edge', [(0,.019),(.011,.021),(.018,.014)], 8),
             Matrix.Rotation(pi/2, 3, 'Z'), (.665,.104,0))]
    for side, (x0,y0,z0) in [('R',(-.418,-.444,2.17)), ('L',(.706,-.257,1.648))]:
        def palm(x, y, z):
            return ((x-.45*x0)*1.55, (z-.45*z0)*1.48, -(y-.45*y0)*1.5)
        yield 'minhGrip'+side, [select('Arm.'+side, 'Honey clay', 444, palm)]

    def sole(x,y,z):
        # Undo Leg.L's toe-out. The walking rig points the boot along local X.
        x, y, z = Matrix.Rotation(-.245, 3, 'Z') @ Vector((x-.378*.45,y-.094*.45,z))
        return -y, (z-.003375)*.82-.164, -x
    shoe = list(parts('Leg.L', {'Tread': 156, 'Saddle leather': 128, 'Waxed boots': 153,
                                'Flax stitch': 128, 'Antique brass': 55}, sole))
    down = Matrix.Rotation(-pi/2, 3, 'Z')
    thigh = move(tube('Navy', [(-.045,.059),(.016,.106),(.075,.124),(.15,.12),
                              (.174,.115),(.204,.061)]), down)
    shin = [move(tube('Navy', [(-.032,.067),(-.01,.114),(.046,.126),(.071,.111),
                              (.086,.121),(.125,.106),(.145,.085)]), down),
            move(tube('Denim cuffs', [(.098,.113),(.103,.131),(.132,.133),(.139,.124),
                                      (.14,.107)]), down)]
    yield 'minhThigh', [thigh]
    yield 'minhShin', shin
    yield 'minhBoot', shoe
    # Two rigid pieces for sitting. No head, pack or hands in either block.
    front = Matrix.Rotation(-pi/2, 3, 'Y')
    pants, boots = [], []
    for side in (-1,1):
        pants.append(move(thigh, front @ Matrix.Rotation(1.38, 3, 'Z'), (.16*side,.389,.133)))
        pants.extend(move(piece, front, (.16*side,.314,.32)) for piece in shin)
        boots.extend(move(piece, front, (.16*side,.164,.32)) for piece in shoe)
    yield 'angler', pants
    yield 'seated', boots

    # A downward view only needs the jacket below the chest. Keep the
    # buttons and pockets but sweep the upper cloth back under the eye.
    def hem(x, y, z):
        return x, z, -y-.21-1.28*(z-.67)
    cloth = {k:v for k,v in coat.items() if k not in ('Honey clay', 'Navy')}
    yield 'minhHem', parts('Body', cloth, hem)

    undo = Euler((-.12,.247,.075)).to_matrix().transposed()
    def handset(x,y,z):
        x, y, z = undo @ (Vector((x,y,z))/.45 - Vector((.681,-.374,1.719)))
        return x*.89, z*.89, -y*.89
    yield 'minhRadio', parts('Radio', {'Graphite': 118, 'Radio': 119, 'Grille': 89,
                                      'Antique brass': 44, 'Scarf trim': 36}, handset)


def rebuild(raw, specs, out, mode='mobile'):
    models = {}
    cursor = 0
    for name, start, nv, nf in specs:
        assert start == cursor and name not in models, name
        cursor += nv*12 + nf*6
        models[name] = nv, nf, raw[start:cursor]
    assert cursor == len(raw)
    replace = meshes(mode)
    # Keep the radio last even when upgrading the old thirteen-part pack.
    if 'minhRadio' in replace:
        models.pop('minhRadio', None)
    models.update(replace)
    data, index = bytearray(), []
    for name, (nv, nf, block) in models.items():
        if name in replace:
            print(name, nv, nf, len(block))
        assert 0 < nv < 65536 and nf > 0 and len(block) == nv*12 + nf*6, name
        assert max(i for f in struct.iter_unpack('<HHH', block[nv*12:]) for i in f) < nv, name
        index.append([name, len(data), nv, nf])
        data.extend(block)
    remaining = 4340000 - 65536 - len(data)
    if remaining < 0:
        raise ValueError(f'{list(replace)} exceed lodgeBase by {-remaining} bytes')
    binary = gzip.compress(bytes(data), compresslevel=9, mtime=0)
    print(f'raw={len(data)}, gzip={len(binary)}, free={remaining}')
    out.mkdir(parents=True, exist_ok=True)
    (out/'village.bin.gz').write_bytes(binary)
    (out/'models.json').write_text(json.dumps(index))


def meshes(mode):
    bpy.ops.wm.open_mainfile(filepath=str(Path(__file__).with_name('Minh.blend')),
                             load_ui=False, use_scripts=False)
    if mode == 'portrait':
        result = {'farmer': bake(portrait())}
    elif mode == 'mobile':
        result = {name: bake(pieces, studio=True) for name, pieces in mobile()}
    else:
        raise ValueError('Expected portrait or mobile')
    return result


if __name__ == '__main__':
    src, dest, mode = sys.argv[sys.argv.index('--') + 1:]
    if Path(src).resolve() == Path(dest).resolve():
        raise ValueError('Choose a staging directory')
    raw = gzip.decompress((Path(src)/'village.bin.gz').read_bytes())
    specs = json.loads((Path(src)/'models.json').read_text())
    rebuild(raw, specs, Path(dest), mode)
