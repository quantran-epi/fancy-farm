"""Stylised adult figures and bedding, for the opt-in private scene only.
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/duet.py -- build_dir
Then run mai_skin.py with the rigged GLB and both intermediate packs.
"""
from pathlib import Path
import sys
from math import exp
from random import Random
sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import *

dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
warm,bronze='efa581','d58c67'
def end(id,ao=.032):
    finish('npcPair'+id,ao)

# The lower back, waist and hips share a single surface. Ring spacing is
# tighter under the pelvis and across the shoulder blades. The same local
# coordinates are used for the two contact patches in duet.js.
def torso(m):
    color=bronze if m else warm
    rings=[(-.117,.017,.020,.002),(-.115,.055,.041,-.004),
           (-.106,.092,.067,-.009),(-.090,.124,.087,-.010),
           (-.069,.147,.101,-.010),(-.042,.162,.111,-.008),
           (-.010,.166,.115,-.006),(.024,.158,.107,-.003),
           (.062,.140,.091,0),(.109,.117,.081,0),(.151,.109,.079,0),
           (.19,.114,.083,0),(.236,.127,.093,0),(.292,.147,.101,0),
           (.34,.155,.100,0),(.399,.168,.090,0),(.420,.170,.083,0),
           (.437,.157,.080,0),(.458,.117,.066,0),(.485,.067,.055,0),
           (.516,.046,.048,0),(.573,.047,.048,0),(.622,.056,.055,0)]
    if m:
        rings=rings[:9]+[(.13,.119,.08,0),(.183,.118,.084,0),(.259,.13,.097,0),
                        (.326,.144,.104,0),(.416,.158,.116,0),(.53,.159,.114,0)]
    grid=[]
    steps=60 if m else 108
    rows=spline(rings,3 if m else 4)
    if not m:
        # Extra loops only between the lower ribs and collarbones. Keep the
        # end tangents from the complete spline, not a separate chest mesh.
        rows[48:60]=spline(rings,12)[144:180]
    for y,w,d,mid in rows:
        row=[]
        for k in range(steps):
            a=k*tau/steps
            x=w*sin(a)*(1.13 if m else 1)
            u=abs(x)
            front=cos(a)
            z=mid+d*front
            yy=y
            if front>0:
                # Gradual falloff on the sides, a soft collarbone and a
                # continuous contour from the ribcage to the abdomen.
                if m:
                    chest=exp(-((y-.337)/.074)**2)
                    z+=front**.76*.023*chest*exp(-((u-.075)/.070)**2)
                else:
                    # Long upper slope, shorter rounded underside. Soften the
                    # midline and wrap the outer edge around the ribs.
                    height=y-.304
                    axis=.079-.12*height
                    lateral=((x*x+.000064)**.5-axis)/.081
                    radius=lateral*lateral+(height/(.078 if height<0 else .124))**2
                    dome=max(0,1-radius/1.32)**1.65
                    z+=.095*front**.56*dome
                    z+=.004*exp(-((y-.300)/.009)**2-((u-.077)/.010)**2)
                    z-=.003*exp(-((y-.233-.018*lateral*lateral)/.011)**2-lateral*lateral*2)
                z-=.008*exp(-((y-.107)/.012)**2-(u/.012)**2)
                z+=.007*exp(-((y-.422-.12*u)/.015)**2-((u-.067)/.074)**2)
                z+=.004*front**2*exp(-((y-.045)/.064)**2)
            else:
                # One broad convex contour. The centre crease tapers out
                # under the sacrum and never changes the topology.
                fullness=exp(-((y+.036)/.076)**2)
                z-=(-front)**1.25*fullness*(.015 if m else .034)*(1+1.72*sin(a)**2)
                crease=front**2*fullness*exp(-(x/.018)**2)
                z+=.035*crease
                yy+=.015*crease*exp(-((y+.077)/.046)**2)
                z+=.008*exp(-(x/.020)**2-((y-.235)/.18)**2)
                z-=.013*exp(-((u-.084)/.05)**2-((y-.361)/.074)**2)
            if m:
                z-=max(0,y-.074)*.86
            row.append(Vector((x,yy,z)))
        grid.append(row)
    # Short clay tufts share the torso's vertex stream and skin weights.
    # Sample the actual front rings so the roots follow both body shapes.
    low,high=(-.052,.036) if m else (-.066,.009)
    def extent(t):
        return (.063 if m else .052)*(.31+.69*t)*(1-.25*t**8)
    def coat(x,y):
        def front(row):
            for a,b in zip(row,row[1:]):
                if b.x>=abs(x):
                    return a.z+(b.z-a.z)*(abs(x)-a.x)/(b.x-a.x)
        for a,b in zip(grid,grid[1:]):
            if a[0].y<=y<=b[0].y:
                t=(y-a[0].y)/(b[0].y-a[0].y)
                return front(a)*(1-t)+front(b)*t
    def paint(p,i,j):
        # Warm half-tones at the joints and in the hollow of the spine.
        x,y,z=abs(p.x),p.y,p.z
        shade=.14*exp(-((y+.085)/.044)**2-((x-.073)/.053)**2)
        if z<0:
            shade+=.31*exp(-(x/.016)**2-((y+.040)/.069)**2)
        else:
            shade+=.13*exp(-((x-.076)/.065)**2-((y-.244)/.033)**2)
        base=blend(col(color),col('ae5253'),shade)
        if not m and z>.126:
            r=((x-.077)/.016)**2+((y-.300)/.014)**2
            base=blend(base,col('ce7366'),.62*exp(-r*r)+.22*exp(-r*4))
        if z>0 and low<y<high:
            t=(y-low)/(high-low)
            density=max(0,1-(x/extent(t))**2)*sin(pi*t)**.6
            base=blend(base,col('573435'),.62*density)
        return base
    surface(grid,paint,closed=not m)
    rng=Random(23 if m else 17)
    for _ in range(108 if m else 82):
        t=rng.uniform(.10,.99)
        x=extent(t)*rng.uniform(-1,1)
        y=low+(high-low)*t
        length=rng.uniform(.009,.017)
        drift=rng.uniform(-.005,.005)-.09*x
        path=[]
        for s,rise in [(0,0),(.48,.003),(1,.001)]:
            u=x+s*drift+rise*sin(135*x)
            h=y-length*s
            path.append((u,h,coat(u,h)+rise))
        curl(path,[.0011,.001,.00045],rng.choice(['472e32','624043','79504a']),4)
    if m:
        for k in (-1,1):
            S(k*.017,-.094,.076,.029,.041,.031,'c08063',24,(.19,k*.18,0))
    S(0,.107,.074,.005,.007,.004,'aa5644',14)
    if not m:
        # Match the same waist, shoulder and neckline as the clothed rig.
        for point,normal,_ in v:
            y=point.y
            if y<=0:
                continue
            if y<.414:
                gain=1.18+.090*(y/.414)
                scale=gain+.090*y/.414
                point.y=y*gain
            else:
                scale=.56
                point.y=.526+(y-.414)*scale
            normal.y/=scale
            normal.normalize()
    end('Minh' if m else 'Mai',.022)

torso(False)
torso(True)

# Rounded, graduated rims, sliced from the outer blend into the recess.
# Open at the edges so that no flat cap covers the inset.
def rim(name,rings,colors):
    grid=[]
    for w,h,d in spline(rings,3):
        row=[]
        for i in range(72):
            a=i*tau/72
            x,y=-w*sin(a),h*cos(a)
            if name=='Lips':
                # Cupid's bow, fuller lower lip and tapered corners. The
                # outer edge follows the GLB cheeks, not a flat ellipse.
                arch=cos(a)
                y*=1-.27*sin(a)**2
                if arch>0:
                    y-=.0023*arch**2*exp(-(x/.005)**2)
                else:
                    y*=1.18
                y+=.0015*sin(a)**2
                z=d-.014*(x/.026)**2-.003*max(0,-arch)
                row.append(Vector((x,y,z)))
            else:
                # The outside settles back into the curvature of the pelvis.
                v=.018+y
                depth=d-1.22*x*x-4.1*v*v-.003*sin(a)**2
                # Taper the outer and inner folds separately. Both use
                # the same angular samples in the compressed shape.
                fold=exp(-((w-.025)/.007)**2)
                x*=1-.17*cos(a)**2+.034*sin(2*a)*fold
                depth+=.002*fold+.003*cos(2*a)*fold+.0025*cos(a)*exp(-((w-.032)/.006)**2)
                depth+=.002*exp(-(x/.009)**2-((v-.064)/.011)**2)
                row.append(Vector((x,-depth,v)))
        grid.append(row)
    def tint(p,i,j):
        t=(len(colors)-1)*j/(len(grid)-1)
        k=min(len(colors)-2,int(t))
        return blend(col(colors[k]),col(colors[k+1]),t-k)
    surface(grid,tint,closed=False)
    end(name,.012)
    # Matching topology for relaxed and loaded tissue. The outer boundary
    # stays seated on the face or body while the inside narrows to a slit.
    rest=[]
    for j,row in enumerate(grid):
        t=min(1,j/(len(grid)*.62))
        falloff=t*t*(3-2*t)
        ring=[]
        for x,y,z in row:
            if name=='Lips':
                # At rest the original lips are visible, not a second rim.
                # Blend into the existing lower lip just below the seam.
                v=y*(.66-.57*falloff)
                depth=.006-.013*(x/.022)**2-.006*((v+.006)/.006)**2
                ring.append(Vector((x*.91,v,min(depth,z+.004))))
            else:
                ring.append(Vector((x*(.95-.84*falloff),y-.0015*falloff,
                                    .018+(z-.018)*(1-.22*falloff))))
        rest.append(ring)
    surface(rest,'bd6060' if name=='Lips' else tint,closed=False)
    end('Rest'+name,.012)

rim('Lips',[(.033,.019,-.022),(.030,.017,-.015),(.027,.015,-.005),
            (.025,.013,.004),(.022,.010,.004),(.020,.008,-.001),
            (.017,.007,-.004),(.0001,.0001,-.005)],
    ['daa083','cf806d','bc5c5a','d56a65','943d44','602834','412129'])
rim('Contour',[(.052,.076,.101),(.047,.071,.111),(.041,.065,.118),
               (.036,.060,.123),(.032,.055,.122),(.029,.048,.118),
               (.027,.043,.120),(.025,.039,.125),(.023,.033,.126),
               (.021,.028,.122),(.019,.025,.118),(.016,.019,.112),(.003,.004,.109)],
    ['efa581','eba182','e38f75','a9504e','d8766a','ac454c','762b41'])

# A tapered, cupped surface resting behind the lower lip. The root stays
# inside the jaw while the tip rolls forward and to the side.
tongue=[]
for z,w,h,bend in spline([(-.014,.012,.005,0),(-.003,.016,.007,0),
        (.010,.016,.006,.001),(.023,.014,.006,.002),
        (.031,.011,.005,.005),(.036,.006,.003,.008),(.038,.002,.001,.009)],3):
    row=[]
    for i in range(32):
        a=tau*i/32
        x=-w*sin(a)
        y=bend+h*cos(a)-.0015*exp(-(x/.004)**2)*max(0,cos(a))
        row.append(Vector((x,y,z)))
    tongue.append(row)
surface(tongue,lambda p,i,j: blend(col('a7374b'),col('ee8988'),j/(len(tongue)-1)))
end('Tongue',.009)

# Smooth longitudinal sections. Let each ring vary around its axis,
# including the underside, rather than revolving a constant circle.
profile=spline([(-.024,.023,.021,.002),(0,.027,.025,.001),(.014,.026,.024,0),
                (.038,.025,.024,-.001),(.069,.024,.023,-.001),
                (.096,.023,.022,.001),(.111,.022,.021,.001),
                (.120,.021,.020,.001),(.124,.021,.020,0),
                (.128,.024,.022,0),(.132,.026,.024,0),
                (.137,.026,.024,0),(.144,.024,.023,0),
                (.152,.021,.020,0),(.159,.015,.015,0),
                (.163,.009,.010,0),(.165,.002,.003,0)],3)
grid=[]
for y,w,d,mid in profile:
    row=[]
    for k in range(52):
        a=tau*k/52
        arc=cos(a)
        ridge=exp(-((y-.130)/.012)**2)
        axial=y-.005*arc*ridge
        x=w*sin(a)*(1+.025*cos(2*a)-.016*arc)
        z=mid+d*arc+.0017*exp(-(x/.006)**2)*max(0,arc)**3
        row.append(Vector((1.06*x,axial,1.06*z)))
    grid.append(row)
def tint(p,i,j):
    t=min(1,max(0,(profile[j][0]-.118)/.016))
    base=blend(col('c77c5d'),col('bb645b'),t*t*(3-2*t))
    crease=.36*exp(-((profile[j][0]-.124)/.004)**2)
    shade=.11*(1+cos(tau*i/52))
    return blend(base,col('883e40'),crease+shade)
surface(grid,tint)
spin(0,pi/2,axis='X')
end('Anatomy',.012)
# Mai's limbs and hands come directly from the skinned GLB.
r=.052
S(0,0,0,r,r*.92,r,bronze,20)
end('ElbowB',.02)
S(0,0,0,r*1.02,r*.95,r*1.04,bronze,20)
end('KneeB',.02)
# The length of each link is set by the rig. Cross sections are in metres.
for key,rows in (
    ('Arm',[(-.19,.019),(-.12,.051),(.04,.064),(.22,.059),(.45,.049),(.62,.049),(.90,.040),(1,.038),(1.12,.016)]),
    ('Fore',[(-.14,.018),(0,.038),(.17,.042),(.32,.043),(.62,.032),(.92,.024),(1.06,.022)]),
    ('Thigh',[(-.18,.037),(-.060,.062),(.075,.076),(.24,.084),(.42,.079),(.70,.060),(.94,.049),(1.03,.044),(1.12,.02)]),
    ('Shin',[(-.14,.015),(-.04,.047),(.09,.048),(.22,.054),(.36,.053),(.72,.032),(.90,.027),(1.06,.025)])):
    scale=1.19
    shape([(y,r*scale,r*scale*.94) for y,r in spline(rows,3)],bronze,32)
    spin(0,-pi/2,axis='Z')
    end(key+'B')
for sign,hand in [(1,'R'),(-1,'L')]:
    # The palm is open. A shallow arch and a different tip and
    # knuckle for every finger keep the silhouette legible at 1x.
    shade='efb08d'
    shape([(-.014,.022,.018),(.009,.030,.020),(.036,.041,.017),
           (.066,.042,.014),(.081,.032,.010)],bronze,22)
    for j,(l,r) in enumerate([(.073,.010),(.080,.010),(.074,.0095),(.059,.008)]):
        x=(.028-.019*j)*sign
        path=[]
        for u in [0,.30,.53,.75,.88,1]:
            path.append((x*(1+.20*u),.066+l*u,-.002-(.017+.003*j)*u*u))
        curl(path,[r*1.13,r*1.05,r,r*.92,r*.85,r*.65],bronze,12)
        S(*path[-1],r*.74,r*.76,r*.75,bronze,12)
        x,y,z=path[-2]
        S(x,y,z+r*.81,r*.54,.007,.0017,shade,12,(-.44,0,0))
    curl([(sign*.019,.018,0),(sign*.037,.033,-.006),(sign*.054,.050,-.011),
          (sign*.063,.070,-.023)],[.018,.017,.013,.009],bronze,14)
    S(sign*.063,.07,-.023,.009,.010,.009,bronze,12)
    spin(0,-pi/2,axis='Z')
    end('PalmB'+hand,.017)
for label,c in [('A',warm),('B',bronze)]:
    S(0,0,.025,.041,.047,.078,c,18)
    S(0,-.014,.078,.047,.031,.08,c,18)
    for j in range(5):
        S((2-j)*.018,-.02,.149-.005*j,.011,.014,.026-.002*j,c,12)
    end('Foot'+label)
# Pillow with rolled edges and a double stitched border.
def border(r,y):
    def arch(a):
        return (-1 if a<0 else 1)*abs(a)**.51
    return [Vector((r*.094*arch(sin(a)),y+.0014*sin(a*4),r*.057*arch(cos(a))))
            for a in (tau*i/48 for i in range(48))]
rows=[(.74,-.015),(.94,-.010),(1,-.002),(.96,.006),(.86,.014),(.50,.017),(.28,.014)]
surface([border(r,y) for r,y in rows],'8c3d54')
for r,y,shade in [(1,0,'e49179'),(.938,.009,'ffcf88')]:
    line=border(r,y)
    curl(line+line[:1],.0013,shade,7)
end('Cushion')
S(0,0,0,.004,.004,.009,'fff6e3',10)
end('Drop',.01)
export(dest,'duet')
