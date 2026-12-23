"""
สร้างแบบจำลองวัดมหาธาตุ พระนครศรีอยุธยา ด้วย Blender (bpy)

  pip install bpy numpy
  python blender/build_mahathat.py <โฟลเดอร์ปลายทาง> [--preview]

สิ่งที่มีหลักฐานรองรับ (ดู docs/reconstruction-mahathat.md)
  - พระปรางค์เดิมสูง 19 วา (38 ม.) นพศูล 3 วา (6 ม.) มีมุขยื่นเฉพาะทิศตะวันออก
  - หลังบูรณะ พ.ศ. 2176 สูง 1 เส้น 2 วา (44 ม.) ใช้นพศูลเดิม มีมุขครบสี่ทิศ
    และปรางค์บนสันหลังคามุข รวมเป็นห้ายอดหุ้มทอง
  - ปรางค์มุมสี่องค์ เจดีย์ปิดทองแปดองค์ และระเบียงคด
สิ่งที่ผู้สร้างแบบสันนิษฐาน: ความกว้างฐาน จำนวนชั้น สัดส่วนย่อย ลวดลาย ขนาดระเบียงคด และรูปทรงซากปัจจุบัน
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geometry import Mesh, antefix, box, chedi, cob, finial, loft, lotus_base, niche, noise3, plan, prang, prism
from scene import bake_occlusion, export, materials, paint_plain, preview, to_object, tree

WA = 2.0  # 1 วา = 2 เมตร

TERRACE, TERRACE_H = 21.0, 2.2
BASES = [(2.2, 4.0, 14.2), (6.2, 3.4, 11.8), (9.6, 3.0, 9.7)]  # (z, สูง, ครึ่งกว้าง)
CELLA_Z, CELLA_S = 12.6, 6.5
GALLERY_IN, GALLERY_OUT = 38.0, 43.0
rng = np.random.default_rng(7)


# ---------- อาคารสมัยสมบูรณ์ ----------
def stairs(mesh, r0, r1, z0, z1, w, mat="stucco", naga=True):
    """บันไดทางทิศตะวันออก (+X) จากรัศมี r0 ลงมา r1"""
    n = int((z1 - z0) / 0.24)
    for i in range(n):
        x = r1 + (r0 - r1) * i / n
        box(mesh, mat, (r0 - 0.4, -w / 2, z0 + (z1 - z0) * i / n), (x, w / 2, z0 + (z1 - z0) * (i + 1) / n))
    for side in (-1, 1):
        y0, y1 = sorted((side * w / 2, side * (w / 2 + 0.55)))
        side_mesh = Mesh()
        prism(side_mesh, mat, [(-(r1 + 0.6), z0), (-(r1 + 0.6), z0 + 0.95), (-(r1 - 0.2), z0 + 1.05), (-(r0 - 0.4), z1 + 0.95), (-(r0 - 0.4), z0)], y0, y1)
        mesh.merge(side_mesh, turn=-math.pi / 2, move=(0, 0, 0))
        if naga:
            hood(mesh, (r1 + 0.75, (y0 + y1) / 2, z0))


def hood(mesh, pos, mat="stucco", h=2.5):
    """เศียรนาคแบบเรียบง่ายที่เชิงบันได"""
    t = np.linspace(0, 1, 12)
    x = 0.55 * np.sin(t * 2.6) - 0.15 * t
    z = h * t
    w = 0.30 + 0.62 * np.sin(np.clip((t - 0.25) / 0.75, 0, 1) * np.pi) ** 0.8 * (1 - 0.25 * t)
    d = 0.24 * (1 - 0.6 * t)
    c = np.c_[pos[0] + x, np.full(12, pos[1]), pos[2] + z]
    rings = [c + np.c_[d * a, w * b, 0 * t] for a, b in ((1, 0), (0.35, 0.8), (-0.6, 1), (-1, 0), (-0.6, -1), (0.35, -0.8))]
    v = np.vstack(rings)
    f = [(r * 12 + i, ((r + 1) % 6) * 12 + i, ((r + 1) % 6) * 12 + i + 1, r * 12 + i + 1) for r in range(6) for i in range(11)]
    f.append(tuple(r * 12 + 11 for r in range(6)))
    mesh.add(mat, v, f, v[:, [1, 2]])


def porch(mesh, crown_prang, z=CELLA_Z):
    """มุขทิศหันไปทาง +X พร้อมหลังคาซ้อนสองชั้น"""
    x0, x1, w, h = 4.0, 10.4, 2.7, 5.4
    for a, b, s in ((x0, x1, 1.0), (x0, x1 - 2.6, 1.16)):
        hh = h * s
        prism(mesh, "stucco", [(-w * s, z), (w * s, z), (w * s, z + hh), (-w * s, z + hh)], a, b)
        for lvl, out in ((0.0, 0.22), (0.35, 0.12), (hh - 0.7, 0.14), (hh - 0.32, 0.26)):
            prism(mesh, "stucco", [(-w * s - out, z + lvl), (w * s + out, z + lvl), (w * s + out, z + lvl + 0.32), (-w * s - out, z + lvl + 0.32)], a, b + out)
        k = w * s + 0.34
        gable = [(k * u, z + hh + v * 3.3 * s) for u, v in ((-1, 0), (1, 0), (0.86, 0.10), (0.60, 0.36), (0.36, 0.64), (0.14, 0.92), (0, 1.06), (-0.14, 0.92), (-0.36, 0.64), (-0.60, 0.36), (-0.86, 0.10))]
        prism(mesh, "stucco", gable, a, b + 0.30)
        for side in (-1, 1):
            antefix(mesh, "stucco", (b + 0.2, side * k * 0.94, z + hh), (1, 0), 0.7, 1.5)
    niche(mesh, 0, x1 + 0.08, z, 3.1, 3.8, "stucco")
    for side in (-1, 1):
        for x in (5.9, 8.8):
            m = Mesh()
            niche(m, 0, w * 1.16 + 0.06 if x < 7 else w + 0.06, z + 0.9, 1.35, 2.4, "stucco")
            mesh.merge(m, turn=side * math.pi / 2, move=(x, 0, 0))
    if crown_prang:
        m = Mesh()
        prang(m, 9.4, 1.75, tiers=5)
        mesh.merge(m, move=(7.6, 0, z + h * 1.16 + 1.7))


def main_prang(mesh, body_top, four_porches):
    """พระปรางค์ประธาน body_top = ความสูงไม่รวมนพศูล"""
    p = plan(3, 0.085)
    for z, h, s in BASES:
        loft(mesh, "stucco", p, lotus_base(z, h, s))
    for i, (z, h, s) in enumerate(BASES[:2]):  # กลีบประดับมุมฐาน
        for k in range(4):
            a = math.pi / 4 + k * math.pi / 2
            r = s * 0.873 * math.sqrt(2) * 0.985
            antefix(mesh, "stucco", (r * math.cos(a), r * math.sin(a), z + h), (math.cos(a), math.sin(a)), 1.3, 1.9, 0.02)
    s, z, h = CELLA_S, CELLA_Z, 8.6
    loft(mesh, "stucco", p, [(z, s * 1.10), (z + 0.5, s * 1.10), (z + 0.5, s * 1.07), (z + 0.9, s * 1.06), (z + 1.2, s * 1.02), (z + 1.5, s * 1.03), (z + 1.7, s), (z + h - 1.8, s * 0.985), (z + h - 1.6, s * 1.015), (z + h - 1.3, s * 1.0), (z + h - 0.9, s * 1.04), (z + h - 0.6, s * 1.06), (z + h - 0.6, s * 1.085), (z + h, s * 1.085)])
    loft(mesh, "stucco", p, lotus_base(z + h, 1.7, s * 1.03))
    for k in range(4):
        m = Mesh()
        if four_porches or k == 0:
            porch(m, crown_prang=four_porches)
        else:
            niche(m, 0, s * 1.02, z + 1.0, 3.4, 4.6, "stucco")
            box(m, "stucco", (s * 0.9, -2.3, z), (s * 1.14, 2.3, z + 1.0))
        mesh.merge(m, turn=k * math.pi / 2)
    base = z + h + 1.7
    cob(mesh, base, body_top - base, s * 0.985, 7)
    finial(mesh, body_top, 3 * WA)


def precinct_past(mesh, era):
    p = plan(1, 0.06)
    loft(mesh, "stucco", p, lotus_base(0, TERRACE_H, TERRACE), cap=False)
    loft(mesh, "paving", p, [(TERRACE_H - 0.02, TERRACE * 0.998), (TERRACE_H, TERRACE * 0.997)])
    for k in range(4):
        m = Mesh()
        stairs(m, TERRACE - 0.2, TERRACE + 3.0, 0, TERRACE_H, 4.4)
        if era == "restored" or k == 0:
            stairs(m, 10.2, 17.6, TERRACE_H, CELLA_Z, 3.2)
        mesh.merge(m, turn=k * math.pi / 2)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m = Mesh()
            prang(m, 15.5, 2.9, tiers=6)
            mesh.merge(m, move=(sx * 17.2, sy * 17.2, TERRACE_H))
    for k in range(4):
        for side in (-1, 1):
            m = Mesh()
            chedi(m, 11.5, 2.7)
            a = k * math.pi / 2
            mesh.merge(m, move=(30.5 * math.cos(a) - side * 11 * math.sin(a), 30.5 * math.sin(a) + side * 11 * math.cos(a), 0))
    gallery(mesh)


def gallery(mesh):
    """ระเบียงคดหลังคากระเบื้อง เปิดด้านใน มีซุ้มประตูสี่ทิศ"""
    a, b = GALLERY_IN, GALLERY_OUT
    for k in range(4):
        m = Mesh()
        for lo, hi in ((-b, -3.6), (3.6, b)):
            box(m, "stucco", (a, lo, 0), (b, hi, 0.9))
            box(m, "stucco", (b - 0.7, lo, 0.9), (b, hi, 5.0))
            box(m, "stucco", (a - 0.15, lo, 0.75), (a + 0.25, hi, 0.98))
            for y in np.arange(lo + 1.2, hi - 0.4, 3.5):
                box(m, "stucco", (a + 0.35, y - 0.3, 0.9), (a + 0.95, y + 0.3, 4.6))
                box(m, "stucco", (a + 0.25, y - 0.4, 4.35), (a + 1.05, y + 0.4, 4.6))
            box(m, "red_wood", (a + 0.35, lo, 4.6), (a + 0.95, hi, 5.0))
        # หลังคาปลายตัดเฉียง 45 องศาให้ชนกันที่มุมพอดี
        mid = (a + b) / 2
        for lo, hi in ((-1, -3.6), (3.6, 1)):
            for r0, z0, r1, z1 in ((a - 0.7, 4.7, mid, 7.6), (b + 0.7, 4.7, mid, 7.6)):
                q = []
                for r, z in ((r0, z0), (r1, z1)):
                    y0 = -r if lo == -1 else lo
                    y1 = r if hi == 1 else hi
                    q.append(((r, y0, z), (r, y1, z)))
                v = [q[0][0], q[0][1], q[1][1], q[1][0]]
                L = math.hypot(r1 - r0, z1 - z0)
                uv = [(v[0][1], 0), (v[1][1], 0), (v[2][1], L), (v[3][1], L)]
                m.add("roof_tile", v, [(3, 2, 1, 0) if r0 < r1 else (0, 1, 2, 3)], uv)
                m.add("lining", np.array(v) - [0, 0, 0.12], [(0, 1, 2, 3) if r0 < r1 else (3, 2, 1, 0)], uv)
            y0, y1 = (-mid if lo == -1 else lo), (mid if hi == 1 else hi)
            box(m, "stucco", (mid - 0.18, y0, 7.5), (mid + 0.18, y1, 7.82))
        # ซุ้มประตู
        g = Mesh()
        for side in (-1, 1):
            lo, hi = sorted((side * 2.0, side * 3.7))
            box(g, "stucco", (a - 0.8, lo, 0), (b + 0.8, hi, 6.2))
        prism(g, "stucco", [(-4.1, 6.2), (4.1, 6.2), (4.1, 6.7), (-4.1, 6.7)], a - 1.0, b + 1.0)
        prism(g, "roof_tile", [(-4.7, 6.7), (4.7, 6.7), (2.6, 8.4), (0, 11.2), (-2.6, 8.4)], a - 1.2, b + 1.2)
        prism(g, "gold", [(-3.4, 6.9), (3.4, 6.9), (1.9, 8.2), (0, 10.4), (-1.9, 8.2)], a - 1.3, b + 1.3)
        m.merge(g)
        mesh.merge(m, turn=k * math.pi / 2)


# ---------- ซากปัจจุบัน ----------
def ruin(mesh, h, s, top, redents=2, seed=0, center=(0, 0), z=0.0, profile=None, amount=0.55):
    offset = seed * 7.3

    def surface(x, y):
        q = np.c_[x + offset, y - offset, np.full(np.shape(x), 3.0)]
        return z + top + (0.26 * noise3(q, 3.4) + 0.12 * noise3(q, 1.1)) * min(h, 9) * 0.55

    loft(mesh, "ruin_brick", plan(redents, 0.09), profile or [(z, s), (z + h * 0.35, s * 0.92), (z + h * 0.36, s * 0.86), (z + h, s * 0.78)],
         center=center, erode={"amount": amount, "top": surface}, max_edge=0.8, dz=0.45)


def rubble(mesh, count, inner, outer, z=0.0):
    for _ in range(count):
        r, a = rng.uniform(inner, outer), rng.uniform(0, 2 * math.pi)
        s = rng.uniform(0.10, 0.42) * np.array([1.5, 1, 0.7])
        x, y = r * math.cos(a), r * math.sin(a)
        if abs(y) < 2.4 and x > 0:
            continue
        box(mesh, "ruin_brick", (x - s[0], y - s[1], z - 0.05), (x + s[0], y + s[1], z + s[2]), rng.uniform(0, math.pi), (x, y))


def precinct_present(mesh):
    # ลานประทักษิณ
    loft(mesh, "ruin_brick", plan(1, 0.06), [(-0.3, TERRACE), (0.5, TERRACE), (0.5, TERRACE - 0.4), (TERRACE_H - 0.2, TERRACE - 0.6)], cap=False,
         erode={"amount": 0.45}, max_edge=0.8, dz=0.4)
    loft(mesh, "paving", plan(1, 0.06), [(TERRACE_H - 0.5, TERRACE - 0.85), (TERRACE_H - 0.25, TERRACE - 0.95)])

    # ฐานพระปรางค์ประธาน: เหลือชั้นฐาน ยอดหายทั้งหมด
    def top(x, y):
        q = np.c_[x, y, np.zeros(np.shape(x))]
        d = np.hypot(x, y)
        return 10.6 + 1.5 * noise3(q, 6.0) + 0.7 * noise3(q + 9, 2.4) + 0.3 * noise3(q + 21, 0.9) - 0.20 * np.clip(d - 6, 0, None) ** 1.45

    prof = []
    for z, h, s in BASES:
        prof += [(z + h * a, s * b) for a, b in ((0, 1.0), (0.16, 0.995), (0.20, 0.965), (0.44, 0.955), (0.46, 0.965), (0.52, 0.965), (0.54, 0.95), (0.80, 0.945), (0.84, 0.965), (0.97, 0.955), (1.0, 0.92))]
    loft(mesh, "ruin_brick", plan(3, 0.085), prof, erode={"amount": 0.55, "top": top, "slump": 0.9}, max_edge=0.55, dz=0.4)

    # บันไดทิศตะวันออก
    m = Mesh()
    stairs(m, 9.6, 16.8, TERRACE_H - 0.3, 9.6, 3.0, "ruin_brick", naga=False)
    mesh.merge(m)
    for k in range(4):
        m = Mesh()
        stairs(m, TERRACE - 0.8, TERRACE + 2.6, 0, TERRACE_H - 0.3, 4.0, "ruin_brick", naga=False)
        mesh.merge(m, turn=k * math.pi / 2)

    # ปรางค์มุม: องค์หนึ่งยังเหลือยอดบางส่วน ที่เหลือเป็นฐาน
    tops = {(1, -1): 11.2, (-1, 1): 5.0, (1, 1): 3.4, (-1, -1): 2.4}
    for i, ((sx, sy), t) in enumerate(tops.items()):
        body = [(0, 2.9), (1.0, 2.9), (1.0, 2.45), (2.4, 2.4), (2.4, 2.0), (3.6, 1.9), (3.6, 1.72), (6.6, 1.66), (6.6, 1.95), (7.0, 1.95)]
        for j in range(5):
            w = 1.85 * (1 - (j / 6.2) ** 2.2) ** 0.7
            body += [(7.0 + j * 1.15, w), (7.9 + j * 1.15, w * 0.93), (7.95 + j * 1.15, w * 1.02), (8.15 + j * 1.15, w * 1.02)]
        body = [(zz + TERRACE_H - 0.4, ss) for zz, ss in body if zz < t + 2.5]
        ruin(mesh, 4, 3, t + TERRACE_H - 0.4, 2, i + 1, (sx * 17.2, sy * 17.2), 0, body, 0.34)

    # เจดีย์บริวารและมณฑป
    for i in range(8):
        k, side = divmod(i, 2)
        side = side * 2 - 1
        a = k * math.pi / 2
        c = (30.5 * math.cos(a) - side * 11 * math.sin(a), 30.5 * math.sin(a) + side * 11 * math.cos(a))
        h = [3.0, 6.8, 2.2, 4.4, 1.6, 5.4, 2.8, 2.0][i]
        prof = [(0, 2.7), (0.9, 2.6), (0.9, 2.3), (1.9, 2.2), (1.9, 1.9), (2.8, 1.85), (4.2, 1.5), (5.6, 1.15), (6.2, 0.75), (8.4, 0.40)]
        ruin(mesh, 5, 2.7, h, 1, 11 + i, c, 0, prof, 0.36)

    # แนวระเบียงคด: กำแพงและโคนเสา
    a, b = GALLERY_IN, GALLERY_OUT
    for k in range(4):
        m = Mesh()
        for lo, hi in ((-b, -3.8), (3.8, b)):
            n = int((hi - lo) / 0.7)
            y = np.linspace(lo, hi, n + 1)
            for x0, x1, base, amp, seed in ((b - 0.9, b, 1.9, 1.9, 3 + k), (a, b, 0.45, 0.10, 30 + k)):
                q = np.c_[y, np.full(n + 1, seed * 5.1), np.zeros(n + 1)]
                t = np.clip(base + amp * (0.8 * noise3(q, 7) + 0.35 * noise3(q, 1.6)), 0.25, 4.6)
                out = 0.10 * noise3(q + 3, 1.3)
                rows = [np.c_[np.full(n + 1, x0) - out, y, np.full(n + 1, -0.2)], np.c_[np.full(n + 1, x0) - out, y, t], np.c_[np.full(n + 1, x1) + out, y, t], np.c_[np.full(n + 1, x1) + out, y, np.full(n + 1, -0.2)]]
                along = [np.zeros(n + 1), t + 0.2, t + 0.2 + (x1 - x0), 2 * t + 0.4 + (x1 - x0)]
                f = [(r * (n + 1) + j, r * (n + 1) + j + 1, (r + 1) * (n + 1) + j + 1, (r + 1) * (n + 1) + j)[::-1] for r in range(3) for j in range(n)]
                m.add("ruin_brick", np.vstack(rows), f, np.vstack([np.c_[y, u] for u in along]))
                for e in (0, n):
                    v = [r[e] for r in rows]
                    m.add("ruin_brick", v, [(0, 1, 2, 3) if e else (3, 2, 1, 0)], [(p[0], p[2]) for p in v])
            for yy in np.arange(lo + 1.2, hi - 0.4, 3.5):
                h = 0.45 + abs(rng.normal(0, 1.0))
                if rng.random() < 0.72:
                    ruin(m, 2, 0.34, min(h, 3.6), 0, int(rng.integers(99)), (a + 0.7, yy), 0.4, [(0.4, 0.34), (4.2, 0.31)], 0.09)
        mesh.merge(m, turn=k * math.pi / 2)
    rubble(mesh, 150, 13, 20, TERRACE_H - 0.25)
    rubble(mesh, 260, 23, 42)


# ---------- สภาพแวดล้อม ----------
def ground(mesh):
    n = 96
    r = np.r_[np.linspace(0, 60, 40), np.geomspace(63, 420, 26)]
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    v = np.vstack([np.c_[q * np.cos(a), q * np.sin(a), np.zeros(n)] for q in r])
    d = np.hypot(v[:, 0], v[:, 1])
    v[:, 2] = -0.06 + 0.22 * noise3(v, 14) * np.clip((d - 50) / 30, 0, 1)
    f = [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j)[::-1] for k in range(len(r) - 1) for j in range(n)]
    mesh.add("grass", v, f, v[:, :2])
    s = GALLERY_IN + 0.3
    k = 24
    g = np.linspace(-s, s, k + 1)
    x, y = np.meshgrid(g, g)
    v = np.c_[x.ravel(), y.ravel(), np.full(x.size, 0.02)]
    f = [(i * (k + 1) + j, i * (k + 1) + j + 1, (i + 1) * (k + 1) + j + 1, (i + 1) * (k + 1) + j) for i in range(k) for j in range(k)]
    mesh.add("paving", v, f, v[:, :2])
    # ทางเดินด้านทิศตะวันออก
    v = np.array([[GALLERY_OUT, -4, 0.03], [130, -4, 0.03], [130, 4, 0.03], [GALLERY_OUT, 4, 0.03]])
    mesh.add("paving", v, [(0, 1, 2, 3)], v[:, :2])


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "build"
    os.makedirs(out, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats = materials()
    groups = {}

    m = Mesh()
    precinct_present(m)
    groups["current"] = to_object("current", m, mats)
    m = Mesh()
    precinct_past(m, "original")
    main_prang(m, 19 * WA, four_porches=False)
    groups["original"] = to_object("original", m, mats)
    m = Mesh()
    precinct_past(m, "restored")
    main_prang(m, 20 * WA + 2 * WA, four_porches=True)
    groups["restored"] = to_object("restored", m, mats)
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
    trees = [to_object(f"tree{i}", tree(i + 3, h), mats) for i, h in enumerate((17, 14, 20))]
    spots = [(58, 34), (49, 62), (-55, 48), (-62, -8), (-50, -60), (12, -66), (-14, 70), (80, 62), (-88, 38), (-84, -66), (30, 92), (36, -96), (118, 24), (120, -26), (-110, -20)]
    ring = np.random.default_rng(12)
    for i in range(64):  # แนวไม้ไกลปิดเส้นขอบฟ้า
        a, r = 2 * math.pi * (i + ring.uniform(-0.4, 0.4)) / 64, ring.uniform(125, 190)
        inside_view = abs(math.remainder(a + 0.65, 2 * math.pi)) < 0.32  # ช่องหน้ากล้องเริ่มต้น
        if (abs(math.sin(a)) * r > 9 or math.cos(a) < 0) and not inside_view:
            spots.append((r * math.cos(a), r * math.sin(a)))
    for i, (x, y) in enumerate(spots):
        for src in trees[i % 3]:
            o = src if i < 3 else bpy.data.objects.new(f"{src.name}_{i}", src.data)
            if i >= 3:
                bpy.context.collection.objects.link(o)
                groups["site"].append(o)
            else:
                groups["site"].append(src)
            o.location, o.rotation_euler = (x, y, 0), (0, 0, i * 2.4)
            s = 0.85 + 0.35 * ((i * 37) % 10) / 10
            o.scale = (s, s, s)

    if "--preview" in sys.argv:
        for name in ("current", "original", "restored"):
            preview(os.path.join(out, f"{name}.png"), groups[name] + groups["site"], (74, -56, 24), (0, 0, 15))
        preview(os.path.join(out, "detail.png"), groups["restored"] + groups["site"], (30, -22, 16), (4, 0, 19))
        preview(os.path.join(out, "detail_current.png"), groups["current"] + groups["site"], (31, -25, 9), (6, 0, 6))
    for name, objs in groups.items():
        export(os.path.join(out, f"mahathat-{name}.glb"), objs)


if __name__ == "__main__":
    main()
