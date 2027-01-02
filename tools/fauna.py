"""Bake openly licensed animal scans and sculpts into dist/fauna.bin.gz.

Each source keeps its own photographed hide. Colours move from the texture to
the vertices, so the pack uses the same 12-byte vertices as wilds.bin.gz and
needs no extra image in the browser. Credits are in README.md.

    blender -b --factory-startup -P tools/fauna.py -- <folder of .glb files>

The folder holds <Objaverse uid>.glb for every uid below, from
https://huggingface.co/datasets/allenai/objaverse
"""
import bpy, bmesh, gzip, json, os, struct, sys
import numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree

source = os.path.abspath(sys.argv[sys.argv.index('--')+1])
here = os.path.dirname(os.path.abspath(__file__))
table, payload = [], bytearray()

def photo(mat, k):
    """The colour image behind the surface, averaged k by k, or a flat tint."""
    todo = [n for n in mat.node_tree.nodes if n.type == 'OUTPUT_MATERIAL']
    flat = np.array([.03, .03, .03])
    while todo:
        n = todo.pop(0)
        if n.type == 'TEX_IMAGE':
            w, h = n.image.size
            p = np.array(n.image.pixels[:], np.float32).reshape(h, w, 4)[:h//k*k, :w//k*k, :3]
            return p.reshape(h//k, k, w//k, k, 3).mean((1, 3))
        names = ['Base Color'] if n.type == 'BSDF_PRINCIPLED' else [s.name for s in n.inputs]
        for s in n.inputs:
            if s.name in names:
                todo += [l.from_node for l in s.links]
                if n.type == 'BSDF_PRINCIPLED' and not s.links:
                    flat = np.array(s.default_value[:3])**(1/2.2)
    return flat

def load(uid, frame=None, skip=(), blur=4):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f'{source}/{uid}.glb')
    if frame is not None:
        bpy.context.scene.frame_set(frame)
    graph = bpy.context.evaluated_depsgraph_get()
    points, paint, faces, n = [], [], [], 0
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or o.name.startswith('Icosphere') or any(s in m.name for m in o.data.materials if m for s in skip):
            continue
        m = o.evaluated_get(graph).to_mesh()
        m.calc_loop_triangles()
        co = np.empty(len(m.vertices)*3, np.float32); m.vertices.foreach_get('co', co)
        world = np.array(o.matrix_world)
        co = co.reshape(-1, 3)@world[:3, :3].T+world[:3, 3]
        corner = np.empty(len(m.loops), np.int32); m.loops.foreach_get('vertex_index', corner)
        tri = np.empty(len(m.loop_triangles)*3, np.int32); m.loop_triangles.foreach_get('vertices', tri)
        if np.linalg.det(world[:3, :3]) < 0:
            tri = tri.reshape(-1, 3)[:, ::-1].ravel()
        img = photo(o.data.materials[0], blur) if o.data.materials else np.array([.5, .5, .5])
        if img.ndim == 3 and m.uv_layers:
            uv = np.empty(len(m.loops)*2, np.float32); m.uv_layers.active.data.foreach_get('uv', uv)
            uv = uv.reshape(-1, 2)%1
            h, w = img.shape[:2]
            rgb = img[(uv[:, 1]*(h-1)).astype(int), (uv[:, 0]*(w-1)).astype(int)]
        else:
            rgb = np.tile(img if img.ndim == 1 else img.mean((0, 1)), (len(corner), 1))
        total, count = np.zeros((len(co), 3)), np.zeros(len(co))
        np.add.at(total, corner, rgb); np.add.at(count, corner, 1)
        points.append(co); paint.append(total/np.maximum(count, 1)[:, None]); faces.append(tri.reshape(-1, 3)+n)
        n += len(co)
    return np.concatenate(points), np.concatenate(paint), np.concatenate(faces)

def stand(model, nose, axis, size, along, grounded):
    """Turn the nose towards +Z or +X in game space and fit one dimension."""
    p, paint, faces = model
    f, up = Vector(nose).normalized(), Vector((0, 0, 1))
    m = np.array([up.cross(f), up, f] if axis == 'z' else [f, up, f.cross(up)])
    p = p@m.T
    lo, hi = p.min(0), p.max(0)
    k = size/(hi-lo)[along]
    mid = (lo+hi)/2
    if grounded: mid[1] = lo[1]
    return (p-mid)*k, paint, faces

def crop(model, keep):
    p, paint, faces = model
    faces = faces[keep(p)[faces].all(1)]
    used = np.unique(faces)
    slot = np.zeros(len(p), int); slot[used] = np.arange(len(used))
    return p[used], paint[used], slot[faces]

def export(name, model, budget, tint=None, close=False):
    p, paint, faces = model
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(p.tolist(), [], faces.tolist())
    if close:
        b = bmesh.new(); b.from_mesh(mesh); bmesh.ops.remove_doubles(b, verts=b.verts, dist=2e-4)
        bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=60)
        bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(mesh); b.free()
    o = bpy.data.objects.new(name, mesh); bpy.context.scene.collection.objects.link(o)
    weld = o.modifiers.new('Weld', 'WELD'); weld.merge_threshold = float(np.ptp(p, 0).max())*2e-4
    graph = bpy.context.evaluated_depsgraph_get()
    have = len(o.evaluated_get(graph).data.polygons)
    if have > budget:
        cut = o.modifiers.new('Cut', 'DECIMATE'); cut.ratio = budget/have; cut.use_collapse_triangulate = True
    graph.update()
    out = o.evaluated_get(graph).data; out.calc_loop_triangles()
    tree = KDTree(len(p))
    for i, q in enumerate(p): tree.insert(q, i)
    tree.balance()
    near = max(1, min(60, round(len(p)/len(out.vertices))))
    table.append([name, len(payload), len(out.vertices), len(out.loop_triangles)])
    for v in out.vertices:
        found = [i for _, i, _ in tree.find_n(v.co, near)]
        rgb = paint[found].mean(0)
        if tint: rgb = tint(np.array(v.co), rgb)
        payload.extend(struct.pack('<hhhbbbBBB', *[round(a*1000) for a in v.co], *[round(a*127) for a in v.normal],
                                   *[round(float(min(1, max(0, c)))*255) for c in rgb]))
    for t in out.loop_triangles: payload.extend(struct.pack('<HHH', *t.vertices))
    box = np.array([v.co for v in out.vertices])
    print('MODEL', name, len(out.vertices), len(out.loop_triangles), box.min(0).round(2), box.max(0).round(2))

# --- Hoofed animals and the fox stand on y = 0 and look along +Z -----------
stag = stand(load('c7088245fe4e49a6b3a3bbe01c479b2d'), (0, -1, 0), 'z', 1.98, 1, True)
export('wildStag', stag, 5200)
# The doe is the same animal without antlers, the fawn a smaller, shorter doe.
doe = crop(stag, lambda p: (p[:, 1] < 1.463) | (p[:, 1] < 1.517) & (abs(p[:, 0]) < .111))
doe = (doe[0]*.9, doe[1], doe[2])
export('wildDoe', doe, 4200, close=True)
fawn = doe[0].copy(); fawn[:, 2] *= .82
export('wildFawn', (fawn*.62, np.clip(doe[1]*1.06, 0, 1), doe[2]), 3000, close=True)
# What the feeding pack leaves: the doe on her side, opened at the flank.
side = doe[0][:, [1, 0, 2]]*[1, -1, 1]; side[:, 0] -= .62; side[:, 1] -= side[:, 1].min()
def wound(q, rgb):
    k = max(0, 1-np.linalg.norm((q-[-.02, .24, -.05])/[.2, .3, .3]))
    return rgb*(1-.25)*(1-k)+np.array([.32, .05, .04])*k
export('wildCarcass', (side, doe[1], doe[2]), 2600, wound, True)
export('wildGoat', stand(load('2624ac2ce2364930ba2d5f70eb7aa1ea'), (0, -1, 0), 'z', 1.16, 1, True), 4600)
export('wildBoar', stand(load('fdd9a3b960994ee3938f3ae45c2bcb37'), (0, -1, 0), 'z', .88, 1, True), 4100, lambda q, rgb: rgb*1.45)
export('wildFox', stand(load('215b317cabfa42c48fad08d8b9a8fb8d'), (0, -1, 0), 'z', .66, 1, True), 4600)
# --- Birds glide with open wings. The shader bends them from the shoulder --
export('eagleBody', stand(load('9f25e7c83840435396225970ba47b75e'), (0, -1, 0), 'z', 3.1, 0, False), 6500)
export('birdBody', stand(load('dc42ffc81c86480e9e7f7752fa134174', 96), (1, 0, 0), 'z', 1.45, 0, False), 2600)
# --- Water: the carp looks along +Z, sea animals along +X -------------------
export('riverFish', stand(load('744c5a1c3a4d4a73aeed6c19fa94c4a0', skip=('Material.001',), blur=1), (-1, 0, 0), 'z', .86, 2, False), 3400, lambda q, rgb: rgb*1.3)
export('dolphin', stand(load('2ec20f15b08c4c2fb16e4df5d837b893', 1), (0, -1, 0), 'x', 2.3, 0, False), 4200)
export('whale', stand(load('f4912be9163a4f45b2480df8ccb8b2c6', 1), (-1, 0, 0), 'x', 5.4, 0, False), 6000)
export('seaTurtle', stand(load('442372b7f02b4730882d41d959726156', 1), (0, -1, 0), 'x', 1.24, 0, False), 4200)

index = json.dumps(table, separators=(',', ':')).encode()
index += b' '*(-len(index) % 4)
out = os.path.join(here, '..', 'dist', 'fauna.bin.gz')
with open(out, 'wb') as file:
    file.write(gzip.compress(struct.pack('<I', len(index))+index+payload, 9, mtime=0))
print('PACK', os.path.getsize(out))
