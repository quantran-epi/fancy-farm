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
const d='{ROOT}/dist/',D=await import(d+'defense.js'),Y=await import(d+'yard-plan.js'),H=await import(d+'highlands.js')
console.log(JSON.stringify({{links:D.links,rim:D.perimeter,road:D.segments(D.track),track:D.track,paving:Y.paving,floor:H.floor,penGate:Y.penGate}}))"""],text=True,
 env={**os.environ,'PATH':os.environ.get('PATH','')+':/opt/homebrew/bin:/usr/local/bin'}))
FLOOR=plan['floor'];BED=FLOOR-1.9
stone=['e6dfcd','ddd5c2','ece6d6','e2dac6'];base=['b9b3a6','aea899','c2bcae'];steel='40505c';dusk='2f3b45';plate='5f7280';lit='ffe6a8';water='6d7f78'
def place(k,x,z,a,y=0):spin(k,a);shift(k,x,y,z)
def rows(a,b,n):return [(a+(b-a)*i/n,a+(b-a)*(i+1)/n) for i in range(n)]
def ward(l,i):
 """One straight length of curtain wall. Local +x runs along it, +z faces the moat."""
 k=len(v);L=l['length']
 # Courses of cast panels over a dark wet base. Short tiles carry the shading.
 for r,(lo,hi) in enumerate(rows(FLOOR+1.05,-.42,4)):
  for (p,q) in rows(-L/2,L/2,2):
   B((p+q)/2,(lo+hi)/2,-.60+R(-.012,.012),q-p-.02,hi-lo-.025,.56,pick(stone),.035)
 B(0,(BED+FLOOR+1.0)/2,-.59,L+.12,FLOOR+1.0-BED,.62,pick(base),.05)
 B(0,FLOOR+1.04,-.58,L+.16,.11,.62,steel,.02)
 B(0,-.235,-.63,L+.1,.30,.64,steel,.03)
 B(0,-.235,-.305,L*.72,.085,.05,'2c9f9b',.015)
 # Steel buttress halfway between two climbing lanes, with a wall light.
 B(0,-1.9,-.275,.30,3.1,.17,plate,.03);B(0,-3.55,-.30,.40,.26,.16,steel,.03)
 if i%3==0:B(0,-.62,-.18,.30,.22,.13,dusk,.02);B(0,-.63,-.11,.20,.12,.03,lit,.01)
 crest(L);place(k,l['x'],l['z'],l['a'])
def crest(L):
 """Parapet with one firing notch and a comb of steel against climbers."""
 w=L*.30
 B(0,.30,-.60,L+.06,.64,.42,pick(stone),.03)
 for s in (-1,1):
  B(s*(L/2-w/2),.78,-.60,w+.03,.36,.42,pick(stone),.03);B(s*(L/2-w/2),.975,-.60,w+.07,.055,.50,steel,.015)
 B(0,.635,-.60,L-2*w-.02,.05,.50,steel,.015)
 n=max(3,round(L/.30))
 for j in range(n):
  x=-L/2+(j+.5)*L/n;y=.64 if abs(x)<L/2-w else .98
  line((x,y-.08,-.44),(x,y+.13,-.20),.030,plate,b=0)
def column(p,rear):
 # Set back a little: the climbing rope hangs .25 m inside the rim.
 k=len(v);lo=-.1 if rear else BED
 C(0,(lo+.96)/2,-.66,.335,.96-lo,stone[2],1,0,12);C(0,1.01,-.66,.37,.09,steel,1,.02,12);C(0,1.09,-.66,.20,.10,plate,.7,0,10)
 if not rear:
  for y in (FLOOR+1.04,-.235):C(0,y,-.66,.375,.20,steel,1,.02,12)
 place(k,p['x'],p['z'],p['a'])
rear=lambda i:27<=i<=40
def wall(name,ids):
 for i in ids:
  l=plan['links'][i]
  if rear(i):
   k=len(v);crest(l['length']);place(k,l['x'],l['z'],l['a'])
  else:ward(l,i)
  column(plan['rim'][i],28<=i<=40)
 finish(name,0)
N=len(plan['links'])
def deck():
 for i,l in enumerate(plan['road']):
  k=len(v);L=l['length']
  for (p,q) in rows(-L/2,L/2,max(1,round(L/.95))):
   B((p+q)/2,-.055,.0,q-p-.02,.20,1.24,pick(['c2bdb0','cbc6b9','b9b4a7']),.02)
  for s in (-1,1):B(0,-.05,s*.70,L+.02,.22,.16,steel,.02)
  B(0,.052,-.70,L*.34,.016,.05,lit,0)
  place(k,l['x'],l['z'],l['a'])
 for p in plan['track']:
  C(p['x'],-.058,p['z'],.72,.20,'bfbaae',1,.02,16)
 finish('fortDeck',.6)
def quay():
 """Granite ledge at the foot of the wall, dropping sheer into the moat."""
 for i,l in enumerate(plan['links']):
  if rear(i):continue
  k=len(v);L=l['length']
  for (p,q) in rows(-L/2-.06,L/2+.06,2):
   B((p+q)/2,FLOOR-.07-.008*(i%2),.36,q-p-.02,.18,1.22,pick(base),.03);B((p+q)/2,FLOOR-.95,.44,q-p-.02,1.62,1.02,pick([water,'55635c','637068']),.04)
  B(0,FLOOR+.045,.90,L+.12,.07,.13,steel,.015);place(k,l['x'],l['z'],l['a'])
  p=plan['rim'][i];k=len(v);C(0,FLOOR-.9,.15,.80,1.82,water,1,.03,14);C(0,FLOOR-.06,.15,.82,.10,base[0],1,.02,14);place(k,p['x'],p['z'],p['a'])
 finish('fortQuay',0)
def turret():
 """Local +z faces the river. The patrol passes between the legs along x."""
 for sx in (-1,1):
  for sz in (-1,1):
   B(sx*1.02,1.0,sz*.98,.22,2.02,.22,steel,.03);B(sx*1.02,.16,sz*.98,.40,.34,.40,stone[1],.05)
   line((sx*1.02,1.25,sz*.98),(sx*.52,1.92,sz*.98),.10,plate)
   B(sx*1.02,3.0,sz*.98,.12,1.80,.12,steel,.02)
  line((sx*1.02,.45,-.9),(sx*1.02,1.85,.9),.07,plate)
 B(0,2.015,0,2.46,.20,2.38,steel,.04);B(0,2.10,0,2.34,.035,2.26,'8c8f8c',.01)
 B(0,1.985,1.215,2.50,.13,.05,'2c9f9b',.015);B(0,1.86,0,1.7,.10,1.6,dusk,.02)
 # Armoured breastwork: cast panels below, glass above, open at the ladder.
 for s in (-1,1):
  for (p,q) in rows(-1.0,1.0,2):B(s*1.14,2.48,(p+q)/2,.13,.70,q-p-.02,pick(stone),.03)
  B(s*1.14,2.86,0,.17,.06,2.14,steel,.015);B(s*1.14,3.06,0,.035,.34,1.84,'86c3c8',.01)
 for (p,q) in rows(-1.14,1.14,3):B((p+q)/2,2.40,1.13,q-p-.02,.54,.13,pick(stone),.03)
 B(0,2.70,1.13,2.40,.06,.17,steel,.015)
 for s in (-1,1):B(s*.80,2.48,-1.12,.58,.70,.11,pick(stone),.03);B(s*.80,2.86,-1.12,.62,.06,.15,steel,.015)
 for s in (-1,1):line((s*.27,.0,-1.42),(s*.27,2.75,-1.22),.065,plate)
 for j in range(8):B(0,.25+.25*j,-1.405+.018*j,.50,.05,.07,plate,.01)
 B(.82,2.27,-.74,.36,.30,.42,'5a6b43',.03);B(.82,2.44,-.74,.38,.05,.44,'76875a',.01)
 finish('fortFrame',.6)
 # The roof hangs at 3.889 over the same posts and can be cut away alone.
 B(0,.075,.06,2.92,.15,2.86,steel,.04);B(0,.175,.06,2.74,.07,2.68,'2b7f86',.02)
 for j in range(-3,4):B(j*.39,.225,.06,.045,.045,2.64,'3a979c',.01)
 B(0,.04,1.50,2.90,.10,.05,'2c9f9b',.015);B(0,-.012,.95,1.6,.03,.07,lit,0);B(0,-.012,-.75,1.6,.03,.07,lit,0)
 B(-.72,.34,-.55,.62,.24,.72,plate,.04);C(-.72,.47,-.55,.22,.04,dusk,1,.01,14)
 C(.95,1.05,-.95,.035,1.70,steel,.6,0,8);B(.95,1.35,-.95,.62,.035,.035,plate,0);B(.95,1.60,-.95,.40,.035,.035,plate,0);S(.95,1.93,-.95,.055,.055,.055,'e8503a',8)
 finish('fortRoof',.5)
def paving():
 cell=.48;inside=lambda x,z:any(l<x<r and b<z<f for l,b,r,f in plan['paving'])
 nx=range(-26,28);nz=range(-11,15);on={(i,j) for i in nx for j in nz if inside((i+.5)*cell,(j+.5)*cell)}
 tones=['d8c9a8','cfc0a0','dfd1b2','c9bb9d','d5c6a6']
 for i,j in sorted(on):
  if (i,j) in used:continue
  w=2 if (i+1,j) in on and (i+1,j) not in used and (i+2*j)%3 else 1
  for q in range(w):used.add((i+q,j))
  B((i+w/2)*cell,-.012,(j+.5)*cell,w*cell-.022,.062+R(-.004,.004),cell-.022,pick(tones),.012)
 for i,j in sorted(on):
  for di,dj in ((1,0),(-1,0),(0,1),(0,-1)):
   if (i+di,j+dj) in on:continue
   x=(i+.5+di*.54)*cell;z=(j+.5+dj*.54)*cell;glow=(i*3+j*5)%7==0
   B(x,.012,z,.065 if di else cell+.05,.085,.065 if dj else cell+.05,'6f7a80',.012)
   if glow:B(x,.057,z,.035 if di else .17,.014,.035 if dj else .17,lit,0)
 finish('fortPave',.16)
used=set()
def gate():
 """Posts and a sliding steel gate for the herd pen."""
 for s in (-1,1):B(0,.62,s*.96,.17,1.24,.17,steel,.03);B(0,1.26,s*.96,.21,.06,.21,'2c9f9b',.02)
 finish('fortPosts',.4)
 for y in (.22,.52,.82,1.06):B(0,y,0,.055,.055,1.78,plate,.012)
 for s in (-1,0,1):B(0,.64,s*.86,.075,.96,.065,steel,.015)
 finish('fortGate',.3)
cedar=['c8854a','b9763f','d4935a'];cream='f0ead9';sea='2b7f86';glass='9fd0d4';red=['c4452f','b93d29','cf5138']
def shell(x0,x1,y0,y1,z0,z1,nx,ny,nz,tones=stone,skip=()):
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
 B(x-w*.22,y+h*.1,z+.063,w*.07,h*.62,.006,'d9f0f0',0,(0,0,-.35))
 if sill:B(x,y-h/2-.075,z+.07,w+.22,.05,.17,steel,.015)
def roof(x0,x1,z0,z1,y0,y1,c,n,th=.10):
 """Standing-seam pitch from height y0 at z0 to y1 at z1."""
 L=sqrt((z1-z0)**2+(y1-y0)**2);a=-atan2(y1-y0,z1-z0);k=len(v)
 B(0,0,0,x1-x0,th,L,steel,.02);B(0,th*.55,0,x1-x0-.05,.035,L-.05,c if type(c)==str else c[0],.01)
 for i in range(n+1):B(-(x1-x0)/2+.04+(x1-x0-.08)*i/n,th*.55+.035,0,.038,.05,L-.05,c if type(c)==str else c[1],.008)
 spin(k,a,axis='X');shift(k,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
def villa():
 """Minh's house under the roof terrace. Origin below the deck's centre."""
 B(0,.08,0,4.86,.24,4.2,'b9b3a6',.03)
 shell(-2.3,2.3,.2,2.38,-2.05,1.98,8,3,6,skip={(4,0),(4,1),(4,2),(5,0),(5,1),(5,2)})
 B(0,2.44,0,4.78,.13,4.22,steel,.02);B(.4,2.44,2.09,3.6,.05,.05,lit,.01)
 shell(-2.36,2.36,2.5,4.62,-2.07,2.0,4,2,5,[cream,'e8e1cf','f4efe1'])
 slats(-2.36,-.32,2.52,4.60,2.0);pane(1.02,3.45,2.03,2.3,1.15,3);pane(-1.9,1.35,2.0,.5,.9);pane(1.72,1.42,2.0,.86,.92,2)
 # Recess behind the swinging door, warm light inside.
 B(.375,1.12,1.96,1.38,2.02,.10,steel,.02);B(.375,1.11,1.99,1.22,1.88,.06,'3a2a25',.01);B(.375,1.95,2.01,1.1,.05,.05,lit,.01)
 B(.43,2.28,2.42,1.78,.09,.86,steel,.02);B(.43,2.225,2.42,1.5,.02,.6,lit,0)
 B(.375,.10,2.42,1.75,.17,.80,'cfc8b8',.025);B(.375,.045,2.95,1.95,.09,.36,'bdb6a6',.02)
 for s in (-1,1):
  for z in (-1.1,.5):
   k=len(v);pane(0,3.45,0,1.05,1.0,2);spin(k,s*pi/2);shift(k,s*2.36,0,z)
  k=len(v);pane(0,1.35,0,1.3,.8,2);spin(k,s*pi/2);shift(k,s*2.3,0,-.4)
 finish('fortHouse',.3)
def barn():
 B(0,.07,-.05,3.95,.2,3.95,'b9b3a6',.03)
 shell(-1.82,1.82,.15,1.25,-1.92,1.80,6,1,6)
 B(0,1.9,-.06,3.56,1.34,3.62,'5b3423',.01);B(0,1.28,-.06,3.72,.07,3.78,steel,.015)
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
  k=len(v);roof(-2.08,2.02,0,2.24,4.36,2.25,red,11)
  spin(k,s*pi/2);shift(k,0,0,-.03)
 B(0,4.40,-.03,.26,.07,4.1,steel,.02)
 # Sliding steel doors with a glazed upper half, on an exposed rail.
 B(0,2.16,1.93,3.1,.09,.09,steel,.015)
 for s in (-1,1):
  B(s*.53,1.08,1.88,1.02,1.98,.09,sea,.025);line((s*.10,.2,1.94),(s*.96,1.2,1.94),.07,steel,.03);line((s*.96,.2,1.94),(s*.10,1.2,1.94),.07,steel,.03)
  B(s*.53,1.28,1.94,.94,.06,.035,steel,.01);B(s*.53,1.66,1.93,.80,.58,.03,glass,.01);B(s*.53,1.66,1.95,.04,.58,.03,steel,0)
  B(s*.09,1.0,1.95,.045,.46,.05,'f1b943',.01);C(s*.53,2.15,1.98,.07,.05,'f1b943',1,0,12,(pi/2,0,0))
  B(s*1.367,1.367,1.88,.16,.26,.14,dusk,.02);B(s*1.367,1.35,1.95,.10,.16,.03,lit,.01)
 C(0,2.725,1.86,.47,.09,steel,1,.015,28,(pi/2,0,0));C(0,2.725,1.895,.41,.05,'fff9e0',1,.005,28,(pi/2,0,0))
 for i in range(12):
  a=i*tau/12;B(.34*sin(a),2.725+.34*cos(a),1.924,.03,.085 if i%3==0 else .05,.012,steel if i%3 else 'c4452f',0,(0,0,-a))
 C(0,4.55,-.33,.34,.40,cream,1,.02,16);C(0,4.78,-.33,.44,.09,steel,1,.02,16);C(0,4.95,-.33,.42,.28,sea,.15,.01,16);C(0,5.2,-.33,.03,.26,steel,1,0,8)
 for i in range(10):
  a=i*tau/10;B(.345*sin(a),4.55,-.33+.345*cos(a),.09,.24,.02,dusk,.005,(0,a,0))
 finish('fortBarn',.28)
def cabin():
 """Nhà chung. The crew door hinges at x -.43, z 1.02."""
 B(0,.09,.08,3.64,.2,2.86,'b9b3a6',.03)
 shell(-1.72,1.72,.18,2.24,-1.28,.98,7,3,4,skip={(3,0),(3,1),(3,2)})
 B(0,2.28,-.13,3.52,.08,2.36,steel,.015)
 for p,q in rows(-1.68,1.68,4):pane((p+q)/2,2.56,.90,q-p-.14,.36,1,False)
 for s in (-1,1):
  prism([(-1.26,2.3),(.94,2.3),(.94,2.78),(-1.26,2.42)],0,.01,steel);k=len(v)-4*6;
 roof(-2.02,2.02,-1.55,1.55,2.44,3.06,sea,12)
 slats(-1.72,-.62,.22,2.2,1.0);slats(.62,1.72,.22,2.2,1.0)
 for s in (-1,1):
  pane(s*1.17,1.36,1.06,.72,.86,2);B(s*.50,1.0,1.03,.09,1.80,.12,steel,.015);B(s*.45,1.892,1.09,.12,.20,.10,dusk,.015);B(s*.45,1.875,1.145,.08,.13,.02,lit,.005)
  B(s*1.9,1.55,1.40,.085,2.86,.085,steel,.015);B(s*1.9,.14,1.40,.2,.16,.2,stone[1],.02)
  k=len(v);pane(0,1.4,0,1.2,.8,2);spin(k,s*pi/2);shift(k,s*1.72,0,-.2)
 B(0,1.0,.97,.90,1.74,.05,'3a2a25',.01);B(0,1.86,1.03,1.06,.09,.12,steel,.015)
 B(0,.10,1.38,1.5,.19,.62,'cfc8b8',.025);B(0,.05,1.78,1.7,.1,.24,'bdb6a6',.02)
 C(0,2.13,1.07,.13,.05,sea,1,.01,20,(pi/2,0,0));C(0,2.13,1.10,.07,.03,'f1b943',1,0,5,(pi/2,0,0))
 finish('fortLodge',.3)
def depot():
 """Flat-roofed store below the drone pads. Doors slide along z 1.255."""
 B(0,.05,0,3.66,.16,3.3,'b9b3a6',.03)
 shell(-1.72,1.72,.12,2.42,-1.55,1.18,8,3,5,skip={(3,0),(4,0),(3,1),(4,1),(3,2),(4,2)})
 B(0,1.0,1.15,1.34,1.84,.08,'2a2f36',.01)
 B(0,2.52,-.18,3.62,.2,2.92,steel,.03);B(0,2.62,-.18,3.4,.05,2.7,'8c8f8c',.01);B(0,2.52,1.30,3.4,.06,.05,sea,.01)
 B(0,1.92,1.30,2.75,.09,.10,steel,.015);B(0,2.02,1.27,2.75,.11,.05,plate,.01)
 B(0,2.28,1.78,3.3,.07,1.14,sea,.02);B(0,2.235,1.78,3.1,.02,.95,lit,0)
 for s in (-1,1):
  line((s*1.55,1.75,1.2),(s*1.55,2.24,2.2),.055,steel);B(s*.95,1.46,1.22,.15,.26,.12,dusk,.02);B(s*.95,1.44,1.285,.10,.17,.02,lit,.005)
  B(s*1.38,1.25,1.19,.10,2.2,.10,steel,.015)
  k=len(v);pane(0,1.75,0,1.7,.42,3);spin(k,s*pi/2);shift(k,s*1.72,0,-.2)
 C(0,2.60,1.36,.27,.06,'f1b943',1,.01,24,(pi/2,0,0));C(0,2.60,1.395,.22,.03,steel,1,0,24,(pi/2,0,0))
 for s in (-1,1):
  for j in range(3):S(s*.055,2.53+j*.065,1.42,.028,.045,.014,'ffd57c',8,(0,0,-s*.5))
 B(0,2.58,1.42,.018,.26,.012,'ffd57c',0)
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
def rails():
 for s in (-1,1):B(s*.9015,.47,0,.10,.98,.10,steel,.018);B(s*.9015,.975,0,.13,.045,.13,sea,.012)
 for i,y in enumerate((.24,.48,.72)):B(0,y,0,1.78,.15,.05,cedar[i],.014)
 B(0,.86,0,1.78,.035,.075,steel,.008)
 finish('fortFence',.14)
def lantern():
 B(0,.10,0,.26,.20,.26,stone[1],.03);B(0,.90,0,.075,1.5,.075,steel,.012)
 B(0,1.62,0,.27,.05,.27,steel,.012);B(0,1.80,0,.20,.30,.20,'fff1c9',.02);B(0,1.98,0,.31,.06,.31,steel,.015);B(0,2.02,0,.2,.04,.2,sea,.01)
 for a in (-1,1):
  for b in (-1,1):B(a*.115,1.80,b*.115,.022,.32,.022,steel,.004)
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
deck();quay();turret();paving();gate()
villa();barn();cabin();depot();turbine();blades();rails();lantern();lookout()
head=json.dumps(models,separators=(',',':')).encode();head+=b' '*((-len(head))%4)
out=Path(sys.argv[sys.argv.index('--')+1])/'fort-cast.bin.gz'
out.write_bytes(gzip.compress(struct.pack('<I',len(head))+head+bytes(buf),9,mtime=0));print('bytes',out.stat().st_size)
