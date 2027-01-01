"""Bake Minh.blend to the little-endian mesh format used by both game renderers.

`mobile` refreshes the light parts inside village.bin.gz. `close` writes the same
parts, on the same joints, to minh-cast.bin.gz for WebGL.
"""
import gzip
import json
from math import cos, pi, sin, sqrt
from pathlib import Path
import struct
import sys

import bpy
from mathutils import Euler, Matrix, Vector, kdtree, noise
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
    original = faces
    vertices, faces = simplify(points, faces, target)
    color = tuple(map(srgb, bpy.data.materials[material].diffuse_color[:3]))
    # Borrow the sculpt's own normals. Collapsed triangles lose the fine creases
    # and can leave a vertex without any normal at all.
    normals = kdtree.KDTree(len(pos))
    source = bpy.data.meshes.new('normals')
    source.from_pydata(points, [], original)
    for v in source.vertices:
        normals.insert(v.co, v.index)
    normals.balance()
    own, sculpt = (.35, 1) if CLOSE else (1, .5)
    vertices = [(p, (source.vertices[normals.find(p)[1]].normal*sculpt+n*own).normalized())
                for p, n in vertices]
    bpy.data.meshes.remove(source)
    if material.startswith('Cheeks'):
        # Recover the painted skin after decimation by sampling the original face.
        tree = kdtree.KDTree(len(pos))
        for i, p in zip(ids, points):
            tree.insert(p, i)
        tree.balance()
        blush = mesh.color_attributes['Blush'].data
        # One vertex covers many painted flecks, so average them into a soft shadow.
        def tone(p):
            near = [blush[i].color for _, i, _ in tree.find_n(p, 60 if CLOSE else 24)]
            return tuple(srgb(sum(c[k] for c in near)/len(near)) for k in range(3))
        colors = [tone(p) for p, n in vertices]
    else:
        colors = [color] * len(vertices)
    return [(p, n, mottle(p, c, material)) for (p, n), c in zip(vertices, colors)], faces


CLOSE = False
# The game's sky is bluer than the studio. Warm these dyes so they match the render.
dyes = {'Pine canvas': (46, 75, 57), 'Juniper': (63, 97, 75), 'Navy': (42, 49, 61)}
plain = {'Obsidian', 'Sclera', 'Light', 'Buckle edge', 'Antique brass', 'Grille', 'Radio'}


def mottle(p, color, material):
    """Uneven pigment, as in the source clay."""
    if material in plain:
        return color
    if CLOSE and material in dyes:
        base = tuple(map(srgb, bpy.data.materials[material].diffuse_color[:3]))
        color = tuple(c*d/b for c, d, b in zip(color, dyes[material], base))
    q = Vector(p)
    if material.startswith(('Cheeks', 'Honey clay')):
        k = 1 + .035*noise.noise(q*9)
    else:
        k = 1.05 + .09*noise.noise(q*9) + .05*noise.noise(q*31)
    return tuple(min(255, max(0, c*k)) for c in color)


head = {'Cheeks': 1400, 'Espresso': 1350, 'Honey clay': 260, 'Obsidian': 120,
        'Sclera': 150, 'Light': 24, 'Coffee': 110, 'Persimmon': 1230,
        'Tangerine': 1550, 'Linen': 60, 'Trim': 90}
scarf = {'Carmine': 330, 'Chili scarf': 620, 'Scarf trim': 72}
coat = {'Navy': 82, 'Pine canvas': 560, 'Juniper': 300, 'Trim': 30,
        'Buckle edge': 95, 'Antique brass': 80, 'Honey clay': 65}
pack = {'Saddle leather': 135, 'Cognac': 325, 'Waxed boots': 355,
        'Buckle edge': 120, 'Bedroll': 172}


def parts(name, palette, transform):
    for material, budget in palette.items():
        yield select(name, material, budget*(rich.get(material, 5) if CLOSE else 1), transform)


# Extra density for WebGL goes where the eye lands: face, hair, knit and folds.
rich = {'Cheeks': 9, 'Espresso': 7, 'Honey clay': 8, 'Persimmon': 10, 'Tangerine': 9,
        'Chili scarf': 12, 'Carmine': 12, 'Pine canvas': 18, 'Juniper': 12, 'Light': 3}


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
        if studio and not CLOSE:
            # Simulate soft bounce from the ground and a warm fill on upward
            # surfaces. The game's moving sun and lamps still shade these colours.
            light = .5 + .5*n.y
            color = [min(255, c*(1.03+.13*light) + (2+5*light)*tint)
                     for c,tint in zip(color,(1.0,1.06,1.18))]
        buf.extend(struct.pack('<hhhbbbBBB', *map(int, rounded[i]), *(round(x*127) for x in n),
                               *(round(ch*(1-k*occ/12)) for ch, k in
                                 zip(color, (.44,)*3 if not CLOSE else
                                                  (.34, .54, .62) if color[1] > 110 else (.20, .30, .36)))))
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
def tube(material, rings, segments=12, seed=0):
    if CLOSE and segments > 8:
        # Resample the same silhouette and press creases into it, deepest at
        # both ends where the cloth bunches around a joint.
        n, span, old, segments = 46, rings[-1][0]-rings[0][0], rings, 48
        rings = []
        for k in range(n+1):
            x = old[0][0] + span*(k/n)
            j = next(j for j in range(1, len(old)) if x <= old[j][0]+1e-6)
            (x0, r0), (x1, r1) = old[j-1], old[j]
            t = (x-x0)/(x1-x0)
            rings.append((x, r0+(r1-r0)*t*t*(3-2*t)))
    points, triangles = [], []
    for k, (x, base) in enumerate(rings):
        for i in range(segments):
            angle = 2*pi*i/segments
            radius = base
            if CLOSE and segments > 8:
                u = k/(len(rings)-1)
                bunch = .35 + 1.0*abs(2*u-1)**1.6
                crease = 1-2.1*abs(noise.noise((u*7+.35*sin(angle), 1.1*cos(angle)+seed, 1.1*sin(angle))))
                radius *= 1 + .085*bunch*crease*min(1, 8*u, 8*(1-u)) + .02*noise.noise((u*3, 2*cos(angle), 2*sin(angle)))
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
    return [(p, n, mottle(p, shade(p.x), material)) for p, n in vertices], triangles


def move(piece, rot, offset=(0,0,0)):
    return [(rot @ p + Vector(offset), rot @ n, c) for p,n,c in piece[0]], piece[1]


def mobile():
    # The head rotates around the neck. Clothes and straps share the coat origin.
    def jacket(x, y, z):
        return x, z, -y

    def face(x, y, z):
        return x, z-1.30, -y

    extra = {'Flax stitch': 400} if CLOSE else {}
    yield 'farmer', parts('Head', {**head, **extra}, face)
    yield 'torso', [*parts('Body', {**coat, **extra, 'Buckle edge': 130,
                                    'Antique brass': 110}, jacket),
                    *parts('Scarf', scarf, jacket)]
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
        yield 'minhGrip'+side, [select('Arm.'+side, 'Honey clay', 6500 if CLOSE else 620, palm)]

    def sole(x,y,z):
        # Undo Leg.L's toe-out. The walking rig points the boot along local X.
        x, y, z = Matrix.Rotation(-.245, 3, 'Z') @ Vector((x-.378*.45,y-.094*.45,z))
        return -y, (z-.003375)*.82-.164, -x
    shoe = list(parts('Leg.L', {'Tread': 170, 'Saddle leather': 90, 'Waxed boots': 260,
                                'Flax stitch': 110, 'Antique brass': 48}, sole))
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
    cloth = {k:v for k,v in {**coat, **extra}.items() if k not in ('Honey clay', 'Navy')}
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


def pack_close(out):
    """Same container as tools/characters/cast, loaded after the first frame."""
    pack(out/'minh-cast.bin.gz', {'npcMinh' + name.removeprefix('minh').capitalize(): part
                                  for name, part in meshes('close').items()})


def pack(path, parts):
    index, data = [], bytearray()
    for key, (nv, nf, block) in parts.items():
        print(key, nv, nf)
        assert 0 < nv < 65536, key
        index.append([key, len(data), nv, nf])
        data.extend(block)
    spec = json.dumps(index, separators=(',', ':')).encode()
    spec += b' '*(len(spec) % 2)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(
        gzip.compress(struct.pack('<I', len(spec))+spec+data, compresslevel=9, mtime=0))


def meshes(mode):
    global CLOSE
    CLOSE = mode == 'close'
    bpy.ops.wm.open_mainfile(filepath=str(Path(__file__).with_name('Minh.blend')),
                             load_ui=False, use_scripts=False)
    if mode == 'portrait':
        result = {'farmer': bake(portrait())}
    elif mode in ('mobile', 'close'):
        result = {name: bake(pieces, studio=True) for name, pieces in mobile()}
    else:
        raise ValueError('Expected portrait or mobile')
    return result


if __name__ == '__main__':
    src, dest, mode = sys.argv[sys.argv.index('--') + 1:]
    if Path(src).resolve() == Path(dest).resolve():
        raise ValueError('Choose a staging directory')
    if mode == 'close':
        pack_close(Path(dest))
        sys.exit()
    raw = gzip.decompress((Path(src)/'village.bin.gz').read_bytes())
    specs = json.loads((Path(src)/'models.json').read_text())
    rebuild(raw, specs, Path(dest), mode)
