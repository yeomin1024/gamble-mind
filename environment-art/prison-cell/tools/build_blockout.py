"""Blender 4.x background script. Run with --render to refresh the camera preview."""
import json
from math import cos, exp, pi, radians, sin
from os.path import relpath
from pathlib import Path
import random
import sys

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
LAYOUT = json.loads((ROOT / "layout.json").read_text())
MANIFEST = json.loads((ROOT / "materials.json").read_text())
MATERIALS = MANIFEST["materials"]
RNG = random.Random(404)
bpy.ops.wm.read_factory_settings(use_empty=True)
SCENE = bpy.context.scene


def collection(name):
    group = bpy.data.collections.new(name)
    SCENE.collection.children.link(group)
    layer = bpy.context.view_layer.layer_collection
    bpy.context.view_layer.active_layer_collection = layer.children[name]


def image_texture(nodes, links, mapping, path, linear=False):
    node = nodes.new("ShaderNodeTexImage")
    node.label = path.name
    node.image = bpy.data.images.load(str(path), check_existing=True)
    if linear:
        node.image.colorspace_settings.name = "Non-Color"
    links.new(mapping, node.inputs["Vector"])
    return node


def textured(name, normal_strength=.65, tile=None, tint=None):
    mat = bpy.data.materials.new(name if tint is None else f"{name}_dark")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    mapping = nodes.new("ShaderNodeVectorMath")
    mapping.operation = "MULTIPLY"
    size = tile or MATERIALS[name]["tile_m"]
    mapping.inputs[1].default_value = (1 / size[0], 1 / size[1], 1)
    links.new(nodes.new("ShaderNodeTexCoord").outputs["UV"], mapping.inputs[0])
    folder = ROOT / "textures" / name
    base = image_texture(nodes, links, mapping.outputs[0], folder / "basecolor.jpg")
    albedo = base.outputs["Color"]
    if tint:
        multiply = nodes.new("ShaderNodeVectorMath")
        multiply.operation = "MULTIPLY"
        multiply.inputs[1].default_value = tint
        links.new(albedo, multiply.inputs[0])
        albedo = multiply.outputs[0]
    links.new(albedo, bsdf.inputs["Base Color"])
    ntex = image_texture(nodes, links, mapping.outputs[0], folder / "normal_gl.png", True)
    normal = nodes.new("ShaderNodeNormalMap")
    normal.inputs["Strength"].default_value = normal_strength
    links.new(ntex.outputs["Color"], normal.inputs["Color"])
    links.new(normal.outputs[0], bsdf.inputs["Normal"])
    orm = image_texture(nodes, links, mapping.outputs[0], folder / "orm.png", True)
    split = nodes.new("ShaderNodeSeparateColor")
    links.new(orm.outputs["Color"], split.inputs[0])
    links.new(split.outputs["Green"], bsdf.inputs["Roughness"])
    links.new(split.outputs["Blue"], bsdf.inputs["Metallic"])
    return mat


def surface(name, color, roughness=.8, emission=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value = (*color, 1)
    node.inputs["Roughness"].default_value = roughness
    node.inputs["Emission Color"].default_value = (*color, 1)
    node.inputs["Emission Strength"].default_value = emission
    return mat


MAT = {name: textured(name) for name in MATERIALS}
MAT["ceiling"] = textured("floor_concrete", .55, tint=(.22, .28, .27))
MAT["black"] = surface("Deep shadow and dark rubber", (.021, .019, .013))
MAT["cool"] = surface("Dirty cool frosted diffuser", (.68, .80, .80), .51, 2.5)
MAT["cool_dim"] = surface("Dim rear frosted diffuser", (.50, .66, .66), .55, 1.9)
MAT["warm"] = surface("Sooted amber glass", (.42,.14,.036), .57)
warm_nodes = MAT["warm"].node_tree.nodes
warm_links = MAT["warm"].node_tree.links
warm_bsdf = warm_nodes.get("Principled BSDF")
warm_uv = warm_nodes.new("ShaderNodeTexCoord")
warm_mask = image_texture(warm_nodes,warm_links,warm_uv.outputs["UV"],
                         ROOT/"textures"/"fixture"/"amber_glass_grime.png", linear=True)
warm_strength = warm_nodes.new("ShaderNodeMath")
warm_strength.operation = "MULTIPLY"
warm_strength.inputs[1].default_value = 15
warm_bsdf.inputs["Emission Color"].default_value = (1,.42,.08,1)
warm_links.new(warm_mask.outputs["Color"],warm_strength.inputs[0])
warm_links.new(warm_strength.outputs[0],warm_bsdf.inputs["Emission Strength"])
MAT["soot"] = surface("Burned lamp crust", (.026,.015,.007), .98)
MAT["grit"] = surface("Damp aggregate and plaster dust", (.086,.066,.041), .95)
MAT["paper"] = surface("Stained brown paper and pasteboard", (.25, .19, .11))
MAT["red"] = textured("linen_oatmeal", .48, tint=(.68,.23,.13))
for key, tint in (("dark_rim",(.18,.15,.10)), ("bone",(.92,.83,.64))):
    MAT[key] = textured("chipped_enamel", .72, tile=(.20,.19), tint=tint)


def decal_material(filename):
    mat = bpy.data.materials.new(Path(filename).stem)
    mat.use_nodes = True
    mat.surface_render_method = "DITHERED"
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    uv = nodes.new("ShaderNodeTexCoord")
    image = image_texture(nodes, links, uv.outputs["UV"], ROOT / "textures" / "decals" / filename)
    image.extension = "CLIP"
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = MANIFEST["decals"][filename].get("roughness",.88)
    links.new(image.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(image.outputs["Alpha"], bsdf.inputs["Alpha"])
    return mat


for filename in MANIFEST["decals"]:
    MAT[filename] = decal_material(filename)


def finish(obj, name, material, bevel=0):
    obj.name = name
    obj.data.materials.append(MAT[material])
    if bevel:
        mod = obj.modifiers.new("Worn edges", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return obj


def box(name, center, size, material, bevel=.012):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    obj = bpy.context.object
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for poly in obj.data.polygons:
        axis = max(range(3), key=lambda i: abs(poly.normal[i]))
        uv_axes = ((1, 2), (0, 2), (0, 1))[axis]
        for index in poly.loop_indices:
            vertex = obj.data.vertices[obj.data.loops[index].vertex_index].co
            obj.data.uv_layers.active.data[index].uv = tuple(vertex[i] + center[i] for i in uv_axes)
    return finish(obj, name, material, bevel)


def path(name, points, radius, material, smooth=False):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    curve.use_fill_caps = True
    if smooth:
        spline = curve.splines.new("BEZIER")
        spline.bezier_points.add(len(points) - 1)
        for point, co in zip(spline.bezier_points, points):
            point.co = co
            point.handle_left_type = point.handle_right_type = "AUTO"
    else:
        spline = curve.splines.new("POLY")
        spline.points.add(len(points) - 1)
        for point, co in zip(spline.points, points):
            point.co = (*co, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, material)


def mesh_grid(name, nx, ny, coord, material, shell, uv_scale):
    points = [coord(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)]
    stride = nx + 1
    quads = [(i+j*stride, i+j*stride+1, i+(j+1)*stride+1, i+(j+1)*stride)
             for j in range(ny) for i in range(nx)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], quads)
    mesh.update()
    uv = mesh.uv_layers.new()
    for poly in mesh.polygons:
        poly.use_smooth = True
        for k in poly.loop_indices:
            j, i = divmod(mesh.loops[k].vertex_index, stride)
            uv.data[k].uv = (i / nx * uv_scale[0], j / ny * uv_scale[1])
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mod = obj.modifiers.new("Fabric thickness", "SOLIDIFY")
    mod.thickness = shell
    return finish(obj, name, material)


def decal_plane(spec):
    center = Vector(spec["center"])
    sw, sh = (n/2 for n in spec["size_m"])
    u, v = {
        "west": ((0,1,0),(0,0,1)),
        "east": ((0,-1,0),(0,0,1)),
        "rear": ((1,0,0),(0,0,1)),
        "floor": ((1,0,0),(0,1,0)),
    }[spec["surface"]]
    u, v = Vector(u)*sw, Vector(v)*sh
    mesh = bpy.data.meshes.new(spec["id"])
    mesh.from_pydata([center-u-v,center+u-v,center+u+v,center-u+v], [], [(0,1,2,3)])
    mesh.update()
    uv = mesh.uv_layers.new()
    for loop_index, point in enumerate(((0,0),(1,0),(1,1),(0,1))):
        uv.data[loop_index].uv = point
    obj = bpy.data.objects.new(spec["id"],mesh)
    bpy.context.collection.objects.link(obj)
    obj.visible_shadow = False
    finish(obj, spec["id"], spec["decal"])


def ring_prop(name, center, size, material, profile, normalized_uv=False):
    width, depth, height = size
    verts = [
        (center[0] + .5 * width * radius * cos(i * pi / 16),
         center[1] + .5 * depth * radius * sin(i * pi / 16),
         center[2] + height * z) for radius, z in profile for i in range(32)
    ]
    faces = [(j*32+i, j*32+(i+1)%32, (j+1)*32+(i+1)%32, (j+1)*32+i)
             for j in range(len(profile)-1) for i in range(32)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    uv = mesh.uv_layers.new()
    for poly in mesh.polygons:
        poly.use_smooth = True
        ring, segment = divmod(poly.index, 32)
        for k, (di, dj) in zip(poly.loop_indices, ((0,0), (1,0), (1,1), (0,1))):
            u = (segment+di)/32
            v = (ring+dj)/(len(profile)-1)
            uv.data[k].uv = (u,v) if normalized_uv else (u*width*pi,v*height*2)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, material)


def bed_rail(name, left, right, y, height, corner):
    """Straight uprights and level top, joined by two short quarter bends."""
    top_left = [(left+corner+corner*cos(pi-i*pi/16), y,
                 height-corner+corner*sin(pi-i*pi/16)) for i in range(9)]
    top_right = [(right-corner+corner*cos(pi/2-i*pi/16), y,
                  height-corner+corner*sin(pi/2-i*pi/16)) for i in range(9)]
    points = [(left,y,.032), *top_left, *top_right, (right,y,.032)]
    path(name, points, .014, "rusted_iron")


def towel(name, center, size):
    x, y, z = center
    thickness, width, height = size

    def drape(u, v):
        hang = 1 - v
        return (x + thickness * (.28 * sin(u*9*pi + hang) + .32 * hang),
                y + width * (u - .5) * (1 - .16*v),
                z + height * (v - .5) + .06 * sin(u * 2.6 * pi) * hang)
    mesh_grid(name, 40, 36, drape, "linen_oatmeal", .004, (width, height))


collection("01 Architecture")
room = LAYOUT["room"]
w, d, h, t = (room[k] for k in ("width", "depth", "height", "shell_thickness"))
box("Slab", (w/2, d/2, -t/2), (w+2*t, d+2*t, t), "floor_concrete", .006)
box("Ceiling", (w/2, d/2, h+t/2), (w+2*t, d+2*t, t), "ceiling", .006)
props = {p["id"]: p for p in LAYOUT["props"]}
recess = props["Left_Recess"]
_, ry, rz = recess["center"]
rx, rw, rh = recess["size"]
y0, y1 = ry-rw/2, ry+rw/2
z0, z1 = rz-rh/2, rz+rh/2
for name, ya, yb, za, zb in (
    ("West_Front",0,y0,0,h), ("West_Rear",y1,d,0,h),
    ("West_Niche_Sill",y0,y1,0,z0), ("West_Niche_Lintel",y0,y1,z1,h),
):
    box(name, (-t/2,(ya+yb)/2,(za+zb)/2), (t,yb-ya,zb-za), "left_plaster", .004)
box("Niche_Back", (-rx-t/2,ry,rz), (t,rw,rh), "ceiling", .006)

box("East_Boarding", (w+t/2, d/2, h/2), (t, d, h), "right_wood", .005)
for i, y in enumerate((1.39,2.14,2.90,3.82,4.58,5.30),1):
    box(f"East_Batten_{i:02}", (w-.022,y,1.54), (.049,.054,2.59), "right_wood", .006)
box("East_Wall_Base", (w-.024,d/2,.12), (.055,d,.21), "ceiling")
front_wall = box("South_Cell_Wall_Camera_Cutaway", (w/2,-t/2,h/2), (w+2*t,t,h), "left_plaster", .004)
front_wall.visible_camera = False

exit_spec = LAYOUT["exit"]
door_left, door_right = exit_spec["opening_x"]
door_height = exit_spec["clear_height"]
hall_depth = exit_spec["corridor_depth"]
for name, xa, xb, za, zb in (
    ("North_West_Bay",0,door_left,0,h),
    ("North_East_Return",door_right,w,0,h),
    ("North_Door_Lintel",door_left,door_right,door_height,h),
):
    box(name, ((xa+xb)/2,d+t/2,(za+zb)/2), (xb-xa,t,zb-za), "rear_block", .006)
hall_x = (door_left+door_right)/2
hall_w = door_right-door_left
hall_y = d+hall_depth/2
for name, x in [("West",door_left-t/2), ("East",door_right+t/2)]:
    box("Corridor_"+name, (x,hall_y,door_height/2), (t,hall_depth,door_height), "rear_block", .004)
box("Corridor_Floor", (hall_x,hall_y,-t/2), (hall_w,hall_depth,t), "floor_concrete", .003)
box("Corridor_Ceiling", (hall_x,hall_y,door_height+t/2), (hall_w,hall_depth,t), "ceiling", .003)
box("Corridor_Back_Return", (hall_x,d+hall_depth+t/2,door_height/2),
    (hall_w,t,door_height), "rear_block", .003)
box("Exit_Threshold", (hall_x,d-.012,.018), (hall_w,.22,.036), "rear_block", .014)

for j, (low, high) in enumerate(((1.33,2.59),(2.57,3.25),(3.28,4.31),(4.36,5.23)),1):
    def spall(u, v):
        y = low + u*(high-low)
        lower = 2.21 + .09*y/d + .039*sin(y*18) + .024*sin(y*38+u*6) + .017*sin(y*81)
        height = (.14+.10*sin(u*6+j)*sin(pi*u)) * (.14+.86*sin(pi*u)**.4)
        return (.014+.050*sin(pi*v)*sin(pi*u)**.8, y, lower+height*v)
    mesh_grid(f"West_Raised_Plaster_Edge_{j}", 65, 8, spall, "left_plaster", .014, (high-low,.27))

collection("01b Local weathering")
for spec in LAYOUT["weathering"]:
    decal_plane(spec)
for i, (y, z, length) in enumerate(((1.95,1.97,.30),(2.65,2.24,.39),(3.90,1.81,.53),(4.55,2.12,.44)),1):
    points = [(0.008,y+dy,z-length*k) for dy,k in ((0,0),(.029,.17),(.009,.33),(.044,.61),(.021,.84),(.033,1))]
    path(f"West_Plaster_Hairline_{i}",points,.0023,"black")

collection("02 Beds and cloth")
for bed in LAYOUT["beds"]:
    x, y = bed["center_xy"]
    width, length, deck = (bed[k] for k in ("width", "length", "deck_z"))
    name = bed["id"]
    top = deck + bed["mattress_thickness"]
    box(f"{name}_Deck", (x, y, deck-.025), (width, length, .055), "rusted_iron", .02)
    box(f"{name}_Mattress", (x, y, deck+bed["mattress_thickness"]/2),
        (width-.035, length-.062, bed["mattress_thickness"]), "mattress_ticking", .064)
    for offset, post_height, board in [(-1, bed["foot_z"], "Foot"), (1, bed["head_z"], "Head")]:
        yy = y + offset * length/2
        a, b = x-width/2, x+width/2
        corner = bed["frame_corner_radius"]
        bed_rail(f"{name}_{board}_Rectangular_Tube", a, b, yy, post_height, corner)
        for i in range(1, 5):
            xx = a + width*i/5
            path(f"{name}_{board}_Straight_Spindle_{i}",
                 [(xx,yy,deck-.075),(xx,yy,post_height-.012)], .007, "rusted_iron")
        path(f"{name}_{board}_Lower_Crossbar", [(a,yy,deck-.078),(b,yy,deck-.078)], .011, "rusted_iron")
        for xx in (a,b):
            box(f"{name}_{board}_Foot", (xx,yy,.023), (.038,.039,.047), "rusted_iron", .006)
    for offset in [-1, 1]:
        xx = x + offset * width/2
        path(f"{name}_SideRail", [(xx,y-length/2,deck-.06),(xx,y+length/2,deck-.06)], .017, "rusted_iron")
    pillow = box(f"{name}_Pillow", (x-.036,y+length*.36,top+.035),
                 (width*.68,.31,.092), "linen_oatmeal", .043)
    pillow.rotation_euler.z = -.08 if name == "Bed_Front" else .05

    def blanket(u, v):
        # Two broad compression folds and a shallow crease near the folded foot.
        shoulder = exp(-((v-.69-.10*(u-.5))/.087)**2)
        waist = exp(-((v-.43+.13*(u-.5))/.101)**2)
        foot_tuck = exp(-((v-.16-.09*u)/.062)**2)
        loose_side = max(0,(u-.81)/.19)**1.7
        near_edge = max(0,(.10-v)/.10)**1.5
        xx = x+(u-.5)*width*1.13+.026*sin(v*8.2)+.016*u**3*sin(v*16)
        yy = y+(v-.53)*length*.87+.052*sin(u*3.9)-near_edge*.032*sin(u*8.4)
        shape = .036*shoulder*(.60+.40*sin(pi*u)) + .029*waist*(.74+.26*u)
        shape += .012*foot_tuck*sin(pi*u) + .0047*sin(u*14-v*11)*sin(pi*v)
        hang = loose_side*(.067+.027*sin(v*6.1)**2)+near_edge*(.035+.011*cos(u*5.8))
        return xx, yy, top+.018+shape-hang
    mesh_grid(f"{name}_Blanket",68,90,blanket,"linen_oatmeal",.006,(width*.88,length*.83))
    path(f"{name}_Blanket_Hem", [blanket(i/52,.026) for i in range(53)],.004,"mattress_ticking")
    for j,u in enumerate((.068,.112,.154,.278,.558,.61,.690,.868,.899,.927),1):
        px,py,pz=blanket(u,.0)
        strand=.017+.025*(j%4)/3
        path(f"{name}_Hem_Frayed_Thread_{j:02}",
             [(px,py,pz),(px+.003,py-strand*.5,pz-.008),
              (px-.003,py-strand,pz-.014)],.0008,"linen_oatmeal")

collection("03 Cell exit")
gate = exit_spec["door"]
frame_y = d-.032
hinge_x = door_right-.025
for side, xx in (("Latch",door_left-.012), ("Hinge",door_right+.012)):
    box("Exit_Jamb_"+side, (xx,frame_y,door_height/2), (.038,.094,door_height), "rusted_iron", .006)
box("Exit_Frame_Header", (hall_x,frame_y,door_height-.028), (hall_w,.094,.057), "rusted_iron", .006)
pivot = bpy.data.objects.new("Exit_Door_Hinge", None)
bpy.context.collection.objects.link(pivot)
pivot.location = (hinge_x,frame_y,0)
pivot.rotation_euler.z = radians(gate["angle_from_hinge_deg"])
pivot["closed_angle_degrees"] = 180.0
pivot["open_angle_degrees"] = gate["angle_from_hinge_deg"]
width, bottom, height = (gate[k] for k in ("width","bottom_z","height"))
for suffix, xx, zz, sx, sz in (
    ("Hinge_Stile",.018,bottom+height/2,.036,height),
    ("Latch_Stile",width-.019,bottom+height/2,.038,height),
    ("Top_Rail",width/2,bottom+height-.018,width,.036),
    ("Lower_Rail",width/2,bottom+.018,width,.036),
    ("Mid_Rail",width/2,bottom+height*.36,width,.028),
):
    child = box("Exit_Door_"+suffix, (xx,0,zz), (sx,.044,sz), "rusted_iron", .005)
    child.parent = pivot
for i in range(1,gate["bar_count"]+1):
    xx = width*i/(gate["bar_count"]+1)
    child = path(f"Exit_Door_Bar_{i:02}", [(xx,0,bottom+.02),(xx,0,bottom+height-.02)],
                 gate["bar_diameter"]/2, "rusted_iron")
    child.parent = pivot
latch = box("Exit_Door_Latch", (width-.047,.032,1.04), (.104,.057,.16), "rusted_iron", .008)
latch.parent = pivot
for z in (.35,1.77):
    path("Exit_Hinge_Pin", [(hinge_x,frame_y,z-.077),(hinge_x,frame_y,z+.077)],
         .024, "rusted_iron")

collection("04 Bench and props")
bench = LAYOUT["bench"]
x, y = bench["center_xy"]
bw, bl, bz = (bench[k] for k in ("width", "length", "top_z"))
left = 0
for i, (fraction, shift) in enumerate(((.25,-.019),(.25,.012),(.27,.006),(.23,-.007)), 1):
    plank = box(f"Bench_Board_{i}", (x-bw/2+bw*(left+fraction/2),y+shift,bz-.031),
                (bw*fraction-.003,bl-.016*i,.062), "bench_wood", .009)
    plank.rotation_euler.z = .006 * (-1)**i
    left += fraction
for xx in (-1, 1):
    for yy in (-1, 1):
        leg = box("Bench_Leg", (x+xx*(bw/2-.082),y+yy*(bl/2-.105),(bz-.067)/2),
                  (.091,.107,bz-.067), "right_wood", .008)
        leg.rotation_euler.y = xx*.026
box("Bench_Apron_Front", (x,y-bl/2+.11,bz-.104), (bw-.03,.049,.115), "right_wood", .009)
box("Bench_Apron_Aisle", (x-bw/2+.08,y,bz-.104), (.043,bl-.19,.108), "right_wood", .008)
box("Bench_Lower_Shelf", (x+.028,y+.045,.235), (bw-.10,bl-.20,.039), "bench_wood")
for name, material in (
    ("Left_Hook_Strip","rusted_iron"), ("Left_Electrical_Box","chipped_enamel"),
    ("Left_Service_Cover","rusted_iron"), ("Left_Paper_Flap","paper"),
    ("Right_Shelf","bench_wood"), ("Right_Wall_Box","right_wood"),
):
    p = props[name]
    box(name, p["center"], p["size"], material)
p = props["Left_Electrical_Box"]
ex, ey, ez = p["center"]
for dz in (-.11,.11):
    path("Electrical_Box_Fastener",[(ex+.058,ey-.077,ez+dz),(ex+.070,ey-.077,ez+dz)],
         .009,"rusted_iron")
path("Electrical_Conduit",[(.031,ey,ez+.13),(.031,ey,2.19)],.010,"rusted_iron")
p = props["Left_Pipe"]
x0, y0, z0 = p["center"]
path("Left_Pipe",[(x0,y0-p["size"][1]/2,z0-.07),(x0,y0+.67,z0+.018),
                  (x0,y0+p["size"][1]/2,z0+.06)],.012,"rusted_iron")
p = props["Left_Hook_Strip"]
_, hy, hz = p["center"]
path("Left_Hook",[(.023,hy,hz),(.077,hy,hz-.010),(.102,hy,hz-.064),
                  (.096,hy,hz-.091),(.083,hy,hz-.080)],.008,"rusted_iron")
path("Left_Hook_Dangling_Loop",[(.078,hy-.067,hz-.02),(.084,hy+.015,hz-.09),
                                (.068,hy+.025,hz-.337),(.055,hy-.012,hz-.366),
                                (.054,hy-.062,hz-.127),(.078,hy-.067,hz-.02)],.0065,"dark_rim",True)
p = props["Left_Recess"]
_, ry, rz = p["center"]
_, rw, rh = p["size"]
for yy in (ry-rw/2,ry+rw/2):
    box("Niche_Frame_Upright",(-.009,yy,rz),(.055,.048,rh+.046),"rusted_iron",.006)
for zz in (rz-rh/2,rz+rh/2):
    box("Niche_Frame_Rail",(-.007,ry,zz),(.053,rw+.04,.049),"rusted_iron",.007)
box("Niche_Shelf",(-.070,ry,rz-.13),(.147,rw-.035,.032),"bench_wood")
for i, dy in enumerate((-.13,.04),1):
    ring_prop(f"Niche_Tin_{i}",(-.072,ry+dy,rz-.07),(.087,.087,.09),"rusted_iron",
              [(0,-.5),(.96,-.5),(1,.47),(.88,.5),(0,.5)])
p = props["Front_Towel"]
xx, yy, zz = p["center"]
path("Front_Towel_Rail",[(.102,yy-.25,zz+.36),(.102,yy+.25,zz+.36)],.013,"rusted_iron")
p = props["Rear_Towel"]
xx, yy, zz = p["center"]
path("Rear_Towel_Stand",[(xx+.024,yy,.025),(xx+.029,yy,zz+.64)],.013,"rusted_iron")
path("Rear_Towel_Stand_Foot",[(xx-.15,yy-.10,.024),(xx+.19,yy+.10,.024)],.012,"rusted_iron")
for name in ("Front_Towel","Rear_Towel","Right_Hanging_Cloth"):
    p = props[name]
    towel(name,p["center"],p["size"])
p = props["Right_Shelf"]
xx, yy, zz = p["center"]
ring_prop("Right_Shelf_Tin",(xx+.04,yy+.064,zz+.082),(.102,.105,.115),"dark_rim",
          [(0,-.5),(.95,-.5),(1,.41),(.91,.5),(.84,.41),(.82,-.4),(0,-.4)])
path("Right_Wall_Cable",[(3.011,2.49,2.61),(3.012,2.83,2.63),(3.011,3.49,2.44),
                         (3.010,3.78,2.39)],.009,"rusted_iron",True)
p = props["Rear_Shelf"]
xx, yy, zz = p["center"]
sx, sy, sz = p["size"]
for level in range(4):
    z = zz+sz*(level/3-.5)
    box("Rear_Shelf_Slat", (xx,yy,z), (sx,sy,.034), "bench_wood")
for xx0 in (xx-sx/2, xx+sx/2):
    for yy0 in (yy-sy/2, yy+sy/2):
        path("Rear_Shelf_Post", [(xx0,yy0,zz-sz/2),(xx0,yy0,zz+sz/2)], .017, "rusted_iron")
box("Rear_Shelf_Paper_Stack",(xx-.12,yy-.04,zz-sz/2+.04),(.26,.19,.043),"paper",.006)
ring_prop("Rear_Shelf_Bowl",(xx+.21,yy-.02,zz-sz/6+.062),(.19,.17,.09),"dark_rim",
          [(0,-.48),(.54,-.48),(1,.42),(.90,.47),(.46,-.28),(0,-.28)])
cup = [(0,-.5),(.80,-.5),(.92,-.42),(1,.46),(.88,.50),(.82,.43),(.69,-.33),(0,-.33)]
plate = [(0,-.34),(.64,-.34),(.96,.12),(1,.39),(.89,.44),(.65,-.16),(0,-.16)]
tin = [(0,-.5),(.96,-.5),(1,-.40),(.94,-.35),(.94,.30),(1,.39),(.98,.48),
       (.88,.49),(.85,.41),(.84,-.38),(0,-.38)]
bowl = [(0,-.46),(.56,-.46),(.82,-.20),(1,.42),(.93,.45),(.75,-.13),(.48,-.29),(0,-.29)]
for name, material, profile in (
    ("Bench_Mug","dark_rim",cup), ("Bench_Can","chipped_enamel",tin),
    ("Bench_Plate","bone",plate), ("Bench_Bowl","dark_rim",bowl),
    ("Floor_Bucket","rusted_iron",cup),
):
    p = props[name]
    ring_prop(name,p["center"],p["size"],material,profile)
    if name in ("Bench_Mug","Bench_Can","Bench_Plate"):
        x,y,z = p["center"]
        sx,sy,sz = p["size"]
        angles = [(i/38)*2*pi for i in range(39)]
        rim_z = .32 if name=="Bench_Plate" else .45
        points = [(x+.49*sx*cos(a),y+.49*sy*sin(a),z+sz*rim_z+.0016*sin(9*a)) for a in angles]
        path(name+"_Pitted_Rim",points,.0035,"soot" if name=="Bench_Plate" else "rusted_iron")
mug = props["Bench_Mug"]["center"]
path("Mug_Handle",[(mug[0]+dx,mug[1],mug[2]+dz) for dx,dz in
                   ((-.044,.05),(-.089,.032),(-.092,-.019),(-.048,-.051))],.010,"dark_rim",True)
bucket = props["Floor_Bucket"]["center"]
path("Floor_Bucket_Bail",[(bucket[0]-.14,bucket[1],.24),(bucket[0]-.11,bucket[1]-.10,.31),
                         (bucket[0],bucket[1]-.145,.35),(bucket[0]+.11,bucket[1]-.10,.31),
                         (bucket[0]+.14,bucket[1],.24)],.007,"rusted_iron",True)
p = props["Bench_Tray"]
x, y, z = p["center"]
sx, sy, sz = p["size"]
box("Bench_Tray_Base",(x,y,z-.012),(sx,sy,.025),"bench_wood",.010)
for i in (-1,1):
    box("Bench_Tray_Lip",(x+i*(sx/2-.01),y,z+.01),(.017,sy,sz),"rusted_iron",.004)
    box("Bench_Tray_Lip",(x,y+i*(sy/2-.01),z+.01),(sx,.016,sz),"rusted_iron",.004)
p = props["Bench_Rags"]
x, y, z = p["center"]
sx, sy, sz = p["size"]
for i, material in enumerate(("red","linen_oatmeal"),1):
    def rag(u,v):
        return (x+(u-.5)*sx+.025*i, y+(v-.5)*sy+.025*sin(u*9)+.043*i,
                z+i*.013+(.005+.015*sin(pi*u))*sin(u*23+v*12+i))
    mesh_grid(f"Bench_Rag_{i}",36,38,rag,material,.005,(sx,sy))
box("Bench_Folded_Paper",(2.58,1.79,.969),(.22,.12,.038),"paper",.008)
p = props["Floor_Rubble"]
x, y, _ = p["center"]
sx, sy, _ = p["size"]
for i in range(13):
    scale = RNG.uniform(.024,.096)
    px, py = x+RNG.uniform(-sx/2,sx/2), y+RNG.uniform(-sy/2,sy/2)
    rubble = box(f"Rubble_{i+1:02}",(px,py,scale*.31),(scale,scale*.83,scale*.62),
                 "rear_block",scale*.17)
    rubble.rotation_euler.z = RNG.uniform(-pi,pi)
for i,(px,py,ang) in enumerate(((1.28,2.65,.34),(1.46,3.37,-.62),(1.16,3.68,.2)),1):
    brick = box(f"Floor_Broken_Brick_{i}",(px,py,.043),(.18,.114,.086),"rear_block",.014)
    brick.rotation_euler.z = ang
x, y, z = props["Floor_Cord"]["center"]
path("Floor_Cord", [(x-.44,y+.36,z),(x-.2,y+.24,z),(x+.18,y-.44,z),(x+.39,y-.55,z),
                    (x+.46,y-.15,z),(x+.25,y+.62,z)], .009, "black", True)

collection("04b Loose debris")
for i in range(66):
    cx,cy = ((1.19,2.50),(1.46,3.42),(1.21,4.23),(2.25,4.78),(2.51,2.12))[i%5]
    px,py = cx+RNG.uniform(-.24,.26),cy+RNG.uniform(-.39,.41)
    scale=RNG.uniform(.010,.048)
    flake=box(f"Loose_Plaster_Shard_{i:02}", (px,py,scale*.17),
              (scale,scale*RNG.uniform(.52,1.30),scale*.34),
              "left_plaster" if i%6==0 else "floor_concrete",scale*.10)
    flake.rotation_euler.z=RNG.uniform(-pi,pi)
for i,(x,y,sx,sy,z,mat) in enumerate((
    (1.51,2.38,.13,.12,.008,"paper"),
    (1.08,4.48,.25,.32,.023,"linen_oatmeal"),
    (1.37,4.39,.17,.13,.009,"paper"),
    (2.21,4.24,.15,.12,.011,"paper"),
    (2.46,1.89,.20,.11,.958,"paper"),
    (2.82,1.68,.18,.16,.952,"linen_oatmeal"),
    (2.54,2.39,.13,.10,.963,"paper"),
),1):
    def scrap(u,v):
        return (x+sx*(u-.5+.09*sin(v*10+i)),y+sy*(v-.5+.12*sin(u*9-i)),
                z+.008*sin(u*15+v*10+i)+.023*u**5*sin(pi*v))
    mesh_grid(f"Discarded_Scrap_{i:02}",21,21,scrap,mat,.002,(sx,sy))

collection("04c Floor and bench wear")
for j, coords in enumerate((
    ((1.11,1.41),(1.25,1.68),(1.23,1.91),(1.37,2.05),(1.31,2.34),(1.43,2.57)),
    ((1.43,2.57),(1.59,2.52),(1.69,2.70),(1.85,2.79),(1.96,2.99)),
    ((2.42,3.48),(2.20,3.62),(2.23,3.91),(2.06,4.03),(2.10,4.26)),
    ((1.55,4.14),(1.63,4.29),(1.52,4.48),(1.62,4.67),(1.59,4.94)),
    ((2.40,1.14),(2.28,1.44),(2.34,1.56),(2.25,1.83),(2.11,2.05)),
),1):
    fracture = [(x,y,.0039) for x,y in coords]
    path(f"Floor_Fracture_{j:02}",fracture,.0042 if j<4 else .0028,"soot")
    scatter_count=16 if j<4 else 10
    for i in range(scatter_count):
        step=i*(len(coords)-1)/scatter_count
        idx,factor=int(step),step%1
        x=coords[idx][0]*(1-factor)+coords[idx+1][0]*factor+RNG.uniform(-.037,.037)
        y=coords[idx][1]*(1-factor)+coords[idx+1][1]*factor+RNG.uniform(-.037,.037)
        width=RNG.uniform(.012,.051)
        chip=box(f"Floor_Fracture_Chip_{j}_{i}",(x,y,.006),
                 (width,width*RNG.uniform(.46,1),RNG.uniform(.008,.017)),"grit",.003)
        chip.rotation_euler.z=RNG.uniform(-pi,pi)

x,y=2.50,2.22
for i in range(37):
    xx=x+RNG.uniform(-.10,.34)
    yy=y+RNG.uniform(-.62,.51)
    width=RNG.uniform(.005,.024)
    crumb=box(f"Bench_Crusted_Crumb_{i:02}",(xx,yy,.952+width*.16),
              (width,width*.63,width*.38),"grit" if i%3 else "soot",.002)
    crumb.rotation_euler.z=RNG.uniform(-pi,pi)
for j,(x,y,dx,dy) in enumerate(((2.48,1.20,.13,.085),(2.73,1.55,.092,.13),(2.86,2.48,.105,.076)),1):
    def torn_paper(u,v):
        edge=.09*sin(v*17+j)+.036*sin(v*39)
        curl=max(0,1-u*2)**2*.018
        return (x+(u-.5+edge)*dx,y+(v-.5+.05*sin(u*19))*dy,
                .955+curl+.006*sin(v*10+u*8))
    mesh_grid(f"Bench_Torn_Damp_Paper_{j}",19,15,torn_paper,"paper",.001,(dx,dy))
for j,((x,y),(dx,dy)) in enumerate((
    ((2.43,1.28),(.022,.19)), ((2.53,1.43),(.032,.23)), ((2.65,1.65),(.037,.35)),
    ((2.78,2.16),(.013,.13)), ((2.46,2.35),(.023,.19)),
),1):
    path(f"Bench_Worn_Split_{j}",[(x,y,.953),(x+dx*.5,y+dy*.4,.954),(x+dx,y+dy,.953)],.002,"soot")

fallen_center = Vector((2.27,1.92,.066))
fallen_tin = ring_prop("Discarded_Overturned_Tin",fallen_center,(.122,.122,.175),
                       "chipped_enamel",tin)
tilt = Matrix.Rotation(radians(86),3,"Y")
for vertex in fallen_tin.data.vertices:
    vertex.co = fallen_center + tilt @ (vertex.co-fallen_center)
path("Discarded_Tin_Loose_Lid",[(2.16+.052*cos(i*pi/16),1.83+.052*sin(i*pi/16),
                               .011+.004*sin(i*pi/16)) for i in range(33)],.004,"rusted_iron")
for i,(x,y) in enumerate(((2.10,1.87),(2.29,2.12),(2.36,1.73)),1):
    def litter(u,v):
        return (x+.16*(u-.5+.09*sin(v*12+i)),y+.115*(v-.5+.062*sin(u*17)),
                .008+.019*u**3+.004*sin(u*18+v*14))
    mesh_grid(f"Floor_Bench_Damp_Litter_{i}",20,17,litter,"paper",.001,(.16,.115))

collection("04d Bench television")
tv = LAYOUT["television"]
base = Vector(tv["base_center"])
width, depth, height = (tv[k] for k in ("width","depth","height"))
heading = radians(tv["facing_deg_from_x"])
tv_root = bpy.data.objects.new(tv["id"],None)
bpy.context.collection.objects.link(tv_root)
tv_root.location = base
tv_root.rotation_euler.z = heading
tv_root.empty_display_size = .08

for role, roughness in (("bezel",.66),("glass",.30),("housing",.68)):
    mat = surface("CRT "+role,(.2,.18,.15),roughness)
    nodes,links = mat.node_tree.nodes,mat.node_tree.links
    uv = nodes.new("ShaderNodeTexCoord")
    source = ROOT.parents[1]/MANIFEST["television_maps"][role]
    image = image_texture(nodes,links,uv.outputs["UV"],source)
    image.image.pack()
    bsdf = nodes.get("Principled BSDF")
    links.new(image.outputs["Color"],bsdf.inputs["Base Color"])
    MAT["crt_"+role] = mat


def crt_object(name, positions, faces, uv_at, material, smooth=False):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(positions,[],faces)
    mesh.update()
    uv = mesh.uv_layers.new()
    for face in mesh.polygons:
        face.use_smooth = smooth
        for i in face.loop_indices:
            uv.data[i].uv = uv_at(mesh.vertices[mesh.loops[i].vertex_index].co)
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = tv_root
    return finish(obj,name,material)


def crt_outline(left, right, bottom, top, radius):
    points = []
    for j,(y,z) in enumerate(((right-radius,top-radius),(left+radius,top-radius),
                              (left+radius,bottom+radius),(right-radius,bottom+radius))):
        for i in range(9):
            angle = (j+i/8)*pi/2
            points.append((y+radius*cos(angle),z+radius*sin(angle)))
    return points


def join_crt_rings(count, parallel_rings):
    return [(j*count+i,j*count+(i+1)%count,(j+1)*count+(i+1)%count,(j+1)*count+i)
            for j in range(parallel_rings-1) for i in range(count)]


front = depth/2-.014
lower = .017
outer = crt_outline(-width/2,width/2,lower,height,.019)
glass_lower,glass_upper = lower+.247*(height-lower),lower+.921*(height-lower)
glass_width = width*.862
inner = crt_outline(-glass_width/2,glass_width/2,glass_lower,glass_upper,.027)
count = len(outer)
bezel_verts = [(front,y,z) for y,z in outer] + [(front-.005,y,z) for y,z in inner]
crt_object("CRT_Cracked_Bezel",bezel_verts,join_crt_rings(count,2),
           lambda v: (v.y/width+.5,(v.z-lower)/(height-lower)),"crt_bezel")
mid_z = (glass_lower+glass_upper)/2
screen = []
for t in (1,.76,.52,.28,.05):
    for y,z in inner:
        screen.append((front-.007+.025*(1-t*t),y*t,mid_z+(z-mid_z)*t))
screen_faces = join_crt_rings(count,5)+[tuple(range(count*4,count*5))]
crt_object("CRT_Convex_Screen",screen,screen_faces,
           lambda v:(v.y/glass_width+.5,(v.z-glass_lower)/(glass_upper-glass_lower)),
           "crt_glass",smooth=True)

back = crt_outline(-width*.385,width*.385,.039,height*.91,.029)
cabinet_verts = ([(front-.003,y,z) for y,z in outer]
                +[(front-.095,y,z) for y,z in outer]
                +[(-depth/2,y,z) for y,z in back])
cabinet_faces = [tuple(reversed(face)) for face in join_crt_rings(count,3)]
cabinet_faces.append(tuple(reversed(range(count*2,count*3))))
crt_object("CRT_Tapered_Steel_Cabinet",cabinet_verts,cabinet_faces,
           lambda v:(.55+v.y/width+v.x/depth*.44,v.z/height*.62+.2-v.x*.57),"crt_housing")
for i,(offset,radius) in enumerate(((.770,.0175),(.900,.0185)),1):
    knob = ring_prop(f"CRT_Tuning_Knob_{i}",(0,0,0),(radius*2,radius*2,.020),"crt_housing",
                     [(0,-.50),(.98,-.5),(1,.25),(.83,.5),(0,.5)],normalized_uv=True)
    knob.parent = tv_root
    knob.location = (front+.007,width*(offset-.5),lower+(height-lower)*.095)
    knob.rotation_euler.y = pi/2
for i in (-1,1):
    foot = box("CRT_Rubber_Foot",(0,i*width*.32,.013),(.25,.046,.026),"black",.005)
    foot.parent = tv_root
for i in range(7):
    vent = path("CRT_Top_Vent",[(front-.040-i*.008,-.121,height+.0009),
                               (front-.040-i*.008,.121,height+.0009)],.0014,"black")
    vent.parent = tv_root
cord_start = base + Matrix.Rotation(heading,3,"Z") @ Vector((-depth/2,.10,.067))
path("CRT_Fray_Cord",[cord_start,(2.99,2.45,.983),(3.015,2.38,.963),
                     (3.022,2.28,.82),(3.013,2.18,.46),(2.975,2.21,.11)],.006,"black",True)

collection("05 Camera and lighting")
cam = LAYOUT["camera"]
def make_camera(name, spec):
    bpy.ops.object.camera_add(location=spec["position"])
    camera = bpy.context.object
    camera.name = name
    camera.rotation_euler = (Vector(spec["look_at"])-camera.location).to_track_quat("-Z","Y").to_euler()
    camera.data.sensor_fit = "HORIZONTAL"
    camera.data.lens = spec["lens_mm"]
    camera.data.sensor_width = cam["sensor_width_mm"]
    camera.data.clip_start,camera.data.clip_end = cam["clip_m"]
    return camera


SCENE.camera = make_camera("SHOT_Reference",cam)
bed_camera = make_camera("SHOT_Bed_To_TV",tv["bed_view"])
for light in LAYOUT["lights"]:
    x, y, z = light["position"]
    fs = light["fixture_size"]
    if light["type"] == "AREA":
        box(light["id"]+"_Housing", (x,y,z+.055), fs, "rusted_iron")
        box(light["id"]+"_Lens", (x,y,z+.015), (.83*fs[0],.68*fs[1],.020),
            "cool" if light["id"]=="Cool_Near" else "cool_dim", .006)
        for fraction in (-.33,.22):
            box(light["id"]+"_Soiled_Diffuser_Clip", (x+fs[0]*fraction,y,z+.002),
                (.023,.79*fs[1],.014), "rusted_iron", .002)
        for offset in (-.33, 0, .33):
            yy = y + fs[1]*offset
            path(light["id"]+"_Guard", [(x-.48*fs[0],yy,z+.001),(x+.48*fs[0],yy,z+.001)], .006, "rusted_iron")
    else:
        box("Warm_Sconce_Rusted_Backplate",(x+.178,y,z),(.034,.16,.31),"rusted_iron",.012)
        box("Warm_Sconce_Dark_Backplate_Center",(x+.158,y,z),(.012,.118,.24),"soot",.009)
        box("Warm_Sconce_Bracket",(x+.105,y,z-.078),(.22,.062,.055),"rusted_iron")
        ring_prop("Amber_Glass",(x,y,z),(.085,.078,.15),"warm",
                  [(0,-.5),(.65,-.48),(.94,-.28),(1,.13),(.76,.40),(.31,.5),(0,.5)],
                  normalized_uv=True)
        for ring_z in (z-.066,z+.021,z+.060):
            path("Sconce_Corroded_Ring",[(x+.054*cos(a*pi/16),y+.054*sin(a*pi/16),ring_z)
                                        for a in range(33)],.006,"rusted_iron")
        for i in range(6):
            angle = i*2*pi/6
            xx,yy=x+.051*cos(angle),y+.051*sin(angle)
            sway=(i%3-1)*.008
            path("Sconce_Bent_Cage",[(xx,yy,z-.066),(xx+sway,yy-sway,z+.010),
                                     (xx-sway*.2,yy,z+.075)],.0048,"rusted_iron")
        path("Sconce_Exposed_Cable",[(x+.167,y,z+.132),(x+.18,y+.025,z+.24),
                                     (x+.178,y-.048,z+.39),(x+.18,y-.037,z+.54)],.008,"soot")
    data = bpy.data.lights.new(light["id"], light["type"])
    obj = bpy.data.objects.new(light["id"], data)
    bpy.context.collection.objects.link(obj)
    obj.location = light["position"]
    data.energy = light["power_w"]
    data.color = light["rgb_linear"]
    if light["type"] == "AREA":
        data.shape = "RECTANGLE"
        data.size, data.size_y = light["size"]
        obj.rotation_euler = (Vector(light["aim"])-obj.location).to_track_quat("-Z","Y").to_euler()
    else:
        data.shadow_soft_size = light["radius"]

hall_light = bpy.data.lights.new("Corridor_Bounce", "AREA")
bounce = exit_spec["corridor_bounce"]
hall_light.energy = bounce["power_w"]
hall_light.color = bounce["rgb_linear"]
hall_light.shape = "DISK"
hall_light.size = bounce["diameter"]
hall_object = bpy.data.objects.new("Corridor_Bounce",hall_light)
bpy.context.collection.objects.link(hall_object)
hall_object.location = bounce["position"]

air = bpy.data.materials.new("Faint dust in the cell air")
air.use_nodes = True
air_nodes = air.node_tree.nodes
air_links = air.node_tree.links
air_nodes.remove(air_nodes.get("Principled BSDF"))
scatter = air_nodes.new("ShaderNodeVolumeScatter")
scatter.inputs["Color"].default_value = (.64,.64,.58,1)
scatter.inputs["Density"].default_value = .003
scatter.inputs["Anisotropy"].default_value = .24
air_links.new(scatter.outputs["Volume"],air_nodes.get("Material Output").inputs["Volume"])
MAT["air"] = air
box("Interior_Dust_Volume",(w/2,d/2,h/2),(w-.035,d-.035,h-.035),"air",0)

SCENE.world = bpy.data.worlds.new("Dark interior")
SCENE.world.use_nodes = True
SCENE.world.node_tree.nodes.get("Background").inputs["Strength"].default_value = .10
SCENE.world.node_tree.nodes.get("Background").inputs["Color"].default_value = (.065,.078,.08,1)
SCENE.unit_settings.system = "METRIC"
SCENE.render.engine = "CYCLES"
SCENE.cycles.samples = 40
SCENE.cycles.adaptive_threshold = .045
SCENE.cycles.use_denoising = False
SCENE.render.resolution_x, SCENE.render.resolution_y = cam["resolution"]
SCENE.render.resolution_percentage = 100
SCENE.view_settings.view_transform = "AgX"
SCENE.view_settings.look = "AgX - Medium High Contrast"
SCENE.view_settings.exposure = -.22
SCENE.use_nodes = True
compositor = SCENE.node_tree
glare = compositor.nodes.new("CompositorNodeGlare")
glare.glare_type = "FOG_GLOW"
glare.quality = "HIGH"
compositor.links.new(compositor.nodes.get("Render Layers").outputs["Image"], glare.inputs["Image"])
compositor.links.new(glare.outputs["Image"], compositor.nodes.get("Composite").inputs["Image"])
SCENE.render.image_settings.file_format = "JPEG"
SCENE.render.image_settings.quality = 93
SCENE.render.filepath = "//reference/blockout-preview.jpg"
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            area.spaces.active.region_3d.view_perspective = "CAMERA"
bpy.context.preferences.filepaths.save_version = 0
for image in bpy.data.images:
    if image.source == "FILE":
        image.filepath = "//" + Path(relpath(image.filepath, ROOT)).as_posix()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "prison-cell-blockout.blend"), compress=True)
if "--draft" in sys.argv:
    SCENE.render.resolution_percentage = 60
    SCENE.cycles.samples = 12
    SCENE.render.filepath = "/tmp/prison-cell-draft.jpg"
if "--render" in sys.argv or "--draft" in sys.argv:
    bpy.ops.render.render(write_still=True)
if "--render-bed-view" in sys.argv or "--draft-bed-view" in sys.argv:
    SCENE.camera = bed_camera
    SCENE.cycles.samples = 30
    SCENE.render.filepath = "//reference/bed-to-tv-preview.jpg"
    if "--draft-bed-view" in sys.argv:
        SCENE.render.resolution_percentage = 60
        SCENE.cycles.samples = 12
        SCENE.render.filepath = "/tmp/prison-cell-tv-draft.jpg"
    bpy.ops.render.render(write_still=True)
