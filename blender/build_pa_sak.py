"""
สร้างแบบจำลองวัดป่าสัก เชียงแสน ด้วย Blender (bpy)

  pip install bpy numpy
  python blender/build_pa_sak.py <โฟลเดอร์ปลายทาง> [--preview]

สิ่งที่มีหลักฐานรองรับ (ดู docs/reconstruction-pa-sak.md)
  - เจดีย์ก่ออิฐฉาบปูน ฐานสี่เหลี่ยม 15 x 15 ม. สูงราว 16 ม. เรือนธาตุมีจระนำ มียอดประธานหนึ่งและยอดมุมสี่
  - ชั้นล่างมีซุ้มด้านละเจ็ดช่อง ใหญ่สลับเล็ก (นับจากภาพถ่าย)
  - วิหารหน้าเจดีย์หันไปทิศตะวันออก 17 x 37 ม. มีมุขหน้าและเสาศิลาแลงฉาบปูนแปดต้น
สิ่งที่ผู้สร้างแบบสันนิษฐาน: ความสูงแต่ละชั้น (ประมาณจากภาพถ่าย) ระยะห่างระหว่างเจดีย์กับวิหาร
  ตำแหน่งเสา ผนัง และรูปทรงหลังคาวิหารทั้งหมด รูปยอดมุม และสีผิวปูน
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geometry import Mesh, antefix, box, circle, loft, lotus_base, noise3, plan
from lanna import arch_frame, arch_wall, around, gable, recess_band, ringed_spire, roof
from scene import bake_occlusion, export, materials, paint_plain, preview, to_object, tree

HALL_X0, HALL_X1, HALL_W = 11.5, 48.5, 8.5  # วิหาร 37 x 17 ม. อยู่ทางตะวันออกของเจดีย์
HALL_FLOOR = 1.0
COLUMNS = [(x, side * 4.3) for x in (18.5, 25.0, 31.5, 38.0) for side in (-1, 1)]
rng = np.random.default_rng(5)


# ---------- เจดีย์ ----------
SOCLE = [(0, 7.5), (0.45, 7.5), (0.45, 7.32), (0.95, 7.30), (0.95, 7.05), (1.30, 7.05), (1.30, 7.28), (1.62, 7.26), (1.62, 7.0), (2.0, 6.98), (2.0, 6.72), (2.32, 6.72), (2.32, 6.95), (2.62, 6.93), (2.62, 6.6), (2.95, 6.55)]
NICHES = [(-5.0, 0.72, 2.1), (-3.38, 1.0, 2.5), (-1.7, 0.72, 2.1), (0, 1.05, 2.6), (1.7, 0.72, 2.1), (3.38, 1.0, 2.5), (5.0, 0.72, 2.1)]
STOREY_Z, STOREY_TOP, STOREY_S = 2.95, 5.95, 6.05
TIERS = [(5.95, 6.45, 5.55), (6.45, 6.95, 4.75), (6.95, 7.40, 4.0), (7.40, 7.80, 3.25)]
CELLA = 1.95


def chedi_pa_sak(mesh, mat, spire_mat, worn):
    p = plan(0)
    wear = {"erode": {"amount": 0.16}, "max_edge": 0.5, "dz": 0.35} if worn else {}
    loft(mesh, mat, p, SOCLE, **({**wear, "erode": {"amount": 0.10}} if worn else {}))
    recess_band(mesh, mat, 7.27, 0.97, 0.32, 21, 0.24)
    recess_band(mesh, mat, 6.93, 2.02, 0.29, 27, 0.22)

    # ชั้นซุ้ม
    loft(mesh, mat, p, [(STOREY_Z, STOREY_S - 0.55), (STOREY_TOP, STOREY_S - 0.55)], cap=False)

    def storey(m):
        arch_wall(m, mat, STOREY_S, 0.55, STOREY_Z, STOREY_TOP - 0.25, NICHES)
        for c, w, h in NICHES:
            arch_frame(m, mat, STOREY_S, c, STOREY_Z, w, h, 0.13, 0.10)

    around(mesh, storey)
    lip = STOREY_S + (0.0 if worn else 0.16)
    loft(mesh, mat, p, [(STOREY_TOP - 0.25, lip), (STOREY_TOP, lip + (0 if worn else 0.06))], **wear)

    # ชั้นลดหลั่น
    for i, (z0, z1, s) in enumerate(TIERS):
        if worn:
            def top(x, y, z1=z1, i=i):
                q = np.c_[x + 9 * i, y, np.zeros(np.shape(x))]
                return z1 + 0.16 * noise3(q, 1.5) + 0.10 * noise3(q + 5, 0.5) - 0.02

            loft(mesh, mat, p, [(z0 - 0.2, s), (z1 + 0.2, s - 0.05)], erode={"amount": 0.30, "top": top}, max_edge=0.35, dz=0.2)
        else:
            loft(mesh, mat, p, lotus_base(z0, z1 - z0, s))

    # เรือนธาตุ
    q = plan(2, 0.10)
    z = 7.80
    loft(mesh, mat, q, [(z - 0.1, 2.75), (z + 0.22, 2.75), (z + 0.22, 2.62), (z + 0.42, 2.50), (z + 0.55, 2.35), (z + 0.80, 2.32), (z + 0.80, 2.42), (z + 0.95, 2.45), (z + 0.95, 2.2), (z + 1.10, 2.15)])
    z0, z1 = z + 1.10, z + 3.15
    loft(mesh, mat, p, [(z0, CELLA - 0.45), (z1, CELLA - 0.45)], cap=False)

    def cella(m):
        arch_wall(m, mat, CELLA, 0.45, z0, z1, [(0, 0.86, 1.75), (-1.16, 0.34, 1.35), (1.16, 0.34, 1.35)])
        arch_frame(m, mat, CELLA, 0, z0, 0.86, 1.75, 0.11, 0.16)
        arch_frame(m, mat, CELLA, 0, z0, 1.10, 1.95, 0.09, 0.09)
        for y in (-1.70, -0.78, 0.78, 1.70):
            box(m, mat, (CELLA, y - 0.11, z0), (CELLA + 0.10, y + 0.11, z1))
            box(m, mat, (CELLA, y - 0.16, z1 - 0.28), (CELLA + 0.16, y + 0.16, z1 - 0.06))
            box(m, mat, (CELLA, y - 0.16, z0), (CELLA + 0.16, y + 0.16, z0 + 0.22))

    around(mesh, cella)
    cornice = [(z1, 2.12), (z1 + 0.12, 2.16), (z1 + 0.12, 2.04), (z1 + 0.26, 2.06), (z1 + 0.42, 2.20), (z1 + 0.42, 2.26), (z1 + 0.58, 2.26), (z1 + 0.62, 1.8)]
    loft(mesh, mat, q, cornice)
    z = z1 + 0.62
    loft(mesh, mat, q, [(z, 1.72), (z + 0.10, 1.72), (z + 0.16, 1.52), (z + 0.55, 1.50), (z + 0.62, 1.62), (z + 0.74, 1.66), (z + 0.78, 1.35)])
    for sx in (-1, 1):  # ยอดมุม
        for sy in (-1, 1):
            c = (sx * 1.86, sy * 1.86)
            if worn:
                loft(mesh, mat, circle(12), [(z - 0.02, 0.34), (z + 0.26, 0.32), (z + 0.30, 0.22), (z + 0.48, 0.17)], center=c)
            else:
                loft(mesh, mat, circle(16), [(z - 0.04, 0.36), (z + 0.12, 0.36), (z + 0.16, 0.30), (z + 0.36, 0.29), (z + 0.50, 0.22), (z + 0.54, 0.16)], center=c)
                ringed_spire(mesh, spire_mat, z + 0.54, 1.15, 0.17, 6, c, 14)
    # องค์ระฆังและปล้องไฉน
    z += 0.78
    loft(mesh, mat, circle(28), [(z, 1.32), (z + 0.12, 1.34), (z + 0.16, 1.18), (z + 0.30, 1.16), (z + 0.36, 1.06), (z + 0.62, 0.98), (z + 0.80, 0.84), (z + 0.86, 0.70)])
    ringed_spire(mesh, spire_mat, z + 0.86, 16.0 - (z + 0.86), 0.68, 9 if not worn else 8)


# ---------- วิหาร ----------
def hall_base(mesh, mat, worn):
    x0, x1, w, h = HALL_X0, HALL_X1, HALL_W, HALL_FLOOR
    mid, half = (x0 + x1) / 2, (x1 - x0) / 2
    rect = np.array([(half, -w), (half, w), (-half, w), (-half, -w)], float) / w  # ครึ่งกว้างด้านแคบ = 1
    if worn:
        def top(x, y):
            q = np.c_[x, y, np.zeros(np.shape(x))]
            return h * 0.80 + 0.16 * noise3(q, 3.0) + 0.08 * noise3(q, 0.8)

        loft(mesh, mat, rect, [(-0.2, w), (0.3, w), (0.3, w - 0.18), (h + 0.4, w - 0.22)], center=(mid, 0), erode={"amount": 0.22, "top": top}, max_edge=0.55, dz=0.25)
    else:
        loft(mesh, mat, rect, [(0, w), (0.2, w), (0.24, w - 0.10), (0.42, w - 0.18), (0.78, w - 0.18), (0.86, w - 0.08), (h, w - 0.06)], center=(mid, 0))
        box(mesh, "paving", (x0 + 0.35, -w + 0.35, h - 0.05), (x1 - 0.35, w - 0.35, h + 0.02))
    for i in range(4):  # บันไดหน้าทิศตะวันออก
        box(mesh, mat, (x1 - 0.5, -2.0, -0.1), (x1 + 1.6 - 0.4 * i, 2.0, 0.22 * (i + 1) - (0.05 if worn else 0)))


def hall_present(mesh):
    hall_base(mesh, "ruin_brick", True)
    for i, c in enumerate(COLUMNS):
        h = [2.9, 2.2, 1.5, 3.1, 2.5, 1.1, 1.8, 2.6][i]

        def top(x, y, h=h, i=i):
            q = np.c_[x + 3 * i, y, np.zeros(np.shape(x))]
            return 0.7 + h + 0.22 * noise3(q, 0.5)

        loft(mesh, "ruin_brick", circle(18), [(0.6, 0.44), (0.7 + h + 0.5, 0.40)], center=c, erode={"amount": 0.07, "top": top}, dz=0.3)
    # แนวผนังเหลือเป็นช่วงเตี้ย
    for side in (-1, 1):
        for a, b, h in ((12.2, 19.5, 0.55), (21.5, 27.0, 0.35), (30.0, 36.5, 0.45)):
            n = 14
            for i in range(n):
                x = a + (b - a) * i / n
                t = h + 0.22 * math.sin(i * 1.7 + side) + rng.uniform(-0.08, 0.08)
                if t > 0.12:
                    box(mesh, "ruin_brick", (x, side * 7.6 - 0.35, 0.6), (x + (b - a) / n, side * 7.6 + 0.35, 0.78 + t))
    for i in range(8):
        t = 0.9 + 0.5 * math.sin(i * 1.3)
        box(mesh, "ruin_brick", (12.0, -6.4 + i * 1.6, 0.6), (12.8, -4.8 + i * 1.6, 0.78 + t))
    box(mesh, "ruin_brick", (13.6, -2.6, 0.6), (16.8, 2.6, 1.55))  # ฐานชุกชี


def hall_past(mesh):
    hall_base(mesh, "stucco", False)
    z = HALL_FLOOR
    for x, y in COLUMNS:
        loft(mesh, "stucco", circle(20), [(z, 0.60), (z + 0.25, 0.58), (z + 0.32, 0.46), (z + 5.0, 0.42), (z + 5.1, 0.55), (z + 5.4, 0.60)], center=(x, y))
        box(mesh, "red_wood", (x - 0.22, y - 0.22, z + 5.4), (x + 0.22, y + 0.22, 7.6))
    for side in (-1, 1):
        # ผนังเตี้ยด้านข้าง เสาไม้ และลูกกรง
        box(mesh, "stucco", (12.2, side * 7.6 - 0.28, z), (38.0, side * 7.6 + 0.28, z + 1.15))
        for x in np.arange(12.5, 46.6, 3.25):
            box(mesh, "red_wood", (x - 0.16, side * 7.6 - 0.16, z), (x + 0.16, side * 7.6 + 0.16, 4.45))
        for x in np.arange(13.0, 37.9, 0.42):
            box(mesh, "red_wood", (x - 0.05, side * 7.6 - 0.05, z + 1.1), (x + 0.05, side * 7.6 + 0.05, 4.2))
        box(mesh, "red_wood", (12.2, side * 7.6 - 0.17, 4.2), (46.6, side * 7.6 + 0.17, 4.5))
        box(mesh, "red_wood", (12.2, side * 4.3 - 0.18, 7.0), (45.9, side * 4.3 + 0.18, 7.35))
        box(mesh, "red_wood", (45.4, side * 4.0 - 0.24, z), (45.88, side * 4.0 + 0.24, 6.2))
        box(mesh, "red_wood", (39.0, side * 4.3 - 0.2, z), (39.4, side * 4.3 + 0.2, 7.0))
    box(mesh, "stucco", (12.0, -7.4, z), (12.6, 7.4, 4.5))
    box(mesh, "stucco", (12.0, -4.2, 4.5), (12.6, 4.2, 6.6))
    box(mesh, "stucco", (13.6, -2.6, z), (16.8, 2.6, z + 0.95))
    # หลังคาซ้อนลดระดับไปทางด้านหน้าและด้านหลัง
    for x0, x1, ridge, eave in ((16.2, 38.6, 13.0, 4.55), (11.2, 16.8, 12.2, 4.25), (38.0, 43.4, 12.2, 4.25), (42.8, 47.4, 11.3, 3.95)):
        scale = 1 - (13.0 - ridge) * 0.05
        knee, upper = roof(mesh, x0, x1, ridge, eave, 5.0 * scale, 9.4 * scale)
        ends = [x1 - 0.5] if x1 > 38 else [x0 + 0.5]
        for x in ends if x0 != 16.2 else (x0 + 0.5, x1 - 0.5):
            gable(mesh, x, knee, upper, 5.0 * scale * 0.97)
        tip = x1 if x1 > 38 else x0
        antefix(mesh, "red_wood", (tip, 0, ridge), (0, 1), 0.34, 1.15, 0.0)


# ---------- สภาพแวดล้อม ----------
def ground(mesh):
    n = 96
    r = np.r_[np.linspace(0, 60, 44), np.geomspace(63, 420, 26)]
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    v = np.vstack([np.c_[q * np.cos(a), q * np.sin(a), np.zeros(n)] for q in r])
    d = np.hypot(v[:, 0] - 18, v[:, 1])
    v[:, 2] = -0.05 + 0.25 * noise3(v, 14) * np.clip((d - 40) / 25, 0, 1)
    f = [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j)[::-1] for k in range(len(r) - 1) for j in range(n)]
    mesh.add("grass", v, f, v[:, :2])
    for x0, x1, w, z in ((-9.6, 11.3, 9.6, 0.02), (48.4, 95.0, 1.8, 0.03)):  # ลานรอบเจดีย์ และทางเข้าทิศตะวันออก
        q = np.array([[x0, -w, z], [x1, -w, z], [x1, w, z], [x0, w, z]])
        mesh.add("paving", q, [(0, 1, 2, 3)], q[:, :2])


TREES = [(-17, 9), (-14, 20), (3, 23), (-26, 17), (18, 21), (34, 20), (52, 17), (66, 11), (-8, 33), (24, 34), (46, 32), (-34, 4), (72, 28), (58, 14), (-34, -8), (62, -34)]


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "build"
    os.makedirs(out, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats = materials()
    groups = {}
    m = Mesh()
    chedi_pa_sak(m, "ruin_brick", "ruin_brick", worn=True)
    hall_present(m)
    groups["current"] = to_object("current", m, mats)
    m = Mesh()
    chedi_pa_sak(m, "stucco", "stucco", worn=False)
    hall_past(m)
    groups["lanna"] = to_object("lanna", m, mats)
    m = Mesh()
    ground(m)
    groups["site"] = to_object("site", m, mats)

    for name, objs in groups.items():
        tris = sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons)
        print(f"{name}: {tris} tris", flush=True)
        if name == "site":
            continue
        for other, items in groups.items():
            for o in items:
                o.hide_render = other not in (name, "site")
        bake_occlusion(objs)

    paint_plain(groups["site"])
    kinds = [to_object(f"tree{i}", tree(i + 3, h), mats) for i, h in enumerate((17, 14, 20))]
    spots = list(TREES)
    ring = np.random.default_rng(4)
    for i in range(70):  # แนวป่ารอบวัด เว้นช่องหน้ากล้องเริ่มต้นด้านทิศตะวันตกเฉียงใต้
        a, r = 2 * math.pi * (i + ring.uniform(-0.4, 0.4)) / 70, ring.uniform(75, 150)
        x, y = 18 + r * math.cos(a), r * math.sin(a)
        if abs(math.remainder(a + 2.1, 2 * math.pi)) > 0.55 and not (abs(y) < 5 and x > 40):
            spots.append((x, y))
    for i, (x, y) in enumerate(spots):
        for src in kinds[i % 3]:
            o = src if i < 3 else bpy.data.objects.new(f"{src.name}_{i}", src.data)
            if i >= 3:
                bpy.context.collection.objects.link(o)
            groups["site"].append(o)
            o.location, o.rotation_euler = (x, y, 0), (0, 0, i * 2.4)
            o.scale = (0.8 + 0.3 * ((i * 37) % 10) / 10,) * 3

    if "--preview" in sys.argv:
        for name in ("current", "lanna"):
            preview(os.path.join(out, f"{name}.png"), groups[name] + groups["site"], (-16, -42, 9), (12, 0, 5))
        preview(os.path.join(out, "detail_current.png"), groups["current"] + groups["site"], (13, -19, 3.5), (0, 0, 6.8))
        preview(os.path.join(out, "detail_lanna.png"), groups["lanna"] + groups["site"], (9, -19, 9), (1, 0, 8))
        preview(os.path.join(out, "front_lanna.png"), groups["lanna"] + groups["site"], (74, -20, 7), (42, 0, 5))
    for name, objs in groups.items():
        export(os.path.join(out, f"pa-sak-{name}.glb"), objs)


if __name__ == "__main__":
    main()
