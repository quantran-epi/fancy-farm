"""Kiên and Tâm, in the same coordinates as the skeleton in rig.js.
blender -b --factory-startup --python-exit-code 1 -P tools/household.py
"""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *
navy='233551'; blue='3f6382'; leather='633732'; wheat='ffcf77'; linen='fff1c8'
pine='18635d'; jade='388477'; brass='ffb734'; skin='e89966'; ink='352c37'
def flat(x,y,z,w,h,d,c,a=0):B(x,y,z,w,h,d,c,0,(0,0,a))
for role in ['bodyguard','steward','gardener']:
    armed=role=='bodyguard'
    seated=role=='gardener'
    coat=navy if armed else pine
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
        if seated:
            for sign in [-1,1]:
                B(sign*.183,.327,.168,.241,.241,.561,leather,.093)
                B(sign*.189,.214,.369,.229,.316,.225,blue,.061)
                B(sign*.191,.089,.426,.266,.168,.36,ink,.036)
    finish(role,.121)
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
print('bytes',len(buf),flush=True)
assert len(buf)<=76000
with open('dist/household.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=9,mtime=0))
