"""Standing aluminium tour case with a bottom hinge and printed event material."""
from model import *

silver=mat('Satin silver',(.54,.54,.556),.84,.32,230)
trim=mat('Milled aluminium',(.71,.705,.69),.93,.245,280)
black=mat('Jet black',(.007,.008,.009),.14,.325,138)
red=mat('Vermilion',(.97,.069,.008),.07,.314,150)
lime=mat('Citron',(.69,.94,.036),.045,.37,163)
blue=mat('Cobalt',(.021,.059,.83),.12,.28,108)
plastic=mat('Warm ivory',(.94,.893,.802),.06,.336,108)
sc.world.color=(.48,.461,.422)
sc.view_settings.look='AgX - Medium High Contrast'
base=group('Roadshow')
door=group('Front panel',(0,.015,.134),base)

def burst(p,x,y,z,r,mt):
    coords=[]
    for j in range(32):
        a=pi*j/16
        rad=r if j%2==0 else r*.668
        coords.append((x+rad*m.cos(a),z+rad*m.sin(a)))
    polygon(p,mt,coords,y)

def barcode(p,x,y,z,h):
    pos=-.455
    while pos<.45:
        w=random.choice([.011,.018,.034,.058])
        box(p,black,(x+pos+w/2,y,z),(w,.007,h),0)
        pos+=w+random.choice([.008,.011,.023])

# Matched shells with stackable pressed ribs, rubber gasket and rolled edges.
for p,sign,z in [(door,-1,1.364),(base,1,1.498)]:
    box(p,silver,(0,.425*sign,z),(4.85,.85,2.932),.235,'Aluminium shell')
    box(p,trim,(0,.148*sign,z),(4.91,.22,2.985),.091)
    box(p,titanium,(0,.06*sign,z),(4.93,.058,2.987),.028)
    box(p,rubber,(0,.018*sign,z),(4.906,.051,2.951),.025)
    box(p,black,(0,-.002*sign,z),(4.692,.063,2.775),.03)
    for j in range(-7,8):
        box(p,silver,(j*.291,.826*sign,z),(.169,.122,2.465),.061)
    for side in [-1,1]:
        for j in [-1,1]:
            box(p,trim,(side*2.268,.667*sign,z+j*1.281),(.405,.457,.433),.172)
            rod(p,titanium,(side*2.383,.727*sign,z+j*1.266),.042,.168,'X')
        for j in range(7):
            rod(p,steel,(side*2.458,.148*sign,z+(j-3)*.38),.024,.027,'X')
        for j in range(-2,3):
            box(p,trim,(side*2.411,.527*sign,z+j*.36),(.102,.318,.156),.05)
        box(p,grip,(side*1.53,.537*sign,z-1.45),(.543,.433,.155),.074)
        if sign==-1:
            for j in [-1,1]:screw(p,side*2.236,-.887,z+j*1.281,.037)
for s in [-1,1]:
    rod(base,titanium,(1.477*s,0,.08),.106,.827,'X')
    box(base,black,(s*.921,.42,2.98),(.343,.52,.15),.053)
    box(base,trim,(s*.921,.42,3.095),(.289,.422,.254),.075)
    screw(base,s*.921,.194,3.116,.065)
    box(base,trim,(s*1.704,.295,3),(.435,.519,.183),.056)
    box(door,titanium,(s*1.704,-.251,2.864),(.421,.459,.176),.05)
    lock=group('Flight latch',(s*1.704,.257,3.11),base)
    box(lock,black,(0,-.25,0),(.333,.676,.117),.05)
    box(lock,red,(0,-.441,.04),(.297,.263,.08),.035)
    for j in range(4):box(lock,red,(0,-.529+j*.056,.086),(.248,.021,.021),.009)
    for f,v in [(1,0),(10,-1.25),(40,-1.25)]:
        lock.rotation_euler.x=v
        lock.keyframe_insert('rotation_euler',frame=f)
pts=[]
for s in [-1,1]:
    for j in range(16):
        a=(j if s<0 else 15-j)*pi/30
        pts.append((s*(.675+.239*m.cos(a)),.42,3.239+.278*m.sin(a)))
wire(base,black,pts,.103)
box(base,red,(0,.42,3.521),(1.397,.291,.287),.133)
for i in range(-11,12):
    rod(base,red,(i*.052,.42,3.521),.15,.024,'X',40)
# Die-cut vinyl, offset like real conference stickers.
tag=group('Destination label',(-.853,-.906,1.554),door)
tag.rotation_euler.y=-.158
box(tag,plastic,(0,0,0),(2.173,.025,1.004),.012)
box(tag,red,(0,-.017,.309),(2.117,.009,.307),.004)
lettering(tag,'DEV REL   /   WORLD TOUR',0,-.026,.313,.158,plastic,False)
lettering(tag,'TOOLBOX',-.092,-.022,-.077,.369,black)
lettering(tag,'A U T H 0   •   C R E W',-.45,-.022,-.349,.084,black,False)
barcode(tag,.521,-.023,-.349,.123)
sticker=group('Enamel sticker',(1.024,-.907,1.811),door)
sticker.rotation_euler.y=.237
rod(sticker,plastic,(0,0,0),.604,.032,n=96)
rod(sticker,black,(0,-.021,0),.561,.017,n=96)
burst(sticker,0,-.034,0,.45,lime)
rod(sticker,black,(-.088,-.046,.066),.036,.009)
rod(sticker,black,(.088,-.046,.066),.036,.009)
wire(sticker,black,[(.158*m.sin(a*.1),-.049,.006-.154*m.cos(a*.1)) for a in range(-11,12)],.021)
code=group('Console sticker',(.42,-.941,.834),door)
code.rotation_euler.y=.111
box(code,white,(0,0,0),(1.129,.018,.52),.009)
box(code,blue,(0,-.012,0),(1.07,.012,.469),.006)
lettering(code,'</>',0,-.026,.006,.467,white)
# A real kit. Offset objects sit between the halves as the lid tilts forward.
guide=group('Event guide')
badge=group('Badge')
deck=group('Slides')
box(guide,black,(0,0,0),(1.783,.256,2.279),.047)
box(guide,plastic,(0,0,.011),(1.736,.219,2.237),.028)
box(guide,red,(0,-.124,.015),(1.781,.044,2.28),.021)
lettering(guide,'PLAYBOOK',.037,-.155,.844,.269,black)
lettering(guide,'THE EVENT SERIES    01',.036,-.155,.561,.109,black,False)
for i in range(14):
    a=pi*i/14
    box(guide,black,(0,-.153,-.24),(1.245,.005,.057),.002).rotation_euler.y=a
for i in range(9):
    z=1-i*.248
    wire(guide,steel,[(-.783,.089,z),(-.979,.089,z),(-.979,-.197,z),(-.783,-.197,z),(-.783,-.14,z)],.022)
box(deck,blue,(0,0,-.54),(2.118,.189,2.681),.053)
for j in range(4):
    box(deck,white,(-.335+.102*j,-.102,-.392-.127*j),(.935,.012,.044),.006)
lettering(deck,'DEMO',0,-.103,.472,.45,white)
lettering(deck,'LIVE  /  01',0,-.103,.157,.105,white,False)
box(badge,plastic,(0,0,0),(1.505,.066,2.152),.032)
box(badge,black,(0,-.036,.942),(.362,.014,.069),.007)
box(badge,lime,(0,-.042,.612),(1.511,.019,.414),.009)
lettering(badge,'SPEAKER',0,-.059,.619,.286,black)
lettering(badge,'Dev Night',0,-.048,.156,.257,black)
barcode(badge,0,-.048,-.281,.231)
box(badge,black,(0,-.045,-.789),(1.506,.017,.52),.009)
box(badge,titanium,(0,-.054,1.085),(.209,.085,.244),.03)
wire(badge,red,[(.145*m.cos(a*.2),.035-.022*m.cos(a*.2),1.373+.273*m.sin(a*.2)) for a in range(33)],.044)
for i,(ob,x,y,z,tilt) in enumerate([(guide,-1.64,-.71,3.14,-.223),(deck,.127,-.36,3.59,.098),(badge,1.747,-.81,3.105,.243)]):
    for f,k in [(1,0),(13+3*i,0),(36+i*3,1),(45,1)]:
        start_z=1.989 if ob==deck else 1.359
        ob.location=(x,.175+(y-.175)*k,start_z+(z-start_z)*k)
        ob.rotation_euler=(.059+k*.119,tilt*k,-.057*k)
        ob.keyframe_insert('location',frame=f)
        ob.keyframe_insert('rotation_euler',frame=f)
for f,v in [(1,0),(6,0),(31,.53),(39,.495),(45,.495)]:
    door.rotation_euler.x=v
    door.keyframe_insert('rotation_euler',frame=f)
light('Softbox',(-4,-5,7),(0,0,2),654,(1,.95,.87),5.2,3.7)
light('Lateral strip',(5,-2,3.1),(0,0,1.7),316,(.91,.94,1),.976,4)
light('Edge',(-3.8,2.52,6),(0,0,1.7),1092,(1,.957,.896),1.65,3)
light('Low reflection',(-3.5,-4,-.91),(0,0,1.4),137,(.87,.903,.987),2.8,.44)
light('Aperture',(0,1,7.4),(0,0,2),340,(1,.949,.827),3,1)
camera=put(b.data.objects.new('Product',b.data.cameras.new('Product')),None,(0,0,0),'Product')
camera.data.type='ORTHO'
camera.data.ortho_scale=8.391
sc.camera=camera
for f,t in [(1,0),(8,0),(37,1),(45,1)]:
    aim=Vector((-.118,-.52*t,1.824+t*.47))
    camera.location=aim+Vector((6.83-t*1.02,-14,5.636-t*.832))
    camera.rotation_euler=(aim-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.keyframe_insert('location',frame=f)
    camera.keyframe_insert('rotation_euler',frame=f)
if os.getenv('LIFT'):
    sc.frame_set(45)
    sc.frame_end=56
    obj,dx,dz,angle={
        'playbooks':(guide,-.23,.69,-.12),
        'demos':(deck,.04,.64,-.104),
        'people':(badge,.22,.68,.11)
    }[os.environ['LIFT']]
    obj.location+=Vector((dx,-.106,dz))
    obj.rotation_euler.y+=angle
    obj.rotation_euler.z+=.15
    obj.keyframe_insert('location',frame=56)
    obj.keyframe_insert('rotation_euler',frame=56)
# Render each insert independently. The front of the case still masks the bottom
# of each object, and the other inserts still contribute light and reflections.
if os.getenv('LAYER'):
    layer = os.environ['LAYER']
    inserts = {guide: 'playbooks', deck: 'demos', badge: 'people'}
    for part in sc.objects:
        if part.type not in {'MESH', 'CURVE', 'FONT'}:
            continue
        root = part
        while root.parent:
            root = root.parent
        if root in inserts:
            part.visible_camera = inserts[root] == layer
        elif layer != 'case':
            part.is_holdout = True

render()
