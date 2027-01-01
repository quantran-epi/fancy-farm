"""Bind the supplied A-pose GLB; bake its vertex colours for both game renderers.
Run with Blender 4.3's bundled python3.11 -I rig_mai.py source.glb rigged.glb evening.bin.gz
"""
import gzip
import hashlib
import json
from pathlib import Path
import struct
import sys
import tempfile
import numpy as np
import OpenImageIO as image

source, rigged, pack = map(Path, sys.argv[1:])
# The joint landmarks, UV layout and eyelid islands below are asset-specific.
raw = source.read_bytes()
if hashlib.sha256(raw).hexdigest() != 'e4902c49b9aac1eb9189675adf4fdad8dd6e41ddfc3bba4c5189bec4a22cb611':
    raise ValueError('Expected the original Mai Kunoichi GLB')
size = struct.unpack_from('<I', raw, 12)[0]
doc = json.loads(raw[20:20+size])
binary = bytearray(raw[28+size:])

# World-space bind pivots (mm, Y up). Parent-relative translations in glTF.
bones = [('Hips', -1, (0,-60,0)), ('Chest',0,(0,421,-9)), ('Neck',1,(0,480,0)),
         ('Head',2,(0,605,0)), ('Ponytail',3,(0,745,-112))]
for side, k in [('R',-1), ('L',1)]:
    start = len(bones)
    for name,parent,x,y,z in [('Thigh',0,91,-60,0), ('Shin',start,102,-483,23),
                              ('Foot',start+1,114,-892,1), ('Arm',1,156,421,-9),
                              ('Forearm',start+3,292,202,-12), ('Hand',start+4,416,7,-7)]:
        bones.append((name+'.'+side,parent,(k*x,y,z)))
pivots = np.array([b[2] for b in bones], dtype=np.float32)

def ramp(a,b,x):
    t = np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)

def weights(mesh, pos):
    x,y,z = (pos*1000).T
    u = abs(x)
    leg = np.where(x<0,5,11)
    arm = leg+3
    slots = np.zeros((len(x),4), dtype=np.uint8)
    w = np.zeros((len(x),4), dtype='<f4')
    def bind(mask,a,b,t):
        slots[mask,0] = np.broadcast_to(a,x.shape)[mask]
        slots[mask,1] = np.broadcast_to(b,x.shape)[mask]
        w[mask,1] = np.broadcast_to(t,x.shape)[mask]
    if mesh==0:  # hands
        bind(slice(None),arm+2,arm+2,0)
    elif mesh==1:
        bind(slice(None),3,4,ramp(-90,-160,z)*ramp(805,650,y))
    elif mesh==3:
        bind(slice(None),3,3,0)
    else:
        bind(slice(None),0,1,ramp(25,300,y))
        bind(y>414,1,2,ramp(414,498,y))
        # Belt, hanging panels and rear tassels stay on the pelvis. Keep
        # every copy of a seam vertex on the same two bones.
        legs = (y<55)&(z>-154)&(u<225)&~((z>84)&(abs(x)<113)&(y>-363))
        bind(legs,0,leg,ramp(46,-123,y))
        bind(legs&(y<-315),leg,leg+1,ramp(-383,-584,y))
        bind(legs&(y<-730),leg+1,leg+2,ramp(-821,-915,y))
        arms = (u>188)|((u>130)&(y>315)&(z<76)&(z>-84))
        arms &= (y>-146)&(z>-114)
        bind(arms,1,arm,ramp(135,211,u))
        bind(arms&(u>218),arm,arm+1,ramp(97,-97,.52*(292-u)+.85*(y-202)))
        bind(arms&(u>360),arm+1,arm+2,ramp(64,-38,.52*(416-u)+.85*(y-7)))
    w[:,0] = 1-w[:,1]
    return slots,w

def accessor(i):
    a = doc['accessors'][i]
    view = doc['bufferViews'][a['bufferView']]
    offset = view.get('byteOffset',0)+a.get('byteOffset',0)
    n = {'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
    return np.frombuffer(binary,'<u4' if n==1 else '<f4',count=n*a['count'],offset=offset).reshape(-1,n).copy()

def append(arr,kind,component=5126):
    views,accessors = doc['bufferViews'],doc['accessors']
    views.append(dict(buffer=0,byteOffset=len(binary),byteLength=arr.nbytes))
    binary.extend(arr.tobytes())
    accessors.append(dict(bufferView=len(views)-1,componentType=component,count=len(arr),type=kind))
    return len(accessors)-1

def chunk(data):
    text=json.dumps(data,separators=(',',':')).encode()
    return text+b' '*(-len(text)%4)

nodes=doc['nodes']
root=len(nodes)
for i,(name,parent,_) in enumerate(bones):
    delta=pivots[i]-(pivots[parent] if parent>=0 else 0)
    nodes.append(dict(name=name,translation=(delta/1000).tolist()))
    if parent>=0:
        nodes[root+parent].setdefault('children',[]).append(root+i)
# Both original root rotations cancel. Put skinned meshes and armature at
# scene level so readers never apply a second transform to the skin.
doc['scenes'][doc.get('scene',0)]['nodes']=[root]
for i,node in enumerate(nodes):
    if 'mesh' in node:
        node['skin']=0
        doc['scenes'][doc.get('scene',0)]['nodes'].append(i)
    if i<root: node.pop('children',None)
inv=np.tile(np.eye(4,dtype='<f4'),(len(bones),1,1))
inv[:,3,:3]=-pivots/1000
doc['skins']=[dict(name='Mai',skeleton=root,joints=list(range(root,len(nodes))),inverseBindMatrices=append(inv,'MAT4'))]

# Clay renderer shares one compressed copy. Index buffers stay immutable;
# two joint indices and one weight per body vertex follow its triangles.
index=[]
payload=bytearray()
vertex=np.dtype([('p','<i2',3),('n','i1',3),('c','u1',3)])
def emit(name,parts,skin=False):
    verts=[];faces=[];weights=[];count=0
    for pos,norm,color,tri,bind in parts:
        v=np.empty(len(pos),vertex)
        v['p']=np.rint(pos);v['n']=np.rint(norm*127);v['c']=np.clip(np.rint(color),0,255)
        verts.append(v);faces.append(tri+count);weights.append(bind);count+=len(v)
    tri=np.concatenate(faces)
    assert tri.max()<count<65536
    spec=['npc'+name,len(payload),count,len(tri)]
    payload.extend(np.concatenate(verts).tobytes());payload.extend(tri.astype('<u2').tobytes())
    if skin:
        spec.append(pivots.astype(int).tolist())
        payload.extend(np.concatenate(weights).tobytes())
    index.append(spec)

body=[];head=[];eyes=[]
for i,mesh in enumerate(doc['meshes']):
    prim=mesh['primitives'][0];attrs=prim['attributes']
    pos=accessor(attrs['POSITION']);norm=accessor(attrs['NORMAL'])
    uv=accessor(attrs['TEXCOORD_0']);tri=accessor(prim['indices']).reshape(-1,3)
    joints,w=weights(i,pos)
    attrs['JOINTS_0']=append(joints,'VEC4',5121)
    attrs['WEIGHTS_0']=append(w,'VEC4')
    if joints[:,:2].max()>=len(bones):raise ValueError('Extend pivot list before binding new bones')
    bind=joints.copy();bind[:,2]=np.rint(w[:,1]*255)
    material=doc['materials'][prim['material']]
    tex=material['pbrMetallicRoughness']['baseColorTexture']['index']
    view=doc['bufferViews'][doc['images'][doc['textures'][tex]['source']]['bufferView']]
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'paint.png';start=view['byteOffset']
        path.write_bytes(binary[start:start+view['byteLength']])
        reader=image.ImageInput.open(str(path))
        pixels=reader.read_image(image.UINT8);reader.close()
    h,width,_=pixels.shape
    color=pixels[(uv[:,1]*h).astype(int)%h,(uv[:,0]*width).astype(int)%width].astype(float)
    # Match the hand-painted palette without importing a photo material.
    rgb=color[:,:3];r,g,b=rgb.T
    skin=(r>112)&(g>65)&(g<r*.91)&(b<g*1.09)
    rgb[skin]=rgb[skin]*.62+np.array([255,174,136])*.38
    if i in (0,2):
        body.append((pos*1000,norm,rgb,tri,bind))
    else:
        local=pos*1000-pivots[3]
        if i==1:
            # Cut out transparent hair cards and tuck the long tail toward
            # the back so it can travel with the neck without hitting the bed.
            tri=tri[color[tri,3].mean(axis=1)>110]
            rgb+=np.array([15,8,13])
            tail=ramp(-92,-150,local[:,2])*ramp(85,-10,local[:,1])
            local[:,1]-=tail*local[:,1]*.47
            local[:,2]+=tail*56
            head.append((local,norm,rgb,tri,bind))
        else:
            # Keep the original crease. Warm the vermilion without tinting
            # the teeth, chin or skin above the two peaks of the upper lip.
            x,y,z=local.T
            u=np.abs(x)/23
            seam=y+65-2*u*u
            height=np.where(seam>0,9-2*np.exp(-(x/4)**2),10)
            lip=ramp(1,.58,u*u+(seam/height)**2)*ramp(97,103,z+11*u*u)
            rgb[:,1]-=lip*22
            rgb[:,2]-=lip*5
            local[:,2]+=lip*ramp(-1,-5,seam)*1.5
            # Eyeballs occupy two separate islands in the supplied head.
            eye=(np.arange(len(pos))>=2537)&(np.arange(len(pos))<3565)
            assert np.all(eye[tri].all(1)==eye[tri].any(1))
            for mask,parts in [(~eye,head),(eye,eyes)]:
                faces=(np.cumsum(mask)-1)[tri[mask[tri].all(1)]]
                parts.append((local[mask],norm[mask],rgb[mask],faces,None))
emit('CoatEvening',body,True);emit('HeadEvening',head);emit('EveningEyes',eyes)
doc['buffers'][0]['byteLength']=len(binary)
text=chunk(doc)
rigged.write_bytes(struct.pack('<4s4I',b'glTF',2,28+len(text)+len(binary),len(text),0x4e4f534a)+text+struct.pack('<II',len(binary),0x004e4942)+binary)
text=chunk(index)
pack.write_bytes(gzip.compress(struct.pack('<I',len(text))+text+payload,9,mtime=0))
print(len(bones),'joints',[(a[0],a[2],a[3]) for a in index])
