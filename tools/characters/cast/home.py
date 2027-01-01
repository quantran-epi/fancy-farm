"""Mai, Tam and Kien. Use Blender 4.3.2, pass the output folder after --."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import *


def toque():
    shape([(.104,.224,.21),(.118,.246,.239),(.211,.255,.245),(.239,.241,.226)],'fff9e9',32)
    C(0,.137,0,.248,.015,'edb262',1,0,36)
    for i in range(9):
        a=i*tau/9
        S(.188*sin(a),.282+.018*cos(2*a),.166*cos(a),.103,.117,.109,'fffbef',10)
    S(0,.303,-.004,.236,.128,.219,'fffdf6',14)


def straw():
    shape([(.1,.219,.204),(.135,.378,.369),(.149,.38,.371),(.151,.361,.35),
           (.138,.238,.231),(.245,.209,.198),(.298,.167,.152),(.312,.054,.053)],'e4a449',36)
    C(0,.173,0,.24,.05,forest,.94,0,30)
    for i in range(3):
        S(.152+i*.019,.183+.025*i,.178,.027,.059,.017,['559347','8bbb4e','d2d753'][i],
          9,(0,.47,(i-1)*.71))
    stud(.162,.161,.19)


def vest(main,trim):
    for d in [-1,1]:
        curl([(d*.157,.699,.147),(d*.162,1.031,.158),(d*.17,1.144,.104),
              (d*.171,1.16,-.047),(d*.152,.78,-.139)],.026,trim,7)
        B(d*.16,1.011,.184,.074,.047,.022,brass,.007)
        B(d*.16,1.013,.195,.053,.024,.01,main,.003)
        B(d*.127,.905,.158,.161,.126,.068,trim,.011,(0,d*.23,0))
        B(d*.127,.937,.19,.152,.042,.022,main,.007,(0,d*.23,0))
        stud(d*.125,.924,.205,.008)
        B(d*.215,1.132,.028,.089,.035,.182,trim,.009)
        for j in range(2):
            B(d*.237,1.14,.04+j*.034,.053,.015,.014,gold,.003)
    for j in range(4):
        B(0,.758+j*.077,-.154,.346,.064,.053,trim,.015)
    shape([(.705,.261,.179),(.72,.269,.184),(.774,.26,.18)],ink)
    B(0,.744,.183,.096,.058,.015,brass,.006)


def headset():
    B(-.228,.021,-.008,.075,.113,.113,navy,.032)
    S(-.258,.026,-.007,.024,.046,.043,'425668',9)
    curl([(-.246,.001,.023),(-.234,-.022,.122),(-.171,-.071,.2),(-.102,-.082,.213)],.008,'313243')
    S(-.096,-.082,.212,.028,.015,.017,ink,9)


def household():
    eyes()
    for key,main,trim,tone,hair,style in [('Mai','fff3d4','dfa565',peach,'472431',1),
                                         ('Tam',forest,'499477',tea,'5b4040',2),
                                         ('Kien',navy,'405877',bronze,coffee,0)]:
        soft=key=='Mai'
        bedtime(key,tone,hair,style,soft,key=='Kien')
        face(tone,hair,style,soft,stern=key=='Kien')
        if soft:
            toque()
        elif key=='Tam':
            straw()
            glasses('563e34')
            for d in [-1,1]:
                curl([(d*.004,-.069,.217),(d*.04,-.066,.21),(d*.076,-.082,.196),(d*.102,-.074,.175)],
                     [.008,.015,.01,.002],hair)
        else:
            beret('375675',navy)
            headset()
        finish('npcHead'+key,.102)
        jacket(main,trim,tone)
        if key=='Kien':
            vest(main,trim)
        elif soft:
            scarf('dd3c40','a72434')
            shape([(.6,.26,.182),(.612,.271,.191),(.84,.247,.172),(.855,.245,.175)],red)
            shape([(.773,.258,.18),(.812,.254,.178)],'e95447')
            B(0,.692,.19,.243,.118,.043,'d74445',.014)
            for d in [-1,1]:
                S(d*.019,.709,.211,.02,.021,.006,snow,8)
                for j in range(2):
                    stud(d*.061,.9+.076*j,.161)
            B(0,.694,.211,.05,.05,.009,snow,.003,(0,0,.785))
        else:
            for d in [-1,1]:
                curl([(d*.129,.891,.152),(d*.165,1.105,.114),(d*.142,1.17,.072),
                      (d*.121,1.154,-.083),(d*.08,.699,-.169)],.024,'b96331')
                stud(d*.13,.951,.16)
            B(0,.832,.16,.344,.3,.06,'bd6b32',.035)
            B(0,.779,.188,.298,.139,.047,'83402b',.018)
            B(0,.822,.213,.297,.022,.012,'f2b95b',.005)
            for x in [-.081,0,.081]:
                B(x,.863,.196,.055,.081,.014,snow,.003)
                S(x,.878,.204,.016,.021,.007,'55944b',7)
        finish('npcCoat'+key,.11)
        sleeves(key,main,red if soft else trim)


if __name__=='__main__':
    dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
    household()
    export(dest,'house-cast')
    portraits(dest,'house-cast',[(k,k) for k in ['Mai','Tam','Kien']],3)
