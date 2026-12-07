"""Blender 4.x background script. Run with --render to refresh the camera preview."""
import json
from math import cos, pi, radians, sin
from pathlib import Path
import random
import sys

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
LAYOUT = json.loads((ROOT / "layout.json").read_text())
MATERIALS = json.loads((ROOT / "materials.json").read_text())["materials"]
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
MAT["ceiling"] = textured("floor_concrete", .4, tint=(.28, .32, .32))
MAT["black"] = surface("Deep shadow and dark rubber", (.021, .019, .013))
MAT["cool"] = surface("Cool frosted diffuser", (.68, .88, .94), .35, 3.5)
MAT["warm"] = surface("Amber frosted bulb", (1, .41, .085), .36, 12.0)
MAT["red"] = surface("Faded brown-red cloth", (.18, .047, .028), .92)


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


def ring_prop(name, center, size, material, profile):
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
            uv.data[k].uv = ((segment + di) / 32 * width * pi, (ring + dj) / (len(profile)-1) * height * 2)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, material)


def iron_panel(name, start, end, bottom, height, bar_count, bar_diameter):
    p, q = Vector(start), Vector(end)
    delta = q - p
    rail_radius = .017 if name == "Gate" else .022
    crossbar_fraction = .70 if name == "Fixed" else .30
    for i, z in enumerate((bottom, bottom+height*crossbar_fraction, bottom+height)):
        path(f"{name}_Rail_{i+1:02}", [(*p, z), (*q, z)], rail_radius, "rusted_iron")
    for i in range(bar_count + 2):
        x, y = p + delta * (i / (bar_count + 1))
        radius = rail_radius if i in (0, bar_count+1) else bar_diameter / 2
        path(f"{name}_Bar_{i:02}", [(x, y, bottom), (x, y, bottom+height)], radius, "rusted_iron")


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
box("West_Plaster", (-t/2, d/2, h/2), (t, d, h), "left_plaster", .006)
box("East_Boarding", (w+t/2, d/2, h/2), (t, d, h), "right_wood", .006)
box("North_Masonry", (w/2, d+t/2, h/2), (w+2*t, t, h), "rear_block", .009)
box("Front_Return_Left", (.17, .02, h/2), (.34, .10, h), "ceiling", .004)
box("Front_Return_Right", (w-.15, .02, h/2), (.30, .10, h), "ceiling", .004)
for low, high in [(2.35, 3.12), (3.16, 4.0), (4.07, 5.03), (5.1, 6.0)]:
    points = [(RNG.uniform(.025, .052), low+(high-low)*i/10, 2.20+RNG.uniform(-.04, .10)) for i in range(11)]
    path("Raised spall edge", points, .031, "left_plaster", True)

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
        path(f"{name}_{board}_Hoop", [(a,yy,.03),(a,yy,post_height-.13),
             (a+.10,yy,post_height),(x,yy,post_height-.05),(b-.10,yy,post_height),
             (b,yy,post_height-.13),(b,yy,.03)], .017, "rusted_iron", True)
        for i in range(1, 5):
            xx = a + width*i/5
            path(f"{name}_{board}_Spindle_{i}", [(xx, yy, deck-.07), (xx, yy, post_height-.061)], .008, "rusted_iron")
        path(f"{name}_{board}_Crossbar", [(a,yy,deck-.096),(b,yy,deck-.096)], .014, "rusted_iron")
    for offset in [-1, 1]:
        xx = x + offset * width/2
        path(f"{name}_SideRail", [(xx,y-length/2,deck-.06),(xx,y+length/2,deck-.06)], .017, "rusted_iron")
    box(f"{name}_Pillow", (x-.016, y+length*.36, top+.044), (width*.64, .38, .115), "linen_oatmeal", .052)

    def blanket(u, v):
        xx = x+(u-.5)*width*1.13+.017*sin(v*13+u*4)
        yy = y+(v-.57)*length*.83+.037*sin(u*12+v*4)
        fold = sin(v*30 + u*8 + 1.8*sin(u*5)) * .034
        ridge = .075 * max(0, sin(v*12 + u*7)) ** 3 * sin(pi*v)
        drape = max(0, (abs(u-.5)-.39)/.11) ** 1.6
        return xx, yy, top+.039+fold+ridge-drape*.13
    mesh_grid(f"{name}_Blanket", 66, 92, blanket, "linen_oatmeal", .006, (width, length))

collection("03 Grilles")
for key, panel in LAYOUT["ironwork"].items():
    if key == "gate":
        start = panel["hinge_xy"]
        angle = radians(panel["angle_from_hinge_deg"])
        end = [start[0]+panel["width"]*cos(angle), start[1]+panel["width"]*sin(angle)]
    else:
        start, end = panel["start_xy"], panel["end_xy"]
    iron_panel(key.title(), start, end, panel["bottom_z"], panel["height"], panel["bar_count"], panel["bar_diameter"])
    if key == "gate":
        box("Gate_Latch", (*end, 1.05), (.10,.055,.13), "rusted_iron", .007)

collection("04 Bench and props")
bench = LAYOUT["bench"]
x, y = bench["center_xy"]
bw, bl, bz = (bench[k] for k in ("width", "length", "top_z"))
for i in range(4):
    box(f"Bench_Board_{i+1}", (x-bw/2+bw*(i+.5)/4,y,bz-.038), (bw/4-.004,bl,.076), "bench_wood")
# Independent leg positions leave the worn silhouette visible beneath the bench.
for xx in (-1, 1):
    for yy in (-1, 1):
        box("Bench_Leg", (x+xx*(bw/2-.085), y+yy*(bl/2-.12), .40), (.095,.11,.80), "right_wood", .01)
box("Bench_Lower_Shelf", (x,y,.22), (bw-.07,bl-.1,.043), "bench_wood")
props = {p["id"]: p for p in LAYOUT["props"]}
for name, material in (("Left_Recess","black"), ("Left_Hook_Strip","rusted_iron"),
                       ("Left_Electrical_Box","chipped_enamel"), ("Right_Shelf","bench_wood")):
    p = props[name]
    box(name, p["center"], p["size"], material)
p = props["Left_Pipe"]
x0, y0, z0 = p["center"]
path("Left_Pipe", [(x0, y0+sign*p["size"][1]/2,z0) for sign in (-1,1)], .031, "rusted_iron")
for yy in (.77, 2.07, 3.56, 4.45):
    box("Pipe_Mount", (.05, yy, z0), (.12,.095,.093), "rusted_iron")
for i in range(3):
    yy = 2.04 + i*.077
    path("Wall_Hook", [(.023,yy,1.66),(.071,yy,1.62),(.102,yy,1.52),(.122,yy,1.56)], .011, "rusted_iron", True)
p = props["Left_Recess"]
x0, y0, z0 = p["center"]
for yy in (y0-.275, y0+.275):
    box("Recess_Upright", (x0+.017,yy,z0), (.043,.045,.72), "rusted_iron")
for zz in (z0-.335, z0+.335):
    box("Recess_Rail", (x0+.017,y0,zz), (.043,.56,.038), "rusted_iron")
for name in ("Front_Towel", "Rear_Towel"):
    p = props[name]
    towel(name, p["center"], p["size"])
p = props["Rear_Shelf"]
xx, yy, zz = p["center"]
sx, sy, sz = p["size"]
for z in (zz-sz/2, zz-.31, zz+.10, zz+sz/2):
    box("Rear_Shelf_Slat", (xx,yy,z), (sx,sy,.045), "bench_wood")
for xx0 in (xx-sx/2, xx+sx/2):
    for yy0 in (yy-sy/2, yy+sy/2):
        path("Rear_Shelf_Post", [(xx0,yy0,zz-sz/2),(xx0,yy0,zz+sz/2)], .017, "rusted_iron")
cup = [(0,-.5),(.80,-.5),(.92,-.42),(1,.46),(.88,.50),(.82,.43),(.69,-.33),(0,-.33)]
plate = [(0,-.34),(.64,-.34),(.96,.12),(1,.39),(.89,.44),(.65,-.16),(0,-.16)]
for name in ("Bench_Mug", "Bench_Can", "Bench_Plate", "Floor_Bucket"):
    p = props[name]
    ring_prop(name, p["center"], p["size"], "rusted_iron" if name == "Bench_Can" else "chipped_enamel",
              plate if name == "Bench_Plate" else cup)
mug = props["Bench_Mug"]["center"]
path("Mug_Handle", [(mug[0]+dx,mug[1],mug[2]+dz) for dx,dz in
                    ((.04,.044),(.088,.037),(.09,-.015),(.05,-.043))], .009, "chipped_enamel", True)
p = props["Bench_Rags"]
x, y, z = p["center"]
sx, sy, sz = p["size"]
mesh_grid("Bench_Rags", 30, 34, lambda u,v: (x+(u-.5)*sx, y+(v-.5)*sy+.025*sin(u*7),z+sin(u*16+v*11)*.026),
          "red", .006, (sx,sy))
p = props["Floor_Rubble"]
x, y, _ = p["center"]
sx, sy, _ = p["size"]
for i in range(22):
    scale = RNG.uniform(.02,.115)
    px, py = x+RNG.uniform(-sx/2,sx/2), y+RNG.uniform(-sy/2,sy/2)
    rubble = box(f"Rubble_{i+1:02}", (px,py,scale*.31), (scale,scale*.83,scale*.62), "rear_block", scale*.17)
    rubble.rotation_euler.z = RNG.uniform(-pi,pi)
x, y, z = props["Floor_Cord"]["center"]
path("Floor_Cord", [(x-.44,y+.36,z),(x-.2,y+.24,z),(x+.18,y-.44,z),(x+.39,y-.55,z),
                    (x+.46,y-.15,z),(x+.25,y+.62,z)], .009, "black", True)

collection("05 Camera and lighting")
cam = LAYOUT["camera"]
bpy.ops.object.camera_add(location=cam["position"])
camera = bpy.context.object
camera.name = "SHOT_Reference"
camera.rotation_euler = (Vector(cam["look_at"]) - camera.location).to_track_quat("-Z","Y").to_euler()
camera.data.sensor_fit = "HORIZONTAL"
camera.data.lens = cam["lens_mm"]
camera.data.sensor_width = cam["sensor_width_mm"]
camera.data.clip_start, camera.data.clip_end = cam["clip_m"]
SCENE.camera = camera
for light in LAYOUT["lights"]:
    x, y, z = light["position"]
    fs = light["fixture_size"]
    if light["type"] == "AREA":
        box(light["id"]+"_Housing", (x,y,z+.055), fs, "rusted_iron")
        box(light["id"]+"_Lens", (x,y,z+.015), (.86*fs[0],.78*fs[1],.020), "cool", .006)
        for offset in (-.33, 0, .33):
            yy = y + fs[1]*offset
            path(light["id"]+"_Guard", [(x-.48*fs[0],yy,z+.001),(x+.48*fs[0],yy,z+.001)], .006, "rusted_iron")
    else:
        box("Warm_Sconce_Bracket", (x+.12,y,z), (.26,.085,.075), "rusted_iron")
        ring_prop("Amber_Glass", (x,y,z), (.081,.081,.18), "warm",
                  [(0,-.5),(.62,-.48),(1,-.26),(1,.25),(.56,.5),(0,.5)])
        for i in range(5):
            angle = i*2*pi/5
            xx, yy = x+.055*cos(angle), y+.055*sin(angle)
            path("Sconce_Cage", [(xx,yy,z-.11),(xx,yy,z+.12)], .004, "rusted_iron")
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

SCENE.world = bpy.data.worlds.new("Dark interior")
SCENE.world.use_nodes = True
SCENE.world.node_tree.nodes.get("Background").inputs["Strength"].default_value = .10
SCENE.world.node_tree.nodes.get("Background").inputs["Color"].default_value = (.065,.078,.08,1)
SCENE.unit_settings.system = "METRIC"
SCENE.render.engine = "CYCLES"
SCENE.cycles.samples = 48
SCENE.cycles.use_denoising = False
SCENE.render.resolution_x, SCENE.render.resolution_y = cam["resolution"]
SCENE.render.resolution_percentage = 100
SCENE.view_settings.view_transform = "AgX"
SCENE.view_settings.look = "AgX - Medium High Contrast"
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
        image.filepath = "//" + Path(image.filepath).relative_to(ROOT).as_posix()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "prison-cell-blockout.blend"), compress=True)
if "--render" in sys.argv:
    bpy.ops.render.render(write_still=True)
