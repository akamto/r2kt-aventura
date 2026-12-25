"""Rebuild the editable Blender world and the GLBs used by Three.js.

Run from the repository with Blender 5.3:
  blender -b --factory-startup --python-exit-code 1 --python blender/build.py
Add -- --preview to render the map contact view as well.
Add -- --map-only to keep the four interactive GLBs while rebuilding the map and editable source.
"""

import json
import math
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Euler, Quaternion, Vector

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets"
OUTPUT = SOURCE / "blender"
EDITOR = ROOT / "blender"
TAU = math.tau
FPS = 30


def new_scene(name):
    scene = bpy.data.scenes.new(name)
    bpy.context.window.scene = scene
    scene.unit_settings.system = "METRIC"
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = 301
    return scene


def collection(scene, name):
    result = bpy.data.collections.new(name)
    scene.collection.children.link(result)
    return result


def srgb(value):
    dec = int(value.removeprefix("#"), 16)
    channels = [((dec >> shift) & 255) / 255 for shift in (16, 8, 0)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels) + (1,)


def paint(name, color, roughness=.55, metal=0, emission=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    rgba = srgb(color)
    mat.diffuse_color = rgba
    pbr = mat.node_tree.nodes.get("Principled BSDF")
    pbr.inputs["Base Color"].default_value = rgba
    pbr.inputs["Roughness"].default_value = roughness
    pbr.inputs["Metallic"].default_value = metal
    if emission:
        pbr.inputs["Emission Color"].default_value = rgba
        pbr.inputs["Emission Strength"].default_value = emission
    return mat


def mesh(name, verts, faces, mat, owner, parent=None, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    owner.objects.link(obj)
    obj.parent = parent
    data.materials.append(mat)
    if smooth:
        data.polygons.foreach_set("use_smooth", [True] * len(data.polygons))
    return obj


def tube(name, points, radius, mat, owner, parent=None, closed=False):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.resolution_u = 1
    data.bevel_depth = radius
    data.bevel_resolution = 2
    data.use_fill_caps = True
    spline = data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for point, xyz in zip(spline.points, points):
        point.co = (*xyz, 1)
    spline.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, data)
    owner.objects.link(obj)
    obj.parent = parent
    data.materials.append(mat)
    return obj


def disk(name, radius, depth, xyz, mat, owner, parent=None, normal=(0, 0, 1), sides=24):
    verts = [(radius * math.cos(a * TAU / sides), radius * math.sin(a * TAU / sides), z)
             for z in (-depth / 2, depth / 2) for a in range(sides)]
    faces = [tuple(reversed(range(sides))), tuple(range(sides, sides * 2))]
    faces += [(i, (i + 1) % sides, (i + 1) % sides + sides, i + sides) for i in range(sides)]
    obj = mesh(name, verts, faces, mat, owner, parent)
    obj.location = xyz
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector(normal).to_track_quat("Z", "Y")
    bevel = obj.modifiers.new("Bisel de luz", "BEVEL")
    bevel.width = min(depth * .35, radius * .10)
    bevel.segments = 2
    return obj


def star(name, radius, xyz, mat, owner, parent=None, normal=(0, 0, 1), tips=5, depth=None):
    depth = depth or radius * .14
    count = 2 * tips
    ring = [(math.cos(i * TAU / count + TAU / 4) * radius * (1 if i % 2 == 0 else .49),
             math.sin(i * TAU / count + TAU / 4) * radius * (1 if i % 2 == 0 else .49))
            for i in range(count)]
    verts = [(x, y, z) for z in (-depth / 2, depth / 2) for x, y in ring]
    faces = [tuple(reversed(range(count))), tuple(range(count, 2 * count))]
    faces += [(i, (i + 1) % count, (i + 1) % count + count, i + count) for i in range(count)]
    obj = mesh(name, verts, faces, mat, owner, parent)
    obj.location = xyz
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector(normal).to_track_quat("Z", "Y")
    return obj


def ring(name, radius, width, xyz, mat, owner, parent=None, normal=(0, 0, 1), steps=40):
    rotation = Vector(normal).to_track_quat("Z", "Y")
    center = Vector(xyz)
    verts = [center + rotation @ Vector((r * math.cos(i * TAU / steps), r * math.sin(i * TAU / steps), 0))
             for r in (radius - width, radius) for i in range(steps)]
    faces = [(i, steps + i, steps + (i + 1) % steps, (i + 1) % steps) for i in range(steps)]
    return mesh(name, verts, faces, mat, owner, parent)


def source_nodes(stem):
    with (SOURCE / f"{stem}.glb").open("rb") as stream:
        stream.seek(12)
        size = struct.unpack("<I", stream.read(4))[0]
        stream.read(4)
        return {node["name"]: node for node in json.loads(stream.read(size))["nodes"]}


def import_asset(stem, owner):
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(SOURCE / f"{stem}.glb"), loglevel=0)
    objects = set(bpy.context.scene.objects) - before
    names = {obj.name.split(".")[0]: obj for obj in objects}
    for obj in objects:
        for col in list(obj.users_collection):
            col.objects.unlink(obj)
        owner.objects.link(obj)
    return names[stem], names


def rest(nodes, stem):
    source = source_nodes(stem)
    for name, obj in nodes.items():
        if not obj.animation_data:
            continue
        obj.animation_data_clear()
        raw = source[name]
        x, y, z = raw.get("translation", (0, 0, 0))
        obj.location = (x, -z, y)
        obj.rotation_mode = "QUATERNION"
        obj.rotation_quaternion = Quaternion()
        x, y, z = raw.get("scale", (1, 1, 1))
        obj.scale = (x, z, y)


def ease(t):
    return t * t * (3 - 2 * t)


def timing(t, keys):
    for (a, first), (b, last) in zip(keys, keys[1:]):
        if t <= b:
            return first + (last - first) * ease((t - a) / (b - a))
    return keys[-1][1]


def pose(x=0, y=0, z=0, tilt=0, lean=0, yaw=0, scale=1):
    return (Vector((x, y, z)), Euler((tilt, lean, yaw), "XYZ").to_quaternion(), scale)


def clip(name, seconds, channels):
    """Create one named NLA track on each participant and sample the same pose clock."""
    frames = round(FPS * seconds)
    for obj, motion in channels.items():
        data = obj.animation_data_create()
        action = bpy.data.actions.new(f"{name} · {obj.name}")
        data.action = action
        location, rotation, scale = obj.location.copy(), obj.rotation_quaternion.copy(), obj.scale.copy()
        preceding = rotation
        for frame in range(frames + 1):
            offset, turn, factor = motion(frame / frames)
            q = rotation @ turn
            if q.dot(preceding) < 0:
                q.negate()
            obj.location = location + offset
            obj.rotation_quaternion = q
            obj.scale = scale * factor
            for prop in ("location", "rotation_quaternion", "scale"):
                obj.keyframe_insert(data_path=prop, frame=frame + 1)
            preceding = q
        slot = data.action_slot
        track = data.nla_tracks.new()
        track.name = name
        strip = track.strips.new(name, 1, action)
        strip.action_slot = slot
        data.action = None
        track.mute = True
        obj.location, obj.rotation_quaternion, obj.scale = location, rotation, scale


def model_scene(stem, label):
    scene = new_scene(label)
    owner = collection(scene, "Modelo editable")
    root, nodes = import_asset(stem, owner)
    rest(nodes, stem)
    return scene, owner, root, nodes


def hero(materials):
    scene, owner, root, n = model_scene("r2kt", "02 · R2-KT")
    cream, rose, gold, _ = materials
    dome = n["dome"].active_material.node_tree.nodes.get("Principled BSDF")
    dome.inputs["Metallic"].default_value = .34
    dome.inputs["Roughness"].default_value = .34
    pink = n["heart"].active_material.node_tree.nodes.get("Principled BSDF")
    pink.inputs["Base Color"].default_value = srgb("D93F83")
    normal = (.31, -.95, 0)
    disk("Sello de latón", .011, .0034, (.026, -.058, .097), gold, owner, n["cuerpo"], normal)
    star("Pegatina solar", .0076, (.0268, -.060, .097), cream, owner, n["cuerpo"], normal, 6)
    for i, x in enumerate((-.018, 0, .018)):
        disk(f"Indicador rosa {i + 1}", .0032, .0011, (x, -.0614, .061), rose, owner, n["cuerpo"], (0, -1, 0), 12)
    ring("Aro pulido de cúpula", .067, .0015, (0, 0, .006), gold, owner, n["cabeza_cupula"])
    body, head, eye = n["cuerpo"], n["cabeza_cupula"], n["ojo_luz"]
    legs = [n[f"pata_{side}"] for side in ("izq", "der", "central")]
    wheels = [n[f"rueda_{side}"] for side in ("izq", "der", "central")]
    clip("idle", 4, {
        body: lambda t: pose(z=.0018 * math.sin(TAU*t)**2, lean=.018 * math.sin(TAU*t)),
        head: lambda t: pose(yaw=.13 * math.sin(TAU*t), tilt=.024 * math.sin(2*TAU*t)),
        eye: lambda t: pose(scale=1 + .15 * math.sin(TAU*t)**2),
    })
    bow = lambda t: timing(t, [(0, 0), (.17, -.045), (.43, .30), (.59, .25), (.82, -.035), (1, 0)])
    clip("saludo", 1.8, {
        body: lambda t: pose(tilt=bow(t)),
        head: lambda t: pose(y=-.145*math.sin(bow(t)), z=.145*(math.cos(bow(t))-1),
                             tilt=.7*bow(t), yaw=.23*math.sin(TAU*t)*math.sin(math.pi*t)),
        eye: lambda t: pose(scale=1+.24*math.sin(math.pi*t)**2),
    })
    spin = lambda t: TAU * timing(t, [(0, 0), (.19, -.04), (.77, 1.02), (1, 1)])
    clip("sorpresa", 1.65, {
        body: lambda t: pose(z=.012*math.sin(math.pi*t)**4, tilt=-.085*math.sin(math.pi*t)),
        head: lambda t: pose(z=.014*math.sin(math.pi*t)**4, tilt=.07*math.sin(TAU*t), yaw=spin(t)),
        eye: lambda t: pose(scale=1+.42*math.sin(math.pi*t)**2),
    })
    travel = {
        body: lambda t: pose(z=.004*math.sin(TAU*t)**2, tilt=-.057, lean=.027*math.sin(TAU*t)),
        head: lambda t: pose(yaw=-.10*math.sin(TAU*t), tilt=.034*math.cos(TAU*t)),
        eye: lambda t: pose(scale=1+.12*math.sin(TAU*t)**2),
    }
    for i, (leg, wheel) in enumerate(zip(legs, wheels)):
        travel[leg] = lambda t, i=i: pose(tilt=.008 * math.sin(TAU*t+i*math.pi/2))
        travel[wheel] = lambda t: pose(tilt=-TAU*t)
    clip("desplazamiento", .9, travel)
    clip("celebracion", 2.55, {
        body: lambda t: pose(z=.005*math.sin(2*TAU*t)**2, lean=.18*math.sin(2*TAU*t)*math.sin(math.pi*t)),
        head: lambda t: pose(yaw=.45*math.sin(2*TAU*t)*math.sin(math.pi*t),
                             tilt=.13*math.sin(3*TAU*t)*math.sin(math.pi*t)),
        eye: lambda t: pose(scale=1+.24*math.sin(2*TAU*t)**2),
    })
    slow = lambda t: .18 * math.sin(math.pi*t)**2
    clip("reverencia", 2.4, {
        body: lambda t: pose(tilt=slow(t)),
        head: lambda t: pose(y=-.145*math.sin(slow(t)), z=.145*(math.cos(slow(t))-1), tilt=slow(t)),
        eye: lambda t: pose(scale=1+.10*math.sin(math.pi*t)**2),
    })
    return scene, owner, root


def companion(materials):
    scene, owner, root, n = model_scene("cometa_companero", "03 · Cometa")
    cream, rose, gold, mint = materials
    flight = bpy.data.objects.new("vuelo_cometa", None)
    owner.objects.link(flight)
    flight.parent = root
    flight.rotation_mode = "QUATERNION"
    for node in list(root.children):
        if node != flight:
            node.parent = flight
    sail = n["cuerpo_cometa"]
    star("Aplique de luz", .072, (-.076, -.182, .174), gold, owner, sail, (-.16, -1, .2), 4, .014)
    for i, sign in enumerate((-1, 1)):
        tube(f"Sonrisa {i+1}", [(sign*x, -.196, z) for x, z in
             [(0, .004), (.019, .008), (.036, .018)]], .0048, rose, owner, sail)
    for i in (1, 2):
        ribbon = n[f"cinta_{i}"]
        disk(f"Pespunte de cinta {i}", .023, .009, ((-.09 if i == 1 else .09), -.037, -.235),
             mint if i == 1 else cream, owner, ribbon, (0, -1, 0), 12)
    light = n["nucleo_luz"]
    for name, seconds, lean in [("flotar", 3.8, 0), ("seguir", 2.4, -.27)]:
        clip(name, seconds, {
            flight: lambda t, lean=lean: pose(z=.079*math.sin(TAU*t), tilt=lean+.073*math.sin(TAU*t),
                                             lean=.12*math.sin(TAU*t), yaw=.10*math.sin(2*TAU*t)),
            n["cinta_1"]: lambda t: pose(tilt=.31*math.sin(TAU*t-.4), lean=.23*math.sin(2*TAU*t)),
            n["cinta_2"]: lambda t: pose(tilt=.29*math.sin(TAU*t-1.6), lean=-.22*math.sin(2*TAU*t-.7)),
            light: lambda t: pose(scale=1+.23*math.sin(math.pi*t)**2),
        })
    clip("destello", 1.25, {
        flight: lambda t: pose(z=.28*math.sin(math.pi*t)**2, lean=.21*math.sin(TAU*t), yaw=.28*math.sin(TAU*t)),
        light: lambda t: pose(scale=1+.59*math.sin(math.pi*t)**2),
        n["cinta_1"]: lambda t: pose(lean=-.32*math.sin(math.pi*t)**2),
        n["cinta_2"]: lambda t: pose(lean=.32*math.sin(math.pi*t)**2),
    })
    return scene, owner, root


def lighthouse(materials):
    scene, owner, root, n = model_scene("faro_central", "04 · Faro de la Feria")
    cream, rose, gold, mint = materials
    tower, rings, crystal, beam = (n[key] for key in ("torre", "anillos_rotatorios", "linterna_cristal", "haz_nucleo"))
    for i in range(8):
        a = i * TAU/8
        mark = (.667*math.sin(a), -.667*math.cos(a), 1.12)
        star(f"Incrustación {i+1}", .061, mark, gold if i % 2 else rose, owner, tower,
             (math.sin(a), -math.cos(a), 0), 4, .014)
    ring("Corona de la linterna", .403, .035, (0, 0, .49), gold, owner, crystal)
    for i in range(6):
        a = i * TAU/6
        star(f"Guía orbital {i+1}", .071, (.83*math.cos(a), .83*math.sin(a), 0),
             cream if i % 2 else mint, owner, rings, (0, -1, .35), 4)
    for name, seconds, turn, swing, intensity in [
        ("reposo", 6.8, 1, .025, .86), ("modo_constelacion", 5.4, -1, .18, 1.12),
        ("modo_carnaval", 2.8, 2, .23, 1.17), ("modo_susurro", 9.0, 1, .013, .72),
    ]:
        pulse = lambda t: math.sin(TAU*t)**2
        clip(name, seconds, {
            tower: lambda t, swing=swing: pose(lean=.14*swing*math.sin(TAU*t)),
            rings: lambda t, swing=swing, turn=turn: pose(yaw=TAU*t*turn, tilt=swing*math.sin(TAU*t), scale=1+.20*swing*pulse(t)),
            crystal: lambda t, intensity=intensity: pose(scale=.97+.10*intensity*pulse(t)),
            beam: lambda t, turn=turn, intensity=intensity: pose(yaw=TAU*t*turn, scale=intensity+.13*pulse(t)),
        })
    return scene, owner, root


def telescope(materials):
    scene, owner, root, n = model_scene("telescopio", "05 · Telescopio")
    cream, rose, gold, mint = materials
    yaw, tube_, lens = (n[key] for key in ("horquilla_yaw", "tubo_pitch", "lente"))
    for side in (-1, 1):
        disk("Dial de enfoque", .073, .045, (.158*side, -.04, 0), gold, owner, tube_, (side, 0, 0))
        disk("Centro del dial", .036, .014, (.187*side, -.04, 0), rose, owner, tube_, (side, 0, 0))
    ring("Marca de enfoque", .119, .009, (0, -.031, 0), mint, owner, lens, (0, -1, 0))
    clip("escanear", 4.4, {
        yaw: lambda t: pose(yaw=.45*math.sin(TAU*t)),
        tube_: lambda t: pose(tilt=.08*math.sin(2*TAU*t)),
        lens: lambda t: pose(scale=1+.035*math.sin(math.pi*t)**2),
    })
    focus = lambda t: timing(t, [(0, 0), (.23, -.08), (.46, .14), (.73, .045), (1, 0)])
    clip("enfocado", 1.8, {
        yaw: lambda t: pose(yaw=.09*math.sin(TAU*t)*math.sin(math.pi*t)),
        tube_: lambda t: pose(tilt=focus(t)),
        lens: lambda t: pose(scale=1+.27*math.sin(math.pi*t)**4),
    })
    return scene, owner, root


def export_collection(scene, owner, path, animated):
    bpy.context.window.scene = scene
    scene.frame_set(1)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in owner.all_objects:
        obj.select_set(True)
    result = bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB",
        use_active_scene=True, use_selection=True, export_animations=animated, export_animation_mode="NLA_TRACKS",
        export_frame_range=False, export_force_sampling=True, export_current_frame=False,
        export_anim_slide_to_zero=True,
        export_lights=False, export_cameras=False, export_yup=True)
    if "FINISHED" not in result:
        raise RuntimeError(f"No se pudo exportar {path.name}")


def build():
    sys.path.insert(0, str(EDITOR))
    sys.dont_write_bytecode = True
    from map_scene import build_map, preview_map, bake_map

    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    layout = json.loads((SOURCE / "islands-layout.json").read_text(encoding="utf-8"))
    OUTPUT.mkdir(exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    factory = bpy.context.scene
    world, regions_ = build_map(sys.modules[__name__], layout)
    bpy.data.scenes.remove(factory)
    materials = (paint("Marfil", "FFF0D7"), paint("Esmalte rosa", "ED628C", .34, .1),
                 paint("Latón satinado", "E6AC4B", .33, .38), paint("Menta luminosa", "7FD9CC", .36, .12, .14))
    deliveries = [(stem, *author(materials)) for stem, author in [
        ("r2kt", hero), ("cometa_companero", companion), ("faro_central", lighthouse), ("telescopio", telescope)]]
    if "--map-only" not in args:
        for stem, scene, owner, _ in deliveries:
            export_collection(scene, owner, OUTPUT / f"{stem}.glb", True)
    preview_map(sys.modules[__name__], world, {stem: root for stem, _, _, root in deliveries}, layout)
    for (stem, scene, owner, _), preview in zip(deliveries, ("saludo", "flotar", "modo_constelacion", "enfocado")):
        bpy.context.window.scene = scene
        end = 1
        for obj in owner.all_objects:
            data = obj.animation_data
            track = data.nla_tracks.get(preview) if data else None
            if track:
                strip = track.strips[0]
                data.action = strip.action
                data.action_slot = strip.action_slot
                end = max(end, round(strip.frame_end))
        scene.frame_end = end
        scene.frame_set(1)
    bpy.context.window.scene = world
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(EDITOR / "La bitácora rosa.blend"))
    baked_scene, baked = bake_map(sys.modules[__name__], world, regions_)
    export_collection(baked_scene, baked, OUTPUT / "mapa_islas.glb", False)
    if "--preview" in args:
        bpy.context.window.scene = world
        world.render.filepath = str(EDITOR / "Mapa de las islas.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    build()
