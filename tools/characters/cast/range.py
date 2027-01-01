"""Rebuild a small, complete copy of the current character rigs for wide shots."""
import gzip
import json
import struct
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from reduce_mesh import append_variants

root = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
budget = {}
payload = bytearray()
table = []
limits = dict(Head=360, Coat=186, Rest=310, Arm=36, Wrist=42, Eyes=58,
              Grip=54, Boot=78, Shin=40, Thigh=36)


def restore(key, data, n, faces):
    # Import the actual painted vertices (including baked shading), without
    # the layout transforms used to display the models in Blender.
    verts = list(struct.iter_unpack('<hhhbbbBBB', data[:12*n]))
    tris = list(struct.iter_unpack('<HHH', data[12*n:12*n+6*faces]))
    mesh = bpy.data.meshes.new(key)
    mesh.from_pydata([(v[0]/1000, -v[2]/1000, v[1]/1000) for v in verts], [], tris)
    mesh.update()
    paint = mesh.color_attributes.new(name='Paint', type='BYTE_COLOR', domain='POINT')
    for i, vert in enumerate(verts):
        paint.data[i].color_srgb = (*[v/255 for v in vert[6:]], 1)
    bpy.context.collection.objects.link(bpy.data.objects.new(key, mesh))
    budget[key] = next(count for part, count in limits.items() if key.startswith(part))


for group in ('house', 'watch', 'valley', 'hazards'):
    raw = gzip.decompress((root / (group + '-cast.bin.gz')).read_bytes())
    start = 4 + struct.unpack_from('<I', raw)[0]
    for name, offset, n, faces in json.loads(raw[4:start]):
        restore(name.removeprefix('npc'), memoryview(raw)[start+offset:], n, faces)

village = gzip.decompress((root / 'village.bin.gz').read_bytes())
for name, offset, n, faces in json.loads((root / 'models.json').read_text()):
    if name in ('minhGripL', 'minhGripR', 'minhBoot', 'minhShin', 'minhThigh'):
        restore(name[4:], memoryview(village)[offset:], n, faces)

append_variants(budget, payload, table)
for item in table:
    item[0] = 'npcLite' + item[0].removeprefix('far_')
    assert item[2] and item[3], item

index = json.dumps(table, separators=(',', ':')).encode()
index += b' ' * (-len(index) % 4)
packed = gzip.compress(struct.pack('<I', len(index)) + index + payload, compresslevel=9, mtime=0)
(root / 'range-cast.bin.gz').write_bytes(packed)
print('PACK range-cast', len(table), len(payload), len(packed))
