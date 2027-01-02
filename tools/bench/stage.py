"""Copy dist/ to a scratch folder with measuring hooks. Never edits dist/.

python3 tools/bench/stage.py /tmp/farm-stage
cd /tmp/farm-stage && python3 -m http.server 8125
"""
import os, shutil, sys
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, '..', '..', 'dist')
out = os.path.abspath(sys.argv[1])
shutil.copytree(src, out, dirs_exist_ok=True)
os.remove(os.path.join(out, 'sw.js'))

def patch(name, pairs):
    path = os.path.join(out, name)
    s = open(path).read()
    for a, b in pairs:
        assert a in s, a[:60]
        s = s.replace(a, b)
    open(path, 'w').write(s)

patch('world.js', [
    ('\n if(piloting()){', """
 if(globalThis.__cam){const q=globalThis.__cam;eyes=eyeCamera({x:q.x,z:q.z,eye:q.eye},{yaw:q.yaw,pitch:q.pitch,zoom:q.zoom},W,H,false)}
 else if(piloting()){"""),
    ('function drawLive(t){\n', 'function drawLive(t){\n Object.assign(globalThis,{__gpu:gpu,__geo:geo,__hero:hero,__live:liveActors,__scene:scene,__game:game})\n'),
    ('!!eyes&&!piloting()', '!!eyes&&!piloting()&&!globalThis.__cam'),
    ('eyes&&!piloting()){', 'eyes&&!piloting()&&!globalThis.__cam){'),
    (' if(!changed)return\n const entering', ' if(globalThis.__cam)changed=true\n if(!changed)return\n const entering'),
])
patch('gpu.js', [(
    '    if(!batch.n)return\n    const dense',
    "    if(!batch.n||globalThis.__skip?.(batch))return\n    if(globalThis.__tally){const q=globalThis.__tally[batch.name+'#'+(batch.flag??'o')]??=[0,0,0];q[0]+=batch.count/3*batch.n;q[1]+=batch.n;q[2]++}\n    const dense")])
for name in ('bench.js', 'probe.js'):
    shutil.copy(os.path.join(here, name), out)
