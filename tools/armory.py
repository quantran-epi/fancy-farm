"""Indoor quartermaster cabinet. Run blender -b --factory-startup --python-exit-code 1 -P tools/armory.py"""
import os, sys, json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *
navy='233e50'; jade='21645e';pine='407863'; brass='ffc263'
B(0,1.13,-.228,1.92,2.24,.133,navy,0)
for i in range(9):
    B((i-4)*.193,1.377,-.143,.182,1.62,.069,'83a89c' if i%2 else '90b3a3',0)
for a in [-1,1]:
    B(a*.921,1.122,0,.114,2.176,.601,jade,.024)
    for y in [.232,2.093]:
        B(a*.92,y,.007,.141,.132,.616,brass,0)
        B(a*.92,y,.326,.047,.047,.022,navy,0)
for y in [.146,.611,2.197]:
    B(0,y,0,2.017,.119,.666,wood,.023)
    B(0,y,.344,1.976,.071,.022,honey,0)
for side in [-1,1]:
    for y in [.788,1.293,1.783]:
        B(side*.467,y,.018,.081,.112,.254,honey,0)
        B(side*.467,y+.048,.134,.083,.168,.072,brass,0)
finish('gunCabinet',.19)
B(0,.192,0,.736,.328,.408,pine,.034)
B(0,.333,0,.773,.088,.429,jade,.022)
for a in [-1,1]:
    B(.245*a,.195,0,.057,.364,.441,navy,0)
    B(.245*a,.289,.226,.071,.069,.028,brass,0)
for x in [-.078,0,.078]:
    C(x,.179,.211,.022,.098,brass,1,0,7)
    C(x,.247,.211,.022,.039,wheat,.05,0,7)
finish('ammoCase',.1)
# Display props have their own silhouette and paint. Keep the field kit unchanged.
for kind,accent in enumerate(['a84d2b','255752','e2a34c']):
    ink='202c42'
    barrel='324059'
    C(.398,.026,0,.032,.766,ink,1,0,8,(0,0,pi/2))
    B(-.07,.013,0,.41,.122,.117,barrel,.017)
    B(-.064,.026,.061,.216,.032,.01,'78939e',0)
    B(.752,.026,0,.065,.083,.086,brass if kind!=1 else barrel,0)
    if kind==0:
        # Walnut, with brass trim and a blue glass sight.
        line((-.73,-.055,0),(-.237,.018,0),.117,accent,.1,0)
        B(-.6,-.083,0,.272,.122,.121,accent,.023)
        B(-.742,-.076,0,.045,.183,.128,ink,0)
        B(.25,-.016,0,.43,.084,.105,accent,.016)
        B(-.1,.092,0,.19,.068,.07,ink,0)
        C(-.1,.153,0,.049,.412,ink,1,0,8,(0,0,pi/2))
        for x in [-.295,.09]:C(x,.153,0,.062,.064,brass,1,0,8,(0,0,pi/2))
        line((-.247,-.022,0),(-.31,-.137,0),.062,accent,.093,0)
    elif kind==1:
        B(-.505,.014,0,.468,.065,.083,ink,0)
        B(-.627,-.033,0,.269,.152,.129,accent,.024)
        line((-.207,-.028,0),(-.272,-.162,0),.081,ink,.082,0)
        line((.024,-.03,0),(.09,-.185,0),.104,barrel,.075,0)
        B(.304,.019,0,.409,.132,.123,accent,.017)
        for x in [.173,.241,.309,.377]:B(x,.035,.064,.036,.053,.014,brass,0)
        B(-.136,.12,0,.123,.108,.086,ink,.016)
        B(-.137,.138,.045,.055,.045,.015,'71e2dc',0)
        B(.496,.092,0,.045,.117,.063,ink,0)
    else:
        line((-.733,-.065,0),(-.233,.027,0),.135,accent,.1,0)
        B(-.62,-.084,0,.234,.132,.119,accent,.018)
        B(-.744,-.067,0,.042,.188,.122,ink,0)
        C(.38,-.053,0,.032,.668,barrel,1,0,8,(0,0,pi/2))
        B(.302,-.047,0,.268,.106,.125,accent,.016)
        for x in [.212,.272,.332,.392]:B(x,-.047,.062,.017,.081,.013,'9b4f2e',0)
        B(.61,.077,0,.064,.06,.045,brass,0)
        B(-.113,-.079,0,.119,.058,.063,ink,0)
    finish('rackGun'+str(kind),.09)
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
assert len(buf)<=30000,len(buf)
with open('dist/armory.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,mtime=0))
