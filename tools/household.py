"""Kiên, Tâm and Mai, in the same coordinates as the skeleton in rig.js.
blender -b --factory-startup --python-exit-code 1 -P tools/household.py
"""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *
navy='233551'; blue='3f6382'; leather='633732'; wheat='ffcf77'; linen='fff1c8'
pine='18635d'; jade='388477'; brass='ffb734'; skin='e89966'; ink='352c37'
def flat(x,y,z,w,h,d,c,a=0):B(x,y,z,w,h,d,c,0,(0,0,a))
for role in ['bodyguard','steward','chef']:
    armed=role=='bodyguard'
    chef=role=='chef'
    coat=navy if armed else 'fff5d8' if chef else pine
    B(0,.645,0,.642 if armed else .58,.564,.445,coat,.111)
    B(0,.422,0,.568,.186,.42,blue if armed else leather,.059)
    B(0,.49,0,.62,.103,.466,leather,.017)
    flat(0,.494,.242,.131,.082,.024,brass)
    for sign in [-1,1]:
        flat(sign*.11,.777,.224,.116,.297,.035,wheat if armed else linen,-sign*.6)
        B(sign*.249,.706,-.213,.12,.429,.083,blue if armed else jade,.02)
    S(0,1.217,-.024,.461,.493,.43,ink,12)
    S(0,1.178,.096,.429,.409,.418,skin,12)
    C(0,.92,.026,.321,.131,blue if armed else jade,.952,0,10)
    for sign in [-1,1]:
        S(sign*.421,1.166,.071,.076,.095,.088,skin,7)
        S(sign*.156,1.204,.486,.044,.064,.028,ink,8)
        S(sign*.151,1.219,.509,.013,.018,.011,linen,6)
        flat(sign*.161,1.302,.478,.115,.028,.035,ink,sign*.155)
        flat(sign*.041,1.079,.509,.091,.021,.031,leather,sign*.198)
    S(0,1.15,.5,.059,.049,.05,'c36e49',7)
    if armed:
        # Navy beret, ear piece, shoulder tabs and quilted vest.
        S(-.051,1.54,-.023,.534,.249,.487,blue,12,(0,0,.169))
        C(0,1.44,0,.46,.105,navy,.985,0,12)
        B(.174,1.549,.444,.127,.127,.045,brass,.019,(0,0,.785))
        for sign in [-1,1]:
            B(sign*.233,.865,.082,.185,.082,.257,brass,.019)
            B(sign*.163,.672,.235,.243,.221,.117,blue,.027)
            flat(sign*.163,.715,.302,.216,.027,.037,wheat)
        B(0,.685,-.247,.53,.359,.108,blue,.029)
        for j in range(3):flat(0,.606+j*.078,-.306,.43,.023,.033,navy)
        B(-.437,1.211,.038,.121,.188,.209,navy,.031)
        line((-.455,1.163,.041),(-.269,1.086,.467),.035,navy,b=0)
        S(-.248,1.078,.485,.052,.043,.054,ink,7)
    elif chef:
        # Hair tucked under a pleated toque, red scarf and embroidered apron.
        red='b63a40'; rose='e85656'; white='fffbe9'; hair='482538'
        S(0,1.192,-.296,.47,.435,.304,hair,8)
        S(.078,1.082,-.534,.23,.221,.181,hair,8)
        for sign in [-1,1]:
            S(sign*.4,1.186,.223,.086,.256,.102,hair,8,(0,0,-sign*.145))
            S(sign*.224,1.131,.446,.075,.031,.028,'f4856a',7)
            flat(sign*.171,1.244,.502,.084,.021,.017,ink,sign*.41)
            flat(sign*.132,.845,.248,.103,.312,.035,red,-sign*1.05)
        S(-.1,1.394,.373,.297,.099,.106,hair,8,(0,0,.19))
        C(0,1.51,-.016,.487,.195,white,1.01,0,14)
        C(0,1.446,-.016,.491,.044,'fac576',1,0,14)
        S(0,1.704,-.018,.546,.263,.515,white,10)
        for i in range(7):
            a=i*tau/7
            S(.38*sin(a),1.685,.36*cos(a),.187,.193,.193,white,6)
        B(0,.523,.214,.538,.415,.098,red,.027)
        flat(0,.518,.268,.48,.06,.018,'ffca72')
        B(0,.656,.259,.218,.129,.05,rose,.02)
        for dx in [-.043,.043]:S(dx,.666,.294,.041,.043,.022,white,6)
        B(0,.637,.295,.06,.06,.024,white,0,(0,0,.785))
    else:
        # Straw sun hat with turned edge, sprig, apron and seed pockets.
        C(0,1.469,0,.686,.103,wheat,.845,.017,16)
        C(0,1.629,0,.411,.293,'d99a48',.735,.032,12)
        C(0,1.555,0,.412,.09,pine,.922,0,12)
        for sign in [-1,1]:
            S(.332+sign*.074,1.677,.213,.066,.145,.044,'65a344',7,(0,0,-sign*.621))
            flat(sign*.196,.769,.231,.074,.271,.051,'eb9844',-sign*.326)
        B(0,.546,.239,.526,.393,.062,'dc823b',.024)
        B(0,.508,.284,.352,.142,.065,'a75c35',.021)
        flat(0,.57,.322,.348,.037,.033,wheat)
        for k in [-1,0,1]:flat(k*.128,.631,.278,.053,.145,.039,linen)
    finish(role,.121)
# Mai's armoire, mirror, drawers and brass door plaque.
oak='915036'; trim='f6ad65'; cacao='533339'
B(0,.956,0,1.39,1.91,.72,oak,0)
for side in [-1,1]:
    B(side*.329,.992,.384,.625,1.59,.08,'c67849',0)
    flat(side*.329,1.176,.43,.51,.997,.035,'e29a59')
    S(side*.105,.959,.47,.045,.046,.053,brass,6)
for y in [.14,1.894]:flat(0,y,0,1.505,.103,.806,trim)
finish('maiWardrobe')
for x in [-.561,.561]:
    for z in [-.245,.245]:flat(x,.413,z,.109,.826,.109,oak)
B(0,.765,0,1.36,.314,.696,oak,.026)
flat(0,.768,.36,1.21,.226,.054,'dc854e')
B(0,.943,0,1.47,.107,.787,trim,.024)
for z,r,c in [(-.315,.512,cacao),(-.273,.469,brass),(-.228,.424,'92d8df')]:
    C(0,1.509,z,r,.049,c,1,0,16,(pi/2,0,0))
for x in [-.342,.342]:S(x,.754,.397,.046,.046,.038,brass,6)
for x,h,c in [(-.494,.173,'f18180'),(-.311,.114,'86afa1')]:
    C(x,1+h/2,.123,.076,h,c,1,0,8)
    C(x,1+h,.123,.053,.067,brass,1,0,8)
finish('maiVanity')
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
print('bytes',len(buf),flush=True)
assert len(buf)<=9340000-9264000
with open('dist/household.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=9,mtime=0))
