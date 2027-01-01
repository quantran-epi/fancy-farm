"""Red Scarf gear, weathered clothes and three walkers. No portrait atlas."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import *
from home import headset, vest
dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()

raiders=[
    ('25273a','444456',tea,coffee),
    ('b85a22','773428',bronze,ink),
    ('326572','254054',peach,'552635'),
    ('655060','352f44',bronze,'281f2a'),
    ('585570','292e45',tea,'342930'),
    ('93563a','efd195',peach,'7e3926'),
    ('7d763a','503b2c',peach,'734636')]
for i,(coat,trim,tone,hair) in enumerate(raiders):
    key='R'+str(i)
    sleeves(key,coat,trim)
    jacket(coat,trim,tone)
    if i==0:
        vest(coat,trim)
    else:
        backpack(trim,'724331')
        pockets(coat,trim)
        if i==3:
            for d in (-1,1):
                C(d*.106,.968,-.291,.093,.543,'596375',1,0,12)
                C(d*.106,1.246,-.291,.061,.043,red,1,0,12)
        elif i==4:
            B(-.17,1.342,-.271,.016,.59,.016,navy,.003)
            B(-.17,1.626,-.271,.024,.081,.024,ink,.003)
        elif i==6:
            for j in range(4):
                x=.16+j*.041
                curl([(x-.245,.795,-.271),(x,1.343,-.274)],.009,coffee)
                B(x,1.344,-.274,.034,.107,.022,gold if j%2 else red,.004,(0,0,-.41))
    scarf('d52634','81162e')
    finish('npcCoat'+key,.11)
    face(tone,hair,i,soft=i==2,stern=True)
    if i==0:
        knit(ink,'423646')
        wrap('312a3d')
    elif i==1:
        helmet('f9a027',navy,True)
        whiskers(2,hair)
    elif i==2:
        knit('38608f','5896c7')
        S(-.042,.326,-.063,.066,.065,.059,snow,8)
        glasses('c99142',True)
        for j in range(6):
            S(-.174-.012*(j%2),.029-.049*j,-.128+.04*j,.053,.052,.049,hair,8)
    elif i==3:
        helmet('555062','34324a')
        B(0,.012,.212,.402,.245,.075,'383044',.033)
        B(0,.025,.254,.324,.116,.026,brass,.009)
        B(0,.026,.269,.29,.09,.016,'164560',.007)
        for j in (-1,1):
            B(j*.067,.032,.281,.082,.012,.008,'86c6bf',.003,(0,0,.17))
            for k in (-1,1):
                stud(j*.166,k*.081+.016,.254,.009)
    elif i==4:
        field_cap(coat,trim)
        headset()
        whiskers(3,hair)
    elif i==5:
        S(0,.097,-.078,.268,.232,.24,coat,16)
        for j in range(16):
            a=tau*j/16
            S(.227*cos(a),.041+.208*sin(a),.084,.062,.068,.068,trim,9)
    else:
        shape([(.087,.211,.209),(.059,.337,.327),(.081,.344,.331),(.123,.241,.238),
               (.263,.182,.189),(.267,.042,.079)],coat,32)
        C(0,.134,0,.238,.049,trim,.96,0,24)
        B(-.166,.17,.175,.055,.179,.02,red,.008,(0,-.49,.59))
        whiskers(1,hair)
    finish('npcHead'+key,.093)


# Asymmetric, tattered hems. The pale eyes and jaw move with the whole head.
for i,(coat,trim,hair,tone) in enumerate([
        ('586555','293847','3e4842','9eae81'),
        ('8d4c45','473342','58392c','91b3a1'),
        ('3f6077','303847','a3a194','a1b099')]):
    key='Z'+str(i)
    sleeves(key,coat,trim)
    jacket(coat,trim,tone)
    for j in range(5):
        x=(j-2)*.085
        curl([(x,.733,.167-x*x),(x+.012,.66,.178-x*x),
              (x-.023,.55+.054*sin(j*3+i),.19-x*x)],[.034,.038,.002],trim if (j+i)%3==0 else coat)
    if i==0:
        pockets(coat,trim)
        for j in range(3):
            B(-.127,1.09-.033*j,.157,.124,.013,.026,trim,.004,(0,-.26,.42))
    elif i==1:
        for j in (-1,1):
            B(j*.097,1.04,.154,.053,.234,.044,'957546',.011,(0,0,-.39*j))
            B(j*.104,1.029,.182,.093,.06,.027,trim,.003,(0,0,-.39*j))
        B(0,.864,.166,.317,.204,.055,trim,.028)
    else:
        curl([(0,1.146,.172),(-.023,1.014,.187),(.046,.781,.182),(.106,.74,.17)],
             [.032,.016,.048,.001],'772b38')
        B(.141,1.036,.153,.113,.048,.023,'ada385',.005,(0,.41,.09))
    finish('npcCoat'+key,.12)

    face(tone,hair,i,stern=True,undead=True)
    if i==0:
        for j in range(4):
            x=-.121+j*.065
            curl([(x,.173,.006),(x,.246,.06),(x-.05,.311,.017)],[.04,.043,.003],hair)
    elif i==1:
        knit('733732','50323a')
        B(.062,.157,.23,.092,.06,.02,'b99e69',.005,(0,.245,-.42))
    else:
        for d in (-1,1):
            S(d*.202,.067,-.06,.08,.118,.105,hair,10)
        whiskers(2,hair)
    for d in (-1,1):
        x=d*.084
        y=.009 if d<0 else -.005
        S(x,y,.185,.062,.052,.019,'49504b',10,(0,d*.33,0))
        S(x,y,.201,.041,.036,.019,'e9edb2',10,(0,d*.33,0))
        S(x+.006,y+.002,.219,.009,.014,.004,'667656',8)
        curl([(x-.024,y-.037,.207),(x+.021,y-.041,.191)],.005,'565656')
    S(0,-.093,.204,.071,.041,.017,'43333c',10)
    for j in (-1,0,1):
        B(.031*j,-.082+.005*j,.219,.023,.021,.008,'d7cd9e',.003,(0,0,.19*j))
    finish('npcHead'+key,.1)

export(dest,'hazards-cast')
