"""Mai, Tam and Kien in clay, on the joints of home.py. WebGL only.

blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/clay.py -- dist final

`look` instead of `final` writes look.png for a quick check.
"""
import sys
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE.parent),str(HERE.parent/'minh')]
import sculpt
from sculpt import *

# --- Cloth and hats shared by the three ---
def joint(z,a,b,k):return step(a,b,z) if k else 1
def panel(name,lo,hi,m,inside,lift=.02,thick=.018,puff=0,h=.0095,seed=3,rows=COAT,edge=.02):
 """A cloth or leather sheet that hugs the coat. `inside(u,z)` is negative in the sheet."""
 def f(P):
  x,y,z=P;e=inside(x,z);b=puff*(1-np.exp(np.minimum(e,0)/.05)) if puff else 0
  return si(np.abs(shell(P,0,rows)-lift)-thick-b-.004*noise(x*8,y*8,z*8,seed),e,edge)+(y>.16)*1.
 return clay(name,lo,hi,h,f,m)
def rect(cx,cz,w,h):return lambda x,z:np.maximum(np.abs(x-cx)-w,np.abs(z-cz)-h)
def hang(t,pts,r,m,n=10,lift=.012,sub=4):
 """Lay a cord or strap over the front of a sculpted surface."""
 return tube([(x,front(t,x,z,lift),z) for x,z in pts],r,m,n,sub)
def neck(m):clay('Neck',(-.23,-.25,2.5),(.23,.23,3.12),.014,lambda P:cone(P,(0,0,2.6),(0,-.015,3.0),.20,.185),m)
def hips(m,rows=COAT):clay('Seat',(-.55,-.38,1.28),(.55,.38,1.9),.014,lambda P:ell(P,(0,.005,1.581),(.49,.322,.275)),m)
def coat(m,lapped=1,rows=COAT):
 o=clay('Coat',(-.62,-.45,1.44),(.62,.45,2.74),.0105,lambda P:jacket(P,lapped,rows),m);return caster(o)
def collar(m,s,drop=2.33):
 def f(P):
  x,y,z=P;u=s*x
  return si(np.abs(shell(P)-.030)-.020-.005*noise(x*7,y*7,z*7,4),np.maximum.reduce([.085-u,u-(.07+.75*(z-drop-.03)),z-2.66,u-.30]),.02)+(y>.12)*1.
 clay('Collar',(min(s*.05,s*.34),-.46,drop),(max(s*.05,s*.34),.1,2.7),.0095,f,m)
def mop(m,low=3.035,side=.10,h=.0075,top=.480,wide=1,comb=.011):
 """Hair pressed on as one mass, then combed with a tool."""
 def f(P):
  x,y,z=P;a=np.arctan2(x,y-.06);ax=np.abs(x)
  d=ell(P,(0,.085,3.405),(.462*wide,.415,top))
  d=su(d,cone((ax,y,z),(.415*wide,-.120,3.50),(.408*wide,-.155,3.245),.060,.022),.05)
  d=su(d,ell(P,(0,.27,3.09),(.27,.17,.13)),.08)
  n=noise(x*3,y*3,z*2.2,23);d+=comb*np.abs(np.sin(21*a+2.6*n+3*(z-3.3)))-.006+.003*np.sin(63*a+5*n)
  return si(d,low+.05*np.cos(5*a)+side*step(.1,-.1,y)-z,.03)
 return clay('Hair',(-.56,-.44,2.5),(.56,.56,3.98),h,f,m)
def locks(m,LOCKS,lo=(-.56,-.56,2.9),hi=(.56,-.06,3.96),h=.0066):
 def f(P):
  d=None
  for i,(q,r) in enumerate(LOCKS):
   q=[Vector(v) for v in q];c=chain(P,q,r,.02);ax=(q[-1]-q[0]).normalized();n=ax.cross(Vector((0,-1,0))).normalized()
   t=sum(p*k for p,k in zip(P,n));c=c+.007*np.abs(np.sin(95*t+2*noise(*[p*5 for p in P],i)));d=c if d is None else su(d,c,.008)
  return d
 return clay('Locks',lo,hi,h,f,m)
def dye(name,h,key,**kw):return mat(name+' '+key,h,**kw)
def pelt(tone,key):
 m=mat('Honey clay '+key,tone,.5,0,60,sss=.35);return m
def eyewear(ft,m,w=.112):
 for s in [-1,1]:
  tube([(s*(EX+.008)+w*cos(a),-.462+.10*abs(s*(EX+.008)+w*cos(a))**1.4+.012*sin(a),3.230+w*.95*sin(a)) for a in [2*pi*k/24 for k in range(24)]],.0125,m,8,2,True)
  tube([(s*(EX+.008+w),-.425,3.250),(s*.375,-.300,3.262),(s*.455,-.07,3.268),(s*.462,.04,3.235)],.0105,m,8,4)
 tube([(-.060,-.462,3.246),(0,-.484,3.266),(.060,-.462,3.246)],.0115,m,8,4)

# --- Tam, the steward: straw hat, round glasses, full moustache, leather apron ---
def tam():
 K='Tam';skin_=pelt('CB8F60',K);hair_=dye('Espresso','3A2A24',K,rough=.55,cloth=70)
 green=dye('Forest','2F5A45',K,rough=.9,cloth=130);moss_=dye('Sage','5A7F58',K,rough=.9,cloth=130)
 straw=dye('Straw','C79A4B',K,rough=.72,cloth=80);ribbon=dye('Ribbon','24503F',K,rough=.85,cloth=110)
 apron=dye('Apron','7A4523',K,rough=.58,cloth=60,wear=.5);pouch=dye('Pouch','5A2E1B',K,rough=.56,cloth=60,wear=.55)
 wire=dye('Wire','4A2F22',K,rough=.35);paper=dye('Paper','DCCBA0',K,rough=.9,cloth=90);leafy=dye('Leaf','6E9A3A',K,rough=.6);bloom=dye('Petal','D9502E',K,rough=.7)
 ochre=dye('Mustard','B8802B',K,rough=.9,cloth=120)
 look=dict(tone='CB8F60',blush='BC5533',flush=.72,beard=.25,wide=1.02,jaw=1.03,cheek=1.05,snout=1.16,open=.96,brow=1.25,arch=-.05,lift=.012,smile=1.1)
 def mug(name,sleep=False):
  h,ft=face(name,skin_,hair_,' '+K,sleep=sleep,**look)
  def tache(P):
   x,y,z=P;M=(np.sqrt(x*x+2e-5),y,z)
   d=chain(M,[(.004,-.452,3.098),(.062,-.452,3.084),(.128,-.418,3.068),(.178,-.372,3.090)],[.028,.036,.026,.007],.02)
   return d+.005*np.abs(np.sin(70*(M[0]*.55+z*1.1)))
  clay('Moustache',(-.24,-.54,2.98),(.24,-.30,3.18),.0055,tache,hair_)
  return ft
 sculpt.group='Rest '+K;mug(K+'Asleep',True);mop(hair_,3.05)
 locks(hair_,[([(.10,-.33,3.70),(-.06,-.40,3.64),(-.22,-.40,3.52),(-.35,-.32,3.46)],[.085,.085,.060,.012]),([(.06,-.34,3.71),(.20,-.37,3.62),(.34,-.31,3.50),(.42,-.22,3.42)],[.08,.08,.055,.012])])
 sculpt.group='Head '+K;ft=mug(K);mop(hair_,3.06)
 locks(hair_,[([(.14,-.37,3.62),(-.02,-.42,3.58),(-.17,-.43,3.50),(-.30,-.38,3.45)],[.060,.066,.050,.010]),([(.12,-.38,3.62),(.25,-.37,3.55),(.36,-.30,3.47)],[.06,.056,.010])])
 eyewear(ft,wire)
 start=len(pieces[sculpt.group])
 def hat(P):
  x,y,z=P;q=np.hypot(x,y*1.05);a=np.arctan2(x,-y)
  crown=ell((x,y,z),(0,.02,3.70),(.475,.450,.375));crown=si(crown,3.56-z,.03)
  crown=su(crown,np.hypot(np.maximum(q-.36,0),z-3.93)-.05,.10);crown=ss(crown,ell(P,(0,-.02,4.14),(.20,.30,.10)),.08)
  # Plaited straw: coils around the hat, crossed by a short diagonal twist.
  coil=np.abs(np.sin(pi*(z-3.5)/.042));crown-=.013*coil*(.55+.45*np.sin(70*a+pi*np.floor((z-3.5)/.042)))
  lift=3.600+.035*np.sin(2*a+.7)+.016*np.sin(5*a+1)-.10*np.maximum(q-.5,0)+.20*np.maximum(q-.66,0)**1.5
  brim=np.sqrt(np.maximum(q-.765-.012*np.sin(7*a),0)**2+(z-lift)**2)-.017
  coil=np.abs(np.sin(pi*q/.040));brim-=.013*coil*(.55+.45*np.sin(70*a+pi*np.floor(q/.040)))
  brim=ss(brim,q-.40,.01)
  return su(brim*.9,crown,.03)
 clay('Straw hat',(-.84,-.84,3.42),(.84,.84,4.14),.0095 if final else .0105,hat,straw)
 def band_(P):
  x,y,z=P;a=np.arctan2(x,-y);w=.478+.010*noise(np.sin(a)*3,np.cos(a)*3,z*6,4)
  r=np.hypot(x,(y-.02)*1.055)
  return np.sqrt(np.maximum(np.abs(r-w)-.008,0)**2+np.maximum(np.abs(z-3.690-.01*np.sin(3*a))-.050,0)**2)-.014
 clay('Hat band',(-.54,-.52,3.58),(.54,.54,3.80),.009,band_,ribbon)
 for i,(x,z,t,c) in enumerate([(.235,3.79,-.55,leafy),(.330,3.80,.10,leafy),(.400,3.755,.75,leafy)]):
  egg((x,-.440+.45*(x-.2)**1.3,z),(.030,.016,.085),c,(-.25,t,.25),16)
 for k in range(5):
  a=k*2*pi/5;egg((.315+.036*sin(a),-.452,3.700+.036*cos(a)),(.027,.016,.027),bloom,n=14)
 egg((.315,-.468,3.700),(.018,.012,.018),gold,n=12)
 transform(start,(0,0,3.55),(-.150,.055,0),(0,.010,.015))
 sculpt.group='Lids '+K;lids(skin_,ft,**look)
 sculpt.group='Coat '+K;hips(jean);neck(skin_);t=coat(green)
 for s in (-1,1):collar(moss_,s)
 clay('Kerchief',(-.52,-.5,2.52),(.52,.46,2.95),.0105,wrap(2.735,.335,.285,.098,.035,6,2),ochre)
 for k,(x1,z1) in enumerate([(-.125,2.455),(.105,2.430)]):
  def tail(P):
   x,y,z=P;k_=np.clip((z-z1)/(2.66-z1),0,1);u=x-x1*(1-k_)-.0*k_;h=.066*(1-k_)+.022
   v=y+.432-.030*k_+.012*np.sin(u*50+k)
   return (np.sqrt(np.maximum(np.abs(u)-h,0)**2+np.maximum(np.abs(v)-.008,0)**2+np.maximum(z1+.45*np.abs(u+.03*(1-2*k))-z,0)**2+np.maximum(z-2.67,0)**2)-.019)*.8
  clay('Kerchief tail',(-.26,-.54,2.36),(.26,-.30,2.72),.0085,tail,ochre)
 clay('Kerchief knot',(-.12,-.54,2.56),(.12,-.32,2.78),.0085,lambda P:ell(P,(0,-.428,2.672),(.066,.050,.056))-.010*noise(*[p*13 for p in P],5),ochre)
 bib=lambda x,z:np.maximum(np.abs(x)-np.interp(z,[1.50,1.98,2.10,2.34],[.43,.41,.275,.235]).astype('f4'),np.abs(z-1.915)-.420)
 o=panel('Bib',(-.56,-.50,1.44),(.56,.20,2.40),apron,bib,.034,.019,seed=8);b=caster(o)
 # Stitched hem, a cord waist and two straps over the shoulders
 for s in (-1,1):
  stitches((s*.215,front(b,s*.215,2.30,.001),2.30),(s*.258,front(b,s*.258,2.10,.001),2.10),9)
  hang(b,[(s*.20,2.285),(s*.27,2.36)],.012,pouch);tube([(s*.205,front(b,s*.205,2.28,.006),2.28),(s*.285,-.335,2.43),(s*.330,-.235,2.60),(s*.325,.02,2.690),(s*.29,.24,2.55),(s*.20,.37,2.20),(s*.12,.395,1.99)],.034,pouch,12,6)
  stud((s*.205,front(b,s*.205,2.285,.030),2.285),.034)
 stitches((-.20,front(b,0,2.305,.002),2.305),(.20,front(b,0,2.305,.002),2.305),12)
 tube([(.530*sin(a),.014-.402*cos(a),2.03+.006*sin(5*a)) for a in [2*pi*k/40 for k in range(40)]],.016,pouch,8,2,True)
 o=panel('Pocket',(-.34,-.58,1.58),(.34,-.1,1.90),pouch,rect(0,1.735,.275,.125),.072,.020,.018,.0085,11);p=caster(o)
 stitches((-.25,front(p,-.2,1.835,.001),1.835),(.25,front(p,.2,1.835,.001),1.835),17)
 tube([(0,front(p,0,z,-.002),z) for z in (1.84,1.74,1.64)],.006,string,6,3)
 # Seed packets, a trowel handle and a seedling peek out of the pocket
 for x,c,r in [(-.185,leafy,-.10),(-.085,bloom,.06)]:
  y=front(t,x,1.86)-.075;box((x,y,1.885),(.088,.014,.17),paper,.006,(0,r,0));egg((x+.004,y-.010,1.925),(.022,.006,.026),c,n=14)
 y=front(t,.07,1.9)-.075;tube([(.060,y,1.82),(.066,y,1.94),(.070,y-.004,2.035)],[.016,.021,.025],plank_,10,4);egg((.070,y-.004,2.045),(.027,.027,.018),plank_,n=14)
 y=front(t,.185,1.9)-.078;tube([(.185,y,1.82),(.190,y,1.92),(.184,y-.01,1.99)],.008,leafy,8,4)
 for q,l in [(-.9,.062),(.75,.070),(0,.045)]:egg((.184+.045*sin(q),y-.014,1.995+.030*cos(q)),(.022,.010,l*.75),leafy,(0,q,0),14)
 return dict(key=K,cloth=green.name,cuff=moss_.name,skin=skin_.name)

# --- Mai, the cook: toque, bob, red scarf, double-breasted whites and apron ---
def mai():
 K='Mai';skin_=pelt('DDA27C',K);hair_=dye('Espresso','3A1F1F',K,rough=.45,cloth=70)
 white=dye('Chef white','D9CDB6',K,rough=.9,cloth=130);toque_=dye('Toque','E4DAC6',K,rough=.9,cloth=130);rim_=dye('Toque trim','B9853F',K,rough=.8,cloth=90)
 crimson=dye('Crimson','A3241F',K,rough=.88,cloth=120);wine=dye('Wine','741A1E',K,rough=.9,cloth=120);apron=dye('Apron','A8322A',K,rough=.9,cloth=130);pale=dye('Cream','E8D9BA',K,rough=.85,cloth=90)
 for m in (white,toque_):next(n for n in m.node_tree.nodes if n.type=='VALTORGB').color_ramp.elements[0].color=[x*.84 for x in m.diffuse_color[:3]]+[1]
 spoon=dye('Beech','A9743F',K,rough=.6,cloth=40)
 rows=[(z,x,y,w*k,d*k) for (z,x,y,w,d),k in zip(COAT,[1.04,1.04,.95,.92,.94,.95,.94,.95,1])]
 look=dict(tone='DDA27C',blush='CB4F38',flush=1.0,lips='B23A35',beard=0,wide=.985,jaw=.95,cheek=1.02,chin=.85,snout=.80,open=1.10,brow=.72,arch=.02,lift=.020,lash=1.35,smile=1.45)
 def mug(name,sleep=False):
  h,ft=face(name,skin_,hair_,' '+K,sleep=sleep,**look)
  for s in (-1,1):
   if not sleep:
    for k,(u,w) in enumerate([(.070,.030),(.080,.014)]):
     y=front(ft,s*(EX+u),EZ+w)-.002;tube([(s*(EX+u-.014),y-.003,EZ+w),(s*(EX+u+.010),y-.005,EZ+w+.010),(s*(EX+u+.028),y+.002,EZ+w+.026)],[.0055,.0045,.0015],ink,7,3)
   stud((s*.472,-.055,3.092),.024)
  return ft
 def bob(top):
  mop(hair_,2.99,.02,top=top,wide=1.05,comb=.009)
  for s in (-1,1):
   clay('Side lock',(min(s*.2,s*.58),-.42,2.92),(max(s*.2,s*.58),.12,3.66),.0066,lambda P:chain((s*P[0],P[1],P[2]),[(.34,-.235,3.60),(.425,-.215,3.42),(.452,-.175,3.22),(.425,-.190,3.05),(.372,-.235,2.995)],[.050,.070,.068,.046,.008],.03)+.006*np.abs(np.sin(85*(s*P[0]*.9+P[1]*.5)+2*noise(*[p*4 for p in P],3))),hair_)
  clay('Bun',(-.24,.30,3.0),(.24,.74,3.44),.0085,lambda P:ell(P,(0,.515,3.215),(.165,.155,.160))+.010*np.abs(np.sin(9*np.arctan2(P[0],P[2]-3.215)+22*np.hypot(P[0],P[2]-3.215))),hair_)
  tube([(.100*cos(a),.415+.02*abs(cos(a)),3.215+.100*sin(a)) for a in [2*pi*k/20 for k in range(20)]],.022,crimson,8,2,True)
  locks(hair_,[([(.16,-.33,3.70),(.02,-.40,3.655),(-.14,-.425,3.545),(-.27,-.375,3.455),(-.37,-.285,3.40)],[.085,.090,.072,.048,.010]),([(.15,-.33,3.70),(.255,-.35,3.62),(.35,-.30,3.50),(.415,-.22,3.40)],[.080,.076,.052,.010]),([(.10,-.37,3.66),(.06,-.43,3.58),(-.02,-.445,3.50),(-.10,-.43,3.455)],[.055,.046,.030,.007])])
 sculpt.group='Rest '+K;mug(K+'Asleep',True);bob(.480)
 sculpt.group='Head '+K;ft=mug(K);bob(.44)
 start=len(pieces[sculpt.group])
 def crown(P):
  x,y,z=P;a=np.arctan2(x,y-.03);q=np.hypot(x,y-.03)
  d=ell(P,(0,.03,4.02),(.575,.545,.275))-.050*np.abs(np.cos(4.5*a+.35*np.sin(2*a)))*step(.10,.40,q)
  d=su(d,cone(P,(0,.02,3.72),(0,.03,3.92),.455,.47),.05)
  return d-.028*noise(x*3.2,y*3.2,z*3.2,31)-folds((a,z,q),(3.2,2.0,2),.014,32)*step(4.10,3.86,z)
 clay('Toque',(-.68,-.64,3.60),(.68,.70,4.36),.0115,crown,toque_)
 def band_(P):
  x,y,z=P;a=np.arctan2(x,-y);r=np.hypot(x,(y-.02)*1.04);w=.508+.006*np.sin(3*a)
  d=np.sqrt(np.maximum(np.abs(r-w)-.010,0)**2+np.maximum(np.abs(z-3.700)-.105,0)**2)-.020
  return d-.004*np.abs(np.sin(24*a))-.004*noise(x*7,y*7,z*7,6)
 clay('Toque band',(-.58,-.56,3.55),(.58,.58,3.86),.0095,band_,toque_)
 tube([(.548*sin(a),.02-.530*cos(a),3.612) for a in [2*pi*k/48 for k in range(48)]],.016,rim_,8,2,True)
 transform(start,(0,0,3.55),(-.10,.06,0),(0,.005,.0))
 sculpt.group='Lids '+K;lids(skin_,ft,**look)
 sculpt.group='Coat '+K;hips(jean);neck(skin_);t=coat(white,1,rows)
 for s in (-1,1):
  for z in (2.14,2.29,2.44):stud((s*.105,front(t,s*.105,z)-.004,z),.029)
 clay('Wrap low',(-.56,-.5,2.52),(.56,.48,2.9),.0105,wrap(2.690,.350,.295,.108,.045,3,2),wine)
 clay('Wrap high',(-.56,-.5,2.58),(.56,.48,3.0),.0105,wrap(2.790,.358,.292,.104,-.050,5,-2),crimson)
 clay('Knot',(-.36,-.56,2.52),(-.02,-.26,2.82),.009,lambda P:ell(P,(-.190,-.405,2.680),(.104,.078,.088),(0,-.5,0))-.015*np.sin(38*(-P[0]*.85+P[2]*.5)+2.5*noise(*[p*7 for p in P],4))-.02*noise(*[p*9 for p in P],8),crimson)
 for i,(x1,z1,m) in enumerate([(-.155,2.30,wine),(-.270,2.36,crimson)]):
  def tail(P):
   x,y,z=P;k=np.clip((z-z1)/(2.66-z1),0,1);cx=x1+(-.19-x1)*k;cy=-.412+.03*k;u=x-cx;h=.075*(1-.45*k)
   v=y-cy+.014*np.sin(u*52+z*4+i);return (np.sqrt(np.maximum(np.abs(u)-h,0)**2+np.maximum(np.abs(v)-.010,0)**2+np.maximum(z1+.05*np.abs(u-.02)/.07-z,0)**2+np.maximum(z-2.68,0)**2)-.021)*.85
  clay('Tail',(-.46,-.54,z1-.05),(-.02,-.30,2.72),.009,tail,m)
 skirt=lambda x,z:np.maximum(np.abs(x)-.47,np.abs(z-1.735)-.265)
 o=panel('Apron',(-.64,-.56,1.42),(.64,.20,2.04),apron,skirt,.036,.020,seed=9,rows=rows);b=caster(o)
 tube([(rows[3][3]*1.085*sin(a),.014-rows[3][4]*1.12*cos(a),1.985) for a in [2*pi*k/44 for k in range(44)]],.030,wine,10,2,True)
 stitches((-.34,front(b,-.34,1.505,.001),1.505),(-.02,front(b,-.02,1.505,.002),1.505),10);stitches((.02,front(b,.02,1.505,.002),1.505),(.34,front(b,.34,1.505,.001),1.505),10)
 o=panel('Apron pocket',(-.25,-.60,1.56),(.25,-.1,1.90),crimson,rect(0,1.725,.175,.120),.070,.018,.014,.0085,12,rows);p=caster(o)
 stitches((-.155,front(p,-.155,1.825,.001),1.825),(.155,front(p,.155,1.825,.001),1.825),11)
 # A small heart of cream felt, sewn on
 def heart(P):
  x,y,z=P;u=np.abs(x)/.055;w=(z-1.722)/.055;yy=front(p,0,1.722)
  return np.maximum((np.hypot(u,w*1.1-.62*np.sqrt(u))-1)*.032,np.abs(y-yy)-.014)
 clay('Heart',(-.10,-.62,1.64),(.10,-.42,1.82),.0055,heart,pale)
 y=front(t,.1,1.9)-.082;tube([(.105,y,1.78),(.112,y,1.95),(.128,y-.004,2.08)],[.012,.013,.014],spoon,9,4);egg((.137,y-.006,2.145),(.046,.018,.066),spoon,(0,.14,0),18)
 return dict(key=K,cloth=white.name,cuff=crimson.name,skin=skin_.name)

# --- Kien, the bodyguard: beret, headset, dark jacket under a plate vest ---
def kien():
 K='Kien';skin_=pelt('B5784C',K);hair_=dye('Espresso','1D1615',K,rough=.5,cloth=70)
 navy=dye('Night','26364B',K,rough=.9,cloth=130);steel=dye('Steel','3F546B',K,rough=.9,cloth=130);felt=dye('Beret','2A4463',K,rough=.95,cloth=120)
 vest_=dye('Vest','39443C',K,rough=.85,cloth=130);webbing=dye('Webbing','262D2A',K,rough=.8,cloth=110);strap=dye('Beret band','2B1C17',K,rough=.5,cloth=60,wear=.5);gaiter=dye('Gaiter','1E2833',K,rough=.9,cloth=130)
 look=dict(tone='B5784C',blush='9E4527',flush=.50,lips='9A4A37',beard=.9,wide=1.0,jaw=1.06,cheek=.96,chin=1.25,snout=1.06,open=.90,brow=1.35,arch=.10,lift=-.022,smile=.35)
 def mug(name,sleep=False):return face(name,skin_,hair_,' '+K,sleep=sleep,**look)[1]
 sculpt.group='Rest '+K;mug(K+'Asleep',True);mop(hair_,3.10,.16)
 locks(hair_,[([(.20,-.30,3.72),(.02,-.38,3.68),(-.17,-.38,3.60),(-.31,-.29,3.52)],[.07,.085,.07,.015]),([(.06,-.33,3.73),(.20,-.35,3.65),(.34,-.27,3.54)],[.075,.07,.014])])
 sculpt.group='Head '+K;ft=mug(K);mop(hair_,3.12,.14)
 locks(hair_,[([(.18,-.37,3.62),(.04,-.415,3.595),(-.11,-.43,3.55),(-.23,-.405,3.52)],[.045,.052,.042,.008])])
 start=len(pieces[sculpt.group])
 def cap_(P):
  x,y,z=P
  d=ell((x+.10*step(3.6,3.95,z),y-.03,z),(0,.02,3.765),(.600,.555,.205))
  d=su(d,ell(P,(-.30,-.04,3.735),(.340,.360,.150),(0,-.30,0)),.10)
  d=ss(d,ell(P,(.20,-.10,4.02),(.36,.42,.11),(0,.20,0)),.10)
  a=np.arctan2(x,-y);d-=folds((a,z,x),(2.1,3.0,1.2),.022,41)*step(3.92,3.66,z)+.010*noise(x*4,y*4,z*4,42)
  return si(d,3.60-z,.03)
 clay('Beret',(-.76,-.66,3.5),(.66,.70,4.06),.0105,cap_,felt)
 clay('Beret band',(-.58,-.58,3.5),(.58,.60,3.68),.009,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],(P[1]-.02)*1.04)-.500)-.012,0)**2+np.maximum(np.abs(P[2]-3.588)-.032,0)**2)-.016-.003*noise(*[p*9 for p in P],7),strap)
 bt=caster(pieces[sculpt.group][start]);egg((-.04,.05,topz(bt,-.04,.05,.012)),(.018,.018,.032),felt,n=12)
 # Brass shield with a star, over the left eye
 j=len(pieces[sculpt.group])
 clay('Badge',(.10,-.70,3.62),(.32,-.48,3.84),.0055,lambda P:np.maximum((np.abs(P[0]-.21)**2.4/.060**2.4+np.abs(P[2]-3.735)**2.4/.072**2.4-1)*.035,np.abs(P[1]+.575)-.012),metal)
 for k in range(5):
  a=k*2*pi/5;egg((.21+.018*sin(a),-.590,3.737+.018*cos(a)),(.010,.007,.021),gold,(0,a,0),10)
 y=front(bt,.21,3.735);transform(j,(.21,-.575,3.735),(.10,0,.34),(0,y+.575-.004,0))
 transform(start,(0,0,3.55),(-.10,-.07,0),(0,0,-.012))
 # Headset on the right ear with a boom to the mouth
 clay('Ear cup',(-.62,-.20,3.06),(-.38,.16,3.40),.0075,lambda P:si(ell(P,(-.480,-.020,3.225),(.085,.130,.150)),-P[0]-.555,.02)-.002*noise(*[p*9 for p in P],3),rubber)
 egg((-.556,-.02,3.225),(.012,.060,.070),dial,n=20)
 tube([(-.50,-.06,3.56),(-.525,-.03,3.45),(-.520,-.02,3.34)],[.020,.022,.024],black,10,4)
 tube([(-.525,-.09,3.170),(-.478,-.28,3.060),(-.330,-.415,3.005),(-.205,-.462,3.012)],[.013,.011,.010,.010],black,9,5)
 egg((-.180,-.466,3.016),(.040,.026,.026),black,n=16)
 sculpt.group='Lids '+K;lids(skin_,ft,**look)
 sculpt.group='Coat '+K;hips(jean);neck(skin_);t=coat(navy)
 clay('Gaiter',(-.50,-.46,2.54),(.50,.42,2.96),.0105,wrap(2.735,.315,.268,.100,.0,9,3),gaiter)
 for s in (-1,1):collar(steel,s,2.36)
 plate=lambda x,z:np.maximum(np.abs(x)-np.interp(z,[1.72,2.05,2.30,2.50],[.43,.42,.33,.25]).astype('f4'),np.abs(z-2.10)-.390)
 o=panel('Plate',(-.58,-.54,1.64),(.58,.22,2.56),vest_,plate,.042,.030,seed=14,edge=.035);b=caster(o)
 clay('Back plate',(-.5,.1,1.7),(.5,.6,2.56),.0115,lambda P:si(np.abs(shell(P)-.045)-.032,np.maximum(np.abs(P[0])-.36,np.abs(P[2]-2.13)-.36),.04)+(P[1]<.14)*1.,vest_)
 for z in (2.02,2.16):
  tube([(x,front(b,x,z,.002),z) for x in np.linspace(-.38,.38,13)],.011,webbing,7,2)
 for s in (-1,1):
  tube([(s*.235,front(b,s*.235,2.42,.010),2.42),(s*.300,-.270,2.57),(s*.325,-.06,2.690),(s*.315,.16,2.64),(s*.28,.36,2.42)],.050,webbing,12,6)
  buckle(s*.245,front(b,s*.245,2.36,.030),2.37,.115,.100)
  o=panel('Pouch',(min(s*.03,s*.40),-.62,1.66),(max(s*.03,s*.40),-.1,2.0),vest_,rect(s*.205,1.825,.108,.120),.098,.022,.030,.0085,15);p=caster(o)
  panel('Flap',(min(s*.03,s*.40),-.66,1.80),(max(s*.03,s*.40),-.1,2.02),webbing,rect(s*.205,1.910,.118,.046),.140,.016,0,.0085,16);stud((s*.205,front(p,s*.205,1.88)-.048,1.885),.021)
 tube([(.578*sin(a),.004-.412*cos(a),1.620) for a in [2*pi*k/44 for k in range(44)]],.044,strap,12,2,True)
 buckle(0,-.458,1.620,.150,.120)
 # Rifle sling: over the left shoulder, across the plate, under the right arm
 sl=lambda x,z:front(b,x,z,.030)
 tube([(.345,.10,2.700),(.365,-.06,2.715),(.290,-.275,2.57),(.200,sl(.200,2.38),2.38),(.060,sl(.060,2.19),2.19),(-.100,sl(-.100,2.00),2.00),(-.250,sl(-.250,1.84)-.05,1.84),(-.420,-.275,1.700),(-.560,-.02,1.60)],.026,strap,10,5)
 # Name tape and a shoulder radio with its curled cord
 y=front(b,-.115,2.285)-.008;box((-.115,y,2.290),(.170,.020,.052),steel,.007,(-.10,0,0));stitches((-.185,y-.014,2.290),(-.045,y-.014,2.290),6,pale_)
 y=front(b,.13,2.27)-.040;box((.130,y,2.275),(.098,.066,.165),rubber,.018);box((.130,y-.030,2.300),(.074,.016,.060),dial,.005);tube([(.160,y,2.34),(.160,y,2.44),(.162,y+.01,2.52)],[.013,.008,.007],black,8)
 tube([(.13+.016*cos(k*1.6),y-.005+.014*sin(k*1.6),2.19-.0075*k) for k in range(22)],.0055,black,6,3)
 return dict(key=K,cloth=navy.name,cuff=steel.name,skin=skin_.name)

plank_=mat('Trowel handle','8A5A34',.6,0,40);pale_=mat('Name thread','C9CFC8',.8)
WHO={'Tam':tam,'Mai':mai,'Kien':kien}
names=[a for a in sys.argv[sys.argv.index('--')+1:] if a in WHO] or list(WHO)
crew=[]
for n in names:
 k0=set(pieces);crew.append(WHO[n]());print('SCULPTED',n,flush=True)
nodes={}
bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=next(iter(pieces.values()))[0];bpy.ops.object.convert(target='MESH')
for key,obs in pieces.items():
 bpy.ops.object.select_all(action='DESELECT')
 for ob in obs:ob.select_set(True)
 bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();ob=bpy.context.object;ob.name=key;nodes[key]=ob
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 print('NODE',key,len(ob.data.polygons),flush=True)

def studio(W,H,samples):
 def aim(o,at):o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
 def lamp(p,power,h,size):
  d=bpy.data.lights.new('Lamp','AREA');d.energy=power;d.color=rgb(h)[:3];d.shape='DISK';d.size=size
  o=bpy.data.objects.new('Lamp',d);scene.collection.objects.link(o);o.location=p;aim(o,(0,0,3))
 lamp((-5.5,-7.8,7.3),1330,'FFE2BF',4.2);lamp((5.8,-6.7,5.8),1040,'CFE0EE',7);lamp((4.2,4.2,6.4),840,'FFB36B',2.2)
 scene.world=bpy.data.worlds.new('Dusk');scene.world.use_nodes=True;bg=scene.world.node_tree.nodes['Background'];bg.inputs[0].default_value=rgb('9FB6BE');bg.inputs[1].default_value=.22
 d=bpy.data.cameras.new('Cam');cam=bpy.data.objects.new('Cam',d);scene.collection.objects.link(cam);scene.camera=cam;d.type='ORTHO'
 scene.render.engine='CYCLES';scene.cycles.samples=samples;scene.cycles.use_denoising=True
 if sys.platform=='darwin':
  q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='METAL';q.get_devices();scene.cycles.device='GPU'
 scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - High Contrast';scene.view_settings.exposure=.25
 scene.render.resolution_x=W;scene.render.resolution_y=H;scene.render.film_transparent=True
 return cam,aim
for o in nodes.values():o.hide_render=True
if 'look' in sys.argv:
 # A row of busts, then a second row seen from the side
 cam,aim=studio(540*len(crew),1500,64);n=len(crew)
 for i,c in enumerate(crew):
  for k in ('Head ','Coat '):
   for turn,dz in ((0,0),(.9,-3.05)):
    o=nodes[k+c['key']].copy();scene.collection.objects.link(o);o.hide_render=False;o.location=((i-(n-1)/2)*1.9,0,dz);o.rotation_euler=(0,0,turn)
  if 'asleep' in sys.argv:
   pass
 cam.location=(0,-12,1.9);aim(cam,(0,0,1.33));cam.data.ortho_scale=max(1.9*n,5.9) if 1.9*n/(540*n)*1500<5.9 and n>2 else 5.9
 scene.render.film_transparent=False;scene.render.image_settings.file_format='PNG';scene.render.filepath=os.getcwd()+'/look.png';bpy.ops.render.render(write_still=True);sys.exit()

# --- Bake to game parts. Weight says how much detail a pigment deserves per area.
import mobile
mobile.CLOSE=True
# The game exposes brighter than the studio. Hold back the palest and yellowest dyes.
mobile.dyes.update({'Straw Tam':(184,148,92),'Mustard Tam':(160,106,44),'Chef white Mai':(188,181,168),'Toque Mai':(196,190,178),
 'Crimson Mai':(146,38,34),'Apron Mai':(146,46,38)})
dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
WEIGHT={'Cheeks':4,'Espresso':1.6,'Honey clay':1.3,'Coffee':5,'Obsidian':9,'Sclera':2,'Light':9,'Navy':.3}
def parts(node,budget,frame):
 me=nodes[node].data;area=defaultdict(float);count=defaultdict(int)
 for p in me.polygons:area[p.material_index]+=p.area;count[p.material_index]+=len(p.vertices)-2
 names_=[m.name for m in me.materials];w={i:a*WEIGHT.get(names_[i].split(' Tam')[0].split(' Mai')[0].split(' Kien')[0],1) for i,a in area.items()}
 total=sum(w.values())
 return [mobile.select(node,names_[i],min(count[i],max(60,round(budget*w[i]/total))),frame) for i in sorted(w)]
LOW={'Tam':.040,'Mai':.010,'Kien':.040} # Heads sit a little lower than Minh's tilted one
def up(x,y,z):return .45*x,.45*(z-LOW[K])-1.408,-.45*y
def lie(x,y,z):a,b,c=up(x,y,z);return 1.12*a,1.12*c+.089,-1.12*b
def stand(x,y,z):return .45*x,.45*z,-.45*y
def bake(p):return mobile.bake(p,studio=True)
pack={}
for c in crew:
 K=c['key']
 pack['npcClayHead'+K]=bake(parts('Head '+K,30000,up))
 pack['npcClayLids'+K]=bake(parts('Lids '+K,900,up))
 pack['npcClayRest'+K]=bake(parts('Rest '+K,12000,lie))
 pack['npcClayCoat'+K]=bake(parts('Coat '+K,22000,stand))
 g=.88 if K=='Mai' else .96
 sleeve=lambda m,rows,*a:mobile.tube(m,[(x,q*g) for x,q in rows],*a)
 pack['npcClayArm'+K]=bake([sleeve(c['cloth'],[(-.21,.040),(-.11,.092),(.06,.110),(.46,.106),(.78,.096),(.99,.095),(1.18,.058)])])
 pack['npcClayWrist'+K]=bake([sleeve(c['cloth'],[(-.21,.041),(-.09,.087),(.2,.099),(.44,.093),(.52,.096),(.78,.080)]),
  sleeve(c['cuff'],[(.51,.086),(.56,.104),(.80,.102),(.86,.088)],12,4)])
mobile.pack(dest/'clay-cast.bin.gz',pack)

# Portraits for the household menus, in the same light as Minh's
if len(crew)==3:
 cam,aim=studio(576,192,128)
 for i,K in enumerate(('Mai','Tam','Kien')):
  for k in ('Head ','Coat '):
   o=nodes[k+K].copy();scene.collection.objects.link(o);o.hide_render=False;o.location=((i-1)*2.1,0,-LOW[K] if k=='Head ' else 0);o.rotation_euler=(0,0,.22)
 cam.location=(0,-12,4.1);aim(cam,(0,0,3.36));cam.data.ortho_scale=6.3
 scene.render.image_settings.file_format='WEBP';scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.quality=93
 scene.render.filepath=str(dest/'house-cast.webp');bpy.ops.render.render(write_still=True)
