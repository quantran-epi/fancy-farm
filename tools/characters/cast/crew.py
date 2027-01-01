"""The twelve lookouts and dog handlers in clay, on the joints of guards.py. WebGL only.

blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/crew.py -- dist final

`look` instead of `final` writes crew.png. Add roster numbers to sculpt only those.
"""
import sys
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE.parent),str(HERE.parent/'minh')]
import sculpt
from sculpt import *

# Same squads, skin and headwear as guards.py, so a face never changes with distance.
SKIN=dict(peach=('DDA27C','CB5A3E'),tea=('CB8F60','BC5533'),bronze=('B5784C','9E4527'))
STRIPES=['BF6527','2E8280','9C2D26','B08638']
FELT=['2A4A41','3B5C48','2B4456']
KIND=['cap','beret','knit']
MEN={
 0:dict(coat=0,tone='tea',hair='2E201B',cut='fringe',radio=True,look=dict(beard=.25,brow=1.15,smile=.9,chin=1.05)),
 1:dict(coat=1,tone='bronze',hair='1E1A1C',cut='side',beard=True,stache=.9,look=dict(wide=1.04,jaw=1.08,brow=1.4,arch=.08,lift=-.018,smile=.5,open=.92)),
 2:dict(coat=2,tone='peach',hair='4A2A22',cut='fringe',glasses='3A2A28',look=dict(beard=0,cheek=1.05,flush=.95,smile=1.5,brow=.95,arch=-.06,lift=.016,snout=.94)),
 3:dict(coat=3,tone='tea',hair='2B2630',cut='side',stache=1,look=dict(beard=.4,jaw=1.04,brow=1.2,smile=1.1,snout=1.10)),
 4:dict(coat=2,tone='bronze',hair='1A1718',cut='short',scar=True,look=dict(beard=.95,brow=1.35,arch=.12,lift=-.024,smile=.25,open=.88,chin=1.2)),
 5:dict(coat=1,tone='tea',hair='43291F',cut='fringe',radio=True,look=dict(beard=.1,wide=1.04,cheek=1.10,smile=1.7,flush=.95,brow=1.0,lift=.012)),
 8:dict(coat=3,tone='peach',hair='33221C',cut='side',glasses='6A4A2A',look=dict(beard=.2,wide=.97,jaw=.97,cheek=.98,smile=1.1,brow=1.05,snout=1.05)),
 9:dict(coat=2,tone='tea',hair='33211F',cut='short',beard=True,radio=True,look=dict(brow=1.35,arch=.08,lift=-.016,smile=.6,wide=1.02)),
 10:dict(coat=0,tone='bronze',hair='2A1C18',cut='side',beard=True,stache=1,look=dict(wide=1.03,jaw=1.06,brow=1.3,arch=.05,lift=-.014,smile=.8,cheek=1.05)),
 11:dict(coat=1,tone='tea',hair='5B3424',cut='fringe',radio=True,look=dict(beard=.15,jaw=.98,smile=1.5,brow=1.1,flush=.9,lift=.01)),
 12:dict(coat=1,tone='peach',hair='2C2A33',cut='side',stache=.85,glasses='2C2A2C',look=dict(beard=.3,wide=.98,smile=1.2,brow=1.15,snout=1.08)),
 13:dict(coat=3,tone='bronze',hair='1B1716',cut='short',look=dict(beard=.5,jaw=1.04,brow=1.25,arch=.08,lift=-.012,smile=.9,cheek=1.04))}

def jawline(m):
 """A full beard, combed down from the ears."""
 def f(P):
  x,y,z=P;M=(np.sqrt(x*x+2e-5),y,z)
  d=chain(M,[(.0,-.405,2.945),(.120,-.385,2.960),(.245,-.300,2.995),(.345,-.170,3.075),(.392,-.075,3.190),(.405,-.050,3.300)],[.078,.076,.070,.060,.050,.030],.04)
  a=np.arctan2(M[0],-(y+.02));return d+.008*np.abs(np.sin(19*a+4*z+2.5*noise(x*5,y*5,z*5,4)))+.003*np.sin(61*a+6*noise(x*6,y*6,z*6,8))-.003
 clay('Beard',(-.52,-.56,2.80),(.52,.06,3.36),.0066,f,m)
CUTS=dict(fringe=[([(.16,-.37,3.62),(0,-.42,3.59),(-.15,-.435,3.52),(-.28,-.39,3.46)],[.055,.064,.048,.009]),([(.12,-.38,3.62),(.25,-.37,3.56),(.36,-.30,3.48)],[.055,.052,.010])],
 side=[([(.20,-.36,3.63),(.05,-.42,3.60),(-.11,-.435,3.56),(-.25,-.40,3.52),(-.34,-.33,3.50)],[.045,.056,.050,.030,.007])],
 short=[([(.17,-.39,3.63),(.0,-.43,3.615),(-.17,-.40,3.60)],[.030,.034,.012])])
BARE=[([(.12,-.33,3.70),(-.05,-.40,3.65),(-.21,-.40,3.55),(-.34,-.31,3.48)],[.080,.084,.060,.012]),([(.06,-.34,3.71),(.20,-.37,3.63),(.34,-.30,3.51)],[.08,.075,.013])]

def chevrons(at,n,m):
 """Rank tape: small folded strips, sewn to the band."""
 for k in range(n):
  x,y,z=at;z+=.030*k;tube([(x-.040,y+.012,z-.020),(x,y,z+.006),(x+.040,y+.012,z-.020)],.0085,m,8,3)
def field_cap(K,main,band,rank,brass):
 cloth=dye('Felt',main,K,rough=.92,cloth=130);tape=dye('Cap band',band,K,rough=.88,cloth=120)
 def crown(P):
  x,y,z=P;a=np.arctan2(x,-y);q=np.hypot(x,(y-.02)*1.04)
  side=.505-.085*step(3.60,3.96,z);d=su(np.maximum(q-side,np.abs(z-3.70)-.150),ell(P,(0,.02,3.80),(.44,.43,.135)),.06)
  d=d-.030-.016*noise(x*4,y*4,z*4,12)-folds((a,z,q),(3.0,2.2,1.4),.020,15)*step(3.90,3.64,z)
  for c in (0,2.1,-2.1):d=d+.010*np.exp(-((np.sin((a-c)/2)*2*np.maximum(q,.15))/.012)**2)*step(3.66,3.74,z)
  return si(d,3.585-z,.02)*.85
 clay('Cap crown',(-.66,-.64,3.50),(.66,.68,4.02),.0100,crown,cloth)
 def bill(P):
  x,y,z=P;e=np.sqrt((x/.405)**2+((y+.34)/.440)**2);lift=3.600-.62*np.maximum(-y-.46,0)**1.15-.50*x*x
  return si(np.sqrt(np.maximum((e-1)*.40,0)**2+(z-lift)**2)-.021+.004*np.exp(-((e-.90)/.02)**2),y+.38,.02)*.9
 clay('Cap bill',(-.46,-.86,3.36),(.46,-.34,3.70),.0078,bill,cloth)
 clay('Cap band',(-.60,-.60,3.54),(.60,.62,3.72),.0090,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],(P[1]-.02)*1.04)-.552)-.008,0)**2+np.maximum(np.abs(P[2]-3.632)-.034,0)**2)-.016-.004*noise(*[p*9 for p in P],7),tape)
 tube([(.566*sin(a),.02-.546*cos(a),3.680) for a in [2*pi*k/44 for k in range(44)]],.0065,string,6,2,True)
 t=caster(pieces[sculpt.group][-4]);y=front(t,0,3.79)
 box((0,y-.010,3.795),(.082,.024,.082),brass,.006,(0,pi/4,0));box((0,y-.024,3.795),(.048,.018,.048),dye('Cap badge',band,K,rough=.5),.004,(0,pi/4,0))
 if rank:chevrons((.0,-.562,3.632),1,rank)
 egg((0,.02,topz(t,0,.02,.006)),(.034,.034,.014),cloth,n=14)
def knit_cap(K,main,band,rank,brass):
 yarn=dye('Yarn',main,K,rough=.95,cloth=120);turn=dye('Cap turn-up',band,K,rough=.95,cloth=120)
 def rib(a,z,n,deep):return deep*(np.abs(np.cos(n*a/2))**.7)*(.72+.28*np.abs(np.sin(z/.0135*pi/2+pi*np.floor(n*a/(2*pi)))))
 def dome(P):
  x,y,z=P;a=np.arctan2(x,y-.02);d=ell(P,(0,.030,3.62),(.500,.475,.455));q=np.hypot(x,y-.02)
  d=d-rib(a,z,44,.019)*step(.05,.26,q)+.004-.010*noise(x*4,y*4,z*4,8);return si(d,3.56-z,.03)
 clay('Knit dome',(-.58,-.54,3.50),(.58,.60,4.14),.0078,dome,yarn)
 def cuff_(P):
  x,y,z=P;a=np.arctan2(x,y-.02);w=.520+.010*np.sin(3*a+1);c=3.655+.030*np.cos(a)
  d=np.sqrt(np.maximum(np.abs(np.hypot(x,(y-.025)*1.05)-w)-.010,0)**2+np.maximum(np.abs(z-c)-.082,0)**2)-.026
  return d-rib(a,z,40,.020)+.004
 clay('Knit turn-up',(-.62,-.60,3.48),(.62,.62,3.84),.0076,cuff_,turn)
 t=caster(pieces[sculpt.group][-1]);y=front(t,-.15,3.63)
 # A leather tag with a stitched edge, off centre
 tag=dye('Cap tag','6B4026',K,rough=.55,cloth=60,wear=.5);box((-.15,y-.004,3.630),(.130,.026,.092),tag,.010,(0,0,-.27))
 for u in (-.050,.050):stitches((-.15+u,y-.022-.27*u,3.600),(-.15+u,y-.022-.27*u,3.662),4)
 egg((-.15,y-.020,3.630),(.018,.008,.022),brass,n=12)
 if rank:chevrons((.10,front(t,.10,3.66)-.004,3.640),1,rank)
def beret_hat(K,main,band,rank,brass):
 felt=dye('Felt',main,K,rough=.95,cloth=120);strap=dye('Cap band',band,K,rough=.8,cloth=110);j=len(pieces[sculpt.group]);beret(felt);bt=caster(pieces[sculpt.group][j])
 clay('Beret band',(-.58,-.58,3.5),(.58,.60,3.70),.009,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],(P[1]-.02)*1.04)-.502)-.010,0)**2+np.maximum(np.abs(P[2]-3.592)-.036,0)**2)-.016-.003*noise(*[p*9 for p in P],7),strap)
 egg((-.04,.05,topz(bt,-.04,.05,.012)),(.018,.018,.032),felt,n=12)
 y=front(bt,.21,3.735);box((.21,y-.004,3.735),(.094,.024,.094),brass,.006,(0,pi/4+.1,0));box((.21,y-.018,3.735),(.056,.018,.056),strap,.004,(0,pi/4+.1,0));egg((.21,y-.032,3.735),(.014,.008,.014),brass,n=10)
 if rank:chevrons((.0,-.552,3.598),1,rank)
HATS=dict(cap=field_cap,beret=beret_hat,knit=knit_cap)

def man(i):
 m=MEN[i];K='G'+str(i);tone,blush=SKIN[m['tone']];skin_=pelt(tone,K);hair_=dye('Espresso',m['hair'],K,rough=.5,cloth=70)
 look=dict(tone=tone,blush=blush,flush=.72,**{k:v for k,v in m['look'].items() if k!='flush'});look['flush']=m['look'].get('flush',.72)
 if m['tone']=='bronze':look['lips']='9A4A37'
 brass=dye('Gilt','B5873C',K,rough=.35,metal=.7)
 def mug(name,sleep=False):
  ft=face(name,skin_,hair_,' '+K,sleep=sleep,**look)[1]
  if m.get('beard'):jawline(hair_)
  if m.get('stache'):moustache(hair_,.82*m['stache'],.9)
  if m.get('scar'):
   line=dye('Scar','D79A78',K,rough=.5);tube([(x,front(ft,x,z,.001),z) for x,z in [(.262,3.200),(.270,3.150),(.258,3.095),(.266,3.050)]],[.003,.0065,.006,.002],line,8,4)
  return ft
 sculpt.group='Rest '+K;mug(K+'Asleep',True);mop(hair_,3.06);locks(hair_,BARE)
 sculpt.group='Head '+K;ft=mug(K);mop(hair_,3.07 if m['cut']!='short' else 3.13,.10 if m['cut']!='short' else .15);locks(hair_,CUTS[m['cut']])
 if m.get('glasses'):eyewear(ft,dye('Wire',m['glasses'],K,rough=.35))
 start=len(pieces[sculpt.group])
 HATS[KIND[(i+int(i>6))%3]](K,FELT[i%3],STRIPES[m['coat']],dye('Rank tape','D9CDB0',K,rough=.8,cloth=80) if i>=4 else None,brass)
 transform(start,(0,0,3.55),(-.10,.05*(1 if i%2 else -1),0),(0,.004,-.004))
 if m.get('radio'):headset()
 sculpt.group='Lids '+K;lids(skin_,ft,**look)
 return K

def kit(j):
 """Squad uniform. The neckerchief and the rig tell the squads apart."""
 K='Watch'+str(j);moss_=dye('Field cloth','3C5D49',K,rough=.9,cloth=130);deep=dye('Deep moss','24433A',K,rough=.9,cloth=130);web=dye('Webbing','6A5C3B',K,rough=.88,cloth=120)
 strap=dye('Saddle','4A2A1B',K,rough=.52,cloth=60,wear=.55);scarf_=dye('Squad scarf',STRIPES[j],K,rough=.9,cloth=120);pale=dye('Thread','CFC6A6',K,rough=.8);metal_=dye('Gilt','B5873C',K,rough=.35,metal=.7)
 sculpt.group='Coat '+K;hips(jean);neck(pelt('CB8F60',K));t=coat(moss_)
 for s in (-1,1):collar(deep,s,2.36)
 kerchief(scarf_,(-.15,0,.16,0)[j],6+j)
 if j%2:
  # Quilted body warmer, front and back
  inside=lambda x,z:np.maximum(np.maximum(np.abs(x)-np.interp(z,[1.66,2.05,2.30,2.50],[.47,.45,.35,.27]).astype('f4'),.030-np.abs(x)),np.abs(z-2.08)-.410)
  quilt=lambda x,z:inside(x,z)+.050*np.exp(-(np.sin(pi*(z-1.67)/.152)/.16)**2)
  o=panel('Quilted vest',(-.60,-.56,1.60),(.60,.20,2.56),deep,quilt,.036,.020,.024,seed=21+j,edge=.03);b=caster(o)
  clay('Quilted back',(-.52,.1,1.62),(.52,.6,2.56),.0115,lambda P:si(np.abs(shell(P)-.034)-.022-.010*np.abs(np.sin(pi*(P[2]-1.67)/.152))**.5,np.maximum(np.abs(P[0])-.38,np.abs(P[2]-2.10)-.40),.04)+(P[1]<.14)*1.,deep)
  tube([(0,front(t,0,z,.030),z) for z in np.linspace(1.70,2.44,9)],.0125,metal_,8,3)
  tube([(0,front(t,0,2.43)-.040,2.43),(.004,front(t,0,2.43)-.052,2.395),(0,front(t,0,2.43)-.050,2.360)],[.010,.012,.016],strap,8,3)
  for s in (-1,1):
   o=panel('Hand pocket',(min(s*.10,s*.46),-.62,1.66),(max(s*.10,s*.46),-.1,1.96),moss_,rect(s*.265,1.800,.120,.100),.082,.018,.016,.0085,15+j);p=caster(o);stitches((s*.165,front(p,s*.18,1.872,.001),1.872),(s*.365,front(p,s*.35,1.872,.001),1.872),9,pale)
 else:
  # Chest rig: a canvas band with three magazine pouches on shoulder straps
  o=panel('Chest rig',(-.60,-.52,1.76),(.60,.20,2.20),web,rect(0,1.965,.50,.135),.032,.018,seed=31+j,edge=.03);b=caster(o)
  clay('Back strap',(-.56,.0,1.84),(.56,.56,2.10),.0110,lambda P:si(np.abs(shell(P)-.022)-.014,np.abs(P[2]-1.965)-.060,.02)+(P[1]<.02)*1.,web)
  for s in (-1,1):
   tube([(s*.245,front(b,s*.245,2.06,.008),2.06),(s*.285,front(t,s*.285,2.30,.022),2.30),(s*.325,-.235,2.580),(s*.335,-.04,2.695),(s*.310,.18,2.62),(s*.20,.345,2.30),(s*.06,.372,2.02)],.036,web,12,6)
   buckle(s*.268,front(t,s*.268,2.22,.050),2.22,.096,.086)
  for k,x in enumerate((-.265,0,.265)):
   o=panel('Mag pouch',(x-.16,-.64,1.78),(x+.16,-.1,2.14),web,rect(x,1.945,.100,.130),.080,.022,.024,.0085,15+k);p=caster(o)
   panel('Pouch flap',(x-.17,-.68,1.94),(x+.17,-.1,2.16),moss_,rect(x,2.045,.110,.046),.118,.014,0,.0085,18+k);stud((x,front(p,x,2.02)-.040,2.018),.020,metal_)
 tube([(.578*sin(a),.004-.412*cos(a),1.620) for a in [2*pi*k/44 for k in range(44)]],.044,strap,12,2,True);buckle(0,-.458,1.620,.150,.120)
 # Canteen on the left hip, cloth cover and a screw cap
 clay('Canteen',(.28,.12,1.38),(.62,.52,1.76),.0095,lambda P:ell(P,(.455,.300,1.560),(.120,.100,.150),(0,0,.55))-.006*noise(*[p*8 for p in P],9),moss_);egg((.455,.300,1.715),(.040,.040,.034),metal_,n=14)
 tube([(.455+.118*sin(a)*cos(.55),.300+.118*sin(a)*sin(.55),1.560+.152*cos(a)) for a in [2*pi*k/28 for k in range(28)]],.012,strap,8,2,True)
 sling(strap,t,b)
 # Shoulder tabs, squad flash on the chest and a clipped radio
 for s in (-1,1):box((s*.415,.0,2.628),(.155,.080,.022),deep,.009,(0,s*.52,0));stud((s*.372,-.012,2.668),.016,metal_)
 y=front(t,-.16,2.325)-.014;box((-.165,y,2.325),(.120,.022,.060),scarf_,.008,(-.08,0,-.30));chevrons((-.165,y-.016,2.322),1,pale)
 y=front(b if j%2 else t,.17,2.27)-.040;box((.175,y,2.270),(.088,.060,.150),rubber,.016);box((.175,y-.028,2.290),(.064,.014,.050),dial,.005);tube([(.200,y,2.33),(.200,y,2.43),(.202,y+.01,2.50)],[.012,.008,.007],black,8)
 return dict(key=K,cloth=moss_.name,cuff=deep.name)

which=[int(a) for a in sys.argv[sys.argv.index('--')+1:] if a.isdigit()] or list(MEN)
coats={j:kit(j) for j in sorted({MEN[i]['coat'] for i in which})};print('COATS',flush=True)
for i in which:man(i);print('SCULPTED',i,flush=True)
nodes=assemble()
for o in nodes.values():o.hide_render=True
def place(i,x,z,turn=.22,low=.040):
 made=[]
 for k,dz in (('Head G'+str(i),-low),('Coat Watch'+str(MEN[i]['coat']),0)):
  o=nodes[k].copy();scene.collection.objects.link(o);o.hide_render=False;o.location=(x,0,z+dz);o.rotation_euler=(0,0,turn);made.append(o)
 return made
if 'look' in sys.argv:
 n=min(4,len(which));rows=-(-len(which)//n);cam,aim=studio(480*n,int(480*n*(rows*2.95)/(n*1.9)),48)
 for k,i in enumerate(which):place(i,(k%n-(n-1)/2)*1.9,-(k//n)*2.95,.3)
 mid=2.85-(rows-1)*1.475;cam.location=(0,-12,mid+.6);aim(cam,(0,0,mid));cam.data.ortho_scale=max(1.9*n,2.95*rows)
 scene.render.film_transparent=False;scene.render.image_settings.file_format='PNG';scene.render.filepath=os.getcwd()+'/crew.png';bpy.ops.render.render(write_still=True);sys.exit()

import mobile
mobile.CLOSE=True
dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
pack={}
for i in which:
 K='G'+str(i);pack['npcClayHead'+K]=bake(parts('Head '+K,13000,up()));pack['npcClayLids'+K]=bake(parts('Lids '+K,600,up()));pack['npcClayRest'+K]=bake(parts('Rest '+K,5000,lie()))
for c in coats.values():K=c['key'];pack['npcClayCoat'+K]=bake(parts('Coat '+K,15000,stand));sleeves(pack,K,c['cloth'],c['cuff'])
mobile.pack(dest/'crew-cast.bin.gz',pack)
if len(which)==len(MEN):
 # Roster portraits: four across, three down, one strip at a time.
 cam,aim=studio(768,192,128);cam.location=(0,-12,4.1);aim(cam,(0,0,3.36));cam.data.ortho_scale=8.4
 strips=[]
 for r in range(3):
  shown=[o for k,i in enumerate(which[4*r:4*r+4]) for o in place(i,(k-1.5)*2.1,0)]
  scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=str(dest/f'strip{r}.png');bpy.ops.render.render(write_still=True)
  im=bpy.data.images.load(scene.render.filepath);a=np.empty(768*192*4,'f4');im.pixels.foreach_get(a);strips.append(a.reshape(192,768,4));os.remove(scene.render.filepath)
  for o in shown:bpy.data.objects.remove(o,do_unlink=True)
 sheet=bpy.data.images.new('Roster',768,576,alpha=True);sheet.pixels.foreach_set(np.concatenate(strips[::-1]).ravel())
 sheet.filepath_raw=str(dest/'watch-cast.webp');sheet.file_format='WEBP';sheet.save(quality=93)
