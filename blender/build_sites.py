"""
สร้างแบบจำลองสถานที่ขนาดเล็กและกลางด้วย Blender (bpy)

  pip install bpy numpy
  python blender/build_sites.py <ชื่อสถานที่> <โฟลเดอร์ปลายทาง> [--preview]

ชื่อสถานที่ดูได้จาก SITES ท้ายไฟล์ หน่วยเป็นเมตร ทิศตะวันออกคือ +X ทิศเหนือคือ +Y
ค่าใดมาจากเอกสารและค่าใดเป็นข้อสันนิษฐาน ดู docs/reconstruction-sites.md
"""
import math
import os
import sys
from dataclasses import dataclass, field

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geometry import Mesh, antefix, box, circle, loft, lotus_base, noise3, plan
from lanna import arch_frame, arch_wall, around, gable, ringed_spire, roof
from scene import bake_occlusion, export, materials, paint_plain, preview, to_object, tree

OCTAGON = np.array([(math.cos(a), math.sin(a)) for a in np.arange(8) * math.pi / 4 + math.pi / 8]) / math.cos(math.pi / 8)
SQUARE = plan(0)


# ---------- ชิ้นส่วน ----------
def moulded(z, h, s0, s1=None, steps=3):
    """ชั้นบัวซ้อน จากครึ่งกว้าง s0 ไป s1"""
    s1 = s0 if s1 is None else s1
    out = []
    for i in range(steps):
        a, d = z + h * i / steps, h / steps
        s = s0 + (s1 - s0) * i / steps
        n = s0 + (s1 - s0) * (i + 1) / steps
        out += [(a, s), (a + d * 0.22, s), (a + d * 0.26, s * 0.965), (a + d * 0.70, (s * 0.955 + n * 0.965) / 2), (a + d * 0.78, n * 0.985), (a + d, n)]
    return out


def ring_tiers(mesh, mat, poly, z, h, s0, s1, count):
    """มาลัยเถา: ชั้นวงแหวนใหญ่ซ้อนลดหลั่นรับองค์ระฆัง"""
    for i in range(count):
        a, d = z + h * i / count, h / count
        s = s0 + (s1 - s0) * i / max(count - 1, 1)
        prof = [(a, s * 0.90), (a + d * 0.10, s * 0.97), (a + d * 0.24, s), (a + d * 0.40, s * 0.985), (a + d * 0.52, s * 0.92), (a + d * 0.60, s * 0.86), (a + d * 0.86, s * 0.84), (a + d, s * 0.88)]
        loft(mesh, mat, poly, prof)


def bell(mesh, mat, poly, z, h, s, top=0.52):
    prof = [(0, 1.06), (0.06, 1.08), (0.10, 0.99), (0.22, 0.96), (0.42, 0.90), (0.62, 0.82), (0.80, 0.70), (0.93, top * 1.12), (1.0, top)]
    loft(mesh, mat, poly, [(z + h * a, s * b) for a, b in prof])


def chatra(mesh, z, h, r, mat="gold"):
    """ฉัตรซ้อนชั้นบนก้านเรียว"""
    loft(mesh, mat, circle(8), [(z, r * 0.16), (z + h, 0.012)])
    for i in range(5):
        a, s = z + h * (0.30 + i * 0.13), r * (1 - i * 0.17)
        loft(mesh, mat, circle(14), [(a, s), (a + h * 0.035, s * 0.94), (a + h * 0.085, s * 0.16)])


def balustrade(mesh, mat, s, z, h=0.9):
    def side(m):
        box(m, mat, (s - 0.10, -s, z + h - 0.12), (s + 0.10, s - 0.10, z + h))
        for y in np.arange(-s, s - 0.1, 0.42):
            box(m, mat, (s - 0.05, y, z), (s + 0.05, y + 0.12, z + h - 0.1))

    around(mesh, side)


def viharn(mesh, x0, x1, w, ridge, eave, floor=0.8, wall="stucco", closed=True, base="stucco", tiers=2, turn=0.0, move=(0, 0, 0)):
    """วิหารทรงล้านนา หันหน้าไปทาง +X หลังคาลดชั้นหน้าและหลัง"""
    m = Mesh()
    L = x1 - x0
    mid, half = (x0 + x1) / 2, L / 2
    rect = np.array([(half, -w), (half, w), (-half, w), (-half, -w)], float) / w
    loft(m, base, rect, [(0, w), (floor * 0.22, w), (floor * 0.26, w * 0.985), (floor * 0.8, w * 0.98), (floor * 0.88, w * 0.992), (floor, w * 0.992)], center=(mid, 0))
    for i in range(4):
        box(m, base, (x1 - 0.3, -w * 0.24, -0.05), (x1 + 1.4 - 0.36 * i, w * 0.24, floor * 0.25 * (i + 1)))
    wy, porch = w * 0.88, x1 - L * 0.16
    wall_top = eave + 0.10  # ผนังรับชายคา ต้องไม่ทะลุหลังคาส่วนที่ลดชั้น
    end_top, end_mid = eave - 0.20, eave + (ridge - eave) * 0.40 - 1.15
    for side in (-1, 1):
        lo, hi = side * wy - 0.18, side * wy + 0.18
        if closed:
            box(m, wall, (x0 + 0.6, lo, floor), (porch, hi, wall_top))
            for x in np.arange(x0 + 2.2, porch - 1.2, max(2.4, L / 11)):
                box(m, "red_wood", (x - 0.42, min(side * wy, side * (wy + 0.24)), floor + 0.9), (x + 0.42, max(side * wy, side * (wy + 0.24)), floor + 0.9 + (wall_top - floor) * 0.42))
        else:
            box(m, wall, (x0 + 0.6, lo, floor), (porch, hi, floor + 0.9))
        for x in np.arange(x0 + 0.8, x1 - 0.4, max(2.4, L / 11)):
            box(m, "red_wood", (x - 0.15, side * (wy + 0.05) - 0.15, floor), (x + 0.15, side * (wy + 0.05) + 0.15, wall_top))
        for x in np.arange(x0 + 2.0, x1 - 0.8, max(3.2, L / 8)):
            box(m, "red_wood", (x - 0.2, side * w * 0.46 - 0.2, floor), (x + 0.2, side * w * 0.46 + 0.2, eave + (ridge - eave) * 0.42 - 0.95 * (tiers - 1)))
    box(m, wall, (x0 + 0.5, -wy, floor), (x0 + 0.85, wy, end_top))
    box(m, wall, (x0 + 0.5, -w * 0.5, end_top), (x0 + 0.85, w * 0.5, end_mid))
    if closed:
        for side in (-1, 1):
            box(m, wall, (porch - 0.35, min(side * 1.1, side * wy), floor), (porch, max(side * 1.1, side * wy), end_top))
        box(m, "red_wood", (porch - 0.25, -1.1, floor), (porch - 0.1, 1.1, end_top))
        box(m, wall, (porch - 0.35, -w * 0.5, end_top), (porch, w * 0.5, end_mid))
    sections = [(x0 + L * 0.14, x1 - L * 0.20 * (tiers - 1), 0.0), (x0 - 0.6, x0 + L * 0.17, 0.75)]
    for i in range(tiers - 1):
        sections.append((x1 - L * 0.20 * (tiers - 1 - i) - 0.6, x1 - L * 0.20 * (tiers - 2 - i) + 0.7, 0.75 * (i + 1)))
    for a, b, drop in sections:
        k = 1 - drop * 0.045
        knee, upper = roof(m, a, b, ridge - drop, eave - drop * 0.35, w * 0.56 * k, w * 1.10 * k)
        ends = (a + 0.45, b - 0.45) if drop == 0 else ((a + 0.45,) if a < x0 else (b - 0.45,))
        for x in ends:
            gable(m, x, knee, upper, w * 0.56 * k * 0.97)
            antefix(m, "red_wood", (a if x < mid else b, 0, ridge - drop), (0, 1), 0.30, 1.0, 0.0)
    mesh.merge(m, turn=turn, move=move)


def columns(mesh, mat, xs, ys, r, h, worn, z=0.0, seed=1):
    g = np.random.default_rng(seed)
    for x in xs:
        for y in ys:
            if not worn:
                loft(mesh, mat, circle(16), [(z, r * 1.3), (z + 0.3, r * 1.28), (z + 0.36, r), (z + h - 0.5, r * 0.94), (z + h - 0.4, r * 1.25), (z + h, r * 1.3)], center=(x, y))
                continue
            t = h * g.uniform(0.25, 1.0)
            loft(mesh, mat, circle(12), [(z - 0.1, r), (z + t, r * 0.93)], center=(x, y), erode={"amount": 0.06}, dz=0.5)


def worn_block(mesh, mat, poly, prof, top=None, center=(0, 0), amount=0.25, max_edge=0.7, dz=0.4, rough=0.25):
    e = {"amount": amount}
    if top is not None:
        def surface(x, y):
            q = np.c_[x, y, np.full(np.shape(x), top)]
            return top + rough * noise3(q, 2.4) + rough * 0.5 * noise3(q + 7, 0.8)

        e["top"] = surface
    loft(mesh, mat, poly, prof, center=center, erode=e, max_edge=max_edge, dz=dz)


def rubble(mesh, mat, n, cx, cy, r0, r1, seed=3):
    g = np.random.default_rng(seed)
    for _ in range(n):
        r, a = g.uniform(r0, r1), g.uniform(0, 2 * math.pi)
        s = g.uniform(0.10, 0.34) * np.array([1.5, 1, 0.7])
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        box(mesh, mat, (x - s[0], y - s[1], -0.05), (x + s[0], y + s[1], s[2]), g.uniform(0, math.pi), (x, y))


# ---------- วัดพระธาตุเจดีย์หลวง เชียงแสน: สูงราว 35.5 ม. ฐานแปดเหลี่ยมด้านละราว 9.5 ม. ----------
def chedi_luang(mesh, worn):
    mat = "ruin_brick" if worn else "stucco"
    lower = [(0, 13.6), (1.5, 13.5), (1.5, 12.9), (2.6, 12.8)]
    z, s = 2.6, 11.6
    for i in range(9):
        lower += [(z, s), (z + 1.15, s - 0.10), (z + 1.15, s - 0.30), (z + 1.55, s - 0.46)]
        z, s = z + 1.55, s - 0.64
    drums = [(z, 5.6, 5.1, 3.3), (z + 3.3, 4.4, 4.0, 3.1), (z + 6.4, 3.4, 3.0, 2.7)]
    if worn:
        loft(mesh, mat, OCTAGON, lower, erode={"amount": 0.42}, max_edge=0.9, dz=0.55)
    else:
        loft(mesh, mat, OCTAGON, lower)
    for a, s0, s1, h in drums:
        prof = moulded(a, h, s0, s1, 2)
        if worn:
            loft(mesh, mat, OCTAGON, prof, erode={"amount": 0.26}, max_edge=0.6, dz=0.4)
        else:
            loft(mesh, mat, OCTAGON, prof)
    z += 9.1
    if worn:
        loft(mesh, mat, circle(24), [(z, 2.9), (z + 0.9, 2.7), (z + 1.6, 2.1)], erode={"amount": 0.15}, max_edge=0.5, dz=0.3)
    else:
        bell(mesh, mat, circle(28), z, 1.7, 2.7, 0.75)
    z += 1.6
    loft(mesh, "stucco", OCTAGON, [(z, 1.75), (z + 0.25, 1.75), (z + 0.3, 1.5), (z + 1.7, 1.35), (z + 1.8, 1.55), (z + 2.1, 1.5)])
    around(mesh, lambda m: arch_frame(m, "stucco", 1.40, 0, z + 0.4, 0.55, 1.15, 0.12, 0.14))
    ringed_spire(mesh, "stucco", z + 2.1, 35.5 - z - 2.1, 1.25, 9)


def chedi_luang_now(mesh):
    chedi_luang(mesh, True)
    viharn(mesh, 19, 50, 8.4, 13.2, 4.7, floor=1.1, wall="ruin_brick", closed=False, base="ruin_brick")
    rubble(mesh, "ruin_brick", 40, 0, 0, 14.6, 19)


def chedi_luang_past(mesh):
    chedi_luang(mesh, False)
    viharn(mesh, 19, 50, 8.4, 13.2, 4.7, floor=1.1)


# ---------- กำแพงเมืองเชียงแสน: สูง 4-5 ม. คูกว้าง 11-18 ม. ----------
WALL_LEN, GATE = 62.0, 3.2


def city_wall(mesh, worn):
    for side in (-1, 1):
        lo, hi = GATE, WALL_LEN
        n = int((hi - lo) / 0.8)
        x = np.linspace(lo, hi, n + 1) * side
        if side < 0:
            x = x[::-1]
        if worn:
            q = np.c_[x, np.full(n + 1, 4.0 * side), np.zeros(n + 1)]
            top = np.clip(4.1 + 0.8 * noise3(q, 9) + 0.35 * noise3(q, 1.8), 2.2, 5.0)
            near = np.clip((np.abs(x) - GATE) / 5, 0, 1)
            top *= 0.55 + 0.45 * near
            wob = 0.22 * noise3(q + 5, 1.5)
            rows = [(-2.5 - wob, 0 * top - 0.2), (-2.15 - wob * 1.4, top * 0.45), (-1.15 - wob, top * 0.97), (0.2, top + 0.12), (1.5 + wob, top * 0.95), (2.6 + wob, top * 0.4), (3.2, 0 * top - 0.2)]
        else:
            top = np.full(n + 1, 5.0)
            rows = [(-2.4 + 0 * x, 0 * top - 0.2), (-2.4 + 0 * x, 0 * top + 0.5), (-2.1 + 0 * x, 0 * top + 0.55), (-1.6 + 0 * x, top - 0.45), (-1.8 + 0 * x, top - 0.40), (-1.8 + 0 * x, top), (1.5 + 0 * x, top), (1.9 + 0 * x, 0 * top - 0.2)]
        rows = [(np.broadcast_to(y, x.shape), z) for y, z in rows]
        v = np.vstack([np.c_[x, y, z] for y, z in rows])
        d, uv = np.zeros(n + 1), []
        for i, (y, z) in enumerate(rows):
            if i:
                d = d + np.hypot(y - rows[i - 1][0], z - rows[i - 1][1])
            uv.append(np.c_[x, d])
        k = n + 1
        f = [(r * k + j, r * k + j + 1, (r + 1) * k + j + 1, (r + 1) * k + j) for r in range(len(rows) - 1) for j in range(n)]
        mesh.add("ruin_brick", v, f, np.vstack(uv))
        for e in (0, n):  # หน้าตัดปลายกำแพง
            pts = [(x[e], float(y[e]), float(z[e])) for y, z in rows]
            mesh.add("ruin_brick", pts, [tuple(range(len(pts)))], [(p[1], p[2]) for p in pts])


def city_now(mesh):
    city_wall(mesh, True)
    rubble(mesh, "ruin_brick", 45, 0, -5, 3, 9)


def city_past(mesh):
    city_wall(mesh, False)
    for side in (-1, 1):  # เสาอิฐข้างประตู
        loft(mesh, "ruin_brick", SQUARE, [(-0.2, 1.9), (0.5, 1.9), (0.5, 1.7), (5.2, 1.6), (5.2, 1.85), (5.7, 1.85), (5.9, 1.5)], center=(side * (GATE + 1.2), -0.2))
        m = Mesh()  # บานประตูไม้เปิดเข้าด้านใน
        for i in range(6):
            box(m, "red_wood", (0.02 + i * 0.40, -0.09, 0.15), (0.40 + i * 0.40, 0.09, 4.3))
        for z in (0.9, 2.3, 3.7):
            box(m, "red_wood", (0, -0.15, z), (2.4, 0.15, z + 0.22))
        mesh.merge(m, turn=-math.pi / 2 + side * 0.25, move=(side * (GATE - 0.55), -0.5, 0))
    box(mesh, "red_wood", (-GATE - 0.4, -0.5, 4.5), (GATE + 0.4, 0.4, 5.0))
    for y in np.arange(4.4, 24.5, 0.5):  # สะพานไม้ข้ามคู
        box(mesh, "red_wood", (-2.1, y, 0.62), (2.1, y + 0.44, 0.76))
    for side in (-1, 1):
        box(mesh, "red_wood", (side * 1.8 - 0.14, 4.2, 0.30), (side * 1.8 + 0.14, 25, 0.62))
        for y in np.arange(5, 25, 3.2):
            box(mesh, "red_wood", (side * 2.0 - 0.12, y, -0.3), (side * 2.0 + 0.12, y + 0.24, 1.75))
        box(mesh, "red_wood", (side * 2.0 - 0.07, 5, 1.45), (side * 2.0 + 0.07, 24.9, 1.6))


# ---------- วัดพระธาตุจอมกิตติ: สูง 13 ม. ฐานกว้างราว 6 ม. ----------
def chom_kitti(mesh, now):
    body, crown = ("ruin_brick", "gold") if now else ("stucco", "stucco")
    p = plan(2, 0.10)
    worn = {"erode": {"amount": 0.10}, "max_edge": 0.4, "dz": 0.3} if now else {}
    loft(mesh, body, SQUARE, [(0, 4.2), (0.35, 4.2), (0.35, 3.9), (0.7, 3.85)], **worn)
    loft(mesh, body, p, [(0.7, 3.2), (0.95, 3.2), (0.98, 2.95), (1.35, 2.85), (1.4, 2.65), (1.75, 2.6), (1.8, 2.45), (2.0, 2.45)], **worn)
    z0, z1 = 2.0, 5.0
    loft(mesh, body, SQUARE, [(z0, 1.62), (z1, 1.62)], cap=False)

    def side(m):
        arch_wall(m, body, 2.02, 0.40, z0, z1, [(0, 0.80, 2.2)])
        arch_frame(m, body, 2.02, 0, z0, 0.80, 2.2, 0.16, 0.16)
        for y in (-1.80, -1.15, 1.15, 1.80):
            box(m, body, (2.0, y - 0.17, z0), (2.14, y + 0.17, z1))

    around(mesh, side)
    loft(mesh, body, p, [(z1, 2.15), (z1 + 0.12, 2.22), (z1 + 0.14, 2.05), (z1 + 0.3, 2.25), (z1 + 0.42, 2.32)])
    z = z1 + 0.42
    loft(mesh, crown, p, [(z, 2.36), (z + 0.08, 2.36), (z + 0.38, 1.70), (z + 0.45, 1.55)])
    ring_tiers(mesh, crown, circle(20), z + 0.42, 2.7, 1.42, 0.98, 4)
    bell(mesh, crown, circle(24), z + 3.12, 1.15, 0.80)
    loft(mesh, crown, plan(1, 0.12), [(z + 4.27, 0.42), (z + 4.4, 0.46), (z + 4.42, 0.36), (z + 4.62, 0.36), (z + 4.72, 0.45), (z + 4.8, 0.45)])
    ringed_spire(mesh, crown, z + 4.8, 13.0 - z - 4.8 - (0.9 if now else 0), 0.40, 9)
    if now:
        chatra(mesh, 11.9, 1.1, 0.24)


def chom_kitti_now(mesh):
    chom_kitti(mesh, True)
    viharn(mesh, 0, 15, 4.4, 8.0, 3.4, turn=-math.pi / 2, move=(12.5, 8, 0))


# ---------- วัดพระธาตุดอยตุง: เจดีย์คู่ ----------
PAIR = [(0, 2.9, 1.0), (0, -2.9, 0.84)]  # (x, y, ขนาด)


def doi_tung_terrace(mesh, mat="stucco"):
    loft(mesh, mat, SQUARE, [(0, 6.9), (0.25, 6.9), (0.3, 6.7), (0.75, 6.7), (0.8, 6.85), (1.0, 6.85)])


def twin(mesh, k, c, body, crown, finial):
    """เจดีย์ทรงระฆังแปดเหลี่ยมองค์เล็ก สูงราว 5 ม. ไม่รวมฉัตร"""
    m = Mesh()
    loft(m, body, plan(2, 0.10), [(0, 1.60), (0.22, 1.60), (0.24, 1.48), (0.42, 1.42), (0.46, 1.52), (0.60, 1.52)])
    loft(m, crown, OCTAGON, [(0.60, 1.36), (0.95, 1.34), (1.0, 1.42), (1.12, 1.42), (1.16, 1.28), (1.42, 1.24), (1.46, 1.32), (1.58, 1.28)])
    loft(m, crown, OCTAGON, [(1.58, 1.18), (1.70, 1.15), (1.95, 0.98), (2.25, 0.84), (2.55, 0.74), (2.72, 0.62), (2.80, 0.48)])
    loft(m, crown, OCTAGON, [(2.80, 0.40), (2.84, 0.48), (2.96, 0.48), (3.0, 0.38), (3.12, 0.38), (3.16, 0.46), (3.26, 0.44)])
    ringed_spire(m, crown, 3.26, 1.74, 0.31, 8, sides=16)
    if finial:
        chatra(m, 4.75, 1.65, 0.20)
    mesh.merge(m, move=(c[0], c[1], 1.0), scale=1.0) if k == 1 else mesh.merge(_scaled(m, k), move=(c[0], c[1], 1.0))


def _scaled(mesh, k):
    out = Mesh()
    for mat, p in mesh.parts.items():
        out.add(mat, np.vstack(p["v"]) * k, p["f"], np.vstack(p["uv"]) * k)
    return out


def doi_tung_now(mesh):
    doi_tung_terrace(mesh)
    balustrade(mesh, "gold", 6.5, 1.0, 0.8)
    for x, y, k in PAIR:
        twin(mesh, k, (x, y), "gold", "gold", True)
    viharn(mesh, -26, -10, 4.8, 8.4, 3.5)


def doi_tung_1927(mesh):
    doi_tung_terrace(mesh)
    for x, y, k in PAIR:
        twin(mesh, k, (x, y), "stucco", "stucco", False)


def doi_tung_1973(mesh):
    """องค์ครอบทรงปราสาท ฐานย่อมุม จระนำสี่ทิศต่อองค์ ฉัตรสี่มุม"""
    doi_tung_terrace(mesh)
    balustrade(mesh, "stucco", 6.5, 1.0, 0.8)
    p = plan(3, 0.085)
    for x, y, k in PAIR:
        m = Mesh()
        loft(m, "gold", p, lotus_base(0, 0.7, 2.7))
        loft(m, "gold", p, lotus_base(0.7, 0.6, 2.35))
        loft(m, "gold", SQUARE, [(1.3, 1.62), (3.4, 1.62)], cap=False)

        def side(q):
            arch_wall(q, "gold", 1.90, 0.28, 1.3, 3.4, [(0, 1.0, 1.75)])
            arch_frame(q, "gold", 1.90, 0, 1.3, 1.0, 1.75, 0.16, 0.16)

        around(m, side)
        loft(m, "gold", p, [(3.4, 2.05), (3.5, 2.12), (3.55, 1.95), (3.7, 2.15), (3.85, 2.15), (3.9, 1.6)])
        loft(m, "gold", OCTAGON, moulded(3.9, 0.6, 1.4, 1.1, 2))
        bell(m, "gold", circle(24), 4.5, 0.85, 0.85)
        ringed_spire(m, "gold", 5.35, 1.7, 0.36, 8, sides=16)
        chatra(m, 6.8, 1.0, 0.2)
        mesh.merge(_scaled(m, 0.80 * k + 0.12), move=(x, y, 1.0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            m = Mesh()
            loft(m, "stucco", SQUARE, [(0, 0.4), (0.5, 0.4), (0.55, 0.28), (0.7, 0.28)])
            chatra(m, 0.7, 4.2, 0.75)
            mesh.merge(m, move=(sx * 5.7, sy * 5.7, 1.0))
    viharn(mesh, -26, -10, 4.8, 8.4, 3.5)


# ---------- วัดพระแก้ว เชียงราย: ฐานแปดเหลี่ยมด้านละ 5.20 ม. ----------
def phra_kaew_chedi(mesh, mat, base, finial):
    a = 5.20 / 2 / math.tan(math.pi / 8)
    loft(mesh, base, OCTAGON, [(0, a), (0.5, a), (0.55, a * 0.95), (1.1, a * 0.94), (1.2, a * 0.97), (1.5, a * 0.97)])
    loft(mesh, mat, OCTAGON, moulded(1.5, 4.6, a * 0.88, a * 0.76, 4))
    loft(mesh, mat, OCTAGON, moulded(6.1, 5.0, a * 0.70, a * 0.36, 5))
    bell(mesh, mat, circle(28), 11.1, 2.4, a * 0.31, 0.45)
    loft(mesh, mat, plan(1, 0.12), [(13.5, 0.85), (13.7, 0.92), (13.75, 0.74), (14.1, 0.74), (14.25, 0.9), (14.4, 0.9)])
    ringed_spire(mesh, mat, 14.4, 5.6 if not finial else 4.8, 0.74, 11)
    if finial:
        chatra(mesh, 18.6, 2.6, 0.42)


def phra_kaew_now(mesh):
    phra_kaew_chedi(mesh, "gold", "gold", True)
    viharn(mesh, 11, 33, 5.4, 10.6, 3.2, floor=1.3)


def phra_kaew_past(mesh):
    phra_kaew_chedi(mesh, "stucco", "ruin_brick", False)
    viharn(mesh, 11, 29, 4.8, 9.0, 3.1, closed=False)


# ---------- วัดพระสิงห์ เชียงราย ----------
def phra_sing_now(mesh):
    viharn(mesh, -18, 12, 7.0, 13.0, 5.2, floor=1.4, move=(0, -8.5, 0))  # อุโบสถ
    viharn(mesh, -7, 12, 4.7, 10.2, 3.9, floor=1.3, tiers=3, move=(3, 8.5, 0))  # วิหารแก้ว


def phra_sing_past(mesh):
    viharn(mesh, -4, 16, 5.2, 9.6, 3.2, closed=False)
    m = Mesh()
    loft(m, "stucco", SQUARE, lotus_base(0, 1.4, 3.6))
    loft(m, "stucco", plan(2, 0.10), lotus_base(1.4, 1.8, 3.0))
    loft(m, "stucco", OCTAGON, moulded(3.2, 1.6, 2.3, 1.8, 2))
    ring_tiers(m, "stucco", circle(20), 4.8, 1.6, 1.7, 1.35, 3)
    bell(m, "stucco", circle(24), 6.4, 1.7, 1.15)
    ringed_spire(m, "stucco", 8.1, 3.4, 0.55, 9)
    mesh.merge(m, move=(-11, 0, 0))


# ---------- วัดพระธาตุดอยจอมทอง ----------
def chom_thong(mesh, now):
    top = "gold" if now else "stucco"
    loft(mesh, "stucco", SQUARE, [(0, 4.6), (0.3, 4.6), (0.35, 4.4), (0.7, 4.3), (0.75, 4.05), (1.1, 3.95), (1.15, 3.7), (1.5, 3.6)])
    loft(mesh, "stucco", OCTAGON, moulded(1.5, 4.0, 2.9, 2.75, 5))
    loft(mesh, top, OCTAGON, [(5.5, 2.95), (5.6, 3.0), (5.95, 2.45), (6.05, 2.35)])
    for i in range(4):
        s = 2.15 - i * 0.36
        loft(mesh, top, OCTAGON, moulded(6.05 + i * 0.72, 0.72, s, s - 0.18, 1))
    bell(mesh, top, OCTAGON, 8.93, 0.95, 0.80, 0.6)
    ringed_spire(mesh, top, 9.88, 3.2, 0.42, 9)
    if now:
        chatra(mesh, 12.6, 1.6, 0.30)


def chom_thong_now(mesh):
    chom_thong(mesh, True)
    viharn(mesh, -26, -9, 5.0, 9.2, 3.7)


def chom_thong_past(mesh):
    m = Mesh()
    chom_thong(m, False)
    mesh.merge(_scaled(m, 0.72))


# ---------- วัดมหาธาตุ สุโขทัย ----------
def lotus_bud(mesh, worn):
    mat = "ruin_brick" if worn else "stucco"
    low = "laterite" if worn else "stucco"
    p = plan(2, 0.10)
    w = {"erode": {"amount": 0.16}, "max_edge": 0.5, "dz": 0.4} if worn else {}
    z = 1.8
    loft(mesh, low, p, lotus_base(z, 2.4, 5.2), **w)
    loft(mesh, low, p, lotus_base(z + 2.4, 2.2, 4.5), **w)
    loft(mesh, mat, p, [(z + 4.6, 3.6), (z + 4.9, 3.6), (z + 5.0, 3.35), (z + 7.6, 3.25), (z + 7.8, 3.5), (z + 8.1, 3.65), (z + 8.4, 3.65)], **w)
    for i, s in enumerate((3.0, 2.45, 1.95)):
        loft(mesh, mat, p, lotus_base(z + 8.4 + i * 1.05, 1.05, s))
    z += 11.55
    q = plan(3, 0.10)
    loft(mesh, mat, q, [(z, 1.5), (z + 0.3, 1.5), (z + 0.4, 1.25), (z + 3.6, 1.10), (z + 3.75, 1.28), (z + 4.1, 1.35), (z + 4.15, 1.0)])

    def leaf(m):
        arch_frame(m, mat, 1.12, 0, z + 0.8, 0.55, 1.8, 0.13, 0.14)
        antefix(m, mat, (1.18, 0, z + 4.1), (1, 0), 0.8, 0.9)

    around(mesh, leaf)
    z += 4.15
    loft(mesh, mat, circle(24), [(z, 0.80), (z + 0.2, 1.02), (z + 0.7, 1.22), (z + 1.15, 1.20), (z + 1.7, 0.95), (z + 2.2, 0.62), (z + 2.5, 0.42)])
    ringed_spire(mesh, mat, z + 2.45, 3.6, 0.40, 9)


def satellite(kind, worn, seed):
    """เจดีย์ทิศ: มุม = ทรงปราสาทยอดระฆังแบบหริภุญไชย-ล้านนา, กลางด้าน = ทรงปราสาทแบบสุโขทัย"""
    m = Mesh()
    mat = "ruin_brick" if worn else "stucco"
    p = plan(1, 0.12)
    w = {"erode": {"amount": 0.13}, "max_edge": 0.45, "dz": 0.35} if worn else {}
    loft(m, mat, p, lotus_base(0, 1.7, 2.1), **w)
    loft(m, mat, SQUARE, [(1.7, 1.25), (4.9, 1.25)], cap=False)

    def side(q):
        arch_wall(q, mat, 1.60, 0.35, 1.7, 4.9, [(0, 1.0, 2.4)])
        arch_frame(q, mat, 1.60, 0, 1.7, 1.0, 2.4, 0.18, 0.16)

    around(m, side)
    loft(m, mat, p, [(4.9, 1.75), (5.05, 1.82), (5.1, 1.65), (5.3, 1.85), (5.45, 1.85), (5.5, 1.5)], **w)
    if kind == "corner":
        loft(m, mat, p, lotus_base(5.5, 0.9, 1.35))
        bell(m, mat, circle(20), 6.4, 1.3, 0.85)
        ringed_spire(m, mat, 7.7, 3.0 if not worn else 2.6, 0.42, 8, sides=16)
    else:
        prof = []
        for i in range(4):
            s = 1.55 - i * 0.24
            prof += moulded(5.5 + i * 0.85, 0.85, s, s - 0.2, 1)
        if worn:
            worn_block(m, mat, p, prof, 7.6 + 0.5 * math.sin(seed * 2.1), amount=0.18, max_edge=0.45, dz=0.3)
        else:
            loft(m, mat, p, prof)
            ringed_spire(m, mat, 8.9, 1.8, 0.45, 6, sides=16)
    return m


def attharot(mesh, y, worn):
    """มณฑปพระอัฏฐารส ขนาบสองข้างเจดีย์ประธาน พระพุทธรูปสูงราว 18 ศอก (9 ม.) ไม่ได้จำลองไว้"""
    mat = "ruin_brick" if worn else "stucco"
    m = Mesh()
    base = [(0, 5.0), (0.4, 5.0), (0.4, 4.8), (1.8, 4.7), (1.8, 4.5), (2.2, 4.4)]
    if worn:
        loft(m, "ruin_brick", SQUARE, base, erode={"amount": 0.25}, max_edge=0.7, dz=0.4)
    else:
        loft(m, mat, SQUARE, base)
    h = 10.4 if worn else 11.6
    for k in range(1, 4):  # ผนังสามด้าน
        q = Mesh()
        box(q, mat, (2.7, -3.8, 2.2), (3.8, 2.7, h - (0.5 * k if worn else 0)))
        m.merge(q, turn=k * math.pi / 2)
    for side in (-1, 1):  # ด้านหน้าทิศตะวันออกเปิดเป็นช่องสูง
        lo, hi = sorted((side * 1.35, side * 3.8))
        box(m, mat, (2.72, lo, 2.2), (3.82, hi, h - (0.9 if worn else 0)))
    if not worn:
        box(m, mat, (2.72, -1.35, h - 1.4), (3.82, 1.35, h))
        p = plan(1, 0.10)
        loft(m, mat, p, [(h, 4.1), (h + 0.3, 4.15), (h + 0.35, 3.9)] + moulded(h + 0.35, 3.0, 3.6, 1.5, 3))
        ringed_spire(m, mat, h + 3.35, 2.6, 0.7, 7)
    mesh.merge(m, move=(0, y, 0))


def sukhothai(mesh, worn):
    mat = "laterite" if worn else "stucco"
    e = {"erode": {"amount": 0.2}, "max_edge": 0.8, "dz": 0.4} if worn else {}
    loft(mesh, mat, SQUARE, [(0, 12.0), (0.4, 12.0), (0.4, 11.7), (1.5, 11.6), (1.5, 11.8), (1.8, 11.8)], **e)
    lotus_bud(mesh, worn)
    for k in range(4):
        a = k * math.pi / 2
        mesh.merge(satellite("side", worn, k), turn=a, move=(8.9 * math.cos(a), 8.9 * math.sin(a), 1.8))
    for sx in (-1, 1):
        for sy in (-1, 1):
            mesh.merge(satellite("corner", worn, 0), move=(sx * 8.9, sy * 8.9, 1.8))
    attharot(mesh, 20, worn)
    attharot(mesh, -20, worn)


HALL_X = np.arange(18.5, 50, 4.3)


def small_chedis(mesh, worn):
    g = np.random.default_rng(8)
    spots = [(-22, -20), (-24, -6), (-23, 9), (-21, 24), (-8, -34), (6, -33), (20, -30), (-9, 34), (8, 35), (24, 31), (36, -27), (-33, -14), (-34, 14)]
    for i, (x, y) in enumerate(spots):
        k = g.uniform(0.45, 0.72)
        if worn and i % 3 == 1:
            worn_block(mesh, "ruin_brick", plan(1, 0.1), [(0, 2.2), (0.6, 2.1), (0.6, 1.7), (3.5, 1.3)], g.uniform(0.9, 2.3), (x, y), 0.25)
        else:
            mesh.merge(_scaled(satellite("corner", worn, i), k), move=(x, y, 0))


def sukhothai_now(mesh):
    sukhothai(mesh, True)
    worn_block(mesh, "laterite", np.array([(17.5, -10.5), (17.5, 10.5), (-17.5, 10.5), (-17.5, -10.5)]) / 10.5, [(-0.1, 10.5), (0.4, 10.5), (0.4, 10.2), (1.6, 10.1)], 1.05, (34, 0), 0.22, 0.9, 0.3, 0.12)
    columns(mesh, "laterite", HALL_X, (-7.6, -3.6, 3.6, 7.6), 0.46, 6.2, True, 1.0, 4)
    worn_block(mesh, "ruin_brick", SQUARE, [(0.9, 3.1), (2.6, 2.9)], 2.3, (21.5, 0), 0.12)
    worn_block(mesh, "ruin_brick", np.array([(7, -6), (7, 6), (-7, 6), (-7, -6)]) / 6, [(0, 6.2), (0.5, 6.1), (0.7, 5.7), (1.6, 5.8)], 1.5, (61, 0), 0.15, rough=0.1)
    columns(mesh, "ruin_brick", (57, 61, 65), (-3.2, 3.2), 0.4, 4.0, True, 1.4, 9)
    small_chedis(mesh, True)


def sukhothai_past(mesh):
    sukhothai(mesh, False)
    viharn(mesh, 16.5, 51.5, 10.4, 15.6, 5.0, floor=1.1, closed=False)
    small_chedis(mesh, False)


# ---------- วัดพระธาตุหริภุญชัย ----------
def hariphunchai_chedi(mesh):
    """หลังบูรณะราว พ.ศ. 1990: สูง 92 ศอก (46 ม.) ฐานกว้างด้านละ 52 ศอก (26 ม.)"""
    p = plan(3, 0.075)
    loft(mesh, "stucco", SQUARE, [(0, 14.2), (0.5, 14.2), (0.55, 13.8), (1.1, 13.7)])
    loft(mesh, "gold", p, lotus_base(1.1, 4.4, 13.0))
    loft(mesh, "gold", p, lotus_base(5.5, 3.6, 11.3))
    for k in range(4):
        for t in np.linspace(-0.62, 0.62, 5):
            a = k * math.pi / 2
            x, y = 10.7, t * 10.7
            antefix(mesh, "gold", (x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), 9.1), (math.cos(a), math.sin(a)), 0.9, 1.5, 0.0)
    c = circle(40)
    loft(mesh, "gold", c, [(9.1, 10.4), (9.7, 10.4), (9.9, 9.9), (11.6, 9.0), (12.6, 8.0), (13.0, 7.2)])
    ring_tiers(mesh, "gold", c, 12.8, 10.0, 7.5, 5.6, 3)
    bell(mesh, "gold", c, 22.8, 6.4, 4.6, 0.50)
    loft(mesh, "gold", plan(2, 0.10), [(29.2, 1.9), (29.6, 2.1), (29.7, 1.7), (30.5, 1.7), (30.8, 2.05), (31.2, 2.05)])
    ringed_spire(mesh, "gold", 31.2, 11.6, 1.6, 13)
    chatra(mesh, 40.8, 5.2, 0.75)


def hariphunchai_now(mesh):
    hariphunchai_chedi(mesh)
    balustrade(mesh, "gold", 16.2, 0.1, 1.8)
    viharn(mesh, 24, 62, 10.0, 18.0, 6.2, floor=1.5, tiers=3)
    for sx, sy in ((-1, -1), (-1, 1), (1, 1), (1, -1)):  # หอยอมุม
        m = Mesh()
        loft(m, "stucco", SQUARE, lotus_base(0, 1.1, 1.5))
        box(m, "gold", (-0.8, -0.8, 1.1), (0.8, 0.8, 2.9))
        loft(m, "gold", SQUARE, [(2.9, 1.3), (3.1, 1.3), (3.5, 0.8), (3.6, 0.95), (4.0, 0.5), (4.1, 0.6), (5.2, 0.05)])
        mesh.merge(m, move=(sx * 19, sy * 19, 0))


def hariphunchai_1447(mesh):
    hariphunchai_chedi(mesh)
    viharn(mesh, 24, 54, 8.6, 14.6, 4.8, floor=1.2, closed=False)


def hariphunchai_first(mesh):
    """ตามตำนาน: ปราสาทศิลาแลงสี่เหลี่ยมสูง 12 ศอก (6 ม.) ซุ้มทะลุกันสี่ด้าน มีปราสาทเล็กที่มุมทั้งสี่"""
    loft(mesh, "laterite", SQUARE, [(0, 6.2), (0.35, 6.2), (0.35, 5.9), (0.8, 5.8)])

    def tower(s, h, door):
        m = Mesh()
        d = s * 0.22

        def side(q):
            arch_wall(q, "laterite", s, d, 0, h * 0.52, [(0, s * 0.75, h * 0.40)] if door else [(0, s * 0.6, h * 0.36)])
            arch_frame(q, "laterite", s, 0, 0, s * (0.75 if door else 0.6), h * (0.40 if door else 0.36), s * 0.12, s * 0.08)

        around(m, side)
        if not door:
            loft(m, "laterite", SQUARE, [(0, s * 0.70), (h * 0.5, s * 0.70)], cap=False)
        prof = [(h * 0.52, s * 1.08), (h * 0.56, s * 1.12), (h * 0.57, s * 0.98)]
        for i in range(4):
            k = 0.86 - i * 0.19
            prof += [(h * (0.57 + i * 0.09), s * k), (h * (0.60 + i * 0.09), s * k), (h * (0.61 + i * 0.09), s * (k - 0.06)), (h * (0.66 + i * 0.09), s * (k - 0.08))]
        prof += [(h * 0.94, s * 0.16), (h, 0.03)]
        loft(m, "laterite", plan(1, 0.12), prof)
        return m

    box(mesh, "laterite", (-0.5, -0.5, 0.8), (0.5, 0.5, 1.7))
    mesh.merge(tower(1.75, 5.2, True), move=(0, 0, 0.8))
    for sx in (-1, 1):
        for sy in (-1, 1):
            mesh.merge(tower(0.85, 2.9, False), move=(sx * 4.4, sy * 4.4, 0.8))


# ---------- สภาพแวดล้อม ----------
@dataclass
class Site:
    states: dict
    center: tuple = (0, 0)
    clear: float = 24  # รัศมีที่ไม่มีต้นไม้
    view: float = 0.0  # ทิศของกล้องเริ่มต้น (องศา ทวนเข็มจากทิศตะวันออก)
    hill: bool = False
    paved: list = field(default_factory=list)  # (x0, y0, x1, y1)
    water: list = field(default_factory=list)
    near: int = 16
    heights: tuple = (15, 12, 18)


def ground_height(site, x, y):
    d = np.hypot(x - site.center[0], y - site.center[1])
    z = 0.25 * noise3(np.c_[x, y, np.zeros(np.shape(x))], 14) * np.clip((d - site.clear - 12) / 25, 0, 1)
    if site.hill:
        z = z - 26 * np.clip((d - site.clear - 8) / 90, 0, 1) ** 1.35
    return z


def ground(mesh, site):
    n = 96
    r = np.r_[np.linspace(0, 80, 56), np.geomspace(84, 420, 24)]
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    v = np.vstack([np.c_[site.center[0] + q * np.cos(a), site.center[1] + q * np.sin(a), np.zeros(n)] for q in r])
    v[:, 2] = -0.05 + ground_height(site, v[:, 0], v[:, 1])
    f = [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j)[::-1] for k in range(len(r) - 1) for j in range(n)]
    mesh.add("grass", v, f, v[:, :2])
    for mat, z, rects in (("paving", 0.03, site.paved), ("water", 0.06, site.water)):
        for x0, y0, x1, y1 in rects:
            q = np.array([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], float)
            mesh.add(mat, q, [(0, 1, 2, 3)], q[:, :2])
            if mat == "water":  # ขอบตลิ่ง
                for lo, hi in (((x0 - 0.7, y0 - 0.7), (x1 + 0.7, y0)), ((x0 - 0.7, y1), (x1 + 0.7, y1 + 0.7)), ((x0 - 0.7, y0), (x0, y1)), ((x1, y0), (x1 + 0.7, y1))):
                    box(mesh, "laterite", (*lo, -0.2), (*hi, 0.22))


def blocked(site, x, y, margin=3.0):
    return any(x0 - margin < x < x1 + margin and y0 - margin < y < y1 + margin for x0, y0, x1, y1 in site.paved + site.water)


def plant(site, mats, group):
    kinds = [to_object(f"tree{i}", tree(i + 3, h), mats) for i, h in enumerate(site.heights)]
    g = np.random.default_rng(4)
    view = math.radians(site.view)
    spots = []

    def try_add(a, r, gap):
        x, y = site.center[0] + r * math.cos(a), site.center[1] + r * math.sin(a)
        if abs(math.remainder(a - view, 2 * math.pi)) > gap and not blocked(site, x, y):
            spots.append((x, y))

    for i in range(site.near):
        try_add(2 * math.pi * (i + g.uniform(-0.3, 0.3)) / site.near, site.clear * g.uniform(1.05, 1.5), 0.80)
    for i in range(60):
        try_add(2 * math.pi * (i + g.uniform(-0.4, 0.4)) / 60, g.uniform(site.clear * 1.6 + 12, site.clear * 1.6 + 90), 0.48)
    for i, (x, y) in enumerate(spots):
        z = float(ground_height(site, np.array([x]), np.array([y]))[0])
        for src in kinds[i % 3]:
            o = src if i < 3 else bpy.data.objects.new(f"{src.name}_{i}", src.data)
            if i >= 3:
                bpy.context.collection.objects.link(o)
            group.append(o)
            o.location, o.rotation_euler = (x, y, z), (0, 0, i * 2.4)
            o.scale = (0.8 + 0.3 * ((i * 37) % 10) / 10,) * 3


SITES = {
    "chedi-luang": Site({"current": chedi_luang_now, "phra-mueang-kaeo": chedi_luang_past}, (18, 0), 38, 235, paved=[(-16, -16, 19, 16), (50, -2.5, 95, 2.5)]),
    "chiang-saen-city": Site({"current": city_now, "walled": city_past}, (0, 4), 30, 68, paved=[(-2.6, -70, 2.6, 4.3), (-2.6, 25.2, 2.6, 80)], water=[(-120, 8, 120, 22)], near=0),
    "chom-kitti": Site({"current": chom_kitti_now, "restored-2228": lambda m: chom_kitti(m, False)}, (3, 0), 18, 235, hill=True, paved=[(-9, -9, 7.5, 9)]),
    "doi-tung": Site({"current": doi_tung_now, "khruba-2470": doi_tung_1927, "covered-2516": doi_tung_1973}, (-5, 0), 25, 330, hill=True, paved=[(-10, -10, 11, 10)]),
    "phra-kaew": Site({"current": phra_kaew_now, "before-1977": phra_kaew_past}, (12, 0), 27, 235, paved=[(-9, -9, 11, 9), (33, -2, 70, 2)]),
    "phra-sing": Site({"current": phra_sing_now, "lanna": phra_sing_past}, (0, 0), 28, 335, paved=[(-20, -18, 24, 17)]),
    "chom-thong": Site({"current": chom_thong_now, "early": chom_thong_past}, (-7, 0), 24, 300, hill=True, paved=[(-9, -10, 11, 10)]),
    "sukhothai-mahathat": Site({"current": sukhothai_now, "sukhothai-period": sukhothai_past}, (14, 0), 55, 238, paved=[(68, -2.5, 110, 2.5)], water=[(-70, -72, 70, -44)]),
    "hariphunchai": Site({"current": hariphunchai_now, "first": hariphunchai_first, "restored-1990": hariphunchai_1447}, (20, 0), 46, 235, paved=[(-20, -20, 24, 20), (62, -3, 110, 3)]),
}


def main():
    name, out = sys.argv[1], sys.argv[2]
    site = SITES[name]
    os.makedirs(out, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats = materials()
    groups = {}
    for state, build in site.states.items():
        m = Mesh()
        build(m)
        groups[state] = to_object(state, m, mats)
    m = Mesh()
    ground(m, site)
    groups["site"] = to_object("site", m, mats)
    for state, objs in groups.items():
        print(name, state, sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons), "tris", flush=True)
        if state == "site":
            continue
        for other, items in groups.items():
            for o in items:
                o.hide_render = other not in (state, "site")
        bake_occlusion(objs)
    paint_plain(groups["site"])
    plant(site, mats, groups["site"])
    if "--preview" in sys.argv:
        a, r = math.radians(site.view), site.clear * 1.9
        eye = (site.center[0] + r * math.cos(a), site.center[1] + r * math.sin(a), r * 0.24)
        for state in site.states:
            preview(os.path.join(out, f"{name}-{state}.png"), groups[state] + groups["site"], eye, (*site.center, 5))
    for state, objs in groups.items():
        export(os.path.join(out, f"{name}-{state}.glb"), objs)


if __name__ == "__main__":
    main()
