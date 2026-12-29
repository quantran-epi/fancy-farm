"""Field crew, detachable hats and equipment. Run from the repository root.
blender -b --factory-startup --python-exit-code 1 -P tools/scouts.py
"""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *

ink='332639';sand='ffcf83';brown='713d36';jade='317365';snow='fff9dc';red='e84f45'
night='283e5a';brass='ffaf32';cream='ffe7aa'
# Shoulder and boot sockets match the common two-link armature in rig.js.
B(0,.676,0,.609,.53,.417,jade,.11)
B(0,.418,0,.562,.188,.427,night,.07)
B(0,.696,-.255,.642,.693,.348,brown,.084)
B(0,.785,-.422,.576,.208,.097,'af6538',.029)
B(0,1.012,-.285,.724,.171,.205,sand,.053)
B(0,.521,0,.632,.108,.457,brown,.021)
B(0,.529,.234,.131,.083,.025,brass,0)
for sign in [-1,1]:
    B(.192*sign,.724,.186,.084,.377,.084,'a36533',.018,(0,0,-.216*sign))
    B(.208*sign,.621,.238,.133,.102,.034,cream,.014)
    B(.218*sign,1.015,-.284,.078,.196,.225,brown,.014)
C(0,.918,.011,.309,.121,brass,.93,0,12)
finish('trailJacket',.109)
# Three faces around a common pivot for independent glances and nods.
for i,tone in enumerate(['f6ac73','bc714b','f3bf8d']):
    hair=[brown,ink,'492d33'][i]
    S(0,.288,-.047,.479,.46,.435,hair,12)
    S(0,.246,.086,.453,.422,.424,tone,14)
    for sign in [-1,1]:
        S(.422*sign,.266,.109,.079,.118,.085,tone,8)
        S(.382*sign,.408,.223,.089,.153,.105,hair,8)
        S(.17*sign,.279,.463,.054,.073,.041,ink,10)
        S(.157*sign,.301,.497,.019,.022,.012,snow,7)
        B(.172*sign,.381,.451,.114,.027,.037,hair,0,(0,0,-.126*sign))
        S(.249*sign,.194,.427,.075,.033,.019,['eb825d','a95844','e78d76'][i],7)
        line((0,.145,.494),(.073*sign,.163,.484),.021,brown,b=0)
    S(0,.22,.492,.051,.039,.047,tone,8)
    finish('trailFace'+str(i),.11)
for i,paint in enumerate(['ff9e30','44944e','f86635','f3fff8','7368b4']):
    S(0,.604,-.03,.497,.269,.478,paint,12)
    C(0,.556,0,.491,.119,paint,.984,0,14)
    if i==0:
        S(.137,.746,-.068,.419,.183,.39,cream,10)
        S(-.104,.797,-.022,.379,.188,.328,snow,10)
        B(0,.591,.491,.215,.081,.025,red,.008)
    elif i==1:
        C(0,.505,0,.675,.078,'347253',1.1,0,16)
        C(0,.602,0,.505,.087,brown,.966,0,14)
        B(.077,.618,.488,.132,.143,.042,sand,.014,(0,0,.68))
    elif i==2:
        S(0,.526,.332,.504,.056,.377,paint,10)
        B(0,.805,0,.154,.132,.537,brass,.04)
        for r,z,c in [(.133,.506,night),(.09,.574,cream)]:
            C(0,.65,z,r,.103,c,1,0,10,(pi/2,0,0))
    elif i==3:
        for w,h in [(.265,.093),(.093,.265)]:B(0,.657,.487,w,h,.032,red,0)
        S(0,.519,.336,.457,.039,.29,paint,10)
    else:
        for side in [-1,1]:
            B(.463*side,.466,0,.086,.464,.132,night,.023)
            S(.478*side,.292,0,.118,.208,.202,night,8)
            S(.555*side,.292,0,.065,.137,.137,brass,8)
        S(0,.861,-.016,.131,.129,.131,sand,8)
    finish('trailHat'+str(i),.13)
# A fold-out shortwave set, its status light is animated separately.
B(0,.185,0,.557,.364,.228,night,.045)
B(.129,.231,.119,.198,.112,.02,'87ebd7',0)
for j in range(5):B(-.151,.089+.043*j,.119,.177,.018,.023,'88a4b1',0)
for x in [.054,.199]:C(x,.091,.132,.041,.058,brass,1,0,8,(pi/2,0,0))
line((-.181,.288,0),(-.307,.806,0),.023,ink,b=0)
S(-.307,.806,0,.036,.036,.036,red,7)
finish('trailRadio')
# Canvas rescue tarp held up by two poles, open at both ends.
for side in [-1,1]:
    B(.42*side,.593,0,1.025,.065,1.204,'f38736' if side>0 else 'ffc45c',0,(0,0,-side*.649))
    B(0,.451,.581*side,.045,.898,.044,brown,0)
    B(.423*side,.604,.495,1.044,.084,.092,cream,0,(0,0,-side*.649))
B(0,.042,0,1.151,.062,1.148,'407776',0)
finish('trailTent')
# A first-aid chest with a hinge pivot on the left, plus a hand winch.
B(0,.043,0,.846,.083,.534,night,.012)
for sign in [-1,1]:
    B(.393*sign,.198,0,.061,.375,.544,jade,.009)
    B(0,.198,.238*sign,.771,.368,.062,jade,.009)
    B(.285*sign,.214,.273,.064,.38,.019,sand,0)
    C(.144*sign,.289,.087,.105,.176,snow,1,0,8)
B(0,.337,.288,.124,.115,.038,brass,0)
finish('aidChest')
B(.419,.044,0,.853,.087,.563,'49b9a6',.017)
for w,d in [(.288,.099),(.099,.288)]:B(.418,.092,0,w,.02,d,snow,0)
B(.812,.044,0,.065,.092,.574,brass,0)
finish('aidLid')
B(0,.064,0,.914,.128,.59,night,.016)
for sign in [-1,1]:
    B(.339*sign,.282,0,.087,.482,.419,'e69839',.028)
    C(.177*sign,.341,0,.171,.295,brown,1,0,10,(0,0,pi/2))
for j in range(7):C(.074*(j-3),.341,0,.191,.047,sand,1,0,10,(0,0,pi/2))
finish('trailPulley')
# Open wooden tender with raised gunwales, brass cleats and a flat cargo well.
# Longitudinal axis +Z. A separate livery marks the household's private boat.
def plank(x,y,z,w,h,d,color,a=0):
    B(x,y,z,w,h,d,color,0,(0,a,0))
plank(0,-.016,-.102,.994,.123,1.886,night)
for j in range(6):
    plank(0,.053,-.894+.3*j,.987,.05,.28,'bf7743' if j%2 else 'ac6338')
for side in [-1,1]:
    for x,z,d,turn in [(.505,-.17,1.811,0),(.252,.942,.66,-side*.882)]:
        plank(x*side,.115,z,.091,.402,d,brown,turn)
        plank(x*side,.32,z,.128,.058,d+.05,sand,turn)
    plank(.512*side,.356,0,.149,.083,.132,brass)
plank(0,.118,-1.042,1.072,.371,.092,brown)
plank(0,.312,-1.042,1.125,.066,.122,sand)
for z in [-.65,.56]:plank(0,.221,z,1,.07,.263,'e0a159')
plank(0,.184,.862,.453,.163,.237,brass)
finish('tender',.15)
for name,col in [('minhHull','138487'),('campHull','bf623b')]:
    for side in [-1,1]:
        plank(.555*side,.174,-.17,.024,.179,1.793,col)
        plank(.291*side,.174,.974,.026,.179,.655,col,-side*.882)
        if name=='minhHull':
            for z in [-.764,.52]:
                plank(.572*side,.176,z,.016,.164,.079,cream)
    plank(0,.163,-1.094,1.044,.172,.025,col)
    finish(name,.09)
# Rope sheave, axle and a radial spoke that turns with the travelling tackle.
for z in [-.067,.067]:
    C(0,0,z,.168,.057,night,1,0,10,(pi/2,0,0))
    plank(0,0,z*1.48,.232,.04,.016,brass)
C(0,0,0,.117,.139,brass,1,0,10,(pi/2,0,0))
C(0,0,0,.047,.244,cream,1,0,8,(pi/2,0,0))
finish('sheave')
# Slim extending arm with its local pivot at the base.
plank(0,0,.5,.115,.124,1,night)
plank(0,.066,.5,.081,.013,1,brass)
finish('boom')
plank(0,.5,0,.168,1,.179,brown)
for y in [.061,.16,.924]:plank(0,y,0,.207,.048,.219,brass if y>.9 else night)
finish('davitPost')
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
print('bytes',len(buf),flush=True)
assert len(buf)<=90000
with open('dist/scouts.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=9,mtime=0))
