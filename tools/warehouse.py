"""Build the storehouse as a separate Blender library and a self-describing mesh pack."""
import sys, os, json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *

planks=['cd763e','df904c','e69955','da8545']
jade=['167276','158987','28a499','2c958c','36b1a1']
walnut='743d31'
brass='ffbd34'
def seal(x,y,z,s):
    k=len(v)
    for i,(r,c) in enumerate([(.414,timber),(.368,wheat),(.326,'195b60')]):
        C(0,0,i*.037,r,.066,c,1,0,16,(pi/2,0,0))
    B(0,-.02,.12,.028,.427,.032,brass,0)
    for side in [-1,1]:
        for j in range(3):
            S(side*.078,-.105+j*.105,.126,.045,.091,.029,brass,6,(0,0,-side*.82))
    S(0,.21,.126,.042,.074,.031,wheat,6)
    shift(k,x,y,z,s)
def sconce(x,y,z):
    B(x,y+.218,z,.072,.075,.41,walnut,.01)
    C(x,y,z+.162,.128,.293,'ffdd75',1,0,6)
    C(x,y+.178,z+.162,.189,.104,blue,.46,0,6)
    C(x,y-.165,z+.162,.143,.061,timber,1,0,6)
    for side in [-1,1]:B(x+.097*side,y,z+.218,.026,.322,.032,cedar,0)

# Two independently sliding doors run along the front wall.
gable(2.58,1.92,2.24,1.057,'f6b059',jade)
for side in [-1,1]:
    for i in range(10):
        y=.098+i*.186
        B(0,y,side*1.12,2.57,.171,.046,planks[i%4],.008)
        B(side*1.29,y,0,.046,.171,2.21,planks[(i+2)%4],.006)
    for z in [-1.11,1.11]:
        B(side*1.262,.941,z,.149,1.9,.171,cream)
        B(0,1.867,z,2.682,.124,.187,walnut,.014)
    k=len(v)
    window(0,1.045,1.312,.749,.753,False)
    spin(k,side*pi/2)
    B(side*.676,.913,1.173,.093,1.837,.108,wheat,.012)
    sconce(side*.951,1.437,1.193)
B(0,.933,1.162,1.285,1.866,.051,'412435',0)
B(0,1.85,1.251,2.765,.092,.088,blue)
B(0,.025,1.284,2.805,.107,.621,cedar)
for i in range(3):B(0,.01,1.74+i*.263,1.52,.049,.247,['ce9b69','ecce92'][i%2],.02)
seal(0,2.31,1.17,1.057)
pot(-1.012,.192,1.407,.529)
B(.978,.295,1.391,.551,.45,.433,wood)
for i in range(3):B(.978,.139+i*.159,1.608,.599,.11,.056,honey,.013)
for i in range(3):S(.808+.17*i,.534,1.44,.094,.092,.095,'e8502c',7)
finish('warehouse',.32)
for side,name in [(-1,'storeLeft'),(1,'storeRight')]:
    for i in range(4):B(side*(.079+i*.16),.92,0,.157,1.718,.077,['495240','585e45'][i%2],.011)
    for i in (-1,1):
        B(side*.318,.927+.715*i,.055,.635,.106,.072,'42433f',.012)
        C(side*.112,.928+i*.714,.107,.027,.043,'887754',1,0,6,(pi/2,0,0))
    line((side*.552,.245,.052),(side*.072,1.61,.052),.089,'6f6d5c',.072,.014)
    B(side*.084,.922,.109,.057,.247,.055,'ac9164',.012)
    finish(name)

# Open dollhouse cross-section. A low sill keeps the front aisle visible.
B(0,-.198,0,8.748,.33,6.653,walnut,.079)
for i in range(22):
    B((i-10.5)*.385,-.045,0,.379,.117,6.431,planks[(i*7+i//3)%4],.013)
for i in range(13):
    y=.123+i*.244
    B(0,y,-3.17,8.5,.235,.177,['935138','a65d3b','a75e3b'][i%3],.011)
    for side in [-1,1]:
        if i<5:B(side*4.243,y,0,.175,.238,6.474,planks[(i+1)%4],.009)
for x in [-4.198,-1.365,1.365,4.198]:
    B(x,1.741,-3.067,.21,3.482,.252,timber)
    sconce(x,2.51,-2.896)
B(0,3.224,-3.135,8.8,.238,.416,honey)
for side in [-1,1]:
    B(side*4.241,1.245,0,.218,.16,6.62,walnut)
    B(side*4.241,.627,3.135,.279,1.439,.234,timber)
    B(side*2.621,.075,3.19,3.232,.23,.205,wood)
    B(side*4.241,1.399,3.135,.327,.124,.301,honey)
    for j in range(4):
        x=side*(.408+j*.941)
        line((x,2.969+.069*j,-2.98),(x+side*.9,3.04+.069*j,-2.98),.03,wheat,b=0)
        for l in range(3):
            a=x+side*(l+.5)*.31
            prism([(a-.109,3.002+.069*j),(a,2.755+.069*j),(a+.109,3.002+.069*j)],-2.941,.043,[teal,red,gold][(l+j)%3])
seal(0,3.095,-2.938,1.043)
for i,(w,h,c) in enumerate([(2.347,3.737,walnut),(2.26,3.66,teal),(2.056,3.452,'ffce7e'),(1.981,3.395,'357e7c')]):
    B(0,.022+i*.007,.729,w,.012,h,c,0)
for k in [-1,1]:
    for i in range(11):B(.185*(i-5),.024,.73+k*1.92,.086,.023,.192,wheat,.004)
    for i in range(5):B(.333*(i-2),.056,.73+k*1.446,.16,.01,.16,wheat,0,(0,pi/4,0))
# Narrow ledger stand and balance scale against the east wall.
B(3.591,.443,-.332,.848,.826,1.194,wood)
B(3.578,.858,-.332,.957,.113,1.307,honey)
B(3.53,.967,-.028,.54,.096,.37,'257073',.019,(0,.21,0))
B(3.53,1.015,-.028,.488,.035,.337,cream,0,(0,.21,0))
C(3.513,1.079,-.655,.214,.297,blue,.753,0,10)
C(3.513,1.29,-.655,.187,.118,brass,1.61,0,10)
C(3.513,1.357,-.655,.266,.018,wheat,1,0,10)
finish('storeRoom',.31)

# Three rear shelves and two low bins in the front.
for side in [-1,1]:
    for z in [-.423,.425]:
        B(side*1.158,1.244,z,.126,2.484,.134,'69392f',.017)
        B(side*1.158,2.399,z,.169,.099,.164,brass,.017)
    for n in range(3):B(side*1.145,.513+.772*n,0,.112,.188,.935,cedar,.016)
for y in [.263,1.035,1.807,2.514]:
    B(0,y,0,2.49,.108,1.034,cedar,.026)
    B(0,y,.496,2.503,.113,.082,honey,.015)
    if y<2.5:
        B(0,y+.09,.472,2.262,.067,.054,timber,.01)
        for x in [-.748,0,.748]:B(x,y+.021,.563,.298,.108,.024,cream,.009)
finish('storeRack')
for x in [-1.115,1.115]:
    for z in [-.651,.651]:B(x,.474,z,.154,.936,.149,timber,.021)
for y in [.214,.468,.722]:
    for side in [-1,1]:
        B(0,y,side*.651,2.294,.223,.12,cedar,.012)
        B(side*1.113,y,0,.124,.227,1.343,honey,.012)
B(0,.674,0,2.182,.131,1.28,'68392e')
B(0,.468,.737,.71,.251,.071,wheat,.021)
for x in [-.288,.288]:S(x,.462,.786,.028,.026,.029,timber,6)
finish('storeBin')
S(0,.239,0,.214,.218,.215,'ee492c')
B(0,.457,0,.029,.141,.03,timber,.006,(0,0,.15))
S(.097,.475,0,.123,.048,.057,leaf,7,(0,0,.375))
finish('storeApple')
C(0,.196,0,.17,.367,'fff4d7',1.3,0,9)
C(0,.416,0,.222,.119,'f4d79e',.715,0,9)
C(0,.496,0,.168,.073,red,1,0,10)
B(0,.237,.194,.221,.174,.042,teal,.017)
B(0,.238,.228,.144,.049,.028,cream,.011)
finish('flourSack')

# A little-endian index length and padded JSON precede the vertex data.
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
assert len(buf)<19700000-19440000
with open('dist/warehouse.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=8,mtime=0))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Warehouse.blend'),compress=True)
