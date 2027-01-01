"""Clothing and head pieces shared by the station and camp animation rigs."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import *
from home import vest, headset, straw, toque
dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()

palette={
 'Leather':('302b37','694147'), 'Ox':('943539','4c2e39'), 'Chief':('aa2345','402335'),
 'Apron':('a64536','f2b465'), 'Indigo':('385692','253654'), 'Honey':('efa82e','e26833'),
 'Sky':('229fc1','244e7c'), 'Hike':('506545','24483f'), 'Clay':('bf653f','7c432e'),
 'Lilac':('9363b5','5c457e'), 'Mint':('248675','174c4f'), 'Linen':('fbf2d7','5d948c'),
 'Medic':('59b8ab','1f5865'), 'Rescue':('ee6320','81382f'), 'Storm':('284c68','182f48')}
gang={'Leather','Ox','Chief'}


def cross(x,y,z):
    for w,h in [(.062,.02),(.02,.062)]:
        B(x,y,z,w,h,.013,red,.003)


for key,(main,trim) in palette.items():
    sleeves(key,main,trim)
    jacket(main,trim,tea)
    if key in gang:
        backpack('302935',trim)
        for d in [-1,1]:
            B(d*.09,1.046,.15,.109,.229,.037,ink,.009,(0,0,-d*.52))
            for j in range(3):
                stud(d*(.058+.02*j),1.01+.032*j,.185,.009)
            B(d*.218,1.122,.028,.073,.036,.155,ink,.008)
        for j in range(7):
            S((j-3)*.027,1.021+.006*(j-3)**2,.178,.016,.015,.01,gold if key=='Chief' else brass,6)
        B(0,.969,.184,.047,.047,.015,gold,.004,(0,0,.78))
        pockets(trim,ink)
    elif key in ('Linen','Medic'):
        B(-.104,1.032,.159,.113,.093,.032,snow,.009)
        cross(-.104,1.033,.181)
        pockets(main,trim)
        for j in range(4):
            stud(0,.874+.07*j,.17,.011)
        backpack(trim,'924e32')
    elif key in ('Storm','Indigo','Rescue'):
        vest(main,trim)
        if key=='Rescue':
            for d in (-1,1):
                B(d*.133,1.054,.163,.154,.041,.021,'ffdd77',.004,(0,d*.31,0))
        else:
            B(-.102,1.054,.175,.091,.04,.018,'ecba64',.004)
    elif key=='Apron':
        B(0,.826,.161,.342,.38,.051,snow,.034)
        B(0,.784,.191,.244,.141,.043,trim,.017)
        for d in (-1,1):
            curl([(d*.115,.987,.166),(d*.125,1.134,.113),(d*.117,1.181,.061)],.016,snow)
            stud(d*.114,.965,.195)
    else:
        if key in ('Hike','Clay','Lilac','Mint'):
            backpack('86503b','c38a51')
        else:
            scarf(trim,main)
        pockets(main,trim)
        for j in range(4):
            stud(0,.751+.087*j,.176,.012)
    finish('npcCoat'+key,.115)


def hairdo(key,hair):
    if key=='Buns':
        for d in (-1,1):
            S(d*.181,.171,-.039,.094,.092,.106,hair,10)
            S(d*.181,.141,.05,.048,.028,.02,red,8)
    elif key=='Braids':
        for d in (-1,1):
            for k in range(7):
                S((.19+.014*(k%2))*d,.045-.048*k,-.093+.038*k,.052-.003*k,.047,.047,hair,8)
            S(d*.204,-.239,.141,.042,.023,.029,red,8)
    elif key=='Silver':
        glasses('855137')
        S(0,.19,-.156,.122,.11,.121,hair,14)
    elif key=='Vy':
        S(.064,.217,-.155,.142,.13,.136,ink,12)
        C(.053,.213,-.132,.125,.035,red,1,0,14)
        curl([(-.116,.213,-.087),(.229,.302,-.083)],.012,gold)
        glasses('572844',True)
    elif key in ('Hawk','Punk'):
        for j in range(6):
            S(0,.171+.081*sin(j*.64),.167-j*.076,.073,.117,.081,'d78f39' if key=='Hawk' else red,9,(.66,0,0))
        if key=='Hawk':
            wrap(ink)
        else:
            S(-.081,.003,.222,.054,.042,.018,ink,9)
            curl([(-.209,.029,.112),(-.074,0,.234),(.093,.147,.197)],.009,ink)
    elif key=='Blade':
        C(0,.101,0,.235,.056,red,1,0,20)
        glasses('253e53',True)
        for d in (-1,1):
            B(.04*d,.02,-.259,.05,.229,.035,red,.009,(.32,0,d*.25))
    elif key=='Fang':
        wrap('613340')
    elif key=='Shade':
        field_cap(ink,'655152')
        glasses('464156',True)
    elif key=='Beanie':
        knit('3b3947',ink)
        wrap('9f2c46')
    elif key in ('Sun','Knit'):
        knit('ffb538' if key=='Sun' else '9d6cbb','f28f34' if key=='Sun' else '703876')
        S(0,.319,-.047,.067,.067,.067,snow,9)
    elif key=='Hat0':
        toque()
    elif key=='Hat1':
        straw()
    elif key=='Hat3':
        field_cap(snow,'82c1bd')
        cross(0,.195,.241)
    elif key in ('Amber','Cloud','Lime','Hat2'):
        helmet({'Cloud':'e4ede5','Lime':'f7c82f'}.get(key,'ed732e'),'435967',True)
    elif key=='Hat4':
        knit('8070b5','573b73')
        headset()
    else:
        field_cap({'Blue':'348cca','Rose':'e55f66','Denim':'4e6b9e'}[key],navy)


hats='Vy Hawk Beanie Blade Shade Fang Punk Sun Denim Rose Blue Knit Buns Silver Braids Amber Cloud Lime Hat0 Hat1 Hat2 Hat3 Hat4'.split()
for i,key in enumerate(hats):
    soft=key in ('Vy','Braids','Hat0','Silver','Knit','Rose','Buns','Sun')
    hair='bbb1ab' if key=='Silver' else coffee if i%2 else '452434'
    face([peach,tea,bronze][0 if soft else i%3],hair,i%3,soft,stern=i<7)
    hairdo(key,hair)
    if key in ('Denim','Hat1','Blue'):
        whiskers(1 if key=='Hat1' else 2,hair)
    finish('npcHeadV'+key,.09)

# Station captains keep their original headwear but have individual faces.
captains=[]
for i,key in enumerate(['Amber','Blue','Denim','Lime','Cloud','Rose','Beanie']):
    hair=[ink,brown,coffee][i%3]
    face([peach,tea,bronze][i%3],hair,i%3,stern=i%2==0)
    if key=='Beanie':
        knit(navy,'506678')
    else:
        hairdo(key,hair)
    if i in (1,4):
        glasses(ink)
    if i in (0,2,5):
        whiskers([2,0,1,0,0,3][i],hair)
    headset()
    finish('npcHeadM'+str(i),.1)
    captains.append(('Storm','M'+str(i)))
standalone(dest,'valley-cast',captains,7)
