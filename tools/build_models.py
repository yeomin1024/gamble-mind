"""Blender 4.3+: blender -b --python tools/build_models.py
Creates replaceable BLOCKOUT meshes, not finished sculpted/PBR assets.
Godot coordinates are authoritative; Blender = (X, -Z, Y), meters.
"""
import bpy, json, math
from pathlib import Path
from mathutils import Vector
R=Path(__file__).resolve().parents[1]
D=json.loads((R/'data/layout.json').read_text())
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for c in list(bpy.data.collections):
    if c.name!='Collection': bpy.data.collections.remove(c)
table=bpy.data.collections.new('Table'); bpy.context.scene.collection.children.link(table)
room=bpy.data.collections.new('Room'); bpy.context.scene.collection.children.link(room)
active=table
def xyz(p): return (p[0],-p[2],p[1])
def attach(o,name,mat=None):
    o.name=name
    for c in list(o.users_collection): c.objects.unlink(o)
    active.objects.link(o)
    if mat: o.data.materials.append(mat)
    return o
def rgba(h):
    channels=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in channels)+(1,)
def material(name,color,rough=.85,metal=0,emit=0):
    m=bpy.data.materials.new(name); m.diffuse_color=rgba(color); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=rgba(color)
    p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if emit: p.inputs['Emission Color'].default_value=rgba(color); p.inputs['Emission Strength'].default_value=emit
    return m
M={k:material(k,v['base_color'],v['roughness'],v['metallic'],v.get('emission_energy',0)) for k,v in json.loads((R/'data/materials.json').read_text()).items()}
M['white']=material('chalk_white','#d3d0bd',.98)
M['black']=material('dark_screen','#030704',.6)
M['amber']=material('liquid_amber','#5b2a0b',.25)
M['leather']=material('leather','#241c17',.92)
def bind_surface_image(mat,name,emissive=False):
    image_node=mat.node_tree.nodes.new('ShaderNodeTexImage')
    image_node.image=bpy.data.images.load(str(R/'assets/textures'/f'{name}.jpg'),check_existing=True)
    image_node.image.pack()
    shader=mat.node_tree.nodes.get('Principled BSDF')
    mat.node_tree.links.new(image_node.outputs['Color'],shader.inputs['Base Color'])
    if emissive:
        mat.node_tree.links.new(image_node.outputs['Color'],shader.inputs['Emission Color'])
    return mat

def surface_texture(name):
    return bind_surface_image(material(name,'#ffffff',.92),name)

for material_key,image_key in {
    'wood':'wood_planks_dark', 'iron':'iron_rust', 'felt':'felt_green',
    'concrete':'wall_peeling', 'paper':'prop_aged_paper', 'leather':'leather_worn',
    'white':'table_chalk_marking', 'black':'prop_dark_lens', 'amber':'prop_amber_liquid',
    'red':'prop_red_indicator', 'glass':'prop_glass_surface',
}.items():
    bind_surface_image(M[material_key],image_key,emissive=material_key=='red')

M['polymer']=surface_texture('prop_molded_polymer')
M['rubber']=surface_texture('prop_grip_rubber')
M['steel_skin']=surface_texture('prop_blackened_steel')
M['paper_skin']=surface_texture('prop_aged_paper')
M['item_wood']=surface_texture('wood_planks_dark')
M['item_leather']=surface_texture('leather_worn')
M['item_iron']=surface_texture('iron_rust')
M['item_glass']=bind_surface_image(material('item_translucent_glass','#bcb6a4',.19),'prop_glass_surface')
glass_bsdf=M['item_glass'].node_tree.nodes.get('Principled BSDF')
glass_bsdf.inputs['Alpha'].default_value=.30
M['item_glass'].surface_render_method='DITHERED'

def box(name,p,s,mat,bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(p)); o=attach(bpy.context.object,name,mat)
    o.dimensions=(s[0],s[2],s[1]); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        mod=o.modifiers.new('small_edge_bevel','BEVEL'); mod.width=min(bevel,min(s)*.24); mod.segments=2
        bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier=mod.name)
        o.modifiers.new('weighted_normals','WEIGHTED_NORMAL')
    return o
def cylinder(name,p,r,h,mat,vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=h,location=xyz(p))
    return attach(bpy.context.object,name,mat)
def ring(name,p,r,t,mat,vertical=False):
    bpy.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=8,major_radius=r,minor_radius=t,location=xyz(p))
    o=attach(bpy.context.object,name,mat)
    if vertical:o.rotation_euler.x=math.pi/2
    return o
def line_rect(name,p,w,d):
    # 2 mm raised strips are a stable blockout surrogate for final decal, NOT a rim.
    x,y,z=p; t=.006
    for i,(px,pz,sx,sz) in enumerate([(x-w/2,z,t,d),(x+w/2,z,t,d),(x,z-d/2,w,t),(x,z+d/2,w,t)]): box(name+'_paint_'+str(i),(px,y,pz),(sx,.002,sz),M['white'])
T={}
def texmat(name):
    if name in T:return T[name]
    m=material('ui_'+name,'#ffffff',.9)
    n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(str(R/'assets/ui'/f'{name}.png')); n.image.pack()
    p=m.node_tree.nodes.get('Principled BSDF'); m.node_tree.links.new(n.outputs['Color'],p.inputs['Base Color'])
    if name=='stake_control' or name.startswith('monitor') or name in ['clear','unchecked','found']:
        m.node_tree.links.new(n.outputs['Color'],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.4
    m.node_tree.links.new(n.outputs['Alpha'],p.inputs['Alpha']); m.surface_render_method='DITHERED'; m.use_backface_culling=True
    T[name]=m; return m
def quad(name,p,w,h,mat,rx=0,ry=0):
    verts=[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)]
    mesh=bpy.data.meshes.new(name); mesh.from_pydata([xyz(v) for v in verts],[],[(0,1,2,3)]); mesh.update()
    uv=mesh.uv_layers.new()
    for i,coord in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=coord
    o=bpy.data.objects.new(name,mesh); active.objects.link(o); o.location=xyz(p); o.rotation_euler=(math.radians(rx),0,math.radians(ry)); o.data.materials.append(mat); return o

box('table_slab',(0,.744,0),(4.2,.20,2.7),M['wood'],.02)
box('felt',(0,.844,0),(3.38,.012,2.43),M['felt'])
for x in [-1.99,1.99]:
    for z in [-1.15,1.15]:box('side_rail',(x,.88,z),(.22,.13,.40),M['wood'],.015)
    box('side_rail_inlay',(x,.818,0),(.22,.063,1.90),M['wood'],.003)
for z in [-1.29,1.29]:box('end_rail',(0,.88,z),(4.2,.13,.12),M['wood'],.015)
for x in [-1.81,1.81]:
 for z in [-1.06,1.06]:
    box('leg',(x,.33,z),(.20,.66,.20),M['wood'],.025)
    box('corner_plate',(x,.958,z),(.30,.025,.30),M['iron'],.008)
box('front_apron',(0,.58,1.25),(4.05,.25,.13),M['wood'],.01)
for segment in D['table']['divider_segments']:
    box('divider',segment['position'],segment['size'],M['iron'])
stake=D['stake_control']
width,thickness,depth=stake['size']
face_y=stake['face_y']
box('stake_control_housing',(0,face_y-thickness/2,0),stake['size'],surface_texture('table_stake_bezel'),.004)
quad('stake_control_face',stake['display_center'],*stake['display_size'],
     texmat('stake_control'),rx=-90)
dx,dy,dz=stake['dial_center']
radius=stake['dial_radius']
cylinder('stake_dial_bezel',(dx,face_y+.004,dz),radius+.015,.008,surface_texture('table_stake_bezel'),48)
cylinder('stake_dial_knob',(dx,face_y+.019,dz),radius,.026,M['rubber'],48)
for j in range(20):
    a=j*math.tau/20
    cylinder('stake_dial_grip',(dx+math.cos(a)*.081,face_y+.018,dz+math.sin(a)*.081),.005,.020,M['iron'])
box('stake_dial_pointer',(dx,dy+.001,dz+.045),(.010,.002,.047),M['paper'],.001)
for j in range(5):
    a=math.radians(-120+j*60)
    cylinder('stake_dial_tick',(dx+math.sin(a)*.102,face_y+.006,dz+math.cos(a)*.102),.004,.003,M['paper'])

for x in [-1.05,1.05]:
    for j in range(5):ring('shackle_chain',(x,.57-j*.055,1.39),.035,.008,M['iron'],j%2==0)
    ring('front_shackle',(x,.23,1.39),.10,.018,M['iron'],True)
# Four low-relief front suit silhouette markers; replace with authored carving mesh in art pass.
for i,symbol in enumerate(['♠','♦','♣','♥']):
    curve=bpy.data.curves.new('suit','FONT');curve.body=symbol;curve.size=.15;curve.extrude=.003;curve.align_x='CENTER'
    o=bpy.data.objects.new('carved_suit_'+str(i),curve);active.objects.link(o);o.location=xyz((-.32+i*.21,.55,1.325));o.rotation_euler=(math.pi/2,0,0);curve.materials.append(M['iron'])
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False)
def vessel_shell(name,x,y,z,profile):
    sides=32
    verts=[xyz((x+r*math.cos(i*math.tau/sides),y+height,z+r*math.sin(i*math.tau/sides)))
           for r,height in profile for i in range(sides)]
    faces=[(row*sides+i,(row+1)*sides+i,(row+1)*sides+(i+1)%sides,row*sides+(i+1)%sides)
           for row in range(len(profile)-1) for i in range(sides)]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    active.objects.link(obj)
    mesh.materials.append(M['item_glass'])
    uv=mesh.uv_layers.new(name='VesselUV')
    distance=[0.]
    for a,b in zip(profile,profile[1:]):
        distance.append(distance[-1]+math.dist(a,b))
    for poly in mesh.polygons:
        row,i=divmod(poly.index,sides)
        for loop,coord in zip(poly.loop_indices,[
            (i/sides,distance[row]/distance[-1]),
            (i/sides,distance[row+1]/distance[-1]),
            ((i+1)/sides,distance[row+1]/distance[-1]),
            ((i+1)/sides,distance[row]/distance[-1]),
        ]):
            uv.data[loop].uv=coord


def tabletop_item(kind, name, x, z):
    w,h,d=item_dims[kind]
    y=.853
    if kind=='device_detector':
        box(name+'_paddle',(x,y+.017,z-.074),(.086,.034,.214),M['polymer'],.010)
        quad(name+'_paddle_face',(x,y+.0345,z-.074),.072,.190,texmat('detector_paddle'),rx=-90)
        box(name+'_control_body',(x,y+.021,z+.049),(.078,.042,.064),M['polymer'],.008)
        quad(name+'_control_face',(x,y+.0425,z+.049),.067,.052,texmat('detector_panel'),rx=-90)
        box(name+'_grip',(x,y+.016,z+.128),(.046,.032,.107),M['rubber'],.008)
        for j in range(5):
            box(name+'_grip_rib',(x,y+.031,z+.093+j*.017),(.043,.004,.006),M['polymer'],.002)
        box(name+'_butt_cap',(x,y+.016,z+.178),(.052,.032,.010),M['polymer'],.004)
    elif kind=='bottle':
        vessel_shell(name+'_glass_shell',x,y,z,[(.001,.004),(.041,.004),(.042,.153),
            (.018,.189),(.018,.231),(.014,.231),(.014,.191),(.038,.151),(.037,.010),(.001,.010)])
        cylinder(name+'_liquid',(x,y+.073,z),.036,.124,M['amber'])
        cylinder(name+'_cap',(x,y+.236,z),.020,.016,M['item_iron'])
    elif kind=='magnifier':
        ring(name+'_rim',(x,y+.014,z-.051),.05,.006,M['item_iron'])
        cylinder(name+'_lens',(x,y+.014,z-.051),.045,.005,M['item_glass'])
        box(name+'_handle',(x,y+.013,z+.054),(.026,.025,.116),M['item_wood'],.006)
    elif kind in ('notebook','cigarette_pack'):
        box(name+'_paper',(x,y+h/2,z),(w,h-.004,d),M['paper_skin'],.003)
        box(name+'_cover',(x,y+h-.002,z),(w,.004,d),M['item_leather'] if kind=='notebook' else M['paper_skin'])
        box(name+'_band',(x,y+h,z+(.025 if kind=='notebook' else -.021)),(w,.002,.012),M['iron'])
    else:
        base_h=h-.018
        box(name+'_case',(x,y+base_h/2,z),(w,base_h,d),M['steel_skin'],.006)
        if kind=='alarm_switch':
            cylinder(name+'_button',(x,y+h-.009,z),.027,.018,M['red'])
            ring(name+'_bezel',(x,y+base_h,z),.033,.005,M['black'])
        else:
            box(name+'_display',(x,y+base_h+.002,z-.028),(w*.74,.004,d*.29),M['black'],.003)
            if kind=='polygraph':
                box(name+'_trace',(x,y+base_h+.003,z+.034),(w*.68,.006,.065),M['paper_skin'])
                quad(name+'_trace_ink',(x,y+base_h+.0065,z+.034),w*.68,.065,texmat('polygraph_trace'),rx=-90)
                for dx in [-.07,0,.07]:
                    cylinder(name+'_knob',(x+dx,y+base_h+.010,z+.083),.011,.016,M['black'])
            else:
                for j in range(4):
                    box(name+'_indicator',(x+(j-1.5)*.013,y+base_h+.005,z-.028),(.007,.004,.008),M['red'])
                box(name+'_switch',(x,y+base_h+.008,z+.025),(.025,.016,.014),M['black'])

item_dims=json.loads((R/'data/table_items.json').read_text())
for s in D['slots']:
    name=s['id']; x,y,z=s['position']; line_rect(name,(x,.853,z),.36,.44)
    if s['prop']=='glass':
        vessel_shell(name+'_glass_shell',x,.853,z,[(.001,.004),(.054,.004),
            (.067,.142),(.062,.142),(.049,.012),(.001,.012)])
        cylinder(name+'_liquid',(x,.891,z),.051,.059,M['amber'])
    elif s['prop']=='lighter':
        box(name+'_lighter',(x,.918,z),(.085,.13,.033),M['item_iron'],.009)
        box(name+'_lid',(x,.99,z),(.085,.016,.035),M['item_iron'],.003)
        cylinder(name+'_wheel',(x-.025,1.003,z),.012,.012,M['item_iron'])
    elif s['prop']:
        tabletop_item(s['prop'],name+'_'+s['prop'],x,z)
    else:
        continue
    tag=box(name+'_tag',(x+.105,.857,z+.10),(.045,.002,.08),M['paper']);tag.rotation_euler.z=.2
    bx,by,bz=s['badge_position'];box(name+'_badge_plate',(bx,by,bz),(.14,.075,.018),M['black'],.008)
    quad(name+'_badge',(bx,by,bz+.011),.065,.065,texmat(s['reference_badge']))
for r in D['result_slots']:line_rect(r['id'],r['position'],r['size'][0],r['size'][2])
for owner,z in [('opponent',-1.02),('player',1.02)]:box(owner+'_card_rack',(0,.88,z),(.79,.06,.12),M['wood'],.008)
card_edge=surface_texture('card_edge_stock')
for c in D['cards']:
    x,y,z=c['position']; rot=c['rotation_y_degrees']; sign=1 if c['owner']=='player' else -1
    box(c['id']+'_stock',c['position'],(.22,.34,.006),card_edge,.003)
    quad(c['id']+'_front',(x,y,z+sign*.0035),.22,.34,texmat('card_'+c['choice']),ry=rot)
    quad(c['id']+'_back',(x,y,z-sign*.0035),.22,.34,texmat('card_back'),ry=(rot+180)%360)
monitor_shell=surface_texture('monitor_housing_steel')
for m in D['monitors']:
    box(m['id']+'_housing',m['position'],m['size'],monitor_shell,.008)
    x,_,z=m['position']
    quad(m['id']+'_screen',(x,.8505,z),.33,1.72,texmat('monitor_'+m['id']),rx=-90)

# Enclosed room blockout. Side props are named replacement anchors, with readable silhouette pieces.
active=room
box('floor',(0,-.10,0),(7.8,.20,7.2),surface_texture('floor_concrete'))
box('ceiling',(0,3.4,0),(7.8,.20,7.2),surface_texture('ceiling_concrete'))
for x in [-3.8,3.8]:box('side_wall',(x,1.65,0),(.20,3.3,7.2),M['concrete'])
box('opponent_wall',(0,1.65,-3.5),(7.8,3.3,.20),surface_texture('room_blackout_surface'))
for x,w in [(-2.2875,3.225),(2.2875,3.225)]:
    box('player_wall',(x,1.65,3.5),(w,3.3,.20),M['concrete'])
box('door_header',(0,2.9,3.5),(1.35,.8,.20),M['concrete'])
props=json.loads((R/'data/room_props.json').read_text())
wall_fixtures={
    'intake_lockers','evidence_drawers','shock_prop_cabinet','tool_rack',
    'breaker_column','intake_boxes','junction_stack',
}
for p in props:
    if p['id'] in wall_fixtures or p['id'].endswith('_chair'):
        continue
    if p['id'] not in ['storage_cage','restraint_chair','pendant','chain_hoist','wall_cables']:
        box(p['id'],p['position'],p['size'],M['iron'],.015)
# Enclosed storage cage with continuous framing and barred returns.
for x in [-3.55,-2.95]:
    for z in [-2.425,-.875]:
        box('cage_post',(x,1.25,z),(.05,2.5,.05),M['iron'])
    for i in range(1,10):
        cylinder('cage_long_bar',(x,1.25,-2.425+i*.155),.014,2.5,M['iron'])
    for y in [.04,1.25,2.47]:
        box('cage_long_rail',(x,y,-1.65),(.045,.06,1.55),M['iron'])
for z in [-2.425,-.875]:
    for i in range(1,5):
        cylinder('cage_end_bar',(-3.55+i*.12,1.25,z),.014,2.5,M['iron'])
    for y in [.04,1.25,2.47]:
        box('cage_end_rail',(-3.25,y,z),(.60,.06,.045),M['iron'])
box('cage_latch',(-2.91,1.20,-.99),(.045,.10,.11),M['iron'],.008)
for y in [.35,1.05,1.85,2.5]:box('cage_shelf',(-3.25,y,-1.65),(.55,.035,1.5),M['iron'])
for y in [.4,1.1,1.9]:
 for z in [-2.15,-1.75,-1.35]:cylinder('coin_tin',(-3.15,y+.13,z),.12,.25,M['iron'])
wall_finish=surface_texture('wall_peeling')
for side in [-1,1]:
    for z in [-2.27,0,2.27]:
        quad('wall_finish',(side*3.696,1.65,z),2.27,3.30,wall_finish,ry=-90*side)
        box('wall_rib',(side*3.65,1.65,z-1.10),(.10,3.3,.075),M['iron'])
    for y in [.18,2.77]:
        box('wall_runner',(side*3.64,y,0),(.12,.09,6.8),M['iron'])

wall_fixture_surfaces={
    'intake_lockers':surface_texture('room_intake_enamel'),
    'evidence_drawers':surface_texture('room_evidence_steel'),
    'intake_boxes':M['paper_skin'],
    'tool_rack':surface_texture('room_tool_rack_finish'),
    'breaker_column':M['steel_skin'],
    'junction_stack':M['steel_skin'],
    'shock_prop_cabinet':M['steel_skin'],
}
for p in props:
    name=p['id']
    if name not in wall_fixtures:
        continue
    x,y,z=p['position']
    w,h,d=p['size']
    inward=1 if x<0 else -1
    face=x+inward*w/2
    box(name+'_body',(x,y,z),(w,h,d),wall_fixture_surfaces[name],.018)
    if name=='shock_prop_cabinet':
        continue
    count=2 if name=='intake_lockers' else 4 if name=='evidence_drawers' else 3
    for j in range(count):
        across=(j-(count-1)/2)*d/count if name=='intake_lockers' else 0
        level=y if name=='intake_lockers' else (j+.5)*h/count
        dw=d/count-.026 if name=='intake_lockers' else d-.075
        dh=h-.10 if name=='intake_lockers' else h/count-.036
        box(name+'_panel',(face,level,z+across),(.028,dh,dw),wall_fixture_surfaces[name],.009)
        box(name+'_handle',(face+inward*.026,level+.04,z+across+dw*.27),(.039,.08,.037),M['iron'],.006)
        if name in ('shock_prop_cabinet','breaker_column','junction_stack'):
            box(name+'_pilot',(face+inward*.019,level+.06,z-.14),(.009,.026,.025),M['red'])
        if name=='tool_rack':
            for offset in [-.33,0,.33]:
                ring('rack_hanging_loop',(face+inward*.04,level,z+offset),.057,.010,M['iron'],True).rotation_euler.z=math.pi/2

# Closed theatrical cabinet face. The leads are visual scene props.
quad('shock_prop_face',(3.021,.98,-1.89),1.12,1.30,surface_texture('room_shock_cabinet_face'),ry=-90)
for z in [-2.23,-2.01,-1.79,-1.57]:
    box('bundled_lead_cover',(3.015,.38,z),(.09,.12,.09),M['iron'],.008)

def decorative_cable(name,points,radius,finish):
    cable=bpy.data.curves.new(name,'CURVE')
    cable.dimensions='3D'
    cable.bevel_depth=radius
    cable.bevel_resolution=2
    spline=cable.splines.new('BEZIER')
    spline.bezier_points.add(len(points)-1)
    for point,position in zip(spline.bezier_points,points):
        point.co=xyz(position)
        point.handle_left_type=point.handle_right_type='AUTO'
    obj=bpy.data.objects.new(name,cable)
    active.objects.link(obj)
    cable.materials.append(finish)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    obj.select_set(False)

cable_rubber=surface_texture('room_cable_jacket')
for direction,owner in [(-1,'opponent'),(1,'player')]:
    for i in range(3):
        offset=(i-1)*.10
        decorative_cable(owner+'_decorative_lead',[
            (3.00,.39,-1.93+offset),(2.84,.17,-1.83+offset),
            (2.72+offset,.075,-1.28),(2.63+offset,.085,.37 if direction>0 else -1.95),
            (2.53+offset,.07,direction*2.33),(1.62,.08,direction*2.65+offset),
            (.78,.08,direction*2.42+offset),(.43,.21,direction*2.32+offset),
            (.30,.46,direction*2.26+offset),
        ],.018+i*.004,cable_rubber)
for i in range(4):
    shift=(i-1.5)*.13
    decorative_cable('sagging_overhead_bundle',[
        (3.45,3.08,-2.48+shift),(2.22,2.68+shift,-2.55),
        (.43,2.48-shift,-2.78+shift),(-1.51,2.59+shift,-2.89),
        (-3.52,3.07,-2.50+shift),
    ],.018+i*.004,cable_rubber)
for i in range(3):
    decorative_cable('right_wall_droop',[
        (3.51,2.97,.64+i*.18),(3.22,2.48,.23+i*.13),
        (3.07,1.83,-.38+i*.16),(3.03,1.05,-1.22+i*.09),
        (3.02,.43,-1.54-i*.14),
    ],.019,cable_rubber)

# Brackets and mounts tie the suspended props into the existing walls.
for z in [-.43,-.07]:
    box('phone_shelf_bracket',(-3.52,.91,z),(.38,.24,.045),M['iron'])
    box('phone_wall_mount',(-3.64,1.04,z),(.14,.08,.08),M['iron'])
for z in [-.10,.38]:
    box('cash_shelf_bracket',(3.55,1.07,z),(.28,.24,.045),M['iron'])
box('cctv_wall_arm',(3.43,2.76,-2.0),(.56,.08,.09),M['iron'])
box('hoist_ceiling_pin',(2.95,3.03,-1.6),(.12,.56,.12),M['iron'])
box('pendant_stem',(0,3.08,0),(.045,.44,.045),M['iron'])
# Door inspection bars, cabinet dials and switches.
box('door_window',(0,1.98,3.20),(.55,.30,.03),M['black'])
for x in [-.19,0,.19]:cylinder('door_bar',(x,1.98,3.16),.012,.30,M['iron'])
for z in [-3.17,-2.73]:
    box('dial_bezel',(-3.24,1.83,z),(.030,.25,.28),M['black'],.008)
    quad('dial_face',(-3.22,1.83,z),.22,.19,M['paper'],ry=90)
for z in [-3.20,-2.95,-2.70]:
    box('relay_switch',(-3.23,1.30,z),(.05,.20,.08),M['black'])
    box('relay_led',(-3.20,1.55,z),(.01,.02,.02),M['red'])
for side in [-1,1]:
    for strip in range(3):
        cable=bpy.data.curves.new('wall_cable','CURVE')
        cable.dimensions='3D'
        cable.bevel_depth=.016
        spline=cable.splines.new('BEZIER')
        spline.bezier_points.add(2)
        for point,z,drop in zip(spline.bezier_points,[-2.75,-.90,.65],[0,.38,0]):
            point.co=xyz((side*(3.40-strip*.045),2.94-strip*.11-drop,z))
            point.handle_left_type=point.handle_right_type='AUTO'
        o=bpy.data.objects.new('wall_cable',cable)
        active.objects.link(o)
        cable.materials.append(M['black'])
        bpy.context.view_layer.objects.active=o
        o.select_set(True)
        bpy.ops.object.convert(target='MESH')
        o.select_set(False)
cylinder('cctv_lens',(3.1,2.8,-1.79),.065,.03,M['black']).rotation_euler.x=math.pi/2
box('cctv_indicator',(3.17,2.85,-1.78),(.022,.022,.012),M['red'])
box('phone_base',(-3.15,1.12,-.25),(.30,.08,.23),M['black'],.025)
box('phone_handset',(-3.15,1.2,-.25),(.36,.07,.07),M['black'],.025)
box('cash_box',(3.32,1.365,.15),(.35,.25,.35),M['iron'],.02)
seat_leather=surface_texture('room_chair_upholstery')
chair_wood=surface_texture('wood_planks_dark')
for name,direction in [('opponent',1),('player',-1)]:
    cz=next(p['position'][2] for p in props if p['id']==name+'_chair')
    box(name+'_chair_seat',(0,.51,cz),(.65,.12,.68),seat_leather,.025)
    box(name+'_chair_back',(0,1.09,cz-direction*.32),(.67,1.10,.14),seat_leather,.025)
    for x in [-.28,.28]:
        for dz in [-.27,.27]:
            box(name+'_chair_leg',(x,.245,cz+dz),(.07,.49,.07),M['iron'])
        box(name+'_chair_arm',(x*1.25,.77,cz),(.09,.11,.68),chair_wood)
    box(name+'_chair_strap',(0,1.12,cz-direction*.24),(.66,.07,.025),seat_leather)
    box(name+'_chair_buckle',(.16,1.12,cz-direction*.219),(.08,.075,.02),M['iron'])
for bundle in json.loads((R/'data/ceiling_cuffs.json').read_text()):
    x,y,z=bundle['position']
    box('ceiling_chain_mount',(x,3.285,z),(.13,.045,.13),M['iron'],.008)
    for j in range(bundle['links']):
        link=ring('ceiling_chain_link',(x+j*.004,y-.027-j*.071,z),.041,.009,M['steel_skin'],True)
        link.rotation_euler.z=(j%2)*math.pi/2
    end_x=x+(bundle['links']-1)*.004
    end_y=y-.027-(bundle['links']-1)*.071
    for index in range(bundle['cuffs']):
        offset=(index-(bundle['cuffs']-1)/2)*.142
        ring('ceiling_cuff_connector',(end_x+offset*.55,end_y-.066,z),.037,.008,M['iron'],True)
        cuff=ring('ceiling_empty_cuff',(end_x+offset,end_y-.156-abs(offset)*.26,z),.071,.012,M['steel_skin'],True)
        cuff.rotation_euler.z=.22+index*.40
        box('ceiling_cuff_lock',(end_x+offset,end_y-.102-abs(offset)*.26,z),(.064,.033,.038),M['iron'],.006)
for j in range(15):ring('hoist_chain',(2.95,2.7-j*.08,-1.6),.047,.008,M['iron'],j%2==0)
ring('restraint_ring',(2.95,1.4,-1.6),.12,.015,M['iron'],True)
cylinder('pendant_shade',(0,2.8,0),.25,.14,M['iron'])
cylinder('pendant_bulb',(0,2.7,0),.05,.12,surface_texture('room_frosted_bulb'))
for j in range(8):
 a=j*math.tau/8;cylinder('lamp_cage',(math.cos(a)*.18,2.69,math.sin(a)*.18),.008,.28,M['iron'])
ring('lamp_cage_ring',(0,2.56,0),.18,.01,M['iron'])
for x in [-3.3,3.3]:
    o=cylinder('ceiling_pipe',(x,3.02,-.4),.07,5.8,M['iron']);o.rotation_euler.x=math.pi/2
    for z in [-2.7,-1,.8,2.3]:box('pipe_bracket',(x,3.09,z),(.22,.10,.07),M['iron'])

# Keep the legacy cuff as a separately exportable prop, outside the room/table.
legacy_cuff=bpy.data.collections.new('Standalone legacy cuff')
bpy.context.scene.collection.children.link(legacy_cuff)
active=legacy_cuff
for level in [.02,.04,.06,.08]:
    ring('cuff_band',(0,level,0),.084,.012,M['iron'])
box('cuff_clasp',(0,.05,.088),(.075,.05,.03),M['black'],.005)
for x in [-.021,0,.021]:
    box('cuff_indicator',(x,.05,.103),(.012,.021,.004),M['red'],.001)

def project_unmapped_faces(obj):
    mesh=obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name='SurfaceUV')
    def collapsed_triangles():
        mesh.calc_loop_triangles()
        uv=mesh.uv_layers.active.data
        for triangle in mesh.loop_triangles:
            a,b,c=[uv[i].uv for i in triangle.loops]
            if abs((b-a).cross(c-a))<=1e-10:
                yield triangle

    if not any(collapsed_triangles()):
        return
    # Fix the triangulation before touching corner UVs so the exporter uses
    # the same diagonals that we checked.
    bpy.context.view_layer.objects.active=obj
    modifier=obj.modifiers.new('surface_triangles','TRIANGULATE')
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    mesh=obj.data
    uv=mesh.uv_layers.active.data
    for triangle in list(collapsed_triangles()):
        points=[mesh.vertices[mesh.loops[i].vertex_index].co for i in triangle.loops]
        origin=points[0]
        normal=(points[1]-origin).cross(points[2]-origin)
        if normal.length_squared<=1e-28:
            continue
        normal_axis=max(range(3),key=lambda i:abs(normal[i]))
        axes=[i for i in range(3) if i!=normal_axis]
        for i,co in zip(triangle.loops,points):
            uv[i].uv=tuple((co[axis]-origin[axis])*8 for axis in axes)

for collection in [table,room,legacy_cuff]:
    for obj in collection.objects:
        if obj.type=='MESH':
            project_unmapped_faces(obj)
legacy_cuff.hide_render=True
legacy_cuff.hide_viewport=True

# Editable master retains the collections and named pieces. GLBs contain only meshes/materials.
bpy.ops.object.select_all(action='DESELECT')
out=R/'assets/models';out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'layout_blockout.blend'))
legacy_cuff.hide_viewport=False
for collection,filename in [(table,'table_blockout.glb'),(room,'room_blockout.glb'),(legacy_cuff,'cuff_blockout.glb')]:
    bpy.ops.object.select_all(action='DESELECT')
    for o in collection.objects:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(out/filename),export_format='GLB',use_selection=True,export_apply=True,export_yup=True)
# Individual replacement starting points at origin, one instance of each gameplay prop.
for kind in item_dims:
    s=next(s for s in D['slots'] if s['prop']==kind);prefix=s['id']+'_'+kind
    pieces=[o for o in table.objects if o.name.startswith(prefix) or (kind=='lighter' and o.name.startswith((s['id']+'_lid',s['id']+'_wheel'))) or (kind=='glass' and o.name.startswith(s['id']+'_liquid')) or (kind=='cuff' and o.name.startswith((s['id']+'_led',s['id']+'_clasp')))]
    bpy.ops.object.select_all(action='DESELECT');base=Vector(xyz((s['position'][0],.853,s['position'][2])))
    for o in pieces:o.location-=base;o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(out/(kind+'_blockout.glb')),export_format='GLB',use_selection=True,export_apply=True)
    for o in pieces:o.location+=base
print('BLOCKOUT export complete; no final sculpt, PBR bake or gameplay claimed.')
