"""Carried things in clay: rifle, field glasses, duty log, garden and kitchen tools.

blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/gear.py -- dist final

Modelled in metres on the origin and grip points of the village mesh each one
replaces. `look` instead of `final` writes gear.png.
"""
import sys
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE.parent),str(HERE.parent/'minh')]
import sculpt
from sculpt import *

def rb(P,c,half,r,rot=None):
 """Rounded box. Blender frame: x along the item, y away from the viewer, z up."""
 q=[p-k for p,k in zip(P,c)]
 if rot:
  M=Euler(rot).to_matrix().transposed();q=[sum(M[i][j]*q[j] for j in range(3)) for i in range(3)]
 q=[np.abs(p)-h+r for p,h in zip(q,half)]
 return np.sqrt(sum(np.maximum(p,0)**2 for p in q))+np.minimum(np.maximum.reduce(q),0)-r
def press(P,k=14,a=.0022,seed=5):return a*noise(*[p*k for p in P],seed)
H=.0034
def lump(name,lo,hi,f,m,h=H,a=.0022):return clay(name,lo,hi,h,lambda P:f(P)-press(P,a=a),m)
def rod(name,a,b,ra,rb_,m,h=H):
 r=max(ra,rb_)+.01;return lump(name,[min(p,q)-r for p,q in zip(a,b)],[max(p,q)+r for p,q in zip(a,b)],lambda P:cone(P,a,b,ra,rb_),m,h)
def ring(c,r,thick,m,axis='y',n=32):
 pts=[]
 for k in range(n):
  u,v=r*cos(2*pi*k/n),r*sin(2*pi*k/n);pts.append({'x':(c[0],c[1]+u,c[2]+v),'y':(c[0]+u,c[1],c[2]+v),'z':(c[0]+u,c[1]+v,c[2])}[axis])
 return tube(pts,thick,m,10,2,True)

walnut=mat('Walnut','6E3F22',.5,0,40,.5);steel=mat('Gunmetal','2B3138',.4,.4,50);blued=mat('Blued steel','39434C',.4,.4,50)
canvas=mat('Gear canvas','55603F',.9,0,120);hide=mat('Gear leather','5A3220',.55,0,60,.5);brass_=mat('Gear brass','A9803A',.35,.7)
lit=mat('Light beam','FFF6D2',.3);glass=mat('Lamp glass','C9D2C8',.1);lens_=mat('Lens','3E6C78',.1);paper=mat('Log paper','D2C29B',.9,0,90);ruled=mat('Ruled line','8D8468',.9);cover=mat('Log cover','7A2F26',.6,0,60,.4)
tin=mat('Galvanised','7D8C90',.45,.4,50);green=mat('Enamel','4C7A66',.5,0,50);beech=mat('Gear beech','A9743F',.6,0,40);lead_=mat('Pencil','C4902F',.5);dark=mat('Pencil lead','2A2624',.5)

def rifle():
 """Trigger hand at the origin, the other hand from .14 to .34, butt at -.25."""
 sculpt.group='Rifle'
 def stock(P):
  x,y,z=P;k=np.clip((x+.25)/.20,0,1)
  return rb((x,y,z-.012-.030*k),(-.150,0,-.020),(.103,.021,.046-.016*k),.018)
 lump('Stock',(-.27,-.04,-.09),(-.03,.04,.10),stock,walnut)
 lump('Butt pad',(-.28,-.04,-.09),(-.235,.04,.08),lambda P:rb(P,(-.256,0,-.006),(.010,.0235,.051),.009),rubber)
 lump('Grip',(-.06,-.04,-.14),(.05,.04,.02),lambda P:chain(P,[(.006,0,.005),(-.006,0,-.052),(-.016,0,-.104)],[.024,.022,.020],.02),walnut)
 lump('Receiver',(-.08,-.05,-.03),(.18,.05,.08),lambda P:su(rb(P,(.045,0,.028),(.110,.0255,.034),.012),rb(P,(.10,0,-.005),(.034,.020,.020),.010),.02),steel)
 tube([(.030,0,-.012),(.036,0,-.046),(.062,0,-.052),(.082,0,-.040),(.084,0,-.012)],.0048,steel,8,4)
 tube([(.050,0,-.008),(.056,0,-.026),(.050,0,-.036)],[.005,.004,.003],brass_,8,3)
 lump('Magazine',(.07,-.03,-.13),(.16,.03,.02),lambda P:rb((P[0]-.10*(P[2]+.05)**2*6,P[1],P[2]),(.108,0,-.055),(.025,.015,.055),.009,(0,-.13,0)),blued)
 lump('Handguard',(.13,-.05,-.03),(.38,.05,.08),lambda P:rb(P,(.250,0,.022),(.105,.0285,.030),.022)+.0035*np.abs(np.sin(P[0]*150))*step(.15,.17,P[0])*step(.35,.33,P[0]),walnut)
 rod('Barrel',(.34,0,.030),(.525,0,.030),.0135,.0125,steel)
 rod('Gas tube',(.34,0,.056),(.430,0,.052),.0075,.0075,blued)
 lump('Muzzle',(.50,-.03,0),(.57,.03,.06),lambda P:ss(cone(P,(.520,0,.030),(.548,0,.030),.0195,.0195),cone(P,(.56,0,.030),(.60,0,.030),.009,.009),.006),steel)
 lump('Front sight',(.42,-.02,.03),(.47,.02,.10),lambda P:rb(P,(.445,0,.057),(.011,.007,.030),.006),steel)
 # A short fixed scope on two rings
 rod('Scope',(-.020,0,.102),(.150,0,.102),.0165,.0165,blued);rod('Bell',(.140,0,.102),(.172,0,.102),.018,.0235,blued);rod('Ocular',(-.045,0,.102),(-.020,0,.102),.0225,.019,blued)
 for x in (.015,.110):lump('Mount',(x-.02,-.04,.05),(x+.02,.04,.14),lambda P:np.maximum(np.hypot(P[1],P[2]-.102)-.0235,np.abs(P[0]-x)-.008) ,steel);lump('Foot',(x-.02,-.03,.05),(x+.02,.03,.10),lambda P:rb(P,(x,0,.073),(.009,.013,.018),.005),steel)
 egg((.1955,0,.102),(.0035,.018,.018),lens_,n=16);egg((-.0665,0,.102),(.0035,.016,.016),lens_,n=16)
 egg((.062,0,.122),(.011,.011,.010),steel,n=12)
 tube([(.030,-.026,.036),(.030,-.045,.034)],.0055,steel,8,2);egg((.030,-.050,.034),(.009,.009,.009),steel,n=12)
 # Canvas wrap and sling loops
 for x in (-.115,-.102,-.089,-.076):
  tube([(x,.0265*signed(sin(a),.7),.014+.05*(x+.1)+.041*signed(cos(a),.7)-.014) for a in [2*pi*k/24 for k in range(24)]],.0072,canvas,8,2,True)
 for x,z in ((-.205,-.047),(.335,-.012)):tube([(x-.012,0,z+.006),(x-.010,0,z-.012),(x+.010,0,z-.012),(x+.012,0,z+.006)],.0035,brass_,7,3)
def sling():
 """Both loose ends of the strap, seen only while the rifle is on a back. They meet the strap sculpted on the coat."""
 sculpt.group='Sling'
 for q in ([(.335,0,-.016),(.400,-.030,-.010),(.480,-.085,.000),(.536,-.195,.012)],
           [(-.205,0,-.056),(-.190,-.030,-.010),(-.120,-.085,.060),(-.087,-.135,.081),(-.079,-.244,.106)]):tube(q,.0115,hide,10,6)
def signed(x,e):return math.copysign(abs(x)**e,x)

def binoculars():
 sculpt.group='Binoculars'
 for s in (-1,1):
  c=s*.105
  def barrel(P):
   d=cone(P,(c,.13,0),(c,-.05,0),.060,.070);d=su(d,cone(P,(c,-.05,0),(c,-.20,0),.082,.092),.02)
   d=ss(d,cone(P,(c,-.29,0),(c,-.26,0),.072,.072),.01)
   return si(si(d,-(P[1]+.245),.012),P[1]-.165,.012)
  lump('Barrel',(c-.11,-.26,-.11),(c+.11,.20,.11),barrel,canvas,.005,.003)
  ring((c,-.243,0),.083,.0115,hide);ring((c,-.055,0),.083,.008,brass_)
  lump('Eyecup',(c-.08,.14,-.08),(c+.08,.25,.08),lambda P:ss(si(cone(P,(c,.15,0),(c,.20,0),.054,.058),P[1]-.225,.01),cone(P,(c,.23,0),(c,.26,0),.034,.034),.008),rubber,.005)
  egg((c,-.222,0),(.073,.010,.073),lens_,n=28);egg((c-.022,-.231,.026),(.016,.004,.012),glint,n=12)
 lump('Bridge',(-.09,-.16,-.05),(.09,.10,.06),lambda P:su(rb(P,(0,-.09,.012),(.075,.022,.020),.012),rb(P,(0,.055,.012),(.075,.018,.018),.012),.01),steel,.005)
 rod('Hinge',(0,-.13,.014),(0,.09,.014),.016,.016,blued,.005);rod('Focus wheel',(0,-.035,.022),(0,.005,.022),.030,.030,brass_,.005)

def log():
 """Duty log: leather board, paper block, spiral along the top edge. Held by the near corner."""
 sculpt.group='Log';x0,x1=.01,.31
 lump('Board',(0,-.22,-.02),(.32,.22,.01),lambda P:rb(P,(.16,0,-.008),(.150,.200,.0075),.007),cover,.0045,.001)
 lump('Sheets',(.0,-.21,-.01),(.32,.21,.03),lambda P:rb((P[0],P[1],P[2]-.006*np.sin(8*P[0]+3*P[1])),(.160,.004,.008),(.137,.182,.0095),.005)+.0008*np.abs(np.sin(P[2]*900)),paper,.0045,.001)
 for k in range(7):
  y=-.110+.040*k;tube([(.050+.018*(k%3==0),y,.0205+.006*sin(8*.06+3*y)),(.16,y+.003,.0195+.006*sin(8*.16+3*y)),(.245-.05*(k%4==2),y,.0195+.006*sin(8*.25+3*y))],.0022,ruled,6,4)
 for k in range(11):
  x=.040+.024*k;tube([(x,-.178,.020),(x,-.196,.027),(x,-.212,.010),(x,-.206,-.016),(x,-.188,-.018)],.0036,brass_,7,3)
def pencil():
 sculpt.group='Pencil'
 # Down through the fist, point on the paper a hand's height below
 a,b=Vector((-.014,.052,.160)),Vector((.012,-.062,-.098));at=lambda t:a+(b-a)*t
 tube([at(0),at(.88)],.0100,lead_,6,2);tube([at(.88),at(.97)],[.0100,.0036],beech,6,2);tube([at(.965),at(1)],[.0037,.0015],dark,6,2)
 tube([at(-.045),at(0)],.0106,brass_,8,2);egg(tuple(at(-.06)),(.0100,.0100,.0100),cover,n=12)

def pail(name='Pail'):
 sculpt.group=name
 def f(P):
  x,y,z=P;q=np.hypot(x,y);w=.150+.19*z
  d=np.maximum(np.abs(q-w)-.0075,np.abs(z-.135)-.135)*.95
  d=np.minimum(d,np.maximum(q-w,np.abs(z-.008)-.008))
  return d
 lump('Pail',(-.24,-.24,-.02),(.24,.24,.29),f,tin,.0055,.003)
 ring((0,0,.268),.201,.0105,tin,'z');ring((0,0,.085),.1725,.0065,blued,'z');ring((0,0,.190),.1915,.0065,blued,'z');ring((0,0,.008),.153,.0085,blued,'z')
 for s in (-1,1):lump('Ear',(s*.205-.03,-.04,.20),(s*.205+.03,.04,.30),lambda P:rb(P,(s*.207,0,.245),(.010,.024,.034),.008),blued,.0045)
 tube([(s*a,0,b) for s,a,b in [(-1,.214,.252),(-1,.198,.300),(-1,.120,.345),(1,0,.356),(1,.120,.345),(1,.198,.300),(1,.214,.252)]],.0065,steel,9,5)
 rod('Bail grip',(-.050,0,.354),(.050,0,.354),.0165,.0165,beech,.0045)

def can():
 """Top handle under the right hand, rear handle under the left, rose at +z."""
 sculpt.group='Can'
 def f(P):
  x,y,z=P;q=np.hypot(x,y);w=.152-.10*(z+.05);out=np.maximum(q-w,np.abs(z+.045)-.135)
  return np.maximum(out,-np.maximum(q-w+.018,-(z+.160)))
 lump('Can',(-.20,-.20,-.20),(.20,.20,.11),f,green,.0055,.003)
 ring((0,0,.088),.139,.0095,green,'z');ring((0,0,-.172),.166,.0095,green,'z');ring((0,0,-.045),.154,.0055,brass_,'z')
 lump('Hood',(-.17,-.17,.06),(.17,.17,.14),lambda P:si(np.maximum(ell(P,(0,0,.082),(.140,.140,.046)),-ell(P,(0,0,.066),(.126,.126,.036))),P[1]+.005,.006),green,.005)
 tube([(0,-.145,-.120),(0,-.235,-.075),(0,-.340,.015),(0,-.435,.095)],[.034,.029,.023,.021],green,16,6)
 lump('Rose',(-.07,-.52,.04),(.07,-.40,.19),lambda P:si(cone(P,(0,-.425,.088),(0,-.480,.130),.020,.056),(-(P[1]+.465)*.79+(P[2]-.118)*.61)-.004,.006),brass_,.0045)
 n=Vector((0,-.79,.61))
 for r,c in ((0,1),(.018,6),(.036,10)):
  for k in range(c):
   a=2*pi*k/c;u=Vector((cos(a)*r,0,0))+Vector((0,.61,.79))*(sin(a)*r);p=Vector((0,-.469,.1205))+u+n*.0015;egg(tuple(p),(.0042,.0042,.0042),dark,n=8)
 tube([(.046,-.130,.095),(.050,-.090,.205),(.050,0,.238),(.050,.080,.205),(.046,.135,.085)],.0125,green,12,6)
 rod('Hand grip',(.050,-.050,.233),(.050,.050,.233),.0185,.0185,beech,.0045)
 tube([(-.120,.03,.070),(-.168,.02,.062),(-.178,.0,.0),(-.172,.0,-.070),(-.135,0,-.100)],.0115,green,12,6)
 tube([(0,-.145,.060),(0,-.240,.060),(0,-.335,.030)],.007,brass_,8,4)

def spoon():
 sculpt.group='Spoon'
 tube([(.030,0,.006),(-.02,0,.002),(-.12,0,-.002),(-.195,0,.004)],[.0125,.0120,.0095,.0110],beech,12,6);egg((.032,0,.006),(.012,.0135,.0135),beech,n=14)
 lump('Bowl',(-.29,-.05,-.03),(-.17,.05,.04),lambda P:ss(ell(P,(-.232,0,.006),(.050,.036,.021)),ell(P,(-.232,0,.024),(.042,.029,.021)),.006),beech,.003)

def book():
 sculpt.group='Book'
 lump('Cover',(-.36,-.24,-.07),(.36,.24,.06),lambda P:rb((P[0],P[1],P[2]+.040-.10*np.abs(P[0])**1.35),(0,0,0),(.330,.215,.0085),.008),cover,.006,.0012)
 for s in (-1,1):
  lump('Leaves',(min(0,s*.33),-.22,-.05),(max(0,s*.33),.22,.09),lambda P:rb((P[0],P[1],P[2]+.016-.10*np.abs(P[0])**1.35-.022*np.sin(np.clip(np.abs(P[0])/.31,0,1)*pi)),(s*.158,0,0),(.150,.196,.016),.008)+.0008*np.abs(np.sin(P[2]*900)),paper,.006,.001)
  for k in range(9):
   y=-.140+.034*k;X=np.linspace(.045,.265-.07*(k==8 or k==3),6)
   tube([(s*x,y,.001+.10*x**1.35+.022*sin(x/.31*pi)) for x in X],.0022,ruled,6,3)
 tube([(.0,.215,.000),(.004,.0,.006),(.012,-.215,-.004),(.020,-.262,-.030)],.0055,cover,8,5)

def page():
 """One leaf on its hinge, turning above the open book."""
 sculpt.group='Page';w=lambda x:.030*np.sin(np.clip(x/.31,0,1)*pi)
 lump('Leaf',(0,-.21,-.01),(.32,.21,.05),lambda P:rb((P[0],P[1],P[2]-w(P[0])),(.160,0,0),(.148,.188,.0030),.0028),paper,.0036,.0004)
 for s in (-1,1):
  for k in range(9):
   y=-.140+.034*k;tube([(x,y,w(x)+s*.0034) for x in np.linspace(.045,.265-.07*(k==3),6)],.0016,ruled,6,3)
def torch():
 """Gripped round the barrel at the origin. The lens faces game +z."""
 sculpt.group='Torch'
 lump('Barrel',(-.07,-.16,-.07),(.07,.22,.07),lambda P:cone(P,(0,.165,0),(0,-.12,0),.0430,.0430)-.0035*np.abs(np.sin(P[1]*130))*step(.14,.11,P[1])*step(-.10,-.07,P[1]),canvas,.0042)
 lump('Torch head',(-.13,-.30,-.13),(.13,-.08,.13),lambda P:ss(si(chain(P,[(0,-.095,0),(0,-.150,0),(0,-.215,0),(0,-.262,0)],[.046,.060,.094,.098],.01),-(P[1]+.276),.006),si(cone(P,(0,-.200,0),(0,-.33,0),.058,.108),P[1]+.222,.01),.006),steel,.0042)
 ring((0,-.268,0),.0935,.0105,brass_);ring((0,-.118,0),.0495,.0075,brass_);ring((0,.150,0),.0440,.0075,brass_)
 egg((0,-.236,0),(.080,.010,.080),glass,n=24);egg((0,-.240,0),(.020,.012,.020),glint,n=12)
 lump('Switch',(-.02,-.12,.03),(.02,-.03,.07),lambda P:rb(P,(0,-.082,.047),(.011,.024,.010),.007),cover)
 tube([(0,.205,-.01),(.030,.235,-.035),(.026,.245,-.095),(-.010,.240,-.110),(-.024,.225,-.060),(0,.205,-.012)],.0055,hide,8,5)
def beam():
 """The lit lens, just proud of the glass."""
 sculpt.group='Beam';egg((0,-.262,0),(.084,.012,.084),lit,n=28)
def holster():
 """Hangs from the belt on the right hip, pistol butt to the rear."""
 sculpt.group='Holster'
 lump('Holster',(-.06,-.09,-.16),(.07,.11,.15),lambda P:chain(P,[(.004,.012,.085),(.004,.004,.020),(.004,-.012,-.085)],[.046,.040,.027],.03)+np.maximum(0,np.abs(P[0]-.004)-.030)*1.2,hide,.0042)
 lump('Belt loop',(-.02,-.05,.04),(.08,.07,.20),lambda P:rb(P,(.036,.012,.125),(.016,.036,.055),.010),hide,.0042)
 lump('Flap',(-.07,-.07,.02),(.07,.10,.15),lambda P:rb(P,(-.012,.012,.088),(.030,.052,.038),.022),hide,.0042);egg((-.045,.004,.066),(.007,.011,.011),brass_,n=12)
 lump('Pistol grip',(-.04,.02,.05),(.04,.16,.18),lambda P:chain(P,[(.004,.040,.100),(.004,.078,.122),(.004,.106,.090)],[.021,.021,.019],.02),walnut,.0038);ring((.004,.112,.070),.011,.0035,brass_,'x',16)
 tube([(.0,-.040,-.060),(.0,-.030,-.090),(.0,-.010,-.108)],.004,brass_,7,3)
def crossbelt():
 """A dog handler's shoulder belt crosses the back, with a pouch of treats. In the coat's own frame."""
 sculpt.group='Crossbelt'
 def back(x,z,lift=.072):
  W,D,Y=(float(np.interp(z,[r[0] for r in COAT],[r[k] for r in COAT])) for k in (3,4,2));return Y+D*max(.02,1-abs(x/W)**2.35)**(1/2.35)+lift
 pts=[(.345,.10,2.700),(.345,.235,2.640)]+[(x,back(x,z),z) for x,z in [(.285,2.50),(.17,2.34),(.03,2.17),(-.12,2.00),(-.28,1.83),(-.42,1.70)]]+[(-.560,.130,1.620),(-.590,-.02,1.600)]
 tube([tuple(.45*q for q in p) for p in pts],.0117,hide,10,6)
 y=.45*back(.03,2.17);lump('Treat pouch',(-.07,y-.03,.88),(.09,y+.09,1.06),lambda P:rb(P,(.012,y+.022,.965),(.058,.028,.058),.020,(0,.72,0)),canvas,.0045);lump('Pouch lid',(-.08,y-.02,.92),(.10,y+.09,1.07),lambda P:rb(P,(-.006,y+.030,.985),(.060,.028,.030),.016,(0,.72,0)),hide,.0045);egg((.014,y+.062,.966),(.009,.006,.009),brass_,n=12)
THINGS=dict(Torch=torch,Beam=beam,Holster=holster,Crossbelt=crossbelt,Page=page,Rifle=rifle,Sling=sling,Binoculars=binoculars,Log=log,Pencil=pencil,Pail=pail,Can=can,Spoon=spoon,Book=book)
BUDGET=dict(Torch=4000,Beam=300,Holster=3000,Crossbelt=2500,Page=1500,Rifle=11000,Sling=900,Binoculars=7000,Log=4000,Pencil=260,Pail=7000,Can=9000,Spoon=1400,Book=4500)
for f in THINGS.values():f()
nodes={}
bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=next(iter(pieces.values()))[0];bpy.ops.object.convert(target='MESH')
for key,obs in pieces.items():
 bpy.ops.object.select_all(action='DESELECT')
 for ob in obs:ob.select_set(True)
 bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();ob=bpy.context.object;ob.name=key;nodes[key]=ob
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);print('NODE',key,len(ob.data.polygons),flush=True)

if 'look' in sys.argv:
 def aim(o,at):o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
 for p,power,size in (((-2,-3,3),160,1.6),((2.4,-2.4,1.8),90,2.5),((1.5,2,2.5),80,1)):
  d=bpy.data.lights.new('L','AREA');d.energy=power;d.size=size;o=bpy.data.objects.new('L',d);scene.collection.objects.link(o);o.location=p;aim(o,(0,0,0))
 scene.world=bpy.data.worlds.new('W');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.45,1)
 at=dict(Rifle=(-.55,0,.62),Binoculars=(.55,0,.62),Log=(-.95,0,.02),Pencil=(-.45,0,.02),Pail=(0,0,-.05),Can=(.62,0,.08),Spoon=(-.45,0,-.25),Torch=(.3,0,-.5),Beam=(.6,0,-.5),Holster=(.85,0,-.5),Crossbelt=(1.3,0,-1),Page=(-3,0,0),Sling=(-3,0,0),Book=(-.55,0,-.55))
 for k,ob in nodes.items():ob.location=at[k];ob.rotation_euler=(.55 if k in('Log','Book') else 0,0,.0 if k in('Rifle','Spoon') else .6)
 d=bpy.data.cameras.new('C');cam=bpy.data.objects.new('C',d);scene.collection.objects.link(cam);scene.camera=cam;d.type='ORTHO';d.ortho_scale=2.3;cam.location=(0,-5,2.2);aim(cam,(0,0,.08))
 scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=True
 q=bpy.context.preferences.addons['cycles'].preferences
 if sys.platform=='darwin':q.compute_device_type='METAL';q.get_devices();scene.cycles.device='GPU'
 scene.view_settings.view_transform='AgX';scene.render.resolution_x=1500;scene.render.resolution_y=1100
 scene.render.image_settings.file_format='PNG';scene.render.filepath=os.getcwd()+'/gear.png';bpy.ops.render.render(write_still=True);sys.exit()

import mobile
mobile.CLOSE=True
def parts(node,budget):
 me=nodes[node].data;area=defaultdict(float);count=defaultdict(int)
 for p in me.polygons:area[p.material_index]+=p.area;count[p.material_index]+=len(p.vertices)-2
 total=sum(area.values())
 return [mobile.select(node,me.materials[i].name,min(count[i],max(60,round(budget*a/total))),lambda x,y,z:(x,z,-y)) for i,a in sorted(area.items())]
mobile.pack(Path(sys.argv[sys.argv.index('--')+1]).resolve()/'gear-cast.bin.gz',{'npcGear'+k:mobile.bake(parts(k,BUDGET[k]),studio=True) for k in THINGS})
