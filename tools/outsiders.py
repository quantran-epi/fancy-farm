"""Individual outfits with trailFace sockets and articulated sleeves.
blender -b --factory-startup --python-exit-code 1 -P tools/outsiders.py
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from meshlib import *

coal='1d1b28';slate='383c50';silver='a8b6c0';cream='fff2d9';rust='9a3937'
wine='b22246';copper='ff9453';fire='f26323';gold='ffd055';ink='191822'
sea='177476';pearl='c7eff4';moss='466546';tan='d38845';blue='33538d'
# Garments, pocket flaps and sleeves. Arms run along +X between the two
# hand rig joints, including the wide leather cuff on the gang uniforms.
colors={'Leather':coal,'Ox':rust,'Chief':wine,'Apron':'aa473e','Indigo':blue,
 'Honey':'eca61e','Sky':'208ab2','Hike':moss,'Clay':'c06245','Lilac':'8a62bd',
 'Mint':sea,'Linen':cream,'Medic':'5abbb1','Rescue':fire,'Storm':'294b64'}
for name,c in colors.items():
    gang=name in ('Leather','Ox','Chief')
    hike=name in ('Hike','Clay','Lilac')
    aid=name in ('Medic','Linen')
    rescue=name in ('Rescue','Storm')
    B(0,.67,0,.62,.55,.432,c,.11)
    B(0,.413,0,.555,.194,.4,coal if gang else '374260',.062)
    B(0,.514,0,.622,.094,.449,ink if gang else '714042',.027)
    B(0,.515,.23,.121,.075,.034,gold,.009)
    C(0,.914,.016,.308,.109,wine if gang else cream,.88,0,12)
    if gang:
        # Double lapels, gold chain, slash patch and cartridge belt.
        for d in [-1,1]:
            line((d*.21,.938,.153),(d*.063,.637,.236),.104,slate if name=='Leather' else coal,.048)
            line((d*.165,.922,.217),(0,.716,.295),.033,gold,b=.003)
            B(.249*d,.546,.221,.097,.186,.084,'443541',.015)
            for h in [0,.067]:B(d*.25,.54+h,.268,.059,.026,.017,gold,0)
            B(d*.225,.86,-.014,.194,.106,.396,coal,.044)
            line((d*.162,.819,-.23),(0,.68,-.245),.057,'faac46',b=0)
        B(0,.714,.294,.072,.105,.036,gold,.006,(0,0,.65))
        B(0,.697,-.25,.068,.27,.027,wine,.005,(0,0,-.29))
        for j in range(4):B(-.093+j*.061,.532,.255,.043,.131,.046,'d79438',.009)
    elif hike or rescue:
        # Roll mat on hiking packs, rope coil and reflective bands on SAR gear.
        B(0,.693,-.28,.624,.626,.325,tan if hike else '324062',.079)
        B(0,.686,-.433,.527,.262,.092,'8a4734' if hike else fire,.047)
        if hike:
            C(0,.969,-.343,.117,.737,'faba55',1,0,10,(0,0,pi/2))
        for d in [-1,1]:
            B(.2*d,.733,.199,.073,.437,.073,'6f4641' if hike else gold,.015,(0,0,-d*.132))
            B(.2*d,.981,-.342,.07,.214,.241,slate,.019)
        if rescue:
            for h in [.62,.81]:
                B(0,h,.23,.595,.074,.028,cream,0)
                B(0,h,-.489,.534,.064,.025,gold,0)
    elif aid:
        B(0,.683,.209,.352,.428,.055,cream,.036)
        for w,h in [(.204,.063),(.063,.204)]:
            B(0,.744,.247,w,h,.036,sea,0)
            B(0,.731,-.218,w,h,.027,cream if name=='Medic' else sea,0)
        B(.182,.501,.218,.161,.146,.074,'89c4b6',.012)
    elif name=='Apron':
        B(0,.576,.233,.448,.451,.056,cream,.028)
        for d in [-1,1]:B(.161*d,.818,.194,.064,.216,.059,cream,.019)
        B(0,.535,.264,.293,.148,.041,'f8995b',.014)
    else:
        B(0,.759,.217,.593,.079,.031,cream,.012)
        B(0,.63,.222,.378,.144,.034,c,.023)
        for d in [-1,1]:line((.162*d,.904,.204),(.1*d,.773,.247),.026,cream,b=0)
    finish('coat'+name,.096)
    S(.44,0,0,.83,.145,.145,c,10)
    if gang or rescue:
        C(.507,0,0,.15,.223,wine if gang else gold,1,0,9,(0,0,pi/2))
    finish('arm'+name,.04)
    S(.39,0,0,.734,.116,.116,coal if gang else c,10)
    S(.716,0,0,.223,.13,.13,'64424b' if gang else cream,8)
    if gang:C(.748,0,0,.135,.072,gold,1,0,9,(0,0,pi/2))
    finish('cuff'+name,.042)

def cap(c,brim=True):
    S(0,.588,-.034,.498,.259,.488,c,14)
    C(0,.528,0,.493,.089,c,1,0,14)
    if brim:S(0,.521,.376,.487,.042,.329,c,12)

def lenses(color):
    for d in [-1,1]:
        B(.185*d,.302,.497,.32,.185,.059,ink,.039,(0,0,.091*d))
        B(.185*d,.296,.534,.253,.127,.021,color,.016,(0,0,.091*d))
        B(.218*d,.316,.551,.091,.021,.009,'b4f4fd',0,(0,0,.48))
        line((.311*d,.334,.483),(.431*d,.311,.108),.044,coal,b=0)
    B(0,.324,.491,.146,.049,.027,gold,0)
def wrap(c):
    S(0,.126,.183,.443,.218,.377,c,12)
    for j in range(3):B((j-1)*.104,.106,.548,.036,.103,.03,cream,.009,(0,0,-.293))

# Each of the seven has a recognisable silhouette, also from behind.
for look in ['Vy','Hawk','Beanie','Blade','Shade','Fang','Punk']:
    if look=='Vy':
        S(0,.55,-.106,.498,.256,.497,ink,14)
        S(0,.753,-.419,.304,.301,.311,coal,12)
        S(0,.577,-.34,.26,.087,.259,wine,10)
        line((-.335,.683,-.45),(.316,.832,-.373),.046,gold,b=.006)
        S(.32,.84,-.37,.073,.073,.073,gold)
        S(-.253,.49,.298,.224,.106,.161,wine,10,(0,.2,.451))
        for d in [-1,1]:S(.456*d,.158,.254,.049,.101,.05,gold)
        lenses('512940')
    if look in ('Hawk','Punk'):
        for j in range(6):
            S(0,.58+.161*sin(j*.644),.337-j*.155,.143,.224,.141,wine if look=='Punk' else 'd89045',8,(.69,0,0))
        if look=='Hawk':wrap(ink)
        else:
            B(-.167,.273,.511,.229,.166,.044,coal,.043,(0,0,-.21))
            line((-.36,.31,.392),(.199,.55,.381),.033,ink,b=0)
    if look=='Beanie':
        cap(slate,False)
        C(0,.491,0,.51,.145,coal,1,0,14)
        B(.14,.562,.489,.152,.091,.041,gold,0)
        wrap(wine)
    if look=='Blade':
        C(0,.496,0,.503,.128,wine,.996,0,16)
        for d in [-1,1]:B(.105*d,.468,-.553,.097,.347,.098,wine,.022,(.367,0,d*.507))
        S(0,.585,-.095,.45,.186,.422,ink)
        lenses('254452')
    if look=='Shade':
        cap(ink);B(0,.672,.443,.11,.11,.058,gold,.005,(0,0,.76))
        lenses('34314b')
    if look=='Fang':
        S(0,.533,-.141,.469,.24,.462,coal)
        S(-.197,.492,.342,.278,.095,.126,coal,10,(0,.16,.28))
        wrap('553245')
    finish('look'+look,.082)
for name,c in [('Sun',gold),('Denim','4767a0'),('Rose','ef7464'),('Blue','3b9dce'),('Knit','874393')]:
    cap(c,name not in ('Sun','Knit'))
    if name in ('Sun','Knit'):S(0,.835,-.052,.137,.142,.141,cream)
    B(0,.632,.456,.164,.091,.059,cream,.019)
    finish('look'+name,.075)
for name,c in [('Buns','542d32'),('Silver','b6aba2'),('Braids','392439')]:
    S(0,.493,-.101,.488,.269,.486,c,12)
    for d in [-1,1]:
        S(.251*d,.482,.303,.235,.089,.14,c,10,(0,d*.37,.161*d))
        if name=='Buns':S(.37*d,.686,-.063,.178,.179,.184,c)
        if name=='Braids':
            for j in range(4):S((.427+j*.019)*d,.337-j*.112,-.117,.101,.131,.119,c)
            S(.489*d,.032,-.148,.111,.065,.122,fire)
    if name=='Silver':
        S(0,.428,-.435,.249,.222,.215,c)
        for d in [-1,1]:S(.41*d,.316,.166,.082,.166,.123,c)
    finish('look'+name,.071)
for name,c in [('Amber',fire),('Cloud',cream),('Lime','f9c72e')]:
    cap(c,False)
    C(0,.51,0,.545,.054,c,1,0,14)
    for d in [-1,1]:
        B(.481*d,.345,.019,.096,.366,.146,slate,.039)
        S(.498*d,.276,.035,.107,.148,.151,c)
        B(.24*d,.729,-.021,.053,.066,.509,cream,.012)
    B(0,.639,.468,.288,.177,.099,slate,.034)
    B(0,.639,.527,.196,.113,.054,'a9f6ff',.021)
    finish('look'+name,.087)

# Pivot at trigger, +X downrange. Different stocks and muzzle profiles.
for kind in ['Viper','Drum','Pump']:
    pump=kind=='Pump';smg=kind=='Drum'
    stock='914730' if pump else slate
    B(-.214,.005,0,.409,.154,.118,stock,.026,(0,0,.181))
    B(-.421,-.026,0,.07,.229,.142,ink,.018)
    B(.029,-.1,0,.109,.217,.097,ink,.017,(0,0,-.327))
    B(.206,.037,0,.55,.169,.148,coal,.021)
    B(.191,.121,0,.46,.033,.144,slate,0)
    B(.178,.081,.075,.147,.039,.017,gold,0)
    if pump:
        B(.473,-.023,0,.269,.105,.163,stock,.024)
        for k in range(4):B(.384+.053*k,-.023,0,.022,.121,.174,tan,0)
        C(.646,-.003,0,.039,.496,slate,1,0,8,(0,0,pi/2))
    elif smg:
        C(.177,-.129,0,.141,.206,slate,1,0,10,(pi/2,0,0))
        B(.387,-.08,0,.089,.179,.096,coal,.017)
    else:
        B(.196,-.13,0,.149,.246,.111,slate,.025,(0,0,.224))
        B(.202,-.19,0,.162,.064,.116,wine,0,(0,0,.224))
        B(.431,.039,0,.309,.131,.14,stock,.021)
        for j in range(4):B(.338+.057*j,.064,0,.023,.052,.15,ink,0)
        B(.143,.164,0,.152,.097,.115,slate,.016)
        B(.211,.17,0,.031,.066,.101,'d05653',0)
    muzzle=.756 if smg else 1.076 if pump else .989
    C((.403+muzzle)*.5,.074,0,.047,muzzle-.403,ink,1,0,9,(0,0,pi/2))
    C(muzzle-.057,.074,0,.061,.114,slate,1,0,9,(0,0,pi/2))
    B(muzzle-.15,.121,0,.047,.136,.052,coal,0)
    C(muzzle-.12,.074,0,.062,.034,gold,1,0,9,(0,0,pi/2))
    finish('gun'+kind,.059)
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
print('Outsider bytes',len(buf),flush=True)
assert len(buf)<=500000
with open('dist/outsiders.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=9,mtime=0))
