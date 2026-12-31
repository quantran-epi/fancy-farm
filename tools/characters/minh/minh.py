import bpy, math, os, random, sys
from math import pi,sin,cos,sqrt,atan2,radians,exp
from mathutils import Vector, Matrix, Euler
from collections import defaultdict
random.seed(82)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=os.getcwd()+'/'
final='final' in sys.argv
def rgb(h):
 def channel(x):
  f=int(x,16)/255
  return ((f+.055)/1.055)**2.4 if f>.04045 else f/12.92
 return [channel(h[i:i+2]) for i in (0,2,4)]+[1.]
def mat(name,h,rough=.65,metal=0,cloth=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=rgb(h)
 tree=m.node_tree;bs=tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=rgb(h);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 if cloth:
  bs.inputs['Sheen Weight'].default_value=.18 if cloth>90 else .04
  n=tree.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=cloth;n.inputs['Detail'].default_value=2.2
  bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.26 if cloth>90 else .13;bump.inputs['Distance'].default_value=.009
  coord=tree.nodes.new('ShaderNodeTexCoord');tree.links.new(coord.outputs['Object'],n.inputs['Vector']); tree.links.new(n.outputs['Fac'],bump.inputs['Height']);tree.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
 return m
skin=mat('Honey clay','E8A16A',.69,0,64)
skin.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.052
nose=mat('Sun-kissed','E9915B',.64);ear=mat('Apricot','C8734B')
hair=mat('Espresso','2B2020',.51);locks=mat('Chestnut','422A23',.57);ink=mat('Coffee','5B3023');beard=mat('Stubble','945738')
eye=mat('Obsidian','221412',.195);glint=mat('Light','FFF4CF',.2);glint.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=rgb('FFDCA5');glint.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.36
red=mat('Chili scarf','A72220',.82,0,146);cherry=mat('Carmine','7C171C',.84,0,122);fray=mat('Scarf trim','CF4833',.81,0,130)
cap=mat('Persimmon','C9541B',.82,0,118);cuff=mat('Tangerine','E76C24',.76,0,110);knit=mat('Russet','9E3D17',.88,0,122)
pine=mat('Pine canvas','28534A',.76,0,141);sage=mat('Juniper','396958',.8,0,154);dark=mat('Trim','1B3832',.88,0,129)
metal=mat('Antique brass','C78739',.36,.67);gold=mat('Buckle edge','EBB65F',.32,.58)
flax=mat('Linen','EED6A6',.83,0,96);string=mat('Flax stitch','CA9653',.77)
jean=mat('Navy','273247',.85,0,149);denim=mat('Denim cuffs','5D6671',.82,0,141)
leather=mat('Saddle leather','804522',.56,0,70);tan=mat('Cognac','A55E31',.52,0,69);umber=mat('Waxed boots','5B2D1C',.47,0,76);sole=mat('Tread','312121',.76)
olive=mat('Bedroll','697043',.88,0,120);piping=mat('Olive welt','94905B',.8)
rubber=mat('Graphite','272B2F',.45,.17);black=mat('Radio','141517',.48);dial=mat('Grille','505256',.36,.28)
group='Body';pieces=defaultdict(list)
def mark(ob,m):
 ob.data.materials.append(m);pieces[group].append(ob)
 return ob
def mesh(name,v,f,m,smooth=True):
 data=bpy.data.meshes.new(name);data.from_pydata(v,[],f);data.update()
 o=bpy.data.objects.new(name,data);scene.collection.objects.link(o)
 if smooth:
  for p in data.polygons:p.use_smooth=True
 return mark(o,m)
def egg(c,r,m,rot=(0,0,0),n=20):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(6,n//2),radius=1,location=c)
 o=bpy.context.object;o.scale=r;o.rotation_euler=rot
 for p in o.data.polygons:p.use_smooth=True
 return mark(o,m)
def box(c,d,m,b=.015,rot=(0,0,0),seg=3):
 bpy.ops.mesh.primitive_cube_add(size=1,location=c)
 o=bpy.context.object;o.data.transform(Matrix.Diagonal((*d,1)));o.rotation_euler=rot
 if b:
  mod=o.modifiers.new('Edge','BEVEL');mod.width=b;mod.segments=seg;mod.harden_normals=True
  o.modifiers.new('Soft normals','WEIGHTED_NORMAL')
 return mark(o,m)
def tube(coords,r,m,n=8,sub=3,closed=False):
 q=[Vector(x) for x in coords];rad=r if isinstance(r,(list,tuple)) else [r]*len(q)
 a=[];rs=[]
 for i in range(len(q) if closed else len(q)-1):
  u=q[i];v=q[(i+1)%len(q)];left=q[i-1] if i or closed else u;right=q[(i+2)%len(q)] if i+2<len(q) or closed else v
  for k in range(sub):
   t=k/sub
   a.append(u+(v-left)*.5*t+(2*left-5*u+4*v-right)*.5*t*t+(3*(u-v)+right-left)*.5*t**3)
   rs.append(rad[i]*(1-t)+rad[(i+1)%len(q)]*t)
 if not closed:a.append(q[-1]);rs.append(rad[-1])
 V=[];F=[];U=None
 for j,p in enumerate(a):
  tangent=(a[(j+1)%len(a) if closed else min(j+1,len(a)-1)]-a[j-1 if closed else max(j-1,0)]).normalized()
  if U is None:U=tangent.orthogonal().normalized()
  U=(U-U.dot(tangent)*tangent).normalized();B=tangent.cross(U)
  for k in range(n):
   ang=2*pi*k/n;V.append(p+(U*cos(ang)+B*sin(ang))*rs[j])
   if j or closed:
    b=j*n;c=(j-1)%len(a)*n;l=(k+1)%n
    F.append([c+k,c+l,b+l,b+k])
 if not closed:F.extend([list(reversed(range(n))),list(range(len(V)-n,len(V)))])
 return mesh('Contour',V,F,m)
def signed(x,e):return math.copysign(abs(x)**e,x)
def body(name,profile,m,n=36,e=1,bend=None):
 v=[];f=[]
 for i,row in enumerate(profile):
  z,x,y,w,d=row
  for k in range(n):
   a=2*pi*k/n;p=(x+w*signed(sin(a),e),y-d*signed(cos(a),e),z)
   v.append(bend(p,a,i) if bend else p)
   if i:
    l=(k+1)%n;c=(i-1)*n
    f.append((c+k,c+l,c+n+l,c+n+k))
 f.extend([list(reversed(range(n))),list(range(len(v)-n,len(v)))])
 return mesh(name,v,f,m)
def band(x,y,z,w,d,r,m,tilt=0,e=1):
 return tube([(x+w*signed(sin(a),e),y-d*signed(cos(a),e),z+tilt*sin(a)) for a in [2*pi*k/28 for k in range(28)]],r,m,8,2,True)
def stud(c,r=.031,ma=gold):
 x,y,z=c;egg(c,(r,.48*r,r),ma,n=14);egg((x,y-.012,z),(.65*r,.25*r,.65*r),metal,n=12)
def transform(start,origin,rot,offset=(0,0,0)):
 M=Matrix.Translation(Vector(origin)+Vector(offset))@Euler(rot).to_matrix().to_4x4()@Matrix.Translation(-Vector(origin))
 bpy.context.view_layer.update()
 for ob in pieces[group][start:]:ob.matrix_world=M@ob.matrix_world
def buckle(x,y,z,w=.126,h=.114):
 pts=[(x+a*w/2,y,z+b*h/2) for a,b in [(-.7,-1),(.7,-1),(1,-.72),(1,.72),(.7,1),(-.7,1),(-1,.72),(-1,-.72)]]
 tube(pts,.014,gold,8,2,True);tube([(x,y,z+h*.12),(x+.054,y-.009,z+h*.05)],.009,metal)
def stitches(p,q,n,ma=string):
 a,b=Vector(p),Vector(q)
 for i in range(n):tube([a+(b-a)*((i+.2)/n),a+(b-a)*((i+.72)/n)],.0037,ma,5,1)
# Waxed boots with laces, rolled hems and bent trouser legs
for s in [-1,1]:
 group='Leg.L' if s>0 else 'Leg.R'
 x=.378*s;y=.094*s
 body('Trousers',[(.43,x,y,.154,.16),(.56,x,y,.221,.214),(.64,x+.01*s,y,.209,.201),(.7,x-.009*s,y,.221,.218),(.78,x-.03*s,y,.202,.209),(.98,x-.06*s,y-.022,.23,.222),(1.06,x-.071*s,y-.025,.232,.247),(1.18,x-.089*s,y,.226,.234),(1.32,x-.113*s,y*.62,.254,.245),(1.55,.227*s,0,.268,.26),(1.73,.209*s,0,.229,.245)],jean,24,.85)

 body('Turn up',[(z,x,y,w,w*.96) for z,w in [(.453,.192),(.46,.226),(.485,.239),(.571,.243),(.597,.235),(.602,.204)]],denim,26,.83)
 band(x,y,.48,.235,.221,.006,jean,e=.83)
 start=len(pieces[group])
 box((x,y-.082,.092),(.397,.651,.129),sole,.061,seg=4)
 box((x,y-.082,.144),(.409,.655,.071),leather,.034)
 for k in range(5):box((x,y-.344+k*.126,.039),(.364,.078,.063),sole,.021)
 body('Brogues',[(.139,x,y-.082,.198,.315),(.19,x,y-.084,.197,.31),(.251,x,y-.078,.193,.301),(.298,x,y-.061,.182,.266),(.326,x,y-.038,.176,.218),(.37,x,y,.163,.185),(.46,x,y,.167,.177),(.49,x,y,.16,.171)],umber,28,.73)
 band(x,y-.081,.163,.199,.317,.007,string,e=.68)
 band(x,y,.437,.168,.173,.015,leather,e=.85)
 for i in range(3):
  v=y-.245+.034*i;z=.308+.049*i
  for side in (-1,1):
   egg((x+side*.097,v+.034,z),(.022,.019,.022),metal,n=12)
   tube([(x+side*.099,v+.024,z),(x,v-.018,z+.019),(x-side*.096,v+.039,z+.041)],.009,string,7)
 transform(start,(x,y,0),(0,0,s*.245))
group='Body'
egg((0,.005,1.581),(.48,.316,.275),jean)
# Coat with natural flare; the placket, pocket flaps and collar lie on its surface.
coat=[(1.483,0,0,.538,.363),(1.497,0,.001,.565,.378),(1.534,0,.001,.569,.382),(1.84,0,.015,.526,.348),(2.02,0,.016,.491,.324),(2.19,0,.01,.501,.329),(2.42,0,0,.531,.337),(2.54,0,0,.519,.327),(2.636,0,.008,.449,.29),(2.685,0,0,.311,.211)]
body('Field jacket',coat,pine,48,.85)
band(0,0,1.525,.568,.381,.008,sage,e=.85)
tube([(.042,-.384,1.493),(.05,-.366,1.65),(.068,-.313,2.041),(.066,-.334,2.39),(.089,-.314,2.54)],.012,dark)
for i,(y,z) in enumerate([(-.379,1.628),(-.346,1.861),(-.32,2.087),(-.337,2.319),(-.323,2.519)]):stud((-.023,y,z),.037)
for s in [-1,1]:
 a=len(pieces[group]);x=s*.303
 box((x,-.309,1.779),(.298,.079,.314),sage,.039)
 box((x,-.35,1.889),(.318,.05,.114),pine,.024)
 stud((x,-.38,1.861),.027)
 for dx in [-.118,.118]:stitches((x+dx,-.351,1.661),(x+dx,-.351,1.832),5)
 stitches((x-.124,-.351,1.65),(x+.124,-.351,1.65),6)
 transform(a,(x,-.309,1.779),(-.087,0,s*.361))
 tube([(s*.076,-.332,2.381),(s*.188,-.346,2.543),(s*.292,-.282,2.636)],[.011,.072,.043],sage,12,5)
egg((0,0,2.807),(.206,.205,.307),skin)
group='Pack'
box((0,.432,2.109),(.974,.517,.972),leather,.156,seg=5)
box((0,.659,2.028),(.886,.237,.702),tan,.108,seg=5)
box((0,.698,2.277),(.962,.213,.37),umber,.101)
box((0,.708,2.298),(.958,.208,.371),leather,.099)
for s in [-1,1]:
 x=.274*s
 box((x,.803,2.122),(.097,.055,.474),umber,.024)
 buckle(x,.838,2.129)
 box((x,.837,2.04),(.09,.029,.176),tan,.013)
 egg((x,.86,2.024),(.023,.01,.023),metal,n=12)
 box((.51*s,.421,1.978),(.215,.39,.486),leather,.075)
 box((.563*s,.43,2.102),(.149,.385,.178),tan,.071)
 egg((.642*s,.435,2.08),(.015,.033,.033),gold,n=12)
 # Harness over the shoulders
 tube([(s*.324,.407,2.45),(s*.352,.139,2.65),(s*.359,-.116,2.647),(s*.34,-.282,2.489),(s*.348,-.328,2.171),(s*.481,-.179,1.953),(s*.552,.227,1.8)],.064,umber,12,5)
 for k in [-1,1]:
  tube([(s*.347+.042*k,-.164,2.682),(s*.342+.042*k,-.324,2.501),(s*.349+.042*k,-.383,2.166),(s*.472+.04*k,-.218,1.949)],.006,tan,6,5)
 buckle(s*.339,-.378,2.374,.143,.123)
 egg((s*.346,-.393,2.223),(.018,.011,.018),gold,n=12)
# Rolled groundsheet and two leather retaining bands
box((0,.485,2.647),(1.202,.389,.384),olive,.19,seg=8)
for s in [-1,1]:
 egg((s*.563,.485,2.647),(.043,.177,.176),olive,n=26)
 tube([(s*.605,.485+.145*k/47*cos(k*.312),2.647+.145*k/47*sin(k*.312)) for k in range(48)],.012,piping,7,2)
 for u,r,m in [(0,.04,umber),(-.026,.008,tan),(.026,.008,tan)]:
  tube([(s*.347+u,.485+.19*cos(k*pi/14),2.647+.19*sin(k*pi/14)) for k in range(28)],r,m,9,2,True)
# Posed arms
group='Arm.R'
tube([(-.387,.004,2.51),(-.53,-.006,2.433),(-.71,-.033,2.253),(-.778,-.181,2.099),(-.683,-.333,2.091),(-.533,-.437,2.157)],[.142,.187,.158,.164,.163,.14],pine,20,5)
tube([(-.61,-.391,2.121),(-.562,-.426,2.151),(-.521,-.447,2.163)],[.159,.162,.158],sage,18)
stud((-.652,-.529,2.146),.024)
egg((-.418,-.444,2.17),(.151,.119,.141),skin)
for k in range(4):
 egg((-.36-.012*abs(k-1),-.509,2.246-.053*k),(.073,.051,.039),skin,(0,.09,0),14)
egg((-.335,-.427,2.249),(.06,.06,.086),skin,(.4,-.39,0),16)
group='Arm.L'
tube([(.393,0,2.5),(.54,.01,2.437),(.622,.003,2.243),(.676,-.031,2.058),(.698,-.117,1.923),(.702,-.207,1.755)],[.157,.187,.166,.154,.155,.131],pine,20,5)
tube([(.69,-.149,1.883),(.703,-.186,1.809),(.707,-.213,1.764)],.157,sage,20)
stud((.786,-.325,1.84),.024)
egg((.706,-.257,1.648),(.133,.128,.165),skin)
egg((.627,-.359,1.665),(.059,.065,.092),skin,(.06,.38,0))
for k in range(4):egg((.754,-.386,1.667-k*.049),(.072,.064,.034),skin,(0,-.148,0),14)
group='Radio';x=.681;y=-.374;z=1.719
box((x,y,z),(.188,.116,.374),rubber,.034)
box((x,y-.045,z+.08),(.19,.067,.187),black,.029)
for k in range(4):box((x,y-.079,z+.05+k*.028),(.125,.011,.01),dial,.004)
tube([(x+.04,y,z+.161),(x+.04,y,z+.268),(x+.04,y,z+.474)],[.037,.017,.013],black,10)
egg((x+.04,y,z+.465),(.017,.017,.035),rubber,n=12)
tube([(x-.048,y,z+.169),(x-.048,y,z+.217)],.022,metal,10)
egg((x-.059,y-.082,z+.151),(.01,.004,.009),fray,n=10)
transform(0,(x,y,z),(-.12,.247,.075))
# Woven scarf with two layers, knot and tasseled tails
group='Scarf'
band(0,0,2.705,.363,.295,.121,cherry,.004)
band(0,0,2.779,.378,.303,.112,red,-.066)
band(0,0,2.703,.378,.315,.085,red,.059)
for i in range(2):
 x=.365+i*.16;y=-.407+.067*i;z=2.197+i*.141
 tube([(.313,-.365,2.697),(.377+i*.064,-.402,2.585),(x,-.429+.058*i,z+.14),(x+i*.044,y,z)],[.067,.105,.088,.079],red if i else cherry,14,4)
 for k in range(5):
  dx=.031*(k-2)
  tube([(x+i*.036+dx,y,z+.016),(x+i*.05+dx,y-.01,z-.067),(x+i*.073+dx*1.15,y-.03,z-.112+.018*sin(k*2))],[.014,.012,.006],fray if i else red,7,3)
egg((.33,-.393,2.68),(.132,.118,.108),red,(0,.4,0))
group='Head'
# The jaw tapers gently under the cheeks. A squarer section at eye level
# keeps both eyes visible in profile, with a slight relief for their sockets.
head=[(2.889,0,-.056,.145,.158),(2.906,0,-.056,.223,.241),(2.949,0,-.061,.304,.318),(3.02,0,-.056,.369,.369),(3.111,0,-.054,.407,.395),(3.19,0,-.059,.426,.399),(3.28,0,-.049,.429,.402),(3.377,0,-.04,.432,.404),(3.48,0,-.022,.425,.405),(3.596,0,-.008,.387,.373),(3.673,0,0,.331,.326),(3.745,0,0,.241,.242),(3.792,0,0,.102,.116)]
def relief(p,a,j):
 x,y,z=p
 if y<-.25:
  y+=.021*exp(-((abs(x)-.176)/.09)**2-((z-3.29)/.064)**2)
  y-=.016*exp(-((abs(x)-.241)/.109)**2-((z-3.174)/.064)**2)
 return x,y,z
def faceY(x,z):
 for a,b in zip(head,head[1:]):
  if a[0]<=z<=b[0]:
   f=(z-a[0])/(b[0]-a[0]);_,_,yc,w,d=[m+(n-m)*f for m,n in zip(a,b)]
   return relief((x,yc-d*max(0,1-(abs(x)/w)**2.42)**(1/2.42),z),0,0)[1]
 return -.3
face=body('Minh',head,skin,56,.827,relief)
# A soft baked-in blush
blush=skin.copy();blush.name='Cheeks'
colour=face.data.color_attributes.new(name='Blush',type='FLOAT_COLOR',domain='POINT')
for p in face.data.vertices:
 x,y,z=p.co
 q=.60*exp(-((abs(x)-.24)/.124)**2-((z-3.185)/.088)**2) if y<-.2 else 0
 colour.data[p.index].color=[a+(b-a)*q for a,b in zip(rgb('E8A16A'),rgb('E46543'))]
nd=blush.node_tree.nodes.new('ShaderNodeVertexColor');nd.layer_name='Blush'
blush.node_tree.links.new(nd.outputs['Color'],blush.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
face.data.materials[0]=blush
egg((0,.103,3.403),(.47,.415,.488),hair,n=38)
for s in [-1,1]:
 egg((s*.423,-.041,3.183),(.113,.093,.141),skin,(0,.22*s,-.2*s),26)
 egg((s*.456,-.118,3.188),(.055,.021,.082),ear,(0,.22*s,-.18*s))
 egg((s*.437,-.135,3.162),(.036,.019,.054),skin)
 x=s*.167; y=faceY(x,3.288)
 egg((x,y-.008,3.288),(.046,.038,.049),eye,n=26)
 egg((x-.014,y-.04,3.305),(.009,.006,.009),glint,n=12)
 egg((x+.013,y-.042,3.279),(.003,.003,.003),gold,n=8)
 tube([(s*x,faceY(x,z)-.012,z) for x,z in [(.062,3.394),(.102,3.405),(.198,3.44),(.254,3.432),(.29,3.411)]],[.012,.028,.031,.022,.004],hair,11,4)
 # small sideburns
 tube([(s*.339,-.179,3.542),(s*.394,-.207,3.355),(s*.391,-.194,3.269),(s*.38,-.208,3.189)],[.117,.064,.046,.004],hair,14,4)
 for k in range(3):
  tube([(s*(.395+.006*k),.067+.068*k,3.242),(s*(.414-.023*k),.118+.059*k,3.127),(s*(.385-.024*k),.175+.052*k,3.039+.021*k)],[.067,.051,.003],locks if k==2 else hair)
egg((0,-.459,3.202),(.083,.058,.061),nose,n=28)
tube([(x,faceY(x,z)-.008,z) for x,z in [(-.15,3.106),(-.105,3.081),(-.031,3.075),(.048,3.081),(.12,3.101),(.143,3.121)]],[.003,.008,.01,.009,.008,.002],ink,8,4)
for i in range(64):
 x=random.uniform(-.262,.262);z=2.956+.605*x*x+random.uniform(.002,.063)
 if i<18:x=(-1)**i*(.039+.012*(i//2));z=3.113+.014*random.random()
 d=.011+random.random()*.011
 tube([(x,faceY(x,z)-.002,z),(x-x*.041,faceY(x-x*.041,z+d)-.002,z+d)],[.0028,.0011],beard,5,1)
# Swept locks with fine raised ridges
for i,(points,r) in enumerate([
 ([(.111,-.37,3.652),(-.034,-.407,3.632),(-.19,-.438,3.52),(-.34,-.377,3.493),(-.423,-.304,3.544)],[.081,.093,.072,.044,.004]),
 ([(-.172,-.367,3.601),(-.318,-.348,3.472),(-.438,-.232,3.391),(-.528,-.191,3.419)],[.089,.079,.057,.004]),
 ([(.09,-.407,3.646),(.029,-.491,3.593),(-.02,-.476,3.502),(-.093,-.468,3.461)],[.057,.042,.031,.002]),
 ([(.082,-.382,3.678),(.235,-.396,3.587),(.37,-.321,3.485),(.488,-.243,3.441),(.529,-.218,3.477)],[.084,.089,.062,.029,.003]),
 ([(.249,-.301,3.613),(.368,-.306,3.46),(.438,-.213,3.374),(.488,-.187,3.389)],[.071,.068,.042,.003])]):
 tube(points,r,hair,13,5)
 for k in [-.32,.39]:
  tube([(x,y-.92*a,z+k*a) for (x,y,z),a in zip(points,r)],[a*.087 for a in r],locks,6,5)
# The ribs are actual relief, including on the portable GLB.
start=len(pieces[group])
def ribs(p,a,k):
 x,y,z=p;d=.0115*cos(48*a)
 return 1.055*x+d*sin(a),1.055*y-d*cos(a),z+.005*cos(6*a)
body('Watch cap',[(z,0,y,w,w*.95) for z,y,w in [(3.605,.037,.493),(3.729,.031,.507),(3.816,.055,.514),(3.928,.09,.487),(3.994,.115,.43),(4.06,.154,.338),(4.106,.159,.244),(4.133,.134,.119),(4.14,.13,.045)]],cap,144,1,ribs)
body('Ribbed fold',[(z,0,.022,w,.97*w) for z,w in [(3.557,.49),(3.565,.543),(3.582,.563),(3.607,.568),(3.762,.563),(3.784,.549),(3.791,.529)]],cuff,144,1,ribs)
for i in range(48):
 a=2*pi*i/48
 tube([(1.055*w*sin(a+.012*t),.022-1.026*w*cos(a+.012*t),z) for t,(z,w) in enumerate([(3.563,.535),(3.59,.565),(3.692,.569),(3.756,.56),(3.789,.54)])],[.008,.017,.016,.016,.007],cuff,7,2)
# Small spruce patch
j=len(pieces[group])
box((0,-.536,3.685),(.243,.041,.188),flax,.02)
for z,w in [(3.633,.063),(3.662,.052),(3.693,.038)]:
 mesh('Spruce',[(-w,-.56,z),(w,-.56,z),(0,-.562,z+.066)],[(0,1,2)],dark)
box((0,-.559,3.625),(.014,.007,.043),dark,.002)
for s in [-1,1]:stitches((s*.102,-.559,3.61),(s*.102,-.559,3.76),6)
transform(j,(0,.022,3.685),(0,0,.18),(0,-.032,0))
transform(start,(0,0,3.55),(-.085,-.092,0),(0,0,-.025))
transform(0,(0,0,2.95),(-.045,.016,.131))
origins={'Body':(0,0,1.57),'Head':(0,0,2.932),'Scarf':(0,0,2.708),'Pack':(0,.376,2.38),'Arm.R':(-.44,0,2.494),'Arm.L':(.44,0,2.494),'Leg.R':(-.227,0,1.59),'Leg.L':(.227,0,1.59),'Radio':(.688,-.35,1.659)}
# One transform per part, retaining joint origins for downstream rigging.
root=bpy.data.objects.new('Minh',None);scene.collection.objects.link(root)
nodes={}
bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=face
bpy.ops.object.convert(target='MESH')
for key,obs in list(pieces.items()):
 bpy.ops.object.select_all(action='DESELECT')
 for ob in obs:ob.select_set(True)
 bpy.context.view_layer.objects.active=obs[0]
 bpy.ops.object.join();ob=bpy.context.object;ob.name=key;ob.data.name=key;nodes[key]=ob
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 scene.cursor.location=origins[key];bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
 ob.parent=root
# Link accessories to the body, retaining their world transforms
for key in nodes:
 if key=='Body':continue
 ob=nodes[key];par=nodes['Arm.L' if key=='Radio' else 'Body']
 ob.parent=par;ob.matrix_parent_inverse=par.matrix_world.inverted()
root.name='Minh';root.scale=(.45,)*3
bpy.context.view_layer.update()
scene.cursor.location=(0,0,0)
print('MODEL TRIANGLES',sum(len(ob.data.loop_triangles) for ob in nodes.values()),flush=True)
if final:
 bpy.ops.export_scene.gltf(filepath=out+'Minh.glb',export_format='GLB',export_yup=True,export_cameras=False,export_lights=False,export_vertex_color='MATERIAL')
group='Scene'
base=mat('Plinth','75482F',.62,0,47);clay=mat('Earthenware','B3855C',.83,0,58)
ground=mat('Backdrop','4C635C',.91)
def disc(z,dep,rad,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=100,radius=rad,depth=dep,location=(0,0,z))
 o=mark(bpy.context.object,m);mod=o.modifiers.new('Soft bevel','BEVEL');mod.width=.012;mod.segments=4
 o.modifiers.new('Normal','WEIGHTED_NORMAL')
disc(-.046,.083,.548,base);disc(-.025,.009,.551,metal);disc(-.009,.018,.531,clay)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.088));mark(bpy.context.object,ground)
def point(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(name,p,power,h,size):
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.color=rgb(h)[:3];data.shape='DISK';data.size=size
 o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);o.location=p;point(o,(0,0,1))
light('Sunset',(-2.6,-3.6,4.2),363,'FFE3C3',3.05)
light('Skylight',(2.5,-1.9,3),172,'DFEFFF',2.6)
light('Fire glow',(1.1,1.5,2.85),281,'FFCB8C',1.55)
light('Catchlight',(-1.62,.75,1.78),47,'FFE0CC',1)
scene.world=bpy.data.worlds.new('Dusk');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=rgb('ACC4CC')
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.32
bpy.ops.object.camera_add(location=(-1.98,-5.53,2.37));cam=bpy.context.object;scene.camera=cam
cam.data.lens=91;cam.data.sensor_width=36
point(cam,(0,0,.881))
scene.render.engine='CYCLES';scene.cycles.samples=88 if final else 8;scene.cycles.use_denoising=False;scene.cycles.max_bounces=5
scene.render.resolution_x=1080;scene.render.resolution_y=1350;scene.render.resolution_percentage=100 if final else 51
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.render.image_settings.file_format='PNG';scene.render.filepath=out+('Minh.png' if final else 'test.png')
if final:
 bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=root;root.select_set(True)
 for s in bpy.context.screen.areas:
  if s.type=='VIEW_3D':
   s.spaces.active.region_3d.view_perspective='CAMERA';s.spaces.active.overlay.show_overlays=False
 bpy.ops.wm.save_as_mainfile(filepath=out+'Minh.blend',compress=True)
bpy.ops.render.render(write_still=True)
if final:
 cam.location=(0,-7.8,2.43);point(cam,(0,0,.871));cam.data.lens=72
 scene.render.resolution_x=1800;scene.render.resolution_y=1010
 scene.cycles.samples=46
 root.rotation_euler[2]=-.119
 for k,angle in [(-1,-1.31),(1,2.52)]:
  # linked instances, left side, front, back
  M=Matrix.Translation((k*1.183,0,0))@Euler((0,0,angle)).to_matrix().to_4x4()
  for o in list(nodes.values())+pieces['Scene'][:3]:
   p=o.copy();scene.collection.objects.link(p);p.parent=None;p.matrix_world=M@o.matrix_world
 scene.render.filepath=out+'Minh-views.png'
 bpy.ops.render.render(write_still=True)
