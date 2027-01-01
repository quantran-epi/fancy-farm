"""The roster index, never the duty slot, selects a watch face."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import *
from home import vest, headset

# In order of appearance on the shift register. Slots 6 and 7 are Kien and Tam.
roster=[
    (0,0,tea,coffee,0,0),(1,1,bronze,'24222c',2,3),(2,2,peach,'482524',1,0),
    (3,3,tea,'2d2832',0,1),(4,2,bronze,ink,2,4),(5,1,tea,brown,1,0),
    (8,3,peach,coffee,1,0),(9,2,tea,'3a2323',0,2),(10,0,bronze,coffee,2,3),
    (11,1,tea,'5e3325',2,0),(12,1,peach,'272836',0,1),(13,3,bronze,ink,1,0)]
stripes=['f08439','53bdbd','d9433c','efc648']
moss='315f53'
pine='1e453e'
dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
eyes()
for j,stripe in enumerate(stripes):
    key='Watch'+str(j)
    jacket(moss,pine,tea)
    vest(moss,pine)
    scarf(stripe,'344945')
    finish('npcCoat'+key,.12)
    sleeves(key,moss,pine)

cast=[]
for i,j,tone,hair,style,beard in roster:
    key='G'+str(i)
    for sleep in [True,False]:
        face(tone,hair,style,sleep=sleep,stern=i in (0,1,4,9,10,13))
        whiskers(beard,hair)
        if sleep:
            spin(0,-pi/2,axis='X')
            shift(0,0,.089,0,1.12)
            finish('npcRest'+key,.09)
            continue
        hat=[field_cap,beret,knit][(i+int(i>6))%3]
        hat([pine,moss,'264452'][i%3],stripes[j])
        if i in (2,8,12):
            glasses('3a272a')
        if i in (0,5,9,11):
            headset()
        if i>=4:
            for d in [-1,1]:
                B(d*.026,.178,.237,.062,.012,.013,snow,0,(0,0,-d*.54))
        finish('npcHead'+key,.095)
    cast.append(('Watch'+str(j),key))
# The eyes are shared with house-cast. Keep the Blender object for portraits.
_,_,n,fcount=models.pop(0)
skip=n*12+fcount*6
del buf[:skip]
for part in models:
    part[1]-=skip
export(dest,'watch-cast')
portraits(dest,'watch-cast',cast,4)
