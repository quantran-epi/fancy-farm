"""Bake Minh.blend to the little-endian mesh format used by both game renderers."""
import gzip
import json
from math import cos, sin, sqrt
from pathlib import Path
import struct
import sys

import bpy
from mathutils import Vector, kdtree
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


def bake(pieces):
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


def rebuild(source, out, replace):
    raw = gzip.decompress((source/'village.bin.gz').read_bytes())
    specs = json.loads((source/'models.json').read_text())
    models = {}
    cursor = 0
    for name, start, nv, nf in specs:
        assert start == cursor and name not in models, name
        cursor += nv*12 + nf*6
        models[name] = nv, nf, raw[start:cursor]
    assert cursor == len(raw)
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


if __name__ == '__main__':
    src, dest, mode = sys.argv[sys.argv.index('--') + 1:]
    if Path(src).resolve() == Path(dest).resolve():
        raise ValueError('Choose a staging directory')
    bpy.ops.wm.open_mainfile(filepath=str(Path(__file__).with_name('Minh.blend')),
                             load_ui=False, use_scripts=False)
    assert mode == 'portrait'
    rebuild(Path(src), Path(dest), {'farmer': bake(portrait())})
