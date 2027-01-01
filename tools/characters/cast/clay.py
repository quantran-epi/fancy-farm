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
  moustache(hair_)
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
 kerchief(ochre)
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
 beret(felt)
 clay('Beret band',(-.58,-.58,3.5),(.58,.60,3.68),.009,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],(P[1]-.02)*1.04)-.500)-.012,0)**2+np.maximum(np.abs(P[2]-3.588)-.032,0)**2)-.016-.003*noise(*[p*9 for p in P],7),strap)
 bt=caster(pieces[sculpt.group][start]);egg((-.04,.05,topz(bt,-.04,.05,.012)),(.018,.018,.032),felt,n=12)
 # Brass shield with a star, over the left eye
 j=len(pieces[sculpt.group])
 clay('Badge',(.10,-.70,3.62),(.32,-.48,3.84),.0055,lambda P:np.maximum((np.abs(P[0]-.21)**2.4/.060**2.4+np.abs(P[2]-3.735)**2.4/.072**2.4-1)*.035,np.abs(P[1]+.575)-.012),metal)
 for k in range(5):
  a=k*2*pi/5;egg((.21+.018*sin(a),-.590,3.737+.018*cos(a)),(.010,.007,.021),gold,(0,a,0),10)
 y=front(bt,.21,3.735);transform(j,(.21,-.575,3.735),(.10,0,.34),(0,y+.575-.004,0))
 transform(start,(0,0,3.55),(-.10,-.07,0),(0,0,-.012))
 headset()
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
 sling(strap,b)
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
nodes=assemble()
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
LOW={'Mai':.010}
pack={}
for c in crew:
 K=c['key'];low=LOW.get(K,.040)
 pack['npcClayHead'+K]=bake(parts('Head '+K,30000,up(low)))
 pack['npcClayLids'+K]=bake(parts('Lids '+K,900,up(low)))
 pack['npcClayRest'+K]=bake(parts('Rest '+K,12000,lie(low)))
 pack['npcClayCoat'+K]=bake(parts('Coat '+K,22000,stand))
 pack['npcClayLiteHead'+K]=bake(parts('Head '+K,900,up(low),8));pack['npcClayLiteCoat'+K]=bake(parts('Coat '+K,700,stand,8))
 sleeves(pack,K,c['cloth'],c['cuff'],.88 if K=='Mai' else .96)
mobile.pack(dest/'clay-cast.bin.gz',pack)

# Portraits for the household menus, in the same light as Minh's
if len(crew)==3:
 cam,aim=studio(576,192,128)
 for i,K in enumerate(('Mai','Tam','Kien')):
  for k in ('Head ','Coat '):
   o=nodes[k+K].copy();scene.collection.objects.link(o);o.hide_render=False;o.location=((i-1)*2.1,0,-LOW.get(K,.040) if k=='Head ' else 0);o.rotation_euler=(0,0,.22)
 cam.location=(0,-12,4.1);aim(cam,(0,0,3.36));cam.data.ortho_scale=6.3
 scene.render.image_settings.file_format='WEBP';scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.quality=93
 scene.render.filepath=str(dest/'house-cast.webp');bpy.ops.render.render(write_still=True)
