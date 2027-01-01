import bpy, math, os, random, sys
from math import pi,sin,cos,sqrt,atan2,radians,exp
from mathutils import Vector, Matrix, Euler
from collections import defaultdict
import numpy as np, pyopenvdb as vdb
from mathutils.bvhtree import BVHTree
random.seed(82)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=os.getcwd()+'/'
final='final' in sys.argv
def rgb(h):
 def channel(x):
  f=int(x,16)/255
  return ((f+.055)/1.055)**2.4 if f>.04045 else f/12.92
 return [channel(h[i:i+2]) for i in (0,2,4)]+[1.]
def mat(name,h,rough=.65,metal=0,cloth=0,wear=0,sss=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=rgb(h)
 t=m.node_tree;bs=t.nodes.get('Principled BSDF');I=bs.inputs
 I['Base Color'].default_value=rgb(h);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal
 if not cloth:return m
 N=lambda kind,**kw:(lambda n:([n.inputs[k].__setattr__('default_value',v) for k,v in kw.items()],n)[1])(t.nodes.new('ShaderNode'+kind))
 geo=N('NewGeometry');link=t.links.new
 # Uneven pigment, then a fine nap and broad dents pressed in by fingers.
 big=N('TexNoise',Scale=9,Detail=5,Roughness=.62);fine=N('TexNoise',Scale=cloth*2.1,Detail=3);dent=N('TexNoise',Scale=26,Detail=1.5)
 for n in (big,fine,dent):link(geo.outputs['Position'],n.inputs['Vector'])
 ramp=N('ValToRGB');c=rgb(h);e=ramp.color_ramp.elements
 e[0].position=.3;e[0].color=[x*.66 for x in c[:3]]+[1];e[1].position=.72;e[1].color=[min(1,x*1.2+.006) for x in c[:3]]+[1]
 link(big.outputs['Fac'],ramp.inputs['Fac']);col=ramp.outputs['Color']
 if wear:
  # Rubbed edges on leather, from mesh curvature.
  edge=N('ValToRGB');edge.color_ramp.elements[0].position=.515;edge.color_ramp.elements[1].position=.60
  link(geo.outputs['Pointiness'],edge.inputs['Fac'])
  mix=t.nodes.new('ShaderNodeMix');mix.data_type='RGBA';mix.inputs[7].default_value=[min(1,x*2.3+.03) for x in c[:3]]+[1]
  amt=N('Math');amt.operation='MULTIPLY';amt.inputs[1].default_value=wear
  link(edge.outputs['Color'],amt.inputs[0]);link(amt.outputs[0],mix.inputs[0]);link(col,mix.inputs[6]);col=mix.outputs[2]
 link(col,I['Base Color'])
 b1=N('Bump',Strength=.6 if not sss else .10,Distance=.002);b2=N('Bump',Strength=.3 if not sss else .2,Distance=.005)
 link(fine.outputs['Fac'],b1.inputs['Height']);link(dent.outputs['Fac'],b2.inputs['Height']);link(b2.outputs['Normal'],b1.inputs['Normal']);link(b1.outputs['Normal'],I['Normal'])
 if sss:
  I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(1,.34,.16);I['Subsurface Scale'].default_value=.022
  I['Coat Weight'].default_value=.07;I['Coat Roughness'].default_value=.42
 elif not wear:
  I['Sheen Weight'].default_value=.22;I['Sheen Roughness'].default_value=.55;I['Sheen Tint'].default_value=[min(1,x*1.6+.05) for x in c[:3]]+[1]
 return m
skin=mat('Honey clay','D2976A',.5,0,60,sss=.35)
ear=mat('Apricot','B9694A',.6)
hair=mat('Espresso','231A18',.50,0,70);hair.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.04
ink=mat('Coffee','2E1812',.6)
eye=mat('Obsidian','1C100C',.12);sclera=mat('Sclera','E9DCC6',.25);glint=mat('Light','FFF4CF',.2)
red=mat('Chili scarf','8E241F',.88,0,120);cherry=mat('Carmine','6A1A1B',.9,0,120);fray=mat('Scarf trim','A93A2C',.88,0,120)
cap=mat('Persimmon','A94A1D',.9,0,120);cuff=mat('Tangerine','B85724',.9,0,120)
pine=mat('Pine canvas','2C4A41',.9,0,130);sage=mat('Juniper','3D5F53',.9,0,130);dark=mat('Trim','1B3029',.9,0,120)
metal=mat('Antique brass','A87436',.38,.8);gold=mat('Buckle edge','C99A50',.34,.75)
flax=mat('Linen','D8C195',.88,0,96);string=mat('Flax stitch','B98F55',.8)
jean=mat('Navy','2B3546',.92,0,140);denim=mat('Denim cuffs','56616C',.92,0,140)
leather=mat('Saddle leather','6E3D20',.56,0,60,.55);tan=mat('Cognac','8C5029',.54,0,60,.5);umber=mat('Waxed boots','4A2819',.5,0,60,.6);sole=mat('Tread','2A1F1C',.8,0,60)
olive=mat('Bedroll','5E653B',.92,0,120);piping=mat('Olive welt','7E7A4D',.88)
rubber=mat('Graphite','24282B',.5,.1);black=mat('Radio','141517',.5);dial=mat('Grille','505256',.4,.28)
group='Body';pieces=defaultdict(list)
def mark(ob,m):
 ob.data.materials.append(m);pieces[group].append(ob)
 return ob
def mesh(name,v,f,m,smooth=True):
 data=bpy.data.meshes.new(name);data.from_pydata(v,[],f);data.update()
 o=bpy.data.objects.new(name,data);scene.collection.objects.link(o)
 if smooth:
  for p in data.polygons:p.use_smooth=True
 return mark(o,m)
def egg(c,r,m,rot=(0,0,0),n=20):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(6,n//2),radius=1,location=c)
 o=bpy.context.object;o.scale=r;o.rotation_euler=rot
 for p in o.data.polygons:p.use_smooth=True
 return mark(o,m)
def box(c,d,m,b=.015,rot=(0,0,0),seg=3):
 bpy.ops.mesh.primitive_cube_add(size=1,location=c)
 o=bpy.context.object;o.data.transform(Matrix.Diagonal((*d,1)));o.rotation_euler=rot
 if b:
  mod=o.modifiers.new('Edge','BEVEL');mod.width=b;mod.segments=seg;mod.harden_normals=True
  o.modifiers.new('Soft normals','WEIGHTED_NORMAL')
 return mark(o,m)
def tube(coords,r,m,n=8,sub=3,closed=False):
 q=[Vector(x) for x in coords];rad=r if isinstance(r,(list,tuple)) else [r]*len(q)
 a=[];rs=[]
 for i in range(len(q) if closed else len(q)-1):
  u=q[i];v=q[(i+1)%len(q)];left=q[i-1] if i or closed else u;right=q[(i+2)%len(q)] if i+2<len(q) or closed else v
  for k in range(sub):
   t=k/sub
   a.append(u+(v-left)*.5*t+(2*left-5*u+4*v-right)*.5*t*t+(3*(u-v)+right-left)*.5*t**3)
   rs.append(rad[i]*(1-t)+rad[(i+1)%len(q)]*t)
 if not closed:a.append(q[-1]);rs.append(rad[-1])
 V=[];F=[];U=None
 for j,p in enumerate(a):
  tangent=(a[(j+1)%len(a) if closed else min(j+1,len(a)-1)]-a[j-1 if closed else max(j-1,0)]).normalized()
  if U is None:U=tangent.orthogonal().normalized()
  U=(U-U.dot(tangent)*tangent).normalized();B=tangent.cross(U)
  for k in range(n):
   ang=2*pi*k/n;V.append(p+(U*cos(ang)+B*sin(ang))*rs[j])
   if j or closed:
    b=j*n;c=(j-1)%len(a)*n;l=(k+1)%n
    F.append([c+k,c+l,b+l,b+k])
 if not closed:F.extend([list(reversed(range(n))),list(range(len(V)-n,len(V)))])
 return mesh('Contour',V,F,m)
def signed(x,e):return math.copysign(abs(x)**e,x)
def body(name,profile,m,n=36,e=1,bend=None):
 v=[];f=[]
 for i,row in enumerate(profile):
  z,x,y,w,d=row
  for k in range(n):
   a=2*pi*k/n;p=(x+w*signed(sin(a),e),y-d*signed(cos(a),e),z)
   v.append(bend(p,a,i) if bend else p)
   if i:
    l=(k+1)%n;c=(i-1)*n
    f.append((c+k,c+l,c+n+l,c+n+k))
 f.extend([list(reversed(range(n))),list(range(len(v)-n,len(v)))])
 return mesh(name,v,f,m)
def band(x,y,z,w,d,r,m,tilt=0,e=1):
 return tube([(x+w*signed(sin(a),e),y-d*signed(cos(a),e),z+tilt*sin(a)) for a in [2*pi*k/28 for k in range(28)]],r,m,8,2,True)
def stud(c,r=.031,ma=gold):
 x,y,z=c;egg(c,(r,.48*r,r),ma,n=14);egg((x,y-.012,z),(.65*r,.25*r,.65*r),metal,n=12)
def transform(start,origin,rot,offset=(0,0,0)):
 M=Matrix.Translation(Vector(origin)+Vector(offset))@Euler(rot).to_matrix().to_4x4()@Matrix.Translation(-Vector(origin))
 bpy.context.view_layer.update()
 for ob in pieces[group][start:]:ob.matrix_world=M@ob.matrix_world
def buckle(x,y,z,w=.126,h=.114):
 pts=[(x+a*w/2,y,z+b*h/2) for a,b in [(-.7,-1),(.7,-1),(1,-.72),(1,.72),(.7,1),(-.7,1),(-1,.72),(-1,-.72)]]
 tube(pts,.014,gold,8,2,True);tube([(x,y,z+h*.12),(x+.054,y-.009,z+h*.05)],.009,metal)
def stitches(p,q,n,ma=string):
 a,b=Vector(p),Vector(q)
 for i in range(n):tube([a+(b-a)*((i+.2)/n),a+(b-a)*((i+.72)/n)],.0037,ma,5,1)

# --- Clay: signed distance sculpting, so every join blends like pressed material ---
def noise(x,y,z,seed=0):
 g=np.random.RandomState(seed).uniform(-1,1,(32,)*3).astype('f4');r=0
 cells=[]
 for c in (x,y,z):
  c=np.asarray(c,'f4')+91.7;i=np.floor(c).astype('i4');f=c-i;cells.append((i,f*f*(3-2*f)))
 for a in (0,1):
  for b in (0,1):
   for c in (0,1):
    w=1
    for (i,f),k in zip(cells,(a,b,c)):w=w*(f if k else 1-f)
    r=r+w*g[tuple((i+k)&31 for (i,f),k in zip(cells,(a,b,c)))]
 return r
def ell(P,c,r,rot=None):
 q=[p-k for p,k in zip(P,c)]
 if rot:
  M=Euler(rot).to_matrix().transposed();q=[sum(M[i][j]*q[j] for j in range(3)) for i in range(3)]
 a=np.sqrt(sum((p/k)**2 for p,k in zip(q,r)));b=np.sqrt(sum((p/k**2)**2 for p,k in zip(q,r)))
 return a*(a-1)/np.maximum(b,1e-5)
def cone(P,a,b,ra,rb):
 ab=[v-u for u,v in zip(a,b)];n=sum(v*v for v in ab)
 t=np.clip(sum((p-u)*v for p,u,v in zip(P,a,ab))/n,0,1)
 return np.sqrt(sum((p-u-v*t)**2 for p,u,v in zip(P,a,ab)))-(ra+(rb-ra)*t)
def su(a,b,k):
 h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def ss(a,b,k):return -su(-a,b,k)      # a minus b
def si(a,b,k):return -su(-a,-b,k)     # a and b
def chain(P,pts,rad,k=.03):
 d=None
 for a,b,ra,rb in zip(pts,pts[1:],rad,rad[1:]):
  c=cone(P,a,b,ra,rb);d=c if d is None else su(d,c,k)
 return d
def step(a,b,x):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def clay(name,lo,hi,h,f,m,paint=None):
 """Mesh the zero surface of f. Draft renders use a coarser grid."""
 h*=1 if final else 1.35
 P=np.meshgrid(*[np.arange(a-3*h,b+3*h,h,dtype='f4') for a,b in zip(lo,hi)],indexing='ij')
 d=np.clip(f(P).astype('f4'),-3*h,3*h)
 g=vdb.FloatGrid(3*h);g.copyFromArray(d);v,q=g.convertToQuads(isovalue=0)
 v=v*h+np.array([a-3*h for a in lo],'f4')
 a,b,c=(v[q[:,i]] for i in (0,1,2))
 if np.einsum('ij,ij->',a,np.cross(b,c))+np.einsum('ij,ij->',a,np.cross(c,v[q[:,3]]))<0:q=q[:,::-1]
 o=mesh(name,v.tolist(),q.tolist(),m)
 if paint:
  c=o.data.color_attributes.new(name='Blush',type='FLOAT_COLOR',domain='POINT')
  rgba=np.ones((len(v),4),'f4');rgba[:,:3]=paint(v.T).T;c.data.foreach_set('color',rgba.ravel())
 return o
def caster(o):
 t=BVHTree.FromPolygons([v.co for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons])
 return t
def front(t,x,z,lift=0):
 p=t.ray_cast(Vector((x,-2,z)),Vector((0,1,0)))[0];return p.y-lift if p else -.3
def topz(t,x,y,lift=0):
 p=t.ray_cast(Vector((x,y,2)),Vector((0,0,-1)))[0];return p.z+lift if p else .3
def folds(P,s,amp,seed,sharp=1):
 """Pinched cloth creases. The ridges are thin and the valleys broad."""
 n=noise(*[p*k for p,k in zip(P,s)],seed);return amp*(1-np.abs(n)*2.1)*sharp

# Walking boots, trousers and turn-ups
for s in [-1,1]:
 group='Leg.L' if s>0 else 'Leg.R'
 x0=.378*s;y0=.094*s
 def legs(P,s=s):
  x,y,z=P
  d=chain(P,[(x0,y0,.52),(x0-.02*s,y0-.012,.76),(.316*s,y0-.03,1.02),(.26*s,y0*.5,1.32),(.222*s,0,1.6)],[.212,.212,.236,.262,.262],.07)
  knee=np.exp(-((z-.99)/.17)**2);stack=np.exp(-((z-.69)/.12)**2);hip=np.exp(-((z-1.38)/.12)**2)
  d-=folds((x,y,z+.25*s*x),(2.4,2.4,10),.042,11+s)*(knee*.8+stack+.6*hip+.15)
  return d-.010*noise(x*4,y*4,z*3,5)
 clay('Trousers',(x0-.36,y0-.36,.42),(x0+.36,y0+.36,1.8),.012,legs,jean)
 def turn(P):
  x,y,z=P;r=np.hypot(x-x0,(y-y0)*1.03);a=np.arctan2(x-x0,y-y0)
  w=.216+.008*np.sin(3*a+s)+.006*noise(x*7,y*7,z*5,3)
  q=np.sqrt(np.maximum(np.abs(r-w)-.014,0)**2+np.maximum(np.abs(z-.533-.008*np.sin(2*a))-.05,0)**2)-.021
  return ss(q,np.hypot(r-w-.037,z-.478)-.006,.008)
 clay('Turn up',(x0-.28,y0-.28,.43),(x0+.28,y0+.28,.64),.0085,turn,denim)
 start=len(pieces[group])
 foot=[(x0+.006*s,y0-.255,.187),(x0,y0-.10,.160),(x0,y0+.09,.168)]
 def tread(P):
  x,y,z=P;flat=(x,y,z*0)
  d=chain(flat,[(a,b,0) for a,b,_ in foot],[r+.014 for *_,r in foot],.1)
  heel=np.minimum(.012+.0*y,1)
  e=si(d,np.abs(z-.070)-.058,.016)
  e=ss(e,np.hypot(y-(y0-.035),(z-.0)*1.0)-.038,.012)
  return ss(e,np.maximum(np.abs(np.mod(y+.04,.072)-.036)-.011,np.maximum(z-.040,-d-.03)),.006)
 clay('Sole',(x0-.24,y0-.5,0),(x0+.24,y0+.3,.16),.0085,tread,sole)
 def welt(P):
  x,y,z=P;d=chain((x,y,z*0),[(a,b,0) for a,b,_ in foot],[r+.010 for *_,r in foot],.1)
  return np.sqrt(np.maximum(d,0)**2+(z-.137)**2)-.0155
 clay('Welt',(x0-.25,y0-.5,.1),(x0+.25,y0+.32,.18),.008,welt,leather)
 def upper(P):
  x,y,z=P
  d=ell(P,(x0+.006*s,y0-.255,.20),(.188,.188,.150))
  d=su(d,cone(P,(x0,y0-.17,.235),(x0,y0-.02,.33),.143,.160),.09)
  d=su(d,ell(P,(x0,y0+.085,.24),(.165,.170,.19)),.07)
  d=su(d,cone(P,(x0,y0+.01,.30),(x0,y0+.005,.47),.168,.172),.06)
  crease=np.exp(-((y-(y0-.13))/.07)**2)*step(.2,.26,z)
  d+=.011*crease*np.sin(80*(y+.3*z)+2*noise(x*6,y*6,z*6,8))
  ankle=np.exp(-((z-.39)/.06)**2);d-=folds(P,(4,4,20),.011,9)*ankle
  # Toe cap seam
  d+=.006*np.exp(-((np.hypot((x-x0)*.5,y-(y0-.05))-.215)/.007)**2)*step(y0-.1,y0-.14,y)
  return si(d-.004*noise(x*8,y*8,z*8,4),.13-z,.01)
 b=clay('Boots',(x0-.25,y0-.5,.1),(x0+.25,y0+.32,.56),.0085,upper,umber);t=caster(b)
 tongue=[(y0-.225,.060),(y0-.185,.066),(y0-.147,.070),(y0-.112,.072)]
 for i,(v,w) in enumerate(tongue):
  for side in (-1,1):
   e=(x0+side*w,v,topz(t,x0+side*w,v,.004));egg(e,(.014,.014,.009),metal,n=12)
   if i<3:
    v2,w2=tongue[i+1];g=(x0-side*w2,v2,topz(t,x0-side*w2,v2,.010))
    mid=(x0,(v+v2)/2,topz(t,x0,(v+v2)/2,.013+.005*side));tube([e,mid,g],.0078,string,7,4)
 v=y0-.112;z=topz(t,x0,v,.016)
 egg((x0,v-.008,z),(.018,.014,.013),string,n=12)
 for side in (-1,1):
  tube([(x0,v-.006,z),(x0+side*.046,v-.018,z+.020),(x0+side*.088,v-.018,z-.002),(x0+side*.060,v-.040,z-.030),(x0,v-.012,z)],.0072,string,7,5)
  tube([(x0,v-.008,z),(x0+side*.030,v-.050,z-.022),(x0+side*.052,v-.085,z-.052)],.0068,string,7,4)
 transform(start,(x0,y0,0),(0,0,s*.245))

group='Body'
clay('Seat',(-.55,-.38,1.28),(.55,.38,1.9),.014,lambda P:ell(P,(0,.005,1.581),(.49,.322,.275)),jean)
coat=[(1.483,0,0,.560,.376),(1.534,0,.001,.566,.380),(1.84,0,.015,.528,.350),(2.02,0,.016,.503,.332),(2.19,0,.01,.508,.334),(2.42,0,0,.531,.337),(2.54,0,0,.505,.318),(2.636,0,.008,.42,.272),(2.72,0,.01,.28,.2)]
def shell(P,grow=0):
 x,y,z=P;zs=[r[0] for r in coat];W,D,Y=(np.interp(z,zs,[r[k] for r in coat]).astype('f4')+g for k,g in ((3,grow),(4,grow),(2,0)))
 q=2.35;n=(np.abs(x/W)**q+np.abs((y-Y)/D)**q)**(1/q)
 return (n-1)*np.minimum(W,D)*1.05
def jacket(P):
 x,y,z=P;d=shell(P);a=np.arctan2(x,-y)
 low=step(2.0,1.55,z);waist=np.exp(-((z-2.03)/.13)**2);chest=step(2.2,2.5,z);side=np.abs(np.sin(a))
 d-=low*(.020*np.sin(6*a+1.5*noise(a*1.5,z*2,z*0,2))+folds((a,z,z*0),(2.6,1.3,1),.030,7))
 d-=waist*folds((x,y,z+.28*np.abs(x)),(2.2,2.2,11),.040,14)*(.35+.65*side)
 d-=chest*folds((x+.6*z*np.sign(x),y,z),(5,2,4.5),.030,21)
 d-=.008*noise(x*5,y*5,z*4,6)
 front_=step(.02,-.08,y)
 # The left front laps over the right. A raised edge runs down beside the buttons.
 lap=step(.062,.050,x)*step(-.12,-.10,x);d-=front_*.017*lap
 d+=front_*.008*np.exp(-((x-.067)/.006)**2)
 d+=.005*np.exp(-((z-1.535)/.005)**2)
 body_=si(d,1.488+.012*np.sin(5*a)-z,.022)
 return ss(body_,np.maximum(shell(P,-.045),z-1.57),.015)
j=clay('Field jacket',(-.62,-.45,1.44),(.62,.45,2.74),.0105,jacket,pine);jt=caster(j)
for z in (1.628,1.861,2.087,2.319,2.519):
 y=front(jt,-.023,z);stud((-.023,y-.004,z),.034)
 for dx in (-.008,.008):egg((-.023+dx,y-.023,z),(.0045,.003,.0045),dark,n=8)
for s in [-1,1]:
 cx=s*.300
 def pocket(P):
  x,y,z=P;u=(x-cx);f=shell(P)
  puff=.030*(1-np.clip(np.abs(u)/.15,0,1)**3)*(1-np.clip(np.abs(z-1.765)/.16,0,1)**3)
  out=np.maximum(np.abs(u)-.128,np.abs(z-1.765)-.135)
  patch=si(np.abs(f-.008)-.022-puff-.005*noise(x*9,y*9,z*9,3),out,.024)
  lid=si(np.abs(f-.034)-.022-.006*noise(x*8,y*5,z*5,6),np.maximum(np.abs(u)-.140,np.abs(z-1.882+.10*np.abs(u)*-.5)-.050),.018)
  return np.minimum(patch,lid)+(y>0)*1.
 p=clay('Pocket',(cx-.17,-.46,1.6),(cx+.17,-.1,1.97),.0085,pocket,sage);pt=caster(p)
 stud((cx,front(pt,cx,1.868)-.002,1.868),.024)
 for dx in (-.108,.108):
  stitches((cx+dx,front(pt,cx+dx,1.67,.001),1.655),(cx+dx,front(pt,cx+dx,1.81,.001),1.81),7)
 for k in range(9):
  u=cx-.1+.0225*k;tube([(u,front(pt,u,1.651,.001),1.651),(u+.013,front(pt,u+.013,1.651,.001),1.651)],.0037,string,5,1)
 def lapel(P):
  x,y,z=P;f=shell(P);u=s*x
  edge=np.maximum.reduce([(.085+.42*(z-2.39)*0-u)+.55*np.clip(z-2.44,0,1)*0,u-(.07+.75*(z-2.36)),z-2.66,u-.30])
  return si(np.abs(f-.030)-.020-.005*noise(x*7,y*7,z*7,4),edge,.02)+(y>.12)*1.
 clay('Lapel',(min(s*.05,s*.34),-.46,2.33),(max(s*.05,s*.34),.1,2.7),.0095,lapel,sage)
 # Yoke seam over the shoulder
 tube([(s*a,front(jt,s*a,2.44-.10*a)-.001,2.44-.10*a) for a in (.13,.22,.31,.40,.47)],.0046,dark,6,3)
clay('Neck',(-.23,-.25,2.5),(.23,.23,3.12),.014,lambda P:cone(P,(0,0,2.6),(0,-.015,3.0),.20,.185),skin)

group='Pack'
box((0,.432,2.109),(.974,.517,.972),leather,.156,seg=5)
box((0,.659,2.028),(.886,.237,.702),tan,.108,seg=5)
box((0,.698,2.277),(.962,.213,.37),umber,.101)
box((0,.708,2.298),(.958,.208,.371),leather,.099)
for s in [-1,1]:
 x=.274*s
 box((x,.803,2.122),(.097,.055,.474),umber,.024)
 buckle(x,.838,2.129)
 box((x,.837,2.04),(.09,.029,.176),tan,.013)
 egg((x,.86,2.024),(.023,.01,.023),metal,n=12)
 box((.51*s,.421,1.978),(.215,.39,.486),leather,.075)
 box((.563*s,.43,2.102),(.149,.385,.178),tan,.071)
 egg((.642*s,.435,2.08),(.015,.033,.033),gold,n=12)
 # Harness over the shoulders
 tube([(s*.324,.407,2.45),(s*.352,.139,2.65),(s*.359,-.116,2.647),(s*.34,-.282,2.489),(s*.348,-.328,2.171),(s*.481,-.179,1.953),(s*.552,.227,1.8)],.064,umber,12,5)
 for k in [-1,1]:
  tube([(s*.347+.042*k,-.164,2.682),(s*.342+.042*k,-.324,2.501),(s*.349+.042*k,-.383,2.166),(s*.472+.04*k,-.218,1.949)],.006,tan,6,5)
 buckle(s*.339,-.378,2.374,.143,.123)
 egg((s*.346,-.393,2.223),(.018,.011,.018),gold,n=12)
# Rolled groundsheet and two leather retaining bands
box((0,.485,2.647),(1.202,.389,.384),olive,.19,seg=8)
for s in [-1,1]:
 egg((s*.563,.485,2.647),(.043,.177,.176),olive,n=26)
 tube([(s*.605,.485+.145*k/47*cos(k*.312),2.647+.145*k/47*sin(k*.312)) for k in range(48)],.012,piping,7,2)
 for u,r,m in [(0,.04,umber),(-.026,.008,tan),(.026,.008,tan)]:
  tube([(s*.347+u,.485+.19*cos(k*pi/14),2.647+.19*sin(k*pi/14)) for k in range(28)],r,m,9,2,True)

# Sleeves with compressed cloth at the elbow, and sculpted hands
def hand(P,palm,pr,fingers,thumb,k=.016):
 d=ell(P,palm,pr)
 for f in fingers:
  d=su(d,chain(P,f,[.040,.041,.036],.02),k)
 d=su(d,chain(P,thumb,[.050,.043,.036],.02),k+.006)
 return d-.0025*noise(*[p*13 for p in P],2)
for side,pts,rad,wrist in [
  ('R',[(-.387,.004,2.50),(-.545,-.006,2.415),(-.70,-.050,2.235),(-.765,-.190,2.105),(-.665,-.345,2.100),(-.570,-.412,2.142)],[.155,.186,.172,.170,.155,.140],((-.60,-.392,2.128),(-.515,-.446,2.166))),
  ('L',[(.387,0,2.50),(.545,.01,2.420),(.632,.000,2.220),(.682,-.045,2.030),(.700,-.130,1.900),(.704,-.185,1.815)],[.155,.186,.170,.162,.152,.138],((.700,-.168,1.845),(.707,-.216,1.752)))]:
 group='Arm.'+side;q=[Vector(p) for p in pts];bend=q[3]
 def sleeve(P):
  x,y,z=P;d=chain(P,pts,rad,.05)
  near=np.exp(-((x-bend.x)**2+(y-bend.y)**2+(z-bend.z)**2)/.040)
  low=np.exp(-((x-q[5].x)**2+(y-q[5].y)**2+(z-q[5].z)**2)/.022)
  # Creases run across the sleeve
  if side=='R':t=(x*.55-y*.75+z*.35)
  else:t=(z*.9-y*.45)
  d-=(near*.9+low*.6+.20)*folds((t,x,y+z),(12,2.4,2.4),.044,31)
  return d-.007*noise(x*5,y*5,z*5,12)
 lo=[min(p[k]-r for p,r in zip(pts,rad))-.05 for k in range(3)];hi=[max(p[k]+r for p,r in zip(pts,rad))+.05 for k in range(3)]
 clay('Sleeve',lo,hi,.0105,sleeve,pine)
 a,b=map(Vector,wrist);ax=(b-a).normalized();L_=(b-a).length
 def roll(P):
  q=[p-c for p,c in zip(P,a)];t=sum(p*c for p,c in zip(q,ax));r=np.sqrt(np.maximum(sum(p*p for p in q)-t*t,0))
  w=.140+.007*noise(*[p*9 for p in P],5)
  d=np.sqrt(np.maximum(np.abs(r-w)-.012,0)**2+np.maximum(np.abs(t-L_/2)-.036,0)**2)-.021
  return ss(d,np.hypot(r-w-.036,t-L_/2+.004)-.005,.007)
 m=[(u+v)/2 for u,v in zip(a,b)];clay('Cuff',[c-.25 for c in m],[c+.25 for c in m],.0085,roll,sage)
 if side=='R':
  stud((-.640,-.520,2.150),.021)
  F=[[(-.475,-.515,2.262-.055*k),(-.392,-.555-.006*(k in(1,2)),2.272-.055*k),(-.322,-.500,2.268-.055*k)] for k in range(4)]
  hnd=lambda P:hand(P,(-.440,-.440,2.180),(.125,.098,.128),F,[(-.455,-.43,2.275),(-.395,-.465,2.335),(-.335,-.475,2.335)])
  clay('Hand',(-.6,-.64,1.98),(-.22,-.28,2.42),.0065,hnd,skin)
 else:
  stud((.805,-.285,1.815),.021)
  F=[[(.782,-.300,1.722-.052*k),(.812,-.398,1.712-.052*k),(.748,-.462,1.706-.052*k)] for k in range(4)]
  hnd=lambda P:hand(P,(.712,-.262,1.650),(.108,.100,.140),F,[(.64,-.265,1.715),(.580,-.345,1.735),(.583,-.428,1.752)])
  clay('Hand',(.5,-.54,1.44),(.9,-.12,1.84),.0065,hnd,skin)

group='Radio';x=.681;y=-.374;z=1.719
box((x,y,z),(.188,.116,.374),rubber,.034)
box((x,y-.045,z+.08),(.19,.067,.187),black,.029)
for k in range(4):box((x,y-.079,z+.05+k*.028),(.125,.011,.01),dial,.004)
tube([(x+.04,y,z+.161),(x+.04,y,z+.268),(x+.04,y,z+.474)],[.037,.017,.013],black,10)
egg((x+.04,y,z+.465),(.017,.017,.035),rubber,n=12)
tube([(x-.048,y,z+.169),(x-.048,y,z+.217)],.022,metal,10)
egg((x-.059,y-.082,z+.151),(.01,.004,.009),fray,n=10)
transform(0,(x,y,z),(-.12,.247,.075))

# Wool scarf: two uneven wraps, a pinched knot, and two flat tails
group='Scarf'
def wrap(zc,w,dd,R,tilt,seed,tw):
 def f(P):
  x,y,z=P;a=np.arctan2(x/w,-y/dd);rho=(np.hypot(x/w,y/dd)-1)*(w+dd)/2;v=z-zc-tilt*np.sin(a)-.02*np.cos(2*a+seed)
  phi=np.arctan2(v,rho);r=np.hypot(rho*1.12,v*.92)
  # Long folds spiral slowly along the wrapped cloth.
  n=noise(np.sin(a)*2+np.cos(phi)*1.1,np.cos(a)*2+np.sin(phi)*1.1,a*0+seed,seed)
  return (r-R*(1+.12*np.sin(3*phi+tw*a+1.9*n)+.075*np.sin(7*phi-tw*a+1.5*n)))*.9
 return f
clay('Wrap low',(-.56,-.5,2.52),(.56,.48,2.9),.0105,wrap(2.690,.360,.300,.116,.050,3,2),cherry)
clay('Wrap high',(-.56,-.5,2.58),(.56,.48,3.0),.0105,wrap(2.795,.372,.302,.112,-.055,5,-2),red)
for i,(m,xs,ys,z1,half) in enumerate([(cherry,(.345,.372,.395),(-.398,-.440,-.455),2.215,.088),(red,(.365,.475,.560),(-.400,-.425,-.372),2.335,.080)]):
 def tail(P):
  x,y,z=P;zs=[z1,(z1+2.68)/2,2.68];cx=np.interp(z,zs,xs[::-1]);cy=np.interp(z,zs,ys[::-1])
  u=x-cx;h=half*np.interp(z,[z1,2.55,2.68],[1,.86,.55])
  v=y-cy+.016*np.sin(u*52+z*4+i+1.5*noise(z*5,z*0,z*0,i))+.008*noise(x*6,z*7,y*0,i)+.4*u*(i*.9)
  return (np.sqrt(np.maximum(np.abs(u)-h,0)**2+np.maximum(np.abs(v)-.010,0)**2+np.maximum(z1-z,0)**2+np.maximum(z-2.69,0)**2)-.022)*.85
 o=clay('Tail',(min(xs)-.2,min(ys)-.12,z1-.05),(max(xs)+.2,max(ys)+.14,2.74),.009,tail,m);tt=caster(o)
 for k in range(8):
  u=xs[2]+half*(k-3.5)/3.7;y=ys[2]-.4*i*.9*(u-xs[2])
  j_=random.uniform(-.012,.012)
  tube([(u,y,z1+.006),(u+j_,y-.006,z1-.045),(u+j_*2.2,y+.004,z1-.092-random.uniform(0,.022))],[.0105,.0100,.0072],fray if i else red,7,3)
clay('Knot',(.16,-.56,2.5),(.52,-.26,2.84),.009,lambda P:ell(P,(.335,-.408,2.680),(.118,.088,.098),(0,.5,0))-.017*np.sin(38*(P[0]*.85+P[2]*.5)+2.5*noise(*[p*7 for p in P],4))-.03*noise(*[p*9 for p in P],8),red)

group='Head'
# Eyes sit low and flush with the face. The ball is large, its opening small.
EX,EY,EZ,ER=.166,-.262,3.238,.122
def face_sdf(P):
 x,y,z=P;ax=np.sqrt(x*x+1e-5);M=(ax,y,z)
 d=ell(P,(0,-.010,3.385),(.420,.402,.430))
 d=su(d,ell(P,(0,-.085,3.095),(.368,.325,.215)),.11)
 d=su(d,ell(M,(.205,-.238,3.108),(.180,.168,.148)),.08)            # cheeks
 d=su(d,ell(P,(0,-.325,2.965),(.110,.075,.060)),.09)               # chin
 d=su(d,cone(M,(.06,-.368,3.370),(.270,-.290,3.372),.030,.026),.09)  # brow
 d=ss(d,ell(M,(EX,-.455,EZ+.004),(.090,.052,.050)),.06)              # sockets
 lids=np.sqrt((ax-EX)**2+(y-EY)**2+(z-EZ)**2)-ER-.009+.006*step(.0,-.06,z-EZ)
 d=su(d,lids,.05)
 # Almond opening: two arcs, slightly lifted at the outer corner.
 u=ax-EX;w=z-EZ-.06*u
 almond=np.maximum(np.hypot(u,w+.030)-.071,np.hypot(u,w-.050)-.082)
 d=ss(d,np.maximum(almond,y-EY+.02),.009)
 d+=.0045*np.exp(-((np.hypot(u,w+.030)-.093)/.007)**2)*step(-.30,-.34,y)*step(.0,.02,w) # lid crease
 # Nose with a soft bridge, round tip, wings and nostrils
 d=su(d,cone(P,(0,-.372,3.300),(0,-.428,3.185),.024,.034),.05)
 d=su(d,ell(P,(0,-.446,3.168),(.050,.042,.041)),.028)
 d=su(d,ell(M,(.043,-.420,3.158),(.026,.030,.025)),.016)
 d=ss(d,ell(M,(.022,-.446,3.129),(.010,.014,.008)),.008)
 # Lips, closed in a small confident smile
 c=3.040+1.15*x*x+.010*x
 d=su(d,ell((x,y,z-c),(0,-.385,.014),(.074,.034,.015)),.016)
 d=su(d,ell((x,y,z-c),(0,-.383,-.018),(.058,.036,.018)),.016)
 d+=.014*np.exp(-((z-c+.001)/.0065)**2)*step(.108,.084,ax)*step(-.2,-.3,y)
 d=ss(d,ell(M,(.110,-.402,3.056),(.013,.015,.013)),.018)
 d+=.006*np.exp(-(x/.016)**2-((z-3.092)/.016)**2)*(y<-.3)
 return d-.0022*noise(x*11,y*11,z*11,9)
def paint(p):
 x,y,z=p;ax=np.abs(x);base=np.array(rgb('D2976A')[:3])[:,None];c=np.repeat(base,len(x),1)
 def mix(c,h,q):return c*(1-q)+np.array(rgb(h)[:3])[:,None]*q
 g=lambda cx,cy,cz,r:np.exp(-((ax-cx)**2+(y-cy)**2+(z-cz)**2)/r**2)
 f=(y<-.2)
 c=mix(c,'C0522F',.80*g(.250,-.35,3.120,.100)*f)
 c=mix(c,'BC4F2E',.62*g(0,-.48,3.165,.052))
 c=mix(c,'A85A3C',.25*g(EX,-.40,EZ,.07)*f)
 # Two-day beard: a cool shadow broken by tiny flecks
 jaw=step(3.135,3.04,z)*step(-.02,-.18,y)+.75*np.exp(-((z-3.118)/.024)**2)*step(.13,.09,ax)*f
 jaw=np.clip(jaw,0,1)*(1-np.exp(-((z-3.058-.5*x*x)/.030)**2)*step(.11,.085,ax))
 fleck=step(.10,.62,noise(x*130,y*130,z*85,17))
 c=mix(c,'6E4A38',jaw*.12);c=mix(c,'38231C',jaw*.07*fleck)
 lip=np.exp(-((z-3.038-1.15*x*x)/.019)**2)*step(.088,.066,ax)*(y<-.33);c=mix(c,'B3553F',.70*lip)
 return c
face=clay('Minh',(-.46,-.58,2.86),(.46,.42,3.84),.0062,face_sdf,skin,paint);ft=caster(face)
cheeks=skin.copy();cheeks.name='Cheeks';t=cheeks.node_tree;nd=t.nodes.new('ShaderNodeVertexColor');nd.layer_name='Blush'
# Multiply the painted colour by the clay's own mottling.
ramp=next(n for n in t.nodes if n.type=='VALTORGB');ramp.color_ramp.elements[0].color=(.86,.84,.82,1);ramp.color_ramp.elements[1].color=(1.05,1.05,1.05,1)
mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1
t.links.new(nd.outputs['Color'],mx.inputs[6]);t.links.new(ramp.outputs['Color'],mx.inputs[7]);t.links.new(mx.outputs[2],t.nodes['Principled BSDF'].inputs['Base Color'])
face.data.materials[0]=cheeks
for s in [-1,1]:
 def ear_sdf(P):
  x,y,z=P;M=(s*x,y,z)
  d=ell(M,(.437,-.020,3.215),(.050,.098,.128),(0,.18,-.25))
  d=su(d,ell(M,(.428,-.045,3.120),(.040,.052,.045)),.03)
  d=ss(d,ell(M,(.487,-.045,3.230),(.030,.058,.082),(0,.18,-.25)),.014)
  return su(d,ell(M,(.455,-.085,3.205),(.022,.020,.030)),.012)
 clay('Ear',(min(s*.34,s*.56),-.18,3.04),(max(s*.34,s*.56),.14,3.38),.0062,ear_sdf,skin)
 egg((s*EX,EY,EZ),(ER,)*3,sclera,n=40)
 gaze=Vector((-s*.045,-1,.0)).normalized();c=Vector((s*EX,EY,EZ))
 iris=c+gaze*(ER*.925);egg(tuple(iris),(.052,.014,.052),eye,(0,0,0),n=28)
 egg(tuple(c+gaze*(ER*1.035)+Vector((-.014,0,.017))),(.0115,.004,.0115),glint,n=12)
 # A fine dark line under the upper lid reads as lashes from the yard.
 rim=[];
 for k in range(9):
  u=-.061+.01525*k;w=(.071**2-u*u)**.5-.030+.06*u;rim.append((s*(EX+u),front(ft,s*(EX+u),EZ+w+.006)-.001,EZ+w+.001))
 tube(rim,[.002,.0045,.006,.007,.0075,.0078,.0075,.007,.003],ink,8,3)
 def brow(P):
  x,y,z=P;M=(s*x,y,z)
  pts=[(a,front(ft,s*a,b)-.002,b) for a,b in [(.084,3.346),(.135,3.370),(.203,3.373),(.264,3.343)]]
  d=chain(M,pts,[.011,.0165,.0150,.006],.02)
  return d+.0012*np.abs(np.sin(120*(z*1.2-s*x*.35)))
 clay('Brow',(min(s*.03,s*.32),-.5,3.33),(max(s*.03,s*.32),-.2,3.47),.005,brow,hair)
# Hair pressed on as one mass, then combed with a tool
def combed(P):
 x,y,z=P;a=np.arctan2(x,y-.06);ax=np.abs(x)
 d=ell(P,(0,.085,3.405),(.462,.415,.480))
 d=su(d,cone((ax,y,z),(.415,-.120,3.50),(.408,-.155,3.245),.060,.022),.05)
 d=su(d,ell(P,(0,.27,3.09),(.27,.17,.13)),.08)
 n=noise(x*3,y*3,z*2.2,23)
 d+=.011*np.abs(np.sin(21*a+2.6*n+3*(z-3.3)))-.006+.003*np.sin(63*a+5*n)
 return si(d,3.035+.05*np.cos(5*a)+.10*step(.1,-.1,y)-z,.03)
clay('Hair',(-.52,-.40,2.96),(.52,.54,3.72),.0075,combed,hair)
LOCKS=[([(.111,-.37,3.652),(-.034,-.412,3.622),(-.19,-.436,3.530),(-.325,-.380,3.478),(-.405,-.300,3.462)],[.074,.082,.064,.040,.010]),
 ([(-.172,-.367,3.601),(-.318,-.340,3.490),(-.405,-.255,3.400),(-.440,-.205,3.345)],[.080,.070,.046,.010]),
 ([(.09,-.400,3.630),(.029,-.455,3.570),(-.020,-.452,3.502),(-.070,-.442,3.470)],[.052,.040,.028,.007]),
 ([(.082,-.382,3.660),(.235,-.396,3.580),(.350,-.325,3.492),(.425,-.245,3.425)],[.076,.078,.052,.012]),
 ([(.249,-.301,3.613),(.365,-.290,3.470),(.425,-.205,3.375),(.440,-.185,3.315)],[.066,.060,.040,.009])]
def fringe(P):
 d=None
 for i,(q,r) in enumerate(LOCKS):
  q=[Vector(v) for v in q];c=chain(P,q,r,.02);ax=(q[-1]-q[0]).normalized();n=ax.cross(Vector((0,-1,0))).normalized()
  t=sum(p*k for p,k in zip(P,n));c=c+.007*np.abs(np.sin(95*t+2*noise(*[p*5 for p in P],i)))
  d=c if d is None else su(d,c,.008)
 return d
clay('Fringe',(-.5,-.54,3.28),(.5,-.12,3.76),.0066,fringe,hair)

# Knitted cap. Each rib is a column of pulled yarn loops.
start=len(pieces[group])
def resample(rows,n):
 zs=np.linspace(0,1,len(rows));t=np.linspace(0,1,n);return [tuple(np.interp(t,zs,[r[k] for r in rows])[i] for k in range(len(rows[0]))) for i in range(n)]
def knitted(name,rows,m,nz,rib,deep,lo=None):
 v=[];f=[];n=48*(12 if final else 8);rows=resample(rows,nz)
 for i,(z,yc,w,dd) in enumerate(rows):
  for k in range(n):
   a=2*pi*k/n;u=(48*k/n)%1-.5
   col=.5+.5*cos(2*pi*u)                      # rib crown
   loop=.5+.5*cos(2*pi*(i/nz*rib-abs(u)*1.15))  # V-shaped stitch
   o=deep*(col**.7)*(.40+.60*loop)-deep*.4
   sag=.010*sin(3*a+1)+.007*sin(5*a+4*z)
   v.append((1.055*w*sin(a)+(o+sag)*sin(a),yc-1.055*dd*cos(a)-(o+sag)*cos(a),z+.006*cos(4*a+1)))
   if i:
    l=(k+1)%n;c=(i-1)*n;f.append((c+k,c+l,c+n+l,c+n+k))
 f.extend([list(reversed(range(n))),list(range(len(v)-n,len(v)))])
 return mesh(name,v,f,m)
dome=[(3.605,.037,.485),(3.729,.031,.500),(3.816,.055,.506),(3.928,.09,.478),(3.994,.115,.424),(4.06,.154,.332),(4.106,.159,.240),(4.133,.134,.119),(4.14,.13,.035)]
knitted('Watch cap',[(z,y,w,w*.95) for z,y,w in dome],cap,120 if final else 64,20,.026)
fold=[(3.557,.48),(3.560,.525),(3.582,.553),(3.607,.560),(3.690,.563),(3.755,.556),(3.786,.540),(3.795,.50)]
knitted('Ribbed fold',[(z,.022,w,.97*w) for z,w in fold],cuff,70 if final else 40,8,.034)
# Small spruce patch, sewn on by hand
j=len(pieces[group])
clay('Patch',(-.15,-.62,3.56),(.15,-.48,3.81),.006,lambda P:np.sqrt(np.maximum(np.abs(P[0])-.108,0)**2+np.maximum(np.abs(P[2]-3.685)-.080,0)**2+np.maximum(np.abs(P[1]+.548+.9*P[0]**2*-1)-.006,0)**2)-.011-.002*noise(*[p*14 for p in P],3),flax)
for z,w in [(3.633,.063),(3.662,.052),(3.693,.038)]:
 tube([(-w,-.566,z),(0,-.571,z+.016),(w,-.566,z)],[.006,.016,.006],dark,8,3);tube([(-w*.55,-.566,z+.022),(0,-.571,z+.045),(w*.55,-.566,z+.022)],[.006,.017,.006],dark,8,3)
egg((0,-.567,3.752),(.011,.006,.020),dark,n=10);box((0,-.565,3.620),(.016,.010,.034),dark,.003)
for s in [-1,1]:stitches((s*.100,-.562,3.612),(s*.100,-.562,3.758),6);stitches((-.096,-.565,3.685+s*.074),(.096,-.565,3.685+s*.074),8)
transform(j,(0,.022,3.685),(0,0,.18),(0,-.036,0))

transform(start,(0,0,3.55),(-.085,-.092,0),(0,0,-.025))
transform(0,(0,0,2.95),(-.045,.016,.131))
origins={'Body':(0,0,1.57),'Head':(0,0,2.932),'Scarf':(0,0,2.708),'Pack':(0,.376,2.38),'Arm.R':(-.44,0,2.494),'Arm.L':(.44,0,2.494),'Leg.R':(-.227,0,1.59),'Leg.L':(.227,0,1.59),'Radio':(.688,-.35,1.659)}
# One transform per part, retaining joint origins for downstream rigging.
root=bpy.data.objects.new('Minh',None);scene.collection.objects.link(root)
nodes={}
bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=face
bpy.ops.object.convert(target='MESH')
for key,obs in list(pieces.items()):
 bpy.ops.object.select_all(action='DESELECT')
 for ob in obs:ob.select_set(True)
 bpy.context.view_layer.objects.active=obs[0]
 bpy.ops.object.join();ob=bpy.context.object;ob.name=key;ob.data.name=key;nodes[key]=ob
 if final:
  # The voxel grid is denser than any view needs. Keep the repository light.
  mod=ob.modifiers.new('Trim','DECIMATE');mod.ratio=.34;bpy.ops.object.modifier_apply(modifier='Trim')
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 scene.cursor.location=origins[key];bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
 ob.parent=root
# Link accessories to the body, retaining their world transforms
for key in nodes:
 if key=='Body':continue
 ob=nodes[key];par=nodes['Arm.L' if key=='Radio' else 'Body']
 ob.parent=par;ob.matrix_parent_inverse=par.matrix_world.inverted()
root.name='Minh';root.scale=(.45,)*3
bpy.context.view_layer.update()
scene.cursor.location=(0,0,0)
print('MODEL TRIANGLES',sum(len(ob.data.loop_triangles) for ob in nodes.values()),flush=True)
if final:
 bpy.ops.export_scene.gltf(filepath=out+'Minh.glb',export_format='GLB',export_yup=True,export_cameras=False,export_lights=False,export_vertex_color='MATERIAL',export_draco_mesh_compression_enable=True)
group='Scene'
def wood(name,h,rough=.8):
 m=mat(name,h,rough,0,40,.35);t=m.node_tree;co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(5,5,.35)
 t.links.new(co.outputs['Object'],mp.inputs['Vector'])
 for n in t.nodes:
  if n.type=='TEX_NOISE':t.links.new(mp.outputs['Vector'],n.inputs['Vector'])
 return m
teal=wood('Barn paint','1E4448');cream=wood('Barn trim','B9A584');plank=wood('Old fence','5A4331')
stone=mat('River stone','6B6A62',.72,0,30,.3);leafm=mat('Cabbage','5F7F3C',.55,0,30,.5);moss=mat('Grass','5C6E2C',.8);pump=mat('Pumpkin','B5601F',.5,0,30,.3);dry=mat('Dry leaf','9A6A2C',.7)
iron=mat('Lantern iron','1F2222',.5,.7);flame=mat('Flame','FFB55E',.4);flame.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=rgb('FF9E45');flame.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=9
soil=mat('Yard soil','3A2C22',.85,0,24);tt_=soil.node_tree
geo=next(n for n in tt_.nodes if n.type=='NEW_GEOMETRY');n1=tt_.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=1.9;n1.inputs['Detail'].default_value=6
wet=tt_.nodes.new('ShaderNodeValToRGB');wet.color_ramp.elements[0].position=.42;wet.color_ramp.elements[0].color=(.26,)*3+(1,);wet.color_ramp.elements[1].position=.6;wet.color_ramp.elements[1].color=(.9,)*3+(1,)
tt_.links.new(geo.outputs['Position'],n1.inputs['Vector']);tt_.links.new(n1.outputs['Fac'],wet.inputs['Fac']);tt_.links.new(wet.outputs['Color'],tt_.nodes['Principled BSDF'].inputs['Roughness'])
def groundz(x,y):
 r=np.hypot(x,y+.02);k=step(.28,.75,r)
 z=.060*noise(x*1.7,y*1.7,x*0,1)+.026*noise(x*6,y*6,x*0,2)+.015*noise(x*19,y*19,x*0,3)+.011*noise(x*47,y*47,x*0,4)
 return z*k+(1-k)*(.006*noise(x*19,y*19,x*0,3)+.003*noise(x*47,y*47,x*0,4)-.005)
gn=340 if final else 260;gx,gy=np.meshgrid(np.linspace(-4,6,gn),np.linspace(-3.2,5,gn),indexing='ij');gz=groundz(gx,gy)
gi=np.arange(gn*gn).reshape(gn,gn);ground=mesh('Yard',np.stack([gx,gy,gz],-1).reshape(-1,3).tolist(),np.stack([gi[:-1,:-1],gi[1:,:-1],gi[1:,1:],gi[:-1,1:]],-1).reshape(-1,4).tolist(),soil)
R=random.Random(7);on=lambda x,y:float(groundz(np.array([x],'f4'),np.array([y],'f4'))[0])
def put(o,loc,scale=1,rot=(0,0,0)):
 p=o.copy();scene.collection.objects.link(p);p.location=loc;p.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale;p.rotation_euler=rot;pieces[group].append(p);return p
def rock(seed):
 return clay('Stone',(-1.3,)*3,(1.3,)*3,.085,lambda P:ell(P,(0,0,0),(1,.8,.62))+.30*noise(*[p*1.3 for p in P],seed)+.08*noise(*[p*4 for p in P],seed+1),stone)
rocks=[rock(40+i) for i in range(5)]
def leaf_blade(w,l,cup):
 n=9;v=[];f=[]
 for i in range(n):
  for k in range(n):
   u=k/(n-1)*2-1;t=i/(n-1);hw=w*sin(pi*min(1,.12+t*.80))**.6
   v.append((u*hw,-l*t*.55,l*(t-.35*t*t)+cup*u*u-.10*l*t**4+.03*l*sin(9*t+4*u)*abs(u)))
   if i and k:b=i*n+k;f.append((b-n-1,b-n,b,b-1))
 o=mesh('Leaf',v,f,leafm);so=o.modifiers.new('Thick','SOLIDIFY');so.thickness=.008;o.modifiers.new('Soft','SUBSURF').render_levels=2;return o
blade=leaf_blade(.15,.26,.05);heart=clay('Heart',(-.16,)*3,(.16,)*3,.008,lambda P:ell(P,(0,0,0),(.13,.13,.12))-.006*np.abs(np.sin(9*np.arctan2(P[0],P[1])+5*P[2])),leafm)
def cabbage(x,y,k):
 z=on(x,y);put(heart,(x,y,z+.13*k),k)
 for ring,(n,tilt,sc) in enumerate([(5,-.12,.80),(7,.28,1.0),(8,.72,1.12)]):
  for i in range(n):put(blade,(x,y,z+.02*k),k*sc*R.uniform(.9,1.1),(tilt+R.uniform(-.1,.1),0,2*pi*(i+.5*ring)/n+R.uniform(-.15,.15)))
def gourd(x,y,k):
 o=clay('Gourd',(-1.15,-1.15,-.9),(1.15,1.15,.9),.03,lambda P:ell(P,(0,0,0),(1,1,.76))+.10*np.abs(np.cos(5*np.arctan2(P[0],P[1])))*1.-.05+.25*np.exp(-(P[0]**2+P[1]**2)/.05)*(P[2]>0),pump)
 o.location=(x,y,on(x,y)+.66*k);o.scale=(k,)*3;z=on(x,y)+1.25*k;tube([(x,y,z-.1*k),(x+.03*k,y,z+.1*k),(x+.15*k,y-.02,z+.28*k)],[.13*k,.09*k,.10*k],plank,8,4)
# Dry-stone edge and a planted bed to the left, pumpkins by the barn
for i in range(15):
 x=-1.55+.05*sin(i);y=-.9+i*.25
 put(R.choice(rocks),(x+R.uniform(-.03,.03),y,on(x,y)+.06),R.uniform(.13,.17),(R.uniform(-.3,.3),R.uniform(-.3,.3),R.uniform(0,6)))
 if i%2:put(R.choice(rocks),(x+.02,y+.12,on(x,y)+.20),R.uniform(.09,.12),(R.uniform(-.3,.3),R.uniform(-.3,.3),R.uniform(0,6)))
for x,y,k in [(-1.05,.55,.95),(-.72,1.18,1.05),(-1.15,1.35,.9),(-.35,1.75,.9),(1.55,.35,.85)]:cabbage(x,y,k)
for x,y,k in [(1.18,1.32,.25),(1.62,1.10,.19),(1.48,1.62,.22)]:gourd(x,y,k)
for i in range(520):
 x=R.uniform(-2.6,3.4);y=R.uniform(-1.9,2.1)
 if x*x+(y+.05)**2<.20:continue
 put(R.choice(rocks),(x,y,on(x,y)+.002),R.choice([.008,.011,.014,.02,.03]) if R.random()<.94 else .055,(R.random()*3,R.random()*3,R.random()*6))
v=[];f=[]
for c in range(260):
 cx=R.uniform(-2.6,3.4);cy=R.uniform(-1.5,2.1)
 if cx*cx+cy*cy<.34 or (-.5<cx<.9 and cy<-.25 and R.random()<.7):continue
 for b in range(R.randint(14,30)):
  x=cx+R.gauss(0,.05);y=cy+R.gauss(0,.05);z=on(x,y)-.005;h_=R.uniform(.04,.12);a=R.uniform(0,2*pi);lean=R.uniform(.01,.05);w=.0045;k=len(v)
  for t in (0,.5,1):
   px=x+cos(a)*lean*t*t;py=y+sin(a)*lean*t*t;q=w*(1-t*.85);v+=[(px-sin(a)*q,py+cos(a)*q,z+h_*t),(px+sin(a)*q,py-cos(a)*q,z+h_*t)]
  f+=[(k,k+1,k+3,k+2),(k+2,k+3,k+5,k+4)]
mesh('Grass',v,f,moss)
for i in range(26):
 x=R.uniform(-1.6,2);y=R.uniform(-1.3,1.2)
 if x*x+y*y<.15:continue
 o=egg((x,y,on(x,y)+.014),(.016,.045,.004),dry,(R.uniform(-.3,.3),R.uniform(-.3,.3),R.uniform(0,6)),10)
# Barn wall, braced doors and fence
for i in range(34):box((-3+i*.235,2.55+R.uniform(-.008,.008),1.6),(.226,.06,3.6),teal,.012)
for x in (.25,1.55,2.85):box((x,2.47,1.15),(.13,.06,2.5),cream,.014)
for z in (.12,1.18,2.33):box((1.55,2.46,z),(2.7,.055,.13),cream,.014)
for x in (.9,2.2):
 for q in (-1,1):box((x,2.475,.65),(.10,.045,1.50),cream,.012,(0,q*.86,0))
for i in range(4):
 x=-2.35+.02*i;y=-.2+i*.85;box((x,y,.5),(.13,.13,1.15+.06*(i%2)),plank,.02,(R.uniform(-.03,.03),R.uniform(-.03,.03),.1*i))
for z in (.42,.82):box((-2.32,1.1,z),(.05,3.1,.12),plank,.015,(.015,0,0))
# Lantern on a post behind his shoulder
box((1.02,1.02,.85),(.09,.09,1.75),plank,.014,(0,.02,.2));box((.86,1.02,1.64),(.46,.06,.06),plank,.012)
LX,LY,LZ=.70,1.02,1.38
tube([(LX,LY,1.62),(LX+.015,LY,1.57),(LX,LY,1.53)],.006,iron);tube([(LX-.065,LY,1.45),(LX-.05,LY,1.52),(LX,LY,1.545),(LX+.05,LY,1.52),(LX+.065,LY,1.45)],.006,iron,7,4)
for z,rr in [(1.29,.078),(1.47,.080)]:
 tube([(LX+rr*cos(k*pi/8),LY+rr*sin(k*pi/8),z) for k in range(16)],.010,iron,8,2,True);egg((LX,LY,z+(.02 if z>1.4 else -.01)),(.076,.076,.030),iron)
for k in range(4):tube([(LX+.072*cos(k*pi/2+.6),LY+.072*sin(k*pi/2+.6),1.29),(LX+.072*cos(k*pi/2+.6),LY+.072*sin(k*pi/2+.6),1.47)],.005,iron)
egg((LX,LY,1.37),(.026,.026,.052),flame)
yard=list(pieces['Scene'])
for o in rocks+[blade,heart]:o.hide_render=True;o.hide_viewport=True
def point(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(name,p,power,h,size):
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.color=rgb(h)[:3];data.shape='DISK';data.size=size
 o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);o.location=p;point(o,(0,0,1))
light('Sunset',(-2.5,-3.5,3.3),270,'FFE2BF',1.9)
light('Skylight',(2.6,-3.0,2.6),105,'CFE0EE',3.2)
light('Rim',(1.9,1.9,2.9),170,'FFB36B',1.0)
light('Barn wash',(.2,.9,3.0),48,'FFC58A',1.2)
bulb=bpy.data.lights.new('Lantern','POINT');bulb.energy=16;bulb.color=rgb('FF9E45')[:3];bulb.shadow_soft_size=.05
bo=bpy.data.objects.new('Lantern',bulb);scene.collection.objects.link(bo);bo.location=(LX,LY-.12,1.37)
scene.world=bpy.data.worlds.new('Dusk');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=rgb('9FB6BE')
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.22
bpy.ops.object.camera_add(location=(-1.55,-5.2,1.72));cam=bpy.context.object;scene.camera=cam
cam.data.lens=88;cam.data.sensor_width=36
point(cam,(.03,0,.93))
# A wide aperture at this distance gives the shallow focus of a macro photograph.
cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.62
def focus(at):cam.data.dof.focus_distance=(Vector(at)-cam.location).length
focus((-.04,-.22,1.45))
scene.render.engine='CYCLES';scene.cycles.samples=320 if final else 48;scene.cycles.use_denoising=True;scene.cycles.max_bounces=6
pref=bpy.context.preferences.addons['cycles'].preferences
if sys.platform=='darwin':
 pref.compute_device_type='METAL';pref.get_devices();scene.cycles.device='GPU'
scene.render.resolution_x=1080;scene.render.resolution_y=1350;scene.render.resolution_percentage=100 if final else 70
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - High Contrast';scene.view_settings.exposure=.25
scene.render.image_settings.file_format='PNG';scene.render.filepath=out+('Minh.png' if final else 'test.png')
if final:
 bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=root;root.select_set(True)
 bpy.ops.wm.save_as_mainfile(filepath=out+'Minh.blend',compress=True)
bpy.ops.render.render(write_still=True)
if final:
 # Profile, front and back on the bare ground
 for o in yard:
  if o!=ground:o.hide_render=True
 bpy.ops.mesh.primitive_plane_add(size=30,location=(0,4.2,0),rotation=(pi/2,0,0));bpy.context.object.data.materials.append(mat('Backdrop','2C4440',.95))
 bo.hide_render=True;cam.data.dof.use_dof=False
 cam.location=(0,-7.8,1.9);point(cam,(0,0,.90));cam.data.lens=78
 scene.render.resolution_x=1800;scene.render.resolution_y=1010;scene.cycles.samples=160
 for k,angle in [(-1,-1.31),(1,2.52)]:
  M=Matrix.Translation((k*1.183,0,0))@Euler((0,0,angle)).to_matrix().to_4x4()
  for o in list(nodes.values()):
   p=o.copy();scene.collection.objects.link(p);p.parent=None;p.matrix_world=M@o.matrix_world
 scene.render.filepath=out+'Minh-views.png'
 bpy.ops.render.render(write_still=True)
