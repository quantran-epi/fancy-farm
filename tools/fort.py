"""Minh's fortress: curtain wall, wall walk, quay, four turrets, paving.

blender -b --factory-startup --python-exit-code 1 -P tools/fort.py -- dist

The plan comes from dist/defense.js and dist/yard-plan.js, so the wall always
follows the climbing lanes, the patrol and the lanes the game walks on.
"""
import sys,json,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'tools'))
from meshlib import *
plan=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"""
const d='{ROOT}/dist/',D=await import(d+'defense.js'),Y=await import(d+'yard-plan.js'),H=await import(d+'highlands.js'),C=await import(d+'coast.js'),V=await import(d+'river-raid.js'),R=await import(d+'river.js'),J=await import(d+'valley.js')
console.log(JSON.stringify({{sea:C.sea,grid:D.gridY,climb:D.lanes.flat().map(p=>p.index),bands:[.61,.77,2.01,2.17,-1.16,.48].map(D.inward),outer:D.segments(D.lowerRim),lip:D.lowerRim,low:D.lowerY,bays:[...D.gunBays,...D.northBays],links:D.links,rim:D.perimeter,road:D.segments(D.track),track:D.track,paving:Y.paving,rail:D.inward(2.06),floor:H.floor,penGate:Y.penGate,flare:V.flare,jetty:J.jetty,toe:D.lowerRim.map(p=>{{let d=.4;while(d<6&&Y.quay(p.x+d*Math.sin(p.a),p.z+d*Math.cos(p.a))>0)d+=.01;return d}}),mid:D.lowerRim.map(p=>{{let d=1;while(d<9&&R.insideBend(p.x+d*Math.sin(p.a),p.z+d*Math.cos(p.a)))d+=.05;return d}})}}))"""],text=True,
 env={**os.environ,'PATH':os.environ.get('PATH','')+':/opt/homebrew/bin:/usr/local/bin'}))
FLOOR=plan['floor'];BED=FLOOR-1.9
stone=['728c9c','8099aa','8ca4b3','7796aa'];steel='233849';dusk='192c3d';plate='37576b';lit='ffe6a8'
def place(k,x,z,a,y=0):spin(k,a);shift(k,x,y,z)
def rows(a,b,n):return [(a+(b-a)*i/n,a+(b-a)*(i+1)/n) for i in range(n)]
LOW=plan['low']
# Palette used only for the outer works. The yard shares the original mesh library.
ash=['827d71','726f68','8c887d','79766d'];iron='393a38';zinc='555550';rust='80513a'
sand=['878065','797456','948968','6d694d']
finishRng=random.Random(708)
def bags(x,y,z,w,count,side=False):
 step=w/count
 for j in range(count):
  d=w*-.5+step*(j+.5)
  B(x if side else x+d,y+finishRng.uniform(-.012,.012),z+d if side else z,
    .25 if side else step-.006,.179,step-.006 if side else .25,finishRng.choice(sand),.068,(0,finishRng.uniform(-.104,.104),0))
def ward(l,i):
 """Local +x runs along the wall, +z faces the moat."""
 k=len(v);L=l['length'];moss=l['z']<-11
 # Recessed mortar backs the dressed blocks. Cast panels stay flush above.
 B(0,(LOW-.42)/2,-.785,L+.08,-.42-LOW,.57,'433e38',0)
 split=finishRng.choice([1,2,2,3,4])
 for r,(lo,hi) in enumerate(rows(LOW-.05,-.42,3)):
  for p,q in rows(-L/2,L/2,2):
   depth=R(-.012,.012);tone=pick(ash)
   if r==0:
    for j,(u,w) in enumerate(rows(lo,hi,3)):
     n=max(1,round((q-p)/.57)+j%2)
     for left,right in rows(p,q,n):
      B((left+right)/2,(u+w)/2,-.514+finishRng.uniform(-.016,.014),right-left-.017,w-u-.02,.15,
        finishRng.choice(['554f47','5e594d',tone,'5d5f44' if moss else '655d51']),finishRng.uniform(.021,.048))
   else:
    B((p+q)/2,(lo+hi)/2,-.549+depth,q-p-.015,hi-lo-.015,.18,tone,.018)
    for j in range(1,split+1):B((p+q)/2,lo+j*(hi-lo)/(split+1),-.458+depth,q-p-.022,.012,.008,'5a554d',0)
 B(0,-.235,-.63,L+.1,.30,.64,'68645b',.03)
 if i%3==0:
  B(0,-.62,-.36,.30,.22,.13,iron,.02);B(0,-.63,-.28,.20,.12,.03,lit,.01)
 elif split==2:
  B(0,-1.76,-.421,.66,.53,.048,zinc,.017,(0,0,.052))
  for x in (-.246,.246):
   for y in (-1.93,-1.59):B(x,y,-.387,.05,.05,.028,rust,.006)
 else:
  B(0,-.249,-.31,.26,.094,.19,'312e29',.018)
  for x in (-.063,.027,.086):
   h=finishRng.uniform(.4,1.64)
   B(x,-.385-h*.5,-.44,.051,h,.022,'524d39' if moss else '5d5347',.008)
 crest(L,i);place(k,l['x'],l['z'],l['a'])
def crest(L,i):
 # Keep all parapet details outside the patrol lane.
 w=L*finishRng.uniform(.23,.34)
 B(0,.30,-.47,L+.06,.64,.24,pick(ash),.03)
 for s in (-1,1):
  x=s*(L/2-w/2);tone=pick(ash)
  if finishRng.random()<.34:
   for y in (.704,.867):bags(x,y,-.47,w,1 if w<.75 else 2)
  else:
   B(x,.78,-.47,w+.03,.36,.24,tone,.038)
   B(x,.975,-.47,w+.07,.055,.32,iron,.015)
 B(0,.635,-.47,L-2*w-.02,.05,.32,iron,.015)
 if i%7==4:
  B(0,.37,-.322,.69,.46,.04,zinc,.008)
  for x in (-.24,.24):B(x,.376,-.29,.052,.51,.052,rust,.007)
 elif i%5==1:
  for j in range(-4,5):
   x=j*.095;h=.43+.22*cos(j*.74)
   B(x,.64-h/2,-.284,.086,h,.03,sand[j%4],.008,(.14,0,.025*j))
def column(p):
 k=len(v)
 for y,h in ((LOW+.16,.34),((LOW-.25)/2,-.25-LOW),(-.24,.19)):
  B(0,y,-.704,.49 if h<1 else .39,h,.62,'605b50' if h<1 else '756f64',.043)
 B(0,.45,-.49,.32,1.10,.32,ash[1],.025);B(0,1.01,-.49,.39,.09,.38,iron,.016)
 place(k,p['x'],p['z'],p['a'])
def wall(name,ids):
 for i in ids:
  ward(plan['links'][i],i)
  if i in (0,23,27,41) or i in plan['bays'] or (i-1)%N in plan['bays']:column(plan['rim'][i])
 finish(name,0)
N=len(plan['links'])
def strip(i,j,y,n,colors):
 # Miter both edges at the actual corner. No discs, overlapping boxes or coplanar tops.
 def edge(r,u):
  a,b=r[i],r[(i+1)%N]
  return Vector((a['x']+(b['x']-a['x'])*u,y,a['z']+(b['z']-a['z'])*u))
 a,b=plan['bands'][j:j+2]
 for m in range(n):
  l=m/n;r=(m+1)/n;k=len(v);tone=col(colors[(m+i)%len(colors)])
  for point in (edge(a,l),edge(a,r),edge(b,r),edge(b,l)):v.append((point,Vector((0,1,0)),tone))
  f.extend([(k,k+1,k+2),(k,k+2,k+3)])
def deck():
 for i,l in enumerate(plan['road']):
  L=l['length'];k=len(v)
  B(0,-.09,0,L+.03,.18,1.54,iron,.01)
  place(k,l['x'],l['z'],l['a'])
  strip(i,0,.045,1,[zinc]);strip(i,1,.045,max(1,round(L/.95)),['7b796e','838076','7d7c70']);strip(i,2,.045,1,[zinc])
 finish('fortDeck',0)
def crag():
 # Profile at each station of the mitred ring. Positive depths recede into the hill.
 rng=random.Random(147)
 face=plan['lip'];inner=plan['bands'][5];rim=[]
 sea=plan['sea'];flare=plan['flare']
 for i,seg in enumerate(plan['outer']):
  j=(i+1)%N
  n=round(seg['length']/.42)
  for k in range(n):
   t=(k+rng.uniform(-.19,.19))/n if k else 0
   point=lambda r: Vector([(1-t)*r[i][a]+t*r[j][a] for a in ('x','z')])
   p=point(face);back=(point(inner)-p)/1.84
   s=seg['start']+t*seg['length']
   # Keep the climbing faces, sockets and lifting gear inside the old outline.
   safe=i in plan['bays'] or i in (11,12,13) or i in plan['climb'] or j in plan['climb']
   # Buttresses wade into the river wherever no boat, rope or gun needs the room.
   busy=lambda q:q%N in plan['bays'] or q%N in (11,12,13) or q%N in plan['climb']
   room=1 if not(busy(i) or busy(j)) else 0
   room*=min(1,(t if busy(i-1) else 1)*2,((1-t) if busy(j+1) else 1)*2)
   row=[]
   for h in range(19):
    if h==0:y=BED
    elif h==1:y=sea-.5
    elif h==18:y=LOW-.056
    else:y=sea+(LOW-.056-sea)*(h-2+.32*sin(.95*s)+rng.uniform(-.18,.18))/16
    fold=sin(.91*s+.84*y)+.46*cos(2.35*s-1.9*y)
    fault=abs(sin(1.55*s+.52*y+.7*sin(s)))
    bed=sin(5.1*y-.94*s+.57*cos(1.6*s))
    cut=max(0,1-fault*4)
    if h==18:d=.38
    elif y<flare['top']:
     # Broad at the water, easing into the cliff. Raiders walk on this curve, and
     # it always buries the flat ledge, so the two never fight for the same pixel.
     toe=(1-t)*plan['toe'][i]+t*plan['toe'][j]
     u=(flare['top']-y)/(flare['top']-FLOOR)
     spur=0 if safe else min(max(0,min(plan['mid'][i],plan['mid'][j])-toe-1.9),room*(.45+.95*max(0,sin(.83*s)+.35*sin(2.1*s+1))))
     d=flare['inset']-(toe+.16+flare['inset'])*min(1,u)**flare['power']-max(0,FLOOR-y)*.5-spur*min(1,u)**1.25
     d+=(.05 if safe else .15*min(1,u+.3))*(fold+.6*bed)+.12*cut
     if y<FLOOR+.2:d=min(d,-toe-.05)
     d=max(d,-toe-(.88 if safe else min(2,.88+spur)))
    else:
     d=.34+.22*fold+.13*bed+.21*cut+rng.uniform(-.087,.087)
     if abs(y-plan['grid'])<.51:d=max(d,.41+.05*bed)
     if y>LOW-.6:d=min(.55,d)
     if safe:d=min(.49,d)
     d=max(.36+.022*bed+.027*cut if safe else -.24,d)
    x,z=p+back*d
    wet=max(0,min(1,(sea+.60-y)*2))
    moss=max(0,1-abs(y-sea-.79+.18*fold)*2.8)*min(1,max(0,.65+.6*cos(s*2.4)))
    tone=(.84+.077*bed+.068*fold-.25*cut+rng.uniform(-.053,.053))*(1-.48*wet)
    c=tuple(round(tone*(base+moss*change)) for base,change in zip((145,136,121),(-49,-23,-58)))
    row.append((Vector((x,y,z)),c))
   rim.append(row)
 def triangle(a,b,c):
  normal=(b[0]-a[0]).cross(c[0]-a[0]).normalized()
  k=len(v);v.extend((p,normal,rgb) for p,rgb in (a,b,c));f.append((k,k+1,k+2))
 top=(Vector((0,LOW-.056,0)),col('514d46'))
 bottom=(Vector((0,BED,0)),col('373938'))
 for i,b in enumerate(rim):
  a=rim[i-1]
  triangle(b[0],a[0],bottom);triangle(a[-1],b[-1],top)
  for j in range(1,len(a)):
   if rng.random()<.5:
    triangle(a[j-1],b[j-1],a[j]);triangle(a[j],b[j-1],b[j])
   else:
    triangle(a[j-1],b[j-1],b[j]);triangle(a[j-1],b[j],a[j])
 # Broken blocks below the wet line. Keep the landing and tender channels open.
 for i in (0,1,2,3,20,21,22,27,28,32,34,36,39,40,41):
  l=plan['outer'][i];k=len(v);r=rng.uniform(.29,.68)
  S(0,sea-.08,plan['toe'][i]+.1,r*1.39,r,r*.75,'635e50',7,(.29,rng.random(),rng.uniform(-.6,.6)))
  place(k,l['x'],l['z'],l['a'])
 finish('fortRock',0)
def dock():
 """Minh's boathouse at the foot of the south wall: a guard room on piles, a roofed
 slip for his boat, and the plank above that his ladder hangs from."""
 j=plan['jetty'];x=j['x'];top=j['deck'];rng=random.Random(91);old='5a4634';wood=['7a5a3e','84644a','6f5239']
 W,D,E=-5.2,-1.34,.48              # guard room from W to D, slip from D to E
 back,rear,front,porch=9.95,11.02,12.98,13.5
 eave,ridge,mid=top+2.08,top+3.16,(rear+front)/2
 def planks(a,b,c,d,n):
  for p,q in rows(c,d,n):B((a+b)/2+rng.uniform(-.02,.02),top-.035+rng.uniform(-.006,.006),(p+q)/2,b-a,.07,q-p-.014,cedar[rng.randrange(3)],.012)
 planks(W-.42,E-.1,back,rear,7);planks(W-.42,W,rear,porch,15);planks(W,-1.02,front,porch,4);planks(D,-1.02,rear,front,12)
 for a,b,z in ((W-.42,E-.1,back+.12),(W-.42,E-.1,rear-.1),(W-.42,-1.02,front),(W-.42,-1.02,porch-.1)):B((a+b)/2,top-.14,z,b-a,.15,.12,old,.015)
 for u in (W-.34,-3.9,-2.5,-1.1,E-.16):
  for z in (10.55,rear-.1,front,porch-.1):
   if u>0 and z>rear:continue
   C(u,top-.95,z,.085,1.8,old,1,.01,9)
 # Guard room: weatherboard between dark posts, over a plinth.
 B((W+D)/2,top+.06,mid,D-W,.12,front-rear,'5d5f5a',.02)
 B((W+D)/2,(top+eave)/2+.06,mid,D-W-.14,eave-top-.12,front-rear-.14,'3a2d24',.01)
 for y0,y1 in rows(top+.14,eave,10):
  h=y1-y0-.012;y=(y0+y1)/2
  for z,t in ((front-.03,1),(rear+.03,-1)):B((W+D)/2,y,z,D-W-.1,h,.06,wood[rng.randrange(3)],.008,(-t*.06,0,0))
  B(W+.03,y,mid,.06,h,front-rear-.1,wood[rng.randrange(3)],.008)
  for p,q in ((rear+.05,11.32),(12.14,front-.05)):B(D-.03,y,(p+q)/2,.06,h,q-p,wood[rng.randrange(3)],.008)
 for u in (W+.04,D-.04):
  for z in (rear+.04,front-.04):B(u,(top+eave)/2,z,.15,eave-top,.15,old,.015)
 # An open door towards the boat, a lamp lit inside, windows on the river.
 B(D-.05,top+1.02,11.73,.04,1.86,.78,'33261f',.005);B(D-.035,top+1.5,11.73,.03,.34,.5,lit,.01)
 for z in (11.33,12.13):B(D,top+1.02,z,.11,1.98,.09,old,.01)
 B(D,top+2.0,11.73,.11,.10,.92,old,.01)
 k=len(v);B(0,0,0,.72,1.84,.055,'3f5a4c',.012)
 for y in (-.6,.6):B(0,y,.035,.66,.09,.03,old,.005)
 C(.28,0,.05,.03,.05,iron,1,.005,8,(pi/2,0,0));spin(k,pi/2-.35);shift(k,D+.12,top+1.0,12.48)
 for u in (-4.45,-3.38,-2.05):
  pane(u,top+1.28,front+.01,.74,.66,2);B(u,top+1.28,front+.080,.66,.58,.014,'2f4147',0);B(u,top+1.28,front+.084,.04,.60,.02,steel,0)
  for t in (-1,1):B(u+t*.49,top+1.28,front+.04,.13,.80,.045,'3f5a4c',.01)
 k=len(v);pane(0,top+1.28,0,.7,.62,2);B(0,top+1.28,.070,.62,.54,.014,'2f4147',0);B(0,top+1.28,.074,.04,.56,.02,steel,0);spin(k,-pi/2);shift(k,W-.01,0,mid)
 # One gabled roof carries on over the slip, where only the back row of posts stands.
 roof(W-.28,E,mid,mid+1.26,ridge,eave-.08,'5b4a3d',22)
 roof(W-.28,E,mid-1.06,mid,eave+.09,ridge,'5b4a3d',22)
 B((W-.28+E)/2,ridge+.07,mid,E-W+.34,.09,.20,iron,.02)
 for u in (W+.02,D-.02):
  k=len(v);prism([(-.98,eave-.02),(.98,eave-.02),(0,ridge-.06)],0,.07,wood[1]);spin(k,-pi/2);shift(k,u,0,mid)
 B(W-.04,eave+.42,mid,.05,.36,.36,lit,.02);B(W-.06,eave+.42,mid,.03,.44,.05,old,.005);B(W-.06,eave+.42,mid,.03,.05,.44,old,.005)
 for z,y in ((rear+.06,eave),(mid,ridge-.12),(front-.02,eave-.02)):B((D+E)/2,y,z,E-D,.13,.12,old,.015)
 for u in (-.55,E-.1):
  B(u,eave+.02,mid,.10,.12,front-rear,old,.012);line((u,eave,mid),(u,ridge-.15,mid),.08,old)
 B(E-.1,(top+eave)/2,rear+.06,.14,eave-top,.14,old,.015)
 line((E-.1,eave-.75,rear+.08),(E-.1,eave-.05,rear+.85),.08,old);line((D+.06,eave-.62,front-.05),(D+.72,eave-.06,front-.05),.07,old)
 # Oars, a coil and a ring buoy by the door; a hanging lamp over the boat.
 for i in range(2):
  line((D+.05,top+.12,12.72+.1*i),(D+.05,top+1.92,12.72+.1*i),.035,sand[1])
 C(x,eave-.10,mid,.10,.16,iron,.6,.01,12);C(x,eave-.20,mid,.075,.06,lit,1,.01,12)
 for a in range(12):
  t=a*pi/6;B(-2.72+.19*sin(t),top+1.30+.19*cos(t),front+.06,.11,.075,.07,'e8e1cf' if a%3 else 'c4452f',.02,(0,0,-t))
 for y in (.05,.095,.14):C(-1.2,top+y,rear-.28,.13,.045,sand[1],1,.01,12)
 C(W+.55,ridge+.18,mid-.42,.075,1.0,iron,1,.006,12);C(W+.55,ridge+.72,mid-.42,.13,.06,iron,.5,.006,12)
 # The sentries' posts: sandbags on the porch, crates and a barrel behind.
 for k,(y,n) in enumerate(((.09,4),(.25,3),(.41,2))):
  for i in range(n):B(W+.05+.43*(i+.5*k),top+y,porch-.15,.44,.175,.25,sand[(i+k)%len(sand)],.06,(0,rng.uniform(-.1,.1),0))
 for k,(y,n) in enumerate(((.09,2),(.25,1))):
  for i in range(n):B(W-.28,top+y,porch-.48-.43*(i+.5*k),.25,.175,.44,sand[(i+k)%len(sand)],.06,(0,rng.uniform(-.1,.1),0))
 B(-3.1,top+.17,rear-.24,.46,.34,.38,cedar[1],.02);B(-3.1,top+.355,rear-.24,.49,.03,.41,'3f5a4c',.012);B(-2.58,top+.14,rear-.26,.36,.28,.32,cedar[0],.02)
 C(-3.62,top+.27,rear-.27,.19,.54,'4f6a70',1,.02,16)
 for y in (.12,.42):C(-3.62,top+y,rear-.27,.2,.03,iron,1,.005,16)
 # Posts and a rope rail along the open west side, a mooring line to the bow.
 for z in (10.1,11.5,12.5):C(W-.36,top+.35,z,.045,.72,old,1,.008,9)
 for a,b in ((10.1,11.5),(11.5,12.5)):line((W-.36,top+.62,a),(W-.36,top+.62,b),.024,sand[1])
 C(-1.1,top+.22,rear+.14,.062,.5,old,1,.01,9)
 for y in (.24,.285,.33):C(-1.1,top+y,rear+.14,.084,.04,sand[1],1,.008,10)
 line((-1.1,top+.28,rear+.14),(x-.3,top-.02,rear+.55),.022,sand[1])
 # The plank over the parapet, carried by two braced beams.
 for i in range(12):B(x,-.03+rng.uniform(-.004,.004),7.85+i*.205,.94,.06,.19,cedar[(i+1)%3],.01)
 for s in (-1,1):
  B(x+s*.38,-.12,8.95,.10,.13,2.45,iron,.015);line((x+s*.38,-.16,10.02),(x+s*.38,-1.5,8.66),.055,iron)
  for z in (9.3,10.08):C(x+s*.44,.42,z,.028,.86,zinc,1,.005,8)
  line((x+s*.44,.84,9.28),(x+s*.44,.84,10.10),.026,zinc)
 C(x,.10,10.15,.045,.86,iron,1,.006,10,(0,pi/2,0))
 finish('fortDock',0)
def quay():
 # Continuous lower walk and six cantilevered gun bays.
 for i,l in enumerate(plan['outer']):
  strip(i,4,LOW,3,['797769','858073','78756e'])
  k=len(v);L=l['length']
  B(0,LOW-.18,-1.04,L+.06,.28,1.57,iron,.02)
  for a,b in rows(-L/2,L/2,3):
   B((a+b)/2,LOW-.165,-.31,b-a-.014,.28,.22,pick(['534f48','656051','605951']),.018)
  if i in plan['bays']:
   B(0,LOW-.116,.04,1.76,.22,1.91,iron,.04)
   B(0,LOW-.011,.04,1.66,.034,1.81,'899295',.015)
   for d in (-1,1):
    line((d*.59,LOW-1.20,-.35),(d*.59,LOW-.21,.74),.132,iron)
    B(d*.83,LOW+.16,.34,.1,.36,1.22,zinc,.025)
   C(0,LOW+.24,.59,.344,.56,iron,1,.02,12)
  else:
   B(0,LOW+.267,-.39,L+.04,.54,.24,pick(ash),.02);B(0,LOW+.56,-.39,L+.06,.08,.29,iron,.012)
   for d in (-1,1):B(d*L*.35,LOW+.675,-.39,L*.30,.17,.24,zinc,.018)
  for d in (-1,1):B(d*L*.36,LOW-.38,-.51,.22,.31,.52,pick(['534f48','656051','605951']),.033)
  place(k,l['x'],l['z'],l['a'])
  p=plan['lip'][i];k=len(v)
  C(0,LOW+.38,-.4,.14,.8,zinc,1,0,10)
  place(k,p['x'],p['z'],p['a'])
 finish('fortQuay',0)
def bunker():
 # Open rear access, armour on both flanks, clear barrel traverse over the low sill.
 for side in (-1,1):
  x=side*.86
  for z in (-1.05,.29):B(x,1.06,z,.105,2.16,.105,iron,.014)
  B(x,.354,-.43,.136,.71,1.47,zinc,.018)
  for h in (.44,.604,.764):bags(x,h,-.43,1.58,3,True)
  B(x,1.94,-.40,.13,.28,1.51,zinc,.018)
  line((x,1.49,-1.05),(x,1.89,-.64),.077,iron)
 B(0,2.12,-.39,2.13,.17,1.99,iron,.038)
 for i in range(-7,8):B(i*.134,2.22,-.39,.042,.054,1.95,zinc,.009)
 for z in (-1.03,.29):bags(0,2.304,z,1.99,4)
 for i in range(-5,6):
  x=i*.177
  line((x,2.43,-1.14),(x,2.24,-.38),.041,sand[i%4],b=0)
  line((x,2.24,-.38),(x,2.43,.39),.041,sand[(i+1)%4],b=0)
 for z in (-.98,-.72,-.46,-.20,.06,.32):B(0,2.27+abs(z+.38)*.226,z,1.93,.036,.045,'56573d',0)
 B(0,2.015,-.25,.82,.036,.09,lit,.007)
 finish('fortBunker',.21)
def turret():
 """Local +z faces the river. The patrol passes between the legs along x."""
 for sx in (-1,1):
  for sz in (-1,1):
   B(sx*1.02,1.0,sz*.98,.22,2.02,.22,iron,.03);B(sx*1.02,.16,sz*.98,.40,.34,.40,ash[1],.05)
   line((sx*1.02,1.25,sz*.98),(sx*.52,1.92,sz*.98),.10,zinc)
   B(sx*1.02,3.0,sz*.98,.175,1.80,.175,'5d4935',.02)
  line((-.98,.45,sx*.98),(.98,1.85,sx*.98),.07,zinc)
 B(0,2.015,0,2.46,.20,2.38,iron,.04);B(0,2.10,0,2.34,.035,2.26,'8c8f8c',.01)
 B(0,1.985,1.215,2.50,.13,.05,rust,.015);B(0,1.86,0,1.7,.10,1.6,'262725',.02)
 # Armoured breastwork: cast panels below, sandbags above, open at the ladder.
 for s in (-1,1):
  for (p,q) in rows(-1.0,1.0,2):B(s*1.14,2.48,(p+q)/2,.13,.70,q-p-.02,pick(ash),.03)
  B(s*1.14,2.86,0,.17,.06,2.14,iron,.015);bags(s*1.14,2.97,0,2.18,4,True)
 for (p,q) in rows(-1.14,1.14,3):B((p+q)/2,2.40,1.13,q-p-.02,.54,.13,pick(ash),.03)
 B(0,2.70,1.13,2.40,.06,.17,iron,.015);bags(0,2.813,1.13,2.41,5)
 for s in (-1,1):B(s*.80,2.48,-1.12,.58,.70,.11,pick(ash),.03);B(s*.80,2.86,-1.12,.62,.06,.15,iron,.015)
 for s in (-1,1):line((s*.27,.0,-.92),(s*.27,2.75,-1.20),.065,zinc)
 for j in range(8):B(0,.25+.25*j,-.945-.025*j,.50,.05,.07,zinc,.01)
 B(.82,2.27,-.74,.36,.30,.42,'5a6b43',.03);B(.82,2.44,-.74,.38,.05,.44,'76875a',.01)
 finish('fortFrame',.6)
 # The roof hangs at 3.889 over the same posts and can be cut away alone.
 for x in (-1.02,1.02):B(x,.032,.06,.175,.162,3.12,'634d37',.019)
 for z in (-1.05,1.05):B(0,.024,z,3.06,.13,.145,iron,.012)
 B(0,.222,.06,3.02,.074,2.96,iron,.015,(.072,0,0))
 for j in range(-10,11):B(j*.142,.278,.06,.043,.05,3.01,zinc,.007,(.072,0,0))
 B(0,-.012,.95,1.6,.03,.07,lit,0);B(0,-.012,-.75,1.6,.03,.07,lit,0)
 B(-.72,.382,-.55,.62,.24,.72,zinc,.04);C(-.72,.51,-.55,.22,.04,'262725',1,.01,14)
 C(.95,1.05,-.95,.035,1.70,iron,.6,0,8);B(.95,1.35,-.95,.62,.035,.035,zinc,0);B(.95,1.60,-.95,.40,.035,.035,zinc,0);S(.95,1.93,-.95,.055,.055,.055,'e8503a',8)
 finish('fortRoof',.5)
def paving():
 cell=.48;rail=[(p['x'],p['z']) for p in plan['rail']]
 # The lanes stop at the garden rail. No kerb runs across the wall walk.
 def walk(x,z):return not all((c-a)*(z-b)-(d-b)*(x-a)<0 for (a,b),(c,d) in zip(rail,rail[1:]+rail[:1]))
 inside=lambda x,z:any(l<x<r and b<z<f for l,b,r,f in plan['paving']) and not walk(x,z)
 nx=range(-26,28);nz=range(-15,15);on={(i,j) for i in nx for j in nz if inside((i+.5)*cell,(j+.5)*cell)}
 tones=['88877a','79796e','949387','727366','818074']
 for i,j in sorted(on):
  if (i,j) in used:continue
  w=2 if (i+1,j) in on and (i+1,j) not in used and (i+2*j)%3 else 1
  for q in range(w):used.add((i+q,j))
  B((i+w/2)*cell,-.012,(j+.5)*cell,w*cell-.016,.062+R(-.004,.004),cell-.016,pick(tones),.017)
 for i,j in sorted(on):
  for di,dj in ((1,0),(-1,0),(0,1),(0,-1)):
   if (i+di,j+dj) in on or walk((i+.5+di)*cell,(j+.5+dj)*cell):continue
   x=(i+.5+di*.54)*cell;z=(j+.5+dj*.54)*cell;glow=(i*3+j*5)%7==0
   B(x,.012,z,.065 if di else cell+.05,.085,.065 if dj else cell+.05,'535348',.012)
   if glow and (i+j)%2:B(x,.057,z,.035 if di else .17,.014,.035 if dj else .17,lit,0)
 finish('fortPave',.16)
used=set()
# The yard shares fieldstone, stained timber and olive cloth with the outer posts.
olive='555b40';web='797656';slate='494941'
oak=['755a42','69533e','836749']
def gate():
 """Posts and a sliding steel gate for the herd pen."""
 for s in (-1,1):B(0,.62,s*.96,.17,1.24,.17,iron,.03);B(0,1.26,s*.96,.21,.06,.21,slate,.02)
 finish('fortPosts',.4)
 for y in (.22,.52,.82,1.06):B(0,y,0,.055,.055,1.78,oak[0],.012)
 for s in (-1,0,1):B(0,.64,s*.86,.075,.96,.065,iron,.015)
 finish('fortGate',.3)
cedar=oak;cream='b7ac97';sea=olive;glass='647271';tin=['54574e','777468']
def shell(x0,x1,y0,y1,z0,z1,nx,ny,nz,tones=ash,skip=()):
 """Cast panels over a dark core. skip holds front tiles left open for a door."""
 B((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0-.06,y1-y0-.01,z1-z0-.06,dusk,.01)
 for j,(a,b) in enumerate(rows(y0,y1,ny)):
  for i,(p,q) in enumerate(rows(x0,x1,nx)):
   if (i,j) not in skip:B((p+q)/2,(a+b)/2,z1-.03,q-p-.022,b-a-.022,.07,pick(tones),.018)
   B((p+q)/2,(a+b)/2,z0+.03,q-p-.022,b-a-.022,.07,pick(tones),.018)
  for p,q in rows(z0,z1,nz):
   for s,x in ((-1,x0),(1,x1)):B(x-s*.03,(a+b)/2,(p+q)/2,.07,b-a-.022,q-p-.022,pick(tones),.018)
def slats(x0,x1,y0,y1,z,d=.06):
 n=max(1,round((x1-x0)/.13))
 B((x0+x1)/2,(y0+y1)/2,z-.02,x1-x0,y1-y0,d*.6,'5b3423',.005)
 for p,q in rows(x0,x1,n):B((p+q)/2,(y0+y1)/2,z+d*.3,q-p-.035,y1-y0,d,pick(cedar),.012)
def pane(x,y,z,w,h,n=1,sill=True):
 """Steel window on a wall that faces +z."""
 B(x,y,z,w+.13,h+.13,.09,steel,.02);B(x,y,z+.035,w,h,.05,glass,.01)
 for i in range(1,n):B(x-w/2+w*i/n,y,z+.055,.045,h,.05,steel,.008)
 B(x,y+h*.23,z+.063,w,.032,.022,iron,.003)
 if sill:B(x,y-h/2-.075,z+.07,w+.22,.05,.17,steel,.015)
def roof(x0,x1,z0,z1,y0,y1,c,n,th=.10):
 """Standing-seam pitch from height y0 at z0 to y1 at z1."""
 L=sqrt((z1-z0)**2+(y1-y0)**2);a=-atan2(y1-y0,z1-z0);k=len(v)
 B(0,0,0,x1-x0,th,L,steel,.02);B(0,th*.55,0,x1-x0-.05,.035,L-.05,c if type(c)==str else c[0],.01)
 for i in range(n+1):B(-(x1-x0)/2+.04+(x1-x0-.08)*i/n,th*.55+.035,0,.038,.05,L-.05,c if type(c)==str else c[1],.008)
 spin(k,a,axis='X');shift(k,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
def fieldCase(x,y,z,w,h,d):
 # Handles and clasps sit on the side facing the path.
 B(x,y+h*.5,z,w,h,d,olive,.018)
 B(x,y+h-.018,z,w+.014,.048,d+.014,slate,.007)
 for side in (-1,1):
  u=x+side*w*.326
  B(u,y+h*.5,z,.042,h+.018,d+.032,web,.004)
  B(u,y+h*.77,z+d/2+.022,.059,.062,.018,zinc,.003)
 B(x,y+h*.55,z+d/2+.011,w*.21,.047,.024,iron,.004)
def sconce(x,y,z):
 B(x,y,z,.142,.33,.05,iron,.01)
 C(x,y,z+.084,.064,.224,lit,1,0,8)
 for d in (-1,1):
  C(x,y+.121*d,z+.084,.091,.032,iron,1,0,8)
  B(x+.043*d,y,z+.144,.012,.23,.012,iron,0)
def chartDesk():
 # Leave the ladder to the west of the desk and the swinging door to its east.
 x=-1.82;z=2.29
 for u in (-.302,.302):
  for w in (-.187,.187):B(x+u,.39,z+w,.052,.76,.054,iron,.008)
 B(x,.733,z,.802,.063,.52,oak[1],.012)
 B(x+.02,.772,z+.074,.48,.01,.26,'cab890',.003,(0,.067,0))
 for i in range(5):B(x-.18+i*.072,.779,z+.074+.046*sin(i*2),.092,.004,.021,'5d7574',0,(0,cos(i*2)*.48,0))
 for k in (-1,1):C(x+k*.17,.784,z+.074+.086*k,.016,.012,rust,1,0,8)
 B(x-.18,.866,z-.145,.38,.189,.155,olive,.012)
 B(x-.23,.884,z-.065,.171,.073,.012,'283332',0)
 for t in (-.09,-.034):C(x+t,.858,z-.052,.018,.027,zinc,1,0,8,(pi/2,0,0))
 line((x-.325,.944,z-.15),(x-.362,1.36,z-.15),.013,iron,b=0)
 fieldCase(x,.04,z,.49,.268,.31)
def villa():
 """Minh's house under the roof terrace. Origin below the deck's centre."""
 B(0,.08,0,4.86,.24,4.2,ash[0],.03)
 shell(-2.3,2.3,.2,2.38,-2.05,1.98,8,3,6,tones=ash,skip={(4,0),(4,1),(4,2),(5,0),(5,1),(5,2)})
 B(0,2.44,0,4.78,.13,4.22,iron,.02);B(.4,2.44,2.09,3.6,.05,.05,lit,.01)
 pane(-1.9,1.35,2.0,.5,.9);pane(1.72,1.42,2.0,.86,.92,2)
 # Recess behind the swinging door, warm light inside.
 B(.375,1.12,1.96,1.38,2.02,.10,iron,.02);B(.375,1.11,1.99,1.22,1.88,.06,'3a2a25',.01);B(.375,1.95,2.01,1.1,.05,.05,lit,.01)
 # Split canopy leaves a metre for the roof ladder.
 for a,b in ((-2.22,-1.477),(-.443,2.22)):
  roof(a,b,2.06,2.835,2.418,2.21,olive,round((b-a)*3),.052)
  B((a+b)/2,2.156,2.834,b-a,.125,.037,olive,.009)
 for u in (-2.1,2.1):
  line((u,1.81,2.08),(u,2.17,2.782),.048,iron)
  B(u,2.16,2.861,.04,.12,.018,web,.003)
 for u in (-.393,1.13):sconce(u,1.78,2.041)
 for row in range(3):
  for a,b in ((-2.28,-.335),(1.047,2.275)):
   for j,(p,q) in enumerate(rows(a,b,round((b-a)/.49)+row%2)):
    B((p+q)/2,.296+row*.201,2.014,q-p-.011,.197,.114,ash[(j+row*2)%4],.024)
 chartDesk()
 for h in (.05,.213):bags(1.69,h+.089,2.267,.94,2)
 B(.375,.10,2.42,1.75,.17,.80,ash[2],.025);B(.375,.045,2.95,1.95,.09,.36,ash[1],.02)
 for s in (-1,1):
  k=len(v);pane(0,1.35,0,1.3,.8,2);spin(k,s*pi/2);shift(k,s*2.3,0,-.4)
 finish('fortHouse',.3)
def camo(x0,x1,z,y,depth,drop):
 # Woven scrim with open cells. Both sides are visible from the porch.
 def at(i,j):
  t=i/24;u=j/6
  return Vector((x0+(x1-x0)*t,y-drop*u-.072*sin(pi*t)+.018*sin(i*4.6+j*2),z+depth*u))
 for i in range(24):
  for j in range(6):
   if (7*i+j*11)%17 in (2,4,7,8,13):continue
   rgb=col([olive,web,'4b4b38','5d613f','837756'][(i*i+5*j*j+7*i*j+3*j)%5])
   a,b,c,e=at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)
   for quad in ((a,b,c,e),(e,c,b,a)):
    n=(quad[1]-quad[0]).cross(quad[3]-quad[0]).normalized();k=len(v)
    for p in quad:v.append((p,n,rgb))
    f.extend([(k,k+1,k+2),(k,k+2,k+3)])
 for j in (0,3,6):
  for i in range(0,24,3):line(at(i,j),at(i+3,j),.015,olive,b=0)
 for i in range(0,25,3):line(at(i,0),at(i,6),.015,web,b=0)
def barn():
 B(0,.07,-.05,3.95,.2,3.95,ash[1],.03)
 shell(-1.82,1.82,.15,1.25,-1.92,1.80,6,1,6)
 B(0,1.9,-.06,3.56,1.34,3.62,'5b3423',.01);B(0,1.28,-.06,3.72,.07,3.78,iron,.015)
 slats(-1.8,1.8,1.3,2.56,1.77)
 for s in (-1,1):
  k=len(v);slats(-1.85,1.85,1.3,2.5,0);spin(k,s*pi/2);shift(k,s*1.78,0,-.06)
  k=len(v);pane(0,1.95,0,2.3,.55,4);spin(k,s*pi/2);shift(k,s*1.80,0,-.06)
 # Gable ends close with slats cut to the pitch.
 pitch=lambda x:4.30-abs(x)*.94
 for z in (1.77,-1.90):
  prism([(-1.8,2.5),(1.8,2.5),(1.8,2.6),(0,4.26),(-1.8,2.6)],z-.03,.06,'5b3423')
  for p,q in rows(-1.8,1.8,28):
   x=(p+q)/2;top=pitch(x)-.04
   B(x,(2.56+top)/2,z+(.02 if z>0 else -.02),q-p-.035,max(.05,top-2.56),.06,pick(cedar),.012)
 for s in (-1,1):
  k=len(v);roof(-2.08,2.02,0,2.24,4.36,2.25,tin,17)
  spin(k,s*pi/2);shift(k,0,0,-.03)
 B(0,4.40,-.03,.26,.07,4.1,iron,.02)
 # Sliding steel doors with a glazed upper half, on an exposed rail.
 B(0,2.16,1.93,3.1,.09,.09,iron,.015)
 for s in (-1,1):
  B(s*.53,1.08,1.88,1.02,1.98,.09,sea,.025);line((s*.10,.2,1.94),(s*.96,1.2,1.94),.07,iron,.03);line((s*.96,.2,1.94),(s*.10,1.2,1.94),.07,iron,.03)
  B(s*.53,1.28,1.94,.94,.06,.035,iron,.01);B(s*.53,1.66,1.93,.80,.58,.03,glass,.01);B(s*.53,1.66,1.95,.04,.58,.03,iron,0)
  B(s*.09,1.0,1.95,.045,.46,.05,web,.01);C(s*.53,2.15,1.98,.07,.05,web,1,0,12,(pi/2,0,0))
  B(s*1.36,1.39,1.864,.18,.39,.16,iron,.016)
 C(0,2.725,1.86,.47,.09,iron,1,.015,28,(pi/2,0,0));C(0,2.725,1.895,.41,.05,'fff9e0',1,.005,28,(pi/2,0,0))
 for i in range(12):
  a=i*tau/12;B(.34*sin(a),2.725+.34*cos(a),1.924,.03,.085 if i%3==0 else .05,.012,steel if i%3 else 'c4452f',0,(0,0,-a))
 C(0,4.55,-.33,.34,.40,cream,1,.02,16);C(0,4.78,-.33,.44,.09,iron,1,.02,16);C(0,4.95,-.33,.42,.28,sea,.15,.01,16);C(0,5.2,-.33,.03,.26,iron,1,0,8)
 for i in range(10):
  a=i*tau/10;B(.345*sin(a),4.55,-.33+.345*cos(a),.09,.24,.02,dusk,.005,(0,a,0))
 # Reinforce the jambs without covering the moving clock hands.
 for s in (-1,1):
  for h in (.22,.396,.572):bags(s*1.435,h,1.991,.66,1)
  B(s*1.71,1.63,1.88,.084,1.13,.13,iron,.014)
  line((s*.98,2.24,1.85),(s*1.69,3.01,1.85),.077,oak[1])
  sconce(s*1.36,1.39,1.966)
 finish('fortBarn',.28)
def gable(X,Z,y,back,front):
 """Close the wedge between level walls and a pitched roof."""
 for s in (-1,1):k=len(v);prism([(Z,y),(.94,y),(.94,front),(Z,back)],0,.07,plate);spin(k,-pi/2);shift(k,s*(X-.05),0,0)
 B(0,(y+front)/2,.92,2*X-.1,front-y,.06,slate,.01)
def cabin():
 """Nhà chung: bunks for the whole watch on two floors. The crew door hinges at x -.43, z 1.02."""
 X=2.2;Z=-2.24
 B(0,.09,(Z+1.1)/2-.02,2*X+.2,.2,1.5-Z,ash[1],.03)
 shell(-X,X,.18,2.24,Z,.98,9,3,6,skip={(4,0),(4,1),(4,2)})
 B(0,2.28,(Z+.98)/2,2*X+.12,.1,1.06-Z,iron,.015)
 shell(-X+.04,X-.04,2.33,3.95,Z+.04,.94,8,2,6,[ash[2],'89846e','98917a'])
 B(0,3.98,(Z+.98)/2,2*X+.1,.08,1.04-Z,iron,.015)
 slats(-X+.02,-1.66,2.36,3.93,.96);slats(1.66,X-.02,2.36,3.93,.96)
 for p,q in rows(-1.6,1.6,4):pane((p+q)/2,3.16,1.0,q-p-.16,.84,2)
 gable(X,Z,4.0,4.12,4.58)
 roof(-X-.3,X+.3,Z-.27,1.55,4.14,4.78,tin,21)
 roof(-X-.1,X+.1,.98,1.62,2.56,2.34,olive,14,.07)
 slats(-X+.02,-.62,.22,2.2,1.0);slats(.62,X-.02,.22,2.2,1.0)
 for s in (-1,1):
  pane(s*1.42,1.36,1.06,.92,.86,2);B(s*.50,1.0,1.03,.09,1.80,.12,iron,.015);B(s*.45,1.892,1.09,.12,.20,.10,dusk,.015);B(s*.45,1.875,1.145,.08,.13,.02,lit,.005)
  B(s*2.12,1.2,1.52,.085,2.3,.085,iron,.015);B(s*2.12,.14,1.52,.2,.16,.2,stone[1],.02)
  for z in (-1.5,-.1):
   for y,h in ((1.4,.8),(3.16,.8)):
    k=len(v);pane(0,y,0,.9,h,2);spin(k,s*pi/2);shift(k,s*(X if y<2 else X-.04),0,z)
 B(0,1.0,.97,.90,1.74,.05,'3a2a25',.01);B(0,1.86,1.03,1.06,.09,.12,iron,.015)
 B(0,.10,1.30,1.9,.16,.62,ash[2],.025)
 # Kit rack on one side of the entrance, boot bench on the other.
 for x in (-1.94,-.924):B(x,.58,1.203,.054,.99,.102,iron,.008)
 for h in (.224,.938):B(-1.43,h,1.212,1.06,.062,.14,oak[1],.008)
 for j in range(3):
  x=-1.76+j*.33
  B(x,.605,1.293,.307,.54,.238,[web,olive,'67654e'][j],.082)
  B(x,.722,1.393,.307,.145,.098,olive,.034)
  B(x,.425,1.41,.242,.142,.069,slate,.028)
  for d in (-1,1):B(x+.089*d,.611,1.451,.029,.29,.021,web,.004)
 B(1.443,.498,1.274,1.081,.072,.348,oak[0],.014)
 for x in (1.012,1.868):B(x,.294,1.263,.074,.366,.28,iron,.009)
 for j in range(4):
  x=1.193+j*.157
  B(x,.249,1.306,.14,.221,.166,'413b31',.024)
  B(x,.18,1.378,.14,.108,.281,'393732',.036)
 for x in (-1.42,1.42):
  for j in range(6):B(x-.41+.163*j,2.12,1.114,.122,.112,.052,olive,.009)
 camo(-2.18,2.18,1.61,2.391,.13,.212)
 finish('fortLodge',.3)
def kitchen():
 """Nhà bếp: one floor with a brick flue over the oven and two roof vents."""
 X=1.4;Z=-1.5
 B(0,.09,(Z+1.1)/2-.02,2*X+.2,.2,1.5-Z,ash[1],.03)
 shell(-X,X,.18,2.1,Z,.98,6,3,5,[ash[2],'89846e','98917a'])
 B(0,2.14,(Z+.98)/2,2*X+.12,.08,1.06-Z,iron,.015)
 gable(X,Z,2.16,2.25,2.58)
 roof(-X-.25,X+.25,Z-.2,1.45,2.24,2.72,tin,14)
 slats(-X+.02,-.62,.22,2.06,1.0);slats(.62,X-.02,.22,2.06,1.0)
 pane(.98,1.38,1.06,.62,.82,2);pane(-.98,1.38,1.06,.62,.82,2)
 for s in (-1,1):
  B(s*.50,1.0,1.03,.09,1.80,.12,iron,.015);B(s*.45,1.892,1.09,.12,.20,.10,dusk,.015);B(s*.45,1.875,1.145,.08,.13,.02,lit,.005)
  k=len(v);pane(0,1.4,0,1.1,.8,2);spin(k,s*pi/2);shift(k,s*X,0,-.3)
 B(0,1.0,.97,.90,1.74,.05,'3a2a25',.01);B(0,1.86,1.03,1.06,.09,.12,iron,.015)
 B(0,.10,1.30,1.9,.16,.62,ash[2],.025)
 # Brick flue, with soot at the mouth.
 for i in range(8):B(-.82,2.2+i*.17,-.72,.46+.02*(i%2),.16,.46+.02*(i%2),['9c5138','a85a3f','8f4932'][i%3],.012)
 B(-.82,3.58,-.72,.58,.09,.58,iron,.015);B(-.82,3.64,-.72,.30,.05,.30,dusk,.01)
 for x in (.25,.95):C(x,2.55,-.7,.13,.55,slate,1,.01,16);C(x,2.86,-.7,.21,.10,iron,.55,.01,16)
 # Firewood under the side window.
 for i in range(5):
  for j in range(3-i%2):C(1.52,.28+i*.14,-1.1+j*.15+.07*(i%2),.07,.34,['a9713f','94592f','bb8148'][(i+j)%3],1,.006,10,(0,0,pi/2))
 # A shaded serving hatch, stockpot and nested bowls beside the door.
 roof(-1.46,1.46,1.05,1.56,2.173,2.031,olive,8,.055)
 for x in (-1.03,1.03):
  B(x,.831,1.265,.764,.07,.354,oak[1],.013)
  for u in (-.29,.29):line((x+u,.45,1.06),(x+u,.794,1.396),.044,iron)
 for i in range(5):C(-1.17,.876+.034*i,1.292,.066,.053,ash[2] if i%2 else cream,1.4,.006,10)
 C(-.878,.872,1.29,.075,.112,slate,1,.008,9)
 for i in range(3):B(-.912+i*.035,1.012,1.28,.013,.194,.013,oak[0],0,(0,0,.17-.17*i))
 C(1.009,.869,1.292,.152,.227,slate,1,.016,12)
 C(1.009,1.099,1.292,.166,.047,'919084',.67,.006,12)
 C(1.009,1.138,1.292,.029,.042,iron,1,.005,8)
 for d in (-1,1):B(1.009+.166*d,1.044,1.292,.066,.032,.076,iron,.008)
 finish('fortKitchen',.3)
def depot():
 """Flat-roofed store below the drone pads. Doors slide along z 1.255."""
 B(0,.05,0,3.66,.16,3.3,ash[1],.03)
 shell(-1.72,1.72,.12,2.42,-1.55,1.18,8,3,5,skip={(3,0),(4,0),(3,1),(4,1),(3,2),(4,2)})
 B(0,1.0,1.15,1.34,1.84,.08,'2a2f36',.01)
 B(0,2.52,-.18,3.62,.2,2.92,iron,.03);B(0,2.62,-.18,3.4,.05,2.7,'8c8f8c',.01);B(0,2.52,1.30,3.4,.06,.05,sea,.01)
 B(0,1.938,1.30,2.75,.09,.10,iron,.015);B(0,2.02,1.27,2.75,.11,.05,slate,.01)
 B(0,2.28,1.78,3.3,.07,1.14,sea,.02);B(0,2.235,1.78,3.1,.02,.95,lit,0)
 for s in (-1,1):
  line((s*1.55,1.75,1.2),(s*1.55,2.24,2.2),.055,steel);B(s*1.4,1.46,1.243,.15,.26,.12,dusk,.02);B(s*1.4,1.44,1.311,.10,.17,.02,lit,.005)
  B(s*1.38,1.25,1.19,.10,2.2,.10,iron,.015)
  k=len(v);pane(0,1.75,0,1.7,.42,3);spin(k,s*pi/2);shift(k,s*1.72,0,-.2)
 # Steel eave, loose camouflage and strapped stores below the drone apron.
 camo(-1.65,1.65,2.183,2.39,.165,.243)
 for d in (-1,1):
  for h in (.132,.405):fieldCase(d*1.264,h,1.494,.581,.26,.216)
  for i in range(3):B(d*1.567,.812+i*.218,1.257,.138,.07,.087,web,.008,(0,0,d*.45))
  B(d*1.638,1.268,1.186,.115,2.253,.153,iron,.017)
  B(d*1.653,2.62,1.318,.124,.171,.113,slate,.015)
  B(d*1.653,2.728,1.318,.067,.076,.076,lit,.008)
 B(0,2.58,1.366,.624,.286,.06,olive,.012)
 for j in (-1,0,1):B(.156*j,2.58,1.406,.061,.17,.03,cream,.004,(0,0,-.35))
 finish('fortStore',.28)
def turbine():
 C(0,.12,0,1.42,.24,'b9b3a6',1,.03,26)
 for j,(a,b) in enumerate(rows(.24,4.0,5)):
  r=1.24-.085*j
  C(0,(a+b)/2,0,r,b-a-.03,[cream,'e6dfcd','ece6d6'][j%3],(r-.085)/r,.012,26);C(0,b-.012,0,r-.075,.03,steel,1,0,26)
 C(0,4.06,0,.98,.14,steel,1,.02,26);C(0,4.16,0,.90,.10,lit,1,0,26);C(0,4.27,0,1.02,.12,steel,1,.02,26);C(0,4.62,0,.98,.60,sea,.12,.01,26);S(0,4.95,0,.10,.10,.10,'f1b943',10)
 C(-.066,3.254,.88,.17,1.02,steel,.8,.01,14,(pi/2,0,0))
 B(0,.98,1.16,.74,1.46,.14,sea,.03);B(0,1.74,1.18,.9,.08,.3,steel,.02)
 for a in (-.9,.9):
  k=len(v);pane(0,2.1,1.06,.34,.62,1);spin(k,a)
 finish('fortMill',.3)
def blades():
 """Four slim vanes around the mill shaft, facing +z."""
 C(0,0,.08,.19,.30,steel,1,.02,18,(pi/2,0,0));S(0,0,.25,.16,.16,.12,'c4452f',14)
 for i in range(4):
  k=len(v);B(0,.95,.06,.055,1.9,.05,steel,.01)
  for a,b,w in ((.34,1.62,.34),(1.64,2.1,.30)):
   B(.16*(w/.34),(a+b)/2,.07,w,b-a,.04,cream if a<1 else sea,.015,(0,.30,0))
  spin(k,i*pi/2,axis='Z')
 finish('fortBlades',.1)
def growing():
 # Trellises follow the outer sleepers, away from the central harvesting aisle.
 x=.797
 for z in (-.786,.786):
  C(x,.196,z,.036,1.14,oak[1],.81,.004,7)
  C(x,.653,z,.04,.064,iron,1,.004,7)
  C(x,.766,z,.047,.036,web,1,.004,7)
 for h in (.385,.666):
  line((x,h,-.789),(x,h,.789),.024,oak[2],b=.004)
 for j in range(6):
  z=-.78+j*.26
  line((x,.378,z),(x,.671,z+.26),.009,web,b=0)
  line((x,.378,z+.26),(x,.671,z),.009,web,b=0)
 # Short facing blocks with a small reveal for the soil.
 for k in range(5):
  z=-.68+k*.34
  B(.862,.091,z,.104,.184,.33,ash[k%4],.024)
 finish('fortBed',.09)
 # Low bench and tools live in the strip between plots and border, not on a footpath.
 for x in (-.475,.475):
  B(x,.307,0,.069,.62,.197,iron,.01)
  B(x,.24,0,.121,.084,.226,oak[0],.01)
 B(0,.578,0,1.109,.065,.291,oak[2],.012)
 for j in range(4):
  x=-.378+j*.151
  C(x,.647,.012,.065,.102,olive,.88,.008,8)
  C(x,.708,.012,.029,.048,slate,1,.005,8)
  B(x,.684,.077,.083,.058,.01,web,.002)
 for i in range(2):
  x=.259+i*.132
  C(x,.735,0,.026,.18,oak[i],1,.003,7)
  B(x,.622,0,.084,.083,.057,zinc,.016)
 fieldCase(0,.089,0,.641,.315,.21)
 finish('fortFieldKit',.16)
 # Rough stone edging in pond-local coordinates. Leave the spillway and dock open.
 for i in range(44):
  a=i*tau/44
  x=1.69*sin(a);z=2.50*cos(a)
  if z< -1.26 or z>1.79 and abs(x)<1.15:continue
  h=.11+.035*cos(13*a)
  B(x,.012,z,.399 if abs(x)>1.12 else .305,h+.112,.229,ash[i%4],.053,(.08*sin(4*a),atan2(2.50*sin(a),1.69*cos(a)),.046*cos(a*6)))
  if i%4==0:C(x,.144,z,.057,.425,oak[i%3],.9,.007,8);C(x,.36,z,.057,.054,iron,1,.006,8)
 finish('fortBank',.09)

def rails():
 for s in (-1,1):B(s*.9015,.47,0,.10,.98,.10,iron,.018);B(s*.9015,.975,0,.13,.045,.13,olive,.012)
 for i,y in enumerate((.24,.48,.72)):B(0,y,0,1.78,.15,.05,oak[i],.014)
 B(0,.86,0,1.78,.035,.075,iron,.008)
 finish('fortFence',.14)
def lantern():
 B(0,.10,0,.26,.20,.26,ash[1],.03);B(0,.90,0,.075,1.5,.075,iron,.012)
 B(0,1.62,0,.27,.05,.27,iron,.012);B(0,1.80,0,.20,.30,.20,lit,.02);B(0,1.98,0,.31,.06,.31,iron,.015);B(0,2.02,0,.2,.04,.2,olive,.01)
 for a in (-1,1):
  for b in (-1,1):B(a*.115,1.80,b*.115,.022,.32,.022,iron,.004)
 for h in (1.73,1.87):B(0,h,0,.244,.016,.244,iron,.003)
 finish('fortLamp',.12)
def lookout():
 """Minh's platform: deck top 3.72, gate and twelve rungs at z .815."""
 for s in (-1,1):
  x=s*.675
  for z in (-.636,.636):
   B(x,2.2,z,.12,4.44,.12,steel,.02);B(x,.14,z,.30,.28,.30,stone[1],.03);B(x,4.46,z,.16,.05,.16,sea,.012)
  line((x,.36,-.6),(x,1.9,.6),.06,plate);line((x,.36,.6),(x,1.9,-.6),.06,plate);line((x,2.0,-.6),(x,3.45,.6),.06,plate);line((x,2.0,.6),(x,3.45,-.6),.06,plate)
  B(x,1.95,0,.10,.10,1.3,steel,.015);B(x,3.55,0,.13,.16,1.5,steel,.02);B(x,4.08,0,.035,.58,1.14,'86c3c8',.01);B(x,4.42,0,.09,.05,1.3,cedar[0],.015)
  B(s*.332,2.238,.792,.07,4.46,.08,steel,.015);B(s*.502,4.42,.66,.40,.05,.10,cedar[0],.015);B(s*.502,4.08,.655,.24,.58,.035,'86c3c8',.01);B(0,3.55,s*.66,1.45,.16,.13,steel,.02)
 B(0,1.95,-.636,1.3,.10,.10,steel,.015);B(0,4.08,-.64,1.2,.58,.035,'86c3c8',.01);B(0,4.42,-.64,1.4,.05,.09,cedar[0],.015)
 for i in range(9):B((i-4)*.168,3.667,0,.155,.106,1.44,cedar[i%3],.012)
 for i in range(1,13):B(0,i*.31-.033,.815,.63,.055,.075,plate,.012)
 B(0,3.56,.74,1.2,.03,.03,lit,0);C(-.675,5.1,-.634,.03,1.3,steel,.7,0,8);S(-.675,5.78,-.634,.055,.055,.055,'e8503a',8)
 for i in range(6):B(-.76-i*.11,5.42+.025*sin(i),-.634+.04*sin(i),.115,.40,.02,'c4452f' if i!=1 else cream,.004)
 finish('fortLook',.12)
half=[i for i in range(N) if i>=38 or i<=5],[i for i in range(6,18)],[i for i in range(18,38)]
for name,ids in zip(('fortWest','fortSouth','fortEast'),half):wall(name,ids)
deck();crag();quay();dock();bunker();turret();paving();gate()
villa();barn();cabin();kitchen();depot();turbine();blades();rails();lantern();lookout();growing()
head=json.dumps(models,separators=(',',':')).encode();head+=b' '*((-len(head))%4)
out=Path(sys.argv[sys.argv.index('--')+1])/'fort-cast.bin.gz'
out.write_bytes(gzip.compress(struct.pack('<I',len(head))+head+bytes(buf),9,mtime=0));print('bytes',out.stat().st_size)
