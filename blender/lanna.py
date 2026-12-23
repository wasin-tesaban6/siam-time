"""ชิ้นส่วนสถาปัตยกรรมล้านนาที่ใช้ร่วมกัน: ซุ้ม ปล้องไฉน และหลังคาวิหาร"""
import math

import numpy as np

from geometry import Mesh, box, circle, loft, prism


def arch_wall(mesh, mat, s, depth, z0, z1, openings):
    """
    ผนังชั้นนอกหนา depth ที่ระยะ s หันไปทาง +X เจาะช่องซุ้มปลายแหลม openings = [(กลาง y, กว้าง, สูง)]
    ช่วง y คือ -s ถึง s - depth เมื่อหมุนครบสี่ด้านจึงชนมุมกันพอดี
    """
    x0, x1 = s - depth, s
    y = -s
    for c, w, h in sorted(openings):
        box(mesh, mat, (x0, y, z0), (x1, c - w / 2, z1))
        spring = z0 + h * 0.70
        curve = [(0.5, 0), (0.47, 0.35), (0.36, 0.66), (0.20, 0.87), (0, 1.0)]
        for side in (-1, 1):  # ส่วนเหนือช่องโค้ง ซ้ายและขวา
            edge = [(c + side * a * w, spring + b * h * 0.30) for a, b in curve]
            for (ya, za), (yb, zb) in zip(edge, edge[1:]):
                prism(mesh, mat, [(ya, za), (yb, zb), (yb, z1), (ya, z1)], x0, x1)
        y = c + w / 2
    box(mesh, mat, (x0, y, z0), (x1, s - depth, z1))


def arch_frame(mesh, mat, x, c, z0, w, h, t, out):
    """กรอบซุ้มปลายแหลมนูนออกจากผนัง"""
    spring = z0 + h * 0.70
    curve = [(0.5, 0), (0.47, 0.35), (0.36, 0.66), (0.20, 0.87), (0, 1.0)]
    for side in (-1, 1):
        lo, hi = sorted((c + side * w / 2, c + side * (w / 2 + t)))
        box(mesh, mat, (x, lo, z0), (x + out, hi, spring))
        inner = [(c + side * a * w, spring + b * h * 0.30) for a, b in curve]
        outer = [(c + side * (a * w + t * (1 - b * 0.9)), spring + b * h * 0.30 + t * 1.5 * b) for a, b in curve]
        for i in range(4):
            prism(mesh, mat, [inner[i], outer[i], outer[i + 1], inner[i + 1]], x, x + out)


def around(mesh, build):
    for k in range(4):
        m = Mesh()
        build(m)
        mesh.merge(m, turn=k * math.pi / 2)


def recess_band(mesh, mat, s, z, h, count, depth):
    """แถวช่องสี่เหลี่ยมเล็กรอบฐาน"""
    def side(m):
        step = 2 * s / count
        for i in range(count):
            y = -s + step * i
            box(m, mat, (s - depth, y, z), (s, min(y + step * 0.55, s - depth), z + h))

    around(mesh, side)


def ringed_spire(mesh, mat, z, h, r, rings, center=(0, 0), sides=24):
    prof = [(z, r)]
    for i in range(rings):
        t = i / rings
        a, d = r * (1 - 0.86 * t), h * 0.80 / rings
        z0 = z + h * 0.80 * t
        prof += [(z0 + d * 0.10, a * 0.93), (z0 + d * 0.35, a), (z0 + d * 0.75, a * 0.99), (z0 + d * 0.98, a * 0.90)]
    prof += [(z + h * 0.82, r * 0.13), (z + h * 0.88, r * 0.16), (z + h, 0.01)]
    loft(mesh, mat, circle(sides), prof, center=center)


def roof(mesh, x0, x1, ridge, eave, w_in, w_out):
    """หลังคาจั่วสองตับ ชันตอนบน ลาดตอนล่าง ชายคาต่ำ"""
    knee = ridge - (ridge - eave) * 0.60
    upper = [(0, ridge), (w_in * 0.30, ridge - (ridge - knee) * 0.37), (w_in * 0.65, ridge - (ridge - knee) * 0.71), (w_in, knee)]
    lower = [(w_in * 0.88, knee - 0.15), (w_in + (w_out - w_in) * 0.5, knee - 0.15 - (knee - 0.15 - eave) * 0.56), (w_out, eave)]
    for side in (-1, 1):
        for line in (upper, lower):
            d = 0.0
            for (ya, za), (yb, zb) in zip(line, line[1:]):
                L = math.hypot(yb - ya, zb - za)
                v = np.array([(x0, side * ya, za), (x1, side * ya, za), (x1, side * yb, zb), (x0, side * yb, zb)])
                uv = [(x0, d), (x1, d), (x1, d + L), (x0, d + L)]
                face = (3, 2, 1, 0) if side < 0 else (0, 1, 2, 3)
                mesh.add("roof_tile", v, [face], uv)
                mesh.add("lining", v - [0, 0, 0.12], [face[::-1]], uv)
                for x in (x0, x1 - 0.12):  # ป้านลมไม้
                    prism(mesh, "red_wood", [(side * ya, za + 0.14), (side * yb, zb + 0.14), (side * yb, zb - 0.26), (side * ya, za - 0.26)], x - 0.02, x + 0.16)
                d += L
    box(mesh, "red_wood", (x0, -0.12, ridge - 0.10), (x1, 0.12, ridge + 0.16))
    return knee, upper


def gable(mesh, x, knee, upper, w_in):
    pts = [(-y, z - 0.15) for y, z in upper[::-1]] + [(y, z - 0.15) for y, z in upper[1:]]
    prism(mesh, "red_wood", pts, x - 0.10, x + 0.06)
    box(mesh, "red_wood", (x - 0.16, -w_in, knee - 0.42), (x + 0.16, w_in, knee - 0.10))
    for y in np.arange(-w_in + 0.9, w_in, 0.9):  # ลูกตั้งแบ่งช่องหน้าจั่ว
        zt = np.interp(abs(y), [p[0] for p in upper], [p[1] for p in upper]) - 0.3
        box(mesh, "red_wood", (x + 0.05, y - 0.06, knee - 0.1), (x + 0.14, y + 0.06, zt))
