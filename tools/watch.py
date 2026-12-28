"""Blender source for the cliff watch, in metres, +Z outward.
blender -b --factory-startup --python-exit-code 1 -P tools/watch.py
"""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *
iron='334553'; steel='8eacb6';silver='d0e0de';copper='dd7834'
oak='925332';bark='5f372b';cedar='c78045';sand='ffda91'
jade='176560';turq='3daba1';stripe='ffbc39';blue='385572'
def plank(x,y,z,w,h,d,c,rot=None): B(x,y,z,w,h,d,c,0,rot)
def bar(a,b,w,c):line(a,b,w,c,b=0)
def pin(x,y,z,r,h,c,rot=None,top=1):C(x,y,z,r,h,c,top,0,7,rot)
def pack(name,limit):
    index=json.dumps(models,separators=(',',':')).encode()
    index+=b' '*(-len(index)%4)
    print(name,'bytes',len(buf),flush=True)
    assert len(buf)<=limit
    with open('dist/'+name+'.bin.gz','wb') as file:
        file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=9,mtime=0))
    models.clear();buf.clear()

# Overhanging timber walk. Upper face level with the inner lawn.
plank(0,-.113,0,1.10,.18,2.05,bark)
for j in range(6):
    plank((j-2.5)/6,-.032,0,.164,.091,2.04,[oak,'af7044','bc8052'][j%3])
for z in [-.92,.9]:
    plank(0,-.236,z,1.095,.26,.155,'633531')
bar((0,-1.54,-.951),(0,-.21,.901),.165,oak)
plank(0,-.794,-.92,.124,1.59,.18,bark)
finish('rampartDeck',.095)
# Four split-log stakes per span, cut pale tips and dark iron bands.
for i in range(4):
    x=(i-1.5)/4
    h=[.84,1.03,.87,.97][i]
    k=len(v)
    pin(x,h*.5,0,.083,h,[oak,cedar,'af6232',oak][i])
    pin(x,h+.157,0,.084,.32,sand,top=.016)
    pin(x,h-.106,0,.088,.081,iron)
    spin(k,.31, x,0,0,'X')
for y in [.182,.517]:plank(0,y,.022,1.037,.103,.121,bark)
finish('stakeRow',.071)
# Strained wire and short, paired barbs on both upper strands.
for y in [.198,.498,.811]:plank(0,y,0,1.018,.031,.036,iron)
for j in range(4):
    x=(j-1.5)/4
    bar((x-.125,.811,0),(x+.125,.811,.067*(-1)**j),.018,silver)
    for s in [-1,1]:bar((x-.037,.817+s*.083,0),(x+.037,.817-s*.083,0),.026,steel)
finish('razorWire',0)
plank(0,.448,0,.116,.952,.122,iron)
plank(0,.043,0,.227,.136,.216,blue)
plank(0,.94,0,.146,.097,.151,stripe)
for y in [.198,.498,.811]:
    pin(0,y,0,.098,.099,'4bb5c4')
    pin(0,y+.023,0,.105,.033,'d7fafa')
finish('insulator',.06)
plank(0,0,0,.388,.388,.063,stripe,(0,0,pi/4))
for d in [-1,1]:
    plank(.023*d,.073*d,.039*d,.057,.195,.018,iron,(0,0,-.47))
    plank(0,0,.038*d,.138,.043,.018,iron)
    plank(-.023*d,-.073*d,.039*d,.057,.195,.018,iron,(0,0,-.47))
finish('voltSign',0)
# Towers span the patrol corridor. Open arches along X, stairs on rear.
for i in [-1,1]:
    for j in [-1,1]:
        x,z=i*.742,j*.729
        plank(x,1.94,z,.134,3.91,.136,oak)
        plank(x,.118,z,.249,.233,.249,blue)
        for y in [.28,1.842,2.795,3.741]:plank(x,y,z,.161,.099,.167,copper if y>2 else iron)
        bar((x,.44,z),(-x,1.879,z),.095,cedar)
    plank(0,1.918,i*.757,1.929,.162,.179,oak)
    plank(.792*i,2.699,0,.102,.106,1.604,sand)
    for j in range(3):plank(i*.777,2.322,(j-1)*.437,.073,.637,.078,cedar)
plank(0,2.024,0,1.981,.099,1.88,cedar)
for j in range(7):plank((j-3)*.272,2.085,0,.262,.055,1.831,'e99c53' if j%2 else 'd58e49')
plank(0,2.689,.78,1.722,.123,.123,sand)
plank(0,2.416,.768,1.558,.423,.076,jade)
for j in [-1,1]:
    bar((0,2.315,.828),(j*.181,2.54,.828),.061,stripe)
    plank(j*.239,1.055,-.95,.066,2.184,.07,cedar)
for j in range(8):plank(0,.122+.257*j,-.95,.519,.064,.073,sand)
finish('watchFrame',.18)
# Overlapping enamel roof panels, warm eaves and a brass finial.
plank(0,0,0,2.03,.131,1.977,bark)
for side in [-1,1]:
    for j in range(4):
        plank(side*(.187+j*.278),.523-j*.137,0,.368,.126,2.105+j*.039,[jade,'277873','30918a','23847c'][j],(0,0,-side*.456))
    plank(1.139*side,.036,0,.097,.13,2.304,sand)
    for i in [-1,1]:bar((0,.622,i*1.128),(side*1.161,.051,i*1.128),.098,cedar)
pin(0,.64,0,.106,2.32,teal,(pi/2,0,0))
pin(0,.843,0,.048,.433,stripe)
pin(0,1.095,0,.095,.162,stripe,top=.42)
finish('watchRoof',.139)
# Searchlight local +Z.
plank(0,.05,0,.185,.19,.183,iron)
for z,r,d,c in [(0,.194,.428,blue),(.213,.205,.086,cream),(.259,.163,.029,'304354'),(-.216,.161,.06,iron)]:
    pin(0,.224,z,r,d,c,(pi/2,0,0))
finish('sweepLamp',.073)
pin(0,.224,.277,.161,.014,'fff498',(pi/2,0,0))
finish('beamLens',0)
# Friendly crew with four scarf colours and matching mountain ranger caps.
skin='edac71';cap='225451'
for i,scarf in enumerate(['f28638','61c5cb','d45241','ead354']):
    B(0,.649,0,.605,.555,.44,'396859',.109)
    B(0,.429,0,.59,.186,.447,blue,.061)
    B(0,.505,0,.615,.098,.476,bark,.033)
    plank(0,.519,.246,.137,.098,.039,stripe)
    S(0,1.233,0,.46,.485,.438,'432e2a',10)
    S(0,1.198,.093,.428,.411,.409,skin,12)
    pin(0,.924,0,.365,.117,scarf)
    for side in [-1,1]:
        S(side*.437,1.186,0,.082,.105,.089,skin,7)
        S(side*.176,1.214,.454,.048,.071,.033,dark,8)
        S(side*.18,1.239,.484,.013,.015,.01,cream,6)
        plank(side*.18,1.315,.448,.108,.034,.044,'542a25',(0,0,side*.113))
        B(side*.171,.693,.22,.166,.157,.069,cap,.023)
    S(0,1.153,.498,.066,.054,.048,'dc885c',7)
    C(0,1.537,0,.501,.225,cap,.788,.026,12)
    C(0,1.454,0,.515,.077,scarf,1,0,12)
    S(0,1.451,.342,.422,.048,.323,'1a4346',10)
    B(0,1.563,.459,.096,.096,.048,stripe,.01,(0,0,.785))
    finish('ranger'+str(i),.103)
# Twin chevrons distinguish the new recruits.
for side in [-1,1]:
    bar((0,.058,.048),(side*.116,-.046,.048),.038,sand)
    bar((0,.008,.048),(side*.116,-.096,.048),.028,iron)
finish('watchBadge',0)
# Folding stool. Feet at the deck, seat meets the base of the jacket.
for side in [-1,1]:
    for sign in [-1,1]:
        bar((side*.213,0,sign*.174),(side*.213,.286,-sign*.174),.048,iron)
    plank(side*.244,.155,0,.049,.06,.06,copper)
plank(0,.287,0,.57,.067,.419,cedar)
plank(0,.332,0,.511,.033,.371,jade)
finish('campStool',.08)
# Model nose along +Z, then export the torso and head along +X.
# The renderer can pitch each around the neck or hips before world yaw.
fur='34343c';tan='bc723b'
S(0,.458,0,.222,.235,.474,tan,10)
S(0,.546,-.041,.226,.196,.445,fur,10)
S(0,.561,.308,.216,.254,.196,tan,8)
pin(0,.698,.319,.209,.087,'bd4432')
pin(0,.724,.319,.213,.029,stripe)
spin(0,pi/2)
finish('hound',.08)
S(0,0,0,.228,.233,.241,fur,10)
for d in [-1,1]:
    pin(d*.139,.213,-.043,.101,.31,fur,(.079,0,-d*.226),.009)
    pin(d*.143,.217,.007,.058,.186,tan,(.079,0,-d*.226),.006)
    S(d*.117,-.034,.104,.115,.137,.127,tan,8)
    S(d*.103,.033,.207,.037,.042,.034,dark,7)
    S(d*.113,.051,.233,.011,.013,.011,cream,6)
S(0,-.069,.272,.117,.087,.171,'3b3135',8)
S(0,-.046,.401,.072,.056,.045,'161d2c',8)
S(0,-.145,.297,.061,.063,.067,'e77b73',8)
spin(0,pi/2)
finish('houndHead',.076)
B(0,-.149,0,.096,.31,.101,tan,.028)
S(.029,-.294,0,.085,.063,.068,'6b4534',7)
finish('houndLeg',.058)
bar((0,0,0),(0,.134,-.29),.085,fur)
bar((0,.134,-.29),(0,.245,-.427),.075,tan)
finish('houndTail',.058)
plank(.5,0,0,1,.025,.025,'6d3930')
finish('lead',0)
# Minh's open observation platform. The front rail leaves a ladder gate.
# Top of deck 3.72 m, twelve rungs, distinct from the three roofed posts.
for side in [-1,1]:
    x=side*.675
    for z in [-.636,.636]:
        plank(x,2.238,z,.135,4.60,.135,oak)
        plank(x,.167,z,.253,.35,.253,steel)
        for y in [.408,3.442,4.482]:plank(x,y,z,.167,.126,.167,iron)
        pin(x,4.623,z,.111,.14,stripe,top=.28)
    for y in [1.82,3.54,4.029,4.48]:
        plank(x,y,0,.145,.128,1.412,cedar if y<4.1 else sand)
    for y in [.38,1.92]:
        bar((x,y,-.615),(x,y+1.597,.615),.104,bark)
        bar((x,y,.615),(x,y+1.597,-.615),.104,cedar)
    plank(.332*side,2.238,.792,.079,4.464,.089,jade)
    plank(.502*side,4.46,.695,.414,.092,.159,sand)
    plank(.332*side,4.45,.792,.112,.143,.114,stripe)
    plank(0,3.533,.639*side,1.643,.18,.176,jade)
for y in [1.82,4.029,4.48]:
    plank(0,y,-.644,1.417,.122,.11,sand if y>4 else cedar)
for i in range(9):plank((i-4)*.181,3.667,0,.174,.106,1.499,[oak,cedar,'b27547'][i%3])
for i in range(1,13):plank(0,i*.31-.033,.815,.642,.066,.093,sand if i%3 else stripe)
# A swallowtail pennant and a brass compass on the rail.
plank(-.675,4.88,-.634,.061,1.5,.061,iron)
pin(-.675,5.662,-.634,.084,.14,stripe,top=.36)
for i in range(7):
    plank(-.76-i*.118,5.289+.032*sin(i),-.634+.048*sin(i),.124,.486-.031*i,.068,'d73920' if i!=1 else stripe)
pin(.506,4.555,.651,.159,.077,copper)
pin(.506,4.605,.651,.138,.04,sand)
plank(.506,4.631,.651,.037,.022,.212,'bd3931')
finish('summitDeck',.098)
# Left belt holster with exposed slide and grip. The opposite hand
# controls the leads. The flashlight points along the handler's +Z.
plank(0,.016,0,.104,.291,.21,bark)
plank(-.013,.028,0,.112,.08,.22,cedar)
plank(-.072,.03,.019,.024,.037,.052,stripe)
plank(0,.174,.049,.096,.257,.092,'253849')
plank(-.052,.213,.047,.017,.151,.053,steel)
plank(0,.236,-.089,.108,.112,.242,iron,(.19,0,0))
plank(0,.214,-.197,.119,.134,.034,'1d2c39')
finish('sidearm',0)
pin(0,0,0,.07,.384,iron,(pi/2,0,0))
pin(0,0,-.161,.078,.04,stripe,(pi/2,0,0))
pin(0,0,.158,.105,.099,steel,(pi/2,0,0))
pin(0,0,.226,.123,.075,iron,(pi/2,0,0))
pin(0,0,.265,.106,.012,silver,(pi/2,0,0))
finish('handTorch',0)
pin(0,0,.281,.109,.017,'fff5b1',(pi/2,0,0))
finish('torchGlass',0)
pack('watch',128000)
