"""Build small, vertex-painted models for the distant view from Village.blend.
Run blender -b Village.blend --python-exit-code 1 -P tools/distance.py.
"""
import bpy, gzip, json, math, struct
from mathutils import Vector

budget = {
    'tree':210, 'fir':142, 'oak':220, 'cherry':225, 'daisy':112, 'bush':100, 'rose':155,
    'sunflower':235, 'grass':24, 'fence':140, 'grain':132, 'stockWall':190,
    'rimGear':222, 'stopBar':110, 'rimLink':124, 'ram':92, 'net':168, 'lamp':165,
    'boot':78, 'cow':720, 'cowEat':720, 'hen':255, 'henEat':255,
    'plot':292, 'watered':292, 'tomato':165, 'carrot':145, 'berry':150, 'pumpkin':132,
    'cabbage':151, 'shoe':30
}
for name, count, faces in [('basalt',3,430),('crag',4,545),('scout',4,310),('walker',3,218)]:
    for i in range(count):
        budget[name+str(i)] = faces

payload = bytearray()
table = []
graph = bpy.context.evaluated_depsgraph_get()
for name, faces in budget.items():
    source = bpy.data.objects[name]
    modifier = source.modifiers.new('Distant view', 'DECIMATE')
    modifier.ratio = faces/len(source.data.polygons)
    modifier.use_collapse_triangulate = True
    graph.update()
    mesh = source.evaluated_get(graph).data
    mesh.calc_loop_triangles()
    paint = mesh.color_attributes['Paint'].data
    table.append(['far_'+name,len(payload),len(mesh.vertices),len(mesh.loop_triangles)])
    for i, vert in enumerate(mesh.vertices):
        p = vert.co
        n = vert.normal if vert.normal.length_squared > .01 else Vector((0,0,1))
        rgb = [round(max(0,min(1,c))*255) for c in paint[i].color_srgb[:3]]
        payload.extend(struct.pack('<hhhbbbBBB',*[round(a*1000) for a in (p.x,p.z,-p.y)],
                                   *[round(a*127) for a in (n.x,n.z,-n.y)],*rgb))
    for tri in mesh.loop_triangles:
        payload.extend(struct.pack('<HHH',*tri.vertices))
    source.modifiers.remove(modifier)
print(len(table),'models',len(payload),'bytes')
assert len(payload) <= 450000
index = json.dumps(table,separators=(',',':')).encode()
index += b' '*(-len(index)%4)
with open('dist/distance.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+payload,compresslevel=8,mtime=0))
