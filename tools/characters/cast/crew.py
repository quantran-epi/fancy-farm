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
 K='G'+str(i);pack['npcClayHead'+K]=bake(parts('Head '+K,13000,up()));pack['npcClayLids'+K]=bake(parts('Lids '+K,600,up()));pack['npcClayRest'+K]=bake(parts('Rest '+K,5000,lie()));pack['npcClayLiteHead'+K]=bake(parts('Head '+K,800,up(),8))
for c in coats.values():K=c['key'];pack['npcClayCoat'+K]=bake(parts('Coat '+K,15000,stand));pack['npcClayLiteCoat'+K]=bake(parts('Coat '+K,640,stand,8));sleeves(pack,K,c['cloth'],c['cuff'])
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
