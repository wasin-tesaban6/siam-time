"""ส่วนที่แบบจำลองทุกแห่งใช้ร่วมกัน: ต้นไม้ วัสดุ การอบเงา ภาพตัวอย่าง และการส่งออก GLB"""
import math

import bpy
import numpy as np

import textures
from geometry import Mesh, noise3

TILE = {"lining": 3.0, "ruin_brick": 3.1, "stucco": 6.0, "gold": 3.6, "roof_tile": 3.4, "paving": 3.6, "grass": 9.0, "red_wood": 3.0, "laterite": 3.6, "water": 14.0}
METAL = {"gold": 0.92}


def tree(seed, h):
    r = np.random.default_rng(seed)
    m = Mesh()
    clusters = []

    def limb(p, d, length, rad, depth):
        n = 6
        q = p + d * length
        side = np.cross(d, [0, 0, 1.0]) if abs(d[2]) < 0.95 else np.array([1.0, 0, 0])
        side /= np.linalg.norm(side)
        up = np.cross(side, d)
        a = np.arange(n) * 2 * np.pi / n
        ring = np.cos(a)[:, None] * side + np.sin(a)[:, None] * up
        v = np.vstack([p + ring * rad, q + ring * rad * 0.65])
        m.add("bark", v, [(j, (j + 1) % n, n + (j + 1) % n, n + j)[::-1] for j in range(n)], np.c_[np.tile(a, 2), v[:, 2]])
        if depth == 0:
            clusters.append(q)
            return
        for _ in range(3):
            nd = d + r.normal(0, 0.55, 3) + [0, 0, 0.12]
            limb(q, nd / np.linalg.norm(nd), length * r.uniform(0.62, 0.82), rad * 0.6, depth - 1)

    limb(np.array([0, 0, -0.4]), np.array([0, 0, 1.0]), h * 0.30, h * 0.028, 3)
    centre = np.mean(clusters, axis=0)
    for c in clusters:
        for _ in range(6):
            p = c + r.normal(0, h * 0.062, 3)
            s = h * r.uniform(0.10, 0.155)
            nrm = r.normal(0, 1, 3)
            nrm /= np.linalg.norm(nrm)
            t = np.cross(nrm, r.normal(0, 1, 3))
            t /= np.linalg.norm(t)
            b = np.cross(nrm, t)
            v = np.array([p - t * s - b * s, p + t * s - b * s, p + t * s + b * s, p - t * s + b * s])
            m.add("leaves", v, [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)])
    m.centre = centre
    return m


# ---------- Blender ----------
def materials():
    out = {}

    def image(name, data, color):
        h, w = data.shape[:2]
        img = bpy.data.images.new(name, w, h, alpha=data.shape[2] == 4)
        img.colorspace_settings.name = "sRGB" if color else "Non-Color"
        px = np.ones((h, w, 4), np.float32)
        px[..., : data.shape[2]] = data[::-1]
        img.pixels.foreach_set(px.ravel())
        img.pack()
        return img

    def base(name):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        m.use_backface_culling = name != "leaves"
        return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]

    for name, (albedo, normal, rough) in textures.make().items():
        m, tree_, bsdf = base(name)
        add, link = tree_.nodes.new, tree_.links.new
        a = add("ShaderNodeTexImage")
        a.image = image(name + "_color", albedo, True)
        link(a.outputs[0], bsdf.inputs["Base Color"])
        nt = add("ShaderNodeTexImage")
        nt.image = image(name + "_normal", normal, False)
        nm = add("ShaderNodeNormalMap")
        link(nt.outputs[0], nm.inputs["Color"])
        link(nm.outputs[0], bsdf.inputs["Normal"])
        bsdf.inputs["Roughness"].default_value = float(rough.mean())
        bsdf.inputs["Metallic"].default_value = METAL.get(name, 0)
        out[name] = m
    out["lining"] = out["red_wood"]
    m, _, bsdf = base("bark")
    bsdf.inputs["Base Color"].default_value = (0.09, 0.065, 0.045, 1)
    bsdf.inputs["Roughness"].default_value = 0.95
    out["bark"] = m
    m, tree_, bsdf = base("leaves")
    t = tree_.nodes.new("ShaderNodeTexImage")
    t.image = image("leaves_color", textures.leaves(), True)
    clip = tree_.nodes.new("ShaderNodeMath")  # ผู้ส่งออก glTF แปลงเป็น alphaMode MASK
    clip.operation = "GREATER_THAN"
    clip.inputs[1].default_value = 0.5
    tree_.links.new(t.outputs[0], bsdf.inputs["Base Color"])
    tree_.links.new(t.outputs[1], clip.inputs[0])
    tree_.links.new(clip.outputs[0], bsdf.inputs["Alpha"])
    bsdf.inputs["Roughness"].default_value = 0.8
    out["leaves"] = m
    return out


def to_object(name, mesh, mats, tint=True):
    objs = []
    for mat, p in mesh.parts.items():
        v, uv = np.vstack(p["v"]), np.vstack(p["uv"]) / (1 if mat in ("leaves", "bark") else TILE[mat])
        me = bpy.data.meshes.new(f"{name}_{mat}")
        me.from_pydata(v.tolist(), [], p["f"])
        me.materials.append(mats[mat])
        loops = np.empty(len(me.loops), int)
        me.loops.foreach_get("vertex_index", loops)
        me.uv_layers.new(name="UVMap").data.foreach_set("uv", uv[loops].astype(np.float32).ravel())
        me.validate()
        import bmesh

        bm = bmesh.new()
        bm.from_mesh(me)
        keep = mat in ("leaves",)
        if not keep:
            # รวมจุดที่ตำแหน่งตรงกันเพื่อให้แสงต่อเนื่อง UV เก็บต่อมุมหน้าจึงไม่เสีย
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0008)
            bmesh.ops.dissolve_degenerate(bm, dist=0.0005, edges=bm.edges)
        if mat not in ("leaves", "roof_tile", "lining", "grass", "paving", "water"):
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        me.shade_smooth()
        if not keep:
            me.set_sharp_from_angle(angle=math.radians(38 if mat != "ruin_brick" else 55))
        o = bpy.data.objects.new(f"{name}_{mat}", me)
        bpy.context.collection.objects.link(o)
        objs.append(o)
    return objs


def bake_occlusion(objs, samples=24):
    """อบเงาซอกมุมลง vertex color แล้วเติมความด่างของสีเล็กน้อย"""
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.render.bake.target = "VERTEX_COLORS"
    sc.world = sc.world or bpy.data.worlds.new("World")
    sc.world.light_settings.distance = 9.0
    for o in objs:
        me = o.data
        me.attributes.new("Color", "BYTE_COLOR", "CORNER")
        me.color_attributes.active_color = me.color_attributes["Color"]
        me.color_attributes.render_color_index = 0
    for o in bpy.context.scene.objects:
        o.select_set(o in objs)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.bake(type="AO")
    for o in objs:
        me = o.data
        n = len(me.loops)
        col = np.empty(n * 4, np.float32)
        layer = me.color_attributes["Color"]
        layer.data.foreach_get("color", col)
        col = col.reshape(-1, 4)
        vi = np.empty(n, int)
        me.loops.foreach_get("vertex_index", vi)
        co = np.empty(len(me.vertices) * 3, np.float32)
        me.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)[vi]
        floor = 0.66 if me.materials[0].name == "gold" else 0.30  # โลหะสะท้อนแสงรอบทิศ เงาซอกจึงอ่อนกว่า
        ao = floor + (1 - floor) * col[:, 0] ** 0.8
        tone = 1 + 0.10 * noise3(co, 5.0) + 0.06 * noise3(co + 31, 1.7)
        grime = 1 - 0.14 * np.clip(1 - co[:, 2] / 2.5, 0, 1)
        col[:, :3] = np.clip(ao * tone * grime, 0, 1)[:, None]
        col[:, 3] = 1
        layer.data.foreach_set("color", col.ravel())
        # ให้ผู้ส่งออก glTF รู้ว่าวัสดุใช้ vertex color
        mat = me.materials[0]
        nt = mat.node_tree
        if "Tint" not in nt.nodes:
            bsdf = nt.nodes["Principled BSDF"]
            src = bsdf.inputs["Base Color"].links[0].from_socket
            vc = nt.nodes.new("ShaderNodeVertexColor")
            vc.layer_name = "Color"
            mul = nt.nodes.new("ShaderNodeMix")
            mul.name, mul.data_type, mul.blend_type = "Tint", "RGBA", "MULTIPLY"
            mul.inputs["Factor"].default_value = 1
            nt.links.new(src, mul.inputs["A"])
            nt.links.new(vc.outputs[0], mul.inputs["B"])
            nt.links.new(mul.outputs["Result"], bsdf.inputs["Base Color"])


def paint_plain(objs):
    """วัสดุใช้ร่วมกับชิ้นที่อบเงา จึงต้องมี vertex color เช่นกัน ใส่เฉพาะความด่างของสี"""
    for o in objs:
        me = o.data
        layer = me.attributes.new("Color", "BYTE_COLOR", "CORNER")
        vi = np.empty(len(me.loops), int)
        me.loops.foreach_get("vertex_index", vi)
        co = np.empty(len(me.vertices) * 3, np.float32)
        me.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)[vi]
        t = np.clip(0.86 + 0.14 * noise3(co, 11.0) + 0.06 * noise3(co + 17, 3.0), 0, 1)
        layer.data.foreach_set("color", np.c_[t, t, t, np.ones(len(t))].astype(np.float32).ravel())


def export(path, objs):
    for o in bpy.context.scene.objects:
        o.select_set(o in objs)
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_format="GLB", export_yup=True, export_apply=True, export_image_format="AUTO",
                              export_vertex_color="MATERIAL", export_animations=False, export_cameras=False, export_lights=False)


def preview(path, visible, eye, target, sun=(0.9, 0.0, 0.7)):
    sc = bpy.context.scene
    for o in sc.objects:
        o.hide_render = o.type == "MESH" and o not in visible
    if "Cam" not in bpy.data.objects:
        cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
        light = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
        light.data.energy, light.data.angle = 4.0, 0.02
        sc.collection.objects.link(cam)
        sc.collection.objects.link(light)
        sc.world.use_nodes = True
        sc.world.node_tree.nodes["Background"].inputs[0].default_value = (0.45, 0.62, 0.9, 1)
        sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.9
    from mathutils import Vector

    cam = bpy.data.objects["Cam"]
    cam.data.lens, cam.data.clip_end = 30, 2000
    cam.location = eye
    cam.rotation_euler = (Vector(target) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()
    bpy.data.objects["Sun"].rotation_euler = sun
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = 1100, 720
    sc.cycles.samples = 20
    sc.cycles.use_denoising = False
    sc.view_settings.view_transform = "AgX"
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
