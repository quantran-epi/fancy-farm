# Blender 4, run in background from the project root.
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
# Cottage
gable(3.9,2.16,3.18,1.65,'ffe5a2',roof)
B(0,.205,0,4.06,.41,3.33,'c58b64',.1)
for sign in [-1,1]:
    B(sign*1.881,1.15,0,.21,2.22,3.27,wood)
    B(sign*1.894,1.22,0,.23,1.75,2.98,'ffdf98')
    for y in [.42,2.09]:B(0,y,sign*1.61,3.91,.13,.133,cedar)
    for x in [-1.863,-.59,.59,1.863]:
        B(x,1.27,1.604,.145,1.9,.145,wood)
    for z in [-.728,.728]:
        k=len(v);window(0,1.27,2.016,.705,.78);spin(k,sign*pi/2)
        for t in range(k,len(v)):
            p,n,c=v[t];p.z+=z
    window(sign*1.215,1.31,1.614,.75,.835,False);pot(sign*1.215,.81,1.84)
    line((sign*1.68,2.12,1.676),(sign*.89,2.821,1.676),.13,wood)
    for j in range(3):B(sign*(1.8-.18*j),.243,1.683,.171,.261,.141,'dcab82',.025)
roundwin(0,2.775,1.63,.433)
# Recess, threshold and frame stay fixed as the front door swings.
B(0,1.009,1.68,1.265,1.877,.174,timber,.085)
B(0,.99,1.779,1.116,1.705,.054,'392836')
B(0,.147,1.963,1.403,.187,.637,'bc9370',.055)
B(0,.07,2.325,1.559,.129,.35,'ebcf9a',.05)
for j in range(5):
    B((j-2)*.332,2.034,1.989,.344,.156,.957,pick(roof),.051,(.226,0,0))
for a in [-1,1]:line((a*.675,1.53,1.67),(a*.675,1.966,2.249),.102,wood)
chimney(.985,3.582,-.746)
# side attic dormer
k=len(v);gable(1.063,.62,.876,.531,'ffebb2',roof);roundwin(0,.577,.468,.254);spin(k,pi/2);shift(k,1.294,2.344,.437)
finish('cottage',.53)
# Red hay barn
gable(3.02,1.96,2.92,1.26,'b7332c',['374f63','53687a','3c6371','375166','465e6a'])
for a in [-1,1]:
    for j in range(12):
        B((j-5.5)*.247,1,a*1.46,.245,1.9,.07,['d9382e','ec5033','dc4035'][j%3],.014)
        B(a*1.51,1,(j-5.5)*.24,.07,1.9,.227,['d9382e','ec5033','dc4035'][j%3],.012)
    for z in [-1.45,1.45]:B(a*1.49,1,z,.165,2.07,.159,cream)
    for y in [.17,1.91]:
        B(0,y,a*1.52,3.11,.15,.119,milk);B(a*1.565,y,0,.116,.16,2.94,cream)
    B(a*.458,.934,1.582,.911,1.665,.11,'9c2f26')
    for j in range(4):B(a*(.114+j*.219),.93,1.652,.208,1.59,.086,'dc4633')
    B(a*.89,.915,1.712,.108,1.746,.11,cream)
    line((0,.19,1.715),(.88*a,1.674,1.715),.115,milk)
    line((0,2.024,1.536),(a*.75,2.611,1.536),.12,cream)
    k=len(v); window(0,1.2,1.56,.79,.81,False);spin(k,a*pi/2)
B(0,.93,1.72,.12,1.68,.11,cream)
B(0,1.74,1.721,2.001,.125,.13,cream)
roundwin(0,2.517,1.532,.329)
finish('barn',.42)
# Windmill
C(0,1.644,0,1.234,3.29,'fff1c1',.62,.048,24)
for y,r,colr in [(.187,1.278,'b68360'),(.427,1.211,cedar),(2.328,1.012,wood),(3.218,.897,wood)]:
    C(0,y,0,r,.15 if y>.2 else .36,colr,.978,.04,24)
for i in range(22):
    y=R(.37,2.98);k=len(v);B(0,y,1.237-y*.14,.224,.107,.04,'e9b988',.018);spin(k,R(0,tau))
for i in range(3):
    C(0,3.51+i*.35,0,1.14-i*.324,.529,aqua[i],max(.1,1-.47/(1.14-i*.324)),.047,24)
S(0,4.54,0,.147,.193,.147,gold)
C(0,4.83,0,.034,.62,wood)
B(.33,4.97,0,.648,.28,.089,red)
door(0,.124,1.19)
for i in [-1,1]:
    k=len(v);window(0,1.59,1.026,.582,.719);spin(k,i*1.413)
C(0,3.117,.992,.152,.85,timber,1,.023,16,(pi/2,0,0))
finish('mill',.44)
for i in range(4):
    k=len(v)
    B(0,1.02,0,.118,2.16,.12,wood)
    B(.243,1.33,.002,.421,1.446,.072,'fff7d8')
    B(.455,1.358,.012,.066,1.551,.082,cedar)
    for j in range(6):B(.235,.622+j*.289,.067,.5,.062,.061,honey,.01)
    B(.241,1.902,.053,.39,.166,.055,'e75839')
    spin(k,i*pi/2,axis='Z')
C(0,0,.1,.282,.226,wood,1,.03,18,(pi/2,0,0))
S(0,0,.221,.178,.178,.104,gold,14)
finish('blades')
# Minh, in a hand-knitted cap, with separate boot pivots for walking.
skin='ffbd86';hair='482630';denim='375674';scarlet='e64d2a'
arms=set()
for a in [-1,1]:
    beginArm=len(v)
    S(a*.328,.69,0,.149,.237,.149,'317365',12,(0,0,a*.35))
    S(a*.385,.53,.029,.145,.083,.143,'204559')
    S(a*.391,.459,.08,.118,.128,.125,skin)
    arms.update(range(beginArm,len(v)))
    B(a*.173,.71,.208,.094,.478,.079,cedar,.029,(0,0,-a*.19))
    B(a*.173,.67,.249,.101,.083,.046,wheat,.014)
B(0,.676,-.246,.675,.65,.345,'975532',.129,None,3)
B(0,.693,-.401,.704,.273,.163,'c48643',.062)
S(0,.632,0,.36,.397,.257,'318875',16)
S(0,.435,0,.334,.17,.24,denim,12)
for y in [.509,.619,.729]:S(0,y,.253,.023,.024,.013,gold,8)
B(.146,.763,.23,.126,.351,.106,'b0392e',.035,(0,0,.43))
S(0,.902,.039,.419,.134,.343,'eb502d',14)
head=len(v)
S(0,1.313,-.08,.585,.565,.52,hair,20)
S(0,1.256,.058,.565,.501,.505,skin,24)
for a in [-1,1]:
    S(a*.543,1.205,.082,.115,.137,.102,skin)
    S(a*.201,1.248,.526,.061,.089,.04,'271d25',14)
    S(a*.214,1.281,.557,.018,.024,.013,milk,8)
    S(a*.33,1.151,.466,.087,.038,.024,'ed8059',10,(0,a*.55,0))
    S(a*.471,1.435,.245,.123,.228,.162,hair,12,(0,0,a*.29))
    S(a*.237,1.393,.498,.106,.034,.026,hair,10,(0,a*.36,-a*.16))
    line((0,1.051,.525),(a*.081,1.079,.523),.023,'823c30')
    for k in range(4):S(a*(.104+k*.056),.967+.04*k,.47-.0006*k*k,.013,.022,.012,'a55f46',7)
S(0,1.163,.559,.071,.051,.038,'e9885a')
for j in range(4):
    S(-.328+j*.176,1.54+.02*sin(j*3),.43,.175,.152,.097,'643225',12,(0,0,.64))
k=len(v)
S(0,1.724,-.058,.614,.394,.582,scarlet,24)
S(0,1.995,-.174,.392,.143,.338,'d84324',16)
C(0,1.716,-.024,.641,.226,'ff732d',.996,.061,28)
for j in range(36):
    k2=len(v);S(0,1.717,.611,.028,.091,.012,'e25c22',7);spin(k2,j*tau/36,0,1.7,-.024)
B(.241,1.718,.56,.198,.156,.043,cream,.02,(0,.415,0))
S(.242,1.716,.587,.046,.046,.022,pine)
spin(k,-.146,0,1.65,0,'Z')
spin(head,-.206,0,1.245,0,'X')
# Poses are separate meshes with baked occlusion. Keep faces readable in close-ups.
body=list(v);triangles=list(f)
finish('farmer',.227)
for pose in ['seated','angler','sleepy']:
    seat=pose!='sleepy'
    selected={}
    for idx,(p,n,c) in enumerate(body):
        if pose=='angler' and idx in arms:continue
        if not seat and idx<head:continue
        if not seat and c in [col('271d25'),col(milk)]:continue
        selected[idx]=len(v)
        v.append((p.copy(),n.copy(),c))
    for a,b,d in triangles:
        if a in selected and b in selected and d in selected:f.append((selected[a],selected[b],selected[d]))
    if seat:
        if pose=='angler':spin(selected[head],.315,0,1.245,0,'X')
        for a in [-1,1]:
            S(.168*a,.352,.196,.154,.138,.264,denim)
            S(.178*a,.24,.388,.142,.208,.136,denim)
            B(.18*a,.066,.455,.286,.201,.392,'75402d',.076,None,2)
        finish(pose,.21)
    else:
        for a in [-1,1]:
            for j in [-1,1]:line((a*.201,1.254,.528),(a*.201+j*.069,1.274,.524),.024,'42273a')
        shift(0,0,-1.245,-.061)
        spin(0,-.984,axis='X')
        finish('sleepy',.174)

S(0,-.154,0,.145,.205,.15,denim)
B(.037,-.332,0,.41,.234,.288,'6f3627',.094,None,2)
B(.047,-.419,0,.411,.083,.305,'44262a',.03)
for i in range(2):B(.125,-.235+i*.033,0,.045,.02,.199,wheat,.008)
finish('boot')
# Ginger companion
for a in [-1,1]:
    for z in [-.185,.157]:S(.133*a,.097,z,.086,.116,.105,milk,9)
    C(.165*a,.657,.235,.129,.261,'df7128',.07,.017,9,(0,0,-a*.24))
    C(.167*a,.674,.273,.084,.155,pink,.11,.008,8,(0,0,-a*.24))
    S(.129*a,.492,.464,.039,.052,.029,'332432')
    S(.065*a,.418,.474,.081,.063,.035,milk)
S(0,.303,-.055,.245,.233,.372,'f9942f',12)
S(0,.508,.205,.33,.293,.268,'ffad39',16)
S(0,.441,.512,.041,.026,.026,timber)
for i in [-1,0,1]:S(.072*i,.706,.378,.023,.086,.039,'c26126',7,(.71,0,0))
S(0,.314,.232,.21,.082,.22,'25a2a4')
S(0,.278,.451,.049,.054,.051,gold)
for i in range(8):S(-.096*sin(i*.56),.358+i*.057,-.357-.032*i,.079,.08,.077,[milk,'f49d2b','ca6522','f49c25'][i//2],7)
finish('miso',.1)
# Wanderers. Shared boots are animated separately at the hip.
for i in range(3):
    flesh=['90c887','85c49b','b0c878'][i]
    cloth=['854965','416e83','8f684f'][i]
    B(0,.677,0,.556,.613,.369,cloth,.086,(0,0,.088))
    B(.058,.834,.186,.201,.264,.041,'d9c79b',.012,(0,0,-.21))
    B(.038,.696,.213,.076,.329,.036,'713340',.011,(0,0,-.276))
    for a in [-1,1]:
        line((a*.24,.831,0),(a*.39,.83+a*.124,.386),.179,cloth,b=.042)
        line((a*.383,.83+a*.124,.332),(a*.365,.889+a*.123,.649),.141,flesh,b=.038)
        B(a*.358,.887+a*.123,.701,.206,.151,.211,flesh,.052)
        B(a*.176,.359,0,.153,.146,.272,cloth,.011,(0,0,a*.16))
    k=len(v)
    B(0,1.187,.126,.818,.742,.723,flesh,.139,None,2)
    B(0,1.501,.061,.842,.206,.717,'30364a',.084)
    for j in range(i+1):B(.284-.193*j,1.426,.433,.147,.196,.074,'30364a',.024,(0,0,-.231))
    for a in [-1,1]:
        S(.18*a,1.236,.48,.122,.123,.04,'334451',8)
        S(.18*a,1.232,.518,.065,.071,.033,'ffef64',8)
        S(.411*a,1.135,.086,.069,.101,.065,flesh,7)
    B(.04,1.022,.494,.324,.142,.052,'472d41',.021,(0,0,.14))
    B(-.031,1.06,.531,.065,.077,.031,cream,.01)
    spin(k,[-.12,.203,.13][i],0,1.15,.11,'Z')
    spin(k,-.18,0,1.21,.11,'X')
    finish('walker'+str(i),.17)
B(0,-.117,0,.176,.339,.169,'333654',.021)
B(.047,-.323,0,.327,.149,.18,'392a3d',.037)
finish('shoe',0)
S(0,.448,0,.369,.369,.45,milk,12)
for a in [-1,1]:
    S(a*.303,.459,-.032,.145,.202,.252,'ffe6b9')
    S(a*.152,.107,.079,.071,.115,.12,'f79a1c',8)
    S(a*.143,.565,-.373,.089,.197,.165,milk,8,(-.64,0,0))
henStart=len(v)
S(0,.695,.269,.291,.286,.291,milk,12)
for a in [-1,1]:S(a*.124,.734,.52,.042,.052,.037,dark)
for i in range(3):S(0,.99-i*.03,.298-i*.113,.084,.122,.086,red,8)
S(0,.676,.561,.108,.054,.12,'ffa412',10);S(0,.582,.528,.056,.089,.055,red,8)
normalV,normalF=v[:],f[:]
finish('hen',.165)
v.extend(normalV);f.extend(normalF)
for j in range(len(v)):
    point,no,cc=v[j]
    if j>=henStart:
        m=Matrix.Rotation(0.81,3,'X')
        center=Vector((0,.49,.12))
        v[j]=(center+m@(point-center),m@no,cc)
finish('henEat',.175)
S(0,.726,0,.589,.521,.853,milk,16)
for a in [-1,1]:
    for b in [-1,1]:
        C(.332*a,.313,b*.465,.154,.435,cream)
        C(.332*a,.098,b*.465,.156,.183,'533736',1,.024)
    S(.489*a,.829,-.28,.12,.262,.278,'5a3933')
S(-.073,1.184,-.378,.307,.079,.348,'6a4334')
cowHead=len(v)
for a in [-1,1]:
    S(.512*a,1.312,.649,.224,.121,.121,'673f33')
    S(.55*a,1.32,.714,.134,.074,.073,'ef9986')
    C(.305*a,1.476,.667,.094,.289,'ffc86a',.27,.02,10,(0,0,-a*.365))
S(0,1.067,.724,.516,.479,.461,milk,18)
S(-.23,1.179,1.065,.213,.232,.12,'6b4238')
S(0,.927,1.092,.422,.233,.203,'ffad9b',14)
for a in [-1,1]:
    S(a*.229,1.197,1.15,.056,.078,.046,dark)
    S(a*.241,1.219,1.189,.019,.019,.016,milk,8)
    S(a*.16,.934,1.275,.044,.054,.034,'a95446')
S(.056,1.515,.855,.19,.109,.121,'9c5c32')
normalV,normalF=v[:],f[:]
finish('cow')
v.extend(normalV);f.extend(normalF)
for j in range(len(v)):
    point,no,cc=v[j]
    if j>=cowHead:
        m=Matrix.Rotation(0.667,3,'X')
        center=Vector((0,.91,.29))
        v[j]=(center+m@(point-center),m@no,cc)
finish('cowEat',.175)
# Little fruit shop
for a in [-1,1]:
    for z in [-.61,.61]:B(a*1.13,1.07,z,.118,2.166,.118,wood)
B(0,.4,0,2.47,.77,1.41,wood)
for j in range(10):
    x=(j-4.5)*.251
    B(x,.422,.719,.243,.705,.108,cedar)
    c=[red,cream][(j//2)%2]
    B(x,2.16,0,.263,.125,2.044,c,.036,(.294,0,0))
    S(x,1.837,.973,.153,.208,.088,c,8)
B(0,.82,0,2.651,.127,1.603,honey)
for i in [-1,0,1]:
    for x in [-1,1]:B(i*.84+x*.393,.961,.109,.055,.21,1.317,wood,.01)
    B(i*.84,.967,.738,.839,.193,.09,cedar)
    for j in range(3):
        for l in range(4):S(i*.84+.239*(j-1),1.072+R(0,.055),l*.265-.329,.142,.139,.152,[red,leaf,gold][i+1],8)
finish('market')
# Scene props
for x in [-.898,.898]:
    B(x,.448,0,.182,.921,.185,'ab5c2f')
    B(x,.892,0,.22,.161,.217,'ffe5a1')
for y in [.29,.664]:
    B(0,y,0,1.834,.185,.115,'f3b565',.032)
    for x in [-.89,.89]:S(x,y,.097,.032,.034,.022,timber,6)
finish('fence')
for i in range(15):
    x=(i-7)*.315;y=.14+.455*cos(x*.666)
    B(x,y,0,.307,.158,2.07,pick([cedar,'d78042','e0964f']),.026,(0,0,-.304*sin(x*.666)))
for a in [-1,1]:
    for i in range(5):
        x=(i-2)*1.085;y=.14+.455*cos(x*.666)
        C(x,y+.18,a*.917,.112,1.25,wood,1,.022,8)
        C(x,y+.793,a*.917,.139,.112,honey,1,.016,8)
        if i>0:
            for h in [.67,.308]:
                line((x-1.085,h+.14+.455*cos((x-1.085)*.666),a*.918),(x,h+y,a*.918),.127,cedar)
finish('bridge')
C(0,.828,0,.063,1.646,wood,1,0,8)
B(0,1.762,0,.356,.399,.356,'ffdc6d')
B(0,1.546,0,.402,.098,.401,blue)
C(0,2.035,0,.363,.246,blue,.31,.009,4,(0,pi/4,0))
for a in [-1,1]:
    for b in [-1,1]:B(a*.166,1.758,b*.166,.048,.44,.048,blue,.01)
S(0,2.203,0,.079,.101,.079,gold,8)
finish('lamp')
B(0,.51,0,.143,1.02,.152,wood)
B(0,1.15,0,.642,.503,.635,red,.123,None,3)
B(0,1.16,.315,.471,.076,.052,timber)
B(.344,1.376,0,.039,.419,.077,wood)
B(.347,1.543,.111,.049,.172,.212,gold)
finish('post')
for j in range(3):
    B(0,.14+j*.173,0,1,.16,.793,cedar,.022)
for a in [-1,1]:
    for b in [-1,1]:B(a*.436,.343,b*.347,.146,.614,.125,honey,.016)
for i in range(14):S(R(-.39,.39),.591+R(0,.103),R(-.298,.298),.145,.132,.144,pick(['ff6c24','ffb217',red]),8)
finish('crate')
B(0,.351,0,1.011,.703,.746,'ffbb37',.091,None,2)
for a in [-1,1]:B(a*.3,.349,0,.057,.732,.766,'ab6530',.017)
finish('hay')
# Foliage
for i in range(5):
    if i<4:
        C(0,.891,0,.278,1.81,wood,.58,0,9)
        for j in [-1,1]:line((0,.749,0),(.591*j,1.563,0),.19,wood)
        colors=[['449c38','71bc31','89cd33','a0d935'],['228844','359f41','57b13d','7ac939'],['258e49','57b234','79bf2d','9dd031'],['ea6591','f988a6','ffa6b5','ffbac4']][i]
        for j in range(7):
            a=tau*j/7;r=R(.526,.758)
            S(r*cos(a),R(1.521,1.899),r*sin(a),R(.63,.79),R(.644,.878),R(.62,.78),pick(colors[:2]),9)
        for j in range(4):
            a=tau*j/4+.35
            S(.485*cos(a),2.192+R(-.11,.22),.485*sin(a),.783,.792,.788,pick(colors[1:3]),10)
        S(0,2.684,0,.827,.761,.864,colors[-1],11)
        if i==2:
            for j in range(15):
                a=j*2.399;y=R(1.586,2.64);x=(1.386-(y-1.586)*.251)*cos(a);z=(1.386-(y-1.586)*.251)*sin(a)
                S(x,y,z,.174,.18,.174,pick([red,'ff3f2b','ff5b30']),8)
                S(x+.057,y+.161,z,.086,.046,.049,'358b25',6)
    else:
        C(0,.644,0,.199,1.33,wood,.625,0,8)
        for j in range(3):
            C(0,1.388+j*.739,0,1.027-.147*j,1.615,['19764a','228e50','4da842'][j],.054,.114,10)
    finish(['tree','oak','apple','cherry','fir'][i],.63)
for item in range(3):
    for j in range(6):
        a=j*2.38
        S(.281*sin(a),.228+.209*j/6,.228*cos(a),.305,.31,.309,pick([['308c3e','55ac35','81c22f'],['168158','40983e','72b92f'],['4e9e2f','70b22a','a2cd37']][item]),8)
    if item==2:
        for j in range(9):
            a=j*2.379;S(.49*sin(a),.423+.196*j/9,.44*cos(a),.087,.091,.088,pick([pink,milk,red]),6)
    finish(['bush','hedge','rose'][item],.32)
for j in range(3):
    x=(j-1)*.153;y=R(.221,.38);z=R(-.128,.138)
    line((x,.014,z),(x,y,z),.031,'52a52a',.029,0)
    for a in range(5):
        S(x+.075*sin(a*tau/5),y,z+.075*cos(a*tau/5),.059,.043,.059,milk,6)
    S(x,y+.033,z,.05,.052,.058,gold,6)
finish('daisy',0)
for j in range(3):
    y=R(.76,1.12);x=(j-1)*.47;z=R(-.29,.263)
    C(x,y/2,z,.034,y,leaf,1,0,6)
    flowers(x,y,z,1.14)
    for a in [-1,1]:S(x+.116*a,y*.526,z,.161,.076,.086,leaf,7,(0,0,.48*a))
finish('sunflower')
for a in range(4):
    k=len(v);prism([(-.043,0),(.043,0),(.14,R(.115,.287))],0,.021,pick(['68b32e','c0dd43','78c633']));spin(k,a*1.941)
finish('grass',0)
for c in ['a5a48a','878e81','f6c983','f7da98','f1b36a','5cab2b','87c935','a3d33c','ffd939','fff7ca','ff7680','ffffff','ffae21','49c8cf','effae0']:
    S(0,0,0,1,1,1,c,7);finish('o'+c,0)
# Farm plots and crops
for wet in [0,1]:
    B(0,.051,0,1.769,.212,1.769,['985129','613622'][wet],.103,None,2)
    for j in range(3):
        B(0,.168,(j-1)*.552,1.683,.115,.497,['b76734','814224'][wet],.05,None,2)
    for j in range(22):
        S(R(-.779,.779),.222,R(-.766,.766),R(.027,.074),.021,.04,pick([['d07a42','9d522e'],['663621','a0552b']][wet]),6)
    finish(['plot','watered'][wet],.21)
for crop in range(7):
    if crop==0 or crop==5:
        if crop==0:
            C(0,.102,0,.128,.269,'ff741c',1.27,.04,9)
            S(0,.207,0,.167,.116,.164,'ff8315',9)
        for i in range(5):
            k=len(v)
            S(.092,.174+.227*(crop==0),0,.071,.176,.064,['459823','78c52c','319b39','94ce22','459c25'][i],6,(0,0,-.656))
            spin(k,i*1.262)
    if crop==1:
        for i in range(5):
            x,z=R(-.164,.164),R(-.172,.172);y=R(.538,.884)
            C(x,y*.44,z,.017,y*.93,'efa627',1.,0,5)
            S(x,y*.939,z,.071,.187,.071,pick(['ffde4c','ffba1c','ffcd26']),6,(0,0,R(-.235,.235)))
            S(x+.058,y*.567,z,.027,.162,.039,'f3be21',6,(0,0,-.526))
    if crop==2:
        S(0,.213,0,.207,.224,.21,'a1db3d',9)
        for i in range(6):
            k=len(v);S(.132,.144,0,.091,.14,.152,['62b52e','53ac45','7dc53c'][i%3],7,(0,0,-.694));spin(k,i*1.047)
    if crop==3:
        C(0,.277,0,.032,.58,pine,1,0,6)
        S(0,.422,0,.224,.22,.233,'438f2c',8)
        for j in range(4):
            k=len(v);S(.169,.272+j*.081,0,.123,.125,.126,'fa3723',8);S(.157,.386+j*.081,0,.084,.043,.069,leaf,6);spin(k,j*2.4)
    if crop==4:
        for j in range(7):
            k=len(v);S(.134,.193,0,.156,.183,.14,pick(['fb8c18','ff9e24','ff791c']),7);spin(k,j*.898)
        C(0,.397,0,.042,.173,'59982c',1,0,6)
        S(.097,.407,0,.132,.052,.076,leaf,6)
    if crop==6:
        for j in range(4):
            k=len(v);S(.091,.152,0,.123,.064,.132,pine,6);S(.112,.234,.071,.103,.119,.1,'f92e50',7);S(.115,.331,.071,.087,.038,.089,leaf,6);spin(k,j*1.57)
    finish(['carrot','grain','cabbage','tomato','pumpkin','sprout','berry'][crop],.141)
# Feeding props, product crates and three independent production machines
def tub():
    B(0,.063,0,.939,.095,.512,wood)
    for a in [-1,1]:
        B(0,.158,a*.237,.98,.23,.058,cedar,.018,(a*.148,0,0))
        B(a*.458,.152,0,.068,.239,.47,wood)
        B(0,.287,a*.255,1,.059,.071,honey,.015)
        for sign in [-1,1]:B(a*.418,.147,sign*.262,.066,.262,.066,timber)
tub();finish('trough')
for i in range(18):
    S(R(-.396,.396),R(.179,.293),R(-.152,.152),.119,.075,.081,pick([gold,'ffdd59',wheat]),7)
finish('cornmeal')
for i in range(17):
    S(R(-.365,.365),R(.217,.314),R(-.153,.153),.121,.096,.093,pick([leaf,'a5c92d','ff9518']),7)
finish('fodder')
C(0,.156,0,.327,.273,cedar,1.218,.018,14)
for j in range(3):C(0,.075+.104*j,0,.349+j*.035,.032,honey,1,.006,14)
for a in range(5):S(.22*sin(tau*a/5),.336,.22*cos(tau*a/5),.136,.194,.136,milk,10)
S(0,.436,0,.148,.195,.148,cream)
finish('eggs')
for x in [-.189,.189]:
    C(x,.26,0,.171,.41,'dae8e8',1,.027,12)
    C(x,.47,0,.17,.119,'a0bace',.663,.021)
    C(x,.56,0,.125,.107,cream,1,.015)
    C(x,.619,0,.151,.048,teal,1,.016)
    C(x,.286,0,.174,.084,'70b7cb')
finish('milk')
def stationBase(color):
    for a in [-1,1]:
        for b in [-1,1]:B(.691*a,.216,.454*b,.201,.412,.202,timber,.041)
    B(0,.394,0,1.746,.362,1.298,color,.114,None,2)
    B(0,.611,0,1.846,.132,1.413,honey,.056)
    B(0,.366,.658,1.331,.16,.066,wood)
    for a in [-1,1]:S(a*.537,.362,.696,.054,.053,.022,gold,8)
stationBase('bf5738')
S(0,.741,-.059,.836,.873,.652,'d9572b',22)
C(.485,1.469,-.308,.188,.777,wood,1,.042,14)
C(.485,1.88,-.308,.239,.158,'fdc67d',1,.026,14)
C(.485,1.96,-.308,.127,.012,timber)
for j in range(9):
    a=j*pi/8
    B(.511*cos(a),.77+.504*sin(a),.49,.266,.185,.237,'f19548',.047,(0,0,a))
B(0,.81,.552,.777,.295,.16,dark)
C(0,.848,.565,.401,.136,dark,1,.023,18,(pi/2,0,0))
B(0,.696,.692,1.225,.101,.42,blue)
finish('oven')
stationBase('4d9d85')
C(0,1.069,0,.578,.791,'54afaa',1.121,.113,20)
for y in [.781,1.4]:C(0,y,0,.671,.107,teal,1,.018,22)
S(0,1.561,0,.65,.169,.65,'ffbe43',18)
for a in [-1,1]:
    B(a*.723,1.268,0,.348,.124,.252,wood)
C(0,1.723,0,.14,.173,timber,1,.041,12)
roundwin(0,1.076,.618,.219)
finish('kettle')
stationBase('4896b3')
B(0,1.221,-.344,.531,1.287,.392,'328eac',.134,None,2)
B(0,1.824,0,.774,.468,1.094,'52bbc1',.145,None,3)
C(0,1.408,.19,.064,.551,blue)
C(0,.959,.163,.39,.59,'d7e8e5',1.524,.077,20)
C(0,1.245,.163,.622,.086,'6b99a5',1,.016,22)
for a in [-1,1]:
    S(a*.692,.781,.241,.124,.121,.131,red)
    S(a*.73,.865,.225,.082,.046,.123,leaf)
finish('mixer')
for i in range(8):
    k=len(v);B(.183,0,0,.104,.109,.083,'f4b92d',.017);spin(k,i*tau/8,axis='Z')
C(0,0,0,.182,.105,gold,1,.03,12,(pi/2,0,0))
C(0,0,.054,.081,.067,wood,1,.026,12,(pi/2,0,0))
finish('gear')
for i in range(4):
    S((i-1.5)*.16,.073,.025,.137,.211,.083,pick([gold,'ff6023']),8,(0,0,.32))
finish('fire')
B(0,.091,0,.984,.15,.671,cedar,.067)
for i in [-1,0,1]:S(i*.237,.229,.0,.148,.182,.255,wheat,9)
finish('buns')

# Mountain perimeter, basalt pillars and wild thyme
for i in range(3):
    shade=['807085','70617a','907779'][i]
    for y,r,h,c,t in [(-3.21,1.14,2.73,shade,.79),(-1.6,1.012,1.86,shade,.936),(-.633,1.053,.963,'a5735b',.958),(-.237,1.04,.286,'cca160',1.01),(-.123,1.089,.255,['91be41','80b936','a7ce43'][i],.98)]:
        C(0,y,0,r,h,c,t,.082,8,(0,.114*i,0))
    for j in range(8):
        a=j*2.399;k=len(v)
        B(0,R(-3.57,-.889),.954,R(.347,.784),R(.24,1.251),.234,pick([shade,'8b7584','766476','ad826f']),.103)
        if j%3==0:
            S(0,-.317,1.041,.249,.345,.149,'629d38',8)
            for u in range(i+3):
                S(.08*sin(u*1.94),-.438-.195*u,1.084,.139,.206,.111,pick([leaf,pine,'8ab932']),7)
        spin(k,a)
    finish('basalt'+str(i),.35)
C(0,.864,0,.191,1.732,'544456',.436,0,7)
for i in range(4):
    k=len(v)
    line((0,.556+i*.213,0),(.426,1+i*.22,0),.113,'524153')
    line((.413,.984+i*.22,0),(.511,1.383+i*.229,0),.071,'665063')
    spin(k,i*2.4)
finish('snag',0)
# Dock for fishing
for j in range(7):B(0,.131,j*.25,1.818,.127,.242,pick([honey,cedar,'d18b4d']))
for a in [-1,1]:
    for z in [0,1.45]:
        C(a*.79,.122,z,.113,.726,wood,1,.018)
        C(a*.79,.46,z,.122,.064,wheat)
finish('dock')
# A dollhouse cutaway. Bevelled planks, peg joinery, daylight on the sill.
def houseplant(x,y,z,s=1):
    k=len(v)
    C(0,.237,0,.234,.47,'cb5933',1.35,.023,12)
    C(0,.463,0,.347,.123,'ee8543',1,.027,12)
    C(0,.527,0,.277,.03,timber)
    for j in range(9):
        a=j*2.4;h=.239+.047*(j%5)
        S(.235*cos(a),.567+h*.284,.235*sin(a),.137,h,.116,[pine,leaf,'338e48'][j%3],8,(.88,pi*.5-a,0))
    shift(k,x,y,z,s)
def books(x,y,z,n):
    for j in range(n):
        h=R(.314,.567);c=pick([teal,wheat,'db5633','6487a6','da8562','718854'])
        B(x+j*.148,y+h*.5,z,.141,h,.323,c,.014)
        B(x+j*.148,y+h*.699,z+.165,.121,.04,.023,milk,.005)
def lightbulb(x,y,z):
    C(x,y+.147,z,.054,.292,timber)
    S(x,y,z,.109,.156,.118,'ffe386')
def casement(x,y,z):
    B(x,y,z,2.743,1.958,.156,wood)
    B(x,y,z+.087,2.525,1.728,.083,'9ee6ff')
    for j in range(10):
        u=x-1.108+j*.243;h=R(.219,.637)
        prism([(u-.163,y-.835),(u+.163,y-.835),(u,y-.835+h)],z+.141,.019,pick(['529094','498475','66aaaa']))
    for a in [-1,1]:
        B(x+.804*a,y,z+.163,.078,1.85,.08,cream)
        for j in range(4):
            B(x+a*(1.078+j*.09),y,z+.231+.061*(j%2),.144,2.126,.121,['e68838','ffc852'][j%2],.046)
        B(x+1.206*a,y-.316,z+.365,.427,.146,.079,red)
    B(x,y,z+.168,.098,1.802,.081,milk)
    B(x,y+.073,z+.165,2.493,.082,.086,milk)
    B(x,y-1.004,z+.172,3.131,.173,.478,honey)
    B(x,y+1.058,z+.132,3.148,.072,.115,timber)
def rug(x,z,w,d,c):
    for j,clr in enumerate([timber,cream,c,wheat,c]):
        B(x,.023+j*.009,z,w-j*.164,.042,d-j*.164,clr,.02)
    for s in [-1,1]:
        for j in range(16):B(x+w*.504*s,.028,z+d*(j/16-.47),.191,.043,.086,wheat,.01)
        for i in range(5):B(x+w*(i-2)*.136,.079,z+s*(d*.5-.543),.154,.011,.154,cream,.005,(0,.785,0))
B(0,-.357,0,12.11,.619,8.91,'432b36',.167,None,3)
for j in range(19):
    z=(j-9)*.454
    for i in range(4):
        B((i-1.5)*2.967,-.083,z,2.956,.175,.448,pick(['db934f','efb36c','e9aa63','e69e57','e8a25c']),.022)
for a in [-1,1]:
    B(a*5.954,-.224,0,.165,.37,8.7,cedar)
    B(0,-.224,a*4.31,11.86,.37,.193,cedar)
for i in range(12):
    y=.157+i*.31;c=['f6c17e','ffd696','ffcd8a'][i%3]
    B(0,y,-4.295,11.958,.31,.19,c,.026)
    B(-5.878,y,0,.191,.31,8.691,c,.026)
for x,z in [(-5.816,4.163),(-5.816,-4.194),(5.816,-4.194),(-2.168,-4.194),(-5.816,-1.384)]:
    B(x,1.884,z,.34,3.901,.34,wood,.053)
    for y in [.207,3.489]:B(x,y,z,.415,.303,.413,cedar,.04)
for y in [.154,3.817]:
    B(0,y,-4.289,12.233,.311,.364,timber if y>1 else wood)
    B(-5.88,y,0,.364,.311,8.792,timber if y>1 else wood)
casement(-3.964,2.154,-4.143)
k=len(v);casement(0,2.112,0);spin(k,pi/2);shift(k,-5.738,0,2.2)
pot(-3.932,1.268,-3.914)
for i in range(22):
    x=-5.425+i*.521;y=3.688-.421*abs(sin(i*pi/7))
    if i:line(last,(x,y,-3.972),.026,timber,b=0)
    last=(x,y,-3.972)
    if i%2:lightbulb(x,y-.274,-3.973)
rug(-2.618,1.667,4.625,3.971,'c6543b')
rug(3.367,.73,3.758,4.04,'418d84')
finish('cabin',.541)
# Sleeping alcove
B(-4.121,.339,-2.372,2.306,.51,3.112,wood,.101)
B(-4.121,.789,-3.812,2.344,1.236,.226,cedar,.096)
B(-4.121,.624,-2.337,2.301,.429,3.014,'ffefd1',.149,None,3)
for i in [-1,1]:
    B(-4.121+i*.512,.872,-3.319,.962,.296,.673,milk,.139,(.122,0,i*.074),3)
B(-4.121,.821,-1.833,2.369,.316,2.203,'327e82',.149,None,3)
for i in range(4):
    for j in range(4):B(-4.121+(i-1.5)*.548,.974,-1.884+(j-1.5)*.469,.549,.048,.47,['56b8ae','f7bd62','309e94','f7e5a6'][(i+j)%4],.02)
B(-4.121,.999,-2.712,2.364,.154,.382,cream,.077)
B(-2.544,.499,-3.452,.794,.92,.728,wood)
B(-2.544,.953,-3.452,.866,.156,.835,honey)
C(-2.544,1.311,-3.452,.055,.613,wood)
C(-2.544,1.55,-3.452,.34,.488,'ffab31',.682,.038)
# Hearth stonework on west wall
k=len(v)
B(0,.118,0,2.148,.221,1.291,'877473')
B(0,.797,-.186,1.81,1.271,.665,'864336')
B(0,.706,.158,1.158,.959,.072,'3e2530')
for a in [-1,1]:
    for i in range(4):B(a*.764,.36+i*.296,.231,.443,.285,.577,pick(['aa5439','d17343','bb5844']),.045)
for j in range(4):B((j-1.5)*.493,1.279,.237,.487,.323,.581,'cc6548')
B(0,1.497,.072,2.211,.206,1.113,cedar)
B(0,2.621,-.211,1.285,2.141,.571,'b55636')
for j in range(5):B(.315*(-1)**j,1.812+j*.314,.105,.349,.171,.087,'e88c55')
for i in [-1,1]:
    B(0,.287,.352,1.026,.125,.146,wood,.06,(0,.334*i,0))
houseplant(.777,1.594,.151,.61)
spin(k,pi/2);shift(k,-5.221,0,.027)
# Couch with cushions, bookcase, radio, journals, reading light
B(-2.699,.367,3.126,3.433,.582,1.225,'246560',.214,None,3)
B(-2.699,.858,3.622,3.413,1.099,.411,'33877d',.196,None,3)
for j in [-1,1]:
    B(-2.699+j*1.582,.753,3.087,.371,.794,1.228,'429587',.161,None,2)
    B(-2.699+j*.699,.659,2.963,1.369,.324,.954,'6dc1a2',.126,None,3)
    B(-2.699+j*1.016,1.041,3.182,.667,.668,.317,gold if j<0 else 'ff9366',.127,(-.36,0,j*.16),3)
houseplant(-5.08,0,3.473,1.28)
for a in [-1,1]:
    B(-1.053+a*.729,1.253,-3.779,.124,2.51,.655,wood)
    B(-1.053,.458,-3.486,.688,.741,.135,cedar)
    for b in [-1,1]:B(-2.618+.837*a,.358,1.151+.358*b,.131,.573,.131,wood)
for j in range(4):B(-1.053,.345+.728*j,-3.78,1.582,.13,.692,cedar)
books(-1.57,1.144,-3.647,8);books(-1.57,1.868,-3.647,5)
houseplant(-.671,2.602,-3.786,.747)
B(-2.618,.708,1.151,2.138,.176,1.197,honey,.087,None,2)
books(-3.465,.802,1.414,3)
B(-2.477,1.074,1.057,.813,.535,.338,'b45935',.07,None,2)
for i in range(5):B(-2.693,.937+i*.069,1.231,.282,.036,.041,timber,.012)
for a in [-1,1]:C(-2.281+a*.093,1.013,1.249,.067,.053,wheat,1,0,12,(pi/2,0,0))
B(-2.279,1.204,1.232,.314,.092,.036,'94d49e')
line((-2.227,1.311,.952),(-1.922,1.838,.952),.028,blue)
houseplant(-1.888,.798,1.311,.591)
finish('lounge',.356)
# Kitchen: tiled backsplash, stove, deep sink, refrigerator, copper pans
for i in range(14):
    for j in range(5):B(.062+i*.395,.653+j*.373,-4.166,.384,.364,.099,[milk,'8ccac1','c7ecdd','fbe5ad'][(i*j+i+j)%4],.018)
B(2.192,2.517,-3.908,4.557,.147,.539,wood)
for i in range(6):
    x=.132+i*.308
    C(x,2.77,-3.922,.121,.373,pick([wheat,'8ea73b',milk,red]),1,.024)
    C(x,2.99,-3.922,.129,.081,timber)
for x in [2.117,2.816,3.539]:
    line((x,2.506,-3.838),(x,2.089,-3.838),.068,wood)
    C(x,1.911,-3.841,.243,.134,'aa5029',1,.021,18,(pi/2,0,0))
    C(x,1.911,-3.765,.198,.08,'e38c4c',1,.016,18,(pi/2,0,0))
houseplant(4.124,2.596,-3.946,.686)
B(5.096,1.228,-3.46,1.249,2.462,1.114,'438e83',.124,None,2)
for y,h in [(.851,1.607),(2.073,.736)]:
    B(5.096,y,-2.917,1.231,h,.273,'88ddc6',.103,None,2)
    B(4.711,y,-2.733,.095,h*.593,.141,cream,.041)
for j in range(3):B(5.214,1.345+j*.302,-2.763,.364,.238,.039,[milk,gold,pink][j],.013,(0,0,.19*(-1)**j))
# Sideboard and sink
B(5.254,.529,-.762,1.04,1.051,2.795,'589f8c')
for j in range(3):
    B(4.737,.576,-1.658+j*.895,.126,.854,.843,'9cc99c')
    S(4.631,.816,-1.658+j*.895,.082,.067,.065,wood)
B(5.217,1.084,-.762,1.156,.159,2.866,cream,.05)
B(5.161,1.162,-.985,.89,.139,1.044,'8097ab',.055)
B(5.161,1.235,-.985,.698,.032,.881,'56bdcb',.015)
line((5.547,1.171,-.941),(5.547,1.681,-.941),.066,blue)
line((5.547,1.661,-.941),(5.217,1.661,-.941),.074,blue)
line((5.217,1.691,-.941),(5.217,1.551,-.941),.071,blue)
houseplant(5.254,1.164,.19,.856)
for i in range(4):C(5.153,1.19+i*.046,-1.846,.252,.041,milk,1.106)
# Table & two spindle chairs
for a in [-1,1]:
    for b in [-1,1]:
        B(3.126+.75*a,.417,.603+.531*b,.138,.869,.141,wood)
        for d in [-1,1]:B(3.126+.37*a,.313,.603+d*1.366+b*.357,.094,.593,.101,wood)
    B(3.126,.57,.603+a*1.366,1.035,.179,.984,cedar,.072)
    for j in range(4):B(3.126+(j-1.5)*.255,1.033,.603+1.751*a,.087,.932,.106,wood)
    B(3.126,1.494,.603+1.751*a,1.071,.193,.113,cedar)
B(3.126,.923,.603,2.053,.174,1.769,cedar,.085,None,2)
B(3.126,1.014,.603,.784,.043,1.783,cream,.017)
C(2.466,1.134,.592,.213,.227,'de5731',1.343,.021)
for i in range(4):S(2.446+.135*cos(i*2.21),1.289,.583+.137*sin(i*2.21),.113,.12,.112,[gold,red,leaf,red][i])
houseplant(5.104,0,3.434,1.547)
finish('kitchen',.287)
# Small reversible props
C(0,.106,0,.127,.207,'f6eed2',1.091,.017)
C(0,.218,0,.116,.016,'663624')
C(-.151,.114,0,.076,.037,cream,1,.008,12,(pi/2,0,0))
finish('coffee')
for a in [-1,1]:
    B(.165*a,0,0,.354,.036,.44,teal,.01,(0,0,.227*a))
    B(.164*a,.029,0,.326,.042,.419,cream,.012,(0,0,.227*a))
    for j in range(4):B(.169*a,.054,-.129+j*.083,.207,.008,.018,cedar,.003,(0,0,.227*a))
finish('novel')
# A place setting that appears with the meal, then goes to the sink
C(0,.039,0,.286,.049,teal,1.184,.01,24)
C(0,.076,0,.29,.047,milk,1.068,.012,24)
B(.409,.046,0,.051,.062,.469,blue,.023)
finish('serving')
for id in [0,2,3,5,7,8,10,11,12,13,14,15,17,18,19,20]:
    if id in (7,17,20):
        C(0,.176,0,.148,.352,'d8f2ee',1.126,.012,18)
        C(0,.353,0,.124,.011,{7:milk,17:pink,20:'ffc235'}[id])
        line((.037,.304,.029),(.126,.55,-.057),.027,red)
    if id in (3,5,8):
        S(0,.158,0,.193,.195,.187,'e73432',14)
        S(.03,.347,.021,.141,.051,.079,leaf,8,(0,0,.372))
    if id in (11,2,19,13):
        C(0,.116,0,.192,.239,'97dacf',1.512,.022,18)
        C(0,.23,0,.247,.019,'ff9129' if id==13 else 'f0bf47')
        for j in range(7):
            S(.149*cos(j*2.4),.243,.142*sin(j*2.4),.066,.106 if id in (2,11) else .038,.066,pick([leaf,pine,red,cream]) if id!=2 else leaf,8)
    if id==0:
        C(0,.071,0,.109,.398,'ff7a22',.216,.016,12,(pi/2,0,0))
        S(0,.085,-.177,.109,.083,.108,leaf)
    if id==10:
        for j in [-1,1]:
            S(j*.086,.076,0,.093,.094,.199,'ec964a',12)
            for i in range(3):S(j*.086,.154,-.096+i*.092,.061,.018,.031,cream,7)
    if id==14:
        S(0,.097,0,.219,.12,.121,'d59056')
        S(.16,.143,.068,.023,.024,.023,dark)
        B(-.207,.085,0,.097,.149,.065,wood,.016)
    if id==12:
        for j in range(4):C(0,.041+j*.071,0,.195,.073,[wheat,pink,wheat,milk][j],1,.008,18)
        S(0,.337,0,.078,.092,.078,red)
    if id==15:
        C(0,.138,0,.149,.286,'ec882a',1,.019)
        C(0,.302,0,.163,.054,'d3412b')
        B(0,.167,.141,.152,.093,.042,cream,.009)
    if id==18:
        for j in [-1,0,1]:
            B(0,.064,j*.135,.373,.139,.124,gold,.052,None,2)
            S(0,.129,j*.135,.054,.021,.043,pine,8)
    finish('dish'+str(id),.083)
for c in ['573d39','4c5367','7f5c42','81a142']:
    S(0,0,0,1,1,1,c,10);finish('o'+c,0)
# Little stack of firewood
for i in range(3):
    for j in range(3-i):
        x=(j-1+.5*i)*.293;y=.162+i*.246
        C(x,y,0,.146,.649,'7f492c',1,.011,9,(pi/2,0,0))
        C(x,y,.327,.113,.025,'e6aa5d',1,0,9,(pi/2,0,0))
finish('logs')
# Padded quilt for sleeping. The cover is raised only when in use.
B(0,.031,0,1.321,.393,1.569,'3b9e99',.174,None,3)
for j in range(3):
    for i in [-1,0,1]:
        B(i*.373,.207,j*.381-.414,.371,.067,.38,[teal,'f3a934','68bfaa',cream][(i+j)%4],.031)
B(0,.244,-.686,1.364,.138,.301,cream,.068,None,2)
for a in [-1,1]:S(a*.437,.305,-.651,.112,.096,.117,skin)
finish('duvet',.12)
# A hand crank, sheave and a small supply chest for the cliffside lift
for i in [-1,1]:
    B(i*.32,.147,-.083,.763,.212,.653,timber)
B(0,.976,0,.206,1.943,.227,wood)
B(0,1.803,.525,.203,.193,1.787,cedar)
line((0,.764,0),(0,1.696,.904),.135,wood)
for y,z in [(1.822,1.298),(.931,0)]:
    C(0,y,z,.196,.376,blue,1,.023,14,(0,0,pi/2))
    C(0,y,z,.129,.412,wheat,1,.01,14,(0,0,pi/2))
    C(0,y,z,.071,.431,timber,1,.01,14,(0,0,pi/2))
line((.112,.945,.117),(.112,1.955,1.298),.041,wheat,b=.008)
finish('winch')
# Local Z is the axle. The handle faces Minh on the west side.
C(0,0,.244,.083,.102,blue,1,.012,16,(pi/2,0,0))
B(0,.117,.266,.086,.302,.082,blue,.024)
C(0,0,.302,.047,.032,gold,1,.01,12,(pi/2,0,0))
C(0,.234,.407,.054,.302,cedar,1,.012,14,(pi/2,0,0))
for z in [.321,.543]:C(0,.234,z,.065,.038,gold,1,.008,14,(pi/2,0,0))
finish('crank',.09)
C(0,-.5,0,.028,1,wheat,1,0,7)
finish('rope',0)
for i in [-1,1]:
    for j in [-1,1]:
        line((i*.412,.592,j*.366),(0,.972,0),.046,wheat)
        B(i*.411,.307,j*.357,.106,.591,.093,timber,.022)
for j in range(3):B(0,.126+j*.169,0,.869,.158,.747,cedar,.026)
B(0,.581,0,.918,.104,.809,honey,.026)
for a in [-1,1]:B(.301*a,.339,0,.081,.609,.822,blue,.019)
B(0,.347,.377,.429,.367,.081,milk,.027)
B(0,.347,.428,.209,.209,.035,teal,.01,(0,0,.785))
finish('supply')

# Reuse the same head and clothes when animating the arms.
lookup={}
for index,part in enumerate(body):
    if index not in arms:lookup[index]=len(v);v.append(part)
for a,b,c in triangles:
    if a in lookup and b in lookup and c in lookup:f.append((lookup[a],lookup[b],lookup[c]))
finish('torso',.214)
# Hinged front door. The origin is the left jamb.
B(.56,.991,0,1.103,1.728,.122,teal,.057)
for i in range(6):B(.101+i*.182,.997,.058,.177,1.662,.052,['3dada3','31938b'][i%2],.014)
roundwin(.571,1.369,.094,.226)
S(.925,.881,.142,.078,.079,.079,gold)
for y in [.461,1.562]:B(.094,y,.093,.211,.086,.043,blue,.014)
finish('frontDoor')
# Left and right arm rotate from the shoulder, along local X.
S(.024,-.164,0,.147,.224,.145,'317365',10,(0,0,.19))
S(.063,-.306,0,.143,.078,.143,'204559')
S(.106,-.393,0,.119,.124,.122,skin)
finish('sleeve',.114)
# Unit lengths along X. The renderer stretches each link between joints.
S(.45,0,0,.817,.143,.143,'317365',14)
finish('upperArm',.09)
S(.39,0,0,.731,.119,.119,'318875',14)
S(.687,0,0,.213,.132,.132,'204559',12)
finish('forearm',.09)
S(0,0,0,.117,.119,.115,skin,14)
S(.021,.051,.082,.082,.076,.059,skin,12)
finish('grip',.065)
# Bench by the drop
for a in [-1,1]:
    for b in [-1,1]:
        B(.896*a,.259,.204*b,.117,.528,.142,timber)
    B(.896*a,.659,-.253,.118,1.225,.109,wood,.023,(-.13,0,0))
    B(a*1.003,.644,.031,.141,.394,.131,wood)
    B(a*.996,.848,.026,.138,.091,.614,cedar)
for j in [-1,0,1]:
    B(0,.487,j*.199,2.221,.12,.196,pick([cedar,honey,'dd9859']),.027)
    B(0,.947+j*.184,-.315-j*.028,2.193,.166,.086,pick([cedar,honey,'d98147']),.024,(-.13,0,0))
    for a in [-1,1]:S(a*.883,.947+j*.184,-.261-j*.028,.032,.032,.02,blue,7)
B(0,.568,0,1.831,.105,.583,'63b5a7',.046)
finish('bench')
# Fishing tackle, spool, line, bobber and splash
for k in range(3):line((k*.676,-.044*k*k,0),((k+1)*.676,-.044*(k+1)**2,0),.047-.008*k,[timber,honey,cedar][k],b=.007)
B(.012,0,0,.598,.078,.078,'6f4325',.023)
for x in [-.277,.293]:C(x,0,0,.053,.038,gold,1,.008,14,(0,0,pi/2))
C(.377,-.087,0,.117,.092,blue,1,.019,14,(pi/2,0,0))
C(.377,-.087,.049,.082,.031,gold,1,.008,12,(pi/2,0,0))
for j in range(4):B(.675*j,-.044*j*j,0,.06,.061,.056,red,.011)
finish('rod',.09)
C(.5,0,0,.011,1,'fffbe2',1,0,6,(0,0,pi/2))
finish('line',0)
S(0,.037,0,.101,.129,.101,milk)
S(0,.113,0,.092,.087,.092,red)
C(0,.213,0,.018,.182,red)
finish('bobber')
for j in range(28):
    a=tau*j/28;b=tau*(j+1)/28
    if j%9:line((sin(a),0,cos(a)),(sin(b),0,cos(b)),.026,'d2fbff',b=0)
finish('ripple',0)
for i in range(3):
    skinFish=['f2812a','45b7c2','237fa0'][i]
    fin=['ffb122','ee7d3a','44b8bf'][i]
    S(0,0,0,.378,.173,.127,skinFish,14)
    S(.052,-.054,0,.295,.137,.121,'fff1cf',12)
    for a in [-1,1]:
        S(.212,.056,a*.098,.047,.047,.019,dark,8)
        S(.224,.072,a*.114,.012,.012,.009,milk,7)
        S(-.063,-.016,a*.123,.135,.059,.028,fin,8,(0,0,.379))
        S(-.393,a*.082,0,.143,.067,.042,fin,9,(0,0,-a*.621))
    S(-.064,.151,0,.149,.086,.036,fin,9)
    finish('trout'+str(i),.093)
# Faceted cliff blocks with strata, chipped corners, shale and trailing plants
for i in range(4):
    stone=['706678','827581','6f7180','87757a'][i]
    face=['95858b','9e8985','83818c','9f8d86'][i]
    for j in range(4):
        k=len(v)
        C(R(-.072,.072),1.42+j*2.414,-.084,1.609,2.866,stone if j%2==0 else face,R(.911,1.003),.104,7,(0,R(0,.19),0))
        for q in range(k,len(v)):
            p,n,c=v[q];p.x*=1.13;p.z*=.832
        B(R(-.376,.376),1.4+j*2.41,1.059,1.454,2.682,.586,face if j%2==0 else stone,.18,(0,R(-.16,.16),R(-.088,.088)))
        B(R(-.54,.54),2.413+j*2.416,1.278,1.89,.197,.559,'aa9591',.072,(0,.057,.036))
        if j==i or j==i-1:
            B(.05,2.596+j*2.416,1.365,1.779,.197,.692,'749850',.084)
            for h in range(4):
                x=R(-.632,.685)
                for u in range(random.randint(2,6)):
                    S(x+.082*sin(u*1.97),2.564+j*2.416-.274*u,1.649,.139,.215,.123,pick([pine,'588946','8caa43']),7)
    finish('crag'+str(i),.317)
# Canvas tent, log fire, provisions and well
for i,c in enumerate(['e39337','3a9299','cb5d3b','718f4b']):
    prism([(-1.49,.016),(1.49,.016),(.0,1.956)],0,2.134,c)
    prism([(-.803,.041),(.803,.041),(0,1.518)],1.093,.05,'483343')
    for a in [-1,1]:
        line((a*1.516,0,1.146),(0,2.064,1.146),.114,wheat)
        line((a*.824,.028,1.141),(0,1.528,1.141),.079,honey)
        line((a*.883,.921,1.128),(a*1.749,.08,1.541),.024,cream,b=0)
        B(1.749*a,.123,1.541,.078,.256,.085,wood,.019)
    B(0,2.024,0,.149,.121,2.514,timber)
    B(-.03,.082,1.23,1.25,.138,.587,'b97046')
    finish('tent'+str(i))
for i in range(9):
    a=tau*i/9;S(.585*cos(a),.103,.585*sin(a),.203,.147,.196,pick(['928891','aa9392','87869c']),7)
for a in [-1,1]:
    B(0,.164,.027,.855,.156,.145,wood,.041,(0,.67*a,0))
    line((.652*a,0,0),(.592*a,1.161,0),.066,wood)
B(0,1.093,0,1.553,.067,.074,wood)
C(0,.741,0,.311,.359,'3c4550',1.269,.051)
C(0,.928,0,.332,.053,'df9748')
for a in [-1,1]:line((.349*a,.866,0),(.177*a,1.108,0),.027,blue)
finish('cookfire')
C(0,.398,0,.382,.785,'3895a8',1,.028)
for y in [.065,.4,.746]:C(0,y,0,.417,.071,blue,1,.014,14)
C(0,.806,0,.316,.046,'81d6dd')
finish('waterButt')
B(0,.206,0,.634,.409,.42,cedar,.036)
for a in [-1,1]:B(a*.199,.227,0,.068,.451,.452,'815136')
finish('box')
# Backpackers wear the colour of their camp. Shoulder pivots and boots are separate.
for j,shirt in enumerate(['e79525','28988d','d35444','65864b']):
    coat=['ffbd36','3dd1c5','ff8263','a2cc53'][j]
    skin2=['ffc284','d59067','ffbf93','944e34'][j]
    B(0,.659,0,.582,.566,.403,shirt,.107)
    B(0,.433,0,.557,.214,.429,'354769',.085)
    B(0,.676,-.242,.621,.533,.349,'664434',.071)
    B(0,.748,-.424,.425,.212,.067,honey,.02)
    S(0,1.218,-.049,.485,.451,.434,hair,12)
    S(0,1.171,.065,.471,.436,.43,skin2,14)
    for a in [-1,1]:
        S(.177*a,1.185,.457,.061,.081,.041,dark,9)
        S(.187*a,1.211,.491,.022,.023,.011,milk,7)
        S(.413*a,1.329,.19,.092,.195,.126,hair,9)
        S(.314*a,.672,0,.127,.197,.155,coat,9,(0,0,a*.236))
        S(.356*a,.487,.093,.103,.139,.134,skin2,8)
        B(.175*a,.701,.178,.079,.489,.116,'663e29',.019,(0,0,-a*.21))
        line((0,1.072,.482),(a*.069,1.091,.471),.021,'8a422f')
    S(0,.892,.051,.347,.097,.284,wheat,10)
    S(0,1.533,-.053,.507,.302,.489,shirt,13)
    C(0,1.52,0,.536,.131,coat,.981,.025,16)
    if j%2==0:S(0,1.487,.379,.476,.052,.312,shirt)
    else:S(0,1.818,-.095,.117,.136,.12,cream)
    B(0,1.568,.526,.152,.111,.029,milk,.017)
    finish('scout'+str(j),.133)

# Small props for hand animation. Plate, spoon and page each have their own pivot.
C(0,.01,0,.282,.055,teal,1.13,.02,24)
C(0,.045,0,.283,.027,milk,1.018,.011,24)
finish('plate')
B(0,0,0,.167,.072,.132,gold,.03)
B(0,.036,0,.166,.023,.134,pine,.01)
finish('sponge')
line((0,0,0),(-.187,.017,.028),.021,blue)
S(-.202,.024,.031,.069,.032,.053,'acdee3',10)
finish('spoon')
B(.157,0,0,.304,.014,.403,cream)
for j in range(4):B(.156,.009,-.129+j*.083,.219,.006,.017,cedar)
finish('page')
C(0,.136,0,.166,.268,'6d8ca2',1.292,.019,18)
for y in [.029,.244]:C(0,y,0,.177+.2*y,.023,'b5d4e3')
C(0,.265,0,.204,.017,milk)
finish('pail')
C(0,0,0,.165,.339,teal,1.16,.017)
C(0,.154,0,.202,.056,light)
line((0,-.089,.097),(0,.134,.469),.058,teal)
S(0,.129,.46,.109,.11,.072,gold)
for i in range(7):
    a=pi*i/7
    line((0,.109+.167*sin(a),.147*cos(a)),(0,.109+.167*sin(a+pi/7),.147*cos(a+pi/7)),.029,honey)
finish('wateringCan')
for side in [-1,1]:
    for z,r,c in [(0,.122,blue),(.153,.149,dark),(.231,.118,light),(-.182,.096,timber)]:
        C(side*.157,0,z,r,.25 if z==0 else .119,c,1,.012,12,(pi/2,0,0))
B(0,0,0,.36,.125,.19,blue)
finish('binoculars')
line((-.354,0,0),(.354,0,0),.084,timber)
for a in [-1,1]:S(a*.354,0,0,.019,.072,.069,honey)
finish('kindling')
# Bắp, a small golden mountain dog with a blue scarf.
fur='d88032'
S(0,.371,0,.276,.261,.431,fur,14)
S(0,.34,.198,.238,.238,.244,cream,12)
C(0,.541,.209,.261,.118,'168799',.95,.027,16)
S(0,.459,.427,.068,.073,.038,gold,9)
finish('pupBody',.114)
S(0,-.13,0,.088,.177,.094,fur)
S(0,-.266,.028,.093,.076,.123,cream)
finish('pupPaw',.074)
S(0,.179,-.105,.1,.228,.109,fur,10,(-.486,0,0))
S(0,.332,-.122,.097,.113,.143,cream,10)
finish('pupTail',.087)
S(0,0,0,.351,.306,.318,fur,18)
S(0,-.107,.194,.301,.16,.139,cream,14)
S(0,-.164,.306,.106,.077,.039,dark,12)
S(0,-.214,.331,.071,.091,.032,'fa7879',10)
S(0,.078,.276,.071,.18,.048,cream)
for a in [-1,1]:
    S(a*.234,.223,-.036,.124,.216,.091,'874728',10,(0,0,-a*.351))
    S(a*.247,.257,.028,.069,.136,.039,'f29b86',9,(0,0,-a*.351))
    S(a*.149,.023,.283,.049,.066,.037,'332134',12)
    S(a*.139,.049,.314,.016,.018,.011,milk,7)
    S(a*.089,-.099,.306,.116,.094,.091,milk,12)
    S(a*.222,-.06,.238,.064,.031,.031,pink,8)
    S(a*.149,.13,.252,.061,.03,.026,cream,8)
S(0,-.058,.39,.067,.054,.048,dark,11)
finish('pupHead',.152)
# Fortified refuges. Sections run along X. The gate folds about the left post.
for gate in [False,True]:
    for i in range(8):
        x=(i-3.5)*.246
        h=1.32+.126*sin(i*13.15)
        C(x,h*.5,0,.138,h,[wood,cedar,timber,wood][i%4],1,0,7)
        C(x,h+.092,0,.135,.226,honey,.09,0,7)
    for y in [.313,.938]:
        B(0,y,.116,2,.116,.095,'674333')
        for x in [-.84,.84]:S(x,y,.167,.047,.047,.028,blue,6)
    if gate:
        B(0,.68,.179,2,.116,.103,wood,0,(0,0,.387))
        shift(0,1,0,0)
    finish('stockGate' if gate else 'stockWall',.139)
for a in [-1,1]:
    for b in [-1,1]:
        x,z=a*.576,b*.531
        C(x,1.275,z,.088,2.55,wood)
        line((x,.184,z),(-x,1.62,z),.048,cedar)
    B(0,2.27,a*.536,1.337,.088,.104,honey)
    B(.376*a,2.847,0,.969,.123,1.776,teal,.031,(0,0,-a*.441))
B(0,1.663,0,1.498,.17,1.491,cedar)
B(0,3.082,0,.162,.139,1.802,'195860')
C(0,2.097,0,.226,.672,'ffcc51',.876,.034)
finish('lookout')
for i in range(12):
    z=(i-5.5)*.321
    B(0,-.073,z,1.978,.167,.314,[wood,cedar,honey,cedar][i%4],.029)
for a in [-1,1]:
    for i in range(4):C(a*.966,.172,-1.787+i*1.193,.086,1.069,timber,1,0,8)
    B(a*.966,.604,0,.103,.118,3.837,cedar)
    B(a*.609,-.197,0,.174,.203,4.02,timber)
finish('footbridge')

# The black hood and double red sash distinguish the cliff gang from every camp.
red='db4131';ink='263043'
B(0,.63,0,.58,.55,.42,ink,.1)
B(0,.43,0,.56,.19,.42,blue,.06)
B(0,.49,0,.6,.106,.44,red,.03)
S(0,1.186,0,.473,.483,.437,ink,14)
S(0,1.223,.317,.406,.184,.157,'f2ac78')
S(0,1.039,.186,.445,.206,.307,'36445b',12)
C(0,1.408,0,.448,.128,red,.957,.02,14)
S(.32,1.37,-.339,.138,.111,.13,red)
for a in [-1,1]:
    S(.158*a,1.216,.458,.051,.069,.031,dark)
    B(.158*a,1.29,.456,.12,.034,.032,ink,.01,(0,0,a*.241))
    line((.32,1.36,-.312),(.49+.09*a,1.14+.12*a,-.537),.093,red)
B(0,.681,-.214,.172,.693,.052,red,.02,(0,0,-.83))
B(0,.681,-.219,.172,.693,.056,red,.02,(0,0,.83))
C(0,.676,-.268,.091,.045,gold,1,0,9,(pi/2,0,0))
finish('raider')
line((0,0,0),(.237,-.13,0),.197,blue,b=.057)
line((.22,-.13,0),(.43,.032,0),.16,ink,b=.053)
S(.449,.041,0,.11,.117,.116,'ed995f',8)
finish('climbArm')
# Compact winch mounts with three independent mechanisms on each face
for a in [-1,1]:
    B(.38*a,.19,-.39,.145,.615,.545,wood)
    B(.38*a,.26,-.246,.192,.104,.894,cedar)
    line((.38*a,.019,-.579),(.38*a,.236,.127),.08,timber)
    C(.38*a,.29,-.055,.226,.14,blue,1,.018,10,(0,0,pi/2))
    C(.38*a,.29,-.055,.152,.158,gold,1,.014,10,(0,0,pi/2))
    C(.38*a,.29,-.055,.084,.172,timber,1,0,10,(0,0,pi/2))
C(0,.293,-.055,.126,.712,wheat,1,.01,12,(0,0,pi/2))
B(0,.48,-.39,.91,.136,.21,teal)
for j in [-1,0,1]:B(j*.238,.49,-.276,.125,.115,.029,gold,.008,(0,0,.31))
finish('rimGear')
for a in [-1,1]:
    B(.472*a,-.4,0,.052,.831,.052,wheat,.01)
    B(0,-.402+.4*a,0,.99,.079,.082,cedar)
for j in range(-3,4):
    k=.118*j
    line((k,-.024,0),(k,-.8,0),.028,cream,b=0)
    line((-.452,-.4+k,.01),(.452,-.4+k,.01),.031,cream,b=0)
finish('net',.05)
B(0,-.27,0,1.13,.51,.221,teal)
for a in [-1,1]:
    B(.42*a,-.27,0,.088,.55,.25,gold)
    line((.33*a,-.275,-.62),(.33*a,-.275,-.08),.109,blue)
B(0,-.275,.121,.246,.246,.052,cream,.02,(0,0,.785))
finish('ram')
C(0,-.21,0,.183,1.16,wood,1,.02,12,(0,0,pi/2))
for a in [-1,1]:
    C(a*.43,-.21,0,.201,.087,blue,1,.01,12,(0,0,pi/2))
    B(.413*a,.094,0,.052,.519,.052,wheat)
for i in range(-1,2):B(i*.213,-.21,.176,.089,.208,.035,gold,.007,(0,0,.39))
finish('stopBar')
# Outbound supplies and inbound trade goods have different liveries.
for a in [-1,1]:
    for b in [-1,1]:line((a*.411,.59,b*.36),(0,.97,0),.046,wheat)
    B(a*.286,.324,0,.089,.645,.791,honey)
B(0,.315,0,.92,.555,.754,teal,.072)
B(0,.557,0,.959,.142,.784,blue)
for i in [-1,0,1]:
    B(i*.117,.309,.393,.083,.178,.052,gold,.025)
    S(i*.117,.401,.393,.04,.063,.024,wheat)
finish('armoryBox')
# Short wooden stock and brass scope. The local X axis points downrange.
B(-.126,0,0,.479,.19,.154,wood,.048)
B(.216,.038,0,.487,.144,.141,blue)
C(.639,.066,0,.049,.556,ink,1,0,9,(0,0,pi/2))
C(.866,.066,0,.064,.094,honey,1,0,9,(0,0,pi/2))
B(.044,-.087,0,.117,.198,.094,timber,.023,(0,0,-.36))
B(.25,.127,0,.184,.078,.093,ink)
C(.243,.201,0,.062,.426,blue,1,0,10,(0,0,pi/2))
for i in [.076,.424]:C(i,.201,0,.083,.078,gold,1,0,10,(0,0,pi/2))
C(.466,.201,0,.066,.015,light,1,0,10,(0,0,pi/2))
finish('rifle',.094)
B(0,.17,0,.533,.34,.279,'d95e39',.047)
B(0,.349,0,.209,.09,.114,timber)
for w,h in [(.22,.074),(.074,.22)]:B(0,.17,.147,w,h,.035,cream,.009)
finish('medkit')
C(0,.201,0,.124,.289,'ffe56a',1,0,9)
for y in [.054,.337]:C(0,y,0,.159,.081,blue,1,0,9)
for a in [-1,1]:line((a*.118,.337,0),(0,.475,0),.036,cedar)
finish('lantern')
B(0,.157,0,.086,.428,.091,honey)
B(0,.367,0,.336,.134,.136,blue)
finish('hammer')

# Two kneeling scavengers. Head pivots at the neck above forward-facing arms.
for i,(cloth,flesh) in enumerate([('894569','90c887'),('417595','85c49b')]):
    for side in [-1,1]:
        B(.176*side,.15,-.072,.241,.257,.578,blue,.069)
        B(.176*side,.146,-.413,.208,.262,.227,ink,.038)
        line((side*.242,.614,.139),(side*.341,.205,.557),.191,cloth,b=.041)
        line((side*.341,.205,.557),(side*.272,.167,.838),.153,flesh)
        B(side*.292,.168,.848,.212,.138,.224,flesh,.034)
    B(0,.483,.062,.562,.612,.378,cloth,.081,(.547,0,0))
    B(0,.263,-.087,.587,.146,.454,blue,.047)
    finish('kneel'+str(i),.147)
    B(0,.074,.135,.817,.696,.749,flesh,.134,None,2)
    B(0,.39,.064,.844,.209,.72,ink,.084)
    for a in [-1,1]:
        S(.18*a,.107,.476,.122,.123,.04,'334451',8)
        S(.18*a,.103,.514,.065,.071,.033,'ffef64',8)
        S(.411*a,.035,.086,.069,.101,.065,flesh,7)
    B(0,-.146,.493,.366,.182,.051,'472d41',.02)
    for a in [-1,1]:B(a*.104,-.114,.531,.054,.071,.033,cream,.01)
    spin(0,1.192,axis='X')
    finish('gnaw'+str(i),.134)

# Each unit spans the gap between the centres of two trap mounts. Overlap
# the ends slightly where the platform curves around the rim.
B(0,-.075,-.474,1.075,.136,.752,wood,.026)
B(0,-.079,-.124,1.069,.138,.091,teal,.021)
for a in [-1,1]:
    B(a*.211,-.064,-.446,.046,.161,.756,honey,.014)
    C(a*.212,-.078,-.071,.026,.028,blue,1,0,7,(pi/2,0,0))
# Two taut strands at the front pass through the brass guides.
for y in [.139,.302]:
    C(0,y,-.265,.026,1.02,wheat,1,0,7,(0,0,pi/2))
B(0,.199,-.265,.083,.446,.116,timber,.021)
B(0,.41,-.265,.126,.144,.175,blue,.026)
B(0,.439,-.265,.079,.121,.192,'9cf5ce',.026)
B(0,.519,-.265,.144,.062,.208,honey,.013)
finish('rimLink',.087)
# On the north boundary the mechanisms stand on the rock shelf.
B(0,-.51,0,1.041,1.005,.517,timber,.047)
for y in [-.832,-.184]:
    B(0,y,0,1.058,.103,.567,cedar,.012)
for a in [-1,1]:
    B(a*.288,-.505,0,.074,1.019,.534,wood,.014)
finish('rimBase',.137)

# Six valley crops. Keep geometry lightweight: a bed instantiates nine.
def foliage(h=.16,span=.16):
    for i in range(5):
        k=len(v)
        S(span*.68,h,0,span,.052,.082,[leaf,pine,'8bbf38'][i%3],7,(0,0,.48))
        spin(k,i*tau/5)
def cob():
    S(0,.018,0,.127,.24,.127,'ffb522',9)
    for j in range(5):
        for i in range(6):
            k=len(v)
            S(.107,.084*j-.141,0,.036,.042,.051,'ffdf47' if (i+j)%3 else 'fff29a',5)
            spin(k,i*tau/6)
C(0,.28,0,.028,.59,pine,1,0,6)
k=len(v);cob();shift(k,.07,.412,.05)
for a in [-1,1]:
    S(.111*a,.295,.013,.072,.261,.111,leaf,8,(.24,0,-.57*a))
S(-.126,.398,-.019,.086,.257,.094,'8ac833',8,(0,0,.29))
finish('sweetcorn',.1)
foliage(.247,.14)
for i in range(3):
    k=len(v)
    S(.128,.098,0,.163,.117,.115,'dd924b',9)
    for a in [-1,1]:S(.134+.051*a,.196,.035,.016,.014,.017,'af612a',6)
    spin(k,i*tau/3)
finish('tater',.095)
foliage(.29,.155)
for a in [-1,1]:
    k=len(v)
    S(0,.26,0,.104,.242,.105,'278643',9)
    for j in range(4):S(.02,.143+.078*j,.099,.015,.023,.012,'bfe864',6)
    S(0,.488,0,.042,.042,.038,gold,6)
    spin(k,.46*a,axis='Z');shift(k,.241*a,.02,.032*a)
finish('cuke',.115)
for x,z,s in [(-.127,.088,.75),(.117,.069,.85),(-.064,-.106,1.04)]:
    k=len(v)
    C(0,.145,0,.065,.279,cream,.683,.01,9)
    S(0,.295,0,.195,.131,.195,'994227',10)
    S(0,.244,0,.168,.058,.168,'ffe6ac',8)
    for a in [-1,1]:B(0,.418,0,.179,.012,.032,cream,.003,(0,a*.783,0))
    shift(k,x,0,z,s)
finish('shiitake',.1)
C(0,.287,0,.025,.55,pine,1,0,6);foliage(.416,.163)
for x,z,color in [(-.103,.103,'fd4827'),(.129,-.067,'ffad13')]:
    for i in range(3):S(x+.067*sin(i*tau/3),.221,z+.066*cos(i*tau/3),.099,.145,.104,color,8)
    C(x,.368,z,.034,.1,pine,1,0,6)
finish('bellPepper',.112)
foliage(.092,.205)
S(0,.258,0,.242,.231,.242,'9ada43',11)
for i in range(9):
    k=len(v);S(.14,.254,0,.113,.224,.038,'17864b',8);spin(k,i*tau/9)
C(0,.492,0,.022,.061,pine,1,0,6)
finish('melon',.085)
# Harvest-time dishes. Bowls, plates, fritters and juices.
for i in [23,26]+list(range(27,41)):
    if i in (32,33,34):
        color={32:'fa5261',33:'ffcf3e',34:'82c744'}[i]
        C(0,.174,0,.116,.337,'bbf2eb',1.28,.011,14)
        C(0,.196,0,.12,.286,color,1.26,.01,14)
        C(0,.341,0,.156,.026,cream,1,.008,14)
        line((0,.245,0),(.112,.531,-.067),.03,red)
        S(-.086,.349,.014,.085,.036,.044,leaf,8,(.04,0,-.315))
        S(-.036,.353,.061,.066,.042,.042,color,8)
    elif i in (31,35,36,38,39):
        C(0,.107,0,.178,.211,['269c97','ec664a','36aabc'][i%3],1.55,.018,16)
        C(0,.202,0,.271,.041,cream,1,.009,16)
        C(0,.227,0,.254,.025,'fcb756' if i!=35 else 'dbb480',1,.008,16)
        colors={31:[leaf,'b6ec76',red],35:['a85629',cream,pine],36:[wheat,'ff701f',leaf],38:[gold,red,leaf,cream],39:['f12752',red,'fced94',leaf]}[i]
        for j in range(11):
            r=.175 if j<8 else .065
            S(r*sin(j*2.38),.269,r*cos(j*2.38),.062,.054,.051,colors[j%len(colors)],7)
        if i==38:
            for a in [-1,1]:B(a*.28,.169,0,.093,.052,.159,timber,.02)
    elif i==23:
        S(0,.069,0,.093,.255,.092,'339544',10,(pi/2,0,0))
        for j in range(5):S(.016,.158,.071*j-.14,.014,.015,.021,'a8d75b',6)
    elif i==26:
        for j in range(7):
            k=len(v)
            S(0,.197,0,.036,.049,.052,'25803c',7)
            spin(k,(j-3)*.338,axis='Z');spin(k,pi,axis='Z')
            shift(k,0,.246,0)
        prism([(-.187,.12),(0,.071),(.187,.12),(0,.298)],0,.102,'f63543')
        for j in [-1,0,1]:S(.064*j,.153,.051,.012,.023,.009,dark,6)
    elif i==27:
        k=len(v);cob();spin(k,pi/2,axis='Z');shift(k,0,.139,0)
        B(0,.262,0,.132,.028,.082,cream,.01)
    elif i==28:
        for a in [-1,1]:S(.088*a,.105,0,.132,.105,.223,'bb692d',10,(0,0,a*.24))
        S(0,.195,0,.095,.048,.164,milk,10)
        for j in [-1,0,1]:B(.023*j,.24,.069*j,.03,.015,.052,pine,.005,(0,j*.5,0))
    elif i in (29,40):
        C(0,.085,0,.202,.132,'dc7425' if i==40 else 'c98643',1.13,.026,16)
        C(0,.151,0,.194,.027,'ffa718' if i==40 else 'af4a28',1,.009,16)
        for j in [-1,0,1]:
            B(j*.088,.174,0,.041,.023,.332,cream,.008)
            B(0,.19,j*.088,.332,.023,.041,wheat,.008)
    elif i==30:
        for j in range(4):S(.083*sin(j*pi/2),.122,.083*cos(j*pi/2),.119,.147,.115,red,9)
        for j in range(7):S(.092*sin(j),.241,.092*cos(j),.053,.041,.062,[leaf,wheat,cream][j%3],7)
    elif i==37:
        S(0,.066,0,.219,.068,.207,gold,11)
        for j in range(8):B(.155*sin(j),.119,.145*cos(j),.07,.049,.054,[red,leaf,cream][j%3],.014)
    finish('dish'+str(i),.083)

# Independent sleeping, walking and reaching poses for Miso.
for closed in [False,True]:
    S(0,0,0,.33,.293,.268,'ffad39',14)
    for a in [-1,1]:
        C(.165*a,.149,.03,.129,.261,'df7128',.07,.017,9,(0,0,-a*.24))
        C(.167*a,.166,.068,.084,.155,pink,.11,.008,8,(0,0,-a*.24))
        S(.129*a,-.016,.259,.055 if closed else .039,.014 if closed else .052,.029,'332432',8)
        if not closed:S(.132*a,.005,.284,.013,.016,.01,milk,7)
        S(.065*a,-.09,.269,.081,.063,.035,milk,9)
    S(0,-.067,.307,.041,.026,.026,timber)
    for j in [-1,0,1]:S(.072*j,.198,.173,.023,.086,.039,'c26126',7,(.71,0,0))
    finish('catNap' if closed else 'catHead',.1)
S(0,.303,-.055,.245,.233,.372,'f9942f',12)
S(0,.314,.232,.21,.082,.22,'25a2a4')
S(0,.278,.451,.049,.054,.051,gold)
finish('catBody',.09)
S(0,-.073,0,.073,.119,.081,'ee872b',8)
S(0,-.151,.016,.087,.084,.106,milk,9)
finish('catPaw',.1)
for i in range(8):S(-.096*sin(i*.56),i*.057,-.032*i,.079,.08,.077,[milk,'f49d2b','ca6522','f49c25'][i//2],7)
finish('catTail',.09)
S(0,0,0,.127,.126,.127,'ed527b',11)
for j in range(4):S(0,0,0,.132,.132,.015,'ffa6c8',10,(j*.33,j*.64,0))
finish('yarn',.1)
S(0,0,0,.139,.139,.139,'e95628',12)
C(0,0,0,.144,.053,cream,1,.007,13)
for a in [-1,1]:S(0,.12*a,0,.071,.026,.071,'3ab0ac',9)
finish('fetchBall',.09)
for a in [-1,1]:
    S(a*.056,0,0,.057,.125,.027,'47c5ce' if a>0 else 'f86374',9,(0,0,-a*.34))
C(0,-.082,0,.019,.151,gold,1,0,7)
finish('featherToy',.08)

# Read the same IDs and colours as the browser. Requires Node on PATH.
import json, subprocess
catalog=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import {plants,additions} from './dist/catalog.js';import {species} from './dist/lake.js';console.log(JSON.stringify({plants,additions,species}))"]))

# Freshwater fish. The body points along X so the rod can tilt the catch.
for key,(_,_,_,_,_,skin,fin) in catalog['species'].items():
    i=int(key)
    h={9:.175,41:.207,42:.198,43:.148,44:.136,45:.115,46:.22,47:.185,48:.139,49:.143,50:.108,51:.207}[i]
    l=.408 if i in (43,45,49,50) else .339
    S(0,0,0,l,h,.115,skin,9)
    S(.029,-h*.49,0,l*.812,h*.614,.109,'ffefd1',7)
    for side in [-1,1]:
        S(l*.61,h*.25,side*.094,.048,.05,.021,dark,6)
        S(l*.64,h*.34,side*.112,.015,.017,.009,milk,4)
        S(-l*1.102,side*.081,0,.16 if i==51 else .129,.061,.029,fin,6,(0,0,-side*.623))
        S(-.012,-h*.122,side*.116,.114,.049,.018,fin,6,(0,0,.401))
        if i in (44,42,48):line((l*.81,-.019,side*.05),(l+.061,-.1,side*.149),.014,skin,b=0)
        if i==49:S(-.044,0,side*.111,.205,.031,.014,fin,6)
        if i in (9,45,46,50):
            for k in range(3):B(-.215+k*.075,.039,side*(.079+.016*k),.029,h*.84,.014,fin,0,(0,0,.4))
    S(-l*.29,h*.842,0,.152,.078,.024,fin,6)
    if i==50:S(.334,.019,0,.181,.061,.078,skin,7)
    finish('fish'+key,.071)

# Crops are instanced nine times per bed. Use small silhouettes and flat facets.
for key,(_,_,_,_,c) in catalog['plants'].items():
    i=int(key)
    if i in (52,55):
        for j in range(3):
            x=(j-1)*.127
            if i==55:
                C(x,.243,0,.053,.49,c,1,0,7)
                for y in (.12,.26,.4):C(x,y,0,.057,.022,cream,1,0,6)
                S(x,.492,0,.049,.138,.059,leaf,6,(0,0,.44*(j-1)))
            else:
                C(x,.174,0,.018,.341,leaf,1,0,5)
                S(x-.036,.373,.001,.057,.149,.052,c,7,(0,0,.45))
                S(x+.049,.218,0,.031,.162,.036,'9cc82f',5,(0,0,-.412))
    elif i in (53,54,56,68,69,70):
        for j in [-1,1]:
            S(j*.104,.202,0,.094,.181,.091,c,8,(0,0,-j*.41))
            if i==54:S(j*.068,.107,0,.092,.083,.084,c,6)
            if i in (53,56):
                for n in range(3):S(j*(.066+n*.03),.111+n*.08,.073,.051,.052,.048,'c5e858',5)
            S(j*.081,.383,0,.124,.044,.085,pine,6,(0,0,j*.32))
        C(0,.424,0,.021,.119,leaf,1,0,5)
    elif i in (57,58,59,60,61):
        if i==61:
            for j in range(4):S(.098*(j-1.5),.115+(j%2)*.052,.043*(j%2),.105,.123,.104,c,7)
        elif i==60:
            for j in range(6):S(.104*cos(j*pi/3),.134,.104*sin(j*pi/3),.083,.121,.077,c,6)
        else:S(0,.136,0,.192,.212 if i==58 else .159,.162,c,9,(0,0,.498 if i==57 else 0))
        for s in [-1,0,1]:S(s*.061,.339,0,.052,.14,.066,pine if s else leaf,6,(0,0,-s*.534))
    elif i==62:
        C(0,.121,0,.085,.247,'8fba44',1,0,7)
        for j in range(6):S(.128*cos(j),.285,.128*sin(j),.101,.099,.106,c if j%2 else pine,6)
        S(0,.38,0,.143,.105,.134,c,7)
    elif i in (63,64,65,66,67):
        for j in range(7):
            k=len(v)
            r=.037 if i==65 else .107
            S(.086,.194,0,r,.13 if i==63 else .209,r*.55,leaf if j%3==0 else c,6,(0,0,-.18 if i==65 else -.774))
            spin(k,j*tau/7)
        S(0,.244,0,.062,.193,.051,c,6)
    elif i in (73,74):
        for j in range(8):S(.118*cos(j*2.1),.116+j*.035,.116*sin(j*2.1),.085,.084,.085,c,6)
        for j in [-1,1]:S(j*.079,.423,0,.132,.042,.071,pine,6,(0,0,j*.22))
    elif i==71:
        S(0,.192,0,.154,.2,.144,c,9)
        for j in range(5):S((j-2)*.042,.428,0,.046,.146,.065,leaf if j%2 else pine,6,(0,0,-.361*(j-2)))
        for j in range(3):S((j-1)*.077,.196,.138,.024,.029,.018,'c16822',5)
    else:
        S(0,.173,0,.202,.174,.181,c,9)
        if i==72:
            for j in range(3):S(0,.177,0,.205,.179,.02,cream,7,(0,j*pi/3,0))
        S(.065,.359,0,.129,.048,.074,pine,7,(0,0,.35))
        C(0,.338,0,.026,.116,leaf,1,0,6)
    finish('garden'+key,.077)

for key,(_,_,_,_,_,shape,req,c) in catalog['additions'].items():
    i=int(key)
    topping=[pine,red,gold,cream,leaf][i%5]
    if shape=='drink':
        C(0,.163,0,.111,.313,c,1.24,0,12)
        C(0,.315,0,.139,.032,cream,1,0,12)
        C(.043,.373,0,.013,.228,teal,1,0,6,(0,0,-.283))
        S(-.084,.357,0,.069,.032,.05,leaf,6,(0,0,-.36))
        S(.015,.176,.119,.039,.044,.012,milk,6)
    elif shape=='jar':
        C(0,.144,0,.148,.278,c,1,0,12)
        C(0,.287,0,.153,.04,timber,1,0,12)
        C(0,.163,0,.151,.102,cream,1,0,12)
        S(.029,.156,.146,.039,.038,.014,leaf,6)
    elif shape=='block':
        for j in range(3):B((j-1)*.099,.086+j*.035,0,.144,.149,.247,c,.019,(0,-.11*j,.133*j))
    elif shape in ('bowl','soup','rice','noodle'):
        C(0,.103,0,.154,.191,teal if i%2 else red,1.57,0,12)
        C(0,.193,0,.246,.022,milk,1,0,12)
        C(0,.209,0,.231,.014,c,1,0,12)
        if shape=='noodle':
            for j in range(5):S(0,.241,(j-2)*.056,.182,.028,.029,wheat,6,(0,.081*j,0))
        elif shape=='rice':S(0,.201,0,.203,.112,.203,c,8)
        for j in range(7):
            a=j*2.4+i
            B(.155*cos(a),.225+.044*(shape in ('noodle','rice')),.136*sin(a),.059,.046,.059,[topping,cream,leaf,red][j%4],0,(0,a,.316))
    elif shape=='pie':
        C(0,.076,0,.211,.119,wheat,1.144,0,12)
        C(0,.143,0,.216,.027,c,1,0,12)
        for j in range(6):S(.143*cos(j),.164,.136*sin(j),.046,.024,.046,[milk,leaf,red][j%3],5)
    elif shape=='cake':
        C(0,.124,0,.172,.217,wheat,.98,0,12)
        C(0,.147,0,.178,.05,c,1,0,12)
        C(0,.247,0,.175,.056,milk,1,0,12)
        for j in range(3):S(.071*cos(j*2),.289,.071*sin(j*2),.057,.065,.055,c,7)
    elif shape=='cookie':
        for j in range(3):
            C((j-1)*.063,.055+j*.064,0,.152,.061,c,1,0,10)
            for n in range(3):S(.085*cos(n*2)+(j-1)*.063,.091+j*.064,.088*sin(n*2),.025,.019,.028,timber,5)
    elif shape=='bread':
        S(0,.122,0,.252,.127,.146,'cf7638',9)
        for j in [-1,0,1]:S(j*.094,.208,0,.032,.021,.119,c,6,(0,.306,0))
    elif shape=='skewer':
        B(0,.129,0,.58,.028,.027,wood,0)
        for j in range(4):B((j-1.5)*.11,.137,0,.103,.146,.127,[c,red,gold,pine][j],.022,(.54*j,0,.13))
    elif shape=='roast':
        for j in [-1,1]:
            S(.087*j,.102,0,.115,.083,.207,c,8)
            S(.087*j,.156,.025,.072,.046,.135,wheat,6)
        for j in range(5):B(.07*cos(j),.203,.132*sin(j*3),.051,.026,.052,leaf,0)
    elif shape=='fish':
        C(0,.042,0,.23,.052,cream,1.1,0,12)
        S(.011,.116,0,.204,.084,.094,c,9)
        for j in [-1,1]:S(-.194,.131,.052*j,.081,.033,.047,c,6,(0,-j*.566,0))
        for j in range(4):B(-.087+.046*j,.193,0,.019,.019,.131,pine if j%2 else wheat,0,(0,.338,0))
        S(.149,.167,.031,.024,.023,.024,dark,6)
    else:raise ValueError(shape)
    finish('dish'+key,.061)

# Barn animals face local +X. Heads and feet pivot separately, allowing
# the neck to lower towards the feed without tipping the whole body.
for name,coat,mask in [('goat','dfac6b','f8e6ba'),('sheep',milk,'674746'),('buffalo','47516a','30394f')]:
    wool=name=='sheep';ox=name=='buffalo'
    S(0,.715,0,.665,.398,.383,coat,11)
    if wool:
        for n in range(16):
            S(.439*cos(n*2.4),.72+.17*sin(n*4.1),.274*sin(n*2.4),.244,.259,.199,cream if n%5==0 else milk,7)
    else:
        S(-.602,.828,0,.088,.19,.071,mask,7,(0,0,-.418))
        S(.328,.775,0,.319,.387,.37,coat,9)
        if not ox:S(-.201,.719,0,.162,.406,.372,cream,9)
    finish(name,.13)
    C(0,-.15,0,.092,.392,mask if wool else coat,.87,0,8)
    B(.026,-.343,0,.224,.147,.198,dark,.032)
    finish(name+'Leg',.04)
    S(.109,.134,0,.203,.284,.218,coat,9,(0,0,-.48))
    S(.251,.291,0,.321,.317,.3,mask,10)
    S(.492,.193,0,.177,.153,.212,'a99ba3' if ox else 'd69487' if wool else cream,8)
    C(.069,.119,0,.23,.078,teal if wool else red,1,0,11)
    S(.283,.079,0,.076,.092,.073,gold,6)
    for side in (-1,1):
        S(.116,.375,side*.319,.102,.072,.179,mask,7,(.239*side,0,0))
        S(.396,.351,side*.244,.063,.063,.044,dark,7)
        S(.426,.378,side*.273,.018,.021,.016,milk,5)
        S(.641,.199,side*.078,.024,.023,.029,dark,6)
        if ox:
            line((.17,.49,.168*side),(.099,.501,.585*side),.129,'c5ad93',b=0)
            line((.099,.501,.585*side),(-.016,.715,.764*side),.086,cream,b=0)
        elif not wool:
            C(.08,.661,.14*side,.074,.352,'8e6549',.145,0,7,(.16*side,0,.4))
    if wool:
        for n in (-1,0,1):S(.254,.544,n*.15,.161,.116,.124,milk,7)
    if name=='goat':C(.427,-.001,0,.022,.248,cream,4,0,7)
    finish(name+'Head',.084)
for name,body,wing,cap in [('duck','bf7442','846048','17645e'),('goose',milk,'ebdbc4',milk),('quail','a66642','744133','9c5b39')]:
    goose=name=='goose';quail=name=='quail'
    S(0,.394,0,.439,.304,.31,body,10)
    S(-.353,.474,0,.205,.076,.161,wing,7,(0,0,-.32))
    for side in (-1,1):
        S(-.075,.42,.247*side,.298,.191,.09,wing,8,(0,0,-.19))
        for k in range(3):S(-.204+.108*k,.42+.04*k,.337*side,.027,.084,.018,cream if quail else body,5,(0,0,.46))
    finish(name,.081)
    C(0,-.096,0,.036,.218,honey,1,0,6)
    S(.058,-.196,0,.141,.038,.092,gold,6)
    finish(name+'Leg',.032)
    a=.581 if goose else .177 if quail else .281
    S(.047,a*.511,0,.132,a*.664,.154,body if quail else cream,8,(0,0,-.196))
    S(.099,a,0,.231,.229,.217,cap,9)
    S(.328,a-.044,0,.091 if quail else .177,.061,.135,gold,7)
    for side in (-1,1):
        if quail:S(.151,a+.089,side*.16,.15,.039,.046,wheat,6)
        S(.187,a+.035,side*.183,.043,.046,.031,dark,7)
        S(.205,a+.046,side*.205,.013,.014,.011,milk,5)
    finish(name+'Head',.065)
for i,c in enumerate(['ffeed3',milk,'e6ece7','a3dcca','fff9ea','d4b582'],151):
    if i in (151,153):
        C(0,.163,0,.129,.279,c,1,0,10)
        C(0,.317,0,.129,.073,c,.58,0,10)
        C(0,.375,0,.087,.062,teal if i==151 else blue,1,0,10)
        C(0,.179,0,.133,.124,teal if i==151 else blue,1,0,10)
        S(0,.176,.139,.044,.042,.018,cream,6)
    elif i==152:
        for n in range(6):S(.062*cos(n),.162,.062*sin(n),.118,.173,.121,milk,7)
        C(0,.151,0,.192,.084,red,1,0,10)
    else:
        for n in (-1,1):
            S(n*.093,.149,n*.042,.102,.143,.106,c,9,(0,0,-.25*n))
            if i==156:
                for k in range(6):S(.084*cos(k)+n*.093,.168+.041*sin(k*3),.084*sin(k)+n*.042,.026,.03,.025,timber,5)
    finish('produce'+str(i),.045)
for side in (-1,1):
    line((-.084,.071,0),(.182,.074*side+.071,0),.035,'a5bbc9',b=0)
    S(-.088,.071+side*.049,0,.065,.047,.037,red,6)
finish('clippers')
# Cutaway of the red barn. Continuous planked aisle, rails and straw beds.
B(0,-.168,0,22,.3,22,'835037',0)
for j in range(32):
    B(0,-.081,(j-15.5)*.325,9.1,.158,.322,['cb844a','dc9755','e2a05f'][j%3],.008)
for side in (-1,1):
    B(4.398*side,.76,0,.16,1.524,9.548,red,.024)
    for j in range(4):
        z=(j-1.5)*2.86
        for x in [1.071,4.128]:
            B(x*side,.559,z,.15,1.131,.16,timber,.016)
            B(x*side,1.122,z,.192,.119,.186,wheat,.018)
        for h in [.269,.65]:B(2.633*side,h,z,3.175,.114,.104,honey,.01)
    for j in (-1,0,1):
        z=j*2.86
        B(2.73*side,.009,z,2.967,.056,2.662,'eab449',.014)
        for n in range(18):
            B(side*(1.39+(n*.643)%2.684),.048,z+((n*.531)%2.4-1.206),.244,.027,.039,cream if n%4 else cedar,0,(0,n,0))
        for h in (.29,.69):B(1.29*side,h,z,.094,.117,2.799,cedar,.009)
B(0,1.14,-4.588,9.079,2.302,.218,red,.016)
for i in range(-4,5):B(i,1.21,-4.43,.105,2.449,.146,cream,.013)
for h in (.228,2.273):B(0,h,-4.362,9.09,.147,.126,wheat,.012)
for j in (-1,1):
    B(j*2.494,1.426,-4.31,1.868,1.136,.162,light,.014)
    for a in (-1,0,1):B(j*2.494+a*.912,1.433,-4.19,.102,1.246,.123,cream,.014)
    for a in (-1,0,1):B(j*2.494,1.433+a*.566,-4.19,1.912,.086,.121,cream,.011)
finish('stable',.205)
# The five camps each keep a fragment of the night bus story.
# Bell and chalkboard, trail marker, workshop generator, stretcher, aerial.
for x in [-.416,.416]:B(x,.681,0,.083,1.375,.095,wood,0)
B(0,1.394,0,1.089,.123,.142,honey,.01)
C(0,1.121,0,.2,.319,gold,.54,0,10)
S(0,.922,0,.056,.058,.062,timber,6)
B(0,.51,0,.867,.556,.088,'214640',.017)
for n in range(5):B(n*.117-.249,.519,.051,.029,.233,.008,milk,0,(0,0,-.09))
finish('schoolBell')
C(0,1.039,0,.089,2.107,timber,1,0,8)
for i in range(3):
    B((i%2-.5)*.278,1.829-i*.293,.138,.878,.202,.101,[teal,gold,red][i],.018,(0,0,.125*(-1)**i))
    for j in (-1,1):B((i%2-.5)*.65,1.829-i*.293+j*.031,.204,.133,.031,.024,milk,0,(0,0,(i%2-.5)*j*1.28))
finish('trailPost')
B(0,.32,0,.875,.626,.651,teal,.048)
for j in (-1,1):
    B(.44*j,.372,0,.084,.754,.691,timber,.012)
    B(.42*j,.764,0,.12,.063,.694,dark,.008)
for n in range(4):B(-.21,.173+n*.086,.336,.319,.046,.032,blue,0)
C(.169,.366,.353,.148,.066,cream,1,0,9,(pi/2,0,0))
B(.169,.366,.401,.031,.2,.03,red,0,(0,0,.73))
B(0,.692,0,.684,.147,.496,gold,.024)
finish('generator')
for j in (-1,1):
    B(j*.331,.362,0,.071,.071,1.974,wood,.012)
    for k in (-1,1):B(j*.319,.186,k*.612,.061,.382,.073,blue,.009)
B(0,.404,0,.635,.069,1.572,cream,.01)
B(0,.487,-.561,.609,.125,.357,milk,.022)
for i in range(2):B(0,.449,.158,.317 if i else .11,.018,.11 if i else .317,red,0)
finish('stretcher')
for j in range(3):
    x,z=cos(j*tau/3)*.4,sin(j*tau/3)*.4
    line((x,0,z),(.16*x,3.77,.16*z),.065,blue,b=0)
    for n in range(7):
        y=n*.498
        line((x*(1-y*.21),y,z*(1-y*.21)),(cos((j+1)*tau/3)*(.36-y*.083),y+.49,sin((j+1)*tau/3)*(.36-y*.083)),.036,cream if n%2 else red,b=0)
C(0,4.023,0,.042,1.271,blue,1,0,7)
for j in range(3):B(0,3.504+j*.309,0,1.374-.221*j,.046,.062,milk,0)
S(0,4.674,0,.111,.124,.114,red,7)
finish('aerial')
B(0,.865,0,1.754,1.307,3.993,'dc9426',.119)
B(0,1.771,0,1.665,.975,3.818,teal,.074)
B(0,2.281,0,1.799,.188,3.943,cream,.064)
for s in (-1,1):
    for n in range(4):B(.839*s,1.795,(n-1.5)*.943,.052,.709,.809,'294653',.019)
    for z in [-1.416,1.411]:
        C(.829*s,.392,z,.39,.19,dark,1,0,10,(0,0,pi/2))
        C(.937*s,.392,z,.176,.066,blue,1,0,10,(0,0,pi/2))
    B(.871*s,.94,0,.064,.164,3.823,cream,0)
    S(s*.59,.767,1.998,.166,.136,.058,'ffec9e',7)
B(0,1.781,1.919,1.397,.651,.049,'325967',.022)
B(0,.372,2.013,1.848,.159,.115,blue,.013)
for j in range(4):B(0,.681+j*.069,2.006,.65,.041,.043,blue,0)
finish('lostBus')

with gzip.open('dist/village.bin.gz','wb',compresslevel=7) as file:file.write(buf)
with open('dist/models.json','w') as file:json.dump(models,file)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Village.blend'),compress=True)
