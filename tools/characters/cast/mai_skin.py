"""After rig_mai.py and duet.py, run: python3 -I mai_skin.py rigged.glb build_dir dist
Split wearable triangles from Mai's rig once, not when switching poses.
"""
import gzip, hashlib, json, math, struct, sys
from collections import Counter, defaultdict
from pathlib import Path

glb, build, dest = map(Path, sys.argv[1:])
raw = glb.read_bytes()
if hashlib.sha256(raw).hexdigest() != '66735e1298e48d38afeb1357113ae8f4589f6b3c3f90b505edbc48a382c2854f':
    raise ValueError('Expected the original rigged Mai GLB')
size = struct.unpack_from('<I', raw, 12)[0]
doc = json.loads(raw[20:20+size])

def array(index, fmt):
    a = doc['accessors'][index]
    view = doc['bufferViews'][a['bufferView']]
    offset = size+28+view.get('byteOffset',0)+a.get('byteOffset',0)
    return list(struct.iter_unpack(fmt, raw[offset:offset+a['count']*struct.calcsize(fmt)]))

def read(name):
    data = gzip.decompress((build/name).read_bytes())
    start = 4+struct.unpack_from('<I',data)[0]
    return {key:(n,f,rig,data[start+offset:start+offset+12*n+6*f+(4*n if rig else 0)])
            for key,offset,n,f,*rig in json.loads(data[4:start])}

def write(name, meshes):
    data = bytearray()
    index = []
    for key,(n,f,rig,block) in meshes.items():
        index.append([key,len(data),n,f,*rig])
        data.extend(block)
    text = json.dumps(index,separators=(',',':')).encode()
    text += b' '*(-len(text)%4)
    (dest/name).write_bytes(gzip.compress(struct.pack('<I',len(text))+text+data,9,mtime=0))

vertex = struct.Struct('<hhhbbbBBB')
face = struct.Struct('<HHH')
evening, duet = read('evening.bin.gz'), read('duet.bin.gz')
n,_,rig,paint = evening['npcCoatEvening']
points = list(vertex.iter_unpack(paint[:12*n]))
weights = []
body, clothes = [], []
for mi in [0,2]:
    prim = doc['meshes'][mi]['primitives'][0]
    attr = prim['attributes']
    start = len(weights)
    for j,(p,b,w) in enumerate(zip(array(attr['POSITION'],'<fff'),array(attr['JOINTS_0'],'<4B'),array(attr['WEIGHTS_0'],'<4f'))):
        assert all(abs(x*1000-y)<=.501 for x,y in zip(p,points[start+j]))
        weights.append((b[0],b[1],round(255*w[1]),0))
    ids = iter(i+start for i, in array(prim['indices'],'<I'))
    tris = list(zip(ids,ids,ids))
    # These three islands are the bare trunk with arms, and the two legs.
    # Classify by connectivity, not coordinates: the sash crosses both legs.
    links = defaultdict(set)
    for a,b,c in tris:
        links[a].update([b,c]);links[b].update([a,c]);links[c].update([a,b])
    todo = [start+i for i in (0,36,559)] if mi else list(links)
    skin = set()
    while todo:
        i = todo.pop()
        if i not in skin:
            skin.add(i)
            todo.extend(links[i]-skin)
    if mi:
        assert len(skin)==1579+473*2
        # The sash mask also caught front thigh vertices down to -352 mm.
        # Rebind the upper leg, preserving the original knee blend below it.
        for i in skin:
            x,y,z,*_ = points[i]
            if -380<y<50 and abs(x)<200:
                t=min(1,max(0,(34-y)/185))
                weights[i]=(0,5 if x<0 else 11,round(255*t*t*(3-2*t)),0)
                tuck=min(1,max(0,(y+116)/136))**2
                points[i]=(round(x*(1-.22*tuck)),round(y-40*tuck),round(z*(1-.23*tuck)),*points[i][3:])
            if 120<abs(x)<220 and y>200 and z<77:
                t=min(1,max(0,(abs(x)-122)/81))
                weights[i]=(1,8 if x<0 else 14,round(255*t*t*(3-2*t)),0)
    for tri in tris:
        (body if tri[0] in skin else clothes).append(tri)

# Weld coincident UV seams before attaching the missing skin underneath
# the wrist guards. Both sides of the join share the same vertex indices.
lookup = {}
remap = {i:lookup.setdefault(points[i][:3],i) for i in sorted({j for t in body for j in t})}
# Vertices 1 and 19 are the two fan centres sealing the glove cuffs.
body = [tuple(remap[i] for i in t) for t in body if 1 not in t and 19 not in t]
edges = Counter(tuple(sorted((a,b))) for t in body for a,b in zip(t,t[1:]+t[:1]))
border = {i for edge,count in edges.items() if count==1 for i in edge}
for side in [-1,1]:
    angle = lambda i: math.atan2(points[i][2]+5,side*points[i][0]+.66*points[i][1]-422)
    hand = sorted((i for i in border if i<2078 and side*points[i][0]>400 and -17<=points[i][1]<=17),key=angle)
    wrist = sorted((i for i in border if i>=2078 and side*points[i][0]>370),key=angle)
    assert len(wrist)==16
    # The hand also has seams along the thumb. Walk only the wrist loop.
    rim = {wrist_id for wrist_id in hand if side*points[wrist_id][0]<=442}
    assert len(rim)==16, len(rim)
    hand = sorted(rim,key=angle)
    for i in range(16):
        a,b,c,d = wrist[i-1],wrist[i],hand[i],hand[i-1]
        body.extend([(a,b,c),(a,c,d)] if side>0 else [(a,c,b),(a,d,c)])

# Fill the missing waist using only the lower patch from the clay sculpt.
# Store it in bind space; marker 1 keeps the covered patch under the belt.
count,faces,_,block = duet['npcPairMai']
base = list(vertex.iter_unpack(block[:12*count]))
cut = 45*108
ids = {}
for j,p in enumerate(base):
    if j>=cut and j<113*108: continue
    ids[j] = len(points)
    t=min(1,max(0,(p[1]-96)/136))
    t=t*t*(3-2*t)
    points.append((round(p[0]*(1-.085*t)),round(p[1]-60-21*t),round(p[2]+46*t),*p[3:]))
    weights.append((0,1,round(120*t),1))
for t in face.iter_unpack(block[12*count:]):
    if all(i in ids for i in t):body.append(tuple(ids[i] for i in t))
# Zip the 108-vertex upper waist to the original 28-vertex belt edge.
waist = [ids[cut-108+i] for i in range(108)]
ring = sorted((i for i in border if 160<=points[i][1]<=170 and abs(points[i][0])<110),
              key=lambda i:math.atan2(points[i][0],points[i][2]-43)%(2*math.pi))
assert len(ring)==28
for i,a in enumerate(waist):
    j=round(i*28/108)%28;k=round((i+1)*28/108)%28
    b=waist[(i+1)%108]
    body.append((a,b,ring[j]))
    if j!=k:body.append((b,ring[k],ring[j]))

# The boot opening above each ankle and the oblique hip cuts are hidden
# in the source. Extend their edges into the foot and pelvis, not the dress.
for sign,joint in [(-1,5),(1,11)]:
    for high in (False,True):
        loop=[i for i in border if i>=2078 and 0<sign*points[i][0]<190 and
              ((-125<=points[i][1]<=50) if high else points[i][1]<-800)]
        assert len(loop)==(20 if high else 15),len(loop)
        extended={}
        for i in loop:
            x,y,z,*rest=points[i]
            extended[i]=len(points)
            if high:
                # Sink the cut into the pelvic shell, not above the waist.
                points[i]=(round(.91*x+sign*3),min(-24,y),round(.89*z),*rest)
                points.append((round(.46*x+sign*39),-16,round(.46*z),*rest))
                weights.append((0,joint,0,0))
            else:
                points.append((x,-908,z,*rest))
                weights.append((joint+1,joint+2,255,0))
        for a,b in list(edges):
            if edges[a,b]==1 and a in extended and b in extended:
                body.extend([(a,b,extended[b]),(a,extended[b],extended[a])])

# Subdivide only near the two original chest peaks. Both triangles on a
# shared edge use the same midpoint so walking and private poses stay welded.
occupied = {p[:3] for p in points}
for _ in range(2):
    nearby={i for i,(x,y,z,*_) in enumerate(points) if z>167 and (abs(x)-75)**2+(y-293)**2<17**2}
    midpoints={}
    for tri in body:
        if nearby.isdisjoint(tri): continue
        for a,b in zip(tri,tri[1:]+tri[:1]):
            if a>=b or math.dist(points[a][:3],points[b][:3])<5: continue
            mid=tuple(round((u+v)/2) for u,v in zip(points[a],points[b]))
            if mid[:3] in occupied: continue
            assert weights[a][:2]==weights[b][:2]==(0,1)
            occupied.add(mid[:3])
            midpoints[a,b]=len(points)
            points.append(mid)
            weights.append((0,1,round((weights[a][2]+weights[b][2])/2),0))
    pending,body=body,[]
    while pending:
        a,b,c=pending.pop()
        for _edge in range(3):
            m=midpoints.get(tuple(sorted((a,b))))
            if m is not None:
                pending.extend([(a,m,c),(m,b,c)])
                break
            a,b,c=b,c,a
        else: body.append((a,b,c))

def pack(tris):
    ix = {i:j for j,i in enumerate(sorted({i for t in tris for i in t}))}
    block = b''.join(vertex.pack(*points[i]) for i in ix)
    block += b''.join(face.pack(*(ix[i] for i in t)) for t in tris)
    block += b''.join(bytes(weights[i]) for i in ix)
    return len(ix),len(tris),rig,block

evening['npcCoatEvening']=pack(clothes)
duet['npcPairMai']=pack(body)
write('evening.bin.gz',evening)
write('duet.bin.gz',duet)
print('Body',duet['npcPairMai'][:2],'clothes',evening['npcCoatEvening'][:2])
