"""Blender -b --factory-startup --disable-autoexec -P tools/camp.py -- /path/to/assets
Poly Haven 1k glTFs under ID/ID.gltf and 1k diffuse JPEGs under ID/map.jpg.
Retain UV seams through decimation. Pack two 9-bit UVs and a 6-bit texture
layer in the three paint bytes of the existing wildlife mesh format.
"""
import bpy, gzip, json, struct, sys
from pathlib import Path
import numpy as np

root = Path(sys.argv[sys.argv.index('--')+1]).resolve()
dist = Path(__file__).resolve().parents[1]/'dist'
table, body, layers = [], bytearray(), []
size = 512

def photo(path):
    image = bpy.data.images.load(str(path))
    image.scale(size, size)
    data = np.empty(size*size*4, np.float32)
    image.pixels.foreach_get(data)
    layers.append(data.reshape(size, size, 4)[::-1])
    bpy.data.images.remove(image)

for name in ('rusty_corrugated_iron', 'factory_brick', 'weathered_brown_planks',
             'muddy_tracks', 'dirt_floor', 'rough_plaster_brick_02', 'rusty_painted_metal'):
    photo(root/name/'map.jpg')

def bake(name, budget):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    folder = root/name
    bpy.ops.import_scene.gltf(filepath=str(folder/(name+'.gltf')))
    photos, vertices, faces = {}, {}, []
    objects = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    count = sum(len(o.data.polygons) for o in objects)
    for obj in objects:
        if count > budget:
            cut = obj.modifiers.new('Reduce', 'DECIMATE')
            cut.ratio = budget/count
        mesh = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        mesh.transform(obj.matrix_world)
        mesh.calc_loop_triangles()
        uv = mesh.uv_layers.active.data
        for tri in mesh.loop_triangles:
            mat = mesh.materials[tri.material_index]
            if mat not in photos:
                photos[mat] = len(layers)
                tex = next(n.image for n in mat.node_tree.nodes if n.type == 'TEX_IMAGE' and '_diff' in n.image.name)
                photo(folder/'textures'/Path(tex.filepath).name)
            for i in tri.loops:
                v = mesh.vertices[mesh.loops[i].vertex_index]
                x, y, z = v.co
                a, b, c = mesh.corner_normals[i].vector
                u, t = [round(min(1, max(0, s))*511) for s in uv[i].uv]
                key = (x, z, -y, round(a*127), round(c*127), round(-b*127), u, t, photos[mat])
                faces.append(vertices.setdefault(key, len(vertices)))
    points = np.array(list(vertices))[:, :3]
    low, high = points.min(0), points.max(0)
    origin = (low+high)/2
    origin[1] = low[1]
    assert len(vertices) <= 65535 and len(layers) < 64
    table.append([name, len(body), len(vertices), len(faces)//3])
    for pos, (_, _, _, a, b, c, u, v, layer) in zip(points-origin, vertices):
        body.extend(struct.pack('<hhhbbbBBB', *np.rint(pos*1000).astype(int), a, b, c,
                                u & 255, v & 255, layer*4+(u >> 8)+2*(v >> 8)))
    body.extend(np.array(faces, '<u2').tobytes())
    print('MESH', name, len(vertices), len(faces)//3, (high-low).round(3))

for name, budget in [('old_tyre', 1800), ('barrel_03', 1600), ('metal_jerrycan', 1600),
    ('covered_car', 7800), ('old_drill_press', 3200), ('tool_cart', 3200),
    ('metal_toolbox', 2000), ('pot_enamel_01', 1800), ('wooden_picnic_table', 4000),
    ('wooden_crate_02', 2400), ('compost_bag_02', 1600), ('wooden_bucket_01', 1600),
    ('wicker_basket_01', 2000), ('stone_fire_pit', 3200), ('wooden_ladder_02', 1800)]:
    bake(name, budget)

index = json.dumps(table, separators=(',', ':')).encode()
index += b' '*(-len(index) % 4)
(dist/'camp.bin.gz').write_bytes(gzip.compress(struct.pack('<I', len(index))+index+body, 9, mtime=0))
strip = bpy.data.images.new('Camp', width=size, height=size*len(layers), alpha=False)
strip.pixels.foreach_set(np.concatenate(layers[::-1]).ravel())
settings = bpy.context.scene.render.image_settings
settings.file_format = 'WEBP'
settings.quality = 85
bpy.context.scene.view_settings.view_transform = 'Standard'
strip.save_render(str(dist/'camp.webp'))
print('PACK', sum((dist/p).stat().st_size for p in ['camp.bin.gz', 'camp.webp']))
