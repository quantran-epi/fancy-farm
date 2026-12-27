"""Small run-of-river plant. Local Z points toward the viewer, Y is up."""
import sys, os, json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *

# Mesh pivots are the bearings. The front pulleys turn in the XY plane.
iron='30495a'
copper='e47937'
jade='138881'
planks=[wood,cedar,'d3864d','c2703f','dd9050']
def axle(x,y,z,r,l,c,n=12):
    C(x,y,z,r,l,c,n=n,rot=(pi/2,0,0))
def bolt(x,y,z,r=.034):
    axle(x,y,z,r,.035,'ffdb7b',6)
def ring(r,z,w,t,c,n=20):
    for j in range(n):
        a,b=tau*j/n,tau*(j+1)/n
        line((r*cos(a),r*sin(a),z),(r*cos(b),r*sin(b),z),w,c,t,0)
for j in range(16):
    k=len(v)
    # A cupped paddle spans both rims.
    B(0,.967,0,.105,.31,.674,planks[1+j%4],.012,(0,0,-.18))
    B(.011,1.097,0,.144,.065,.71,'526873',.008,(0,0,-.18))
    if j%2==0:
        for z in (-.254,.254):
            B(0,.52,z,.115,.88,.105,honey,.013)
            B(0,.617,z,.142,.072,.131,iron,.006)
    spin(k,j*tau/16,axis='Z')
for side in [-1,1]:
    ring(.904,.308*side,.138,.105,timber,16)
    ring(.907,.365*side,.089,.04,'cf7635',16)
    ring(.836,.373*side,.033,.035,gold,16)
    for j in range(16):
        a=tau*j/16
        bolt(.902*cos(a),.902*sin(a),side*.39)
axle(0,0,0,.189,.91,iron,16)
axle(0,0,.399,.288,.119,teal,16)
axle(0,0,.482,.243,.076,'ef972f',16)
axle(0,0,.53,.183,.046,iron,16)
axle(0,0,.557,.119,.056,copper,8)
for j in range(6):bolt(.211*cos(j*pi/3),.211*sin(j*pi/3),.531,.023)
bolt(0,0,.6,.063)
finish('riverWheel',.156)

# Back pulley doubles angular velocity at the smaller alternator sprocket.
axle(0,0,0,.133,.124,iron,16)
axle(0,0,.074,.109,.04,gold)
axle(0,0,.103,.065,.036,'b45125',8)
bolt(0,.073,.113,.022)
finish('riverPulley',.074)

# A pile-supported timber frame with stone piers and diagonal knee braces.
for x in [-1.02,.948,2.357]:
    for z in [-1.909,-.785]:
        B(x,-.12,z,.33,.677,.369,'7f8188',.046)
        B(x,.116,z,.246,.382,.254,timber,.018)
    B(x,.113,-1.39,.17,.191,1.861,wood)
for j in range(17):
    B(-1.231+j*.234,.224,-1.487,.229,.115,2.083,planks[1+j%4],.011)
B(.648,.161,-.472,3.994,.157,.113,timber,.014)
for x in [-1.151,2.453]:
    B(x,.634,-1.455,.128,.816,.128,timber,.019)
    B(x,.899,-1.848,.125,.11,1.155,honey,.012)
    B(x,.446,-1.848,.114,.108,1.159,wood,.01)
# Wheel support, stationary shaft and transmission belt, behind the buckets.
for dx in [-1,1]:
    line((0,.57,-.881),(dx*.56,.257,-.881),.143,timber)
B(0,.411,-.881,.297,.294,.196,wood)
B(0,.58,-.881,.376,.197,.313,iron)
axle(0,.58,-.595,.111,.396,blue)
axle(0,.58,-.532,.269,.156,copper,18)
for d in [-1,1]:line((0,.58+d*.26,-.55),(1.767,.637+d*.128,-.55),.037,iron,.071,0)
# Ribbed bottle-green generator with exposed copper windings and a pressure dial.
B(1.767,.346,-.887,.924,.138,.703,iron,.012)
axle(1.767,.637,-.938,.286,.704,jade,16)
for j in range(7):axle(1.767,.637,-.727-j*.056,.318,.029,'38b4a3',16)
for j in range(3):axle(1.767,.637,-.62-j*.031,.254,.022,copper,16)
axle(1.767,.637,-.603,.211,.044,iron,16)
B(1.774,.944,-.874,.319,.18,.237,iron,.032)
axle(1.774,.989,-.72,.132,.106,gold)
axle(1.774,.989,-.653,.105,.036,cream)
line((1.774,.989,-.628),(1.835,1.036,-.628),.019,red,b=0)
# Timber generator shed, louvres, fuse board, battery stack and lightning crest.
cx=.663
B(cx,.958,-1.944,2.746,1.423,1.117,cream,.063)
for i in range(13):
    B(-.587+i*.21,.931,-1.334,.2,1.309,.136,planks[1+i%4],.012)
for x in [-.707,2.04]:
    B(x,.996,-1.33,.133,1.411,.214,timber,.016)
    B(x,.447,-1.33,.189,.171,.23,iron,.016)
B(cx,1.611,-1.324,2.948,.161,.213,wood,.023)
for x in [-.378,1.666]:
    B(x,1.162,-1.228,.54,.652,.114,timber,.032)
    B(x,1.162,-1.15,.454,.535,.057,iron,.021)
    for i in range(4):B(x,.993+i*.115,-1.094,.399,.058,.101,'88c7b6',.007,(.28,0,0))
for x in [.347,.897]:
    B(x,.538,-1.037,.502,.449,.468,iron,.035)
    B(x,.768,-1.037,.532,.105,.49,'417482',.012)
    B(x,.537,-.793,.327,.202,.032,'fcc04c',.011)
    for i in [-1,1]:C(x+.141*i,.849,-1.037,.058,.071,red if i<0 else blue,n=8)
    B(x,.537,-.769,.143,.04,.029,iron,0)
    if x<.5:B(x,.537,-.769,.04,.14,.029,iron,0)
for z in [-2.484,-1.299]:
    prism([(cx-1.415,1.622),(cx+1.415,1.622),(cx,2.259)],z,.138,cream)
for side in [-1,1]:
    k=len(v)
    B(cx+.858*side,2.288,-1.855,1.927,.14,1.904,timber,.018)
    for j in range(7):
        x=cx+(.144+j*.267)*side
        B(x,2.371,-1.855,.287,.092,1.968,aqua[j%5],.019)
        B(x+.114*side,2.421,-1.855,.044,.061,1.989,'53c8bc',.012)
    B(cx+.89*side,2.297,-.854,1.932,.133,.107,wheat,.016)
    spin(k,-side*.404,cx,2.288,-1.855,'Z')
B(cx,2.479,-1.859,.243,.162,2.123,jade,.037)
axle(cx,1.635,-1.036,.456,.46,timber,20)
axle(cx,1.635,-.782,.409,.084,gold,20)
axle(cx,1.635,-.73,.346,.043,'15545d',20)
prism([(.453,1.582),(.735,1.582),(.894,1.907),(.623,1.907)],-.683,.053,'ffdc43')
prism([(.546,1.326),(.894,1.691),(.636,1.691)],-.682,.054,'ffdc43')
# A timber pole, ceramic insulators and twin service drops to the back bank.
for x,y,z in [(-1.485,2.88,-1.964),(-2.846,3.581,-1.634)]:
    C(x,y*.5-.135,z,.095,y+.305,timber,.742,n=9)
    B(x,y-.18,z,.97,.139,.112,cedar,.017)
    for d in [-1,1]:
        C(x+.375*d,y-.078,z,.057,.195,iron,n=8)
        for i in range(2):C(x+.375*d,y+.068*i,z,.086,.047,cream,n=8)
for d in [-1,1]:
    def cable(t):
        return (-1.485+.375*d-1.361*t,2.94+.701*t-.36*sin(pi*t),-1.964+.33*t)
    for i in range(6):line(cable(i/6),cable((i+1)/6),.026,iron,b=0)
    line(cable(0),(-.634+.13*d,1.875,-1.97),.029,iron,b=0)
# Spring-fed sluice from the upper bank down to the fishing pond.
for i in range(9):
    a=i*2.399
    S(-2.194+.361*cos(a),.625-i*.107,-.3+.472*sin(a),.509,.4,.526,
      pick(['667675','7c8578','88998a','566a74']),7,(0,a,.151))
S(-2.199,.923,-.63,.499,.178,.457,'83b535',8)
for i in [-1,1]:
    B(-1.776,.462,i*.229,.124,1.133,.129,timber,.016)
    B(-1.737,1.163,i*.304,1.212,.208,.092,cedar,.009,(0,0,-.1))
B(-1.746,1.081,0,1.22,.098,.594,wood,.012,(0,0,-.1))
B(-1.746,1.175,0,1.246,.09,.555,'44cadd',.009,(0,0,-.1))
for i in range(6):
    z=(i-2.5)*.088
    line((-1.133,1.112,z),(-1.007,.982,z),.112,'6de3f0',.09,.011)
    line((-1.007,.982,z),(-.81,-.233,z),.091,['2aaecb','34cae1','67ddec'][i%3],.092,.013)
finish('riverPlant',.236)

index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
assert len(buf)<300000,len(buf)
with open('dist/hydro.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=8,mtime=0))
# Place parts on their actual bearings in the editable source as well.
for part,x,y,z,rate in [('riverPlant',0,0,0,0),('riverWheel',0,.58,0,1),('riverPulley',1.767,.637,-.55,2)]:
    obj=bpy.data.objects[part]
    obj.location=(x,-z,y)
    if rate:
        curve=obj.driver_add("rotation_euler",1)
        curve.driver.expression='-frame*'+str(rate*tau/192)
bpy.context.scene.frame_end=192
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Hydro.blend'),compress=True)
