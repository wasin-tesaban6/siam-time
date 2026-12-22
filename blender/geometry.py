"""ชิ้นส่วนสถาปัตยกรรม หน่วยเป็นเมตร แกน Z ชี้ขึ้น ทิศตะวันออกคือ +X"""
import numpy as np


class Mesh:
    """สะสมจุดและหน้าตามชื่อวัสดุ"""

    def __init__(self):
        self.parts = {}

    def add(self, mat, v, f, uv):
        """v (n,3), f รายการหน้า, uv (n,2) เมตร"""
        p = self.parts.setdefault(mat, {"v": [], "f": [], "uv": [], "n": 0})
        p["v"].append(np.asarray(v, float))
        p["uv"].append(np.asarray(uv, float))
        p["f"].extend([tuple(int(i) + p["n"] for i in face) for face in f])
        p["n"] += len(v)

    def merge(self, other, move=(0, 0, 0), turn=0.0, scale=1.0):
        c, s = np.cos(turn), np.sin(turn)
        R = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
        for mat, p in other.parts.items():
            self.add(mat, np.vstack(p["v"]) * scale @ R.T + np.array(move), p["f"], np.vstack(p["uv"]) * scale)


# ---------- สัญญาณรบกวน 3 มิติแบบต่อเนื่อง ----------
_rng = np.random.default_rng(42)
_grid = _rng.random((32, 32, 32))


def noise3(p, scale):
    q = np.asarray(p, float) / scale
    i = np.floor(q).astype(int)
    t = q - i
    t = t * t * (3 - 2 * t)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = np.where(dx, t[:, 0], 1 - t[:, 0]) * np.where(dy, t[:, 1], 1 - t[:, 1]) * np.where(dz, t[:, 2], 1 - t[:, 2])
                out = out + w * _grid[(i[:, 0] + dx) % 32, (i[:, 1] + dy) % 32, (i[:, 2] + dz) % 32]
    return out * 2 - 1


# ---------- ผังย่อมุม ----------
def plan(redents=0, step=0.09):
    """ผังสี่เหลี่ยมย่อมุม ครึ่งกว้าง = 1 เรียงทวนเข็มนาฬิกา"""
    a = 1 - redents * step
    q = [(1, -a), (1, a)]
    for i in range(redents):
        x = 1 - i * step
        q += [(x - step, a + i * step), (x - step, a + (i + 1) * step)]
    q = q[:-1]
    pts = []
    for k in range(4):
        c, s = round(np.cos(k * np.pi / 2)), round(np.sin(k * np.pi / 2))
        pts += [(c * x - s * y, s * x + c * y) for x, y in q]
    return np.array(pts, float)


def circle(n=32):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    return np.c_[np.cos(a), np.sin(a)]


def densify(poly, size, max_edge):
    """แบ่งขอบผังให้ยาวไม่เกิน max_edge เมื่อขยายเป็นขนาด size"""
    out = []
    for i, a in enumerate(poly):
        b = poly[(i + 1) % len(poly)]
        n = max(1, int(np.ceil(np.linalg.norm(b - a) * size / max_edge)))
        out += [a + (b - a) * j / n for j in range(n)]
    return np.array(out)


def loft(mesh, mat, poly, profile, cap=True, center=(0, 0), erode=None, max_edge=None, dz=None):
    """
    ยกผังตามโปรไฟล์ [(z, ครึ่งกว้าง)] ; erode = dict(amount, top) สำหรับอาคารที่ผุพัง
    top คือฟังก์ชัน (x, y) -> ความสูงที่เหลือ
    """
    profile = [tuple(map(float, p)) for p in profile]
    if dz:
        fine = [profile[0]]
        for (z0, s0), (z1, s1) in zip(profile, profile[1:]):
            n = max(1, int(np.ceil(abs(z1 - z0) / dz)))
            fine += [(z0 + (z1 - z0) * j / n, s0 + (s1 - s0) * j / n) for j in range(1, n + 1)]
        profile = fine
    size = max(s for _, s in profile)
    if max_edge:
        poly = densify(poly, size, max_edge)
    m = len(poly)
    ring = np.vstack([poly, poly[:1]])
    u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(ring, axis=0), axis=1))] * size
    v, uv, along = [], [], 0.0
    for k, (z, s) in enumerate(profile):
        if k:
            along += np.hypot(z - profile[k - 1][0], s - profile[k - 1][1])
        v.append(np.c_[ring * s + np.array(center), np.full(m + 1, z)])
        uv.append(np.c_[u, np.full(m + 1, along)])
    v, uv = np.vstack(v), np.vstack(uv)
    if erode:
        c = np.array([*center, 0.0])
        d = v - c
        r = np.linalg.norm(d[:, :2], axis=1, keepdims=True) + 1e-9
        out = d[:, :2] / r
        amt = erode["amount"]
        n = 0.65 * noise3(v, 2.6) + 0.35 * noise3(v + 50, 0.8)
        v[:, :2] += out * (amt * (n - 0.45))[:, None]
        if erode.get("top"):
            top = erode["top"](v[:, 0], v[:, 1])
            over = np.clip(v[:, 2] - top, 0, None)
            v[:, 2] = np.minimum(v[:, 2], top)
            v[:, :2] -= out * np.minimum(over * erode.get("slump", 0.35), (r[:, 0] * 0.55))[:, None]
    f = []
    for k in range(len(profile) - 1):
        a, b = k * (m + 1), (k + 1) * (m + 1)
        f += [(a + j, a + j + 1, b + j + 1, b + j) for j in range(m)]
    mesh.add(mat, v, f, uv)
    if cap:
        last = v[-(m + 1):-1]
        if erode and erode.get("top"):
            _rubble_cap(mesh, mat, last, center, erode["top"])
        else:
            mesh.add(mat, last, [tuple(range(m))], last[:, :2])
    return v


def _rubble_cap(mesh, mat, ring, center, top):
    m, rings = len(ring), 9
    c = np.array(center, float)
    v = [ring]
    for k in range(1, rings):
        t = 1 - k / rings
        xy = c + (ring[:, :2] - c) * t
        z = top(xy[:, 0], xy[:, 1])
        v.append(np.c_[xy, z * (1 - t ** 6) + ring[:, 2] * t ** 6])
    mid = np.array([[c[0], c[1], float(top(np.array([c[0]]), np.array([c[1]]))[0])]])
    v = np.vstack(v + [mid])
    f = [(k * m + j, k * m + (j + 1) % m, (k + 1) * m + (j + 1) % m, (k + 1) * m + j) for k in range(rings - 1) for j in range(m)]
    f += [((rings - 1) * m + j, (rings - 1) * m + (j + 1) % m, rings * m) for j in range(m)]
    mesh.add(mat, v, f, v[:, :2])


def box(mesh, mat, lo, hi, turn=0.0, about=(0, 0)):
    lo, hi = np.array(lo, float), np.array(hi, float)
    faces = []
    for ax in range(3):
        o = [i for i in range(3) if i != ax]
        for side, val in ((0, lo[ax]), (1, hi[ax])):
            p = np.zeros((4, 3))
            p[:, ax] = val
            a, b = [(lo[o[0]], lo[o[1]]), (hi[o[0]], lo[o[1]]), (hi[o[0]], hi[o[1]]), (lo[o[0]], hi[o[1]])], None
            p[:, o] = a
            flip = (side == 0) ^ (ax == 1)
            faces.append((p, (3, 2, 1, 0) if flip else (0, 1, 2, 3), p[:, o] if ax != 0 else p[:, o]))
    c, s = np.cos(turn), np.sin(turn)
    for p, f, uv in faces:
        q = p.copy()
        d = p[:, :2] - np.array(about)
        q[:, 0], q[:, 1] = about[0] + c * d[:, 0] - s * d[:, 1], about[1] + s * d[:, 0] + c * d[:, 1]
        mesh.add(mat, q, [f], uv)


def prism(mesh, mat, outline, x0, x1):
    """รูปหน้าตัด [(y, z)] ทวนเข็มนาฬิกา ยืดตามแกน X"""
    o = np.array(outline, float)
    n = len(o)
    if np.sum(o[:, 0] * np.roll(o[:, 1], -1) - np.roll(o[:, 0], -1) * o[:, 1]) < 0:
        o = o[::-1]
    per = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([o, o[:1]]), axis=0), axis=1))]
    a, b = np.c_[np.full(n, x0), o], np.c_[np.full(n, x1), o]
    for j in range(n):
        k = (j + 1) % n
        mesh.add(mat, [a[j], a[k], b[k], b[j]], [(0, 1, 2, 3)], [(x0, per[j]), (x0, per[j + 1]), (x1, per[j + 1]), (x1, per[j])])
    mesh.add(mat, b, [tuple(range(n))], o)
    mesh.add(mat, a, [tuple(range(n))[::-1]], o)


# ---------- โปรไฟล์ ----------
LOTUS = [(0, 1.0), (0.13, 1.0), (0.13, 0.985), (0.17, 0.985), (0.19, 0.968), (0.23, 0.945), (0.28, 0.93), (0.31, 0.93), (0.31, 0.915),
         (0.42, 0.915), (0.42, 0.93), (0.47, 0.93), (0.47, 0.915), (0.64, 0.915), (0.64, 0.93), (0.68, 0.93), (0.72, 0.945), (0.77, 0.965), (0.80, 0.985), (0.85, 0.985), (0.85, 0.998), (1, 0.998)]


def lotus_base(z, h, s, taper=0.0):
    """ฐานบัว: หน้ากระดานล่าง บัวคว่ำ ท้องไม้คาดลูกฟัก บัวหงาย หน้ากระดานบน"""
    return [(z + h * a, s * (b - taper * a)) for a, b in LOTUS]


def antefix(mesh, mat, pos, out, w, h, lean=0.12):
    """กลีบขนุน: แผ่นปลายแหลมหน้าโค้ง"""
    out = np.array([*out, 0.0]) / np.linalg.norm(out)
    side = np.array([-out[1], out[0], 0])
    up = np.array([0, 0, 1.0])
    shape = [(-0.5, 0), (0.5, 0), (0.52, 0.34), (0.40, 0.66), (0.17, 0.90), (0, 1.04), (-0.17, 0.90), (-0.40, 0.66), (-0.52, 0.34)]
    p = np.array(pos, float)
    front = [p + side * a * w + up * b * h + out * (0.16 * w - lean * b * h) for a, b in shape]
    back = [q - out * 0.22 * w for q in front]
    ridge = [p + up * 0.0 + out * 0.30 * w, p + up * 0.95 * h + out * (0.18 * w - lean * h)]
    v = np.array(front + back + ridge)
    n = len(shape)
    f = []
    order = list(range(n))
    for i in order:
        j = (i + 1) % n
        f.append((i, i + n, j + n, j))
    lower, upper = 2 * n, 2 * n + 1
    right, left = [1, 2, 3, 4, 5], [5, 6, 7, 8, 0]
    for chain in (right, left):
        for a, b in zip(chain, chain[1:]):
            f.append((a, b, upper) if b in (4, 5) or a in (5, 6) else (a, b, lower))
    f += [(3, upper, lower), (lower, upper, 7), (0, 1, lower)]
    mesh.add(mat, v, f, np.c_[v @ side, v[:, 2]])


def cob_width(t):
    """เส้นรอบนอกยอดปรางค์ทรงฝักข้าวโพด t จาก 0 ถึง 1"""
    return (1 - t ** 2.25) ** 0.62


def finial(mesh, z, h, mat="gold"):
    """นพศูล: แกนกลางกับกิ่งโค้งสามชั้น"""
    loft(mesh, mat, circle(10), [(z, h * 0.050), (z + h * 0.06, h * 0.055), (z + h * 0.09, h * 0.022), (z + h * 0.80, h * 0.014), (z + h, 0.004)])
    for k, (lvl, r) in enumerate([(0.18, 0.20), (0.40, 0.155), (0.60, 0.11)]):
        for a in np.arange(4) * np.pi / 2:
            t = np.linspace(0, 1, 7)
            rr = h * r * np.sin(t * np.pi / 2) ** 0.8
            zz = z + h * lvl + h * 0.20 * t ** 2.2
            w = h * 0.017 * (1 - 0.92 * t)
            c = np.c_[rr * np.cos(a), rr * np.sin(a), zz]
            s = np.array([-np.sin(a), np.cos(a), 0])
            v = np.vstack([c + s * w[:, None], c - s * w[:, None], c + np.array([0, 0, 1]) * w[:, None] * 1.4, c - np.array([0, 0, 1]) * w[:, None] * 1.4])
            f = []
            for i in range(6):
                A, B, C, D = i, i + 7, i + 14, i + 21
                f += [(A, A + 1, C + 1, C), (C, C + 1, B + 1, B), (B, B + 1, D + 1, D), (D, D + 1, A + 1, A)]
            mesh.add(mat, v, f, v[:, [0, 2]])


def cob(mesh, z, h, s, tiers, redents=3, mat="gold", detail=True):
    """ชั้นรัดประคดของยอดปรางค์ แต่ละชั้นเล็กลงและประดับกลีบขนุน"""
    p = plan(redents, 0.085)
    edges = np.linspace(0, 1, tiers + 1) ** 0.94
    for i in range(tiers):
        t0, t1 = edges[i], edges[i + 1]
        z0, z1 = z + h * t0 * 0.965, z + h * t1 * 0.965
        a, b = s * cob_width(t0 * 0.965), s * cob_width(t1 * 0.965)
        d = z1 - z0
        prof = [(z0, a), (z0 + 0.10 * d, a), (z0 + 0.10 * d, a * 0.955), (z0 + 0.72 * d, (a * 0.955 + b * 0.93) / 2 + 0.01 * a), (z0 + 0.78 * d, a * 0.55 + b * 0.45), (z0 + 0.88 * d, a * 0.5 + b * 0.5 + 0.012 * s), (z0 + 0.96 * d, a * 0.42 + b * 0.58 + 0.012 * s), (z1, b)]
        loft(mesh, mat, p, prof, cap=i == tiers - 1)
        if not detail:
            continue
        leaf = d * 0.74
        corner = 1 - 3 * 0.085
        for k in range(4):
            c, sn = np.cos(k * np.pi / 2), np.sin(k * np.pi / 2)
            spots = [((1, 0), 0.36), ((1, corner * 0.62), 0.20), ((1, -corner * 0.62), 0.20)]
            for r in range(redents):
                x, y = 1 - r * 0.085, corner + r * 0.085
                if r:
                    spots += [((x, y), 0.13), ((x, -y), 0.13)]
            spots.append((((1 - redents * 0.085 / 2) * 0.985, (1 - redents * 0.085 / 2) * 0.985), 0.17))
            for (px, py), w in spots:
                x, y = (c * px - sn * py) * a * 0.965, (sn * px + c * py) * a * 0.965
                diag = abs(px - py) < 1e-6
                o = (c * 1 - sn * (1 if diag else 0), sn * 1 + c * (1 if diag else 0))
                antefix(mesh, mat, (x, y, z0 + 0.09 * d), o, w * a, leaf * (1 if w > 0.3 else 0.9), 0.10 + 0.28 * t0)
    # บัวกลุ่มรับนพศูล
    top = z + h * 0.965
    w = s * cob_width(0.965)
    loft(mesh, mat, circle(20), [(top, w * 0.95), (top + h * 0.012, w * 0.98), (top + h * 0.025, w * 0.6), (top + h * 0.035, w * 0.35)])


def prang(mesh, h, s, body="stucco", crown="gold", redents=2, tiers=6, spire=True, detail=True):
    """ปรางค์ขนาดเล็กทั้งองค์ ฐานอยู่ที่ z = 0"""
    p = plan(redents, 0.10)
    loft(mesh, body, p, lotus_base(0, h * 0.13, s))
    loft(mesh, body, p, lotus_base(h * 0.13, h * 0.10, s * 0.84))
    loft(mesh, body, p, lotus_base(h * 0.23, h * 0.21, s * 0.66))
    for k in range(4):
        m = Mesh()
        niche(m, 0, s * 0.62, h * 0.255, s * 0.50, h * 0.15, body)
        mesh.merge(m, turn=k * np.pi / 2)
    top = h * (0.90 if spire else 0.98)
    cob(mesh, h * 0.44, top - h * 0.44, s * 0.62, tiers, redents, crown, detail)
    if spire:
        finial(mesh, top, h - top, crown)


def niche(mesh, y, x, z, w, h, mat, door="red_wood"):
    """ซุ้มยอดแหลมหันไปทาง +X"""
    d = w * 0.16
    for side in (-1, 1):
        lo, hi = sorted((y + side * w * 0.36, y + side * w * 0.5))
        box(mesh, mat, (x - d, lo, z), (x + d, hi, z + h * 0.72))
    box(mesh, door, (x - d, y - w * 0.36, z), (x + d * 0.25, y + w * 0.36, z + h * 0.72))
    arch = [(-0.56, 0.72), (0.56, 0.72), (0.60, 0.80), (0.42, 0.92), (0.26, 1.05), (0.10, 1.20), (0, 1.36), (-0.10, 1.20), (-0.26, 1.05), (-0.42, 0.92), (-0.60, 0.80)]
    prism(mesh, mat, [(y + a * w, z + b * h) for a, b in arch], x - d, x + d * 1.25)


def chedi(mesh, h, s, mat="gold", base="stucco"):
    """เจดีย์ทรงระฆัง"""
    p = plan(2, 0.10)
    loft(mesh, base, p, lotus_base(0, h * 0.12, s))
    loft(mesh, base, p, lotus_base(h * 0.12, h * 0.10, s * 0.82))
    c = circle(28)
    prof = [(0.22, 0.68), (0.245, 0.70), (0.26, 0.64), (0.285, 0.66), (0.30, 0.60), (0.325, 0.61), (0.34, 0.565), (0.36, 0.55), (0.40, 0.505), (0.45, 0.465), (0.50, 0.44), (0.535, 0.41), (0.56, 0.35), (0.572, 0.26)]
    loft(mesh, mat, c, [(h * a, s * b) for a, b in prof])
    loft(mesh, mat, plan(1, 0.12), [(h * 0.572, s * 0.27), (h * 0.585, s * 0.29), (h * 0.60, s * 0.25), (h * 0.625, s * 0.25), (h * 0.635, s * 0.29), (h * 0.65, s * 0.28)])
    rings = [(h * 0.65, s * 0.15), (h * 0.675, s * 0.15)]
    for i in range(12):
        z = 0.675 + i * 0.0165
        r = 0.20 * (1 - i / 14)
        rings += [(h * z, s * r * 0.82), (h * (z + 0.006), s * r), (h * (z + 0.012), s * r * 0.98)]
    rings += [(h * 0.875, s * 0.03), (h * 0.92, s * 0.035), (h, 0.01)]
    loft(mesh, mat, circle(16), rings)
