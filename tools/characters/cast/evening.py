"""Adult Mai, off duty. Blender, Y up, face forward along local +Z.
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/evening.py -- dist
"""
import sys
from pathlib import Path
from math import exp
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

# A single clay surface runs from the jaw over the cheeks and bridge.
def blend(a,b,w):
    return tuple(round(u+(v-u)*w) for u,v in zip(a,b))

def spline(nodes,steps=4):
    out=[]
    for j in range(len(nodes)-1):
        a,b,c,d=(nodes[max(0,min(len(nodes)-1,j+k))] for k in (-1,0,1,2))
        for m in range(steps):
            t=m/steps
            out.append(tuple(y+.5*t*((z-x)+t*(2*x-5*y+4*z-w+t*(3*(y-z)+w-x)))
                             for x,y,z,w in zip(a,b,c,d)))
    return out+[nodes[-1]]

def stroke(nodes,shade,steps=3):
    path=spline(nodes,steps)
    curl([p[:3] for p in path],[max(.00065,p[3]) for p in path],shade,9)

def oval(x,y,w,h):
    return exp(-(x/w)**2-(y/h)**2)

def tint(p,i,j):
    x,y,z=abs(p.x),p.y,p.z
    c=col(skin)
    if z<.023:
        return c
    c=blend(c,col('ef645d'),.50*oval(x-.063,y+.025,.029,.023))
    c=blend(c,col('984053'),.31*oval(x-.046,y-.012,.029,.012))
    c=blend(c,col('ef7761'),.34*oval(x,y+.033,.017,.01))
    return blend(c,col('ffc394'),.44*oval(x,y-.035,.049,.063))

rings=spline([(-.118,.012,.019,.061),(-.115,.029,.034,.052),(-.107,.044,.047,.043),
              (-.089,.064,.070,.026),(-.06,.082,.082,.018),(-.032,.095,.092,.010),
              (-.012,.098,.096,.004),(.009,.097,.096,.002),
              (.036,.097,.095,.003),(.073,.095,.094,0),
              (.101,.083,.082,0),(.128,.060,.059,0),(.147,.011,.011,0)],5)
grid=[]
for y,w,d,mid in rings:
    row=[]
    for i in range(88):
        a=tau*i/88
        x=w*sin(a)
        z=mid+d*cos(a)
        if cos(a)>0:
            u=abs(x)
            z+=.012*oval(u,y+.010,.010,.032)+.016*oval(u,y+.033,.013,.010)
            z+=.009*oval(u-.012,y+.038,.007,.006)
            z-=.004*oval(u-.042,y,.024,.015)
            z+=.004*oval(u-.052,y+.026,.029,.019)
            z-=.004*oval(u,y+.082,.025,.008)
        row.append(Vector((x,y,z)))
    grid.append(row)
surface(grid,tint)
for k in (-1,1):
    S(k*.011,-.041,.111,.003,.0016,.002,'a5524c',10)
    S(k*.097,-.018,0,.017,.028,.018,skin,16)
    S(k*.105,-.019,.012,.008,.016,.006,'dd7960',12)
    stud(k*.107,-.038,.018,.007)
    curl([(k*.107,-.041,.018),(k*.109,-.060,.017)],.0016,gold)
    S(k*.109,-.064,.017,.006,.010,.006,jade,14)
    S(k*.106,-.061,.022,.0018,.003,.002,'fff6bf',10)
    stroke([(k*x,y,z,r) for x,y,z,r in [
        (.017,.027,.097,.0016),(.028,.030,.095,.0038),(.049,.035,.087,.0042),
        (.062,.034,.078,.003),(.076,.026,.063,.0007)]],'472332')
    stroke([(k*x,y,z,r) for x,y,z,r in [
        (.021,.010,.098,.0008),(.037,.017,.093,.0012),(.054,.016,.083,.0012),
        (.067,.009,.073,.00065)]],'bf6c5b')
    stroke([(k*.001,-.063,.102,.003),(k*.008,-.062,.103,.0043),
            (k*.022,-.064,.099,.003),(k*.033,-.060,.094,.0009)],rose)
stroke([(-.029,-.063,.094,.0007),(-.015,-.068,.099,.0043),(0,-.069,.102,.0058),
        (.015,-.068,.099,.0043),(.029,-.063,.094,.0007)],'de6265')
stroke([(-.031,-.061,.096,.0007),(-.016,-.065,.103,.0014),(0,-.065,.107,.0018),
        (.016,-.065,.103,.0014),(.031,-.061,.096,.0007)],'812535')
S(-.004,-.069,.108,.006,.001,.001,'ffae92',10)

# Continuous swept hair cap. The hairline rises over the temples and
# curves down at the nape. Strands follow the same flow as the base.
def lock(a,t,extra=0):
    edge=1.89-.75*cos(a)+.065*cos(4*a)*max(0,cos(a))**2
    b=.025+t*edge
    sweep=a+.38*(1-t)*sin(a)
    ripple=.0024*cos(22*a+2*t)*sin(b)**2+extra
    return Vector((-.016*(1-t)+(.115+ripple)*sin(b)*sin(sweep),
                   .020+(.154+ripple)*cos(b),
                   -.012+(.121+ripple)*sin(b)*cos(sweep)))
def tone(p,i,j):
    shine=.24+.16*sin(i*tau*22/132+j*.06)+.28*oval(p.x,p.y-.129,.16,.021)
    return blend(col('281626'),col('663448'),shine)
surface([[lock(i*tau/132,1-j/31) for i in range(132)] for j in range(32)],tone)
S(0,.016,-.044,.106,.139,.093,hair,32)
for j in range(30):
    a=(j+.27)*tau/30
    curl([lock(a,.95-i*.058,.0011) for i in range(14)],
         [.0007+.0006*sin(pi*i/13) for i in range(14)],'623248' if j%3 else '492439',6)
for k in (-1,1):
    path=[(-.016,.094,.080,.012),(.014*k-.006,.104,.082,.020),
          (.062*k,.087,.073,.021),(.091*k,.056,.050,.017),
          (.107*k,.024,.016,.014),(.102*k,.006,-.045,.012),(.067*k,.031,-.095,.006)]
    stroke(path,'442034' if k>0 else '3b1c2c',5)
    stroke([(x*1.068,y+.003,z+r*.91,r*.085) for x,y,z,r in path],'70394a',5)
    stroke([(k*.082,.063,.061,.009),(k*.092,.025,.049,.010),
            (k*.091,-.014,.047,.007),(k*.095,-.058,.046,.004),
            (k*.106,-.092,.037,.002),(k*.097,-.134,.030,.0006)],'492433',5)
    stroke([(k*.092,.04,.034,.006),(k*.087,-.01,.052,.004),
            (k*.089,-.041,.06,.002),(k*.082,-.087,.058,.0007)],strand)
# Chignon with two interleaved ropes, a hairpin and plum blossoms.
S(.018,.089,-.125,.085,.078,.067,hair,26)
for j in range(2):
    path=[]
    for i in range(65):
        a=tau*i/64
        r=.056+.009*cos(a*5+j*pi)
        path.append((.018+r*cos(a),.089+r*sin(a),-.151+.012*sin(a*5+j*pi)))
    curl(path,.015,['492536','351d2d'][j],10)
curl([(-.091,.043,-.143),(.138,.164,-.154)],.0036,gold)
for dx,dy,r in [(.107,.148,.013),(.129,.133,.010),(.126,.162,.009)]:
    for i in range(5):
        a=tau*i/5
        S(dx+r*cos(a),dy+r*sin(a),-.155,r*.61,r*.8,r*.47,'f58f88',12,(0,0,a-pi/2))
    S(dx,dy,-.155,r*.56,r*.56,r*.64,gold,12)
finish('npcHeadEvening',.026)
# Almond-shaped whites under a continuous upper lash, iris and two catchlights.
for k in (-1,1):
    S(k*.042,0,.086,.023,.0104,.009,'f9e3d7',24,(0,k*.44,k*.085))
    S(k*.041,0,.093,.011,.011,.004,'30192a',20,(0,k*.4,0))
    S(k*.041,-.001,.095,.009,.009,.004,'814033',18,(0,k*.4,0))
    S(k*.041,.001,.097,.0068,.0077,.003,'291728',16,(0,k*.4,0))
    S(k*.041-.003,.004,.101,.0027,.0027,.0016,'fffdf2',12)
    S(k*.041+.003,-.005,.099,.0016,.0016,.0015,'f6bc71',9)
    stroke([(k*x,y,z,r) for x,y,z,r in [
        (.018,-.002,.099,.0009),(.028,.006,.098,.0016),(.041,.009,.094,.002),
        (.052,.010,.088,.0023),(.064,.005,.079,.002),(.072,.009,.073,.0008)]],'261426')
    stroke([(k*.058,.009,.084,.0017),(k*.064,.011,.080,.001),(k*.067,.014,.077,.00065)],ink)
    stroke([(k*.029,-.008,.096,.0007),(k*.043,-.010,.092,.001),
            (k*.056,-.006,.086,.001),(k*.065,.004,.078,.001)],'995052')
finish('npcEveningEyes',0)

# Soft wrap blouse over dark trousers. Embroidered plum blossoms, piping,
# fabric folds, an enamel clasp and a tie at the small of the back.
shape([(.563,.109,.071),(.601,.155,.099),(.681,.175,.119),(.789,.150,.096)],'30263a',36)
shape([(.606,.167,.117),(.654,.183,.128),(.715,.176,.117),(.80,.133,.093),(.865,.125,.093),
       (.913,.134,.102),(.955,.148,.122,0,.015),(.997,.159,.137,0,.019),
       (1.041,.162,.132,0,.016),(1.092,.192,.105),(1.119,.183,.093),
       (1.149,.132,.077),(1.184,.061,.059)],plum,40,.008)
shape([(1.158,.063,.059),(1.201,.05,.052),(1.265,.046,.05),(1.331,.073,.066)],skin,24)
for k in (-1,1):
    path=[(k*.053,1.19,.035),(k*.08,1.158,.062),(k*.067,1.11,.096),
          (k*.043,1.058,.142),(k*.008,1.016,.154),(-k*.04,.96,.137),(-k*.101,.887,.077)]
    curl(path,[.021,.021,.018,.017,.016,.012,.005],light if k>0 else dark,12)
    curl([(x,y,z+.014) for x,y,z in path],.0027,silk,6)
    curl([(k*.088,1.157,.067),(k*.060,1.114,.100),(k*.018,1.088,.125),(0,1.079,.131)],.002,gold)
stud(0,1.075,.132,.009)
S(0,1.059,.142,.009,.014,.009,jade,12)
for y,c in [(.77,dark),(.80,light),(.822,dark)]:
    shape([(y,.151,.109),(y+.013,.155,.112),(y+.035,.147,.107)],c,36)
for x,y,z in [(.102,.886,.078),(.113,.919,.084),(.105,.954,.106),(.135,1.078,.079),(-.083,.692,.107)]:
    for j in range(5):
        a=j*tau/5
        S(x+.011*cos(a),y+.012*sin(a),z-.007*cos(a),.007,.008,.005,'ee9681',9)
    stud(x,y,z,.005)
for k in (-1,1):
    S(.059*k,.813,-.116,.068,.026,.021,light,14,(0,0,.28*k))
    curl([(k*.024,.814,-.127),(k*.056,.725,-.132),(k*.052,.626,-.125)],
         [.022,.019,.015],dark,9)
    curl([(k*.106,1.119,-.079),(k*.111,1.021,-.095),(k*.073,.928,-.085),(k*.046,.821,-.108)],
         [.002,.005,.004,.002],'a02c43',9)
for j in range(5):
    a=j*tau/5
    S(.014*cos(a),1.066+.015*sin(a),-.12,.011,.011,.005,'e78d72',10)
stud(0,1.066,-.124,.007)
finish('npcCoatEvening',.06)
for fore in [False,True]:
    if fore:
        shape([(-.18,.019,.019),(-.06,.056,.053),(.29,.053,.052),(.58,.046,.046),(.96,.032,.032)],plum,20)
        shape([(.66,.05,.05),(.74,.055,.055),(.87,.045,.045)],dark,20)
        C(0,.773,0,.055,.026,silk,1,0,24)
    else:
        shape([(-.22,.023,.021),(-.13,.057,.055),(.085,.075,.072),(.35,.073,.071),
               (.67,.059,.057),(.83,.063,.061),(1.01,.058,.057),(1.13,.029,.029)],plum,24)
    spin(0,-pi/2,axis='Z')
    finish('npcWristEvening' if fore else 'npcArmEvening',.035)
# Segment lengths follow leg() in minh-view. Each joint rotates at y=0.
trousers='322b42'
shape([(-.186,.038,.036),(-.16,.083,.077),(-.12,.092,.084),
       (-.065,.109,.103),(-.02,.119,.11),(.018,.097,.089),(.046,.04,.031)],trousers,24)
finish('npcEveningThigh',.05)
shape([(-.159,.047,.042),(-.13,.06,.05),(-.073,.075,.073),(-.041,.086,.073),
       (-.01,.089,.076),(.017,.077,.063),(.033,.034,.042)],trousers,24)
shape([(-.116,.065,.06),(-.112,.068,.062),(-.098,.067,.059)],'49364b',24)
finish('npcEveningShin',.05)
# Slim slippers with a curved toe, matching piping and a brass button.
shape([(-.164,.109,.054,.046,0),(-.158,.115,.058,.046,0),
       (-.15,.115,.058,.046,0)],'341c29',28)
shape([(-.151,.116,.059,.046,0),(-.135,.114,.058,.046,0),(-.116,.108,.056,.04,0),
       (-.099,.07,.049,.01,0),(-.058,.051,.041,0,0),(.016,.044,.04,0,0)],dark,28)
shape([(-.086,.057,.05,.003,0),(-.08,.057,.05,.003,0)],silk,24)
stud(.101,-.107,0,.012)
finish('npcEveningShoe',.04)
export(dest,'evening')
