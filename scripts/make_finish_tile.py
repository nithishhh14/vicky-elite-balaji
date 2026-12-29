"""Draw the printed tile used by the "Move the light" demo on the website.

Why it is drawn and not photographed or AI-generated: those pictures have
light and shadow painted into them, so a moving lamp cannot change them (that
was the fault with the version before 2026-12-29). Here the colours carry no
light at all, and the relief is a true height map. The website's shader
(website/src/scripts/tile-light.ts) then does all of the lighting.

Writes, into website/public/media/finish-demo/ :
  lotus-colour.webp   the flat print
  lotus-relief.webp   greyscale, three planes stacked: slope x, slope y (both
                      1024 px), then height (512 px). Greyscale because WebP
                      stores colour at half resolution, which ruins slopes.

Run:  python scripts/make_finish_tile.py
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "website/public/media/finish-demo"
SIZE = 1024
SS = 2  # drawn at twice the size, then reduced, so edges are smooth
N = SIZE * SS
RELIEF = 0.055  # tallest point, in tile widths
SLOPE_RANGE = 2.0  # must match SLOPE_RANGE in tile-light.ts

yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
X = (xx + 0.5) / N  # 0..1, left to right
Y = 1 - (yy + 0.5) / N  # 0..1, bottom to top


def soften(a: np.ndarray, sigma: float) -> np.ndarray:
    r = int(sigma * 3) + 1
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k = (k / k.sum()).astype(np.float32)
    for axis in (0, 1):
        pad = [(r, r) if i == axis else (0, 0) for i in (0, 1)]
        b = np.pad(a, pad, mode="edge")
        out = np.zeros_like(a)
        for i, w in enumerate(k):
            out += w * (b[i : i + a.shape[0]] if axis == 0 else b[:, i : i + a.shape[1]])
        a = out
    return a


def rgb(h: str) -> np.ndarray:
    v = np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
    return v


def mix(a, b, t):
    return a + (b - a) * t[..., None]


def step(a: float, b: float, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


GOLD = rgb("#cf9f4a")
GOLD_DEEP = rgb("#a97a2c")

# The ground: deep green, a touch lighter low down like water.
colour = mix(np.broadcast_to(rgb("#123f3c"), (N, N, 3)).copy(), rgb("#1f655d"), step(0.95, 0.0, Y))
height = np.zeros((N, N), np.float32)


def window(x0, x1, y0, y1):
    """The part of the canvas a piece can touch. Working on that alone is what
    keeps this to seconds instead of minutes."""
    px = lambda v: int(np.clip(v * N, 0, N))
    return slice(px(1 - y1), px(1 - y0) + 1), slice(px(x0), px(x1) + 1)


def lay(at, mask, col, h):
    """Paint one piece over what is there: colour, and its own height."""
    colour[at] = colour[at] * (1 - mask[..., None]) + col * mask[..., None]
    height[at] = height[at] * (1 - mask) + h * mask


# Ripples in the water: thin rings around the flower's foot.
RX, RY = 0.5, 0.2
ring = np.sqrt((X - RX) ** 2 + ((Y - RY) * 2.7) ** 2)
wave = np.cos(ring * 2 * np.pi / 0.082)
line = step(0.80, 0.97, wave) * step(1.02, 0.55, ring) * step(0.60, 0.42, Y)
colour = mix(colour, rgb("#4f9a8c"), line * 0.55)
height += 0.012 * step(0.2, 1.0, wave) * step(1.02, 0.5, ring) * step(0.62, 0.40, Y)


def leaf(cx, cy, r, squash, turn, base, light="#5fa577", dark="#1f6a4d"):
    """A lotus pad seen at an angle: round, notched, veins from the middle."""
    at = window(cx - r * 1.1, cx + r * 1.1, cy - r * squash * 1.1, cy + r * squash * 1.1)
    dx, dy = X[at] - cx, (Y[at] - cy) / squash
    a = np.arctan2(dy, dx)
    d = np.sqrt(dx * dx + dy * dy)
    rim = r * (1 + 0.035 * np.sin(a * 7 + turn * 3) + 0.018 * np.sin(a * 13 + turn))
    off = np.abs(np.angle(np.exp(1j * (a - turn))))
    rim = rim * (1 - 0.92 * np.exp(-((off / 0.085) ** 2)))  # the notch
    u = d / np.maximum(rim, 1e-4)
    mask = step(1.004, 0.992, u)
    veins = 13
    phase = (a - turn) * veins / (2 * np.pi) + 0.5
    v = np.abs(phase - np.round(phase)) * 2 * np.pi / veins * d / r  # distance to a vein
    vein = np.exp(-((v / 0.016) ** 2)) * step(0.02, 0.12, u) * step(1.0, 0.86, u)
    col = mix(np.broadcast_to(rgb(light), (*d.shape, 3)), rgb(dark), step(0.15, 1.05, u))
    col = mix(col, rgb("#b8d9a8"), vein * 0.6)
    col = mix(col, GOLD, step(0.965, 0.985, u))
    quilt = np.cos((phase - np.round(phase)) * 2 * np.pi) * 0.5 + 0.5  # pillow between veins
    h = base + 0.020 * step(1.0, 0.90, u) + 0.016 * (1 - quilt) * step(0.05, 0.5, u) * step(1.0, 0.75, u) + 0.016 * step(0.72, 0.98, u)
    lay(at, mask, col, h)


def petal(bx, by, angle, length, width, base, bend=0.0, tip="#c23a67", foot="#fbe9dc", rise=0.03, dome=0.030):
    """One petal from its foot (bx, by), leaning `angle` degrees from upright."""
    t = np.deg2rad(angle)
    reach = abs(bend) * length + width / 2 + 0.01
    ex, ey = bx + length * np.sin(t), by + length * np.cos(t)
    at = window(min(bx, ex) - reach, max(bx, ex) + reach, min(by, ey) - reach, max(by, ey) + reach)
    dx, dy = X[at] - bx, Y[at] - by
    s = dx * np.sin(t) + dy * np.cos(t)
    c = dx * np.cos(t) - dy * np.sin(t)
    u = s / length
    c = c - bend * length * np.clip(u, 0, 1) ** 2
    uu = np.clip(u, 1e-4, 1 - 1e-4)
    a, b = 1.0, 0.86
    peak = a / (a + b)
    prof = (uu**a * (1 - uu) ** b) / (peak**a * (1 - peak) ** b)
    half = width / 2 * prof
    v = c / np.maximum(half, 1e-4)
    inside = (u > 0) & (u < 1)
    edge = (1 - np.abs(v)) * half  # distance in from the side, in tile widths
    mask = np.where(inside, step(-0.0008, 0.0010, edge), 0).astype(np.float32)
    av = np.clip(np.abs(v), 0, 1)
    col = mix(np.broadcast_to(rgb(foot), (*u.shape, 3)), rgb(tip), step(0.18, 1.0, uu + 0.10 * (av - 0.4)))
    vein = step(0.72, 1.0, np.cos(v * np.pi * 5)) * step(0.10, 0.35, uu) * step(1.0, 0.72, uu) * (1 - av * 0.5)
    col = mix(col, rgb("#a82853"), vein * 0.28)
    col = mix(col, GOLD, step(0.0062, 0.0040, edge))
    body = np.sqrt(np.clip(1 - av**2, 0, 1))
    h = (
        base
        + 0.011 * step(0.0, 0.007, edge)  # a clean raised edge
        + dome * body * step(0.0, 0.45, uu)  # full in the middle
        + rise * uu**1.5  # tips stand proud
        - 0.0032 * vein  # veins pressed in
        + 0.006 * np.exp(-((v / 0.07) ** 2)) * step(0.95, 0.5, uu)  # mid rib
    )
    lay(at, mask, col, h)


# Pads behind, then the flower from back to front.
leaf(0.205, 0.235, 0.235, 0.50, 0.9, 0.006)
leaf(0.815, 0.265, 0.215, 0.50, 2.5, 0.006)
leaf(0.60, 0.115, 0.170, 0.46, -1.2, 0.022, light="#79b886", dark="#2a7a58")


def stem(points, r, col="#4f9468"):
    p = np.array(points)
    at = window(p[:, 0].min() - 0.02, p[:, 0].max() + 0.02, p[:, 1].min() - 0.02, p[:, 1].max() + 0.02)
    x, y = X[at], Y[at]
    d = np.full(x.shape, 9.0, np.float32)
    ts = np.linspace(0, 1, 40)
    curve = [(1 - k) ** 2 * p[0] + 2 * k * (1 - k) * p[1] + k * k * p[2] for k in ts]
    for q0, q1 in zip(curve, curve[1:]):
        e = q1 - q0
        k = np.clip(((x - q0[0]) * e[0] + (y - q0[1]) * e[1]) / (e @ e), 0, 1)
        d = np.minimum(d, np.hypot(x - q0[0] - k * e[0], y - q0[1] - k * e[1]))
    lay(at, step(r * 1.05, r * 0.95, d), np.broadcast_to(rgb(col), (*d.shape, 3)), 0.008 + 0.018 * np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1)))


# A bud on each side, on its own stem.
for bx, by, sx, lean, k in ((0.165, 0.60, 0.22, -7, 1.0), (0.855, 0.545, 0.80, 8, 0.86)):
    stem([(sx, 0.24), (sx + (bx - sx) * 0.2, 0.44), (bx, by + 0.02)], 0.0075 * k)
    petal(bx - 0.012 * k, by, lean - 13, 0.17 * k, 0.085 * k, 0.012, 0.05)
    petal(bx + 0.012 * k, by, lean + 13, 0.17 * k, 0.085 * k, 0.012, -0.05)
    petal(bx, by - 0.004, lean, 0.185 * k, 0.092 * k, 0.026)
    petal(bx - 0.006 * k, by - 0.012, lean - 24, 0.082 * k, 0.05 * k, 0.034, 0.10, tip="#5fa577", foot="#2a7a58", rise=0.01, dome=0.014)
    petal(bx + 0.006 * k, by - 0.012, lean + 24, 0.082 * k, 0.05 * k, 0.034, -0.10, tip="#5fa577", foot="#2a7a58", rise=0.01, dome=0.014)

FX, FY = 0.5, 0.285
# back row
for a in (-64, 64, -43, 43, -21, 21, 0):
    petal(FX + a * 0.0004, FY, a, 0.545 - abs(a) * 0.0011, 0.185, 0.014, -a * 0.0004, tip="#b52f5e", foot="#f3c9c4")
# middle row
for a in (-76, 76, -53, 53, -32, 32, -11, 11):
    petal(FX + a * 0.0006, FY - 0.004, a, 0.440 - abs(a) * 0.0006, 0.180, 0.034, -a * 0.0005, tip="#cc4672", foot="#fae0d3")
# front row
for a in (-88, 88, -64, 64, -41, 41, -20, 20, 0):
    petal(FX + a * 0.0006, FY - 0.010, a, 0.325 - abs(a) * 0.0002, 0.158, 0.056, -a * 0.0006, tip="#de6488", foot="#fff3e6")
# the lowest petals, opening outwards over the water and meeting in the middle
for a in (-158, 158, -132, 132, -108, 108):
    petal(FX + np.sign(a) * 0.004, FY + 0.006, a, 0.300 - (abs(a) - 108) * 0.0030, 0.104, 0.070, np.sign(a) * -0.16, tip="#e47d99", foot="#fff3e6", rise=0.02, dome=0.022)

# The print sits inside its border: plain ground outside the inner line.
inset = np.minimum(np.minimum(X, 1 - X), np.minimum(Y, 1 - Y))
out = step(0.0440, 0.0425, inset)
colour = mix(colour, rgb("#113a37"), out)
height *= 1 - out

# A thin double line in gold just inside the tile's edge.
for at, w in ((0.030, 0.0034), (0.043, 0.0014)):
    d = np.abs(inset - at)
    m = step(w * 1.25, w * 0.8, d)
    lay(np.s_[:, :], m, np.broadcast_to(GOLD, (N, N, 3)), height + 0.010 * np.sqrt(np.clip(1 - (d / (w * 1.3)) ** 2, 0, 1)))

# Glaze runs softly over raised work: round the relief, then measure it.
height = soften(height, 1.6 * SS)
height -= height.min()
height *= RELIEF / height.max()


def reduce(a, k):
    return a.reshape(a.shape[0] // k, k, a.shape[1] // k, k, *a.shape[2:]).mean((1, 3))


h = reduce(height, SS)
gy, gx = np.gradient(h, 1 / SIZE)
gy = -gy  # y points up
print("height up to %.3f tile widths; slope 99.5%%: %.2f, max %.2f" % (h.max(), np.quantile(np.hypot(gx, gy), 0.995), np.hypot(gx, gy).max()))
enc = lambda s: np.clip(s / SLOPE_RANGE * 0.5 + 0.5, 0, 1)
half = np.full((SIZE // 2, SIZE), 0.5, np.float32)
half[:, : SIZE // 2] = reduce(h, 2) / h.max()
atlas = np.vstack([enc(gx), enc(gy), half])

OUT.mkdir(parents=True, exist_ok=True)
to8 = lambda a: (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
Image.fromarray(to8(reduce(colour, SS))).save(OUT / "lotus-colour.webp", quality=86, method=6)
Image.fromarray(to8(atlas)).convert("RGB").save(OUT / "lotus-relief.webp", quality=88, method=6)
print("HEIGHT_MAX = %.4f" % h.max())
for f in sorted(OUT.glob("lotus-*.webp")):
    print(f.name, f.stat().st_size // 1024, "KB")
