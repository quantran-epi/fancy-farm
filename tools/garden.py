"""An Yen highland barn, garden beds and field props. Run from project root
with blender --factory-startup -b --python-exit-code 1 -P tools/garden.py.
The same metre scale, vertex paint and pivot convention as Village.blend.
"""
import sys, os, json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *

clay = ['e54a31','e03b2a','ef5738','dc3627','ff6741','ee432d']
jade = ['167779','1e9795','2db3a4','147071']
oak = ['be6b37','cd783e','b76234','aa502f']
pale='ffe1a5'
brown='693139'
def trim(a,b,width,color,depth=None):
    line(a,b,width,color,depth,.018)
def face_disk(x,y,z,r,h,c,n=12):
    C(x,y,z,r,h,c,1,0,n,(pi/2,0,0))
def leaves(x,y,z,s):
    for j in range(6):
        a=j*2.399
        S(x+s*.094*cos(a),y+s*.09,z+s*.107*sin(a),s*.094,s*.17,s*.08,['258357','73b836','459c36'][j%3],6,(0,-a,-.85))
def bloom(x,y,z,r,color,angle=0):
    k=len(v)
    for j in range(5):
        a=j*1.257+angle
        S(x+cos(a)*r*.64,y+sin(a)*r*.64,z,r*.52,r*.59,r*.32,color,6,(0,0,a))
    S(x,y,z+r*.23,r*.49,r*.48,r*.37,'ffb51b',7)
    spin(k,-.58,x,y,z,'X')

# Warm timber walls and masonry foundation.
prism([(-1.47,0),(1.47,0),(1.47,1.89),(.91,2.89),(0,3.36),(-.91,2.89),(-1.47,1.89)],0,2.87,brown)
for sign in (-1,1):
    for i in range(11):
        plank=pick(oak)
        x=(i-5)*.265
        B(x,.983,sign*1.455,.258,1.91,.078,plank,.014)
        B(1.486*sign,.983,x,.075,1.91,.258,pick(oak),.014)
        if abs(x)>.9:
            for j in range(2):
                line((x-.043,.43+j*.84,sign*1.496),(x-.055,.824+j*.88,sign*1.496),.018,'985132',.012,0)
        B(x,2.367-.315*abs(x),sign*1.457,.255,max(.09,1.29-.83*abs(x)),.074,'bb6133' if i%2 else 'c96b3d',.015)
    for z in (-1.44,1.44):
        B(1.469*sign,1.024,z,.154,2.028,.159,cream,.024)
    for j in range(7):
        B(sign*1.495,.147,(j-3)*.422,.208,.29,.414,['958282','ac8e77','ba9f89'][j%3],.041)
    for y in (.332,1.891):
        B(sign*1.53,y,0,.111,.115,2.976,pale,.019)
    B(0,1.933,sign*1.531,3.216,.125,.179,cream,.021)
    # Deep sill and two painted shutters on each side.
    k=len(v)
    window(0,1.134,1.533,1.028,.811,True)
    pot(0,.61,1.696,1.063)
    spin(k,sign*pi/2)
    # Four staggered courses along each slope of the gambrel.
    for segment,(x0,y0,x1,y1,rows) in enumerate([(0,3.433,1.034,2.966,3),(1.034,2.966,1.78,1.887,4)]):
        dx=x1-x0;dy=y1-y0
        theta=atan2(dy,dx)*sign
        span=math.hypot(dx,dy)
        B(sign*(x0+x1)/2,(y0+y1)/2,0,span+.075,.167,3.548,brown,.052,(0,0,theta))
        for row in range(rows):
            k=(row+.49)/rows
            stride=3.56/7
            offset=(row+segment)%2
            for j in range(7+offset):
                za=max(-1.78,-1.78+(j-offset*.5)*stride)
                zb=min(1.78,-1.78+(j+1-offset*.5)*stride)
                B(sign*(x0+dx*k+.047),y0+dy*k+.125+.016*(rows-row),(za+zb)*.5,
                  span/rows+.117,.163,zb-za-.004,pick(clay),.044,(0,0,theta-.089*sign))
        for end in (-1,1):
            z=end*1.784
            trim((x0*sign,y0+.018,z),(x1*sign,y1+.018,z),.228,brown,.143)
            trim((x0*sign,y0+.072,z+.05*end),(x1*sign,y1+.072,z+.05*end),.164,cream,.144)
            trim((x0*sign,y0+.046,z+.121*end),(x1*sign,y1+.046,z+.121*end),.045,'f6b852',.049)
    B(1.75*sign,1.881,0,.193,.193,3.722,'7a3824',.052)
for i in range(9):
    C(0,3.635,(i-4)*.408,.167,.42,clay[(i+1)%6],1.043,0,10,(pi/2,0,0))

# Glazed ridge lantern, small copper roof and finial.
B(0,3.774,-.308,.83,.203,.843,'713832',.045)
B(0,4.045,-.308,.65,.576,.664,'224d55',.042)
for a in (-1,1):
    for b in (-1,1):
        B(.323*a,4.039,-.308+.323*b,.093,.628,.093,cream,.017)
    for n in range(3):
        B(0,3.899+.147*n,-.308+.344*a,.56,.062,.045,'42b7ab',.014,(.215*a,0,0))
        B(.344*a,3.899+.147*n,-.308,.045,.062,.56,teal,.012,(0,0,.216*a))
B(0,4.341,-.308,.918,.126,.912,pale,.033)
C(0,4.59,-.308,.737,.439,'148789',.051,0,4,(0,pi/4,0))
C(0,4.879,-.308,.038,.32,blue,1,0,8)
S(0,4.926,-.308,.089,.087,.089,gold,8)

# Loft clock, cream trim, sliding doors and forged handles.
for sign in (-1,1):
    trim((1.317*sign,1.969,1.549),(.522*sign,2.62,1.549),.103,pale)
    B(.502*sign,.929,1.577,.979,1.756,.133,'114a4b',.036)
    for k in range(4):
        x=(.13+k*.244)*sign
        B(x,.913,1.649,.237,1.704,.071,jade[[0,1,1,0][k]],.016)
    for d in (-1,1):
        trim((sign*.084,.909+d*.727,1.71),(.938*sign,.909-d*.727,1.71),.089,cream,.052)
    B(sign*1.038,.93,1.673,.142,1.862,.166,cream,.024)
    for y in (.131,1.706):B(sign*.527,y,1.717,1.033,.121,.071,pale,.022)
    B(sign*.147,.941,1.763,.104,.276,.065,brown,.023)
    face_disk(sign*.147,.948,1.813,.064,.081,gold,9)
    for y in (.382,1.442):B(.932*sign,y,1.767,.262,.081,.058,blue,.02)
    # Matching carriage lamps on the sides of the doorway.
    x=1.276*sign
    B(x,1.487,1.682,.109,.094,.367,timber,.017)
    C(x,1.276,1.807,.124,.262,'ffce52',.852,.0,8)
    C(x,1.435,1.807,.168,.119,teal,.314,0,8)
    C(x,1.125,1.807,.147,.069,blue,.828,0,8)
    B(x,.247,1.622,.461,.363,.394,cedar,.053)
    leaves(x,.443,1.642,1.247)
    for j in range(3):
        bloom(x+.135*(j-1),.622+.047*(j%2),1.759,.092,[milk,'ff657e','ffda36'][j])
B(0,.941,1.757,.079,1.757,.099,cream,.016)
B(0,1.844,1.672,2.394,.119,.234,'6d3527',.024)
B(0,1.923,1.714,2.483,.102,.238,pale,.022)
B(0,.074,1.754,2.124,.155,.43,'d9ac78',.044)
for i,(r,c) in enumerate([(.474,brown),(.413,gold),(.362,'134e5a'),(.316,'fff2cc')]):
    face_disk(0,2.544,1.558+i*.044,r,.142,c,24)
for j in range(12):
    a=tau*j/12
    B(.264*cos(a),2.544+.264*sin(a),1.783,.052,.025,.021,'ac653d',0,(0,0,a))
face_disk(0,2.544,1.828,.054,.064,'f38526')
finish('redBarn',.349)
# Tips point up at zero angle. In game, each hand turns about the loft centre.
for label,length,width in [('barnHour',.155,.045),('barnMinute',.238,.031)]:
    B(0,length*.404,0,width,length*1.21,.022,'453340',.008)
    finish(label,0)

# A gilded rooster on a weathervane, with the pivot through the mast.
C(0,.116,0,.024,.262,'71422c',1,0,8)
line((-.362,.126,0),(.378,.126,0),.038,gold)
prism([(.312,.064),(.482,.126),(.312,.193)],0,.044,wheat)
for i in (-1,1):line((-.42,.126+i*.067,0),(-.244,.13,0),.041,gold)
S(-.01,.277,0,.174,.134,.071,'ffb122',10)
S(.115,.38,0,.078,.13,.066,'ffbe29',9)
S(.133,.475,0,.094,.081,.074,'ffe06b')
for j in range(3):
    S(.079+j*.041,.551,0,.032,.043,.043,'ea4932',6)
    S(-.214+j*.034,.353+j*.041,0,.138,.043,.032,wheat,7,(0,0,-.173-.217*j))
prism([(.183,.455),(.291,.47),(.195,.51)],0,.058,'ff7e17')
for s in (-1,1):S(.159,.491,.064*s,.017,.017,.014,dark,6)
finish('weatherCock',.127)

# Weathered sleepers, steel caps and darker furrows after watering.
for wet in (0,1):
    B(0,.105,0,1.744,.193,1.744,['68513c','43372b'][wet],.066)
    for j in range(3):
        B(0,.179,(j-1)*.54,1.645,.095,.475,['866347','543e31'][wet],.043)
    for side in (-1,1):
        B(.854*side,.105,0,.091,.209,1.739,'685542',.022)
        B(0,.117,.854*side,1.74,.214,.086,'80674c',.021)
        for corner in (-1,1):
            B(.84*side,.135,.84*corner,.142,.269,.142,'514937',.022)
            B(.84*side,.272,.84*corner,.128,.036,.128,'66675c',.016)
            B(.84*side,.297,.84*corner,.046,.017,.046,'393b38',.007)
        for j in range(3):
            x=(j-1)*.55
            B(x,.149,.899*side,.414,.017,.008,'594837',0,(0,0,.027*side))
    for i in range(16):
        x,z=R(-.774,.774),R(-.754,.754)
        B(x,.226,z,R(.039,.093),.022,.036,pick(['674933','977352'] if not wet else ['674933','48372b']),0,(0,R(0,pi),0))
    finish('rainBed' if wet else 'cedarBed',.124)

# Margin planting, with space behind each stem for the fence.
for i in range(4):
    x=(i-1.5)*.233
    h=[.18,.32,.218,.39][i]
    leaves(x,.087,.013,.86)
    line((x,.066,0),(x+.044,h+.084,.059),.023,pine,b=0)
    bloom(x+.043,h+.082,.076,.111,['ff5172',milk,'ffb814','ff7a47'][i],.57*i)
finish('borderFlowers',.102)

# Carry basket. Rim and wicker run around the same central pivot.
C(0,.091,0,.149,.171,'ab542e',1.265,0,10)
for j in range(3):
    C(0,.038+j*.062,0,.166+j*.014,.029,'f4b155',1.018,0,10)
for j in range(10):
    a=j*tau/10
    line((.147*cos(a),.012,.147*sin(a)),(.191*cos(a),.181,.191*sin(a)),.023,'d7863b',b=.006)
for j in range(8):
    a=j*pi/8;b=(j+1)*pi/8
    line((.179*cos(a),.161+.216*sin(a),0),(.179*cos(b),.161+.216*sin(b),0),.027,'f9b357',b=.006)
C(0,.168,0,.174,.019,'7c4228',1,0,10)
finish('harvestBasket',.093)

# Wings have separate roots so that flapping does not change the thorax.
for side,name in [(-1,'wingLeft'),(1,'wingRight')]:
    for j in range(2):
        x=side*(.12-j*.029)
        S(x,0,.051-j*.12,.119-j*.023,.024,.103-j*.03,'563957',7)
        S(x*.942,.009,.051-j*.12,.101-j*.022,.019,.083-j*.028,'ffac15' if not j else 'ff7031',8)
    S(side*.147,.024,.074,.033,.016,.029,cream,6)
    finish(name,0)
S(0,0,0,.028,.031,.119,'543042',7)
finish('butterfly',0)

# The four hinged meshes face +X so neck flexion uses the same local
# Z axis as Minh's elbows. Origin of each head is the base of the neck.
coffee='663b36'
for side in [-1,1]:
    for end in [-1,1]:
        C(.429*end,.32,.309*side,.142,.491,cream,1.06,.021,10)
        C(.429*end,.095,.309*side,.151,.185,'4c3036',1,.026,10)
S(0,.74,0,.834,.523,.576,milk,18)
S(-.342,1.159,-.092,.34,.126,.31,coffee,12)
for side in [-1,1]:
    S(-.218,.828,side*.492,.321,.319,.109,coffee,12)
    S(.112,.966,side*.514,.128,.148,.061,coffee,9)
    S(-.431,.608,side*.358,.145,.136,.096,coffee,8)
S(-.179,.342,0,.257,.143,.259,'ffb2aa',9)
line((-.71,.963,0),(-.926,.47,.071),.087,cream,b=.02)
S(-.935,.426,.069,.079,.15,.073,coffee,8)
S(.495,.862,0,.362,.413,.456,'1b9794',12)
C(.712,.577,0,.085,.135,gold,.74,.014,8)
finish('dairyBody',.168)
for side in [-1,1]:
    S(.294,.386,side*.506,.143,.116,.219,coffee,10,(side*.28,0,0))
    S(.389,.382,side*.533,.076,.071,.151,'ffac98',9,(side*.28,0,0))
    C(.331,.57,side*.285,.103,.292,'ffcd78',.27,.022,10,(side*.424,0,0))
S(.399,.16,0,.477,.494,.535,milk,18)
S(.742,.272,-.213,.151,.249,.228,coffee,12)
S(.575,.625,-.04,.142,.097,.211,coffee,10)
for side in [-1,1]:
    S(.826,.291,side*.224,.054,.079,.056,dark,10)
    S(.872,.313,side*.215,.019,.021,.021,milk,7)
    S(.773,.151,side*.338,.032,.043,.086,'ffad92',7)
S(.815,.008,0,.218,.213,.424,'ffa597',14)
for side in [-1,1]:
    S(1.011,.041,side*.159,.035,.059,.05,'ac5249',9)
    S(1.013,.114,side*.122,.018,.02,.038,'ffd0ad',6)
finish('dairyHead',.138)
S(0,0,0,.169,.086,.28,'ee7970',12)
S(.137,.035,0,.042,.024,.114,'813c45',8)
finish('dairyJaw',.049)
S(0,.442,0,.439,.354,.366,milk,13)
for side in [-1,1]:
    S(.047,.116,side*.129,.074,.113,.066,'f7941c',8)
    S(.119,.041,side*.129,.127,.041,.079,'ffb41f',8)
    S(-.352,.602,side*.133,.165,.218,.087,cream,8,(0,0,.696))
    S(-.069,.463,side*.295,.239,.188,.134,'ffdaa0',10,(0,0,.268))
    for j in range(3):
        S(-.17+j*.082,.454+.046*j,side*.421,.029,.021,.012,'c17839',6)
finish('pulletBody',.121)
S(.146,.212,0,.303,.302,.296,milk,14)
for side in [-1,1]:
    S(.413,.236,side*.126,.051,.061,.043,dark,9)
    S(.451,.258,side*.133,.014,.017,.016,milk,6)
    S(.367,.156,side*.197,.033,.035,.057,'ffab97',7)
for i in range(3):
    S(.167-i*.103,.503-.022*i,0,.089,.116,.074,'f04226',9,(0,0,.246))
S(.431,.181,0,.14,.059,.102,'ffb317',9)
S(.412,.079,0,.041,.086,.056,red,8)
finish('pulletHead',.093)

from reduce_mesh import append_variants
append_variants({'redBarn':7250,'cedarBed':357,'rainBed':357,'borderFlowers':365,
                 'dairyBody':417,'dairyHead':578,'pulletBody':211,'pulletHead':256},buf,models)
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
print('Garden size',len(buf))
assert len(buf)<=660000
with open('dist/garden.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=8,mtime=0))
for name,z in [('barnHour',1.811),('barnMinute',1.832)]:
    bpy.data.objects[name].location=(0,-z,2.544)
bpy.data.objects['weatherCock'].location=(0,.308,4.969)
for j,name in enumerate(['cedarBed','rainBed','borderFlowers','harvestBasket','wingLeft','wingRight','butterfly']):
    bpy.data.objects[name].location=(-1.1+min(j,1)*2.17,-3.8,0) if j<2 else (j-3 if j<4 else 1,-5.1,0 if j<4 else .31)
for name,x,y,z in [('dairyBody',0,0,0),('dairyHead',.331,.91,0),('dairyJaw',1.121,.715,0),
                   ('pulletBody',1.01,0,1),('pulletHead',1.13,.49,1)]:
    bpy.data.objects[name].location=(-1.28+x,-6.64-z,y)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Garden.blend'),compress=True)
