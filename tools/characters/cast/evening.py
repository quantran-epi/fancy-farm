"""Adult Mai, off duty. Blender, Y up, face forward along local +Z.
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/evening.py -- dist
"""
import sys
from pathlib import Path
from math import exp, sqrt
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import *

dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
skin='efa581'
hair='321d26'
strand='58303a'
plum='83223c'
dark='54162d'
light='bc4050'
rose='ac3444'
silk='ffc182'
jade='4ca594'

def stroke(nodes,shade,steps=3):
    path=spline(nodes,steps)
    curl([p[:3] for p in path],[max(.00065,p[3]) for p in path],shade,9)

def oval(x,y,w,h):
    return exp(-(x/w)**2-(y/h)**2)

# An open ribbon follows the curvature of the face. Vertex colours shade
# the actual moving surfaces, including the lid margin and the lip seam.
def patch(nx,ny,fn):
    grid=[[fn(i/nx,j/ny) for i in range(nx+1)] for j in range(ny+1)]
    start=len(v)
    for j,row in enumerate(grid):
        for i,(p,c) in enumerate(row):
            u=row[min(i+1,nx)][0]-row[max(i-1,0)][0]
            w=grid[min(j+1,ny)][i][0]-grid[max(j-1,0)][i][0]
            v.append((p,u.cross(w).normalized(),c))
            if i and j:
                q=start+j*(nx+1)+i
                f.extend([(q-nx-2,q-nx-1,q),(q-nx-2,q,q-1)])

def tint(p,i,j):
    x,y,z=abs(p.x),p.y,p.z
    c=col(skin)
    if z<.023:
        return c
    c=blend(c,col('e56468'),.32*oval(x-.055,y+.028,.031,.024))
    c=blend(c,col('ab4d52'),.40*oval(x-.041,y-.010,.030,.012))
    c=blend(c,col('cf6754'),.40*oval(x,y+.041,.016,.007))
    c=blend(c,col('ffd4ad'),.36*oval(x-.049,y+.018,.026,.010))
    c=blend(c,col('9e4146'),.32*oval(x,y+.066,.031,.012))
    c=blend(c,col('ffd3a8'),.36*oval(x,y+.092,.021,.011))
    return blend(c,col('ffc89e'),.38*oval(x,y-.035,.049,.063))

# The nose, philtrum, cheeks, eyelid sockets and chin are sculpted into
# the same surface. Sample it again to seat the eyes and brows.
rings=spline([(-.119,.009,.013,.061),(-.116,.022,.029,.051),(-.110,.036,.043,.042),
              (-.096,.054,.062,.032),(-.071,.073,.080,.017),
              (-.045,.083,.086,.010),(-.023,.091,.089,.006),
              (.002,.092,.091,.003),(.025,.093,.093,.002),(.062,.093,.094,0),
              (.100,.084,.083,0),(.128,.057,.058,0),(.147,.011,.011,0)],5)

def features(x,y):
    u=abs(x)
    z=.012*oval(x,y+.010,.012,.033)+.013*oval(x,y+.031,.011,.013)
    z+=.008*oval(u-.011,y+.038,.006,.006)
    z-=.004*oval(u-.039,y,.023,.013)
    z+=.004*oval(u-.052,y+.022,.032,.022)
    z+=.004*oval(x,y+.097,.023,.013)
    z+=.002*oval(u-.005,y+.051,.003,.008)
    z-=.004*oval(x,y+.082,.024,.009)
    return z

def face_z(x,y):
    for a,b in zip(rings,rings[1:]):
        if y<=b[0]:
            t=(y-a[0])/(b[0]-a[0])
            w,d,m=(u+(v-u)*t for u,v in zip(a[1:],b[1:]))
            return m+d*sqrt(max(0,1-(x/w)**2))+features(x,y)
    return 0

grid=[]
sides=108
for y,w,d,mid in rings:
    row=[]
    for i in range(sides):
        a=tau*i/sides
        x=w*sin(a)
        z=mid+d*cos(a)+(features(x,y) if cos(a)>0 else 0)
        row.append(Vector((x,y,z)))
    grid.append(row)
surface(grid,tint)
for k in (-1,1):
    S(k*.010,-.041,face_z(.010,-.041),.003,.0014,.0016,'ac5b50',12)
    S(k*.092,-.018,0,.015,.027,.016,skin,16)
    S(k*.101,-.019,.012,.006,.016,.005,'dd7960',12)
    stud(k*.100,-.039,.018,.005)
    curl([(k*.1,-.041,.018),(k*.105,-.060,.018)],.0013,gold)
    S(k*.105,-.065,.018,.005,.009,.005,jade,14)
    S(k*.103,-.062,.022,.0016,.0024,.0018,'fff6bf',10)
    def brow(u,v):
        t=u if k>0 else 1-u
        x=k*(.018+.051*t)
        y=.023+.007*sin(pi*t)-.003*t+(.004-.002*t)*(.2+.8*sin(pi*t)**.40)*(2*v-1)
        z=face_z(x,y)+.001+.0017*sin(pi*v)
        return Vector((x,y,z)),blend(col('442332'),col('955750'),.16+.25*v+.27*(1-t)**4)
    patch(24,4,brow)

def lips(u,v):
    x=.059*(u-.5)
    t=abs(2*u-1)
    m=1-.99*t*t
    seam=-.065+.004*t**3+.00055*sin(2*pi*t)
    if v<.5:
        q=2*v
        y=seam-(1-q)*.009*m
        z=.001+.0055*sin(pi*q)**.8
        c=blend(col('c04559'),col('ef8184'),sin(pi*q)**.6)
        c=blend(c,col('ffb1a4'),.68*oval(x+.004,q-.38,.012,.14))
    else:
        q=2*v-1
        y=seam+q*m*(.006+.0018*exp(-((t-.30)/.24)**2))
        z=.001+.005*sin(pi*q)**.8
        c=blend(col('ab3049'),col('e76372'),q)
    c=blend(c,col('8f3544'),.64*exp(-((v-.5)/.075)**2))
    return Vector((x,y,face_z(x,y)+.001+m*z)),c
patch(48,16,lips)

# Continuous swept hair cap. The hairline rises over the temples and
# curves down at the nape. Strands follow the same flow as the base.
def lock(a,t,extra=0):
    edge=1.88-.79*cos(a)+.07*cos(3*a+.65)*max(0,cos(a))**2
    b=.025+t*edge
    sweep=a+.38*(1-t)*sin(a)
    ripple=.0015*cos(22*a+2*t)*sin(b)**2+extra
    return Vector((-.016*(1-t)+(.106+ripple)*sin(b)*sin(sweep),
                   .020+(.144+ripple)*cos(b),
                   -.012+(.118+ripple)*sin(b)*cos(sweep)))
def tone(p,i,j):
    shine=.24+.16*sin(i*tau*22/132+j*.06)+.28*oval(p.x,p.y-.129,.16,.021)
    return blend(col('201624'),col('522b40'),shine)
surface([[lock(i*tau/132,1-j/31) for i in range(132)] for j in range(32)],tone)
S(0,.016,-.044,.100,.132,.092,hair,32)
# Curved ribbons combed back into the chignon. A side part lets the
# fringe cross the forehead with separate, tapered locks at the temples.
def wave(nodes,shade,shine):
    guide=spline(nodes,5)
    def strip(u,v):
        i=round(u*(len(guide)-1))
        x,y,z,r=guide[i]
        a=guide[max(0,i-1)]
        b=guide[min(len(guide)-1,i+1)]
        angle=pi*(v-.5)
        tangent=Vector((b[0]-a[0],b[1]-a[1],b[2]-a[2])).normalized()
        normal=Vector((x,y-.032,z+.023)).normalized()
        cross=normal.cross(tangent).normalized()
        normal=tangent.cross(cross)
        ridge=.46+.038*cos(6*angle+u*2)
        p=Vector((x,y,z))+r*(cross*sin(angle)+normal*ridge*cos(angle))
        glint=(.22+.19*cos(angle*8+u*2))*(sin(pi*v)**2)+.38*exp(-((u-.43)/.09)**2)
        return p,blend(col(shade),col(shine),glint)
    patch(len(guide)-1,14,strip)

wave([(.032,.137,.048,.007),(.028,.119,.080,.025),(.003,.093,.096,.031),
      (-.033,.070,.095,.027),(-.069,.053,.078,.021),(-.091,.020,.050,.014),
      (-.089,-.020,.048,.005),(-.082,-.052,.055,.0005)],'281929','764254')
wave([(.039,.136,.038,.003),(.025,.116,.080,.015),(-.014,.101,.092,.022),
      (-.067,.081,.075,.021),(-.096,.058,.046,.019),(-.107,.021,-.005,.011),
      (-.084,.018,-.085,.003)],'2f1b2e','824757')
wave([(.032,.117,.073,.006),(.053,.090,.088,.022),(.076,.059,.078,.025),
      (.092,.023,.047,.018),(.087,-.011,.052,.009),(.078,-.054,.058,.0006)],'2c1929','734054')
wave([(.043,.134,.054,.004),(.066,.102,.069,.015),(.092,.079,.048,.022),
      (.104,.053,.019,.018),(.108,.021,-.003,.012),(.084,.016,-.077,.004)],'33172d','784354')
for k in (-1,1):
    wave([(.090*k,.063,.057,.008),(.094*k,.018,.041,.011),
          (.090*k,-.017,.046,.009),(.096*k,-.056,.054,.006),
          (.105*k,-.090,.036,.003),(.090*k,-.132,.038,.0006)],'361c2c','864652')
    stroke([(.095*k,.010,.038,.003),(.091*k,-.020,.045,.0024),
            (.095*k,-.047,.055,.002),(.103*k,-.078,.056,.0014),
            (.112*k,-.095,.056,.0005)],'492433',5)
    stroke([(.076*k,.062,.073,.003),(.078*k,.032,.066,.0025),
            (.079*k,.012,.054,.0018),(.083*k,-.015,.051,.0004)],strand,5)
# A fine loose strand across the parting.
stroke([(.033,.111,.091,.002),(.013,.076,.099,.0025),
        (-.016,.054,.098,.0018),(-.043,.037,.091,.0004)],'412235',6)
# Plum blossoms sit on the pin at the temple, rather than behind the bun.
curl([(.102,.095,.042),(.101,.103,.005),(.081,.099,-.064),(.042,.095,-.148)],.0023,gold)
for x,y,z,r in [(.087,.100,.060,.015),(.101,.077,.052,.010),(.105,.110,.031,.008)]:
    for j in range(5):
        a=j*tau/5
        S(x+r*.82*cos(a),y+r*sin(a),z-r*.34*cos(a),r*.62,r*.85,.004,
          'e97179' if j%2 else 'f89b8a',12,(0,.32,a-pi/2))
    stud(x,y,z+.004,r*.42)
# Chignon with two interleaved ropes, a hairpin and plum blossoms.
S(.018,.089,-.125,.085,.078,.067,hair,26)
for j in range(2):
    path=[]
    for i in range(65):
        a=tau*i/64
        r=.056+.009*cos(a*5+j*pi)
        path.append((.018+r*cos(a),.089+r*sin(a),-.151+.012*sin(a*5+j*pi)))
    curl(path,.015,['492536','351d2d'][j],10)
curl([(-.067,.043,-.143),(.127,.148,-.154)],.0036,gold)
for dx,dy,r in [(.107,.148,.013),(.129,.133,.010),(.126,.162,.009)]:
    for i in range(5):
        a=tau*i/5
        S(dx+r*cos(a),dy+r*sin(a),-.155,r*.61,r*.8,r*.47,'f58f88',12,(0,0,a-pi/2))
    S(dx,dy,-.155,r*.56,r*.56,r*.64,gold,12)
finish('npcHeadEvening',.026)
# One curved eyelid aperture on each side. The iris is clipped to its
# outline even at three-quarter angles. Blink scales the entire assembly.
for k in (-1,1):
    def eye(t,v):
        x=k*(.017+.046*t)
        width=sin(pi*t)**.76
        y=-.002+.005*t+(.001+.017*width)*(v-.43)
        z=face_z(x,y)+.0018+.005*width*sin(pi*v)
        dx=x-.038*k
        r=sqrt(dx*dx+(y-.001)**2)
        c=blend(col('fbeae1'),col('c7958f'),.41*(v**3+(1-width)**2))
        if r<.0108:
            c=blend(col('301826'),col('a35a3a'),.84*exp(-((y+.004)/.006)**2))
            c=blend(c,col('251521'),min(1,max(0,(r-.0087)/.002)))
            c=blend(c,col('1e1424'),min(1,max(0,(.0064-r)/.0015)))
        return Vector((x,y,z)),c
    patch(50,20,lambda u,v:eye(u if k>0 else 1-u,v))
    for dx,y,r,color in [(-.003,.004,.0023,'fffaf4'),(.004,-.004,.0012,'ffc78b')]:
        x=k*.038+dx
        S(x,y,face_z(x,y)+.0067,r,r,r*.62,color,12)
    for top in (0,1):
        path=[];rs=[]
        for i in range(25):
            t=i/24
            p,_=eye(t,top)
            path.append((p.x,p.y,p.z+.0006))
            rs.append((.0005+.0013*sin(pi*t)**.5+.0004*t) if top else .00065)
        if top:
            for x,y,r in [(.066,.005,.0015),(.070,.010,.00045)]:
                path.append((k*x,y,face_z(x,y)+.002))
                rs.append(r)
        curl(path,rs,'321926' if top else '9b5354',8)
    for t in [.69,.78,.86]:
        p,_=eye(t,1)
        curl([p,p+Vector((k*.003,.002,.001)),p+Vector((k*.005,.005,0))],[.00095,.0007,.00032],ink,6)
finish('npcEveningEyes',0)

# Soft wrap blouse over dark trousers. Embroidered plum blossoms, piping,
# fabric folds, an enamel clasp and a tie at the small of the back.
shape(spline([(.59,.099,.072),(.628,.151,.109),(.681,.180,.127),(.727,.166,.118),(.793,.116,.090)]), '352b42',44)
shape(spline([(.709,.179,.132),(.74,.162,.119),(.798,.122,.095),(.830,.119,.093),(.865,.123,.095),
       (.913,.129,.102),(.955,.144,.122,0,.015),(.997,.155,.137,0,.019),
       (1.041,.159,.132,0,.016),(1.092,.178,.105),(1.119,.165,.093),
       (1.158,.126,.077),(1.191,.061,.059)]),plum,52,.004)
shape(spline([(1.158,.065,.059),(1.201,.051,.052),(1.265,.044,.05),(1.353,.062,.060)]),skin,28)
for k in (-1,1):
    path=[(k*.053,1.19,.035),(k*.08,1.158,.062),(k*.067,1.11,.096),
          (k*.043,1.058,.142),(k*.008,1.016,.154),(-k*.04,.96,.137),(-k*.101,.887,.077)]
    curl(path,[.021,.021,.018,.017,.016,.012,.005],light if k>0 else dark,12)
    curl([(x,y,z+.014) for x,y,z in path],.0027,silk,6)
    curl([(k*.088,1.157,.067),(k*.060,1.114,.100),(k*.018,1.088,.125),(0,1.079,.131)],.002,gold)
stud(0,1.075,.132,.009)
S(0,1.059,.142,.009,.014,.009,jade,12)
# Fit each edge to the wrapped waist. Continue the embroidered gold trim.
for rows,c in [
    ([(.776,.137,.106),(.789,.131,.102),(.814,.124,.097),(.842,.124,.097)],dark),
    ([(.792,.131,.102),(.807,.127,.099),(.824,.125,.098)],light),
    ([(.790,.132,.103),(.794,.131,.103)],silk),
    ([(.824,.126,.099),(.828,.126,.099)],silk)]:
    shape(rows,c,48)
S(-.056,.809,.091,.014,.014,.006,gold,18,(0,-.42,0))
S(-.056,.809,.095,.009,.009,.006,jade,16,(0,-.42,0))
for x,y,z in [(.102,.886,.078),(.113,.919,.084),(.105,.954,.106),(.135,1.078,.079),(-.083,.742,.109)]:
    for j in range(5):
        a=j*tau/5
        S(x+.011*cos(a),y+.012*sin(a),z-.007*cos(a),.007,.008,.005,'ee9681',9)
    stud(x,y,z,.005)
for k in (-1,1):
    S(.054*k,.813,-.099,.062,.026,.021,light,14,(0,0,.28*k))
    curl([(k*.024,.814,-.102),(k*.052,.725,-.121),(k*.052,.626,-.116)],
         [.022,.019,.015],dark,9)
    curl([(k*.106,1.119,-.079),(k*.111,1.021,-.095),(k*.073,.928,-.085),(k*.046,.821,-.108)],
         [.002,.005,.004,.002],'a02c43',9)
for j in range(5):
    a=j*tau/5
    S(.014*cos(a),1.066+.015*sin(a),-.12,.011,.011,.005,'e78d72',10)
stud(0,1.066,-.124,.007)
# Retarget the embroidery and neckline together, correcting normals
# for the vertical scale of each section of the pattern.
levels=[(.59,.73),(.681,.835),(.810,1.030),(1.088,1.370),(1.184,1.427),(1.36,1.487)]
for p,n,c in v:
    for (y0,h0),(y1,h1) in zip(levels,levels[1:]):
        if p.y<=y1:
            scale=(h1-h0)/(y1-y0)
            p.y=h0+(p.y-y0)*scale
            n.y/=scale
            n.normalize()
            break
finish('npcCoatEvening',.046)
for fore in [False,True]:
    if fore:
        shape(spline([(-.14,.026,.026),(-.03,.050,.047),(.29,.049,.048),(.58,.042,.041),(.96,.031,.030)]),plum,24)
        shape([(.66,.05,.05),(.74,.055,.055),(.87,.045,.045)],dark,20)
        C(0,.773,0,.055,.026,silk,1,0,24)
    else:
        shape(spline([(-.095,.012,.014),(-.055,.034,.032),(.069,.050,.055),(.35,.049,.051),
               (.67,.048,.048),(.83,.049,.049),(1.01,.047,.046),(1.13,.024,.025)]),plum,24)
    spin(0,-pi/2,axis='Z')
    finish('npcWristEvening' if fore else 'npcArmEvening',.035)
# Relaxed hands for the walk and wait. The palm's long axis follows
# the sleeve. Fingers curl slightly towards the leg, with the thumb forward.
for k,side in [(-1,'L'),(1,'R')]:
    shape(spline([(-.095,.011,.030),(-.083,.015,.038),(-.063,.017,.041),
                  (-.040,.019,.038),(-.018,.018,.031),(.012,.020,.028)]),skin,22)
    for i,(length,r) in enumerate([(.067,.010),(.077,.010),(.071,.0095),(.056,.008)]):
        z=.028-.019*i
        path=[]
        for t in [0,.22,.45,.67,.88,1]:
            path.append((-k*(.003*t+.022*t*t),-.079-length*t,z*(1+.13*t)-t*.007))
        curl(path,[r*1.17,r*1.03,r,r*.96,r*.85,r*.65],skin,12)
        S(*path[-1],r*.68,r*.73,r*.67,skin,10)
        x,y,z=path[-2]
        S(x+k*r*.76,y,z,.0018,.006,.0055,'efac99',10,(0,0,-k*.45))
    curl([(-k*.005,-.024,.017),(-k*.014,-.036,.035),(-k*.018,-.057,.049),
          (-k*.024,-.082,.052)],[.017,.015,.012,.008],skin,14)
    S(-k*.024,-.082,.052,.008,.010,.008,skin,12)
    finish('npcEveningPalm'+side,.015)

# The hip, knee and ankle pivots are 844, 452 and 82 mm off the floor.
trousers='352b42'
def leg_piece(name,rows):
    shape(spline([(y,w,d,x,0) for y,w,d,x in rows],3),trousers,32)
    finish('npcEvening'+name,.036)
leg_piece('Thigh',[(-.427,.023,.030,.006),(-.401,.052,.050,.003),
    (-.355,.056,.055,.002),(-.285,.068,.066,0),(-.178,.085,.079,-.002),
    (-.083,.098,.085,-.006),(-.025,.103,.089,-.010),(.032,.093,.076,-.006),
    (.064,.053,.048,0)])
leg_piece('Shin',[(-.39,.033,.030,0),(-.344,.034,.032,0),
    (-.27,.040,.036,-.006),(-.161,.059,.050,-.014),(-.11,.058,.054,-.013),
    (-.052,.049,.05,-.005),(-.008,.054,.05,0),(.031,.037,.033,0)])
# Low slippers and brass piping. The sole sits 82 mm below its hinge.
shape([(-.082,.119,.052,.049,0),(-.078,.121,.054,.049,0),
       (-.07,.120,.053,.049,0)],'341c29',32)
shape(spline([(-.07,.12,.053,.049,0),(-.054,.118,.052,.048,0),(-.041,.100,.050,.033,0),
       (-.02,.069,.044,.011,0),(-.002,.05,.040,0,0),(.024,.042,.037,0,0)]),dark,32)
shape([(.012,.045,.039,0,0),(.017,.045,.039,0,0)],silk,24)
stud(.104,-.032,0,.009)
finish('npcEveningShoe',.04)
export(dest,'evening')
