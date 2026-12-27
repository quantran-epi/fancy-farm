"""Indoor quartermaster cabinet. Run blender -b --factory-startup --python-exit-code 1 -P tools/armory.py"""
import os, sys, json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *
navy='233e50'; jade='21645e';pine='407863'; brass='ffc263'
B(0,1.13,-.228,1.92,2.24,.133,navy,.043)
for i in range(9):
    B((i-4)*.193,1.377,-.143,.182,1.62,.069,'32505d' if i%2 else '385965',.014)
for a in [-1,1]:
    B(a*.921,1.122,0,.114,2.176,.601,jade,.024)
    for y in [.232,2.093]:
        B(a*.92,y,.007,.141,.132,.616,brass,.018)
        S(a*.92,y,.326,.032,.032,.019,navy,7)
for y in [.146,.611,2.197]:
    B(0,y,0,2.017,.119,.666,wood,.023)
    B(0,y,.344,1.976,.071,.022,honey,.008)
for x in [-.525,0,.525]:
    B(x,.17,.051,.496,.084,.435,timber,.02)
for side in [-1,1]:
    for y in [.788,1.293,1.783]:
        B(side*.467,y,.018,.081,.112,.254,honey,.013)
        B(side*.467,y+.048,.134,.083,.168,.072,brass,.01)
B(0,2.008,.009,.467,.251,.10,jade,.036)
for a in [-1,1]:
    line((a*.136,2.076,.078),(0,1.961,.078),.044,brass)
finish('gunCabinet',.19)
B(0,.192,0,.736,.328,.408,pine,.034)
B(0,.333,0,.773,.088,.429,jade,.022)
for a in [-1,1]:
    B(.245*a,.195,0,.057,.364,.441,navy,.014)
    B(.245*a,.289,.226,.071,.069,.028,brass,.01)
for x in [-.078,0,.078]:
    C(x,.179,.211,.022,.098,brass,1,0,7)
    C(x,.247,.211,.022,.039,wheat,.05,0,7)
finish('ammoCase',.1)
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
assert len(buf)<=126000
with open('dist/armory.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,mtime=0))
