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
    obj.location=((len(models)%6)*7,-(len(models)//6)*6,0)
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
door(0,.12,1.706)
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
# Villager and livestock
skin='ffba86';hair='693323';denim='328cc2';scarlet='ec4332'
for a in [-1,1]:
    S(a*.157,.232,.014,.142,.208,.145,denim)
    S(a*.159,.114,.057,.165,.136,.208,'7b3d29')
    S(a*.31,.66,.0,.133,.181,.142,red,10,(0,0,a*.4))
    S(a*.371,.49,.084,.122,.146,.133,skin)
S(0,.596,0,.337,.358,.232,'ed5039',14)
S(0,.453,0,.34,.224,.251,denim,14)
B(0,.588,.193,.372,.266,.087,denim,.04)
for a in [-1,1]:
    line((a*.24,.848,.114),(a*.141,.632,.239),.093,denim)
    S(a*.14,.661,.24,.043,.043,.026,gold)
head=len(v)
S(0,1.209,-.091,.59,.577,.51,hair,20)
S(0,1.16,.065,.54,.478,.496,skin,22)
for a in [-1,1]:
    S(a*.529,1.123,.09,.104,.126,.101,skin)
    S(a*.193,1.152,.518,.056,.085,.042,'301a24',12)
    S(a*.205,1.182,.555,.018,.021,.013,milk,8)
    S(a*.298,1.062,.462,.077,.039,.03,'f67a60',10,(0,a*.48,0))
    S(a*.432,1.357,.273,.122,.297,.151,hair,12,(0,0,a*.33))
    S(a*.479,.993,-.013,.174,.221,.19,hair)
    S(a*.52,.809,.113,.151,.18,.171,'863b20')
    S(a*.542,.707,.152,.138,.068,.142,red)
    S(a*.573,.628,.163,.11,.114,.115,hair)
    line((0,1.011,.545),(a*.061,1.032,.544),.022,'ab4433')
S(-.154,1.457,.39,.33,.142,.116,'803d24',14,(0,0,.3))
S(.254,1.457,.377,.232,.156,.119,'803d24',14,(0,0,-.48))
k=len(v)
S(0,1.584,0,.858,.104,.818,honey,24)
S(0,1.611,0,.84,.101,.809,'ffdb76',24)
S(0,1.667,0,.607,.357,.567,'ffc254',24)
C(0,1.733,0,.615,.139,red,.93,.016,28)
flowers(-.41,1.767,.441,1.15)
spin(k,-.19,0,1.59,0,'X')
spin(head,-.228,0,1.155,0,'X')
finish('farmer',.245)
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
S(0,1.513,0,.682,.183,.681,'ffbe43',18)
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

import json
with gzip.open('dist/village.bin.gz','wb',compresslevel=7) as file:file.write(buf)
with open('dist/models.json','w') as file:json.dump(models,file)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Village.blend'),compress=True)
