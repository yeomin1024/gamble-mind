extends Node3D
## Replaceable spatial blockout viewer. Gameplay intentionally belongs to implementation handoff.

var table: Node3D
var room: Node3D
var camera: Camera3D
var environment: Environment
var work_light := false
var mode := 0
var key_light: SpotLight3D
var layout: Dictionary
var stake_value: int
var stake_face_material: StandardMaterial3D
var stake_svg: String
var stake_dial_pointer: Node3D
const STAKE_DIGITS := {
	1: "M 158 48 V 150",
	2: "M 139 48 H 199 V 99 H 139 V 150 H 199",
	3: "M 139 48 H 199 V 150 H 139 M 139 99 H 199",
	4: "M 139 48 V 99 H 199 M 199 48 V 150",
	5: "M 199 48 H 139 V 99 H 199 V 150 H 139",
}

func vector(value: Array) -> Vector3:
	return Vector3(value[0], value[1], value[2])

func _ready() -> void:
	layout = JSON.parse_string(FileAccess.get_file_as_string("res://data/layout.json"))
	table = load("res://assets/models/table_blockout.glb").instantiate()
	table.name = "Table"
	add_child(table)
	var stake_face := table.find_child("stake_control_face", true, false) as MeshInstance3D
	stake_dial_pointer = table.find_child("stake_dial_pointer", true, false) as Node3D
	if stake_face:
		stake_face_material = StandardMaterial3D.new()
		stake_face_material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		stake_face.material_override = stake_face_material
		stake_svg = FileAccess.get_file_as_string("res://assets/ui/stake_control.svg")
		set_preview_stake(int(layout.stake_control.preview_default))
	room = load("res://assets/models/room_blockout.glb").instantiate()
	room.name = "Room"
	add_child(room)
	var back_wall := room.find_child("opponent_wall", true, false) as MeshInstance3D
	if back_wall:
		var blackout := back_wall.get_active_material(0).duplicate() as StandardMaterial3D
		blackout.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		blackout.albedo_color = Color(0.30, 0.30, 0.30)
		back_wall.material_override = blackout
	var anchors := Node3D.new()
	anchors.name = "InteractionAnchors"
	add_child(anchors)
	for item in layout.slots + layout.cards + layout.result_slots + [layout.stake_control]:
		var marker := Marker3D.new()
		marker.name = item.id
		marker.position = vector(item.position)
		marker.set_meta("spec", item)
		anchors.add_child(marker)
	environment = Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color("020202")
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("776f5d")
	environment.ambient_light_energy = 0.09
	environment.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	var world := WorldEnvironment.new()
	world.environment = environment
	add_child(world)
	key_light = SpotLight3D.new()
	key_light.position = Vector3(0, 2.62, 0.10)
	key_light.rotation_degrees.x = -90
	key_light.light_color = Color("ffca88")
	key_light.light_energy = 1.25
	key_light.spot_range = 6.0
	key_light.spot_angle = 67.0
	key_light.spot_attenuation = 0.6
	key_light.shadow_enabled = true
	add_child(key_light)
	for side in [-1.0, 1.0]:
		var side_light := OmniLight3D.new()
		side_light.position = Vector3(side * 2.62, 2.35, -0.48)
		side_light.light_color = Color("df9b61") if side < 0 else Color("8799ab")
		side_light.light_energy = 1.25
		side_light.omni_range = 4.2
		side_light.shadow_enabled = true
		add_child(side_light)
	var cabinet_light := OmniLight3D.new()
	cabinet_light.position = Vector3(2.62, 1.71, -1.19)
	cabinet_light.light_color = Color("ce9e80")
	cabinet_light.light_energy = 0.65
	cabinet_light.omni_range = 2.2
	cabinet_light.shadow_enabled = true
	add_child(cabinet_light)
	camera = Camera3D.new()
	camera.near = 0.05
	camera.far = 30
	add_child(camera)
	set_view(0)
	var canvas := CanvasLayer.new()
	var label := Label.new()
	label.text = "BLOCKOUT / F1 combined / F2 room / F3 table / L work light — final art: assets/reference/final"
	label.position = Vector2(16, 14)
	label.add_theme_color_override("font_color", Color(0.75, 0.78, 0.70))
	canvas.add_child(label)
	add_child(canvas)
	var args := OS.get_cmdline_user_args()
	if "--smoke" in args:
		assert(anchors.get_child_count() == 33, "Expected 24 item anchors, 6 cards, 2 result slots and a stake control")
		assert(table.get_child_count() > 0 and room.get_child_count() > 0)
		assert(stake_face_material and stake_face_material.albedo_texture and stake_dial_pointer)
		var initial_angle := stake_dial_pointer.rotation.y
		set_preview_stake(99)
		assert(not is_equal_approx(stake_dial_pointer.rotation.y, initial_angle))
		assert(stake_value == int(layout.stake_control.preview_range[1]))
		set_preview_stake(-1)
		assert(stake_value == int(layout.stake_control.preview_range[0]))
		for view in range(3):
			set_view(view)
		print("HANDOFF_SMOKE_OK: models loaded; 33 interaction anchors and adjustable stake preview; 3 views")
		get_tree().quit()
	if "--capture" in args:
		var index := args.find("--capture")
		if "--table" in args: set_view(2)
		if "--room" in args: set_view(1)
		if "--work" in args: toggle_work_light()
		canvas.hide()
		for frame in range(8):
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		var error := get_viewport().get_texture().get_image().save_png(args[index + 1])
		print("CAPTURE_RESULT: ", error)
		get_tree().quit(error)

func set_view(next_mode: int) -> void:
	mode = next_mode
	table.visible = mode != 1
	room.visible = mode != 2
	if mode == 1:
		camera.position = vector(layout.cameras.room_review.position)
		camera.fov = layout.cameras.room_review.fov
		camera.look_at(vector(layout.cameras.room_review.target))
	elif mode == 2:
		camera.position = vector(layout.cameras.table_review.position)
		camera.fov = layout.cameras.table_review.fov
		camera.look_at(vector(layout.cameras.table_review.target))
	else:
		camera.position = Vector3(0, 2.18, 2.17)
		camera.fov = 76
		camera.look_at(Vector3(0, 1.19, -0.24))

func toggle_work_light() -> void:
	work_light = not work_light
	environment.ambient_light_energy = 0.55 if work_light else 0.09
	key_light.light_energy = 1.4 if work_light else 1.25
	key_light.light_color = Color.WHITE if work_light else Color("ffca88")

func _unhandled_key_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		match event.keycode:
			KEY_F1: set_view(0)
			KEY_F2: set_view(1)
			KEY_F3: set_view(2)
			KEY_L: toggle_work_light()

func set_preview_stake(value: int) -> void:
	var limits: Array = layout.stake_control.preview_range
	stake_value = clampi(value, int(limits[0]), int(limits[1]))
	if stake_dial_pointer:
		var angle := deg_to_rad(-120.0 + 60.0 * (stake_value - int(limits[0])))
		var center := vector(layout.stake_control.dial_center)
		stake_dial_pointer.position = center + Vector3(sin(angle) * 0.045, 0.001, cos(angle) * 0.045)
		stake_dial_pointer.rotation.y = angle
	var image := Image.new()
	if image.load_svg_from_string(stake_svg.replace(STAKE_DIGITS[1], STAKE_DIGITS[stake_value])) == OK:
		stake_face_material.albedo_texture = ImageTexture.create_from_image(image)

func _unhandled_input(event: InputEvent) -> void:
	if not (event is InputEventMouseButton and event.pressed):
		return
	if not table.visible or not stake_face_material:
		return
	var direction := 0
	match event.button_index:
		MOUSE_BUTTON_WHEEL_UP: direction = 1
		MOUSE_BUTTON_WHEEL_DOWN: direction = -1
		_: return
	var center := vector(layout.stake_control.dial_center)
	var plane := Plane(Vector3.UP, center.y)
	var point = plane.intersects_ray(camera.project_ray_origin(event.position), camera.project_ray_normal(event.position))
	if point == null or center.distance_to(point) > float(layout.stake_control.dial_radius):
		return
	set_preview_stake(stake_value + direction)
	get_viewport().set_input_as_handled()
