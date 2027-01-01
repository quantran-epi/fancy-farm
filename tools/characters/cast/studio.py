"""Build the same vertex-painted Blender parts for the game and contact sheets."""
import json
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from meshlib import B, C, S, Vector, Matrix, v, f, sin, cos, pi, tau, spin, shift, col, finish, bpy, models, buf, struct, gzip

gold, brass, ink, snow = 'ffd378', 'c58431', '251c27', 'fff6dc'
peach, tea, bronze = 'ffba82', 'e89b61', 'c87e54'
red, navy, forest = 'ba303b', '233750', '22645b'
brown, coffee = '533133', '352325'


def blend(a,b,w):
    return tuple(round(u+(v-u)*w) for u,v in zip(a,b))

def spline(nodes,steps=4):
    out=[]
    for j in range(len(nodes)-1):
        a,b,c,d=(nodes[max(0,min(len(nodes)-1,j+k))] for k in (-1,0,1,2))
        for m in range(steps):
            t=m/steps
            out.append(tuple(y+.5*t*((z-x)+t*(2*x-5*y+4*z-w+t*(3*(y-z)+w-x)))
                             for x,y,z,w in zip(a,b,c,d)))
    return out+[nodes[-1]]

def surface(grid, color, closed=True):
    """Rows wrap around Y, starting at the centre front (+Z)."""
    offset = len(v)
    n = len(grid[0])
    for j, row in enumerate(grid):
        for i, p in enumerate(row):
            u = row[(i+1)%n]-row[i-1]
            w = grid[min(j+1,len(grid)-1)][i]-grid[max(0,j-1)][i]
            normal = u.cross(w).normalized()
            c = color(p,i,j) if callable(color) else col(color)
            v.append((p,normal,c))
            if j:
                a = offset+(j-1)*n+i
                b = offset+(j-1)*n+(i+1)%n
                f.extend([(a,b,b+n),(a,b+n,a+n)])
    if closed:
        end = offset+n*(len(grid)-1)
        for i in range(1,n-1):
            f.extend([(offset,offset+i+1,offset+i),(end,end+i,end+i+1)])


def shape(rows,color,n=20,ribs=0):
    grid = []
    for y,w,d,*extra in rows:
        x,z = extra or (0,0)
        grid.append([Vector((x+w*sin(a)*(1+ribs*cos(24*a)),y,z+d*cos(a)*(1+ribs*cos(24*a))))
                     for a in [tau*j/n for j in range(n)]])
    surface(grid,color)


def curl(coords,radii,c,n=7):
    pts = list(map(Vector,coords))
    rs = radii if isinstance(radii,list) else [radii]*len(pts)
    grid = []
    for j,p in enumerate(pts):
        tangent = (pts[min(j+1,len(pts)-1)]-pts[max(0,j-1)]).normalized()
        if j==0:
            u = tangent.orthogonal()
        u = (u-tangent*u.dot(tangent)).normalized()
        w = tangent.cross(u)
        grid.append([p+rs[j]*(u*cos(i*tau/n)+w*sin(i*tau/n)) for i in range(n)])
    surface(grid,c)


def stud(x,y,z,r=.014):
    S(x,y,z,r,.96*r,.61*r,brass,8)
    S(x-.002,y+.002,z+.005,r*.8,r*.78,r*.39,gold,7)


def eyes():
    for s in (-1,1):
        x=s*.084
        S(x,.003,.194,.024,.028,.019,'302021',12)
        S(x,-.003,.208,.016,.018,.006,'66352a',8)
        S(x,.004,.21,.015,.018,.007,'1b1421',8)
        S(x-.007,.012,.217,.006,.006,.003,'fffcf0',7)
        S(x+.007,-.004,.217,.003,.003,.002,'ffdc95',6)
    finish('npcEyes',0)


def face(tone,hair,style=0,soft=False,sleep=False,stern=False,undead=False):
    # Curvature and vertex blush stay visible on the software renderer.
    def blush(p,i,j):
        import math
        q=0 if undead else (.78 if soft else .47)*math.exp(-((abs(p.x)-.127)/.061)**2-((p.y+.048)/.049)**2) if p.z>.07 else 0
        return tuple(round(a+(b-a)*q) for a,b in zip(col(tone),col('f46957')))
    shape([(-.169,.056,.081,0,.042),(-.158,.111,.128,0,.038),(-.13,.158,.161,0,.032),
           (-.087,.191,.184,0,.026),(-.053,.206,.193,0,.021),(-.02,.211,.198,0,.015),
           (.022,.213,.197,0,.011),(.077,.21,.188,0,.008),(.144,.172,.153),
           (.196,.108,.114),(.209,.023,.033)],blush,28)
    S(0,.038,-.042,.236,.229,.215,hair,18)
    for s in [-1,1]:
        S(s*.203,-.031,.008,.043,.062,.051,tone,10)
        S(s*.219,-.03,.042,.022,.034,.019,'575847' if undead else 'dc7651',8)
        S(s*.214,-.037,.053,.012,.019,.011,tone,7)
        if soft:
            stud(s*.218,-.083,.042,.011)
        b=-.018 if stern else .004 if soft else -.005
        curl([(s*x,y,z) for x,y,z in [(.044,.058+b,.197),(.086,.072,.181),(.123,.076,.16),(.146,.065,.141)]],
             [.003,.009 if soft else .015,.01,.002],hair)
        if sleep:
            curl([(s*.058,-.006,.207),(s*.083,-.012,.204),(s*.111,-.004,.185)],.005,ink)
        elif soft:
            curl([(s*.085,.024,.197),(s*.104,.018,.196),(s*.123,.026,.181)],[.006,.006,.002],hair)
        curl([(s*.16,.142,.084),(s*.204,.074,.082),(s*.194,.008,.087),(s*.18,-.041,.087)],
             [.052,.039,.022,.003],hair,9)
    S(0,-.039,.215,.028 if soft else .037,.025,.026,'778b70' if undead else 'f49c65' if tone==peach else 'd47c49',12)
    lift=.001 if stern else .018
    curl([(-.072,-.092+lift,.193),(-.034,-.093,.206),(.008,-.096,.211),(.049,-.09,.202),(.075,-.091+lift,.193)],
         [.002,.005,.006,.005,.002],'ac4242' if soft else '693320')
    if soft:
        S(.052,.06,-.221,.152,.132,.131,hair,12)
        S(.044,.139,-.203,.11,.044,.108,red,10)
    side=-1 if style%2 else 1
    for k in range(3):
        x=.035-.041*k
        curl([(side*x,.207,.063),(side*(x-.039),.157,.135),(side*(x-.104),.113+.013*k,.169-.01*k),
              (side*(x-.167),.098+.018*k,.135-.026*k),(side*(x-.188),.113+.023*k,.111-.03*k)],
             [.035,.053,.041,.026,.003],hair,9)
    curl([(side*.003,.183,.091),(side*.083,.139,.158),(side*.146,.105,.157),(side*.199,.067,.085)],
         [.054,.062,.046,.008],hair,10)
    if style%3==1:
        curl([(.039,.159,.145),(.013,.127,.189),(.006,.089,.204),(.027,.074,.19)],[.032,.027,.016,.002],hair)
    if style%3==2:
        for i in range(3):
            S(-.102+.079*i,.181,.089,.087,.074,.091,hair,10)


def jacket(main,trim,tone):
    shape([(.583,.119,.074),(.612,.192,.138),(.701,.21,.149),(.774,.18,.132)],'30394a')
    shape([(.656,.244,.168),(.67,.26,.181),(.715,.258,.178),(.911,.229,.16),
           (1.067,.26,.172),(1.119,.242,.16),(1.155,.199,.133),(1.176,.103,.084)],main)
    shape([(.664,.26,.181),(.676,.263,.184),(.688,.26,.182)],trim)
    C(0,1.207,0,.093,.181,tone,1,0,14)
    for d in [-1,1]:
        curl([(d*.05,1.106,.139),(d*.148,1.18,.078),(d*.124,1.201,-.058),
              (d*.083,1.166,-.13)],[.011,.052,.042,.027],trim,8)


def sleeves(key,main,trim):
    for cuff in [False,True]:
        if not cuff:
            shape([(-.23,.033,.033),(-.12,.087,.087),(.03,.096,.096),(.41,.092,.092),
                   (.71,.08,.08),(.84,.084,.084),(1.06,.069,.069),(1.18,.036,.036)],main,12)
        else:
            shape([(-.19,.038,.038),(-.07,.076,.076),(.24,.081,.081),(.48,.072,.072),
                   (.69,.068,.068),(.86,.058,.058)],main,12)
            shape([(.59,.077,.077),(.63,.083,.083),(.816,.079,.079),(.85,.066,.066)],trim,12)
            S(.709,.077,0,.047,.009,.013,gold,7)
        spin(0,-pi/2,axis='Z')
        finish(('npcWrist' if cuff else 'npcArm')+key,.06)


def pockets(main,trim):
    for d in [-1,1]:
        B(d*.129,.8,.145,.14,.135,.048,trim,.015,(0,d*.31,0))
        B(d*.129,.85,.164,.146,.05,.031,main,.012,(0,d*.31,0))
        stud(d*.126,.843,.186,.011)


def glasses(c,shade=False):
    for d in [-1,1]:
        if shade:
            S(.088*d,.003,.225,.081,.057,.023,c,12)
            curl([(.061*d,.04,.245),(.111*d,.017,.246)],[.009,.003],'9bd4e2')
        else:
            ring=[(.088*d+.064*sin(a),.002+.06*cos(a),.224) for a in [tau*i/16 for i in range(18)]]
            curl(ring,.006,c,6)
        curl([(d*.15,.019,.222),(d*.205,.032,.141),(d*.225,.02,.018)],.007,c)
    curl([(-.027,.012,.224),(0,.022,.227),(.027,.012,.224)],.006,c)


def beret(main,trim):
    start=len(v)
    shape([(.11,.226,.208),(.146,.247,.225),(.184,.275,.237,-.023,0),
           (.22,.264,.224,-.04,0),(.263,.191,.16,-.053,0),(.28,.061,.063,-.054,0)],main,24)
    spin(start,.094,axis='Z')
    C(0,.132,0,.234,.044,trim,1,0,24)
    B(.091,.186,.221,.077,.077,.011,brass,.004,(0,.29,.78))
    B(.092,.188,.227,.052,.052,.012,gold,.003,(0,.29,.78))
    S(.092,.19,.235,.015,.019,.008,trim,8)


def scarf(main,trim):
    for j in range(2):
        start=len(v)
        shape([(1.108,.134,.134),(1.134,.176,.172),(1.173,.181,.178),
               (1.202,.165,.163),(1.209,.114,.121)],main if j else trim)
        spin(start,.136 if j else -.1,y=1.16,axis='Z')
    for d in [-1,1]:
        curl([(.078,1.151,.161),(.097+.021*d,1.064,.187),(.109+.04*d,.979+.038*d,.167)],
             [.032,.045,.03],trim if d<0 else main,8)
    S(.099,1.134,.159,.062,.057,.044,main,10)


def export(dest,group):
    index=json.dumps(models,separators=(',',':')).encode()
    index+=b' '*(-len(index)%4)
    data=gzip.compress(struct.pack('<I',len(index))+index+buf,compresslevel=9,mtime=0)
    (dest/(group+'.bin.gz')).write_bytes(data)
    print('PACK',group,len(models),len(buf),len(data))


def portraits(dest,group,cast,cols):
    """Render an atlas from the actual game parts with an orthographic camera."""
    scene=bpy.context.scene
    for obj in list(scene.objects):
        obj.hide_render=True
    rows=(len(cast)+cols-1)//cols
    def copy(name,x,z):
        ob=bpy.data.objects[name].copy()
        scene.collection.objects.link(ob)
        ob.hide_render=False
        ob.location=(x,0,z)
        return ob
    unit=1.04
    for i,(key,head) in enumerate(cast):
        x=(i%cols-(cols-1)*.5)*unit
        z=((rows-1)*.5-i//cols)*unit-1.359
        torso=copy('npcCoat'+key,x,z)
        if rows>1:
            # Crop the bust within its tile before rendering the next row.
            torso.data=torso.data.copy()
            for point in torso.data.vertices:
                point.co.z=max(.898,point.co.z)
        copy('npcHead'+head,x,z+1.408)
        copy('npcEyes',x,z+1.408)
        for d in (-1,1):
            arm=copy('npcArm'+key,x+d*.199,z+1.086)
            arm.scale=(.338 if rows==1 else .166,1,1)
            arm.rotation_euler[1]=pi/2-.36*d
    camera=bpy.data.cameras.new('Studio')
    camera.type='ORTHO'
    camera.ortho_scale=unit*max(cols,rows)
    obj=bpy.data.objects.new('Camera',camera)
    scene.collection.objects.link(obj)
    obj.location=(0,-8,0)
    obj.rotation_euler[0]=pi/2
    scene.camera=obj
    for j,(xyz,radius,power,c) in enumerate([((-3,-4,5),5,610,(1,.83,.68)),
                                             ((4,-3,2),4,320,(.75,.88,1)),
                                             ((1,2,4),4,800,(1,.82,.61))]):
        light=bpy.data.lights.new('Lamp'+str(j),'AREA')
        light.energy=power
        light.color=c
        light.shape='DISK'
        light.size=radius
        ob=bpy.data.objects.new('Area',light)
        scene.collection.objects.link(ob)
        ob.location=xyz
        ob.rotation_euler=(-Vector(xyz)).to_track_quat('-Z','Y').to_euler()
    scene.world=bpy.data.worlds.new('Sky')
    scene.world.color=(.36,.34,.36)
    scene.render.engine='CYCLES'
    scene.cycles.use_denoising=False
    scene.cycles.samples=30
    scene.render.film_transparent=True
    scene.render.resolution_percentage=100
    scene.render.resolution_x=cols*192
    scene.render.resolution_y=rows*192
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.quality=93
    scene.render.filepath=str(dest/(group+'.webp'))
    bpy.ops.render.render(write_still=True)


def bedtime(key,tone,hair,style=0,soft=False,stern=False):
    face(tone,hair,style,soft,True,stern)
    spin(0,-pi/2,axis='X')
    shift(0,0,.089,0,1.12)
    finish('npcRest'+key,.09)


def field_cap(main,trim):
    shape([(.118,.232,.219),(.14,.249,.232),(.206,.229,.217),
           (.255,.179,.178),(.281,.088,.085)],main,22)
    shape([(.118,.234,.224),(.128,.246,.231),(.153,.248,.234)],trim,24)
    S(0,.117,.179,.209,.024,.162,main,16,(-.02,0,0))
    for d in [-1,1]:
        curl([(0,.279,.036),(d*.077,.255,.151),(d*.123,.214,.181),(d*.145,.149,.187)],.004,trim,5)
    B(0,.19,.226,.056,.056,.011,gold,.005,(0,0,.785))
    B(0,.193,.232,.031,.031,.008,main,.002,(0,0,.785))


def knit(main,trim):
    shape([(.092,.234,.217),(.135,.257,.24),(.187,.254,.237),
           (.246,.202,.209),(.295,.111,.108),(.312,.048,.045)],main,48,.018)
    shape([(.094,.242,.227),(.104,.267,.242),(.173,.264,.244),(.184,.251,.234)],trim,48,.024)
    B(-.076,.139,.238,.072,.063,.013,snow,.006,(0,-.27,0))
    S(-.078,.139,.247,.012,.019,.009,main,7)


def whiskers(style,hair):
    for d in [-1,1]:
        if style in (1,3):
            curl([(d*.016,-.071,.212),(d*.05,-.073,.205),(d*.091,-.086,.185)],
                 [.011,.017,.003],hair)
        if style in (2,3):
            curl([(0,-.156,.145),(d*.097,-.132,.15),(d*.157,-.093,.122),
                  (d*.187,-.029,.076)],[.032,.027,.019,.009],hair,8)
        if style==4:
            curl([(d*.097,.082,.19),(d*.11,.035,.203)],.005,'bc6649')


def helmet(main,trim,light=False):
    shape([(.072,.226,.225),(.104,.261,.254),(.131,.256,.249),(.193,.239,.232),
           (.252,.188,.17),(.282,.133,.116),(.302,.034,.04)],main,24)
    shape([(.085,.254,.242),(.103,.272,.263),(.124,.267,.254)],trim,24)
    S(0,.097,.193,.216,.024,.127,trim,12)
    for d in [-1,1]:
        curl([(d*.087,.16,.227),(d*.087,.256,.147),(d*.08,.292,.03),
              (d*.075,.254,-.14),(d*.07,.155,-.218)],.014,trim)
        B(d*.226,.037,.001,.041,.143,.088,trim,.013)
    if light:
        for z,r,c in [(.25,.058,ink),(.281,.046,brass),(.293,.032,snow)]:
            S(0,.167,z,r,r,.023,c,10)


def wrap(c):
    shape([(-.173,.096,.128,0,.037),(-.13,.169,.178,0,.042),
           (-.077,.196,.217,0,.038),(-.021,.193,.216,0,.035)],c)
    for d in [-1,0,1]:
        curl([(d*.047,-.055,.251),(d*.04,-.105,.24)],.006,'aaa59b',5)


def backpack(main,trim):
    B(0,.939,-.214,.411,.39,.179,main,.051)
    B(0,1.028,-.293,.426,.188,.081,trim,.034)
    for d in [-1,1]:
        curl([(d*.157,.8,.139),(d*.157,1.044,.144),(d*.153,1.165,.067),
              (d*.159,1.149,-.096),(d*.158,.903,-.213)],.024,trim)
        B(d*.147,.937,.164,.065,.041,.014,brass,.005)
        B(d*.113,.919,-.326,.041,.154,.015,main,.004)
        B(d*.113,.914,-.336,.064,.049,.009,gold,.003)


def standalone(dest,group,cast,cols):
    # Portrait renders need eyes in Blender, runtime packs share house-cast.
    eyes()
    _,start,_,_=models.pop()
    del buf[start:]
    export(dest,group)
    portraits(dest,group,cast,cols)
