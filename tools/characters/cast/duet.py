"""Stylised adult figures and bedding, for the opt-in private scene only.
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/duet.py -- dist
"""
from pathlib import Path
import sys
from math import exp
sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import *

dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
warm,bronze='efa581','d58c67'
def end(id,ao=.032):
    finish('npcPair'+id,ao)

# Origins at the centre of the pelvis. Separate shoulder, spine and hip
# pivots keep the waist connected as weight moves between limbs.
def torso(m):
    color=bronze if m else warm
    rings=[(-.062,.112,.074),(-.022,.134,.091),(.018,.142,.099),
           (.07,.139,.090),(.13,.114,.080),(.179,.112,.084),(.236,.129,.093),
           (.292,.147,.101),(.34,.155,.10),(.399,.168,.090),(.424,.179,.083),
           (.450,.15,.078),(.463,.117,.066),(.487,.067,.055),(.523,.048,.049),
           (.573,.048,.048),(.622,.056,.055)]
    # The first-person body ends below the near plane of the lens.
    # Keep upper chest and neck out of the view when Minh looks down.
    if m:
        rings=rings[:5]+[(.183,.114,.084),(.259,.13,.097),(.326,.144,.104),(.416,.158,.116),(.53,.159,.114)]
    grid=[]
    for i,(y,w,d) in enumerate(rings[:-1]):
        y1,w1,d1=rings[i+1]
        for j in range(4):
            t=j/4
            yy=y+(y1-y)*t
            row=[]
            for k in range(60):
                a=k*tau/60
                x=(w+(w1-w)*t)*sin(a)
                z=(d+(d1-d)*t)*cos(a)
                if m:
                    x*=1.16;z*=1.08
                if z>0:
                    u=abs(x)
                    z+=(.023 if m else .078)*exp(-((yy-(.337 if m else .314))/.072)**2-((u-.077)/.068)**2)
                    z-=.009*exp(-((yy-.102)/.012)**2-(u/.012)**2)
                    z+=.008*exp(-((yy-.424-.12*u)/.014)**2-((u-.06)/.070)**2)
                else:
                    z+=.008*exp(-(x/.02)**2-((yy-.235)/.255)**2)
                    z-=.014*exp(-((abs(x)-.087)/.05)**2-((yy-.361)/.071)**2)
                # In a first-person drawing the upper edge is behind the
                # eye, never a flat cap facing the lens.
                if m:
                    z-=max(0,yy-.10)*.72
                row.append(Vector((x,yy,z)))
            grid.append(row)
    surface(grid,color,closed=not m)
    for k in (() if m else (-1,1)):
        x,y,z=.083,.307,.165
        S(k*x,y,z,.018,.016,.007,'d57868',16,(0,k*.32,0))
        S(k*(x+.002),y,z+.005,.006,.006,.006,'c76a5c',12)
    S(0,.102,.081 if m else .068,.005,.007,.004,'aa5644',12)
    end('Minh' if m else 'Mai')

def pelvis(m):
    c=bronze if m else warm
    shape([(-.114,.045,.059),(-.096,.083,.091),(-.056,.132,.100),
           (-.024,.158,.105),(.003,.158,.107),(.042,.15,.101),(.076,.128,.085)],c,32)
    for k in (-1,1):
        S(k*.075,-.035,-.061,.091,.097,.079,c,24)
    if m:
        for k in (-1,1):
            S(k*.02,-.092,.088,.028,.04,.029,'c07a5c',16)
    else:
        for k in (-1,1):
            S(k*.013,-.092,.078,.013,.037,.022,'d87f68',16,(.73,k*.1,.04*k))
            S(k*.005,-.095,.087,.005,.030,.013,'b95e5a',14,(.74,0,0))
        S(0,-.081,.103,.004,.005,.004,'d57667',10)
    end('Hips'+('B' if m else 'A'))

torso(False)
torso(True)
pelvis(False)
pelvis(True)
# A separate joint follows the pelvis tilt instead of the camera.
shape([(-.015,.02,.02),(0,.026,.024),(.052,.024,.022),(.116,.021,.021),
       (.145,.022,.021)],bronze,24)
shape([(.125,.021,.020),(.133,.026,.024),(.147,.023,.022),(.162,.014,.015),
       (.165,.007,.007)],'bd695a',24)
spin(0,pi/2,axis='X')
end('Anatomy')
# The length of each link is set by the rig. Cross sections are in metres.
for label,c,m in [('A',warm,False),('B',bronze,True)]:
    for key,rows in (
        ('Arm',[(-.19,.019),(-.12,.051),(.04,.064),(.22,.059),(.45,.049),(.62,.049),(.90,.040),(1,.038),(1.12,.016)]),
        ('Fore',[(-.14,.018),(0,.038),(.17,.042),(.32,.043),(.62,.032),(.92,.024),(1.06,.022)]),
        ('Thigh',[(-.22,.043),(-.105,.083),(.075,.089),(.24,.083),(.42,.079),(.70,.060),(.94,.049),(1.03,.044),(1.12,.02)]),
        ('Shin',[(-.14,.015),(-.04,.047),(.09,.048),(.22,.054),(.36,.053),(.72,.032),(.90,.027),(1.06,.025)])):
        scale=1.19 if m else 1
        shape([(y,r*scale,r*scale*.94) for y,r in rows],c,24)
        spin(0,-pi/2,axis='Z')
        end(key+label)
    for sign,hand in [(1,'R'),(-1,'L')]:
        # The palm is open. A shallow arch and a different tip and
        # knuckle for every finger keep the silhouette legible at 1x.
        shade='efb08d' if m else 'ffc2a6'
        shape([(-.014,.022,.018),(.009,.030,.020),(.036,.041,.017),
               (.066,.042,.014),(.081,.032,.010)],c,22)
        for j,(l,r) in enumerate([(.073,.010),(.080,.010),(.074,.0095),(.059,.008)]):
            x=(.028-.019*j)*sign
            path=[]
            for u in [0,.30,.53,.75,.88,1]:
                path.append((x*(1+.20*u),.066+l*u,-.002-(.017+.003*j)*u*u))
            curl(path,[r*1.13,r*1.05,r,r*.92,r*.85,r*.65],c,12)
            S(*path[-1],r*.74,r*.76,r*.75,c,12)
            x,y,z=path[-2]
            S(x,y,z+r*.81,r*.54,.007,.0017,shade,12,(-.44,0,0))
        curl([(sign*.019,.018,0),(sign*.037,.033,-.006),(sign*.054,.050,-.011),
              (sign*.063,.070,-.023)],[.018,.017,.013,.009],c,14)
        S(sign*.063,.07,-.023,.009,.010,.009,c,12)
        spin(0,-pi/2,axis='Z')
        end('Palm'+label+hand,.017)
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
export(dest,'duet')
