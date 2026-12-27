"""Build small, vertex-painted models for the distant view from Village.blend.
Run blender -b Village.blend --python-exit-code 1 -P tools/distance.py.
"""
import sys,os,gzip,json,struct
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from reduce_mesh import append_variants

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
append_variants(budget,payload,table)
print(len(table),'models',len(payload),'bytes')
assert len(payload) <= 240000
index = json.dumps(table,separators=(',',':')).encode()
index += b' '*(-len(index)%4)
with open('dist/distance.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+payload,compresslevel=8,mtime=0))
