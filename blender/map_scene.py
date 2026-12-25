"""Editable map assembly from the three local terrain modules."""

import math
import random

import bpy
from mathutils import Vector


ZONES = (
    ("Taller / Plaza", 0, 0, 0, "88BA75", "824463"),
    ("Invernadero", -17, 0, 0, "6FA870", "346A57"),
    ("Puente de los Ecos", 17, 0, 0, "91B987", "694D96"),
    ("Claro de la Cometa", 0, -17, 0, "92B461", "5F7136"),
    ("Mirador de las Nubes", 0, 17.4, 3.2, "82AC94", "475B99"),
)


def module(owner, nodes, source_root, label, xyz, scale, yaw=0, incline=0):
    copies = {}
    for obj in nodes.values():
        clone = obj.copy()
        clone.name = f"{label} · {obj.name.split('.')[0]}"
        owner.objects.link(clone)
        copies[obj] = clone
    for source, clone in copies.items():
        clone.parent = copies.get(source.parent)
    root = copies[source_root]
    root.location = xyz
    root.scale = scale
    root.rotation_mode = "XYZ"
    root.rotation_euler = (incline, 0, yaw)
    return copies


def build_map(api, layout):
    scene = api.new_scene("01 · Mapa de las islas")
    patterns = api.collection(scene, "Módulos de origen")
    templates = {}
    for name in ("isla_base", "tramo_camino", "puente_tramo"):
        root, nodes = api.import_asset(name, patterns)
        api.rest(nodes, name)
        templates[name] = (nodes, root)

    owned = []
    cream = api.paint("Piedra crema", "F2DDB6", .8)
    brass = api.paint("Latón de orientación", "D6A450", .48, .25)
    blush = api.paint("Rosa de la plaza", "D885A9", .74)
    pale = api.paint("Marfil cálido", "FDF0D1", .69)
    greenhouse = api.paint("Pintura verde de hierro", "4F9785", .42, .16)
    path_paint = api.paint("Arena cálida de los senderos", "C89C6C", .88)
    violet = api.paint("Esmalte violeta", "6E68A0", .48, .13)
    night = api.paint("Piedra del mirador", "A8AAF0", .69)
    grove = api.paint("Hojas de salvia", "77A77E", .8)
    petals = [api.paint("Corola " + c, c, .76) for c in ("DF789B", "FBC982", "93C6C9")]
    colors = [api.paint(f"Suelo {name}", color, .86) for name, _, _, _, color, _ in ZONES]

    islands = list(layout["islands"].values())
    for i, (name, x, y, z, _, tint) in enumerate(ZONES):
        scale = islands[i]["scale"]
        land = api.collection(scene, name)
        owned.append(land)
        copies = module(land, *templates["isla_base"], name, (x, y, z-.026), (scale, scale, .88 if i else 1))
        for source, copied in copies.items():
            if source.name.split(".")[0] in {"grass", "grass_hilo"}:
                slot = copied.material_slots[0]
                slot.link = "OBJECT"
                slot.material = colors[i]
        accent = api.paint(f"Acento {name}", tint, .67)
        if i:
            api.ring(f"Borde ceremonial {name}", 3.67, .105, (x, y, z-.008), cream, land)
            for j in range(6):
                angle = j * math.tau / 6 + .25
                api.star(f"Incrustación {j+1}", .17, (x+3.39*math.cos(angle), y+3.39*math.sin(angle), z-.008),
                         accent, land, tips=4, depth=.012)
        else:
            api.disk("Mosaico de la plaza", 3.58, .060, (0, 0, -.017), blush, land, sides=64)
            api.ring("Filete de latón", 3.47, .070, (0, 0, .015), brass, land)
            api.ring("Filete interior", 3.17, .039, (0, 0, .016), pale, land)
            api.star("Rosa de los vientos", 1.74, (0, 0, .019), pale, land, tips=8, depth=.009)
            api.ring("Núcleo de la rosa", .38, .065, (0, 0, .025), brass, land)
            for j in range(8):
                angle = j * math.tau / 8
                api.disk(f"Tesela {j+1}", .17, .023, (2.76*math.cos(angle), 2.76*math.sin(angle), .015),
                         brass if j % 2 == 0 else pale, land, sides=8)

    garden = owned[1]
    for y in (-2.93, 3.52):
        span, base = 3.55, 1.67
        curve = [(-17-span, y, -.01)]
        curve += [(-17 + span*math.cos(a), y, base + 1.41*math.sin(a))
                  for a in (math.pi*(1-i/16) for i in range(17))]
        curve.append((-17+span, y, -.01))
        api.tube("Arco abierto del invernadero", curve, .086, greenhouse, garden)
        for x in (-17-span, -17+span):
            api.disk("Anclaje de invernadero", .234, .15, (x, y, .069), brass, garden, sides=12)
    for x, z in [(-20.55, 1.68), (-13.45, 1.68), (-17, 3.10)]:
        api.tube("Tirante de cubierta", [(x, -2.93, z), (x, 3.52, z)], .058, greenhouse, garden)

    bridge = owned[2]
    for x in (13.7, 20.3):
        api.disk("Plinto del eco", .39, .40, (x, 3.55, .19), violet, bridge, sides=10)
        for j in range(2):
            a = (.78 + j*.25)
            arch = [(x + a*math.cos(k*math.pi/20), 3.55, .42 + a*math.sin(k*math.pi/20)) for k in range(21)]
            api.tube("Onda tallada", arch, .054, brass if j else night, bridge)

    mire = owned[4]
    api.disk("Terraza del telescopio", 3.02, .13, (0, 18.5, 3.258), night, mire, sides=48)
    api.ring("Círculo de observación", 2.85, .065, (0, 18.5, 3.325), pale, mire)
    for x in (-3.81, 3.81):
        api.disk("Pilar del observatorio", .30, 2.1, (x, 20.75, 4.27), violet, mire, sides=12)
        api.disk("Capitel del observatorio", .43, .14, (x, 20.75, 5.37), cream, mire, sides=12)
        api.star("Remate astral", .29, (x, 20.75, 5.73), brass, mire, normal=(0, -1, 0), tips=4)
    api.tube("Arco estelar", [(3.81*math.cos(i*math.pi/28), 20.75, 5.35+.70*math.sin(i*math.pi/28))
                            for i in range(29)], .08, brass, mire)
    for x, z in [(-1.65, 5.95), (0, 6.12), (1.65, 5.95)]:
        api.star("Astro de latón", .22 if x else .36, (x, 20.75, z), brass, mire, normal=(0, -1, 0), tips=4)

    rng = random.Random(72)
    for zone, bases in [
        (owned[1], [(-21.0, -1.6), (-21.2, 1.8), (-13.1, 3.2)]),
        (owned[3], [(-3.9, -17.2), (-2.6, -20.6), (3.4, -20.2), (3.7, -15.0)]),
    ]:
        for x, y in bases:
            api.disk("Jardín circular", .69, .045, (x, y, .005), grove, zone, sides=14)
            for j in range(4):
                a = j * math.tau/4 + rng.random()
                s = .17 + rng.random()*.22
                xyz = (x+.45*math.sin(a), y+.45*math.cos(a), s)
                api.tube("Tallo del jardín", [(xyz[0], xyz[1], .016), xyz], .022, grove, zone)
                api.star("Flor de cinco pétalos", .11+rng.random()*.055, xyz, petals[j % 3], zone)

    # Move the existing local architecture with its island without scaling the props.
    for land, (_, x, y, _, _, _), island in zip(owned, ZONES, islands):
        offset = Vector((island["x"] - x, -island["z"] - y, 0))
        for obj in land.objects:
            if obj.parent is None:
                obj.location += offset

    start, end = layout["path"]["start"], layout["path"]["end"]
    half_width = layout["path"]["halfWidth"] + .14
    ramp_start, ramp_end = layout["ramp"]["start"], layout["ramp"]["end"]
    height = layout["islands"]["lookout"]["height"]
    slope = height / (ramp_end - ramp_start)
    ramp_height = lambda dist: max(0, min(height, (dist - ramp_start) * slope))
    # In y-up glTF, Blender y becomes -z, the same north convention as the game.
    for side, yaw, kit in [
        ("Oeste", math.pi/2, "tramo_camino"),
        ("Este", -math.pi/2, "puente_tramo"),
        ("Sur", math.pi, "tramo_camino"),
        ("Norte", 0, "tramo_camino"),
    ]:
        path = api.collection(scene, f"Sendero {side}")
        owned.append(path)
        axis = Vector((-math.sin(yaw), math.cos(yaw), 0))
        across = Vector((math.cos(yaw), math.sin(yaw), 0))
        stations = [start, end] if side != "Norte" else [start, ramp_start, ramp_end, end]
        verts = []
        for dist in stations:
            z = ramp_height(dist) if side == "Norte" else 0
            for lateral, depth in [(-half_width, -.069), (half_width, -.069), (half_width, -.39), (-half_width, -.39)]:
                verts.append(axis * dist + across * lateral + Vector((0, 0, z + depth)))
        faces = [(3, 2, 1, 0), tuple(range(len(verts)-4, len(verts)))]
        for i in range(len(stations)-1):
            for j in range(4):
                a, b = 4*i+j, 4*i+(j+1)%4
                faces.append((a, b, b+4, a+4))
        api.mesh("Base continua bajo las juntas", verts, faces, brass if side == "Este" else path_paint, path)
        length = end - start
        tiles = 8
        for i in range(tiles):
            dist = start + length/tiles*(i+.5)
            incline = math.atan(slope) if side == "Norte" and ramp_start <= dist <= ramp_end else 0
            z = ramp_height(dist) if side == "Norte" else 0
            module(path, *templates[kit], f"{side} {i+1}",
                   (-math.sin(yaw)*dist, math.cos(yaw)*dist, z-.023),
                   (2.35 if kit == "puente_tramo" else 2.38, length/tiles/2/math.cos(incline), .88),
                   yaw, incline)
    for obj in list(patterns.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(patterns)
    return scene, owned


def bake_map(api, source, regions):
    """Join evaluated map meshes by region for export, leaving editable kit copies in the source."""
    bpy.context.window.scene = source
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    baked_scene = bpy.data.scenes.new("Salida glTF")
    output = api.collection(baked_scene, "Mapa para Three.js")
    batches = []
    small_details = []
    for region in regions:
        group = []
        for obj in region.all_objects:
            if obj.type not in {"MESH", "CURVE"}:
                continue
            evaluated = obj.evaluated_get(depsgraph)
            data = bpy.data.meshes.new_from_object(evaluated, preserve_all_data_layers=True, depsgraph=depsgraph)
            new = bpy.data.objects.new(obj.name, data)
            output.objects.link(new)
            for i, slot in enumerate(obj.material_slots):
                if i < len(data.materials):
                    data.materials[i] = slot.material
            new.matrix_world = evaluated.matrix_world.copy()
            group.append(new)
            part = obj.name.rsplit(" · ", 1)[-1]
            if part.startswith(("flores_", "piedritas", "matas", "bar_bolas")):
                small_details.append(new)
        batches.append((region.name, group))
    bpy.context.window.scene = baked_scene
    for obj in small_details:
        bpy.context.view_layer.objects.active = obj
        modifier = obj.modifiers.new("Siluetas pequeñas · versión web", "DECIMATE")
        modifier.ratio = .38
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    for name, group in batches:
        bpy.ops.object.select_all(action="DESELECT")
        for obj in group:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = group[0]
        if len(group) > 1:
            bpy.ops.object.join()
        bpy.context.object.name = name
    return baked_scene, output


def preview_map(api, scene, upgraded, layout):
    bpy.context.window.scene = scene
    reference = api.collection(scene, "Vista del mapa · fuera de la exportación")
    # Give the map render the same landmarks as the playable scene. These copies
    # are kept out of the terrain export because Three.js owns their interaction.
    props = api.collection(scene, "Atrezo de la vista · fuera de la exportación")
    templates = api.collection(scene, "Fuentes de la vista")
    placements = [
        ("r2kt", (0, -2.45, .02), .97, .35),
        ("brujula_cristal", (-1.78, 1.68, .69), 1.56, 0),
        ("mesa_taller", (-3.69, 3.56, .02), 1.17, .12),
        ("faro_central", (2.98, 3.36, .02), 1.08, -.35),
        ("reflector_espejo", (-19.56, .60, .02), 1.15, -.68),
        ("reflector_espejo", (-17, .60, .02), 1.15, 0),
        ("reflector_espejo", (-14.44, .60, .02), 1.15, .68),
        ("flor_metalica", (-17, 2.95, .02), 1.56, 0),
        ("campana_eco", (14.45, 2.06, .02), 1.50, 0),
        ("campana_eco", (17, 2.06, .02), 1.50, 0),
        ("campana_eco", (19.55, 2.06, .02), 1.50, 0),
        ("arbol_estilizado", (-3.35, -19.67, .02), 1.07, 0),
        ("arbol_estilizado", (3.75, -18.73, .02), .91, 1.4),
        ("arbol_estilizado", (-3.55, -14.5, .02), .90, -.8),
        ("cometa_companero", (-2.64, -19.87, 1.87), 1.10, .45),
        ("telescopio", (0, 19.10, 3.34), 1.62, .32),
    ]
    source = {}
    for i, (name, xyz, value, yaw) in enumerate(placements):
        x, y, z = xyz
        zone = "garden" if x < -10 else "bridge" if x > 10 else "clearing" if y < -10 else "lookout" if y > 10 else "plaza"
        island = layout["islands"][zone]
        xyz = (x + island["x"] - (17 if x > 10 else -17 if x < -10 else 0),
               y - island["z"] - (17 if y > 10 else -17 if y < -10 else 0), z)
        if name not in source:
            if name in upgraded:
                root = upgraded[name]
                nodes = {obj.name: obj for obj in [root, *root.children_recursive]}
            else:
                root, nodes = api.import_asset(name, templates)
                api.rest(nodes, name)
            source[name] = (nodes, root)
        nodes, root = source[name]
        scale = tuple(component * value for component in root.scale)
        copies = module(props, nodes, root, f"Vista {i+1} {name}", xyz, scale, yaw)
        for copy in copies.values():
            if copy.animation_data:
                copy.animation_data_clear()
    for obj in list(templates.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(templates)
    camera_data = bpy.data.cameras.new("Vista de las cinco islas")
    camera = bpy.data.objects.new("Vista de las cinco islas", camera_data)
    reference.objects.link(camera)
    camera.location = (38, -93, 134)
    camera.rotation_euler = (Vector((0, 0, -.55)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = 103
    scene.camera = camera
    scene.world = bpy.data.worlds.new("Cielo azul")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = api.srgb("D5E7F5")
    bg.inputs["Strength"].default_value = .64
    for name, location, energy, size, color in [
        ("Sol de alba", (-15, -25, 39), 2350, 21, (1, .84, .74)),
        ("Relleno del cielo", (25, 6, 32), 1850, 27, (.80, .89, 1)),
    ]:
        light = bpy.data.lights.new(name, "AREA")
        light.energy, light.size, light.color = energy, size, color
        obj = bpy.data.objects.new(name, light)
        reference.objects.link(obj)
        obj.location = location
        obj.rotation_euler = (-obj.location).to_track_quat("-Z", "Y").to_euler()
    sun = bpy.data.lights.new("Sol suave", "SUN")
    sun.energy = 2.1
    sun.angle = .16
    sun_obj = bpy.data.objects.new("Sol suave", sun)
    reference.objects.link(sun_obj)
    sun_obj.rotation_euler = (.35, -.48, -.35)

    label_paint = api.paint("Papel de los rótulos", "FFF0D7", emission=.32)

    def label(text, xyz, size, tint, align="CENTER"):
        data = bpy.data.curves.new(text, "FONT")
        data.body, data.size, data.align_x = text, size, align
        data.materials.append(api.paint("Tinta " + text, tint, emission=.38))
        obj = bpy.data.objects.new(text, data)
        reference.objects.link(obj)
        obj.location = xyz
        obj.rotation_euler = camera.rotation_euler
        if align == "CENTER":
            bpy.context.view_layer.update()
            w = obj.dimensions.length if obj.dimensions.x < size else len(text)*size*.48
            w = max(w, len(text)*size*.51)
            api.mesh("Cartela · " + text,
                     [(-w/2-.4, -.30, -.07), (w/2+.4, -.30, -.07),
                      (w/2+.4, size+.12, -.07), (-w/2-.4, size+.12, -.07)],
                     [(0, 1, 2, 3)], label_paint, reference, obj)
        return obj

    for (name, _, _, _, _, tint), island in zip(ZONES, layout["islands"].values()):
        x, y, z = island["x"], -island["z"], island["height"]
        text_y = y + (4.9 if y >= 0 else -4.4)
        text_z = z + (3.65 if y > 0 else 2.45)
        label(name, (x, text_y, text_z), .88, tint)
    bpy.context.view_layer.update()
    label("La bitácora rosa de R2-KT", camera.matrix_world @ Vector((-47.5, 40, -75)), 3.65, "543652", "LEFT")
    label("Mapa de las islas", camera.matrix_world @ Vector((-47.4, 36.7, -75)), 1.75, "70527E", "LEFT")
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 1030
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
