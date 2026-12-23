"""สร้างพื้นผิว PBR แบบต่อกันได้ (tileable) ด้วย numpy ไม่ใช้ภาพของผู้อื่น"""
import numpy as np

N = 1024


def noise(seed, beta=2.0, lo=1, hi=400):
    """สัญญาณรบกวนแบบ fractal ที่ต่อขอบได้ ค่าเฉลี่ย 0 ส่วนเบี่ยงเบน 1"""
    rng = np.random.default_rng(seed)
    f = np.hypot(*np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N))
    amp = np.where((f >= lo) & (f <= hi), np.maximum(f, 1e-6) ** (-beta / 2), 0)
    out = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * amp).real
    return (out - out.mean()) / out.std()


def step(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    return a * (1 - t[..., None]) + b * t[..., None]


def rgb(r, g, b):
    return np.array([r, g, b], float) / 255


def bricks(cols, rows, mortar, seed, jitter=0.12):
    """คืนค่า (ความสูง 0-1, หมายเลขอิฐแบบสุ่ม 0-1, หน้ากากปูนสอ)"""
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:N, 0:N] / N
    wob = noise(seed + 1, 2.2, 2, 60) * 0.0012
    v = (y + wob) * rows
    row = np.floor(v).astype(int) % rows
    u = (x + wob) * cols + (row % 2) * 0.5 + rng.uniform(-jitter, jitter, rows)[row]
    col = np.floor(u).astype(int) % cols
    fu, fv = u % 1, v % 1
    edge = np.minimum(np.minimum(fu, 1 - fu) * (rows / cols), np.minimum(fv, 1 - fv))
    face = step(edge, mortar * 0.5, mortar * 1.5)
    return face, rng.random((rows, cols))[row, col], 1 - face


def normal_map(height, strength):
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * strength
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength
    n = np.dstack([-dx, -dy, np.ones_like(height)])
    return n / np.linalg.norm(n, axis=2, keepdims=True) * 0.5 + 0.5


def brick_color(tone, fine, seed):
    c = mix(np.broadcast_to(rgb(104, 62, 44), (N, N, 3)), np.broadcast_to(rgb(154, 98, 70), (N, N, 3)), tone)
    return c * (1 + 0.10 * fine)[..., None]


def make():
    fine, mid, big = noise(1, 0.8, 30, 500), noise(2, 1.8, 6, 200), noise(3, 2.6, 1, 24)
    out = {}

    # อิฐโบราณที่มีคราบและปูนฉาบหลงเหลือ
    face, tone, mortar = bricks(8, 28, 0.09, 10)
    c = mix(brick_color(tone, fine, 0), np.broadcast_to(rgb(150, 132, 112), (N, N, 3)), mortar * 0.8)
    stain = step(big + 0.35 * mid, 0.1, 1.9)
    c = mix(c, np.broadcast_to(rgb(58, 50, 44), (N, N, 3)), stain * 0.60)
    patch = step(noise(7, 2.8, 1, 30) + 0.18 * mid, 1.55, 1.75) * 0.75
    plaster = np.broadcast_to(rgb(186, 174, 152), (N, N, 3)) * (1 + 0.06 * fine + 0.07 * mid)[..., None]
    c = mix(c, plaster, patch)
    h = face * (0.75 + 0.25 * tone) + 0.10 * fine + 0.12 * mid
    h = h * (1 - patch) + patch * (1.35 + 0.05 * mid)
    out["ruin_brick"] = (c, normal_map(h, 2.6), 0.92 - 0.04 * patch)

    # ปูนฉาบขาวแบบโบราณ
    lime = np.broadcast_to(rgb(222, 212, 190), (N, N, 3)) * (1 + 0.030 * mid + 0.018 * fine)[..., None]
    lime = mix(lime, np.broadcast_to(rgb(176, 160, 132), (N, N, 3)), step(big + 0.5 * mid, 0.9, 2.6) * 0.45)
    out["stucco"] = (lime, normal_map(0.25 * mid + 0.10 * fine, 1.1), 0.82 + 0 * fine)

    # ทองจังโก: แผ่นโลหะปิดทองต่อกันเป็นตาราง
    y, x = np.mgrid[0:N, 0:N] / N
    gu, gv = x * 6 % 1, y * 6 % 1
    seam = 1 - step(np.minimum(np.minimum(gu, 1 - gu), np.minimum(gv, 1 - gv)), 0.008, 0.03)
    plate = np.random.default_rng(5).random((6, 6))[(y * 6).astype(int), (x * 6).astype(int)]
    gold = np.broadcast_to(rgb(226, 170, 74), (N, N, 3)) * (0.93 + 0.12 * plate + 0.025 * mid)[..., None]
    gold = mix(gold, np.broadcast_to(rgb(120, 78, 32), (N, N, 3)), seam * 0.55)
    out["gold"] = (gold, normal_map(-0.8 * seam + 0.16 * mid + 0.03 * fine, 1.2), np.clip(0.34 + 0.05 * mid + 0.25 * seam, 0.2, 0.8))

    # กระเบื้องดินเผา
    tv = y * 14
    tr = tv.astype(int)
    tu = x * 18 + (tr % 2) * 0.5
    round_ = np.sqrt(np.clip(1 - (2 * (tu % 1) - 1) ** 2, 0, 1))
    tt = np.random.default_rng(6).random((14, 18))[tr % 14, tu.astype(int) % 18]
    tile = mix(np.broadcast_to(rgb(122, 58, 38), (N, N, 3)), np.broadcast_to(rgb(168, 88, 56), (N, N, 3)), tt) * (0.55 + 0.45 * step(tv % 1, 0, 0.18) + 0.05 * fine)[..., None]
    out["roof_tile"] = (tile, normal_map(round_ * 0.9 + (tv % 1) * 1.6, 2.2), 0.8 + 0 * fine)

    # พื้นอิฐปู
    face, tone, mortar = bricks(6, 12, 0.05, 20, 0.02)
    p = mix(brick_color(tone, fine, 0) * 0.95, np.broadcast_to(rgb(88, 78, 62), (N, N, 3)), np.clip(mortar + step(big, 0.6, 2) * 0.5, 0, 1))
    out["paving"] = (p, normal_map(face * 0.8 + 0.14 * mid, 1.8), 0.93 + 0 * fine)

    # หญ้า
    g = mix(np.broadcast_to(rgb(74, 88, 40), (N, N, 3)), np.broadcast_to(rgb(116, 122, 62), (N, N, 3)), step(mid + 0.6 * fine, -1.2, 1.6))
    g = mix(g, np.broadcast_to(rgb(132, 110, 76), (N, N, 3)), step(big + 0.4 * mid, 1.0, 2.2) * 0.6)
    out["grass"] = (g, normal_map(0.5 * fine + 0.3 * mid, 1.6), 0.97 + 0 * fine)

    # ไม้ทาสีแดงและประตู
    grain = np.sin((x * 40 + 0.4 * noise(9, 2.4, 1, 20)) * 2 * np.pi)
    w = np.broadcast_to(rgb(104, 34, 24), (N, N, 3)) * (1 + 0.10 * grain + 0.05 * fine)[..., None]
    out["red_wood"] = (w, normal_map(0.15 * grain, 1.0), 0.6 + 0 * fine)

    # ศิลาแลง ก้อนใหญ่ผิวพรุน
    face, tone, mortar = bricks(5, 9, 0.05, 31, 0.10)
    pore = step(noise(12, 0.6, 40, 400), 0.9, 1.9)
    l = mix(np.broadcast_to(rgb(112, 66, 44), (N, N, 3)), np.broadcast_to(rgb(150, 96, 62), (N, N, 3)), tone) * (1 + 0.10 * mid - 0.32 * pore)[..., None]
    l = mix(l, np.broadcast_to(rgb(66, 54, 44), (N, N, 3)), np.clip(mortar * 0.7 + step(big + 0.35 * mid, 0.4, 2.0) * 0.5, 0, 1))
    out["laterite"] = (l, normal_map(face * 0.8 + 0.22 * mid - 0.35 * pore, 2.0), 0.95 + 0 * fine)

    # ผิวน้ำนิ่ง
    a = np.broadcast_to(rgb(52, 70, 66), (N, N, 3)) * (1 + 0.05 * big)[..., None]
    out["water"] = (a, normal_map(0.10 * noise(13, 2.2, 4, 60), 0.5), 0.12 + 0 * fine)
    return {k: (np.clip(a, 0, 1), b, np.broadcast_to(np.clip(r, 0, 1), (N, N))) for k, (a, b, r) in out.items()}


def leaves():
    """กลุ่มใบไม้พร้อมช่องโปร่งใสสำหรับต้นไม้"""
    n = 512
    rng = np.random.default_rng(11)
    y, x = np.mgrid[0:n, 0:n] / n
    img = np.zeros((n, n, 4))
    img[..., :3] = rgb(62, 82, 34)
    for _ in range(150):
        r, a = 0.42 * np.sqrt(rng.random()), rng.uniform(0, 2 * np.pi)
        cx, cy, t = 0.5 + r * np.cos(a), 0.5 + r * np.sin(a), rng.uniform(0, 2 * np.pi)
        L, W = rng.uniform(0.05, 0.085), rng.uniform(0.016, 0.028)
        u = (x - cx) * np.cos(t) + (y - cy) * np.sin(t)
        v = -(x - cx) * np.sin(t) + (y - cy) * np.cos(t)
        m = (np.abs(u) < L) & (np.abs(v) < W * (1 - (u / L) ** 2))
        shade = rng.uniform(0.7, 1.35)
        img[m, :3] = np.clip(rgb(76, 98, 40) * shade * (1 + 1.6 * np.abs(v[m] / W)[:, None] * 0.12), 0, 1)
        img[m, 3] = 1
    return img
