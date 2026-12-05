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

func vector(value: Array) -> Vector3:
	return Vector3(value[0], value[1], value[2])

func _ready() -> void:
	layout = JSON.parse_string(FileAccess.get_file_as_string("res://data/layout.json"))
	table = load("res://assets/models/table_blockout.glb").instantiate()
	table.name = "Table"
	add_child(table)
	room = load("res://assets/models/room_blockout.glb").instantiate()
	room.name = "Room"
	add_child(room)
	var back_wall := room.find_child("opponent_wall", true, false) as MeshInstance3D
	if back_wall:
		var blackout := StandardMaterial3D.new()
		blackout.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		blackout.albedo_color = Color.BLACK
		back_wall.material_override = blackout
	var anchors := Node3D.new()
	anchors.name = "InteractionAnchors"
	add_child(anchors)
	for item in layout.slots + layout.cards + layout.result_slots:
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
		var equipment_light := OmniLight3D.new()
		equipment_light.position = Vector3(side * 1.88, 2.26, -1.12)
		equipment_light.light_color = Color("e7aa6e") if side < 0 else Color("a5b1c2")
		equipment_light.light_energy = 0.7
		equipment_light.omni_range = 2.55
		equipment_light.shadow_enabled = true
		add_child(equipment_light)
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
		assert(anchors.get_child_count() == 32, "Expected 24 item anchors, 6 cards and 2 result slots")
		assert(table.get_child_count() > 0 and room.get_child_count() > 0)
		for view in range(3):
			set_view(view)
		print("HANDOFF_SMOKE_OK: models loaded; 32 interaction anchors; 3 views")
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
