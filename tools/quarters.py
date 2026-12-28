"""Blender furniture kit for the lodge. Run from the repository root.
blender -b --factory-startup --python-exit-code 1 -P tools/quarters.py
"""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *

oak='b36841';cedar='754132';pine='e4a45b';butter='ffdf90';ivory='fff2d0'
blue='236069';mint='69b6a5';berry='c54841';ink='383249';sky='9ee4e5'
def board(x,y,z,w,h,d,tone=oak):
    B(x,y,z,w,h,d,tone,0)
# Each bay repeats behind two beds. White muntins and curtains frame a
# little mountain view, with a wooden sill and a brass reading light.
board(0,1.28,0,2.62,2.56,.15,blue)
for x in [-1.26,1.26]:
    board(x,1.28,.073,.10,2.6,.18,cedar)
    board(x*.71,1.721,.188,.243,1.376,.19,berry)
    board(x*.705,1.545,.299,.265,.076,.054,butter)
board(0,1.755,.135,1.74,1.06,.066,sky)
for x in [-.722,-.371,0,.371,.722]:board(x,1.768,.19,.041,1.062,.064,ivory)
board(0,1.73,.196,1.56,.042,.056,ivory)
for y in [1.19,2.309]:board(0,y,.142,2.061,.083,.358,pine)
board(0,2.55,0,2.622,.147,.286,oak)
board(0,.54,.146,2.618,1.08,.116,oak)
board(0,.909,.21,2.618,.081,.098,cedar)
C(0,2.234,.402,.104,.242,cedar,1,0,8)
C(0,2.085,.402,.194,.173,butter,.56,0,9)
finish('lodgeWindow')
for i,c in enumerate(['dc9c60','e2a867','d9965e']):
    B(0,-.053,0,2.601,.103,.454,c,.009)
    for x in [-1.198]:
        for z in [-.127,.127]:board(x,.001,z,.022,.004,.022,oak)
    finish('lodgePlank'+str(i))
board(0,-.078,0,1,.152,1,cedar)
finish('lodgeBase')
# Bed with a turned-down quilt and a small brass footboard detail.
for side in [-1,1]:
    for end in [-1,1]:board(.481*side,.246,.918*end,.117,.492,.118,cedar)
board(0,.243,0,1.114,.203,1.982,oak)
B(0,.384,0,1.077,.185,1.921,ivory,.056)
B(0,.532,-.648,.772,.174,.432,'fffada',.077)
board(0,.35,.996,1.131,.269,.105,cedar)
board(0,.36,1.055,.323,.063,.023,butter)
finish('crewBed')
for i,c in enumerate(['318b8d','e56b4f','5275ae','76a562']):
    B(0,.066,0,1.088,.153,1.317,c,.054)
    board(0,.141,-.485,1.081,.047,.161,ivory)
    for z in [.399,.486]:board(0,.143,z,1.033,.021,.032,butter)
    finish('quilt'+str(i))
# Communal dining, curved-edge top, upholstered stools and patterned runner.
for s in [-1,1]:
    for e in [-1,1]:board(s*1.833,.423,e*.482,.156,.846,.167,cedar)
    board(0,.743,s*.523,4.015,.152,.121,oak)
B(0,.832,0,4.397,.132,1.504,pine,.054)
board(0,.904,0,4.176,.016,.369,berry)
for s in [-1,1]:board(0,.915,.123*s,4.173,.011,.024,butter)
finish('supperTable')
for s in [-1,1]:
    for e in [-1,1]:board(.205*s,.18,e*.183,.091,.36,.098,cedar)
board(0,.321,0,.542,.088,.496,oak)
B(0,.394,0,.554,.112,.514,mint,.041)
finish('lodgeSeat')
board(0,.009,0,1,.022,1,blue)
for s in [-1,1]:
    board(0,.022,s*.464,.952,.007,.012,ivory)
    board(s*.468,.022,0,.009,.007,.941,ivory)
    for x in range(9):board((x-4)*.093,.023,.424*s,.028,.009,.024,berry if x%2 else butter)
finish('wovenRug')
# Opaque private cubicle, copper pipe, taps, striped towel, tile and soap.
board(0,1,-.718,1.522,2,.113,sky)
board(-.73,1,0,.106,2,1.519,mint)
board(.73,.858,0,.106,1.716,1.495,blue)
board(0,.051,0,1.565,.105,1.534,ivory)
for x in [-.53,0,.53]:board(x,1.06,-.648,.02,1.835,.031,ivory)
for y in [.43,.86,1.29,1.72]:board(0,y,-.641,1.401,.019,.022,ivory)
board(0,1.312,-.571,.058,1.443,.066,oak)
board(0,2.014,-.304,.064,.072,.638,oak)
C(0,1.941,0,.192,.131,butter,.36,0,8)
for i in range(9):
    board((i-4)*.164,.839,.718,.178,1.598,.074+(i%2)*.067,[mint,blue][i%2])
board(0,1.675,.716,1.615,.067,.146,cedar)
board(.426,1.279,.829,.377,.778,.051,ivory)
board(.426,.983,.867,.385,.058,.031,berry)
finish('lodgeBath')
# Bookcase, small game table, board, and two teams of movable pieces.
board(0,.778,-.183,1.883,1.547,.071,blue)
for x in [-.927,.927]:board(x,.78,0,.084,1.569,.433,oak)
for y in [.087,.584,1.082,1.573]:board(0,y,0,1.968,.085,.485,pine)
for j in range(3):
    for i in range(10):
        h=R(.261,.406);x=(i-4.5)*.168
        board(x,j*.499+.127+h*.5,0,.135,h,.296,pick([berry,mint,ink,butter,ivory]))
        if i%3==0:board(x,j*.499+.228,.154,.138,.028,.023,ivory)
finish('lodgeBooks')
board(0,.386,0,.36,.752,.354,cedar)
B(0,.745,0,1.066,.126,1.064,oak,.038)
board(0,.822,0,.931,.031,.934,ivory)
for i in range(6):
    for j in range(i%2,6,2):board((i-2.5)*.151,.838,(j-2.5)*.151,.151,.014,.151,blue)
finish('checkers')
for i,c in enumerate([berry,butter]):
    C(0,.036,0,.067,.068,c,.92,0,9)
    finish('checker'+str(i))
# Sleep cap, closed eyes, and legs for the existing seated torso rigs.
S(0,.046,0,.388,.327,.394,'422f38',10)
S(0,.169,.048,.352,.272,.342,'efa76b',12)
for side in [-1,1]:
    B(.131*side,.427,.043,.114,.018,.026,ink,0,(0,.062*side,0))
    S(.198*side,.378,.158,.071,.019,.032,'e27a54',7)
S(0,.417,.103,.053,.041,.046,'e28d51',7)
B(0,.344,-.18,.626,.119,.183,blue,.055)
finish('dozing')
for side in [-1,1]:
    B(.167*side,.357,.199,.277,.246,.551,ink,.061)
    B(.167*side,.147,.406,.247,.44,.262,ink,.062)
    B(.167*side,-.087,.465,.256,.192,.351,cedar,.063)
finish('seatedLegs')
# A ceramic vase of wildflowers for the centre of the table.
C(0,.105,0,.086,.209,blue,.83,0,10)
for i,tone in enumerate([berry,butter,ivory]):
    x=(i-1)*.079
    B(x*.5,.259,0,.018,.227,.016,mint,0,(0,0,-x*5))
    S(x,.377+.028*(i%2),0,.069,.071,.065,tone,7)
finish('lodgePosy')
index=json.dumps(models,separators=(',',':')).encode()
index+=b' '*(-len(index)%4)
print('bytes',len(buf),flush=True)
assert len(buf)<=50000
with open('dist/quarters.bin.gz','wb') as file:
    file.write(gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=9,mtime=0))
