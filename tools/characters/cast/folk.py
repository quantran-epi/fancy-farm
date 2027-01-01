"""Station captains, the five groups, the Red Scarves and nine walkers in clay. WebGL only.

blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/folk.py -- dist final

Same names, skin and colours as valley.py and hazards.py, so nobody changes with
distance. `look` writes folk.png. Add names (Vy Leather M0 R3 Z1) to sculpt only those.
"""
import sys
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE.parent),str(HERE.parent/'minh')]
import sculpt
from sculpt import *

SKIN=dict(peach=('DDA27C','CB5A3E','B3553F'),tea=('CB8F60','BC5533','A84F3A'),bronze=('B5784C','9E4527','9A4A37'),grey=('93A37A','6B6A50','4E3C3E'))
MAN=dict(beard=.3,brow=1.2,smile=.9)
TOUGH=dict(beard=.8,brow=1.45,arch=.14,lift=-.026,smile=.2,open=.88,jaw=1.06,chin=1.2)
YOUTH=dict(beard=0,brow=1.0,smile=1.3,flush=.9,jaw=.97,cheek=1.02,lift=.01)
WOMAN=dict(beard=0,wide=.985,jaw=.94,cheek=1.02,chin=.85,snout=.82,open=1.10,brow=.72,arch=.02,lift=.020,lash=1.35,smile=1.35,flush=1.)
KID=dict(beard=0,wide=1.03,jaw=.97,cheek=1.15,chin=.78,snout=.72,open=1.20,brow=.62,lift=.026,lash=1.1,smile=1.6,flush=1.)
GRAN=dict(WOMAN,jaw=1.0,cheek=1.10,open=.96,brow=.8,arch=-.10,lift=.004,smile=1.7,snout=.95)
DEAD=dict(beard=0,brow=1.1,arch=-.30,lift=.012,smile=-.6,open=1.08,cheek=.90,jaw=.98,flush=.35,lash=.8,rot=1)

def add(f,*a,**k):
 """Run a maker and return where its pieces start, so a hat can be tilted whole."""
 n=len(pieces[sculpt.group]);f(*a,**k);return n
def tilt(n,i=0,lean=-.10):transform(n,(0,0,3.55),(lean,.05*(1 if i%2 else -1),0),(0,.004,-.004))
def spotted(name,base,dots,K):
 """A kerchief print, from painted vertices like the cheeks."""
 m=mat('Cheeks '+name+' '+K,base,.9);t=m.node_tree;n=t.nodes.new('ShaderNodeVertexColor');n.layer_name='Blush';t.links.new(n.outputs['Color'],t.nodes['Principled BSDF'].inputs['Base Color'])
 def paint(p):
  x,y,z=p;a=np.arctan2(x,-y-.02);u,v=np.array(rgb(base)[:3])[:,None],np.array(rgb(dots)[:3])[:,None]
  row=np.round(z/.105);q=np.hypot((np.mod(a*.5/.125+.5*row,1)-.5)*.125,z-row*.105)
  k=step(.030,.021,q);return u*(1-k)+v*k
 return m,paint

# --- Hair ---
def fringe_hair(m,low=3.06,top=.480):mop(m,low,top=top);locks(m,CUTS['fringe'])
def bob(m,top=.480,low=2.99):
 mop(m,low,.02,top=top,wide=1.05,comb=.009)
 for s in (-1,1):clay('Side lock',(min(s*.2,s*.58),-.42,2.92),(max(s*.2,s*.58),.12,3.66),.0070,lambda P:chain((s*P[0],P[1],P[2]),[(.34,-.235,3.60),(.425,-.215,3.42),(.452,-.175,3.22),(.425,-.190,3.05),(.372,-.235,2.995)],[.050,.070,.068,.046,.008],.03)+.006*np.abs(np.sin(85*(s*P[0]*.9+P[1]*.5)+2*noise(*[p*4 for p in P],3))),m)
def hairline(m,line=3.605,part=0):
 """Hair combed back from the forehead, for bare heads."""
 def f(P):
  x,y,z=P;a=np.arctan2(x-part,z-3.05);d=ell(P,(0,.012,3.405),(.452,.446,.462))+.010*np.abs(np.sin(30*a+1.6*noise(x*3,y*3,z*3,5)))-.005+.010*np.exp(-((x-part)/.010)**2)
  return si(d,line+.02*np.sin(16*x)-.75*x*x-z-.5*np.maximum(y+.2,0),.022)
 clay('Hairline',(-.52,-.50,3.25),(.52,.52,3.92),.0075,f,m)
SWEEP=[([(.16,-.33,3.70),(.02,-.40,3.655),(-.14,-.425,3.545),(-.27,-.375,3.455),(-.37,-.285,3.40)],[.085,.090,.072,.048,.010]),([(.15,-.33,3.70),(.255,-.35,3.62),(.35,-.30,3.50),(.415,-.22,3.40)],[.080,.076,.052,.010]),([(.10,-.37,3.66),(.06,-.43,3.58),(-.02,-.445,3.50),(-.10,-.43,3.455)],[.055,.046,.030,.007])]
OPEN=[([(.14,-.27,3.77),(-.05,-.37,3.70),(-.21,-.40,3.58),(-.34,-.31,3.49)],[.09,.095,.065,.012]),([(.06,-.28,3.78),(.20,-.35,3.67),(.34,-.30,3.53)],[.09,.08,.013])]
TUFT=[([(.22,-.20,3.83),(.06,-.33,3.77),(-.10,-.39,3.66)],[.09,.09,.022]),([(-.12,-.22,3.83),(-.24,-.30,3.72),(-.32,-.32,3.62)],[.08,.07,.018]),([(.10,-.24,3.83),(.22,-.32,3.72),(.31,-.33,3.62)],[.08,.07,.018])]
UNDER=[([(.15,-.37,3.60),(-.02,-.42,3.57),(-.17,-.43,3.49),(-.30,-.37,3.43)],[.055,.062,.046,.009]),([(.12,-.38,3.60),(.25,-.37,3.53),(.36,-.30,3.45)],[.055,.052,.010])]
def knob(c,r,m,tie=None,axis=(0,1,0)):
 """A coiled bun with a ribbon at its root."""
 n=Vector(axis).normalized();u=n.orthogonal().normalized();v=n.cross(u)
 def f(P):
  q=[p-k for p,k in zip(P,c)];a=sum(p*k for p,k in zip(q,u));b=sum(p*k for p,k in zip(q,v));return ell(P,c,(r,r*.97,r*.95))+.010*np.abs(np.sin(4.5*np.arctan2(a,b)+21*np.hypot(a,b)))
 clay('Bun',[k-r*1.1 for k in c],[k+r*1.1 for k in c],.0080,f,m)
 if tie:
  o=Vector(c)-n*r*.72;tube([tuple(o+(u*cos(a)+v*sin(a))*r*.70) for a in [2*pi*k/20 for k in range(20)]],.022,tie,8,2,True)
def braids(m,tie):
 for s in (-1,1):
  pts=[(.440,-.06,3.14),(.462,-.15,3.02),(.455,-.25,2.90),(.430,-.33,2.78),(.405,-.385,2.66),(.392,-.415,2.55)]
  def f(P):
   M=(s*P[0],P[1],P[2]);d=None
   for k,(c,r) in enumerate(zip(pts,(.066,.070,.068,.062,.055,.046))):
    e=ell(M,c,(r,r*.92,r*1.05),(0,(.5 if k%2 else -.5),0));d=e if d is None else su(d,e,.012)
   return d+.006*np.abs(np.sin(62*(M[2]+.6*M[0]*(1)) +3*noise(*[p*6 for p in P],4)))-.002
  clay('Braid',(min(s*.30,s*.56),-.52,2.46),(max(s*.30,s*.56),.04,3.24),.0066,f,m)
  tube([(s*(.390+.040*cos(a)),-.420+.040*sin(a),2.500) for a in [2*pi*k/16 for k in range(16)]],.018,tie,8,2,True)
  clay('Tuft',(min(s*.32,s*.46),-.50,2.36),(max(s*.32,s*.46),-.34,2.52),.0060,lambda P:cone((s*P[0],P[1],P[2]),(.390,-.420,2.49),(.386,-.428,2.395),.036,.012)+.005*np.abs(np.sin(90*P[0])),m)
def crest(m):
 """A swept strip of hair over a shaved scalp."""
 pts=[(0,-.35,3.68),(0,-.26,3.86),(0,-.10,3.97),(0,.10,3.99),(0,.30,3.88),(0,.42,3.68),(0,.46,3.44)]
 def f(P):
  x,y,z=P;d=chain((x*1.35,y,z),pts,[.055,.105,.125,.125,.110,.085,.040],.05);a=np.arctan2(z-3.42,-y);return (d+.018*np.abs(np.sin(13*a+2*noise(x*5,y*5,z*5,3)))-.008+.004*np.abs(np.sin(70*x+4*a)))*.8
 clay('Crest',(-.16,-.50,3.34),(.16,.60,4.16),.0078,f,m)
def scalp(m):mop(m,3.16,.17,top=.446,wide=.965,comb=.003)
def lashes(ft):
 for s in (-1,1):
  for u,w in ((.070,.030),(.080,.014)):
   y=front(ft,s*(EX+u),EZ+w)-.002;tube([(s*(EX+u-.014),y-.003,EZ+w),(s*(EX+u+.010),y-.005,EZ+w+.010),(s*(EX+u+.028),y+.002,EZ+w+.026)],[.0055,.0045,.0015],ink,7,3)

# --- Headwear ---
def cap(K,main,band,badge=True):field_cap(K,main,band,None,dye('Gilt','B5873C',K,rough=.35,metal=.7))
def pom(K,h):
 m=dye('Pompom',h,K,rough=.95,cloth=120);clay('Pompom',(-.17,-.13,4.00),(.17,.21,4.32),.0068,lambda P:ell(P,(0,.04,4.145),(.118,.118,.112))-.022*np.abs(noise(*[p*26 for p in P],6))+.004,m)
def hardhat(K,main,lamp=True,rim='2F3B44'):
 hat=dye('Hard hat',main,K,rough=.42,cloth=36,wear=.3);band_=dye('Hat strap',rim,K,rough=.8,cloth=100)
 def f(P):
  x,y,z=P;d=ell(P,(0,.02,3.60),(.545,.545,.435))-.022*np.exp(-(x/.050)**2)*step(3.62,3.74,z)-.010*np.exp(-((np.abs(x)-.19)/.028)**2)*step(3.66,3.78,z)
  d=si(d,3.565-z,.02);e=np.hypot(x/.585,(y+.055)/.665)
  brim=np.sqrt(np.maximum((e-1)*.60,0)**2+(z-3.580+.16*np.maximum(-y-.40,0))**2)-.021;return su(d,ss(brim,np.hypot(x,y)-.46,.02),.022)
 clay('Hard hat',(-.66,-.80,3.44),(.66,.68,4.12),.0095,f,hat)
 clay('Hat strap',(-.60,-.60,3.58),(.60,.62,3.72),.009,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],P[1]-.02)-np.interp(P[2],[3.60,3.70],[.553,.540]).astype('f4'))-.006,0)**2+np.maximum(np.abs(P[2]-3.650)-.026,0)**2)-.012,band_)
 if lamp:
  clay('Lamp',(-.13,-.68,3.58),(.13,-.48,3.84),.0066,lambda P:si(ell(P,(0,-.545,3.705),(.096,.120,.096)),-P[1]-.628,.014),rubber)
  tube([(.078*cos(a),-.630,3.705+.078*sin(a)) for a in [2*pi*k/24 for k in range(24)]],.011,metal,8,2,True);egg((0,-.622,3.705),(.070,.018,.070),glint,n=22)
def straw_hat(K,main,ribbon):
 straw=dye('Straw',main,K,rough=.72,cloth=80);rb=dye('Ribbon',ribbon,K,rough=.85,cloth=110)
 def f(P):
  x,y,z=P;q=np.hypot(x,y*1.05);a=np.arctan2(x,-y);c=si(ell(P,(0,.02,3.70),(.475,.450,.375)),3.56-z,.03)
  c=su(c,np.hypot(np.maximum(q-.36,0),z-3.93)-.05,.10);coil=np.abs(np.sin(pi*(z-3.5)/.042));c-=.013*coil*(.55+.45*np.sin(70*a+pi*np.floor((z-3.5)/.042)))
  lift=3.600+.030*np.sin(2*a+2.2)+.016*np.sin(5*a+2)-.10*np.maximum(q-.5,0)+.22*np.maximum(q-.62,0)**1.5;b=np.sqrt(np.maximum(q-.725-.014*np.sin(7*a),0)**2+(z-lift)**2)-.017
  coil=np.abs(np.sin(pi*q/.040));b-=.013*coil*(.55+.45*np.sin(70*a+pi*np.floor(q/.040)));return su(ss(b,q-.40,.01)*.9,c,.03)
 clay('Straw hat',(-.80,-.80,3.42),(.80,.80,4.14),.0105,f,straw)
 clay('Hat band',(-.54,-.52,3.58),(.54,.54,3.80),.009,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],(P[1]-.02)*1.055)-.482)-.008,0)**2+np.maximum(np.abs(P[2]-3.690)-.046,0)**2)-.014,rb)
def headscarf(K,base,dots):
 """Tied at the nape, with the two ends hanging."""
 m,paint=spotted('Scarf',base,dots,K)
 def f(P):
  x,y,z=P;a=np.arctan2(x,-y);d=ell(P,(0,.045,3.43),(.545,.480,.515))-.012*noise(x*4,y*4,z*4,12)-folds((a,z,y),(3.2,2.0,2),.014,15);edge=3.575-1.50*(y+.42)
  return si(si(d,(edge-z)*.55,.022),2.98-z,.02)
 clay('Headscarf',(-.64,-.52,2.92),(.64,.62,4.04),.0092,f,m,paint)
 clay('Scarf knot',(-.14,.40,2.96),(.14,.66,3.20),.008,lambda P:ell(P,(0,.515,3.080),(.085,.070,.070))-.012*noise(*[p*12 for p in P],5),m,paint)
 for s in (-1,1):clay('Scarf end',(min(0,s*.28),.38,2.66),(max(0,s*.28),.66,3.10),.008,lambda P:(lambda k:np.sqrt(np.maximum(np.abs(s*P[0]-.03-.11*k)-.035-.045*k,0)**2+np.maximum(np.abs(P[1]-.515-.03*np.sin(20*P[0]))-.006,0)**2+np.maximum(2.74-P[2],0)**2+np.maximum(P[2]-3.07,0)**2)-.016)(np.clip((3.07-P[2])/.33,0,1))*.8,m,paint)
def red_cross(x,y,z,k=1,turn=0):
 m=mat('Cross red','A3261F',.8,0,100)
 for w,h in ((.030,.090),(.090,.030)):box((x,y,z),(w*k,.018,h*k),m,.005,(0,0,turn))

# --- Things worn on the face ---
def shades(ft,K,frame='191618',lens='2A2F36'):
 eyewear(ft,dye('Wire',frame,K,rough=.3));g=dye('Dark lens',lens,K,rough=.08)
 for s in (-1,1):egg((s*(EX+.008),-.462+.10*abs(EX)**1.4+.004,3.230),(.108,.016,.102),g,(0,0,s*.13),24);egg((s*(EX+.008)-.036,-.462-.006+.006*(s>0),3.268),(.026,.006,.014),glint,(0,.5,0),12)
def jaw_shape(P,L):
 """Enough of the lower face to drape a cloth over it."""
 x,y,z=P;M=(np.sqrt(x*x+1e-5),y,z);d=su(ell(P,(0,-.010,3.385),(.420*L.wide,.402,.430)),ell(P,(0,-.085,3.095),(.368*L.jaw,.325,.215)),.11)
 d=su(d,ell(M,(.205*L.jaw,-.238,3.108),(.180*L.cheek,.168*L.cheek,.148*L.cheek)),.08);d=su(d,ell(P,(0,-.325,2.965),(.110*L.chin,.075*L.chin,.060)),.09)
 return su(d,cone(P,(0,-.398,3.225),(0,-.440,3.155),.060,.066),.09)
def mask(K,h,look,zig=None):
 """A neckerchief pulled up over the nose."""
 L=SimpleNamespace(**{**LOOK,**look});m=dye('Face cloth',h,K,rough=.92,cloth=130)
 def f(P):
  x,y,z=P;a=np.arctan2(x,-y);d=np.abs(jaw_shape(P,L)-.024-.010*np.abs(np.sin(5*a+1.2))*step(3.14,2.95,z))-.013-np.maximum(folds((a,z,y),(2.2,4.5,2),.014,21),-.003)
  return si(si(d,z-3.212+.10*x*x+.10*np.maximum(y+.3,0),.014),2.885+.10*np.abs(x)-z,.014)+(y>.10)*1.
 o=clay('Face cloth',(-.52,-.56,2.82),(.52,.14,3.26),.0080,f,m)
 tube([(.452*sin(a),.03-.45*cos(a),3.205-.045*cos(a)) for a in np.linspace(1.35,2*pi-1.35,15)],.022,m,8,3)
 if zig:
  t=caster(o);q=dye('Stitch',zig,K,rough=.7);tube([(x,front(t,x,z,.004),z) for x,z in [(-.16,3.085),(-.12,3.035),(-.08,3.085),(-.04,3.035),(0,3.085),(.04,3.035),(.08,3.085),(.12,3.035),(.16,3.085)]],.0085,q,8,2)
def eyepatch(ft,K):
 m=dye('Patch','1C1719',K,rough=.5,cloth=60,wear=.4);clay('Patch',(-.30,-.52,3.10),(-.03,-.36,3.36),.006,lambda P:ell(P,(-EX,-.395,3.235),(.110,.052,.112))+.004*np.exp(-((np.hypot(P[0]+EX,P[2]-3.235)-.085)/.008)**2),m)
 tube([(-.415,-.20,3.34),(-.28,front(ft,-.28,3.315,.008),3.315),(-.10,front(ft,-.10,3.335,.010),3.335),(.10,front(ft,.10,3.42,.010),3.42),(.28,front(ft,.28,3.50,.012),3.50),(.40,-.16,3.56)],.012,m,8,4)
def scar(ft,K,pts):
 m=dye('Scar','D79A78',K,rough=.5);tube([(x,front(ft,x,z,.001),z) for x,z in pts],[.003]+[.0065]*(len(pts)-2)+[.002],m,8,4)
def earring(K,s=-1):tube([(s*(.478+.004),-.055+.026*cos(a),3.070+.030*sin(a)) for a in [2*pi*k/16 for k in range(16)]],.0075,dye('Ring','C39A45',K,rough=.3,metal=.8),7,2,True)
def headband(K,h,tails=True,w=.452):
 m=dye('Headband',h,K,rough=.9,cloth=120);clay('Headband',(-.56,-.50,3.44),(.56,.60,3.66),.0085,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],(P[1]-.045)*1.04)-w)-.008,0)**2+np.maximum(np.abs(P[2]-3.545-.02*P[1])-.040,0)**2)-.018-.006*noise(*[p*9 for p in P],8),m)
 if tails:
  egg((.03,.545,3.55),(.055,.045,.05),m,n=16)
  for s in (-1,1):tube([(.03+s*.02,.55,3.54),(.03+s*.06,.60,3.42),(.03+s*.085,.585,3.28),(.03+s*.12,.60,3.16)],[.020,.032,.030,.012],m,8,4)

# --- Heads ---
def head(K,tone,hair_hex,look,build,rough=.5):
 t,blush,lips=SKIN[tone];skin_=pelt(t,K);hair_=dye('Espresso',hair_hex,K,rough=rough,cloth=70);L=dict(tone=t,blush=blush,flush=.72,lips=lips);L.update(look)
 sculpt.group='Head '+K;ft=face(K,skin_,hair_,' '+K,**L)[1];build(K,ft,hair_,L)
 if not L.get('rot'):sculpt.group='Lids '+K;lids(skin_,ft,**L)
BLACK='1D1718'
def vy(K,ft,h,L):
 lashes(ft);hairline(h,3.60,-.10);mop(h,3.04,.03,top=.462,wide=1.02,comb=.007);locks(h,[([(-.14,-.27,3.78),(.04,-.385,3.69),(.20,-.40,3.55),(.33,-.32,3.44),(.41,-.20,3.33)],[.09,.095,.072,.045,.008]),([(-.05,-.28,3.78),(-.20,-.37,3.62),(-.33,-.30,3.50),(-.40,-.21,3.38)],[.09,.08,.048,.009])])
 knob((.02,.16,3.985),.175,h,dye('Ribbon','A6242B',K,rough=.85,cloth=110),(0,.15,1));tube([(-.26,.10,3.93),(.02,.16,3.99),(.30,.20,4.06)],.012,gold,8,3);egg((.315,.202,4.065),(.026,.026,.026),mat('Ruby','8E1A26',.15),n=14)
 tilt(add(shades,ft,K,'2A1416','5E1E26'),0,0);n=len(pieces[sculpt.group])
 for s in (-1,1):earring(K,s)
def pushed_up(n):transform(n,(0,-.2,3.23),(-.62,0,0),(0,.085,.330))
def hawk(K,ft,h,L):
 scalp(dye('Shaved','2A1D1A',K,rough=.8,cloth=90));crest(h);mask(K,'23242B',L);headband(K,'8E241F',False,.428);earring(K)
def punk(K,ft,h,L):scalp(dye('Shaved','2A1D1A',K,rough=.8,cloth=90));crest(h);eyepatch(ft,K);scar(ft,K,[(-.21,3.43),(-.235,3.37)]);scar(ft,K,[(-.225,3.105),(-.240,3.06),(-.225,3.01)]);earring(K,1)
def beanie(K,ft,h,L):mop(h,3.08);tilt(add(knit_cap,K,'33363F','7A2A30',None,dye('Gilt','B5873C',K,rough=.35,metal=.7)),1);mask(K,'7E2C38',L)
def blade(K,ft,h,L):mop(h,3.05);hairline(h,3.59);locks(h,TUFT);headband(K,'9C2A26');shades(ft,K,'20242A','27333E')
def shade(K,ft,h,L):mop(h,3.10,.12);locks(h,CUTS['short']);tilt(add(cap,K,'2C2D33','5A4A46'),1);shades(ft,K)
def fang(K,ft,h,L):mop(h,3.07);hairline(h);locks(h,OPEN);mask(K,'5E2C38',L,'D8CBB0');earring(K)
def sun(K,ft,h,L):mop(h,3.07);locks(h,UNDER);n=add(knit_cap,K,'C58A2A','C2622A',None,metal);pom(K,'D9CDB4');tilt(n,1)
def knit(K,ft,h,L):lashes(ft);bob(h,.45);locks(h,UNDER);n=add(knit_cap,K,'7A5492','5B3A70',None,metal);pom(K,'D9CDB4');tilt(n)
def denim(K,ft,h,L):moustache(h,.84,1.);mop(h,3.07);locks(h,CUTS['side']);tilt(add(cap,K,'46608A','2C3A55'),1)
def rose(K,ft,h,L):mop(h,3.06);locks(h,CUTS['fringe']);tilt(add(cap,K,'A84442','2C3A55'))
def blue(K,ft,h,L):mop(h,3.06);locks(h,CUTS['side']);tilt(add(cap,K,'4080AE','2C3A55'),1)
def buns(K,ft,h,L):
 lashes(ft);hairline(h);mop(h,3.02,.03,top=.458,wide=1.03,comb=.008);locks(h,SWEEP);tie=dye('Ribbon','B0302C',K,rough=.85,cloth=110)
 for s in (-1,1):knob((s*.365,.05,3.775),.165,h,tie,(s*.62,.05,.75))
def silver(K,ft,h,L):
 hairline(h,3.62);mop(h,3.03,.03,top=.462,wide=1.03,comb=.012);locks(h,SWEEP);knob((0,.27,3.90),.185,h,dye('Ribbon','7A5492',K,rough=.85,cloth=110),(0,.55,.8));eyewear(ft,dye('Wire','7C5236',K,rough=.35),.118)
 for s in (-1,1):stud((s*.472,-.055,3.092),.022)
def plaits(K,ft,h,L):lashes(ft);hairline(h);mop(h,3.03,.03,top=.462,wide=1.03,comb=.009);locks(h,SWEEP);braids(h,dye('Ribbon','B0302C',K,rough=.85,cloth=110))
def helm(h_,lady=False,stache=0):
 def f(K,ft,h,L):
  if lady:lashes(ft);bob(h,.44)
  else:mop(h,3.07)
  locks(h,UNDER if lady else CUTS['fringe'])
  if stache:moustache(h,.84*stache,.95)
  tilt(add(hardhat,K,h_),int(lady))
 return f
def mum(K,ft,h,L):lashes(ft);mop(h,3.02,.03,top=.455,comb=.009);locks(h,UNDER);headscarf(K,'D6C7A8','A8322A')
def pathfinder(K,ft,h,L):moustache(h,.72,.7);mop(h,3.06);locks(h,CUTS['fringe']);tilt(add(straw_hat,K,'B98E48','A3442A'),1,-.15)
def doctor(K,ft,h,L):
 lashes(ft);bob(h,.45);locks(h,UNDER);n=add(cap,K,'D0C7B2','4E8A84');t=caster(pieces[sculpt.group][n]);egg((0,-.575,3.795),(.085,.018,.085),dye('Cap patch','D8CFBA',K,rough=.8),n=20);red_cross(0,-.597,3.795,1.05);tilt(n);eyewear(ft,dye('Wire','4A6E70',K,rough=.3),.108)
def boss(i):
 def f(K,ft,h,L):
  hat=[helm('C0602A'),blue,denim,helm('C39A2C'),helm('CDC6B4'),rose,None][i]
  if hat:hat(K,ft,h,L)
  else:mop(h,3.10,.12);locks(h,CUTS['short']);tilt(add(knit_cap,K,'2C4058','506678',None,metal),1)
  if i in (1,4):eyewear(ft,dye('Wire','2A2426',K,rough=.35))
  if i==0:moustache(h,.9,1.15)
  if i==5:jawline(h);moustache(h,.8,.9)
  if i==6:jawline(h)
  headset()
 return f
# The Red Scarves
def r0(K,ft,h,L):mop(h,3.10,.12);tilt(add(knit_cap,K,'24262C','3E3742',None,metal),1);mask(K,'2B2732',L)
def r1(K,ft,h,L):mop(h,3.07);locks(h,CUTS['short']);moustache(h,.95,1.1);tilt(add(hardhat,K,'C17A2A',True))
def r2(K,ft,h,L):
 lashes(ft);bob(h,.45);locks(h,UNDER);n=add(knit_cap,K,'3A5878','5C86A4',None,metal);pom(K,'D0C6B0');tilt(n);k=add(shades,ft,K,'8A5A2A','B4702A');pushed_up(k);braids(h,dye('Ribbon','A3241F',K,rough=.85,cloth=110))
def r3(K,ft,h,L):
 """Welder: the visor is down, two slots for the eyes."""
 tin=dye('Welding steel','53585F',K,rough=.5,metal=.4,cloth=40,wear=.4);strap=dye('Visor strap','3A2A24',K,rough=.6,cloth=60);brass=dye('Gilt','A87A36',K,rough=.4,metal=.7)
 mop(h,3.08);clay('Visor',(-.56,-.66,2.86),(.56,.16,3.86),.0092,lambda P:si(np.abs(ell(P,(0,.02,3.36),(.505,.585,.560)))-.018-.004*noise(*[p*6 for p in P],3),P[1]-.02+.30*(P[2]-3.3)**2,.02),tin)
 t=caster(pieces[sculpt.group][-1]);win=lambda x,z:np.maximum(np.abs(x)-.235,np.abs(z-3.245)-.088)
 clay('Window rim',(-.34,-.66,3.10),(.34,-.30,3.40),.0070,lambda P:np.sqrt(np.maximum(np.abs(win(P[0],P[2]))-.020,0)**2+np.maximum(np.abs(ell(P,(0,.02,3.36),(.505,.585,.560))-.018)-.012,0)**2)-.009,brass)
 clay('Window',(-.28,-.66,3.12),(.28,-.30,3.37),.0070,lambda P:np.maximum(win(P[0],P[2]),np.abs(ell(P,(0,.02,3.36),(.505,.585,.560))-.016)-.008),dye('Dark glass','16302E',K,rough=.08))
 for s in (-1,1):
  tube([(s*(.05+.03*k),front(t,s*(.05+.03*k),3.225,.016),3.225+.028*(k/4)) for k in range(5)],.011,mat('Visor glow '+str(s),'8FC7BC',.2),8,2)
  egg((s*.515,-.03,3.40),(.045,.065,.065),brass,n=16)
  for z in (3.10,3.39):egg((s*.285,front(t,s*.285,z,.008),z),(.017,.012,.017),brass,n=10)
 tube([(.520*sin(a),.03-.52*cos(a),3.44) for a in np.linspace(1.45,2*pi-1.45,17)],.030,strap,8,3)
def r4(K,ft,h,L):moustache(h,.9,1.);jawline(h);mop(h,3.07);locks(h,CUTS['side']);tilt(add(cap,K,'51504F','2E3540'));headset()
def r5(K,ft,h,L):
 lashes(ft);locks(h,UNDER);cloth=dye('Hood','7C5230',K,rough=.9,cloth=130);fur=dye('Fur','C4AE84',K,rough=.95,cloth=90);mop(h,3.05,.02,top=.44,comb=.008)
 clay('Hood',(-.64,-.40,2.70),(.64,.72,4.10),.0100,lambda P:si(ss(ell(P,(0,.075,3.40),(.560,.560,.620))-folds((np.arctan2(P[0],P[1]),P[2],P[1]),(2.5,2.0,2),.026,9),ell(P,(0,.02,3.36),(.480,.470,.520)),.02),-.215-P[1]-.10*np.abs(P[2]-3.4),.02),cloth)
 tube([(.470*sin(a),-.235-.035*cos(a)-.03*abs(sin(a)),3.395+.530*cos(a)) for a in np.linspace(-2.55,2.55,25)],.020,fur,8,2)
 clay('Fur rim',(-.66,-.44,2.78),(.66,-.06,4.12),.0080,lambda P:np.sqrt((np.hypot(P[0]/.505,(P[2]-3.395)/.560)-1)**2*.28+(P[1]+.245)**2)-.064-.030*np.abs(noise(P[0]*22,P[1]*22,P[2]*22,7))+(P[2]<2.90)*1.,fur)
def r6(K,ft,h,L):
 moustache(h,.72,.7);mop(h,3.05);locks(h,CUTS['fringe']);felt=dye('Felt','6A6032',K,rough=.95,cloth=120);trim_=dye('Cap band','43351F',K,rough=.8,cloth=100);n=len(pieces[sculpt.group])
 def f(P):
  x,y,z=P;q=np.hypot(x,(y-.02)*1.03);a=np.arctan2(x,-y);c=cone(P,(0,.02,3.62),(.03,.16,4.10),.43,.10)-folds((a,z,q),(2.5,3.0,2),.024,18);c=si(c,3.57-z,.03);lift=3.60+.24*np.maximum(q-.46,0)+.06*np.cos(2*a);b=np.sqrt(np.maximum(q-.630,0)**2+(z-lift)**2)-.020;return su(ss(b,q-.40,.01)*.9,c,.03)
 clay('Hunter hat',(-.70,-.70,3.44),(.70,.74,4.28),.0100,f,felt)
 clay('Hat band',(-.54,-.52,3.60),(.54,.56,3.80),.009,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],(P[1]-.035)*1.02)-.452+.28*(P[2]-3.69))-.010,0)**2+np.maximum(np.abs(P[2]-3.69)-.038,0)**2)-.015,trim_)
 quill=dye('Feather','A3241F',K,rough=.7);clay('Feather',(-.60,-.30,3.62),(-.30,.10,4.16),.0062,lambda P:chain((P[0],P[1]*2.6+.26,P[2]),[(-.430,0,3.68),(-.470,0,3.86),(-.440,0,4.08)],[.014,.052,.010],.03)*.5+.003*np.abs(np.sin(70*P[2]+40*P[0])),quill);tilt(n,1)
# The walkers
def teeth(K):
 m=mat('Tooth '+K,'C9BC92',.4)
 for k,x in enumerate((-.055,-.018,.020,.052)):box((x,-.395,3.066-.004*(k%2)),(.026,.022,.026),m,.005,(.1,0,.14*(k-1.5)))
 for k,x in enumerate((-.030,.034)):box((x,-.392,2.998),(.026,.022,.022),m,.005,(-.1,0,-.2*k))
 egg((.01,-.372,3.030),(.084,.030,.036),mat('Maw '+K,'241114',.6),n=18)
def seam(ft,K,pts):
 m=dye('Seam','3B2B2A',K,rough=.7);q=[(x,front(ft,x,z,.002),z) for x,z in pts];tube(q,.0055,m,7,3)
 for (x0,y0,z0),(x1,y1,z1) in zip(q,q[1:]):
  cx,cy,cz=(x0+x1)/2,(y0+y1)/2,(z0+z1)/2;dx,dz=(z1-z0),-(x1-x0);r=.030/max(.001,hypot(dx,dz));tube([(cx-dx*r,cy-.002,cz-dz*r),(cx,cy-.007,cz),(cx+dx*r,cy-.002,cz+dz*r)],.0048,m,6,2)
from math import hypot
def tufts(m,seed,n=9):
 """Thin, matted strands on a bare scalp."""
 rr=random.Random(seed)
 for k in range(n):
  a=-1.5+3.0*k/(n-1)+rr.uniform(-.1,.1);x,y=.34*sin(a),-.05-.27*cos(a)*.9;tube([(x*.12,y*.12+.10,3.865),(x*.55,y*.55+.02,3.850),(x*.95,y*.95,3.745-.03*abs(sin(a))),(x*1.18,y*1.28,3.60-.10*abs(sin(a))),(x*1.24+rr.uniform(-.04,.04),y*1.32,3.48-.14*abs(sin(a))-rr.uniform(0,.06))],[.040,.050,.048,.034,.006],m,8,4)
def z0(K,ft,h,L):teeth(K);mop(h,3.28,.16,top=.452,wide=.97,comb=.016);tufts(h,3);seam(ft,K,[(.235,3.47),(.20,3.42),(.235,3.375),(.215,3.33)])
def z1(K,ft,h,L):teeth(K);mop(h,3.06);tufts(h,5,7);tilt(add(knit_cap,K,'6A3532','4A3036',None,metal),0,-.02);seam(ft,K,[(-.33,3.13),(-.27,3.10),(-.21,3.11),(-.165,3.075)]);box((.25,-.498,3.60),(.11,.03,.08),dye('Patch','A98A58',K,rough=.9,cloth=120),.008,(.1,.3,.5))
def z2(K,ft,h,L):teeth(K);mop(h,3.16,.14,top=.458,wide=1.0,comb=.016);tufts(h,8,10);jawline(h);seam(ft,K,[(-.09,3.50),(-.04,3.53),(.02,3.51),(.07,3.54)])

def strands(m,seed,low=2.72,n=11):
 """Long wet hair hanging past the shoulders."""
 rr=random.Random(seed)
 for k in range(n):
  a=.62+(2*pi-1.24)*k/(n-1);x,y=.455*sin(a),.03-.43*cos(a);z=low+rr.uniform(-.10,.14);w=rr.uniform(.046,.066);tube([(x*.92,y*.92,3.62),(x*1.03,y*1.03,3.36),(x*1.05,y*1.05,3.10),(x*(.98+rr.uniform(-.05,.05)),y*1.0,.5*(z+3.04)),(x*.90+rr.uniform(-.03,.03),y*.92,z)],[w*.8,w,w,w*.8,.008],m,8,4)
def z3(K,ft,h,L):lashes(ft);teeth(K);mop(h,3.00,.03,top=.462,wide=1.02,comb=.014);locks(h,[([(.05,-.30,3.78),(-.12,-.41,3.64),(-.235,-.42,3.44),(-.265,-.40,3.20),(-.25,-.37,3.02)],[.085,.090,.072,.048,.008]),([(.08,-.30,3.78),(.24,-.36,3.64),(.35,-.30,3.46),(.40,-.22,3.24)],[.080,.076,.055,.010])]);strands(h,4);seam(ft,K,[(.17,3.10),(.22,3.08),(.27,3.10)])
def z4(K,ft,h,L):teeth(K);mop(h,3.10);jawline(h);tilt(add(hardhat,K,'A9782E',False),1,-.03);seam(ft,K,[(-.30,3.44),(-.25,3.46),(-.20,3.44)])
def z5(K,ft,h,L):teeth(K);scalp(pelt('8F9C86',K+' crown'));tufts(h,13,8);moustache(h,.95,1.05);seam(ft,K,[(.02,3.66),(.07,3.60),(.05,3.53),(.10,3.48)]);eyewear(ft,dye('Wire','4A4038',K,rough=.5))
def z6(K,ft,h,L):teeth(K);scalp(dye('Shaved','3A3436',K,rough=.8,cloth=90));crest(h);earring(K);seam(ft,K,[(-.235,3.49),(-.25,3.42),(-.235,3.35)])
def z7(K,ft,h,L):
 lashes(ft);teeth(K);hairline(h,3.61);mop(h,3.03,.03,top=.462,wide=1.03,comb=.014);locks(h,SWEEP);strands(h,8,2.96,7);knob((.11,.27,3.86),.160,h,dye('Ribbon','7A7266',K,rough=.85,cloth=110),(.3,.55,.8))
 m=dye('Bandage','B8AE94',K,rough=.95,cloth=130);clay('Bandage',(-.56,-.50,3.40),(.56,.60,3.72),.0085,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],(P[1]-.045)*1.04)-.462)-.006,0)**2+np.maximum(np.abs(P[2]-3.56-.10*P[0])-.052,0)**2)-.016-.006*np.abs(np.sin(60*(P[2]-.10*P[0]))),m);egg((.20,-.452,3.58),(.050,.014,.040),dye('Stain','4A2724',K,rough=.8),n=14)
def z8(K,ft,h,L):teeth(K);mop(h,3.05);tufts(h,21,7);tilt(add(straw_hat,K,'8C7446','5A3A34'),0,-.10);moustache(h,.8,.7)

HEADS={
 'VVy':('bronze',BLACK,dict(WOMAN,arch=.10,lift=.004,smile=.7),vy),'VHawk':('tea','B5792E',TOUGH,hawk),'VBeanie':('peach','2B1E1C',dict(TOUGH,wide=1.03),beanie),
 'VBlade':('peach','3A2A26',dict(TOUGH,beard=.5,smile=.5),blade),'VShade':('tea',BLACK,TOUGH,shade),'VFang':('bronze',BLACK,dict(TOUGH,jaw=.98,wide=.97),fang),'VPunk':('tea','9A2A26',dict(TOUGH,wide=1.02),punk),
 'VSun':('peach','4A2E22',KID,sun),'VDenim':('tea','2E201B',dict(MAN,cheek=1.04,smile=1.3),denim),'VRose':('peach','33221C',YOUTH,rose),'VBlue':('tea','2A1D1A',dict(YOUTH,cheek=1.05),blue),
 'VKnit':('peach','4A2A22',WOMAN,knit),'VBuns':('peach','3A2320',KID,buns),'VSilver':('bronze','A9A29A',dict(GRAN,tone=SKIN['tea'][0],blush=SKIN['tea'][1]),silver),'VBraids':('tea','33211F',dict(WOMAN,smile=1.5),plaits),
 'VAmber':('peach','3A2620',MAN,helm('C0602A',stache=1)),'VCloud':('tea','3A2320',WOMAN,helm('CDC6B4',True)),'VLime':('tea','221A1A',dict(MAN,beard=.6,cheek=1.05),helm('C39A2C')),
 'VHat0':('peach','3A2320',dict(WOMAN,cheek=1.07),mum),'VHat1':('tea','33221C',dict(MAN,beard=.1),pathfinder),'VHat3':('peach','2A1C1C',dict(WOMAN,smile=1.1),doctor),
 **{'M'+str(i):(['peach','tea','bronze'][i%3],[BLACK,'4A2E22','33221C'][i%3],dict([TOUGH,MAN][i%2],smile=[.8,1.1,.7,1.3,.8,.6,.5][i],beard=.35,open=.95),boss(i)) for i in range(7)},
 'R0':('tea','33221C',TOUGH,r0),'R1':('bronze',BLACK,dict(TOUGH,cheek=1.05),r1),'R2':('peach','552C2A',dict(WOMAN,arch=.14,lift=-.004,smile=.5),r2),'R3':('bronze',BLACK,TOUGH,r3),'R4':('tea','342A28',dict(TOUGH,wide=1.02),r4),'R5':('peach','7A3F2A',dict(WOMAN,arch=.14,lift=-.004,smile=.4),r5),'R6':('peach','73462F',dict(TOUGH,beard=.5,jaw=.96),r6),
 'Z0':('grey','39423A',DEAD,z0),'Z1':('grey','4A342C',dict(DEAD,wide=1.03,tone='86A08C'),z1),'Z2':('grey','7E7C6E',dict(DEAD,jaw=.94,tone='98A488'),z2),
 'Z3':('grey','2E2A2C',dict(DEAD,jaw=.93,cheek=.96,chin=.85,brow=.72,lash=1.2,tone='A3A88A'),z3),'Z4':('grey','3E3027',dict(DEAD,wide=1.05,jaw=1.05,tone='8C9A78'),z4),'Z5':('grey','9A9688',dict(DEAD,wide=.98,tone='9DA892'),z5),
 'Z6':('grey','7A4436',dict(DEAD,jaw=.97,tone='7F957F'),z6),'Z7':('grey','6A4A34',dict(DEAD,jaw=.94,cheek=.98,chin=.85,brow=.72,lash=1.2,tone='A8AA94'),z7),'Z8':('grey','55483A',dict(DEAD,cheek=.94,wide=1.02,tone='8A9468'),z8)}

# --- Clothes ---
SLIM=[(z,x,y,w*k,d*k) for (z,x,y,w,d),k in zip(COAT,[1.04,1.04,.95,.92,.94,.95,.94,.95,1])]
class Suit:
 """The pieces a coat is assembled from. `t` is the finished front, for pressing things on."""
 def __init__(s,K,main,trim,slim=False,tone='CB8F60',lapped=1):
  s.K,s.rows,s.slim=K,SLIM if slim else COAT,slim;sculpt.group='Coat '+K;s.main=dye('Cloth',main,K,rough=.9,cloth=130);s.trim=dye('Trim',trim,K,rough=.9,cloth=130)
  s.hide=dye('Saddle','4A2A1B',K,rough=.52,cloth=60,wear=.55);s.brass=dye('Gilt','B5873C',K,rough=.35,metal=.7);s.pale=dye('Thread','CFC6A6',K,rough=.8);hips(jean);neck(pelt(tone,K));s.t=coat(s.main,lapped,s.rows)
 def dye(s,name,h,**k):return dye(name,h,s.K,**{**dict(rough=.9,cloth=120),**k})
 def leather(s):
  for m in (s.main,):b=m.node_tree.nodes['Principled BSDF'].inputs;b['Roughness'].default_value=.46
 def collar(s,drop=2.34,m=None):
  for k in (-1,1):collar(m or s.trim,k,drop)
 def buttons(s,z=(1.72,1.90,2.08,2.26),x=0,m=None,r=.026):
  for v in z:stud((x,front(s.t,x,v)-.004,v),r,m or s.brass)
 def pocket(s,x,z,w=.110,h=.100,m=None,flap=None):
  o=panel('Pocket',(x-w-.05,-.62,z-h-.05),(x+w+.05,-.1,z+h+.06),m or s.main,rect(x,z,w,h),.034,.016,.016,.0088,15,s.rows);p=caster(o)
  if flap:panel('Flap',(x-w-.06,-.66,z+h*.1),(x+w+.06,-.1,z+h+.08),flap,rect(x,z+h*.72,w+.008,h*.34),.062,.013,0,.0088,18,s.rows);stud((x,front(p,x,z+h*.5)-.024,z+h*.50),.017,s.brass)
  else:stitches((x-w*.8,front(p,x-w*.7,z+h*.75,.001),z+h*.76),(x+w*.8,front(p,x+w*.7,z+h*.75,.001),z+h*.76),7,s.pale)
  return p
 def patch(s,x,z,m,w=.066,h=.050,lift=.034):
  return panel('Patch',(x-w-.03,-.62,z-h-.03),(x+w+.03,-.1,z+h+.03),m,rect(x,z,w,h),lift,.008,0,.0072,9,s.rows)
 def belt(s,m=None,z=1.620):
  k=1.04 if s.slim else 1;tube([(.578*k*sin(a),.004-.412*k*cos(a),z) for a in [2*pi*i/44 for i in range(44)]],.040,m or s.hide,12,2,True);buckle(0,-.455*k,z,.140,.112)
 def vest(s,m,zip_=True,lift=.034):
  hole=lambda x,z:np.maximum(np.maximum(np.abs(x)-np.interp(z,[1.60,2.05,2.30,2.50],[.50,.46,.36,.28]).astype('f4'),.026-np.abs(x)),np.abs(z-2.06)-.440)
  o=panel('Vest',(-.60,-.56,1.56),(.60,.20,2.56),m,hole,lift,.020,0,seed=21,rows=s.rows,edge=.03)
  clay('Vest back',(-.54,.1,1.58),(.54,.6,2.56),.0115,lambda P:si(np.abs(shell(P,0,s.rows)-lift)-.022,np.maximum(np.abs(P[0])-.40,np.abs(P[2]-2.07)-.44),.04)+(P[1]<.14)*1.,m);return caster(o)
 def pack(s,main,flap,roll=None):
  """Rucksack with a lid, side pockets and straps down the front."""
  m=s.dye('Pack',main);f=s.dye('Pack lid',flap)
  clay('Pack',(-.44,.24,1.60),(.44,.90,2.52),.0125,lambda P:np.sqrt(sum(np.maximum(np.abs(p-c)-h,0)**2 for p,c,h in zip(P,(0,.50,2.02),(.205,.090,.235))))-.120-folds(P,(2.5,2.5,5),.022,8),m)
  clay('Pack lid',(-.40,.26,2.20),(.40,.92,2.62),.0115,lambda P:np.sqrt(sum(np.maximum(np.abs(p-c)-h,0)**2 for p,c,h in zip(P,(0,.52,2.395),(.235,.135,.030))))-.078-folds(P,(3,3,3),.014,9),f)
  for k in (-1,1):clay('Side pocket',(min(k*.26,k*.52),.34,1.68),(max(k*.26,k*.52),.68,2.06),.0115,lambda P:ell(P,(k*.375,.505,1.87),(.085,.125,.155)),f);tube([(k*.14,.735,2.36),(k*.14,.740,2.20),(k*.14,.735,2.06)],.022,s.hide,8,3);egg((k*.14,.765,2.16),(.032,.014,.028),s.brass,n=12)
  if roll:
   r=s.dye('Bedroll',roll);clay('Bedroll',(-.52,.36,2.44),(.52,.76,2.82),.0115,lambda P:np.maximum(np.hypot(P[1]-.56,P[2]-2.62)-.135+.012*np.sin(2.2*np.arctan2(P[1]-.56,P[2]-2.62)+34*np.hypot(P[1]-.56,P[2]-2.62)),np.abs(P[0])-.44)*.9,r)
   for k in (-1,1):tube([(k*.25,.56+.145*cos(a),2.62+.145*sin(a)) for a in [2*pi*i/20 for i in range(20)]],.018,s.hide,8,2,True)
  for k in (-1,1):tube([(k*.300,front(s.t,k*.300,1.86,.014),1.86),(k*.300,front(s.t,k*.300,2.10,.026),2.10),(k*.315,front(s.t,k*.315,2.34,.026),2.34),(k*.330,-.225,2.580),(k*.340,-.02,2.690),(k*.315,.20,2.62),(k*.26,.42,2.48)],.036,s.hide,12,6);buckle(k*.300,front(s.t,k*.300,2.14,.060),2.14,.096,.084)
 def satchel(s,m,cross=False):
  """A flat bag on the left hip under a strap from the right shoulder."""
  b=s.dye('Satchel',m,rough=.6,cloth=60,wear=.5);tube([(-.345,.10,2.690),(-.365,-.06,2.705),(-.290,-.275,2.55)]+[(x,front(s.t,x,z,.028),z) for x,z in [(-.20,2.38),(-.05,2.18),(.11,1.99),(.27,1.83)]]+[(.45,-.290,1.70),(.575,-.08,1.68)],.028,s.hide,10,5)
  clay('Satchel',(.38,-.28,1.26),(.78,.30,1.74),.0110,lambda P:np.sqrt(sum(np.maximum(np.abs(p-c)-h,0)**2 for p,c,h in zip(P,(.560,.0,1.50),(.030,.150,.110))))-.052,b)
  clay('Satchel flap',(.44,-.28,1.44),(.80,.30,1.78),.0105,lambda P:np.sqrt(sum(np.maximum(np.abs(p-c)-h,0)**2 for p,c,h in zip(P,(.578,.0,1.595),(.034,.166,.046))))-.050,s.trim if not cross else s.pale)
  if cross:red_cross_side(.665,0,1.595)
  else:egg((.667,0,1.535),(.012,.030,.026),s.brass,n=12)
 def tape(s,z,m,h=.030,lift=.022):
  clay('Tape',(-.60,-.46,z-.06),(.60,.46,z+.06),.0105,lambda P:si(np.abs(shell(P,0,s.rows)-lift)-.009,np.abs(P[2]-z)-h,.008),m)
def red_cross_side(x,y,z):
 m=mat('Cross red side','A3261F',.8,0,100)
 for a,b in ((.034,.100),(.100,.034)):box((x,y,z),(.016,a,b),m,.005)
def fur_collar(s,h):
 m=s.dye('Fur',h,rough=.95,cloth=90);clay('Fur collar',(-.58,-.52,2.44),(.58,.52,2.98),.0092,lambda P:np.sqrt(((np.hypot(P[0]/.385,(P[1]-.01)/.315)-1)*.345)**2*.9+(P[2]-2.715-.10*P[1])**2)-.098-.034*np.abs(noise(P[0]*20,P[1]*20,P[2]*20,7))-.010*noise(*[p*6 for p in P],3)+.010,m)
def spikes(s,n=3):
 for k in (-1,1):
  box((k*.430,0,2.612),(.190,.200,.030),s.hide,.012,(0,k*.50,0))
  for i in range(n):
   x,y=k*(.395+.035*(i%2)),-.062+.062*i;clay('Spike',(x-.06,y-.05,2.58),(x+.06,y+.05,2.78),.0060,lambda P:cone(P,(x,y,2.630),(x+k*.026,y,2.725),.026,.003),s.brass)
def chain_(s,pend):
 pts=[(x,2.50-1.05*max(0,.20-abs(x))) for x in np.linspace(-.215,.215,15)]
 for x,z in pts:egg((x,front(s.t,x,z,.020),z),(.019,.014,.019),s.brass,n=10)
 if pend:y=front(s.t,0,2.25,.030);box((0,y,2.245),(.070,.022,.070),s.brass,.007,(0,pi/4,0));egg((0,y-.014,2.245),(.018,.010,.018),mat('Ruby '+s.K,'8E1A26',.15),n=12)
def shells_(s,m):
 """A bandolier of cartridges, right shoulder to left hip."""
 f=lambda x,z:front(s.t,x,z,.026);pts=[(-.200,2.42),(-.06,2.24),(.09,2.06),(.24,1.89),(.35,1.78)];q=[(-.345,.10,2.700),(-.365,-.06,2.715),(-.285,-.275,2.57)]+[(x,f(x,z),z) for x,z in pts]+[(.47,-.280,1.70),(.570,-.06,1.645)]
 tube(q,.036,s.hide,10,5)
 for k in range(11):
  t=k/10;x=-.215+.56*t;z=2.44-.665*t;y=f(x,z)-.040;n=Vector((.76,0,.65))
  tube([(x-n.x*.040,y,z-n.z*.040),(x+n.x*.018,y-.003,z+n.z*.018)],.0165,mat('Shell case '+s.K+str(k),m,.5),8,1);tube([(x+n.x*.018,y-.003,z+n.z*.018),(x+n.x*.040,y-.003,z+n.z*.040)],.0172,s.brass,8,1)
def zipper(s,lift=.006):
 tube([(0,front(s.t,0,z,lift),z) for z in np.linspace(1.56,2.46,12)],.0125,s.brass,8,3);tube([(0,front(s.t,0,2.38)-.018,2.38),(.004,front(s.t,0,2.35)-.030,2.335),(0,front(s.t,0,2.31)-.026,2.300)],[.010,.012,.015],s.hide,8,3)
def scarf(s,a,b=None,seed=3):
 k=.96 if s.slim else 1;clay('Wrap low',(-.56,-.5,2.50),(.56,.48,2.9),.0110,wrap(2.690,.345*k,.292*k,.104,.045,seed,2),s.dye('Scarf',a))
 clay('Wrap high',(-.56,-.5,2.56),(.56,.48,3.0),.0110,wrap(2.785,.350*k,.288*k,.096,-.050,seed+2,-2),s.dye('Scarf light',b or a))
def knit_body(s,n=34):
 """Cable-knit cardigan: ribs pressed into the coat."""
 pass

def leather():s=Suit('Leather','2C2A30','5E3F38',lapped=0);s.leather();scarf(s,'4A2A2E','3A2428');s.collar(2.20);zipper(s);spikes(s);chain_(s,False);s.pocket(-.27,1.78,.10,.070,flap=s.trim);s.pocket(.27,1.78,.10,.070,flap=s.trim);s.belt();return s
def ox():s=Suit('Ox','6E2A2B','3E2428');s.leather();scarf(s,'2F2A2E','3B3236');s.collar(2.26);shells_(s,'8E2A22');s.buttons();s.belt();spikes(s,1);return s
def chief():
 s=Suit('Chief','8A2230','33202C',True,'B5784C');fur_collar(s,'2A2026')
 for k in (-1,1):s.buttons((1.80,1.98,2.16,2.34),k*.115)
 chain_(s,True);s.pocket(-.28,1.76,.085,.060,flap=s.trim);s.pocket(.28,1.76,.085,.060,flap=s.trim);s.belt();return s
def apron():
 s=Suit('Apron','8E4230','B98748',True,'DDA27C');cream=s.dye('Apron','C9BC9E');scarf(s,'B98748','C79A56');bib=lambda x,z:np.maximum(np.abs(x)-np.interp(z,[1.50,1.98,2.10,2.34],[.43,.40,.265,.225]).astype('f4'),np.abs(z-1.915)-.420)
 o=panel('Bib',(-.56,-.52,1.44),(.56,.20,2.40),cream,bib,.034,.018,seed=8,rows=s.rows);b=caster(o)
 for k in (-1,1):tube([(k*.195,front(b,k*.195,2.28,.006),2.28),(k*.265,-.320,2.43),(k*.310,-.235,2.59),(k*.315,.02,2.680),(k*.28,.24,2.54),(k*.20,.35,2.20),(k*.12,.375,1.99)],.030,cream,10,6);stud((k*.195,front(b,k*.195,2.285,.028),2.285),.030)
 tube([(.545*sin(a),.014-.392*cos(a),2.00) for a in [2*pi*k/40 for k in range(40)]],.020,cream,8,2,True)
 o=panel('Apron pocket',(-.30,-.60,1.56),(.30,-.1,1.90),s.trim,rect(0,1.720,.210,.115),.066,.018,.014,.0085,12,s.rows);p=caster(o);stitches((-.18,front(p,-.16,1.812,.001),1.812),(.18,front(p,.16,1.812,.001),1.812),13,s.pale)
 return s
def indigo():
 s=Suit('Indigo','3A4F78','26344C');scarf(s,'B08A50','A37A42');v=s.vest(s.trim);o=s.pocket(-.27,1.80,.105,.090,s.trim);s.pocket(.27,1.80,.105,.090,s.trim);s.t=v
 for x,z in ((-.045,2.34),(-.045,2.16),(-.045,1.98)):stud((x-.015,front(v,x,z)-.006,z),.022,s.brass)
 s.patch(.19,2.245,s.dye('Name tape','B9924A'),.075,.030,.066);tube([(-.30,front(o,-.28,1.86)-.01,1.84),(-.30,front(o,-.28,1.86)-.014,1.96),(-.298,front(o,-.28,1.86)-.014,2.02)],[.014,.016,.020],s.hide,8,3);return s
def honey():
 """A child's raincoat with toggles."""
 s=Suit('Honey','BE842C','B25A2A',True,'DDA27C');scarf(s,'B25A2A','C0703A')
 for z in (1.76,1.98,2.20):
  y=front(s.t,.02,z)-.018;tube([(-.085,y+.010,z),(0,y-.006,z+.010),(.085,y+.010,z)],.0105,s.pale,7,3);tube([(-.050,y-.014,z+.004),(.050,y-.014,z+.004)],.017,s.hide,8,1)
 s.pocket(-.26,1.72,.095,.085,s.trim);s.pocket(.26,1.72,.095,.085,s.trim);return s
def sky():
 s=Suit('Sky','3E86A4','2F4C78',lapped=0);scarf(s,'2F4C78','3B5C8C')
 for z in (2.02,2.16):s.tape(z,s.dye('Stripe'+str(z),'CDC4AC'),.028)
 zipper(s,.030);o=panel('Front pocket',(-.38,-.62,1.58),(.38,-.1,1.90),s.main,lambda x,z:np.maximum(np.abs(x)+.55*np.maximum(z-1.72,0)-.28,np.abs(z-1.735)-.115),.034,.018,.018,.0088,11);p=caster(o);stitches((-.17,front(p,-.17,1.825,.001),1.828),(.17,front(p,.17,1.825,.001),1.828),12,s.pale);return s
def hike():
 s=Suit('Hike','4A5C40','2E4238');kerchief(s.dye('Kerchief','B5762E'),.10,7);s.collar(2.40);s.buttons((1.72,1.92,2.12));s.pack('7C5236','A67B48','6A6B45');s.pocket(-.13,2.02,.085,.075,flap=s.trim);s.pocket(.13,1.80,.085,.075,flap=s.trim)
 rope=s.dye('Rope','B9995E',rough=.8)
 for k in range(3):tube([(.545+.030*k+.012*sin(3*a),.02+.10*sin(a)*(1+.1*k),1.58+.155*cos(a)*(1+.05*k)) for a in [2*pi*i/24 for i in range(24)]],.0155,rope,8,2,True)
 return s
def clay_():s=Suit('Clay','A35A38','6A3A28');scarf(s,'D0B680','BFA268');s.buttons();s.pack('6A4630','8C6038','50604A');s.pocket(-.26,1.76,.095,.085,flap=s.trim);s.pocket(.26,1.76,.095,.085,flap=s.trim);return s
def lilac():
 """Hand-knitted cardigan: ribs run down the front, a bright felt flower on the chest."""
 s=Suit('Lilac','7E5A98','56436E',True,'CB8F60');scarf(s,'C7A36A','D0B27C');wool=s.dye('Wool','7E5A98',rough=.95)
 clay('Cardigan',(-.60,-.48,1.44),(.60,.46,2.62),.0098,lambda P:(lambda a:si(shell(P,0,s.rows)-.022-.016*np.abs(np.cos(17*a))**.6*(.75+.25*np.abs(np.sin(P[2]/.020))),np.maximum(np.maximum(1.475-P[2],P[2]-2.56),(.026-np.abs(P[0]))*(P[1]<0)),.014))(np.arctan2(P[0],-P[1]))*.85,wool)
 for z in (1.66,1.84,2.02,2.20,2.38):stud((-.070,front(s.t,-.070,z)-.050,z),.024,s.pale)
 for k in (-1,1):o=panel('Knit pocket',(k*.26-.16,-.62,1.56),(k*.26+.16,-.1,1.86),s.trim,rect(k*.26,1.715,.100,.090),.052,.018,.012,.0088,12,s.rows)
 f=s.dye('Felt petal','C4583E');y=front(s.t,.22,2.27)-.056
 for k in range(6):a=k*pi/3;egg((.22+.040*sin(a),y,2.27+.040*cos(a)),(.027,.012,.027),f,n=12)
 egg((.22,y-.012,2.27),(.021,.012,.021),s.dye('Felt eye','C79A3E'),n=12);return s
def mint():s=Suit('Mint','2F7264','1F4A46');scarf(s,'C08A3E','B0763A');s.buttons();s.satchel('6E4528');s.pocket(-.25,1.78,.100,.090,flap=s.trim);s.patch(.20,2.27,s.pale,.060,.045);return s
def linen():
 s=Suit('Linen','C4BBA5','4A8880',True,'DDA27C');scarf(s,'4A8880','5A9A90');s.collar(2.28,s.main);s.buttons((1.68,1.84,2.00,2.16));o=s.pocket(-.25,1.75,.100,.090);s.pocket(.25,1.75,.100,.090);p=s.pocket(-.21,2.18,.085,.078);red_cross(-.21,front(p,-.21,2.165)-.008,2.165,.82,-.25)
 cord=s.dye('Stethoscope','2C3438',rough=.4,cloth=0);tube([(-.16,-.40,2.66),(-.20,front(s.t,-.20,2.46,.050),2.46),(-.10,front(s.t,-.10,2.30,.050),2.30),(.02,front(s.t,.02,2.24,.048),2.24),(.14,front(s.t,.14,2.30,.050),2.30),(.20,front(s.t,.20,2.46,.050),2.46),(.17,-.40,2.66)],.015,cord,9,5);tube([(.02,front(s.t,.02,2.24,.048),2.24),(.05,front(s.t,.05,2.10,.044),2.10),(.10,front(s.t,.10,1.99,.044),1.99)],.013,cord,9,5);egg((.104,front(s.t,.10,1.965,.050),1.965),(.042,.018,.042),metal,n=18);return s
def medic():
 s=Suit('Medic','4C938A','295A60',True,'CB8F60');scarf(s,'C9C0AA','D2CAB6');s.buttons();s.satchel('B9B09A',True);p=s.patch(.19,2.25,s.pale,.072,.066);red_cross(.19,front(caster(p),.19,2.25)-.006,2.25,.85,.22);s.pocket(-.25,1.76,.100,.090,flap=s.trim);return s
def rescue():
 s=Suit('Rescue','B85428','6A2E28');kerchief(s.dye('Kerchief','2F4A50'),0,8);s.collar(2.38);glow=s.dye('Reflective','D0C27E',rough=.5);zipper(s,.030)
 for z in (1.76,2.06):s.tape(z,glow,.032)
 web=s.dye('Harness','2E3A44')
 for k in (-1,1):tube([(k*.215,front(s.t,k*.215,z,.040),z) for z in (1.62,1.80,2.00,2.20,2.38)]+[(k*.300,-.255,2.56),(k*.330,-.02,2.690),(k*.29,.24,2.55),(k*.20,.37,2.20),(k*.12,.40,1.70)],.030,web,10,5);buckle(k*.215,front(s.t,k*.215,2.20,.070),2.20,.084,.072)
 s.belt(web);tube([(.245+.040*cos(a),-.478,1.545+.062*sin(a)) for a in [2*pi*k/18 for k in range(18)]],.013,metal,8,2,True);return s
def storm():
 s=Suit('Storm','33526A','1E3040');kerchief(s.dye('Kerchief','2C7C80'),-.10,9);s.collar(2.40);v=s.vest(s.trim,lift=.040);s.pocket(-.27,1.82,.108,.100,s.trim,s.main);s.pocket(.27,1.82,.108,.100,s.trim,s.main);s.patch(-.19,2.265,s.dye('Name tape','B9924A'),.080,.030,.072);chevrons((-.19,front(v,-.19,2.265)-.040,2.262),1,s.trim)
 y=front(v,.20,2.27)-.040;box((.205,y,2.270),(.088,.060,.150),rubber,.016);box((.205,y-.028,2.290),(.064,.014,.050),dial,.005);tube([(.230,y,2.33),(.230,y,2.43),(.232,y+.01,2.50)],[.012,.008,.007],black,8);s.belt()
 for k in (-1,1):box((k*.415,.0,2.628),(.155,.080,.022),s.trim,.009,(0,k*.52,0));chevrons((k*.415,-.045,2.625),2,s.brass)
 return s

def red(s,seed=6,at=0):
 """Every Red Scarf wears one."""
 m=s.dye('Red scarf','9E2320',rough=.88);clay('Wrap low',(-.56,-.5,2.50),(.56,.48,2.9),.0110,wrap(2.680,.350,.296,.104,.045,seed,2),s.dye('Red scarf deep','6E1A1C',rough=.9));kerchief(m,at,seed)
def raid0():s=Suit('R0','2F3540','43444E');red(s);v=s.vest(s.dye('Plates','3F4440'),lift=.042);[s.pocket(k*.24,1.84,.105,.115,s.trim,s.dye('Flap cloth '+str(k),'2A2D33')) for k in (-1,1)];s.belt();return s
def raid1():s=Suit('R1','A85E28','5E3228',tone='B5784C');red(s,7,.12);s.buttons();s.pack('50302A','6A3A28');s.pocket(-.13,1.80,.085,.080,flap=s.trim);return s
def raid2():s=Suit('R2','3A6458','2A4844',True,'DDA27C');red(s,8,-.1);s.buttons();s.pack('38504C','6A4630','7C6A48');s.pocket(.13,1.80,.085,.080,flap=s.trim);return s
def raid3():
 s=Suit('R3','5A5652','3A3440',tone='B5784C');s.leather();red(s,9);bib=lambda x,z:np.maximum(np.abs(x)-.36,np.abs(z-1.86)-.36);panel('Welding apron',(-.52,-.54,1.46),(.52,.20,2.28),s.hide,bib,.036,.020,seed=7)
 for k in (-1,1):
  g=s.dye('Gas bottle '+str(k),['8A3A2A','4F6A62'][k>0],rough=.45,cloth=40);clay('Gas bottle',(k*.19-.16,.34,1.52),(k*.19+.16,.68,2.72),.0120,lambda P:cone(P,(k*.19,.51,1.70),(k*.19,.51,2.42),.138,.138)-.0,g);tube([(k*.19,.51,2.53),(k*.19,.51,2.66)],.040,s.brass,10,1);tube([(k*.19+.055*cos(a),.51+.055*sin(a),2.66) for a in [2*pi*i/16 for i in range(16)]],.014,metal,8,2,True)
 for z in (1.86,2.26):tube([(.345*signed(sin(a),.6),.47-.205*signed(cos(a),.6),z) for a in [2*pi*k/36 for k in range(36)]],.022,s.hide,8,2,True)
 tube([(.19,.51,2.66),(.30,.38,2.76),(.42,.10,2.74),(.43,-.16,2.56),(.38,-.34,2.30),(.40,-.40,2.02),(.47,-.33,1.78)],.018,s.dye('Gas hose','8E2A22',rough=.5,cloth=40),9,6);return s
def raid4():
 s=Suit('R4','54586A','2E3446');red(s,5,-.12);s.buttons();s.pack('3E4440','33383A');tube([(-.34,.58,2.48),(-.345,.58,3.0),(-.35,.60,3.62)],[.016,.011,.007],black,8,4);egg((-.35,.60,3.63),(.020,.020,.020),s.brass,n=10);tube([(.20,.62,2.50),(.34,.40,2.74),(.40,.05,2.76),(.36,-.22,2.62)],.013,black,8,5);s.pocket(.13,1.80,.085,.080,flap=s.trim);return s
def raid5():s=Suit('R5','86593A','B89E72',True,'DDA27C');fur_collar(s,'B89E72');m=s.dye('Red scarf','9E2320',rough=.88);kerchief(m,.1,8);s.buttons();s.satchel('5A3A28');s.tape(1.53,s.dye('Fur hem','B89E72',rough=.95),.050,.030);return s
def raid6():
 s=Suit('R6','6E6636','46392A');red(s,4,.1);s.buttons();q=s.dye('Quiver','5A3626',rough=.55,cloth=60,wear=.5);clay('Quiver',(-.36,.30,1.60),(.46,.70,2.72),.0115,lambda P:ss(cone(P,(-.14,.49,1.78),(.20,.50,2.54),.098,.118),cone(P,(.16,.50,2.46),(.28,.50,2.72),.085,.090),.01),q)
 for k in range(5):
  a=k*1.25;x,y=.225+.042*cos(a),.50+.042*sin(a);tube([(x-.02,y,2.50),(x+.10,y,2.80+.03*(k%2))],.0095,s.hide,7,1)
  for u in (-1,1):box((x+.088+.018*u*.9,y,2.765+.03*(k%2)-.008*u),(.026,.008,.105),s.dye('Fletch '+str(k)+str(u),['A3241F','B99A4A'][k%2],rough=.8),.003,(0,.38,0))
 tube([(-.345,.10,2.700),(-.365,-.06,2.715),(-.285,-.275,2.57)]+[(x,front(s.t,x,z,.026),z) for x,z in [(-.200,2.42),(-.06,2.24),(.09,2.06),(.24,1.89),(.35,1.78)]]+[(.47,-.280,1.70),(.570,-.06,1.645)],.028,s.hide,10,5);s.pocket(-.25,1.78,.100,.085,flap=s.trim);return s

def rags(s,seed):
 """Torn hem, and old dark stains pressed into the cloth."""
 rr=random.Random(seed)
 for k in range(13):
  a=2*pi*k/13+rr.uniform(-.12,.12);l=rr.uniform(.06,.22);w=rr.uniform(.05,.085);x,y=.556*sin(a),.004-.376*cos(a);tube([(x,y,1.56),(x*1.02,y*1.02,1.50-.35*l),(x*1.01+rr.uniform(-.02,.02),y*1.0,1.47-l)],[w,w*.8,.008],s.main if k%3 else s.trim,8,3)
 m=s.dye('Stain','3A2522',rough=.7)
 for k in range(3):
  x,z=rr.uniform(-.3,.3),rr.uniform(1.75,2.35);panel('Stain',(x-.16,-.56,z-.18),(x+.16,-.1,z+.16),m,lambda u,v:(np.hypot(u-x,(v-z)*.8)-.065-.045*noise(u*16,v*16,u*0,seed+k)),.012,.008,0,.0085,seed+k,s.rows,.006)
def tear(s,x,z,skin_):panel('Tear',(x-.14,-.56,z-.10),(x+.14,-.1,z+.10),skin_,lambda u,v:np.abs((v-z)-.35*(u-x))-.030*(1-((u-x)/.12)**2),.008,.006,0,.0070,4,s.rows,.004)
def walk0():s=Suit('Z0','56603F','2E3E38',tone='93A37A');rags(s,3);s.collar(2.36);s.buttons((1.74,2.14));s.pocket(.24,2.12,.085,.080);tear(s,-.16,2.16,s.dye('Dead skin','7E8C66',rough=.6));return s
def walk1():
 s=Suit('Z1','7C4438','43303A',tone='86A08C');rags(s,5);v=s.vest(s.dye('Waistcoat','6E5840'),lift=.030);s.t=v;s.buttons((1.80,2.00),-.045);s.collar(2.30);tear(s,.0,2.46,s.dye('Dead skin','7E8C66',rough=.6));return s
def walk2():
 s=Suit('Z2','46647A','2C343E',tone='98A488');rags(s,9);s.collar(2.40);tie=s.dye('Tie','6E2A30');tube([(0,front(s.t,0,2.58,.030),2.58),(-.012,front(s.t,0,2.40,.030),2.40),(.020,front(s.t,.02,2.12,.030),2.12),(.055,front(s.t,.05,1.88,.032),1.88),(.085,front(s.t,.08,1.74,.030),1.74)],[.030,.034,.046,.058,.006],tie,10,4);egg((0,front(s.t,0,2.58,.040),2.585),(.046,.034,.040),tie,n=14);s.buttons((1.76,1.98),-.05,s.pale,.018);s.patch(-.22,2.18,s.pale,.070,.026);return s
def dead(s):return s.dye('Dead skin','7E8C66',rough=.6)
def walk3():
 s=Suit('Z3','7E6A48','5C3E42',True,tone='A3A88A');rags(s,14);s.collar(2.34);s.buttons((1.80,1.98,2.16),0,s.pale);s.tape(1.66,s.trim,.040);dot=s.dye('Print','B59E74')
 for k in range(16):x,z=-.30+.20*(k%4)+.09*(k//4%2),1.78+.17*(k//4);egg((x,front(s.t,x,z,.004),z),(.020,.006,.020),dot,n=10)
 tear(s,.17,2.20,dead(s));return s
def walk4():
 s=Suit('Z4','4B5A66','36424C',tone='8C9A78');rags(s,21);v=s.vest(s.dye('Work vest','B0602A'),lift=.036);glow=s.dye('Reflective','B9AD78',rough=.5)
 for z in (1.84,2.14):s.tape(z,glow,.030,.050)
 s.t=v;s.belt();tear(s,-.25,2.30,dead(s));return s
def walk5():
 s=Suit('Z5','6B4A42','8A7A58',tone='9DA892');rags(s,33);s.collar(2.30);wool=s.dye('Wool','6B4A42',rough=.95)
 clay('Cardigan',(-.60,-.48,1.50),(.60,.46,2.56),.0105,lambda P:(lambda a:si(shell(P,0,s.rows)-.020-.014*np.abs(np.cos(15*a))**.6,np.maximum(np.maximum(1.53-P[2],P[2]-2.50),(.040-np.abs(P[0]))*(P[1]<0)),.02))(np.arctan2(P[0],-P[1])),wool)
 for z in (1.74,1.94,2.34):stud((-.075,front(s.t,-.075,z)-.046,z),.024,s.hide)
 return s
def walk6():s=Suit('Z6','34343A','4E3436',lapped=0,tone='7F957F');s.leather();rags(s,40);s.collar(2.20);zipper(s);spikes(s,2);s.belt();tear(s,.20,2.14,dead(s));return s
def walk7():
 s=Suit('Z7','A8A48E','7C8A84',True,tone='A8AA94');rags(s,52);s.collar(2.28,s.main);s.buttons((1.70,1.88,2.06),0,s.trim);p=s.pocket(-.21,2.18,.085,.078);red_cross(-.21,front(p,-.21,2.165)-.008,2.165,.82,-.25);s.pocket(.25,1.75,.100,.090);tear(s,.22,2.24,dead(s));return s
def walk8():
 s=Suit('Z8','74705A','4A3A30',tone='8A9468');rags(s,61);bib=lambda x,z:np.maximum(np.abs(x)-np.interp(z,[1.50,1.98,2.10,2.34],[.45,.42,.265,.225]).astype('f4'),np.abs(z-1.915)-.420);den=s.dye('Overalls','3C5068')
 b=caster(panel('Bib',(-.58,-.54,1.44),(.58,.20,2.40),den,bib,.034,.018,seed=8,rows=s.rows))
 for k in (-1,1):tube([(k*.195,front(b,k*.195,2.28,.006),2.28),(k*.265,-.320,2.43),(k*.310,-.235,2.59),(k*.315,.02,2.680),(k*.28,.24,2.54),(k*.20,.35,2.20)],.032,den,10,6);stud((k*.195,front(b,k*.195,2.285,.028),2.285),.024,s.brass)
 return s
COATS=dict(Leather=leather,Ox=ox,Chief=chief,Apron=apron,Indigo=indigo,Honey=honey,Sky=sky,Hike=hike,Clay=clay_,Lilac=lilac,Mint=mint,Linen=linen,Medic=medic,Rescue=rescue,Storm=storm,
 R0=raid0,R1=raid1,R2=raid2,R3=raid3,R4=raid4,R5=raid5,R6=raid6,Z0=walk0,Z1=walk1,Z2=walk2,Z3=walk3,Z4=walk4,Z5=walk5,Z6=walk6,Z7=walk7,Z8=walk8)
# Who wears what most often, for the preview
PAIR=dict(VVy='Chief',VHawk='Leather',VBeanie='Ox',VBlade='Ox',VShade='Leather',VFang='Leather',VPunk='Leather',VSun='Sky',VDenim='Indigo',VRose='Sky',VBlue='Mint',VKnit='Lilac',VBuns='Honey',VSilver='Lilac',VBraids='Medic',VAmber='Storm',VCloud='Rescue',VLime='Rescue',VHat0='Apron',VHat1='Hike',VHat3='Linen')
worn_by=lambda K:PAIR.get(K,'Storm' if K[0]=='M' else K)

asked=[a for a in sys.argv[sys.argv.index('--')+1:] if a in HEADS or 'V'+a in HEADS or a in COATS]
heads=[h for h in HEADS if not asked or h in asked or h[1:] in asked]
coats=[c for c in COATS if not asked or c in asked or c in map(worn_by,heads)]
suits={c:COATS[c]() for c in coats};print('COATS',flush=True)
for h in heads:head(h,*HEADS[h]);print('SCULPTED',h,flush=True)
nodes=assemble()
for o in nodes.values():o.hide_render=True
def place(h,x,z,turn,low=.040):
 made=[]
 for k,dz in (('Head '+h,-low),('Coat '+worn_by(h),0)):
  o=nodes[k].copy();scene.collection.objects.link(o);o.hide_render=False;o.location=(x,0,z+dz);o.rotation_euler=(0,0,turn);made.append(o)
 return made
if 'look' in sys.argv:
 n=min(7,len(heads));rows=-(-len(heads)//n);H=3.1;cam,aim=studio(300*n,int(300*rows*H/1.9),40)
 for k,h in enumerate(heads):place(h,(k%n-(n-1)/2)*1.9,-(k//n)*H,.32 if 'back' not in sys.argv else 2.6)
 mid=2.85-(rows-1)*H/2;cam.location=(0,-12,mid+.6);aim(cam,(0,0,mid));cam.data.ortho_scale=max(1.9*n,rows*H)
 for o in scene.objects:
  if o.type=='LIGHT':o.location.z+=mid-2.85;o.data.energy*=max(1,rows*.9);o.location.x*=1.6;o.location.y*=1.5
 scene.render.film_transparent=False;scene.render.image_settings.file_format='PNG';scene.render.filepath=os.getcwd()+'/folk.png';bpy.ops.render.render(write_still=True);sys.exit()

import mobile
mobile.CLOSE=True
dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
for name,test in (('folk',lambda k:k[0] not in 'RZ' or k=='Rescue'),('foes',lambda k:k[0] in 'RZ' and k!='Rescue')):
 pack={}
 for h in filter(test,heads):
  pack['npcClayHead'+h]=bake(parts('Head '+h,4000,up()))
  pack['npcClayLiteHead'+h]=bake(parts('Head '+h,700,up(),8))
  if 'Lids '+h in nodes:pack['npcClayLids'+h]=bake(parts('Lids '+h,360,up()))
 for c in filter(test,coats):s=suits[c];pack['npcClayCoat'+c]=bake(parts('Coat '+c,3600,stand));pack['npcClayLiteCoat'+c]=bake(parts('Coat '+c,560,stand,8));sleeves(pack,c,s.main.name,s.trim.name,.90 if s.slim else .96)
 if pack:mobile.pack(dest/(name+'-cast.bin.gz'),pack)
