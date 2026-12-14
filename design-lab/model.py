"""Build the articulated case and render with Blender 4.5 Cycles.
Run with bpy 4.5 installed. Set OUT, WIDTH, SAMPLES, FIRST and LAST for a sequence.
"""
import bpy as b, math as m, random, os
from mathutils import Vector
from pathlib import Path

out=Path(os.environ.get("OUT","/tmp/toolbox-model"))
out.mkdir(exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.render.engine='CYCLES'
pref=b.context.preferences.addons['cycles'].preferences
if 'METAL' in [x[0] for x in pref.get_device_types(b.context)]:
    pref.compute_device_type='METAL'
    for d in pref.get_devices_for_type('METAL'): d.use=d.type=='METAL'
    sc.cycles.device='GPU'
sc.render.resolution_x=int(os.getenv("WIDTH","900"))
sc.render.resolution_y=round(sc.render.resolution_x*23/30)
sc.render.resolution_percentage=100
sc.cycles.samples=int(os.getenv('SAMPLES','12'))
sc.cycles.use_denoising=True
sc.cycles.max_bounces=5
sc.cycles.caustics_reflective=False
sc.cycles.caustics_refractive=False
sc.cycles.sample_clamp_indirect=4
sc.render.film_transparent=True
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGBA'
sc.world=b.data.worlds.new('Midnight')
sc.world.color=(.075,.065,.096)
sc.render.fps=30
sc.frame_start=1
sc.frame_end=45
pi=m.pi
random.seed(248)
def mat(name,col,metal=0,rough=.4,grain=0,glow=0):
    a=b.data.materials.new(name)
    a.use_nodes=True
    tree=a.node_tree
    shader=tree.nodes.get('Principled BSDF')
    def val(n,v):shader.inputs[n].default_value=v
    val('Base Color',(*col,1))
    val('Metallic',metal)
    val('Roughness',rough)
    if glow:
        val('Emission Color',(*col,1))
        val('Emission Strength',glow)
    if grain:
        n=tree.nodes.new('ShaderNodeTexNoise')
        tc=tree.nodes.new('ShaderNodeTexCoord')
        tree.links.new(tc.outputs['Object'],n.inputs['Vector'])
        n.inputs['Scale'].default_value=grain
        n.inputs['Detail'].default_value=2
        bump=tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.36
        bump.inputs['Distance'].default_value=.006
        tree.links.new(n.outputs['Fac'],bump.inputs['Height'])
        tree.links.new(bump.outputs['Normal'],shader.inputs['Normal'])
    return a

shell=mat('Powder-coated aluminium',(.047,.033,.088),.52,.31,118)
rubber=mat('Moulded rubber',(.009,.007,.013),.08,.46,84)
grip=mat('Grip',(.022,.019,.029),.24,.36,62)
rail=mat('Graphite edge',(.078,.068,.106),.78,.26,168)
titanium=mat('Titanium',(.31,.304,.37),.93,.23,226)
steel=mat('Polished steel',(.59,.62,.72),1,.142)
orange=mat('Safety orange',(.99,.113,.005),.33,.24,186)
copper=mat('Anodized orange',(.83,.142,.016),.7,.25)
white=mat('Ink',(.93,.908,.87),.18,.34)
paper=mat('Vellum',(.81,.732,.63),.08,.45,154)
plum=mat('Violet ceramic',(.284,.077,.667),.28,.22)
foam=mat('Foam',(.019,.014,.024),.0,.73,76)
lit=mat('Light well',(1,.44,.074),0,.47,32)
led=mat('Indicator',(1,.212,.018),.18,.27,3)
lilac=mat('Key legends',(.836,.681,1),.1,.26,.0,.5)
def put(o,group,pos,name):
    o.name=name
    if o.name not in sc.collection.objects:sc.collection.objects.link(o)
    o.parent=group
    o.location=pos
    return o
def group(name,pos=(0,0,0),p=None):
    return put(b.data.objects.new(name,None),p,pos,name)
def finish(o,mt,p,xyz,name,rad):
    put(o,p,xyz,name)
    o.data.materials.append(mt)
    if rad:
        mod=o.modifiers.new('Edge fillet','BEVEL')
        mod.width=rad
        mod.segments=5 if rad>.027 else 3
        mod.harden_normals=True
        o.modifiers.new('Machined normals','WEIGHTED_NORMAL')
    return o
def box(p,mt,xyz,dims,rad=.016,name='Panel'):
    x,y,z=[v/2 for v in dims]
    verts=[(a*x,h*y,c*z) for c in [-1,1] for h in [-1,1] for a in [-1,1]]
    faces=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(3,2,6,7),(1,3,7,5),(2,0,4,6)]
    data=b.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    return finish(b.data.objects.new(name,data),mt,p,xyz,name,rad)
def rod(p,mt,pos,r,h,axis='Y',n=32,fillet=.006):
    vs=[(r*m.cos(i*2*pi/n),r*m.sin(i*2*pi/n),z*h/2) for z in [-1,1] for i in range(n)]
    fs=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))]
    data=b.data.meshes.new('Pin')
    data.from_pydata(vs,[],fs)
    o=finish(b.data.objects.new('Pin',data),mt,p,pos,'Pin',fillet)
    if axis=='X':o.rotation_euler.y=pi/2
    if axis=='Y':o.rotation_euler.x=pi/2
    return o
def screw(p,x,y,z,r=.044):
    rod(p,steel,(x,y,z),r,.027)
    rod(p,rubber,(x,y-.015,z),r*.54,.006,n=6,fillet=0).rotation_euler.y=.31
def wire(p,mt,pts,r=.025):
    cv=b.data.curves.new('Wire','CURVE')
    cv.dimensions='3D'
    cv.bevel_depth=r
    cv.bevel_resolution=4
    cv.use_fill_caps=True
    a=cv.splines.new('POLY')
    a.points.add(len(pts)-1)
    for v,pt in zip(a.points,pts):v.co=(*pt,1)
    o=put(b.data.objects.new('Wire',cv),p,(0,0,0),'Wire')
    cv.materials.append(mt)
    return o
def polygon(p,mt,coords,y):
    data=b.data.meshes.new('Stamp')
    data.from_pydata([(x,y,z) for x,z in coords],[],[tuple(range(len(coords)))])
    return finish(b.data.objects.new('Stamp',data),mt,p,(0,0,0),'Stamp',0)
def logo(p,xyz,size):
    a=group('Maker mark',xyz,p)
    for pts in [[(1,9),(10,4),(24,12),(15,17)],[(31,9),(22,4),(17.5,6.5),(26.5,11.5)],[(2,12.5),(14.5,19.7),(14.5,30),(2,23)],[(17.5,19.7),(30,12.5),(30,23),(17.5,30)]]:
        polygon(a,orange,[((x-16)*size/32,(17-z)*size/32) for x,z in pts],0)
def light(name,xyz,tar,power,col,w,h):
    data=b.data.lights.new(name,'AREA')
    data.shape='RECTANGLE'
    data.size=w
    data.size_y=h
    data.energy=power
    data.color=col
    ob=put(b.data.objects.new(name,data),None,xyz,name)
    ob.rotation_euler=(Vector(tar)-ob.location).to_track_quat('-Z','Y').to_euler()
    return ob

def lettering(p,txt,x,y,z,h,mt=rubber,bold=True):
    cv=b.data.curves.new('Letterpress','FONT')
    cv.body=txt
    cv.align_x='CENTER'
    cv.align_y='CENTER'
    fp='/System/Library/Fonts/Supplemental/'+('Arial Black' if bold else 'Courier New Bold')+'.ttf'
    if Path(fp).exists():cv.font=b.data.fonts.load(fp,check_existing=True)
    cv.size=h
    cv.extrude=.001
    cv.resolution_u=7
    o=put(b.data.objects.new('Graphic',cv),p,(x,y,z),'Graphic')
    o.rotation_euler.x=pi/2
    cv.materials.append(mt)
    # Convert artwork to curves so the .blend does not require system fonts.
    b.context.view_layer.update()
    data=b.data.meshes.new_from_object(o.evaluated_get(b.context.evaluated_depsgraph_get()))
    b.data.objects.remove(o,do_unlink=True)
    put(b.data.objects.new('Print',data),p,(x,y,z),'Print').rotation_euler.x=pi/2

def render():
    sc.frame_set(45)
    b.ops.wm.save_as_mainfile(filepath=str(out/'Case.blend'),compress=True)
    sc.render.use_persistent_data=True
    for frame in range(int(os.getenv('FIRST','45')),int(os.getenv('LAST','45'))+1):
        sc.frame_set(frame)
        sc.render.filepath=str(out/f'{frame:02}.png')
        b.ops.render.render(write_still=True)
