"""Articulated props for Roadshow, individually lit and rendered to RGBA."""
from model import *

kind = os.environ['FORMAT']
sc.world.color=(.45,.432,.46)
sc.frame_end=16
base=group(kind)
silver=mat('Bead blasted aluminum',(.58,.565,.6),.85,.3,165)
chrome=mat('Chrome',(.79,.77,.73),1,.166)
black=mat('Obsidian',(.014,.004,.023),.22,.28,110)
violet=mat('Electric violet',(.295,.009,.95),.26,.257,144)
mint=mat('Mint',(.25,.95,.49),.21,.263)
pink=mat('Azalea',(.94,.138,.508),.18,.26)
purple=mat('Lilac',(.608,.363,1),.17,.303,98)
hot=mat('Tangerine',(1,.098,.004),.18,.245)
diode=mat('Phosphor',(.24,1,.52),glow=2)
def move(o,start,end,prop='rotation_euler'):
    for frame,value in [(1,start),(16,end)]:
        setattr(o,prop,value)
        o.keyframe_insert(prop,frame=frame)
def ball(p,mt,pos,dims):
    b.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32)
    o=b.context.object
    o.parent=p
    o.location=pos
    o.scale=dims
    o.data.materials.append(mt)
    for face in o.data.polygons:face.use_smooth=True
    return o
def disk(p,mt,z,r,h,bevel=.012):
    return rod(p,mt,(0,0,z),r,h,'Z',96,bevel)
def ring(p,mt,pos,r,width):
    b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=width,major_segments=80)
    o=b.context.object
    o.parent=p
    o.location=pos
    o.data.materials.append(mt)
    for face in o.data.polygons:face.use_smooth=True
    return o

if kind=='dev-night':
    scale,aim,view=4.35,1.44,(6,-14,4.2)
    move(base,(0,0,-.18),(0,0,.75))
    for z,r,h,mt in [(.08,.8,.15,rubber),(.17,.83,.14,chrome),(.27,.76,.14,hot),(.38,.245,.21,chrome),(.62,.14,.44,silver),(.82,.24,.15,chrome)]:
        disk(base,mt,z,r,h,.044)
    box(base,hot,(0,0,.96),(1.8,.32,.22),.108)
    mic=group('Suspension',(0,0,1.96),base)
    move(mic,(.18,0,0),(-.43,0,0))
    for s in [-1,1]:
        box(base,hot,(s*.81,0,1.51),(.183,.32,1.32),.091)
        rod(base,chrome,(s*.815,0,1.96),.18,.34,'X',64,.035)
        rod(base,black,(s*.99,0,1.96),.116,.03,'X')
        rod(base,silver,(s*1.01,0,1.96),.072,.03,'X',6)
    box(mic,foam,(0,0,0),(1.23,.926,1.69),.336)
    for k in range(-4,5):
        box(mic,chrome,(0,0,k*.144),(1.326-.018*k*k,1.012-.014*k*k,.068),.033)
    for s in [-1,1]:
        box(mic,hot,(0,0,s*.738),(1.268,.96,.331),.162)
    box(mic,silver,(0,-.484,0),(.221,.094,1.546),.045)
    rod(mic,black,(0,-.557,0),.226,.07,'Y',64,.02)
    rod(mic,hot,(0,-.60,0),.178,.033,'Y',64)
    for i in range(-2,3):
        box(mic,white,(.046*i,-.62,0),(.021,.018,[.235,.143,.071][abs(i)]),.009)
elif kind=='workshop':
    scale,aim,view=5.16,1.137,(-7,-14,6)
    move(base,(0,0,-.08),(0,0,-.68))
    box(base,violet,(0,0,.1),(3.34,2.19,.19),.09)
    box(base,purple,(0,0,.18),(3.31,2.17,.081),.04)
    box(base,grip,(0,.32,.22),(2.97,1.14,.028))
    for j in range(5):
        for i in range(14):
            if j==0 and 4<=i<=9:continue
            box(base,black if (i,j)!=(0,4) else hot,((i-6.5)*.208,j*.219-.117,.258),(.186,.189,.066),.022)
    box(base,black,(0,-.117,.258),(1.218,.189,.066),.022)
    box(base,silver,(0,-.67,.226),(1.22,.628,.014),.006)
    for x in [-1.33,1.33]:rod(base,steel,(x,.961,.244),.104,.458,'X')
    lid=group('Clamshell',(0,.974,.231),base)
    move(lid,(-.24,0,0),(.95,0,0))
    box(lid,violet,(0,0,1.073),(3.33,.16,2.151),.079)
    box(lid,rubber,(0,-.075,1.085),(3.226,.048,2.031),.023)
    box(lid,black,(0,-.105,1.085),(3.035,.016,1.828),.007)
    for j,mt in enumerate([hot,white,mint]):rod(lid,mt,(-1.324+j*.17,-.121,1.78),.054,.018)
    lettering(lid,'</>',0,-.126,1.107,1.15,diode)
    rod(lid,titanium,(0,-.102,2.048),.027,.012)
elif kind=='hackathon':
    scale,aim,view=4.65,1.515,(6,-14,4.3)
    move(base,(0,-.23,-.1),(.08,.21,.81))
    watch=group('Timer',(0,0,1.32),base)
    ring(watch,chrome,(0,0,1.437),.395,.067).rotation_euler.x=pi/2
    for angle in [0,-.76,.76]:
        pin=group('Pusher',(0,0,0),watch)
        pin.rotation_euler.y=angle
        disk(pin,chrome,1.285,.122,.35)
        button=disk(pin,hot if angle==0 else black,1.519,.214,.19,.047)
        if angle==0:move(button,(0,0,1.519),(0,0,1.396),'location')
    for y,r,h,mt in [(0,1.29,.64,mint),(-.279,1.207,.19,chrome),(-.38,1.104,.1,black),(-.408,.995,.054,rubber)]:
        rod(watch,mt,(0,y,0),r,h,'Y',112,.103)
    for k in range(60):
        a=k*pi/30
        tick=box(watch,white,(.9*m.sin(a),-.442,.9*m.cos(a)),(.044 if k%5==0 else .017,.016,.159 if k%5==0 else .067),.007)
        tick.rotation_euler.y=a
    for txt,x,z in [('60',0,.648),('15',.64,0),('30',0,-.633),('45',-.64,0)]:lettering(watch,txt,x,-.446,z,.257,mint)
    hand=group('Sweep',(0,-.466,0),watch)
    box(hand,hot,(0,0,.341),(.066,.038,1.136),.018)
    rod(hand,chrome,(0,-.021,0),.116,.049)
    move(hand,(0,.68,0),(0,5.464,0))

elif kind=='camp-ai':
    scale,aim,view=4.48,1.52,(-6,-14,4.8)
    move(base,(0,.065,0),(0,-.132,-.72))
    disk(base,chrome,.347,.68,.16,.063)
    disk(base,black,.214,.773,.17,.057)
    disk(base,purple,.14,.876,.165,.075)
    head=group('Droid',(0,0,1.336),base)
    move(head,(0,0,0),(-.28,.152,.16))
    box(head,purple,(0,0,0),(2.44,1.77,1.77),.54)
    box(head,titanium,(0,-.762,0),(2.194,.42,1.415),.209)
    box(head,black,(0,-.793,0),(2.143,.473,1.337),.236)
    for s in [-1,1]:
        rod(head,chrome,(s*1.21,0,0),.479,.147,'X',64,.044)
        rod(head,violet,(s*1.308,0,0),.415,.183,'X',64,.08)
        rod(head,lilac,(s*1.4,0,0),.21,.034,'X',64,.016)
        eye=box(head,diode,(s*.418,-1.043,.105),(.191,.071,.427),.036)
        if s==1:move(eye,(1,1,1),(1,1,.19),'scale')
    wire(head,diode,[(.198*m.cos(a*pi/20),-1.044,-.151-.116*m.sin(a*pi/20)) for a in range(21)],.031)
    ant=group('Antenna',(0,0,.881),head)
    move(ant,(0,-.34,0),(0,.56,0))
    disk(ant,chrome,.244,.047,.574)
    ball(ant,hot,(0,0,.557),(.192,)*3)
elif kind=='third-party-conference':
    scale,aim,view=5.36,1.8,(5,-14,4)
    badge=group('Lanyard pivot',(0,0,3.03),base)
    move(badge,(.074,.166,-.128),(.26,-.192,.797))
    box(badge,black,(0,0,-1.516),(2.093,.158,2.651),.078)
    box(badge,pink,(0,-.084,-1.515),(1.927,.033,2.475),.016)
    for s in [-1,1]:
        strap=box(badge,violet,(s*.182,0,.157),(.3,.075,.729),.036)
        strap.rotation_euler.y=s*.52
        screw(badge,s*.857,-.113,-.415,.055)
    box(badge,silver,(0,-.089,-.21),(.561,.156,.491),.072)
    box(badge,black,(0,-.17,-.246),(.395,.063,.169),.032)
    lettering(badge,'DEV REL    /    ON TOUR',0,-.112,-.685,.183,black,False)
    for k in range(10):
        a=k*pi/10
        box(badge,black,(0,-.12,-1.35),(.094,.024,.987),.011).rotation_euler.y=a
    box(badge,white,(0,-.113,-2.311),(1.923,.033,.875),.014)
    lettering(badge,'SPEAKER',0,-.134,-2.145,.325,black)
    for j in range(44):
        box(badge,black,((j-21.5)*.035,-.139,-2.522),(random.choice([.009,.018,.03]),.009,.21),0)
elif kind=='startup-dinner':
    scale,aim,view=4.783,1.223,(-4,-14,4.69)
    move(base,(0,0,0),(0,0,-.4))
    disk(base,titanium,.122,1.197,.161,.068)
    disk(base,chrome,.26,1.703,.178,.079)
    disk(base,white,.351,1.508,.049)
    ring(base,orange,(0,0,.338),1.616,.045)
    lid=group('Cloche',(0,0,.391),base)
    move(lid,(0,0,.391),(.066,.105,1.24),'location')
    move(lid,(0,0,0),(-.022,.17,0))
    dome=ball(lid,silver,(0,0,.034),(1.442,1.442,1.32))
    for v in dome.data.vertices:
        if v.co.z<0:v.co.z=0
    for z,r,mt in [(.069,1.443,chrome),(.219,1.428,chrome),(1.348,.239,chrome)]:
        ring(lid,mt,(0,0,z),r,.046)
    disk(lid,chrome,1.411,.126,.27)
    ball(lid,hot,(0,0,1.583),(.265,.265,.172))
    for j in range(5):
        a=j*2*pi/5
        mac=group('Macaron',(.763*m.cos(a),.763*m.sin(a),.589),base)
        for s in [-1,1]:
            disk(mac,[mint,pink,hot,purple,mint][j],s*.1,.422,.181,.087)
        disk(mac,white,0,.389,.095,.043)
elif kind=='webinar':
    scale,aim,view=4.71,1.33,(6,-14,4)
    move(base,(0,0,-.103),(0,0,.869))
    disk(base,rubber,.103,.915,.154,.053)
    disk(base,silver,.215,.936,.156,.069)
    disk(base,chrome,.524,.196,.59)
    disk(base,hot,.684,.241,.187,.048)
    cam=group('Webcam',(0,0,1.597),base)
    move(cam,(.1,0,0),(-.357,0,0))
    box(cam,hot,(0,0,0),(3.009,1.265,1.687),.479)
    box(cam,black,(0,-.51,0),(2.812,.418,1.471),.206)
    iris=group('Lens barrel',(0,-.689,0),cam)
    move(iris,(0,-.689,0),(0,-1.065,0),'location')
    glass=mat('Optical glass',(.012,.038,.162),.63,.117)
    for depth,r,h,mt in [(0,.684,.873,rubber),(-.385,.674,.126,silver),(-.447,.586,.088,black),(-.495,.529,.033,chrome),(-.516,.485,.043,rubber),(-.544,.421,.039,titanium)]:
        rod(iris,mt,(0,depth,0),r,h,'Y',96,.027)
    ball(iris,glass,(0,-.556,0),(.399,.151,.399))
    ball(iris,black,(0,-.681,0),(.193,.043,.193))
    ball(iris,white,(-.163,-.696,.131),(.067,.022,.067))
    rod(cam,diode,(-1.027,-.739,.045),.084,.034)
    for j in range(3):
        box(cam,silver,(.917+j*.108,-.727,0),(.033,.032,.446),.016)
elif kind=='demos':
    scale,aim,view=4.61,1.3,(6,-14,6.6)
    move(base,(0,0,-.16),(0,0,.59))
    for z,w,d,h,mt in [(.19,2.84,1.928,.26,rubber),(.437,3,2.06,.39,purple),(.63,2.99,2.05,.086,chrome),(.768,2.95,2.04,.24,violet)]:
        box(base,mt,(0,0,z),(w,d,h),.105)
    for i in range(6):
        box(base,black,(-1.1+i*.119,-1.035,.435),(.052,.032,.17),.016)
    lettering(base,'P1',1.041,-1.041,.451,.26,black)
    stick=group('Gimbal',(-.65,0,.891),base)
    disk(stick,chrome,.03,.612,.083)
    disk(stick,black,.103,.545,.113,.045)
    for i in range(3):disk(stick,grip,.137+.077*i,.453-i*.079,.088,.043)
    shaft=group('Joystick',(0,0,.28),stick)
    move(shaft,(.08,-.22,0),(-.23,.475,0))
    disk(shaft,chrome,.484,.121,.982)
    disk(shaft,black,.766,.167,.12)
    ball(shaft,hot,(0,0,1.174),(.468,)*3)
    for j,mt in enumerate([mint,hot]):
        button=group('Action key',(.476+j*.532,-.329+j*.625,.9),base)
        disk(button,black,0,.304,.093)
        disk(button,chrome,.047,.277,.075)
        key=disk(button,mt,.136,.231,.169,.055)
        if j==1:move(key,(0,0,.136),(0,0,.037),'location')
elif kind=='playbooks':
    scale,aim,view=4.53,1.516,(5,-14,3.7)
    book=group('Binding',(-.117,0,1.49),base)
    move(book,(.08,-.177,0),(-.064,.079,.588))
    box(book,black,(0,.22,0),(2.155,.109,2.74),.047)
    for k in range(6):
        box(book,white if k%2==0 else paper,(.025,-.17+k*.066,0),(2.058,.067,2.625),.025)
    cover=group('Front cover',(-.93,-.221,0),book)
    move(cover,(0,0,0),(0,0,-.655))
    box(cover,hot,(.93,0,0),(2.162,.092,2.733),.04)
    lettering(cover,'PLAYBOOK',1.024,-.055,.918,.31,black)
    lettering(cover,'EVENT SERIES     01',1.03,-.055,.628,.157,black,False)
    for j in range(12):
        box(cover,black,(1.026,-.059,-.344),(1.366,.013,.076),.005).rotation_euler.y=pi*j/12
    for j in range(9):
        ring(book,chrome,(-1.025,0,1.12-j*.28),.34,.038)
    for j,mt in enumerate([mint,purple,hot]):
        box(book,mt,(1.12,.01+j*.047,.884-j*.44),(.269,.049,.344),.023)
elif kind=='presentations':
    scale,aim,view=4.977,1.433,(-6,-14,5.75)
    move(base,(0,0,-.072),(0,0,-.62))
    for x in [-1.1,1.1]:
        for y in [-.665,.665]:rod(base,rubber,(x,y,.133),.174,.231,'Z')
    box(base,silver,(0,0,.855),(3.249,1.927,1.371),.21)
    box(base,black,(0,-.945,.87),(3.113,.187,1.216),.093)
    box(base,mint,(0,.01,1.529),(3.183,1.861,.268),.122)
    box(base,black,(0,.152,1.666),(2.223,.166,.027))
    slide=group('Transparency',(0,.15,1.574),base)
    move(slide,(0,.15,1.574),(0,.15,.73),'location')
    box(slide,white,(0,0,.611),(1.977,.107,1.211),.053)
    box(slide,violet,(0,-.057,.63),(1.702,.02,.885),.009)
    polygon(slide,white,[(-.156,.344),(-.156,.896),(.31,.62)],-.074)
    for j in range(10):
        box(base,titanium,(-1.307+j*.122,-1.052,.91),(.065,.071,.601),.032)
    rod(base,led,(-.781,-1.04,.39),.063,.039)
    glass=mat('Lens',(.044,.089,.414),.51,.094)
    lens=group('Focus',(.721,-1.041,.87),base)
    move(lens,(.721,-1.041,.87),(.721,-1.445,.87),'location')
    for y,r,h,mt in [(0,.588,.91,rubber),(-.325,.61,.092,chrome),(-.45,.57,.17,grip),(-.521,.49,.123,chrome),(-.602,.423,.066,black)]:
        rod(lens,mt,(0,y,0),r,h,'Y',80,.022)
    ball(lens,glass,(0,-.635,0),(.357,.135,.357))
    ball(lens,white,(-.113,-.749,.141),(.068,.018,.068))
elif kind=='skills':
    scale,aim,view=4.96,.8,(6,-13,9.8)
    move(base,(.144,-.139,.016),(.277,.093,.748))
    box(base,titanium,(0,0,.332),(2.975,2.951,.569),.236)
    box(base,chrome,(0,0,.544),(2.98,2.963,.257),.125)
    box(base,rubber,(0,0,.651),(2.831,2.841,.154),.077)
    for j,(mt,txt) in enumerate([(purple,'/>'),(hot,'*'),(mint,'{}'),(black,'#')]):
        x,y=(j%2-.5)*1.326,(j//2-.5)*1.325
        key=group('Mechanical switch',(x,y,.903),base)
        if j in [1,2]:move(key,(x,y,.903),(x,y,.56),'location')
        box(key,mt,(0,0,.086),(1.245,1.244,.639),.178)
        cap=group('Legend',(0,0,.41),key)
        cap.rotation_euler.x=-pi/2
        lettering(cap,txt,0,-.004,-.031,1.246 if j==1 else .674,white if j==3 else black)
elif kind=='people':
    scale,aim,view=5.036,1.749,(5,-14,4.4)
    disk(base,rubber,.075,.827,.148,.047)
    disk(base,chrome,.168,.868,.136,.051)
    disk(base,hot,.276,.737,.162,.074)
    disk(base,silver,.467,.193,.352,.054)
    tilt=group('Axis',(0,0,1.93),base)
    tilt.rotation_euler.y=.291
    wire(tilt,chrome,[(1.42*m.cos(j*pi/60),0,1.42*m.sin(j*pi/60)) for j in range(29,92)],.065)
    disk(tilt,black,0,.105,2.903)
    earth=group('Globe',(0,0,0),tilt)
    move(earth,(0,0,-.218),(0,0,1.497))
    blue=mat('Marine',(.039,.186,.827),.29,.253)
    ball(earth,blue,(0,0,0),(1.172,)*3)
    for i in range(8):
        ring(earth,mint,(0,0,0),1.176,.014).rotation_euler=(pi/2,0,i*pi/8)
    for i in range(-3,4):
        a=i*pi/8
        ring(earth,mint,(0,0,1.174*m.sin(a)),1.177*m.cos(a),.014)
    for i,(lon,lat,mt) in enumerate([(.54,.434,hot),(-.53,.074,white),(1.496,-.252,pink),(-1.445,.63,hot),(-.171,-.601,mint),(-2.111,-.289,white)]):
        pin=group('City',(0,0,0),earth)
        pin.rotation_euler=(pi/2-lat,0,lon)
        disk(pin,chrome,1.276,.042,.31)
        ball(pin,mt,(0,0,1.438),(.167,)*3)
elif kind=='learn':
    scale,aim,view=4.977,1.626,(-7,-14,4.73)
    move(base,(.08,-.145,.107),(-.124,.087,-.815))
    def arc(mt,r,depth,thick):
        wire(base,mt,[(r*m.cos(i*pi/60),depth,1.607+r*m.sin(i*pi/60)) for i in range(61)],thick)
    arc(black,1.385,0,.199)
    for d in [-.173,.173]:
        arc(violet,1.421,d,.151)
    arc(purple,1.51,0,.136)
    for s in [-1,1]:
        cup=group('Swivel',(s*1.383,0,1.761),base)
        box(cup,chrome,(0,0,-.38),(.213,.465,.727),.088)
        box(cup,hot,(0,0,-.053),(.365,.686,.287),.115)
        move(cup,(0,s*.286,0),(0,s*.032,s*.503))
        for x,r,w,mt in [(-.292,.854,.433,grip),(-.029,.779,.217,chrome),(.132,.736,.271,purple),(.269,.588,.117,violet),(.342,.206,.053,hot)]:
            rod(cup,mt,(s*x,0,-.93),r,w,'X',96,w*.482)
        ring(cup,black,(-s*.476,0,-.93),.587,.178).rotation_euler.y=pi/2
elif kind=='saved':
    scale,aim,view=5.001,1.452,(6,-14,5.559)
    move(base,(0,-.073,-.142),(0,.067,.533))
    box(base,hot,(0,.39,1.238),(3.226,.159,2.267),.076)
    box(base,hot,(-.904,.39,2.433),(1.404,.159,.396),.078)
    box(base,hot,(0,0,.139),(3.223,.883,.211),.095)
    for j,mt in enumerate([mint,purple,white]):
        page=group('Clipping',(0,.194-j*.177,1.268-j*.09),base)
        box(page,mt,(0,0,0),(2.969,.086,2.175),.043)
        move(page,tuple(page.location),((j-1)*.159,.194-j*.177,1.67+j*.105),'location')
        move(page,(0,0,0),(.124*j,(j-1)*.189,0))
        if j==2:
            for i in range(3):box(page,black,(-.473,-.048,.733-i*.16),(1.487,.014,.05),.006)
            polygon(page,hot,[(.53,1.09),(1.072,1.09),(1.072,.141),(.797,.425),(.53,.141)],-.061)
    flap=group('Pocket',(0,-.37,.132),base)
    move(flap,(.095,0,0),(.48,0,0))
    box(flap,hot,(0,0,.944),(3.235,.155,2.021),.076)
    lettering(flap,'SAVED',0,-.094,1.13,.599,black)
    lettering(flap,'DEV REL     /     TOOLBOX',0,-.093,.637,.162,black,False)
else:
    raise ValueError(kind)

light('Softbox',(-4,-5,7),(0,0,1.5),608,(1,.956,.91),5.2,3.7)
light('Strip',(5,-2,3.1),(0,0,1.7),322,(.91,.94,1),1,4)
light('Edge',(-3.8,2.52,6),(0,0,1.7),965,(1,.957,.9),1.65,3)
light('Low reflection',(-3.5,-4,-.91),(0,0,1.4),126,(.87,.903,.987),2.8,.44)
camera=put(b.data.objects.new('Product',b.data.cameras.new('Product')),None,(0,0,0),'Product')
camera.data.type='ORTHO'
camera.data.ortho_scale=scale
sc.camera=camera
camera.location=Vector((0,0,aim))+Vector(view)
camera.rotation_euler=(-Vector(view)).to_track_quat('-Z','Y').to_euler()
sc.frame_set(1)
b.ops.export_scene.gltf(filepath=str(out/(kind+'.glb')),export_format='GLB',
    export_cameras=True,export_apply=True,export_animation_mode='SCENE',
    export_frame_range=True,export_force_sampling=True)
render()
