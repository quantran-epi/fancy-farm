"""Six extra Red Scarf silhouettes with the original climbing pivots.
blender -b --factory-startup --python-exit-code 1 -P tools/raiders.py
"""
import os, sys, json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *

scarlet='ea3930'; wine='942338'; ink='212539'; charcoal='394058'
leather='723a28'; brass='f8ae37'; sky='7ce5e4'; wool='f5dcb0'
def block(x,y,z,w,h,d,c,angle=0): B(x,y,z,w,h,d,c,0,(0,0,angle))
def roundel(x,y,z,r,h,c,top=1): C(x,y,z,r,h,c,top,0,10)
def rim(x,y,z,r,c): C(x,y,z,r,.054,c,1,0,8,(pi/2,0,0))
def rod(a,b,w,c):line(a,b,w,c,b=0)
def band(sign,y,z,col=scarlet):block(sign*.158,y,z,.186,.049,.041,col,sign*.21)

for i,(coat,skin,hair,w) in enumerate([
    ('b85a22','cb835a','3f2d2c',.666), # salvager, hardhat, head torch, toolbox
    ('326572','efaa75','552635',.539), # winter scout, braid, rolled blanket
    ('655060','af694a','281f2a',.704), # welder, riveted visor, cylinders
    ('585570','cd8d68','342930',.624), # field radio and earmuffs
    ('93563a','eab487','7e3926',.571), # fur hood and patched canvas sack
    ('7d763a','efb777','7f553c',.603), # tracker, broad hat, quiver
]):
    B(0,.634,0,w,.587,.424,coat,.084)
    B(0,.414,0,.554,.168,.418,ink,.041)
    block(0,.493,0,w+.02,.092,.452,leather)
    block(0,.493,.237,.123,.099,.033,brass)
    S(0,1.211,-.052,.449,.445,.397,hair,10)
    S(0,1.204,.103,.412,.401,.367,skin,10)
    for side in (-1,1):
        x=side*.166
        S(x,1.228,.435,.047,.067,.035,ink,7)
        band(side,1.313,.432,ink)
        block(side*.193,.705,.228,.081,.437,.048,leather,side*.28)
        block(side*.18,.729,.255,.093,.062,.029,brass)
    roundel(0,.926,.051,.368,.158,scarlet,.99)
    S(0,1.047,.242,.399,.157,.263,wine if i==2 else scarlet,8)
    rod((-.31,.98,-.129),(-.451,.727,-.318),.093,scarlet)
    rod((-.33,.98,-.128),(-.521,.846,-.261),.077,wine)
    if i==0:
        S(0,1.461,0,.484,.339,.454,'e69627',10)
        roundel(0,1.413,0,.537,.072,brass)
        block(0,1.687,-.005,.138,.245,.676,brass)
        block(0,1.53,0,.957,.087,.461,ink)
        rim(0,1.54,.435,.143,ink);rim(0,1.54,.474,.104,'fff1a8')
        B(0,.74,-.32,.635,.549,.291,charcoal,.055)
        for y in [.591,.929]:block(0,y,-.467,.643,.058,.027,brass)
        for side in [-1,1]:block(side*.201,.78,-.487,.057,.324,.019,scarlet)
    elif i==1:
        # Knitted cap with a pompom and brass-framed snow goggles.
        S(0,1.517,0,.46,.351,.449,'316697',10)
        roundel(0,1.436,0,.464,.162,'528fc2')
        roundel(0,1.421,0,.472,.047,wool)
        S(-.099,1.892,-.052,.138,.137,.134,wool,7)
        for side in [-1,1]:
            rim(side*.181,1.267,.444,.15,brass);rim(side*.181,1.267,.475,.117,'19445a')
            block(side*.181,1.294,.507,.111,.033,.017,sky,.44)
        for j in range(3):S(.351+j*.017,1.15-.134*j,-.309,.115,.146,.128,hair,7)
        B(0,.621,-.329,.532,.446,.251,leather,.048)
        C(0,.92,-.406,.146,.824,wool,1,0,9,(0,0,pi/2))
        for side in [-1,1]:C(side*.227,.92,-.406,.154,.083,scarlet,1,0,9,(0,0,pi/2))
    elif i==2:
        roundel(0,1.43,0,.478,.418,charcoal,.772)
        roundel(0,1.684,0,.279,.126,ink,.61)
        B(0,1.258,.412,.742,.4,.161,ink,.049)
        block(0,1.297,.501,.624,.161,.039,'d35730')
        block(0,1.304,.527,.537,.083,.023,brass)
        for k in range(-2,3):block(.063*k,1.141,.52,.024,.091,.025,'768999')
        for side in [-1,1]:
            roundel(side*.413,1.266,0,.099,.195,'aabac1')
            roundel(side*.169,.779,-.351,.153,.777,'9b3230')
            roundel(side*.169,1.182,-.351,.079,.124,brass)
        for y in [.541,.902]:block(0,y,-.479,.67,.069,.062,charcoal)
    elif i==3:
        roundel(0,1.465,0,.44,.155,'792b43')
        S(-.066,1.567,-.046,.473,.165,.406,scarlet,10)
        for side in [-1,1]:
            B(side*.437,1.23,0,.177,.31,.282,ink,.046)
            block(side*.517,1.226,0,.035,.192,.188,brass)
        rod((.472,1.17,.078),(.122,1.067,.555),.035,ink)
        rim(.108,1.066,.548,.061,ink)
        B(0,.741,-.349,.536,.591,.25,'303541',.034)
        block(0,.806,-.484,.415,.122,.037,'69b9a8')
        for j in range(5):block(.074*j-.15,.618,-.481,.035,.131,.038,'9298a9')
        rod((-.189,1.004,-.381),(-.324,1.965,-.398),.039,ink)
        S(-.324,1.965,-.398,.05,.05,.05,scarlet,6)
    elif i==4:
        S(0,1.351,-.14,.501,.475,.4,'734437',10)
        for j in range(11):
            a=pi*(j/10*1.38-.19)
            S(.423*cos(a),1.226+.399*sin(a),.247,.123,.119,.112,wool,7)
        for side in [-1,1]:
            C(side*.306,1.715,-.061,.141,.373,'b9653c',.05,0,7,(0,0,-side*.26))
            S(side*.312,1.738,-.019,.071,.102,.075,wool,7)
        S(0,.76,-.396,.36,.417,.294,'a48257',10)
        roundel(0,.725,-.398,.119,.05,leather)
        block(-.058,.752,-.683,.202,.188,.038,wine,.36)
        block(.153,.591,-.629,.131,.115,.038,wool,-.21)
        C(0,.975,-.413,.142,.811,'925132',1,0,8,(0,0,pi/2))
        for j in [-1,1]:C(j*.247,.975,-.413,.146,.081,leather,1,0,8,(0,0,pi/2))
    else:
        roundel(0,1.456,0,.671,.139,'d1a553',.69)
        roundel(0,1.644,0,.414,.29,'936237',.758)
        roundel(0,1.544,0,.417,.094,scarlet,.926)
        rod((.321,1.481,.098),(.526,1.841,.04),.083,scarlet)
        B(-.066,.653,-.31,.487,.468,.216,'556738',.036)
        rod((-.24,.443,-.446),(.3,1.058,-.446),.24,leather)
        for j in range(3):
            y=1.143+j*.103
            rod((.213,.954,-.446),(.598,y,-.446),.033,brass)
            block(.576,y,-.445,.165,.059,.075,scarlet,.45+j*.13)
    finish('intruder'+str(i),.128)
    # Hands remain on the same moving grips as the original hooded model.
    line((0,0,0),(.237,-.13,0),.193,coat,b=.034)
    rod((.221,-.127,0),(.433,.033,0),.161,charcoal)
    S(.449,.041,0,.11,.117,.116,skin if i==1 else leather,7)
    finish('sleeveRaid'+str(i),.078)
# One-person river skiff. Local +Z points towards the bow.
# Planks and gunwales sit above the waterline, the keel just below it.
oak='9c542e'; trim='f2b967'; bottom='533333'
block(0,-.027,-.105,.89,.128,1.49,bottom)
for j in range(6):
    block(0,.041,-.765+.251*j,.89,.065,.227,oak if j%2 else 'bf733b')
for side in (-1,1):
    for x,z,w,d,turn in [(.456,-.138,.09,1.48,0),(.225,.803,.093,.64,-side*.823)]:
        B(x*side,.099,z,w,.373,d,oak,0,(0,turn,0))
        B(x*side,.262,z,w+.028,.071,d+.019,trim,0,(0,turn,0))
        B((x+.049)*side,.166,z,.025,.083,d,scarlet,0,(0,turn,0))
    block(.454*side,.296,.072,.112,.111,.132,ink)
block(0,.101,-.866,.922,.368,.079,oak)
block(0,.259,-.873,.98,.061,.102,trim)
block(0,.233,-.155,.872,.079,.287,trim)
block(0,.184,.525,.845,.092,.241,'c97438')
block(0,.137,.763,.413,.136,.255,scarlet)
block(0,.284,.914,.178,.083,.185,brass)
finish('raidSkiff',.17)
# Grip at the origin. Blade swings down from the hand during the pull.
block(.384,0,0,.89,.055,.056,trim)
block(.384,0,0,.093,.077,.079,ink)
B(.9,0,0,.361,.068,.176,'bd7135',.024)
block(1.024,0,0,.054,.072,.175,scarlet)
finish('raidOar',.075)
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
print('bytes',len(buf),flush=True)
assert len(buf)<=96000
with open('dist/raiders.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=9,mtime=0))
