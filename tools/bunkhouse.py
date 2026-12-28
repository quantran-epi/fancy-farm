"""A detached lodge for the eight members of Minh's household.
blender -b --factory-startup --python-exit-code 1 -P tools/bunkhouse.py
"""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *
wood='844631'; dark='502e32'; honey='d68545'; cream='ffe9a6';snow='fff0cf'
teal='146361'; jade='268078';mint='4ba38c';brass='ffb939';sun='ffda70';sky='78bdc4'
def beam(x,y,z,w,h,d,tone,roll=0):
    B(x,y,z,w,h,d,tone,0,(0,0,roll) if roll else None)
# Stone foundations, horizontal timber course, covered porch.
B(0,.146,0,3.18,.284,2.13,'836055',.046)
beam(0,1.125,0,3.056,1.842,1.993,cream)
beam(0,.392,0,3.134,.312,2.041,honey)
beam(0,.578,0,3.158,.079,2.063,wood)
beam(0,.107,1.24,1.286,.209,.584,honey)
beam(0,.058,1.535,1.475,.117,.143,wood)
for side in [-1,1]:
    for z in [-.954,.954]:beam(side*1.48,1.104,z,.146,1.828,.153,wood)
    # Painted mullions, full shutters, window boxes.
    x=side*1.024
    beam(x,1.258,1.012,.71,.879,.108,wood)
    beam(x,1.269,1.083,.589,.714,.044,sky)
    beam(x,1.269,1.111,.041,.718,.024,snow)
    beam(x,1.324,1.114,.591,.042,.019,snow)
    beam(x,1.711,1.111,.803,.092,.221,honey)
    beam(x,.835,1.138,.814,.181,.295,wood)
    for j,col in enumerate(['ff8655',sun,'f25c56']):
        u=x+.215*(j-1)
        beam(u,.96,1.221,.223,.145,.173,'529650',.22*(-1)**j)
        S(u,1.041,1.254,.081,.082,.071,col,6)
    for z in [-.45,.4]:
        beam(side*1.542,1.247,z,.079,.869,.611,wood)
        beam(side*1.598,1.247,z,.056,.698,.504,sky)
        beam(side*1.633,1.247,z,.023,.051,.518,snow)
    beam(side*.518,1.053,1.057,.123,1.803,.148,wood)
    beam(side*.481,1.998,1.125,.173,.269,.161,brass)
beam(0,1.018,1.024,.978,1.713,.073,dark)
beam(0,1.922,1.073,1.246,.164,.176,honey)
# The steep blue-green roof carries a separate central dormer.
for j in range(6):
    beam(0,2.041+.191*j,0,3.107-.511*j,.206,1.983,honey if j%2 else 'c9753b')
for side in [-1,1]:
    angle=-side*.614
    beam(side*.869,2.56,0,2.258,.133,2.45,teal,angle)
    for j in range(6):
        beam(side*(.16+.308*j),3.133-.216*j,0,.442,.122,2.556,[jade,mint,jade][j%3],angle)
    for z in [-1.29,1.29]:
        beam(side*.887,2.578,z,2.351,.14,.137,dark,angle)
        beam(side*.887,2.613,z*1.046,2.37,.089,.068,cream,angle)
    beam(side*1.813,1.963,0,.142,.175,2.733,wood)
beam(0,3.308,0,.207,.165,2.77,teal)
beam(0,2.018,1.201,3.264,.137,.338,dark)
# Guard insignia, crossed brass keys and star on a shield.
beam(0,2.49,1.041,.767,.727,.148,wood,pi/4)
beam(0,2.49,1.13,.671,.644,.101,snow,pi/4)
beam(0,2.49,1.216,.576,.56,.092,teal,pi/4)
for a in [0,pi/4]:beam(0,2.49,1.29,.264,.269,.063,brass,a)
for i in range(4):beam(-1.089,2.616+.254*i,-.437,.371,.241,.383,['974433','b45a3c'][i%2])
B(-1.089,3.519,-.437,.465,.147,.468,dark,.029)
finish('crewHouse',.18)
# The origin is the left jamb. Swing clear of the path at hand height.
B(.456,.812,0,.911,1.633,.082,teal,.029)
for j in range(5):beam(.097+j*.179,.677,.044,.16,1.268,.019,jade if j%2 else '238c7b')
beam(.456,1.179,.064,.394,.389,.027,cream,pi/4)
beam(.456,1.179,.094,.296,.296,.039,sky,pi/4)
S(.777,.666,.127,.078,.072,.093,brass,8)
finish('crewDoor')
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
print('bytes',len(buf),flush=True)
assert len(buf)<=32000
with open('dist/bunkhouse.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=9,mtime=0))
