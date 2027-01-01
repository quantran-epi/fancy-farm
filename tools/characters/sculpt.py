"""Clay sculpting shared by Minh and the cast. Import into Blender 4.3.2.

Importing clears the scene. Every mesh joins `pieces[sculpt.group]`.
Pass `final` after -- for the fine grid. Drafts use a coarser one.
"""
import bpy, math, os, random, sys
from math import pi,sin,cos,sqrt,atan2,radians,exp
from mathutils import Vector, Matrix, Euler
from collections import defaultdict
import numpy as np, pyopenvdb as vdb
from mathutils.bvhtree import BVHTree
from types import SimpleNamespace
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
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
eye=mat('Obsidian','1C100C',.12);sclera=mat('Sclera','E9DCC6',.25);glint=mat('Light','FFF4CF',.2);murk=mat('Sclera dull','C9C58E',.35)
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

# Coat silhouette shared by the whole household
COAT=[(1.483,0,0,.560,.376),(1.534,0,.001,.566,.380),(1.84,0,.015,.528,.350),(2.02,0,.016,.503,.332),(2.19,0,.01,.508,.334),(2.42,0,0,.531,.337),(2.54,0,0,.505,.318),(2.636,0,.008,.42,.272),(2.72,0,.01,.28,.2)]
def shell(P,grow=0,rows=COAT):
 x,y,z=P;zs=[r[0] for r in rows];W,D,Y=(np.interp(z,zs,[r[k] for r in rows]).astype('f4')+g for k,g in ((3,grow),(4,grow),(2,0)))
 q=2.35;n=(np.abs(x/W)**q+np.abs((y-Y)/D)**q)**(1/q)
 return (n-1)*np.minimum(W,D)*1.05
def jacket(P,lapped=1,rows=COAT):
 x,y,z=P;d=shell(P,0,rows);a=np.arctan2(x,-y)
 low=step(2.0,1.55,z);waist=np.exp(-((z-2.03)/.13)**2);chest=step(2.2,2.5,z);side=np.abs(np.sin(a))
 d-=low*(.020*np.sin(6*a+1.5*noise(a*1.5,z*2,z*0,2))+folds((a,z,z*0),(2.6,1.3,1),.030,7))
 d-=waist*folds((x,y,z+.28*np.abs(x)),(2.2,2.2,11),.040,14)*(.35+.65*side)
 d-=chest*folds((x+.6*z*np.sign(x),y,z),(5,2,4.5),.030,21)
 d-=.008*noise(x*5,y*5,z*4,6)
 front_=step(.02,-.08,y)
 # The left front laps over the right. A raised edge runs down beside the buttons.
 lap=step(.062,.050,x)*step(-.12,-.10,x);d-=lapped*front_*.017*lap
 d+=lapped*front_*.008*np.exp(-((x-.067)/.006)**2)
 d+=.005*np.exp(-((z-1.535)/.005)**2)
 body_=si(d,1.488+.012*np.sin(5*a)-z,.022)
 return ss(body_,np.maximum(shell(P,-.045,rows),z-1.57),.015)
def wrap(zc,w,dd,R,tilt,seed,tw):
 def f(P):
  x,y,z=P;a=np.arctan2(x/w,-y/dd);rho=(np.hypot(x/w,y/dd)-1)*(w+dd)/2;v=z-zc-tilt*np.sin(a)-.02*np.cos(2*a+seed)
  phi=np.arctan2(v,rho);r=np.hypot(rho*1.12,v*.92)
  # Long folds spiral slowly along the wrapped cloth.
  n=noise(np.sin(a)*2+np.cos(phi)*1.1,np.cos(a)*2+np.sin(phi)*1.1,a*0+seed,seed)
  return (r-R*(1+.12*np.sin(3*phi+tw*a+1.9*n)+.075*np.sin(7*phi-tw*a+1.5*n)))*.9
 return f

# One face for everybody. Minh keeps the defaults, others state what differs.
LOOK=dict(tone='D2976A',blush='C0522F',flush=.80,lips='B3553F',beard=1,wide=1,jaw=1,cheek=1,chin=1,
 snout=1,smile=1,open=1,brow=1,arch=0,lift=0,lash=1,sleep=False,rot=0)
# Eyes sit low and flush with the face. The ball is large, its opening small.
EX,EY,EZ,ER=.166,-.262,3.238,.122
def eyeball(s,L):
 egg((s*EX,EY,EZ),(ER,)*3,murk if L.rot else sclera,n=40)
 gaze=Vector((-s*.045,-1,.0)).normalized();c=Vector((s*EX,EY,EZ))
 iris=c+gaze*(ER*.925);k=.024 if L.rot else .052;egg(tuple(iris),(k,.014+.006*L.rot,k),eye,(0,0,0),n=28)
 egg(tuple(c+gaze*(ER*1.035)+Vector((-.014,0,.017))),(.0115,.004,.0115),glint,n=12)
def face(name='Minh',skin=skin,hair=hair,suffix='',**look):
 L=SimpleNamespace(**{**LOOK,**look})
 def face_sdf(P):
  x,y,z=P;ax=np.sqrt(x*x+1e-5);M=(ax,y,z)
  d=ell(P,(0,-.010,3.385),(.420*L.wide,.402,.430))
  d=su(d,ell(P,(0,-.085,3.095),(.368*L.jaw,.325,.215)),.11)
  d=su(d,ell(M,(.205*L.jaw,-.238,3.108),(.180*L.cheek,.168*L.cheek,.148*L.cheek)),.08)            # cheeks
  d=su(d,ell(P,(0,-.325,2.965),(.110*L.chin,.075*L.chin,.060)),.09)               # chin
  d=su(d,cone(M,(.06,-.368,3.370),(.270,-.290,3.372),.030,.026),.09)  # brow
  d=ss(d,ell(M,(EX,-.455,EZ+.004),(.090,.052,.050)),.06)              # sockets
  lids=np.sqrt((ax-EX)**2+(y-EY)**2+(z-EZ)**2)-ER-.009+.006*step(.0,-.06,z-EZ)
  d=su(d,lids,.05)
  # Almond opening: two arcs, slightly lifted at the outer corner.
  u=ax-EX;w=z-EZ-.06*u
  almond=np.maximum(np.hypot(u,w+.030)-.071*L.open,np.hypot(u,w-.050)-.082*L.open)
  if not L.sleep:d=ss(d,np.maximum(almond,y-EY+.02),.009)
  if not L.sleep:d+=.0045*np.exp(-((np.hypot(u,w+.030)-.093)/.007)**2)*step(-.30,-.34,y)*step(.0,.02,w) # lid crease
  # Nose with a soft bridge, round tip, wings and nostrils
  d=su(d,cone(P,(0,-.372,3.300),(0,-.428,3.185),.024,.034),.05)
  d=su(d,ell(P,(0,-.446,3.168),tuple(k*L.snout for k in (.050,.042,.041))),.028)
  d=su(d,ell(M,(.043*L.snout,-.420,3.158),tuple(k*L.snout for k in (.026,.030,.025))),.016)
  d=ss(d,ell(M,(.022,-.446,3.129),(.010,.014,.008)),.008)
  # Lips, closed in a small confident smile
  c=3.040+1.15*L.smile*x*x+.010*x
  d=su(d,ell((x,y,z-c),(0,-.385,.014),(.074,.034,.015)),.016)
  d=su(d,ell((x,y,z-c),(0,-.383,-.018),(.058,.036,.018)),.016)
  d+=.014*np.exp(-((z-c+.001)/.0065)**2)*step(.108,.084,ax)*step(-.2,-.3,y)
  d=ss(d,ell(M,(.110,-.402,3.056),(.013,.015,.013)),.018)
  d+=.006*np.exp(-(x/.016)**2-((z-3.092)/.016)**2)*(y<-.3)
  if L.rot: # a slack jaw and hollow cheeks
   d=ss(d,ell(P,(.012,-.420,3.030),(.098,.085,.046)),.018);d=ss(d,ell(M,(.345,-.270,3.090),(.070,.070,.095)),.06)
  return d-.0022*noise(x*11,y*11,z*11,9)
 def paint(p):
  x,y,z=p;ax=np.abs(x);base=np.array(rgb(L.tone)[:3])[:,None];c=np.repeat(base,len(x),1)
  def mix(c,h,q):return c*(1-q)+np.array(rgb(h)[:3])[:,None]*q
  g=lambda cx,cy,cz,r:np.exp(-((ax-cx)**2+(y-cy)**2+(z-cz)**2)/r**2)
  f=(y<-.2)
  c=mix(c,L.blush,L.flush*g(.250,-.35,3.120,.100)*f)
  c=mix(c,L.blush if L.tone!='D2976A' else 'BC4F2E',.62*g(0,-.48,3.165,.052))
  c=mix(c,'A85A3C',.25*g(EX,-.40,EZ,.07)*f)
  # Two-day beard: a cool shadow broken by tiny flecks
  jaw=step(3.135,3.04,z)*step(-.02,-.18,y)+.75*np.exp(-((z-3.118)/.024)**2)*step(.13,.09,ax)*f
  jaw=L.beard*np.clip(jaw,0,1)*(1-np.exp(-((z-3.058-.5*x*x)/.030)**2)*step(.11,.085,ax))
  fleck=step(.10,.62,noise(x*130,y*130,z*85,17))
  c=mix(c,'6E4A38',jaw*.12);c=mix(c,'38231C',jaw*.07*fleck)
  lip=np.exp(-((z-3.038-1.15*L.smile*x*x)/.019)**2)*step(.088,.066,ax)*(y<-.33);c=mix(c,L.lips,.70*lip)
  if L.rot:
   c=mix(c,'3A3C34',.62*g(EX,-.40,EZ,.105)*f);c=mix(c,'2A1518',np.exp(-(x/.090)**4-((z-3.030)/.042)**4)*(y<-.30));c=mix(c,'5C6A4C',.45*step(.05,.5,noise(x*6,y*6,z*6,33)))
  return c
 head=clay(name,(-.46,-.58,2.86),(.46,.42,3.84),.0062,face_sdf,skin,paint);ft=caster(head)
 cheeks=skin.copy();cheeks.name='Cheeks'+suffix;t=cheeks.node_tree;nd=t.nodes.new('ShaderNodeVertexColor');nd.layer_name='Blush'
 # Multiply the painted colour by the clay's own mottling.
 ramp=next(n for n in t.nodes if n.type=='VALTORGB');ramp.color_ramp.elements[0].color=(.86,.84,.82,1);ramp.color_ramp.elements[1].color=(1.05,1.05,1.05,1)
 mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1
 t.links.new(nd.outputs['Color'],mx.inputs[6]);t.links.new(ramp.outputs['Color'],mx.inputs[7]);t.links.new(mx.outputs[2],t.nodes['Principled BSDF'].inputs['Base Color'])
 head.data.materials[0]=cheeks
 for s in [-1,1]:
  def ear_sdf(P):
   x,y,z=P;M=(s*x,y,z)
   d=ell(M,(.437,-.020,3.215),(.050,.098,.128),(0,.18,-.25))
   d=su(d,ell(M,(.428,-.045,3.120),(.040,.052,.045)),.03)
   d=ss(d,ell(M,(.487,-.045,3.230),(.030,.058,.082),(0,.18,-.25)),.014)
   return su(d,ell(M,(.455,-.085,3.205),(.022,.020,.030)),.012)
  clay('Ear',(min(s*.34,s*.56),-.18,3.04),(max(s*.34,s*.56),.14,3.38),.0062,ear_sdf,skin)
  if not L.sleep:eyeball(s,L)
  # A fine dark line under the upper lid reads as lashes from the yard.
  rim=[];k_=L.open
  for k in range(9):
   u=(-.061+.01525*k)*(k_ if not L.sleep else 1);w=((.071*k_)**2-u*u)**.5-.030+.06*u if not L.sleep else -.030+5*u*u;rim.append((s*(EX+u),front(ft,s*(EX+u),EZ+w+.006)-.001,EZ+w+.001))
  tube(rim,[L.lash*q for q in (.002,.0045,.006,.007,.0075,.0078,.0075,.007,.003)],ink,8,3)
  def brow(P):
   x,y,z=P;M=(s*x,y,z)
   pts=[(a,front(ft,s*a,b+L.arch*a+L.lift)-.002,b+L.arch*a+L.lift) for a,b in [(.084,3.346),(.135,3.370),(.203,3.373),(.264,3.343)]]
   d=chain(M,pts,[L.brow*q for q in (.011,.0165,.0150,.006)],.02)
   return d+.0012*np.abs(np.sin(120*(z*1.2-s*x*.35)))
  clay('Brow',(min(s*.03,s*.32),-.5,3.33),(max(s*.03,s*.32),-.2,3.47),.005,brow,hair)
 return head,ft
def lids(skin,ft,**look):
 """Closed eyelids that cover the opening for the moment of a blink."""
 L=SimpleNamespace(**{**LOOK,**look})
 for s in [-1,1]:
  def cover(P):
   x,y,z=P;u=s*x-EX;w=z-EZ-.06*u
   almond=np.maximum(np.hypot(u,w+.030)-.071*L.open,np.hypot(u,w-.050)-.082*L.open)
   return si(np.sqrt((s*x-EX)**2+(y-EY)**2+(z-EZ)**2)-ER-.014,np.maximum(almond-.012,y-EY),.006)
  clay('Lid',(s*EX-.12,EY-.16,EZ-.1),(s*EX+.12,EY+.02,EZ+.12),.006,cover,skin)
  tube([(s*(EX+u),EY-(ER+.014)*(1-((u*u+(5*u*u-.030)**2)/(ER+.014)**2))**.5-.002,EZ-.030+5*u*u) for u in [-.06+.015*k for k in range(9)]],[.003,.006,.0075,.0085,.009,.0085,.0075,.006,.003],ink,8,3)

# --- Cloth and hats shared by the cast ---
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
def moustache(m,wide=1,thick=1):
 def tache(P):
  x,y,z=P;M=(np.sqrt(x*x+2e-5)/wide,y,z)
  d=chain(M,[(.004,-.452,3.098),(.062,-.452,3.084),(.128,-.418,3.068),(.178,-.372,3.090)],[q*thick for q in (.028,.036,.026,.007)],.02)
  return d+.005*np.abs(np.sin(70*(M[0]*.55+z*1.1)))
 clay('Moustache',(-.24*wide,-.54,2.98),(.24*wide,-.30,3.18),.0055,tache,m)
def kerchief(m,at=0,seed=6):
 """A wrapped neckerchief. The knot sits `at` to one side."""
 back=.5*at*at
 clay('Kerchief',(-.52,-.5,2.52),(.52,.46,2.95),.0105,wrap(2.735,.335,.285,.098,.035,seed,2),m)
 for k,(x1,z1) in enumerate([(-.125,2.455),(.105,2.430)]):
  def tail(P):
   x,y,z=P;x=x-at;y=y-back;k_=np.clip((z-z1)/(2.66-z1),0,1);u=x-x1*(1-k_);h=.066*(1-k_)+.022
   v=y+.432-.030*k_+.012*np.sin(u*50+k)
   return (np.sqrt(np.maximum(np.abs(u)-h,0)**2+np.maximum(np.abs(v)-.008,0)**2+np.maximum(z1+.45*np.abs(u+.03*(1-2*k))-z,0)**2+np.maximum(z-2.67,0)**2)-.019)*.8
  clay('Kerchief tail',(at-.26,-.54,2.36),(at+.26,-.26,2.72),.0085,tail,m)
 clay('Kerchief knot',(at-.12,-.54,2.56),(at+.12,-.28,2.78),.0085,lambda P:ell(P,(at,-.428+back,2.672),(.066,.050,.056))-.010*noise(*[p*13 for p in P],5),m)
def headset():
 # Headset on the right ear with a boom to the mouth
 clay('Ear cup',(-.62,-.20,3.06),(-.38,.16,3.40),.0075,lambda P:si(ell(P,(-.480,-.020,3.225),(.085,.130,.150)),-P[0]-.555,.02)-.002*noise(*[p*9 for p in P],3),rubber)
 egg((-.556,-.02,3.225),(.012,.060,.070),dial,n=20)
 tube([(-.50,-.06,3.56),(-.525,-.03,3.45),(-.520,-.02,3.34)],[.020,.022,.024],black,10,4)
 tube([(-.525,-.09,3.170),(-.478,-.28,3.060),(-.330,-.415,3.005),(-.205,-.462,3.012)],[.013,.011,.010,.010],black,9,5)
 egg((-.180,-.466,3.016),(.040,.026,.026),black,n=16)
def sling(strap,*layers):
 """Rifle sling: over the left shoulder, across the chest, under the right arm."""
 sl=lambda x,z:min(front(b,x,z,.030) for b in layers)
 tube([(.345,.10,2.700),(.365,-.06,2.715),(.290,-.275,2.57),(.200,sl(.200,2.38),2.38),(.060,sl(.060,2.19),2.19),(-.100,sl(-.100,2.00),2.00),(-.250,sl(-.250,1.84)-.05,1.84),(-.430,-.325,1.700),(-.545,-.170,1.635),(-.590,-.02,1.60)],.026,strap,10,5)
def beret(m):
 def cap_(P):
  x,y,z=P
  d=ell((x+.10*step(3.6,3.95,z),y-.03,z),(0,.02,3.765),(.600,.555,.205))
  d=su(d,ell(P,(-.30,-.04,3.735),(.340,.360,.150),(0,-.30,0)),.10)
  d=ss(d,ell(P,(.20,-.10,4.02),(.36,.42,.11),(0,.20,0)),.10)
  a=np.arctan2(x,-y);d-=folds((a,z,x),(2.1,3.0,1.2),.022,41)*step(3.92,3.66,z)+.010*noise(x*4,y*4,z*4,42)
  return si(d,3.60-z,.03)
 return clay('Beret',(-.76,-.66,3.5),(.66,.70,4.06),.0105,cap_,m)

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
 t=caster(pieces[group][-4]);y=front(t,0,3.79)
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
 t=caster(pieces[group][-1]);y=front(t,-.15,3.63)
 # A leather tag with a stitched edge, off centre
 tag=dye('Cap tag','6B4026',K,rough=.55,cloth=60,wear=.5);box((-.15,y-.004,3.630),(.130,.026,.092),tag,.010,(0,0,-.27))
 for u in (-.050,.050):stitches((-.15+u,y-.022-.27*u,3.600),(-.15+u,y-.022-.27*u,3.662),4)
 egg((-.15,y-.020,3.630),(.018,.008,.022),brass,n=12)
 if rank:chevrons((.10,front(t,.10,3.66)-.004,3.640),1,rank)
def beret_hat(K,main,band,rank,brass):
 felt=dye('Felt',main,K,rough=.95,cloth=120);strap=dye('Cap band',band,K,rough=.8,cloth=110);j=len(pieces[group]);beret(felt);bt=caster(pieces[group][j])
 clay('Beret band',(-.58,-.58,3.5),(.58,.60,3.70),.009,lambda P:np.sqrt(np.maximum(np.abs(np.hypot(P[0],(P[1]-.02)*1.04)-.502)-.010,0)**2+np.maximum(np.abs(P[2]-3.592)-.036,0)**2)-.016-.003*noise(*[p*9 for p in P],7),strap)
 egg((-.04,.05,topz(bt,-.04,.05,.012)),(.018,.018,.032),felt,n=12)
 y=front(bt,.21,3.735);box((.21,y-.004,3.735),(.094,.024,.094),brass,.006,(0,pi/4+.1,0));box((.21,y-.018,3.735),(.056,.018,.056),strap,.004,(0,pi/4+.1,0));egg((.21,y-.032,3.735),(.014,.008,.014),brass,n=10)
 if rank:chevrons((.0,-.552,3.598),1,rank)
HATS=dict(cap=field_cap,beret=beret_hat,knit=knit_cap)

# --- Joining, lighting and baking ---
def assemble():
 """Join each group into one object."""
 nodes={}
 bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=next(iter(pieces.values()))[0];bpy.ops.object.convert(target='MESH')
 for key,obs in pieces.items():
  bpy.ops.object.select_all(action='DESELECT')
  for ob in obs:ob.select_set(True)
  bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();ob=bpy.context.object;ob.name=key;nodes[key]=ob
  bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
  print('NODE',key,len(ob.data.polygons),flush=True)
 return nodes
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
# Weight says how much detail a pigment deserves per area.
WEIGHT={'Cheeks':4,'Espresso':1.6,'Honey clay':1.3,'Coffee':5,'Obsidian':9,'Sclera':2,'Light':9,'Navy':.3}
def parts(node,budget,frame,least=60):
 import mobile
 me=bpy.data.objects[node].data;area=defaultdict(float);count=defaultdict(int)
 for p in me.polygons:area[p.material_index]+=p.area;count[p.material_index]+=len(p.vertices)-2
 names_=[m.name for m in me.materials];w={i:a*WEIGHT.get(next((k for k in WEIGHT if names_[i].startswith(k)),''),1) for i,a in area.items()}
 total=sum(w.values())
 return [mobile.select(node,names_[i],min(count[i],max(least,round(budget*w[i]/total))),frame) for i in sorted(w)]
# Heads sit a little lower than Minh's tilted one.
def up(low=.040):return lambda x,y,z:(.45*x,.45*(z-low)-1.408,-.45*y)
def lie(low=.040):
 def f(x,y,z):a,b,c=up(low)(x,y,z);return 1.12*a,1.12*c+.089,-1.12*b
 return f
def stand(x,y,z):return .45*x,.45*z,-.45*y
def bake(p):
 import mobile;return mobile.bake(p,studio=True)
def sleeves(pack,K,cloth,cuff,g=.96):
 import mobile
 sleeve=lambda m,rows,*a:mobile.tube(m,[(x,q*g) for x,q in rows],*a)
 pack['npcClayArm'+K]=bake([sleeve(cloth,[(-.21,.040),(-.11,.092),(.06,.110),(.46,.106),(.78,.096),(.99,.095),(1.18,.058)])])
 pack['npcClayWrist'+K]=bake([sleeve(cloth,[(-.21,.041),(-.09,.087),(.2,.099),(.44,.093),(.52,.096),(.78,.080)]),
  sleeve(cuff,[(.51,.086),(.56,.104),(.80,.102),(.86,.088)],12,4)])
