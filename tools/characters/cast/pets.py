"""Bap the pup, Miso the cat and the patrol hounds in clay. WebGL only.

blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/pets.py -- dist final

Metres, on the joints of the village and watch meshes. `look` writes pets.png.
"""
import sys
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE.parent),str(HERE.parent/'minh')]
import sculpt
from sculpt import *
H=.0055
def coat_of(key,h):
 """Fur takes its markings from the painted vertices, like the faces do."""
 m=mat('Cheeks '+key,h,.75);t=m.node_tree;n=t.nodes.new('ShaderNodeVertexColor');n.layer_name='Blush';t.links.new(n.outputs['Color'],t.nodes['Principled BSDF'].inputs['Base Color']);return m
def tint(h):return np.array(rgb(h)[:3])[:,None]
def blend(p,base,*marks):
 c=np.repeat(tint(base),p.shape[1],1)
 for h,q in marks:q=np.clip(q,0,1);c=c*(1-q)+tint(h)*q
 return c
def ragged(x,y,z,k=.02):return k*noise(x*22,y*22,z*22,5)
def fur(d,P,flow,a=.0035,n=95):
 """Short strokes of a comb along `flow`."""
 x,y,z=P;return d+a*np.abs(np.sin(n*flow+3*noise(x*9,y*9,z*9,7)))+.0015*noise(x*40,y*40,z*40,3)-a*.5
def lump(name,r,f,m,paint=None,h=H):return clay(name,r[0],r[1],h,f,m,paint)
def eyes_(s,c,r,out,squint=1):
 """Small, dark and set into the face, with one warm highlight."""
 n=Vector(out).normalized();egg((s*c[0],c[1]+.006,c[2]),(r,r*.46,r*1.08*squint),eye,(n.z*.4,0,s*-n.x*.8),22);egg((s*c[0]-.010,c[1]-r*.39+.006,c[2]+r*.36),(r*.27,r*.16,r*.27),glint,n=10)
def shut(s,c,w,m):tube([(s*(c[0]+u*w),c[1]-.004+.02*u*u,c[2]-.010+.018*u*u) for u in (-1,-.5,0,.5,1)],[.002,.0055,.0065,.0055,.002],m,8,3)
def ear_(s,root,tip,w,depth,lean=0):
 """A folded leaf of clay, hollow in front."""
 a,b=Vector(root),Vector(tip)
 def f(P):
  x,y,z=P;M=(s*x,y,z);t=np.clip(sum((p-u)*v for p,u,v in zip(M,a,b-a))/(b-a).length_squared,0,1)
  c=[u+(v-u)*t for u,v in zip(a,b)];wide=w*(1-t)**.75+.012
  d=np.sqrt(((M[0]-c[0])/1.0)**2+((M[1]-c[1])*w/depth)**2+((M[2]-c[2])*.9)**2)-wide
  return ss(d*.55,np.sqrt((M[0]-c[0]-lean)**2+((M[1]-c[1]+depth*.95)*w/depth)**2+((M[2]-c[2])*.9)**2)*.6-wide*.42,.008)
 return f
pink=mat('Nose pink','C0695C',.55);tongue=mat('Tongue','B9534E',.45);teal=mat('Bandana','2E7C80',.9,0,110);collar_=mat('Collar','8E2F27',.6,0,60,.4);bell=mat('Bell','C29238',.3,.8);hide=mat('Harness','4E3020',.55,0,60,.5);moss=mat('Dog vest','3C5D49',.9,0,120)
black=mat('Nose','1B1516',.25)

# --- Bap: a stocky orange pup with white socks ---
bap=coat_of('Bap','C4752F');WHITE,ORANGE,RUST='E5D8BF','BE6E2C','7E3F1C'
def pup_head(P):
 x,y,z=P;M=(np.sqrt(x*x+1e-5),y,z)
 d=ell(P,(0,.015,.040),(.292,.255,.262));d=su(d,ell(M,(.150,-.095,-.070),(.150,.150,.130)),.06)
 d=su(d,ell(P,(0,-.255,-.075),(.118,.125,.088)),.05);d=su(d,ell(M,(.052,-.300,-.090),(.066,.072,.060)),.02)
 d=ss(d,ell(M,(.118,-.262,.055),(.046,.030,.050)),.03)
 d=d+.010*np.exp(-(M[0]/.006)**2)*step(-.30,-.34,y)*step(-.055,-.075,z)
 return fur(d,P,M[0]*.9+z*.5)
def pup_paint(p):
 x,y,z=p;ax=np.abs(x);r=ragged(x,y,z)
 blaze=step(.050,.026,ax+r+.25*np.maximum(z-.05,0))*step(.0,-.08,y)
 muzzle=step(.20,.15,np.sqrt(x*x+(y+.28)**2+(z+.10)**2)+r);cheek=step(.0,-.05,z+r+.10*step(.10,.24,ax))*step(-.02,-.10,y)
 blush=.45*np.exp(-((ax-.205)**2+(y+.19)**2+(z+.045)**2)/.045**2)
 return blend(p,ORANGE,(RUST,.35*step(.14,.28,z+r)),(WHITE,np.maximum.reduce([blaze,muzzle,cheek])),('C96A50',blush),('E0CBA4',step(1.25,.85,np.hypot((ax-.108)/.030,(z-.132-.25*(ax-.108))/.017))*step(-.05,-.10,y)))
sculpt.group='PupHead';lump('Pup head',((-.33,-.42,-.25),(.33,.30,.34)),pup_head,bap,pup_paint)
for s in (-1,1):
 f=ear_(s,(.165,.040,.190),(.255,.050,.415),.098,.050);lump('Pup ear',((min(s*.05,s*.36),-.06,.10),(max(s*.05,s*.36),.15,.45)),lambda P:fur(f(P),P,P[2]*.8),bap,lambda p:blend(p,RUST,('D08A74',step(.010,-.004,p[1]-.035)*step(.075,.05,np.abs(np.abs(p[0])-.20)))))
 eyes_(s,(.118,-.246,.052),.036,(.35,-1,0))
egg((0,-.388,-.040),(.040,.026,.029),black,n=20);egg((-.010,-.408,-.028),(.010,.005,.006),glint,n=10)
tube([(s*q,-.372+.9*abs(q),-.105-.25*q+1.6*q*q) for s,q in [(-1,.085),(-1,.045),(1,0),(1,.045),(1,.085)]],[.002,.005,.005,.005,.002],ink,8,4)
egg((.012,-.352,-.140),(.030,.022,.046),tongue,(.35,0,.1),16)
sculpt.group='PupBody'
def body_paint(p):
 x,y,z=p;r=ragged(x,y,z,.03);return blend(p,ORANGE,(RUST,.30*step(.48,.60,z+r)),(WHITE,np.maximum(step(.23,.17,z+r),step(-.27,-.34,y+r)*step(.52,.46,z+r))))
def pup_body(P):
 x,y,z=P;d=su(ell(P,(0,-.170,.365),(.222,.230,.232)),ell(P,(0,.170,.345),(.215,.225,.215)),.12);M=(np.sqrt(x*x+1e-5),y,z);d=su(su(d,ell(M,(.150,-.229,.325),(.092,.095,.105)),.04),ell(M,(.150,.225,.325),(.096,.110,.115)),.04);return fur(d,P,y*.8+z*.35)
b=caster(lump('Pup body',((-.27,-.43,.08),(.27,.42,.62)),pup_body,bap,body_paint))
def ring_fit(c,w,dd,R,tilt,seed):return lambda P:np.sqrt((np.hypot((P[0]-c[0])/w,(P[1]-c[1])/dd)-1)**2*((w+dd)/2)**2+(P[2]-c[2]-tilt*(P[1]-c[1]))**2)-R-.010*noise(*[p*13 for p in P],seed)
def torso(P):
 x,y,z=P;return su(ell(P,(0,-.170,.365),(.222,.230,.232)),ell(P,(0,.170,.345),(.215,.225,.215)),.12)
def scarf(P):
 """Wrapped on the fur: a rolled band around the neck and a folded point on the chest."""
 x,y,z=P;d=torso(P);t=(z-.535-.50*(y+.045))*.89;roll=np.sqrt(np.maximum(np.abs(d-.016)-.004,0)**2+np.maximum(np.abs(t)-.018,0)**2)-.020-.005*np.sin(60*t+9*np.arctan2(x,y+.2))
 w=np.maximum(np.abs(x)-.165*np.clip((z-.225)/.17,0,1),z-.42);point=np.sqrt(np.maximum(np.abs(d-.014-.008*np.cos(30*x))-.003,0)**2+np.maximum(np.maximum(w,y+.20),0)**2)*.8-.009
 return su(roll,point,.02)
lump('Bandana',((-.27,-.47,.20),(.27,.10,.66)),scarf,teal,h=.0045);egg((0,-.424,.375),(.032,.022,.028),teal,n=16)
def pawed(key,m,top,w,long,sock,base,white):
 """Toes toward local -x, as the walk cycle expects."""
 sculpt.group=key
 def f(P):
  x,y,z=P;d=chain(P,[(0,0,top-w),(.006,0,-.5*long),(0,0,-long+.060)],[w,w*.78,w*.80],.04);d=su(d,ell(P,(-.030,0,-long+.042),(w*1.32,w*1.05,.046)),.025)
  for v in (-.5,0,.5):d=su(d,ell(P,(-.030-w*1.05,v*w*1.05,-long+.034),(.026,w*.33,.030)),.008)
  return fur(si(d,-long-z,.008),P,.06*np.arctan2(y,x))
 lump('Paw',((-w*2.6,-w*1.6,-long-.01),(w*1.8,w*1.6,top+.02)),f,m,lambda p:blend(p,base,(white,step(sock+.02,sock-.02,p[2]+ragged(*p)))),.0045)
pawed('PupPaw',bap,.055,.076,.335,-.175,ORANGE,WHITE)
def tailed(key,m,pts,rad,paint):
 sculpt.group=key;lo=[min(q[k] for q in pts)-max(rad)-.02 for k in range(3)];hi=[max(q[k] for q in pts)+max(rad)+.02 for k in range(3)]
 lump('Tail',(lo,hi),lambda P:fur(chain(P,pts,rad,.05),P,P[2]*.6-P[1]*.6,.006,70),m,paint)
tailed('PupTail',bap,[(0,-.02,.02),(0,.085,.10),(0,.155,.215),(0,.120,.345),(0,.045,.395)],[.052,.066,.078,.066,.028],lambda p:blend(p,ORANGE,(WHITE,step(.20,.26,p[2]+ragged(*p)))))

# --- Miso: a round ginger tabby with a bell ---
miso=coat_of('Miso','CC8A3A');GINGER,STRIPE,CREAM='C98436','8A4A1C','E8DAC0'
def cat_head(P):
 x,y,z=P;M=(np.sqrt(x*x+1e-5),y,z)
 d=ell(P,(0,.010,-.005),(.278,.238,.222));d=su(d,ell(M,(.150,-.095,-.075),(.128,.125,.100)),.06)
 d=su(d,ell(M,(.046,-.222,-.062),(.060,.050,.044)),.025);d=su(d,ell(P,(0,-.195,-.115),(.060,.060,.040)),.03);d=ss(d,ell(M,(.112,-.235,.028),(.048,.028,.046)),.03)
 return fur(d,P,M[0]*.9+z*.4)
def cat_paint(p):
 x,y,z=p;ax=np.abs(x);r=ragged(x,y,z,.012)
 m=np.exp(-((ax-.030-.10*np.maximum(z-.07,0)+r)/.013)**2)*step(.07,.11,z)+np.exp(-((ax-.088-.25*np.maximum(z-.09,0)+r)/.013)**2)*step(.10,.14,z)+np.exp(-((x+r)/.012)**2)*step(.10,.14,z)
 side=np.exp(-(np.sin((z+.06+.25*ax+r)*34)/.38)**2)*step(.185,.215,ax)*step(-.17,-.10,y)
 back=np.exp(-(np.sin((z+r)*22)/.40)**2)*step(.02,.10,y)
 muzzle=step(.118,.088,np.sqrt(x*x+(y+.215)**2+((z+.088)*1.15)**2)+r)
 return blend(p,GINGER,(STRIPE,.80*np.clip(m*step(.05,-.03,y)+side+.7*back,0,1)),(CREAM,muzzle),('CC6F55',.42*np.exp(-((ax-.190)**2+(y+.165)**2+(z+.055)**2)/.040**2)))
for key in ('CatHead','CatNap'):
 sculpt.group=key;lump('Cat head',((-.30,-.30,-.25),(.30,.27,.25)),cat_head,miso,cat_paint)
 for s in (-1,1):
  f=ear_(s,(.150,.020,.155),(.212,.022,.300),.092,.044);lump('Cat ear',((min(s*.03,s*.32),-.07,.06),(max(s*.03,s*.32),.12,.33)),lambda P:fur(f(P),P,P[2]*.8),miso,lambda p:blend(p,GINGER,('D08A74',step(.0,-.012,p[1]-.018)*step(.060,.040,np.abs(np.abs(p[0])-.178)))))
  if key=='CatHead':eyes_(s,(.112,-.222,.026),.036,(.4,-1,0))
  else:shut(s,(.112,-.226,.022),.040,ink)
  for k in (-1,0,1):tube([(s*.085,-.252,-.066+.012*k),(s*.175,-.262,-.060+.026*k),(s*.262,-.235,-.066+.044*k)],[.0028,.0024,.0010],mat('Whisker','D9CBB2',.6),6,4)
 egg((0,-.274,-.042),(.021,.014,.014),pink,n=16);tube([(s*q,-.262+.5*abs(q),-.083+.25*abs(q)-4*(abs(q)-.022)**2+.004) for s,q in [(-1,.046),(-1,.022),(1,0),(1,.022),(1,.046)]],[.0015,.004,.0045,.004,.0015],ink,8,4)
sculpt.group='CatBody'
def cat_body(P):
 x,y,z=P;d=su(ell(P,(0,-.170,.300),(.185,.205,.200)),ell(P,(0,.190,.290),(.210,.215,.212)),.12);return fur(d,P,y*.8+z*.3)
def cat_coat(p):
 x,y,z=p;r=ragged(x,y,z,.02);band=np.exp(-(np.sin((y+r+.10*np.abs(x))*25)/.42)**2)*step(.24,.34,z);return blend(p,GINGER,(STRIPE,.75*band),(CREAM,np.maximum(step(.19,.14,z+r),step(-.30,-.35,y+r))))
lump('Cat body',((-.24,-.40,.06),(.24,.43,.54)),cat_body,miso,cat_coat)
lump('Cat collar',((-.22,-.46,.28),(.22,.06,.54)),ring_fit((0,-.205,.415),.158,.165,.017,.45,6),teal,h=.0045);egg((0,-.385,.325),(.034,.032,.034),bell,n=20);egg((0,-.414,.316),(.020,.005,.004),ink,n=10)
pawed('CatPaw',miso,.050,.060,.235,-.130,GINGER,CREAM)
tailed('CatTail',miso,[(0,-.02,.01),(0,.110,.050),(0,.215,.150),(.005,.235,.290),(-.045,.190,.400),(-.110,.160,.425)],[.045,.050,.050,.048,.044,.026],lambda p:blend(p,GINGER,(STRIPE,.75*np.exp(-(np.sin((p[2]+.5*p[1])*30)/.45)**2)),(CREAM,step(.375,.405,p[2]+ragged(*p)))))

# --- Patrol hounds face +x: black and tan, working vest, no cropped look ---
dog=coat_of('Hound','26211F');JET,TAN='2A2523','A4622C'
def hound_head(P):
 x,y,z=P;M=(x,np.sqrt(y*y+1e-5),z)
 d=ell(P,(-.015,0,.055),(.205,.175,.170));d=su(d,ell(M,(.060,.085,-.020),(.120,.085,.095)),.05);d=su(d,chain(P,[(.10,0,.015),(.26,0,-.020),(.385,0,-.035)],[.105,.080,.060],.05),.05)
 d=su(d,cone(P,(-.06,0,-.02),(-.17,0,-.15),.120,.130),.05);d=ss(d,ell(M,(.125,.122,.078),(.030,.028,.036)),.025)
 d=d+.008*np.exp(-((z+.062+.10*(x-.3))/.006)**2)*step(.17,.22,x)
 return fur(d,P,x*.7+z*.4,.003)
def hound_face(p):
 x,y,z=p;ay=np.abs(y);r=ragged(x,y,z,.018);side=step(.030,-.005,z+r-.10*step(.20,.05,x))*step(.030,.060,ay+.6*np.maximum(-z-.04,0)+r)*step(-.06,.02,x);chin=step(-.050,-.072,z+r)*step(.06,.12,x);chest=step(-.10,-.06,x+r)*step(-.03,-.09,z+r)
 return blend(p,JET,(TAN,np.maximum.reduce([side,chin,chest,step(1.25,.85,np.hypot((ay-.090)/.021,(z-.137)/.013))*step(.04,.08,x)])))
sculpt.group='HoundHead';lump('Hound head',((-.33,-.22,-.31),(.47,.22,.26)),hound_head,dog,hound_face)
for s in (-1,1):
 a,b_=Vector((-.055,.095,.165)),Vector((-.085,.140,.350))
 def leaf(P):
  M=(P[0],s*P[1],P[2]);t=np.clip(sum((p-u)*v for p,u,v in zip(M,a,b_-a))/(b_-a).length_squared,0,1);c=[u+(v-u)*t for u,v in zip(a,b_)];w=.066*(1-t)**.8+.010
  d=(np.sqrt(((M[0]-c[0])*1.7)**2+(M[1]-c[1])**2+((M[2]-c[2])*.9)**2)-w)*.6;return ss(d,np.sqrt(((M[0]-c[0]-.040)*1.7)**2+(M[1]-c[1])**2+((M[2]-c[2])*.9)**2)*.6-w*.45,.006)
 lump('Hound ear',((-.17,min(s*.02,s*.24),.09),(.04,max(s*.02,s*.24),.38)),leaf,dog,lambda p:blend(p,JET,('8A5A42',step(.004,.014,p[0]+.062)*step(.045,.028,np.abs(np.abs(p[1])-.112)))),.0045)
 egg((.138,s*.118,.080),(.017,.021,.026),eye,(0,0,s*.55),18);egg((.153,s*.122,.091),(.006,.006,.007),glint,n=8)
egg((.440,0,-.010),(.026,.034,.026),black,n=18);egg((.458,-.010,.003),(.005,.009,.005),glint,n=8)
sculpt.group='Hound'
def hound_body(P):
 x,y,z=P;d=su(ell(P,(.205,0,.545),(.235,.180,.225)),ell(P,(-.235,0,.535),(.215,.160,.185)),.16);d=su(d,ell(P,(.275,0,.605),(.145,.140,.140)),.05);M=(x,np.sqrt(y*y+1e-5),z);d=su(d,ell(M,(.258,.118,.405),(.098,.082,.120)),.05);d=su(d,ell(M,(-.255,.112,.415),(.112,.086,.130)),.05);return fur(d,P,x*.8+z*.3,.003)
def hound_coat(p):
 x,y,z=p;r=ragged(x,y,z,.025);return blend(p,JET,(TAN,np.maximum(step(.42,.36,z+r),step(.36,.41,x+r-.25*np.maximum(z-.66,0))*step(.72,.64,z+r))))
lump('Hound body',((-.47,-.21,.28),(.52,.21,.88)),hound_body,dog,hound_coat)
def vest(P):
 x,y,z=P;d=su(ell(P,(.205,0,.545),(.235,.180,.225)),ell(P,(-.235,0,.535),(.215,.160,.185)),.16);return si(np.abs(d-.012)-.008-.003*noise(x*12,y*12,z*12,4),np.maximum(np.abs(x-.045)-.155,.47-z),.014)
lump('Work vest',((-.14,-.24,.44),(.24,.24,.83)),vest,moss,h=.0045)
def strap(x0,w):
 def f(P):
  x,y,z=P;d=su(ell(P,(.205,0,.545),(.235,.180,.225)),ell(P,(-.235,0,.535),(.215,.160,.185)),.16);return si(np.abs(d-.018)-.013,np.abs(x-x0)-w,.008)
 return f
for x0 in (.150,-.060):lump('Girth strap',((x0-.03,-.24,.28),(x0+.03,.24,.83)),strap(x0,.018),hide,h=.0045)
sculpt.group='HoundNeck'
# Along local +x from the shoulder to the head joint, so it can stretch and aim. Throat is down.
lump('Hound neck',((-.17,-.19,-.19),(.36,.19,.19)),lambda P:fur(cone(P,(-.01,0,0),(.225,0,.0),.138,.112),P,P[0]*.9,.003),dog,lambda p:blend(p,JET,(TAN,step(-.02,-.07,p[2]+ragged(*p)))))
lump('Collar',((.05,-.19,-.19),(.17,.19,.19)),lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[1],P[2])-.137)-.005,0)**2+np.maximum(np.abs(P[0]-.108)-.018,0)**2)-.009,collar_,h=.0045)
egg((.108,0,-.158),(.026,.022,.008),bell,n=16)
tube([(.108+.022*cos(a),0,.160+.020*sin(a)) for a in [2*pi*k/16 for k in range(16)]],.005,bell,7,2,True)
sculpt.group='HoundLeg'
def hound_leg(P):
 x,y,z=P;d=chain(P,[(-.005,0,-.040),(.010,0,-.160),(-.002,0,-.300)],[.072,.050,.038],.04);d=su(d,ell(P,(.032,0,-.330),(.062,.046,.032)),.02)
 for v in (-.022,0,.022):d=su(d,ell(P,(.084,v,-.337),(.022,.014,.021)),.006)
 return fur(si(d,-.358-z,.008),P,.05*np.arctan2(y,x),.003)
lump('Hound leg',((-.10,-.09,-.37),(.13,.09,.05)),hound_leg,dog,lambda p:blend(p,JET,(TAN,step(-.085,-.135,p[2]+ragged(*p))),('5A3820',.6*step(-.315,-.335,p[2]))),.0045)
tailed('HoundTail',dog,[(0,-.01,.0),(0,.120,-.010),(0,.260,.030),(0,.375,.130),(0,.425,.225)],[.036,.034,.030,.024,.010],lambda p:blend(p,JET,(TAN,.8*step(.01,-.02,p[2]+ragged(*p)))))

nodes=assemble()
if 'look' in sys.argv:
 for o in nodes.values():o.hide_render=True
 def show(k,at,turn=0,rz=0):
  o=nodes[k].copy();scene.collection.objects.link(o);o.hide_render=False;o.matrix_world=Matrix.Translation(Vector((rz,0,0)))@Matrix.Rotation(turn,4,'Z')@Matrix.Translation(Vector(at));return o
 cam,aim=studio(1500,700,48)
 for x,t in ((-2.2,.5),(-1.2,1.35)):
  show('PupBody',(0,0,0),t,x);show('PupHead',(0,-.27,.761),t,x);show('PupTail',(0,.364,.396),t,x)
  for s in(-1,1):
   for e in(-1,1):o=show('PupPaw',(0,0,0),t,x);o.matrix_world=Matrix.Translation(Vector((x,0,0)))@Matrix.Rotation(t,4,'Z')@Matrix.Translation(Vector((s*.167,-e*.229,.34)))@Matrix.Rotation(pi/2,4,'Z')
 for x,t,h in ((-.2,.5,'CatHead'),(.7,1.3,'CatNap')):
  show('CatBody',(0,0,0),t,x);show(h,(0,-.205,.504),t,x);show('CatTail',(0,.357,.343),t,x)
  for s in(-1,1):
   for e in(-1,1):o=show('CatPaw',(0,0,0),t,x);o.matrix_world=Matrix.Translation(Vector((x,0,0)))@Matrix.Rotation(t,4,'Z')@Matrix.Translation(Vector((s*.133,-e*.175,.235)))@Matrix.Rotation(pi/2,4,'Z')
 for x,t in ((1.8,-.95),):
  show('Hound',(0,0,0),t,x);show('HoundHead',(.365,0,.80),t,x);o=show('HoundNeck',(0,0,0),t,x);o.matrix_world=Matrix.Translation(Vector((x,0,0)))@Matrix.Rotation(t,4,'Z')@Matrix.Translation(Vector((.28,0,.60)))@Matrix.Rotation(-1.169,4,'Y')
  for s in(-1,1):
   for e in(-1,1):show('HoundLeg',(e*.26,s*.132,.372),t,x)
 cam.location=(0,-9,2.6);aim(cam,(0,0,.48));cam.data.ortho_scale=5.6
 for o in scene.objects:
  if o.type=='LIGHT':o.location=o.location*.62;o.data.energy*=.42
 scene.render.film_transparent=False;scene.render.image_settings.file_format='PNG';scene.render.filepath=os.getcwd()+'/pets.png';bpy.ops.render.render(write_still=True);sys.exit()
import mobile
mobile.CLOSE=True
BUDGET=dict(PupHead=9000,PupBody=6000,PupPaw=1200,PupTail=1400,CatHead=9000,CatNap=9000,CatBody=5000,CatPaw=1000,CatTail=1600,HoundHead=5000,Hound=3800,HoundNeck=1300,HoundLeg=800,HoundTail=600)
mobile.pack(Path(sys.argv[sys.argv.index('--')+1]).resolve()/'pets-cast.bin.gz',{'npcClayPet'+k:bake(parts(k,n,lambda x,y,z:(x,z,-y))) for k,n in BUDGET.items()})
