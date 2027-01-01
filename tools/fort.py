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
half=[i for i in range(N) if i>=38 or i<=5],[i for i in range(6,18)],[i for i in range(18,38)]
for name,ids in zip(('fortWest','fortSouth','fortEast'),half):wall(name,ids)
deck();quay();turret();paving();gate()
head=json.dumps(models,separators=(',',':')).encode();head+=b' '*((-len(head))%4)
out=Path(sys.argv[sys.argv.index('--')+1])/'fort-cast.bin.gz'
out.write_bytes(gzip.compress(struct.pack('<I',len(head))+head+bytes(buf),9,mtime=0));print('bytes',out.stat().st_size)
