# Blender geometry, vertex paint and compact mesh export shared by the two libraries.
import bpy,bmesh,struct,math,random,gzip,os
from math import sin,cos,pi,sqrt,atan2
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
from functools import lru_cache
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(52)
R=random.uniform
pick=random.choice
tau=2*pi
v=[];f=[];models=[];buf=bytearray()
@lru_cache(None)
def primitive(kind,dx,dy,dz,b,n,top):
    bm=bmesh.new()
    if kind=='B': bmesh.ops.create_cube(bm,size=1)
    if kind=='S': bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=max(4,n//2),radius=1)
    if kind=='C': bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=1,radius2=top,depth=1)
    for a in bm.verts:
        x,y,z=a.co
        a.co=Vector((x*dx,z*dy,-y*dz))
    if b>0:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(b,dx*.48,dy*.48,dz*.48),segments=n if kind=='B' else 2,affect='EDGES',clamp_overlap=True)
    bm.normal_update()
    # Weight the planar faces of timber bevels
    norms=[]
    for vt in bm.verts:
        if kind=='B':
            no=Vector((0,0,0))
            for face in vt.link_faces:no+=face.normal*math.sqrt(face.calc_area())
            no.normalize()
        elif kind=='S':
            no=Vector((vt.co.x/(dx*dx),vt.co.y/(dy*dy),vt.co.z/(dz*dz))).normalized()
        else:no=vt.normal.copy()
        norms.append(no)
    bm.verts.index_update()
    verts=[a.co.copy() for a in bm.verts]
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    faces=[tuple(k.index for k in a.verts) for a in bm.faces]
    bm.free()
    return verts,norms,faces
def col(s):return tuple(bytes.fromhex(s))
def add(kind,x,y,z,dx,dy,dz,c,b=0,n=2,rot=None,top=1):
    vs,ns,fs=primitive(kind,dx,dy,dz,b,n,top)
    start=len(v)
    if type(rot)==tuple:
        rot=Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X')@Matrix.Rotation(rot[2],3,'Z')
    pos=Vector((x,y,z));rgb=col(c)
    for pt,no in zip(vs,ns):
        v.append((pos+(rot@pt if rot else pt),rot@no if rot else no,rgb))
    f.extend(tuple(k+start for k in face) for face in fs)
def B(x,y,z,dx,dy,dz,c,b=.035,rot=None,n=1):add('B',x,y,z,dx,dy,dz,c,b,n,rot)
def S(x,y,z,dx,dy,dz,c,n=10,rot=None):add('S',x,y,z,dx,dy,dz,c,0,n,rot)
def C(x,y,z,r,h,c,top=1,b=0,n=12,rot=None):add('C',x,y,z,r,h,r,c,b,n,rot,top)
def line(a,p,w,c,d=None,b=.012):
    vec=Vector(p)-Vector(a)
    B(*((Vector(p)+Vector(a))*.5),w,vec.length,d or w,c,b,Vector((0,1,0)).rotation_difference(vec).to_matrix())
def spin(k,angle,x=0,y=0,z=0,axis='Y'):
    m=Matrix.Rotation(angle,3,axis);t=Vector((x,y,z))
    for i in range(k,len(v)):
        p,n,c=v[i];v[i]=(t+m@(p-t),m@n,c)
def shift(k,x,y,z,scale=1):
    for i in range(k,len(v)):
        p,n,c=v[i];v[i]=(p*scale+Vector((x,y,z)),n,c)
def prism(points,z,d,c):
    vv=[(x,y,z+side*d*.5) for side in (-1,1) for x,y in points]
    l=len(points)
    for ids in [list(reversed(range(l))),list(range(l,2*l))]+[[i,(i+1)%l,(i+1)%l+l,i+l] for i in range(l)]:
        a,b,e=[Vector(vv[i]) for i in ids[:3]];no=(b-a).cross(e-a).normalized();k=len(v)
        for i in ids:v.append((Vector(vv[i]),no,col(c)))
        for i in range(2,len(ids)):f.append((k,k+i-1,k+i))
def finish(name,ao=.25):
    assert len(v)<65535
    tree=BVHTree.FromPolygons([p for p,n,c in v],f,all_triangles=True)
    data=bpy.data.meshes.new(name)
    data.from_pydata([(p.x,-p.z,p.y) for p,n,c in v],[],f)
    data.update()
    colors=data.color_attributes.new(name="Paint",type='BYTE_COLOR',domain='POINT')
    start=len(buf)
    # vertex ambient occlusion
    for i,(p,n,c) in enumerate(v):
        occ=0
        if ao:
            a=n.orthogonal().normalized();d=a.cross(n)
            for j in range(12):
                an=j*2.4;h=(j+.5)/12
                vec=n*sqrt(1-h)+(a*cos(an)+d*sin(an))*sqrt(h)
                dist=tree.ray_cast(p+n*.003,vec,ao)[3]
                if dist!=None:occ+=1-dist/ao
        br=1-.48*occ/12
        color=tuple(round(x*br) for x in c)
        colors.data[i].color_srgb=(*[ch/255 for ch in color],1)
        buf.extend(struct.pack('<hhhbbbBBB',*[round(q*1000) for q in p],*[round(q*127) for q in n],*color))
    for a in f:buf.extend(struct.pack('<HHH',*a))
    obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj)
    obj.location=((len(models)%6)*13,-(len(models)//6)*10,0)
    data.materials.append(paint)
    for poly in data.polygons:poly.use_smooth=True
    data.normals_split_custom_set_from_vertices([(n.x,-n.z,n.y) for p,n,c in v])
    models.append([name,start,len(v),len(f)])
    print(name,len(v),len(f),flush=True)
    v.clear();f.clear()
paint=bpy.data.materials.new('Sun orchard');paint.use_nodes=True
tree=paint.node_tree
paintnode=tree.nodes.new('ShaderNodeVertexColor');paintnode.layer_name='Paint'
tree.links.new(paintnode.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
wood='a25934';timber='773e2b';cedar='cc7d41';honey='eda552';wheat='ffd57c';cream='fff2c6';milk='fff9e0';dark='432337';gold='ffbb29';teal='298c89';blue='415970';light='72d4dc'
red='de4230';pink='ff756d';leaf='68b933';pine='208057'
roof=['dc402c','f45b35','f86538','ed4a29','ff7540','e7472b']
aqua=['2c9f9b','298790','35b7a8','24808a','318e9b']
def flowers(x,y,z,size=1):
    for i in range(6):
        a=i*tau/6
        S(x+cos(a)*.115*size,y+sin(a)*.115*size,z,.084*size,.102*size,.065*size,'ffcf21',8)
    S(x,y,z+.03*size,.11*size,.11*size,.070*size,'994523',8)
def window(x,y,z,w=.78,h=.85,blinds=True):
    B(x,y,z,w+.16,h+.17,.12,timber)
    B(x,y,z+.069,w,h,.085,'4d8d9e')
    B(x,y,z+.098,w*.9,h*.83,.066,'ffce66')
    B(x,y,z+.139,.08,h,.07,milk)
    B(x,y,z+.14,w,.08,.08,milk)
    for a in [-1,1]:
        B(x+a*w*.49,y,z+.1,.07,h,.1,cream)
        if blinds:
            for j in range(2):B(x+a*(w*.5+.109+.143*j),y,z+.08,.153,h+.05,.098,teal if j else '3db0a2',.018)
            for t in [-1,1]:B(x+a*(w*.5+.19),y+t*h*.32,z+.14,.34,.067,.066,'1b6a73',.01)
    B(x,y-h*.5-.05,z+.11,w+.27,.14,.33,cedar)
def pot(x,y,z,wide=.85):
    B(x,y,z,wide,.235,.28,'c56335')
    B(x,y+.09,z,wide+.09,.10,.34,'ed8746')
    for i in range(6):
        a=x+wide*(i/6-.41)
        S(a,y+.2,z,.12,R(.12,.24),.15,pick([pine,leaf,'29893d']),7)
        S(a,y+R(.24,.38),z+.095,.084,.078,.086,pick([pink,milk,'fa3c59','ffb61a']),7)
def gable(w,h,d,rise,plaster,tiles,small=False):
    prism([(-w/2,0),(w/2,0),(w/2,h),(0,h+rise),(-w/2,h)],0,d,plaster)
    for sign in (-1,1):
        x=(w*.5+.35)*sign;high=h+rise+.07;low=h-.17
        slope=atan2(high-low,abs(x));le=math.hypot(x,high-low)
        B(x*.5,(low+high)*.5,0,le+.1,.18,d+.68,timber,.045,(0,0,-sign*slope))
        rows=round(le/.5);cols=round((d+.66)/.52)
        for i in range(rows):
            for j in range(cols):
                t=(i+.49)/rows
                B(x*t+sign*.093,high+(low-high)*t+.151+(rows-i)*.011,(j-(cols-1)/2)*(d+.68)/cols,le/rows+.115,.165,(d+.68)/cols-.002,pick(tiles),.061,(0,0,-sign*slope-.042*sign))
        for z in [-d/2-.372,d/2+.372]:
            line((0,high+.065,z),(x,low+.06,z),.23,cedar,.17,.055)
            line((0,high+.125,z+math.copysign(.054,z)),(x,low+.12,z+math.copysign(.054,z)),.145,wheat,.12,.038)
        B(x,low-.006,0,.18,.235,d+.86,wood,.058)
    for i in range(cols):
        C(0,high+.19,(i-(cols-1)/2)*(d+.81)/cols,.195,(d+.88)/cols,tiles[3],1.035,.024,10,(pi/2,0,0))
def roundwin(x,y,z,r):
    for k,c in enumerate([timber,honey,'5c3f31','ffd469']):
        C(x,y,z+k*.045,r*(1-.126*k),.12,c,1,.016,20,(pi/2,0,0))
    B(x,y,z+.205,r*1.36,.064,.06,cream);B(x,y,z+.205,.064,r*1.36,.06,cream)
def door(x,y,z):
    B(x,y+.585,z,1.04,1.29,.2,timber,.095)
    C(x,y+1.15,z,.52,.2,timber,1,.025,20,(pi/2,0,0))
    C(x,y+1.15,z+.04,.424,.18,teal,1,.025,20,(pi/2,0,0))
    for k in range(5):
        B(x+(k-2)*.17,y+.63,z+.129,.166,1.235,.085,['39aba2','32938b'][k%2],.022)
    roundwin(x,y+1.21,z+.15,.229)
    S(x+.28,y+.672,z+.24,.082,.082,.079,gold)
    B(x,y+.033,z+.23,1.22,.152,.55,'bc9370',.055)
    B(x,y-.041,z+.56,1.47,.107,.4,'ebcf9a',.05)
def chimney(x,y,z):
    B(x,y,z,.47,1.42,.5,'e99b69',.05)
    for i in range(4):B(x+(-1)**i*.108,y-.4+i*.282,z+.258,.216,.113,.052,'ba5736',.015)
    B(x,y+.56,z,.64,.214,.66,'ffe4af',.068)
    B(x,y+.7,z,.54,.142,.57,'90412e')
    B(x,y+.772,z,.354,.017,.369,dark,.004)
