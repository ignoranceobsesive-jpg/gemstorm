#!/usr/bin/env python3
"""
GEMSTORM - Background & UI Image Generator
Generates all background and UI images for the GEMSTORM match-3 game.
Cyberpunk aesthetic: deep purples, neon blues, electric greens, dark backgrounds.
"""

import math
import random
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# ─── Constants ────────────────────────────────────────────────────────────────
W, H = 1920, 1080
BG_DIR = "/home/z/my-project/public/images/backgrounds"
UI_DIR = "/home/z/my-project/public/images/ui"
CHAR_DIR = "/home/z/my-project/public/images/characters"

# Cyberpunk palette
DEEP_PURPLE = (45, 27, 105)      # #2D1B69
NEON_BLUE = (0, 212, 255)        # #00D4FF
ELEC_GREEN = (57, 255, 20)       # #39FF14
DARK = (5, 5, 16)                # #050510
DARK_PURPLE = (20, 10, 50)
MID_PURPLE = (80, 40, 140)
LIGHT_PURPLE = (140, 80, 200)
HOT_PINK = (255, 20, 147)
NEON_PINK = (255, 0, 200)
GOLD = (255, 215, 0)
ORANGE = (255, 140, 0)
RED = (255, 50, 50)
YELLOW = (255, 255, 0)
ICE_BLUE = (150, 220, 255)
FOREST_GREEN = (20, 100, 40)
LAVA_RED = (200, 50, 0)
SAND = (210, 180, 120)
OCEAN_BLUE = (0, 40, 120)
OCEAN_DEEP = (0, 10, 40)
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)

random.seed(42)

# ─── Utility Functions ────────────────────────────────────────────────────────

def ensure_dirs():
    for d in [BG_DIR, UI_DIR, CHAR_DIR]:
        os.makedirs(d, exist_ok=True)


def lerp_color(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))


def add_gradient(img, top_color, bottom_color, alpha=255):
    """Vertical gradient overlay."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for y in range(img.size[1]):
        t = y / img.size[1]
        color = lerp_color(top_color, bottom_color, t)
        draw.line([(0, y), (img.size[0], y)], fill=(*color, alpha))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def add_radial_gradient(img, center, radius, inner_color, outer_color, alpha=180):
    """Radial gradient overlay."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    pixels = overlay.load()
    cx, cy = center
    for y in range(img.size[1]):
        for x in range(img.size[0]):
            dist = math.sqrt((x - cx)**2 + (y - cy)**2)
            t = min(1.0, dist / radius)
            color = lerp_color(inner_color, outer_color, t)
            pixels[x, y] = (*color, int(alpha * (1 - t * 0.5)))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def add_stars(img, count=200, max_brightness=255):
    """Add star particles."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for _ in range(count):
        x = random.randint(0, img.size[0] - 1)
        y = random.randint(0, img.size[1] - 1)
        brightness = random.randint(min(100, max_brightness), max(max_brightness, 100))
        size = random.choice([1, 1, 1, 2, 2, 3])
        # Some stars have color tints
        tint = random.choice([WHITE, WHITE, WHITE, NEON_BLUE, LIGHT_PURPLE, ELEC_GREEN])
        color = lerp_color(tint, WHITE, 0.5)
        color = tuple(int(c * brightness / 255) for c in color)
        draw.ellipse([x, y, x + size, y + size], fill=(*color, brightness))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def add_noise(img, intensity=20):
    """Add subtle noise texture."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    pixels = overlay.load()
    for y in range(img.size[1]):
        for x in range(img.size[0]):
            n = random.randint(-intensity, intensity)
            pixels[x, y] = (128 + n, 128 + n, 128 + n, 25)
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def add_scanlines(img, gap=3, alpha=25):
    """Add CRT-style scanlines."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for y in range(0, img.size[1], gap):
        draw.line([(0, y), (img.size[0], y)], fill=(0, 0, 0, alpha))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def add_glow(img, x, y, radius, color, alpha=100):
    """Add a soft glow at position."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for r in range(radius, 0, -2):
        t = r / radius
        a = int(alpha * (1 - t))
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(*color, a))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def add_particles(img, count=50, color=NEON_BLUE, y_range=(0.2, 0.8)):
    """Add floating particle effects."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for _ in range(count):
        x = random.randint(0, img.size[0] - 1)
        y = random.randint(int(img.size[1] * y_range[0]), int(img.size[1] * y_range[1]) - 1)
        size = random.randint(1, 4)
        alpha = random.randint(30, 150)
        draw.ellipse([x, y, x + size, y + size], fill=(*color, alpha))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def add_light_rays(img, origin_x, origin_y, count=8, color=NEON_BLUE, length=800, alpha=30):
    """Add light ray beams from a point."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for i in range(count):
        angle = (i / count) * math.pi + random.uniform(-0.1, 0.1)
        ex = origin_x + int(math.cos(angle) * length)
        ey = origin_y + int(math.sin(angle) * length)
        for w in range(6, 0, -1):
            a = int(alpha * (1 - w / 6))
            draw.line([(origin_x, origin_y), (ex, ey)], fill=(*color, a), width=w)
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def draw_city_skyline(draw, w, h, color=DARK_PURPLE, building_color=(15, 8, 35)):
    """Draw a cyberpunk city skyline."""
    # Buildings
    x = 0
    while x < w:
        bw = random.randint(30, 100)
        bh = random.randint(100, 500)
        by = h - bh
        # Building body
        draw.rectangle([x, by, x + bw, h], fill=building_color)
        # Building edge glow
        draw.line([(x, by), (x, h)], fill=(*NEON_BLUE, 40), width=1)
        draw.line([(x + bw, by), (x + bw, h)], fill=(*NEON_BLUE, 40), width=1)
        # Windows
        for wy in range(by + 10, h - 20, 20):
            for wx in range(x + 5, x + bw - 5, 15):
                if random.random() < 0.6:
                    wc = random.choice([NEON_BLUE, HOT_PINK, ELEC_GREEN, (255, 255, 100), (100, 100, 150)])
                    bright = random.randint(80, 255)
                    wc = tuple(int(c * bright / 255) for c in wc)
                    draw.rectangle([wx, wy, wx + 6, wy + 8], fill=(*wc, bright))
        x += bw + random.randint(2, 15)


def draw_hex_pattern(img, size=40, color=NEON_BLUE, alpha=20):
    """Draw a subtle hexagonal pattern."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = img.size
    dx = size * 1.5
    dy = size * math.sqrt(3)
    row = 0
    for y in range(-int(dy), h + int(dy), int(dy)):
        offset = dx / 2 if row % 2 else 0
        for x in range(-int(dx), w + int(dx), int(dx)):
            cx = x + offset
            cy = y
            points = []
            for i in range(6):
                angle = math.pi / 3 * i + math.pi / 6
                px = cx + size * 0.45 * math.cos(angle)
                py = cy + size * 0.45 * math.sin(angle)
                points.append((px, py))
            draw.polygon(points, outline=(*color, alpha))
        row += 1
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def draw_crystal(img, x, y, size, color=DEEP_PURPLE, glow_color=NEON_BLUE):
    """Draw a crystal shape with glow."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    # Glow
    for r in range(size * 3, size, -4):
        t = (r - size) / (size * 2)
        a = int(40 * (1 - t))
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(*glow_color, a))
    # Crystal body
    points = [
        (x, y - size),           # top
        (x + size * 0.4, y - size * 0.2),  # right upper
        (x + size * 0.3, y + size * 0.5),  # right lower
        (x, y + size),           # bottom
        (x - size * 0.3, y + size * 0.5),  # left lower
        (x - size * 0.4, y - size * 0.2),  # left upper
    ]
    draw.polygon(points, fill=color, outline=glow_color)
    # Highlight
    hl_points = [
        (x, y - size),
        (x + size * 0.4, y - size * 0.2),
        (x + size * 0.1, y + size * 0.2),
        (x - size * 0.1, y + size * 0.1),
    ]
    draw.polygon(hl_points, fill=(*[min(255, c + 60) for c in color], 120))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def draw_mountain_silhouette(draw, w, h, base_y, color, peaks=5, roughness=0.3):
    """Draw a mountain range silhouette."""
    points = [(0, h)]
    for i in range(peaks):
        px = int(w * (i + 0.5) / peaks + random.randint(-50, 50))
        py = base_y - random.randint(80, 300)
        points.append((px, py))
        # Valley
        vx = int(w * (i + 1) / peaks + random.randint(-30, 30))
        vy = base_y - random.randint(0, 50)
        points.append((vx, vy))
    points.append((w, h))
    draw.polygon(points, fill=color)


def draw_tree(img, x, y, size, color=FOREST_GREEN, trunk_color=(60, 30, 10)):
    """Draw a mystical tree."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    # Trunk
    tw = size // 8
    draw.rectangle([x - tw, y, x + tw, y + size], fill=trunk_color)
    # Canopy - multiple overlapping circles
    for _ in range(5):
        cx = x + random.randint(-size // 2, size // 2)
        cy = y - random.randint(0, size // 2)
        r = random.randint(size // 4, size // 2)
        c = lerp_color(color, (0, 0, 0), random.uniform(0, 0.3))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c)
    # Glow particles
    for _ in range(8):
        px = x + random.randint(-size // 2, size // 2)
        py = y - random.randint(-size // 2, size // 2)
        ps = random.randint(2, 5)
        draw.ellipse([px, py, px + ps, py + ps], fill=(*ELEC_GREEN, 100))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


# ─── Background Generators ────────────────────────────────────────────────────

def gen_main_menu():
    """Cyberpunk city skyline with neon signs, dark purple sky with stars."""
    img = Image.new("RGBA", (W, H), DARK)
    # Sky gradient
    img = add_gradient(img, (30, 10, 60), DARK)
    # Stars
    img = add_stars(img, 300, 200)
    # Moon glow
    img = add_glow(img, 1500, 200, 200, (200, 180, 255), 50)
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw.ellipse([1460, 160, 1540, 240], fill=(220, 200, 255, 180))
    img = Image.alpha_composite(img, overlay)
    # City skyline
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw_city_skyline(draw, W, H, building_color=(12, 6, 30))
    img = Image.alpha_composite(img, overlay)
    # Neon signs
    for _ in range(5):
        sx = random.randint(100, W - 200)
        sy = random.randint(200, 600)
        sw = random.randint(60, 150)
        sh = random.randint(20, 40)
        sc = random.choice([NEON_BLUE, HOT_PINK, ELEC_GREEN, NEON_PINK])
        img = add_glow(img, sx + sw // 2, sy + sh // 2, 60, sc, 40)
        overlay2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw2 = ImageDraw.Draw(overlay2)
        draw2.rectangle([sx, sy, sx + sw, sy + sh], fill=(*sc, 120))
        img = Image.alpha_composite(img, overlay2)
    # Light rays from signs
    img = add_light_rays(img, 960, 540, count=12, color=(100, 50, 180), length=600, alpha=15)
    # Particles
    img = add_particles(img, 80, NEON_BLUE, (0.1, 0.9))
    img = add_particles(img, 40, ELEC_GREEN, (0.2, 0.8))
    # Noise
    img = add_noise(img, 15)
    # Scanlines
    img = add_scanlines(img, 3, 15)
    # Vignette
    img = add_radial_gradient(img, (960, 540), 900, (0, 0, 0), BLACK, 60)
    img.convert("RGB").save(os.path.join(BG_DIR, "main_menu.png"), "PNG")
    print("  main_menu.png")


def gen_level_select():
    """Floating islands/staircase path in space."""
    img = Image.new("RGBA", (W, H), DARK)
    # Space gradient
    img = add_gradient(img, (20, 5, 50), (5, 0, 20))
    # Stars
    img = add_stars(img, 500, 255)
    # Nebula glow
    img = add_glow(img, 400, 300, 400, DEEP_PURPLE, 30)
    img = add_glow(img, 1400, 400, 350, (0, 40, 100), 25)
    # Floating islands
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for i in range(8):
        ix = 150 + i * 220 + random.randint(-30, 30)
        iy = 500 + int(math.sin(i * 0.8) * 150) + random.randint(-20, 20)
        iw = random.randint(80, 160)
        ih = 30
        # Island body
        island_color = lerp_color((40, 25, 80), (60, 35, 100), random.random())
        draw.ellipse([ix, iy, ix + iw, iy + ih], fill=island_color)
        # Island top
        draw.ellipse([ix + 5, iy - 8, ix + iw - 5, iy + ih // 2], fill=(50, 35, 90))
        # Crystal on top
        for _ in range(random.randint(1, 3)):
            cx = ix + random.randint(20, iw - 20)
            cs = random.randint(8, 20)
            draw.polygon([
                (cx, iy - 8 - cs),
                (cx + cs // 3, iy - 8),
                (cx - cs // 3, iy - 8)
            ], fill=NEON_BLUE)
    # Path/bridge between islands
    for i in range(7):
        x1 = 150 + i * 220 + random.randint(80, 140)
        x2 = 150 + (i + 1) * 220 + random.randint(-30, 30) + 40
        y1 = 500 + int(math.sin(i * 0.8) * 150) + 10
        y2 = 500 + int(math.sin((i + 1) * 0.8) * 150) + 10
        draw.line([(x1, y1), (x2, y2)], fill=(*NEON_BLUE, 60), width=3)
        # Dots along path
        steps = 5
        for s in range(steps):
            t = s / steps
            px = int(x1 + (x2 - x1) * t)
            py = int(y1 + (y2 - y1) * t)
            draw.ellipse([px - 3, py - 3, px + 3, py + 3], fill=(*NEON_BLUE, 100))
    img = Image.alpha_composite(img, overlay)
    # Glows
    for i in range(8):
        ix = 150 + i * 220 + 50
        iy = 500 + int(math.sin(i * 0.8) * 150)
        img = add_glow(img, ix, iy, 40, NEON_BLUE, 20)
    img = add_particles(img, 60, NEON_BLUE, (0.1, 0.9))
    img = add_particles(img, 30, LIGHT_PURPLE, (0.2, 0.7))
    img = add_noise(img, 15)
    img = add_scanlines(img, 4, 10)
    img.convert("RGB").save(os.path.join(BG_DIR, "level_select.png"), "PNG")
    print("  level_select.png")


def gen_game_board(theme="default"):
    """Dark grid background with hex pattern and neon edges - base game board."""
    img = Image.new("RGBA", (W, H), DARK)
    # Base gradient
    if theme == "default":
        img = add_gradient(img, (15, 8, 35), (5, 3, 15))
    elif theme == "night":
        img = add_gradient(img, (5, 5, 30), (2, 2, 10))
    elif theme == "fire":
        img = add_gradient(img, (40, 10, 5), (15, 3, 0))
    elif theme == "ice":
        img = add_gradient(img, (5, 20, 40), (2, 8, 20))
    elif theme == "forest":
        img = add_gradient(img, (5, 25, 10), (2, 10, 3))
    elif theme == "space":
        img = add_gradient(img, (10, 5, 30), (2, 0, 8))
    elif theme == "ocean":
        img = add_gradient(img, (0, 15, 40), (0, 5, 15))
    elif theme == "desert":
        img = add_gradient(img, (40, 30, 10), (15, 10, 3))

    # Hex pattern
    if theme == "fire":
        img = draw_hex_pattern(img, 50, LAVA_RED, 15)
    elif theme == "ice":
        img = draw_hex_pattern(img, 50, ICE_BLUE, 15)
    elif theme == "forest":
        img = draw_hex_pattern(img, 50, ELEC_GREEN, 12)
    elif theme == "space":
        img = draw_hex_pattern(img, 50, LIGHT_PURPLE, 12)
    elif theme == "ocean":
        img = draw_hex_pattern(img, 50, NEON_BLUE, 12)
    elif theme == "desert":
        img = draw_hex_pattern(img, 50, SAND, 10)
    else:
        img = draw_hex_pattern(img, 50, NEON_BLUE, 15)

    # Grid lines (subtle)
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    grid_color = NEON_BLUE if theme in ("default", "night") else \
                 LAVA_RED if theme == "fire" else \
                 ICE_BLUE if theme == "ice" else \
                 ELEC_GREEN if theme == "forest" else \
                 LIGHT_PURPLE if theme == "space" else \
                 NEON_BLUE if theme == "ocean" else \
                 SAND if theme == "desert" else NEON_BLUE
    for x in range(0, W, 80):
        draw.line([(x, 0), (x, H)], fill=(*grid_color, 8), width=1)
    for y in range(0, H, 80):
        draw.line([(0, y), (W, y)], fill=(*grid_color, 8), width=1)
    img = Image.alpha_composite(img, overlay)

    # Theme-specific elements
    if theme == "night":
        # Moon
        img = add_glow(img, 1600, 150, 150, (150, 150, 255), 30)
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        draw.ellipse([1560, 110, 1640, 190], fill=(200, 200, 255, 160))
        img = Image.alpha_composite(img, overlay)
        img = add_stars(img, 150, 150)

    elif theme == "fire":
        # Lava at bottom
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        for y in range(H - 200, H):
            t = (y - (H - 200)) / 200
            c = lerp_color((40, 0, 0), (255, 100, 0), t)
            a = int(200 * t)
            draw.line([(0, y), (W, y)], fill=(*c, a))
        img = Image.alpha_composite(img, overlay)
        img = add_particles(img, 60, ORANGE, (0.5, 1.0))
        img = add_particles(img, 40, RED, (0.6, 1.0))

    elif theme == "ice":
        # Frost edges
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        for y in range(0, 80):
            t = y / 80
            a = int(100 * (1 - t))
            draw.line([(0, y), (W, y)], fill=(*ICE_BLUE, a))
        for y in range(H - 80, H):
            t = (H - y) / 80
            a = int(100 * (1 - t))
            draw.line([(0, y), (W, y)], fill=(*ICE_BLUE, a))
        img = Image.alpha_composite(img, overlay)
        # Ice crystals
        for _ in range(15):
            ix = random.randint(50, W - 50)
            iy = random.randint(50, H - 50)
            isz = random.randint(10, 30)
            draw2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
            d2 = ImageDraw.Draw(draw2)
            d2.polygon([
                (ix, iy - isz), (ix + isz // 3, iy), (ix, iy + isz), (ix - isz // 3, iy)
            ], fill=(*ICE_BLUE, 40))
            img = Image.alpha_composite(img, draw2)
        img = add_particles(img, 40, ICE_BLUE, (0.1, 0.9))

    elif theme == "forest":
        # Trees in background
        for _ in range(12):
            tx = random.randint(0, W)
            ty = random.randint(H // 2, H - 50)
            ts = random.randint(60, 150)
            img = draw_tree(img, tx, ty, ts,
                          lerp_color(FOREST_GREEN, (0, 0, 0), 0.4),
                          (30, 15, 5))
        # Fog
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        for y in range(H - 150, H):
            t = (y - (H - 150)) / 150
            a = int(60 * t)
            draw.line([(0, y), (W, y)], fill=(0, 40, 10, a))
        img = Image.alpha_composite(img, overlay)
        img = add_particles(img, 50, ELEC_GREEN, (0.3, 0.8))

    elif theme == "space":
        img = add_stars(img, 400, 255)
        img = add_glow(img, 300, 200, 300, DEEP_PURPLE, 20)
        img = add_glow(img, 1500, 400, 250, (0, 30, 80), 20)
        # Planet
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        draw.ellipse([1400, 100, 1600, 300], fill=(30, 15, 60), outline=(*LIGHT_PURPLE, 80))
        # Ring
        draw.ellipse([1360, 160, 1640, 240], outline=(*NEON_BLUE, 60), width=2)
        img = Image.alpha_composite(img, overlay)
        img = add_particles(img, 40, LIGHT_PURPLE, (0.1, 0.9))

    elif theme == "ocean":
        # Water effect at bottom
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        for y in range(H - 300, H):
            t = (y - (H - 300)) / 300
            c = lerp_color(OCEAN_BLUE, OCEAN_DEEP, t)
            a = int(180 * t)
            draw.line([(0, y), (W, y)], fill=(*c, a))
        img = Image.alpha_composite(img, overlay)
        # Bubbles
        for _ in range(30):
            bx = random.randint(0, W)
            by = random.randint(H // 2, H)
            br = random.randint(3, 12)
            draw2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
            d2 = ImageDraw.Draw(draw2)
            d2.ellipse([bx, by, bx + br, by + br], outline=(*NEON_BLUE, 60), width=1)
            img = Image.alpha_composite(img, draw2)
        img = add_particles(img, 40, NEON_BLUE, (0.4, 1.0))

    elif theme == "desert":
        # Sand dunes
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        for i in range(3):
            dy = H - 200 + i * 50
            points = [(0, H)]
            for x in range(0, W + 50, 50):
                yy = dy + int(math.sin(x * 0.005 + i * 2) * 40) + random.randint(-5, 5)
                points.append((x, yy))
            points.append((W, H))
            sc = lerp_color(SAND, (80, 60, 30), i * 0.3)
            draw.polygon(points, fill=(*sc, 200 - i * 40))
        img = Image.alpha_composite(img, overlay)
        # Sand particles
        img = add_particles(img, 60, SAND, (0.3, 0.9))

    # Neon border glow on edges
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for i in range(8):
        a = int(40 * (1 - i / 8))
        draw.rectangle([i, i, W - i - 1, H - i - 1], outline=(*grid_color, a), width=1)
    img = Image.alpha_composite(img, overlay)

    # Noise
    img = add_noise(img, 12)
    img = add_scanlines(img, 4, 12)

    # Save
    name = "game_board" if theme == "default" else f"game_board_{theme}"
    img.convert("RGB").save(os.path.join(BG_DIR, f"{name}.png"), "PNG")
    print(f"  {name}.png")


def gen_level_complete():
    """Victory celebration with fireworks."""
    img = Image.new("RGBA", (W, H), DARK)
    img = add_gradient(img, (20, 10, 50), (5, 3, 20))
    # Stars
    img = add_stars(img, 100, 100)
    # Firework bursts
    for _ in range(10):
        fx = random.randint(100, W - 100)
        fy = random.randint(50, H // 2)
        fc = random.choice([NEON_BLUE, HOT_PINK, ELEC_GREEN, GOLD, NEON_PINK, LIGHT_PURPLE, ORANGE])
        img = add_glow(img, fx, fy, random.randint(60, 120), fc, 50)
        # Rays from burst center
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        ray_count = random.randint(8, 16)
        for r in range(ray_count):
            angle = (r / ray_count) * 2 * math.pi
            length = random.randint(40, 150)
            ex = fx + int(math.cos(angle) * length)
            ey = fy + int(math.sin(angle) * length)
            draw.line([(fx, fy), (ex, ey)], fill=(*fc, 120), width=2)
            # Sparkle at end
            draw.ellipse([ex - 3, ey - 3, ex + 3, ey + 3], fill=(*WHITE, 200))
        img = Image.alpha_composite(img, overlay)
    # Falling sparkles
    for _ in range(100):
        sx = random.randint(0, W)
        sy = random.randint(0, H)
        sc = random.choice([GOLD, WHITE, NEON_BLUE, HOT_PINK])
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        draw.ellipse([sx, sy, sx + 3, sy + 3], fill=(*sc, 150))
        img = Image.alpha_composite(img, overlay)
    # Light rays from center
    img = add_light_rays(img, 960, 400, count=16, color=GOLD, length=700, alpha=20)
    # Particles
    img = add_particles(img, 80, GOLD, (0.1, 0.9))
    img = add_noise(img, 15)
    img = add_scanlines(img, 4, 8)
    img.convert("RGB").save(os.path.join(BG_DIR, "level_complete.png"), "PNG")
    print("  level_complete.png")


def gen_game_over():
    """Dark dramatic with shattered glass effect."""
    img = Image.new("RGBA", (W, H), DARK)
    img = add_gradient(img, (30, 5, 5), (10, 2, 2))
    # Subtle red glow center
    img = add_glow(img, 960, 540, 400, RED, 15)
    # Shattered glass effect
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    cx, cy = 960, 540
    # Create crack lines
    crack_lines = []
    for i in range(20):
        angle = random.uniform(0, 2 * math.pi)
        length = random.randint(100, 500)
        ex = cx + int(math.cos(angle) * length)
        ey = cy + int(math.sin(angle) * length)
        crack_lines.append(((cx, cy), (ex, ey)))
        # Main crack
        draw.line([(cx, cy), (ex, ey)], fill=(200, 200, 220, 80), width=2)
        # Branch cracks
        for j in range(random.randint(1, 3)):
            bx = cx + int(math.cos(angle) * length * random.uniform(0.3, 0.8))
            by = cy + int(math.sin(angle) * length * random.uniform(0.3, 0.8))
            bangle = angle + random.uniform(-0.8, 0.8)
            blength = random.randint(30, 100)
            bex = bx + int(math.cos(bangle) * blength)
            bey = by + int(math.sin(bangle) * blength)
            draw.line([(bx, by), (bex, bey)], fill=(180, 180, 200, 50), width=1)
    # Shattered shards (triangles)
    for _ in range(30):
        sx = cx + random.randint(-400, 400)
        sy = cy + random.randint(-300, 300)
        size = random.randint(20, 60)
        angle = random.uniform(0, 2 * math.pi)
        p1 = (sx + int(math.cos(angle) * size), sy + int(math.sin(angle) * size))
        p2 = (sx + int(math.cos(angle + 1) * size * 0.7), sy + int(math.sin(angle + 1) * size * 0.7))
        p3 = (sx + int(math.cos(angle + 2) * size * 0.8), sy + int(math.sin(angle + 2) * size * 0.8))
        a = random.randint(10, 40)
        draw.polygon([p1, p2, p3], fill=(200, 200, 220, a), outline=(200, 200, 220, a + 20))
    img = Image.alpha_composite(img, overlay)
    # Impact glow at center
    img = add_glow(img, cx, cy, 80, WHITE, 40)
    # Dark particles
    img = add_particles(img, 40, RED, (0.2, 0.8))
    img = add_noise(img, 15)
    img = add_scanlines(img, 3, 20)
    img = add_radial_gradient(img, (960, 540), 800, (0, 0, 0), BLACK, 80)
    img.convert("RGB").save(os.path.join(BG_DIR, "game_over.png"), "PNG")
    print("  game_over.png")


def gen_shop():
    """Neon-lit cyberpunk shop interior."""
    img = Image.new("RGBA", (W, H), DARK)
    img = add_gradient(img, (15, 8, 30), (8, 4, 18))
    # Interior walls
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    # Back wall
    draw.rectangle([100, 100, W - 100, H - 100], fill=(12, 6, 25), outline=(*NEON_BLUE, 30))
    # Floor
    for y in range(H - 200, H):
        t = (y - (H - 200)) / 200
        c = lerp_color((8, 4, 18), (15, 8, 30), t)
        draw.line([(100, y), (W - 100, y)], fill=(*c, 200))
    # Shelves
    for sy in range(200, 700, 120):
        draw.rectangle([150, sy, 700, sy + 8], fill=(20, 12, 40), outline=(*NEON_BLUE, 40))
        draw.rectangle([W - 700, sy, W - 150, sy + 8], fill=(20, 12, 40), outline=(*NEON_BLUE, 40))
        # Items on shelves
        for _ in range(5):
            ix = random.randint(160, 690)
            iw = random.randint(15, 40)
            ih = random.randint(20, 50)
            ic = random.choice([NEON_BLUE, HOT_PINK, ELEC_GREEN, GOLD, LIGHT_PURPLE])
            draw.rectangle([ix, sy - ih, ix + iw, sy], fill=(*ic, 100))
    # Counter
    draw.rectangle([400, 650, W - 400, 700], fill=(18, 10, 35), outline=(*NEON_BLUE, 50))
    draw.rectangle([400, 700, W - 400, 800], fill=(12, 6, 25))
    # Neon signs on wall
    signs = [
        (300, 150, "SHOP", HOT_PINK),
        (1300, 150, "GEMS", NEON_BLUE),
        (960, 120, "GEMSTORM", ELEC_GREEN),
    ]
    for sx, sy, text, sc in signs:
        img = add_glow(img, sx, sy, 80, sc, 30)
    img = Image.alpha_composite(img, overlay)
    # Neon light strips on ceiling
    for x in range(200, W - 200, 300):
        img = add_glow(img, x, 110, 80, NEON_BLUE, 20)
    # Particles
    img = add_particles(img, 40, NEON_BLUE, (0.1, 0.9))
    img = add_particles(img, 20, GOLD, (0.3, 0.7))
    img = add_noise(img, 10)
    img = add_scanlines(img, 3, 15)
    img.convert("RGB").save(os.path.join(BG_DIR, "shop.png"), "PNG")
    print("  shop.png")


def gen_aquarium():
    """Deep underwater scene with bioluminescence."""
    img = Image.new("RGBA", (W, H), OCEAN_DEEP)
    img = add_gradient(img, (0, 30, 80), OCEAN_DEEP)
    # Light rays from top
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for i in range(6):
        x = 200 + i * 300 + random.randint(-50, 50)
        points = [(x - 30, 0), (x + 30, 0), (x + 80, H), (x - 80, H)]
        draw.polygon(points, fill=(*ICE_BLUE, 8))
    img = Image.alpha_composite(img, overlay)
    # Seaweed
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for _ in range(15):
        sx = random.randint(50, W - 50)
        for seg in range(8):
            sy = H - seg * 30
            sway = int(math.sin(seg * 0.5 + sx * 0.01) * 15)
            draw.ellipse([sx + sway - 8, sy - 15, sx + sway + 8, sy + 15],
                        fill=(0, random.randint(80, 150), random.randint(20, 60), 150))
    img = Image.alpha_composite(img, overlay)
    # Bioluminescent creatures
    for _ in range(20):
        bx = random.randint(100, W - 100)
        by = random.randint(100, H - 200)
        bc = random.choice([(0, 255, 200), NEON_BLUE, (200, 100, 255), ELEC_GREEN])
        img = add_glow(img, bx, by, random.randint(15, 40), bc, 40)
        overlay2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
        d2 = ImageDraw.Draw(overlay2)
        d2.ellipse([bx - 4, by - 4, bx + 4, by + 4], fill=(*bc, 180))
        img = Image.alpha_composite(img, overlay2)
    # Bubbles
    for _ in range(40):
        bx = random.randint(0, W)
        by = random.randint(0, H)
        br = random.randint(3, 15)
        overlay2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
        d2 = ImageDraw.Draw(overlay2)
        d2.ellipse([bx, by, bx + br, by + br], outline=(*ICE_BLUE, 40), width=1)
        d2.ellipse([bx + br // 3, by + br // 4, bx + br // 2, by + br // 2], fill=(*WHITE, 30))
        img = Image.alpha_composite(img, overlay2)
    # Fish silhouettes
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for _ in range(6):
        fx = random.randint(0, W)
        fy = random.randint(100, H - 300)
        fs = random.randint(15, 40)
        # Body
        draw.ellipse([fx, fy - fs // 3, fx + fs, fy + fs // 3], fill=(0, 0, 0, 40))
        # Tail
        draw.polygon([(fx, fy), (fx - fs // 3, fy - fs // 3), (fx - fs // 3, fy + fs // 3)],
                    fill=(0, 0, 0, 40))
    img = Image.alpha_composite(img, overlay)
    img = add_noise(img, 8)
    img = add_particles(img, 30, NEON_BLUE, (0.2, 0.9))
    img.convert("RGB").save(os.path.join(BG_DIR, "aquarium.png"), "PNG")
    print("  aquarium.png")


def gen_chapter(ch_num):
    """Generate chapter background."""
    chapters = {
        1:  ("Crystal Caves",    DEEP_PURPLE, NEON_BLUE,  "crystal"),
        2:  ("Neon City",        DARK_PURPLE, HOT_PINK,   "city"),
        3:  ("Frozen Wastes",    (5, 20, 40), ICE_BLUE,   "ice"),
        4:  ("Volcanic Core",    (40, 10, 5), LAVA_RED,   "fire"),
        5:  ("Enchanted Forest", (5, 25, 10), ELEC_GREEN, "forest"),
        6:  ("Deep Ocean",       OCEAN_BLUE,  NEON_BLUE,  "ocean"),
        7:  ("Cosmic Void",      (10, 5, 30), LIGHT_PURPLE, "space"),
        8:  ("Storm Peaks",      (20, 15, 25), (255, 255, 100), "storm"),
        9:  ("Shadow Realm",     (15, 5, 25), NEON_PINK,  "shadow"),
        10: ("Crystal Palace",   (25, 15, 60), GOLD,       "palace"),
    }
    name, base_color, accent, theme = chapters[ch_num]

    img = Image.new("RGBA", (W, H), DARK)
    img = add_gradient(img, base_color, DARK)

    if theme == "crystal":
        # Crystal caves
        img = add_stars(img, 50, 80)
        # Cave walls (dark shapes top and bottom)
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        # Top cave
        points = [(0, 0)]
        for x in range(0, W + 50, 30):
            y = 150 + int(math.sin(x * 0.02) * 50) + random.randint(-20, 20)
            points.append((x, y))
        points.append((W, 0))
        draw.polygon(points, fill=(10, 5, 25))
        # Bottom cave
        points = [(0, H)]
        for x in range(0, W + 50, 30):
            y = H - 100 - int(math.sin(x * 0.015) * 40) + random.randint(-20, 20)
            points.append((x, y))
        points.append((W, H))
        draw.polygon(points, fill=(10, 5, 25))
        img = Image.alpha_composite(img, overlay)
        # Crystals
        for _ in range(20):
            cx = random.randint(100, W - 100)
            cy = random.randint(200, H - 150)
            cs = random.randint(15, 50)
            cc = random.choice([DEEP_PURPLE, MID_PURPLE, LIGHT_PURPLE, (100, 50, 200)])
            img = draw_crystal(img, cx, cy, cs, cc, accent)
        img = add_glow(img, 960, 400, 300, DEEP_PURPLE, 15)

    elif theme == "city":
        # Neon city streets
        img = add_stars(img, 80, 100)
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        # Road
        draw.rectangle([0, H - 250, W, H], fill=(10, 5, 20))
        # Road markings
        for x in range(0, W, 80):
            draw.rectangle([x, H - 130, x + 40, H - 120], fill=(*NEON_BLUE, 60))
        # Buildings
        draw_city_skyline(draw, W, H, building_color=(15, 8, 35))
        img = Image.alpha_composite(img, overlay)
        # Neon reflections on road
        for _ in range(8):
            rx = random.randint(0, W)
            img = add_glow(img, rx, H - 180, 50, random.choice([HOT_PINK, NEON_BLUE, ELEC_GREEN]), 15)
        img = add_particles(img, 60, HOT_PINK, (0.1, 0.9))

    elif theme == "ice":
        # Frozen wastes
        img = add_stars(img, 60, 80)
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        # Snow ground
        for y in range(H - 300, H):
            t = (y - (H - 300)) / 300
            c = lerp_color((20, 40, 60), (180, 200, 220), t * 0.3)
            draw.line([(0, y), (W, y)], fill=(*c, 200))
        img = Image.alpha_composite(img, overlay)
        # Ice mountains
        draw_mountain_silhouette(ImageDraw.Draw(Image.new("RGBA", img.size, (0, 0, 0, 0))),
                                W, H, H - 300, (30, 50, 70))
        overlay2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw2 = ImageDraw.Draw(overlay2)
        draw_mountain_silhouette(draw2, W, H, H - 280, (20, 40, 60))
        img = Image.alpha_composite(img, overlay2)
        # Snow particles
        img = add_particles(img, 100, WHITE, (0.0, 1.0))
        img = add_glow(img, 960, 200, 200, ICE_BLUE, 15)

    elif theme == "fire":
        # Volcanic core
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        # Lava river
        for y in range(H - 200, H):
            t = (y - (H - 200)) / 200
            c = lerp_color((60, 20, 0), (255, 120, 0), t)
            draw.line([(0, y), (W, y)], fill=(*c, 200))
        img = Image.alpha_composite(img, overlay)
        # Volcanic mountains
        overlay2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw2 = ImageDraw.Draw(overlay2)
        draw_mountain_silhouette(draw2, W, H, H - 200, (30, 10, 5))
        img = Image.alpha_composite(img, overlay2)
        # Lava glow
        img = add_glow(img, 960, H - 100, 400, ORANGE, 30)
        # Embers
        img = add_particles(img, 80, ORANGE, (0.2, 0.9))
        img = add_particles(img, 40, RED, (0.3, 0.8))

    elif theme == "forest":
        # Enchanted forest
        # Fog layer
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        draw.rectangle([0, H - 300, W, H], fill=(5, 20, 8, 100))
        img = Image.alpha_composite(img, overlay)
        # Trees
        for _ in range(20):
            tx = random.randint(0, W)
            ty = random.randint(H // 2 - 50, H - 30)
            ts = random.randint(80, 200)
            dark = random.uniform(0.2, 0.6)
            tc = lerp_color(FOREST_GREEN, (0, 0, 0), dark)
            img = draw_tree(img, tx, ty, ts, tc, (20, 10, 5))
        # Mystical particles
        img = add_particles(img, 80, ELEC_GREEN, (0.1, 0.9))
        img = add_particles(img, 40, (100, 255, 150), (0.2, 0.7))
        img = add_glow(img, 960, 500, 200, (0, 80, 20), 20)

    elif theme == "ocean":
        # Deep ocean
        img = add_gradient(img, (0, 20, 60), OCEAN_DEEP)
        # Light rays
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        for i in range(5):
            x = 200 + i * 350
            points = [(x - 20, 0), (x + 20, 0), (x + 60, H), (x - 60, H)]
            draw.polygon(points, fill=(*ICE_BLUE, 6))
        img = Image.alpha_composite(img, overlay)
        # Seaweed
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        for _ in range(20):
            sx = random.randint(0, W)
            for seg in range(10):
                sy = H - seg * 25
                sway = int(math.sin(seg * 0.6 + sx * 0.02) * 12)
                draw.ellipse([sx + sway - 6, sy - 12, sx + sway + 6, sy + 12],
                            fill=(0, random.randint(60, 130), random.randint(20, 50), 140))
        img = Image.alpha_composite(img, overlay)
        # Bioluminescence
        for _ in range(15):
            bx = random.randint(100, W - 100)
            by = random.randint(100, H - 100)
            bc = random.choice([(0, 200, 180), NEON_BLUE, (150, 80, 255)])
            img = add_glow(img, bx, by, random.randint(20, 50), bc, 35)
        img = add_particles(img, 40, NEON_BLUE, (0.3, 0.9))

    elif theme == "space":
        # Cosmic void
        img = add_gradient(img, (5, 2, 15), (0, 0, 3))
        img = add_stars(img, 600, 255)
        # Nebula
        img = add_glow(img, 400, 300, 400, DEEP_PURPLE, 20)
        img = add_glow(img, 1300, 500, 300, (0, 20, 60), 15)
        img = add_glow(img, 800, 700, 250, (40, 0, 60), 15)
        # Distant galaxy
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        draw.ellipse([1100, 200, 1200, 280], fill=(40, 20, 60, 60))
        draw.ellipse([1080, 220, 1220, 260], fill=(30, 15, 50, 40))
        img = Image.alpha_composite(img, overlay)
        img = add_particles(img, 60, LIGHT_PURPLE, (0.1, 0.9))

    elif theme == "storm":
        # Storm peaks
        img = add_gradient(img, (20, 15, 25), (10, 8, 15))
        # Mountains
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        draw_mountain_silhouette(draw, W, H, H - 200, (15, 12, 20))
        img = Image.alpha_composite(img, overlay)
        overlay2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw2 = ImageDraw.Draw(overlay2)
        draw_mountain_silhouette(draw2, W, H, H - 150, (20, 16, 28))
        img = Image.alpha_composite(img, overlay2)
        # Lightning bolts
        for _ in range(4):
            lx = random.randint(200, W - 200)
            ly = 50
            points = [(lx, ly)]
            for seg in range(8):
                lx += random.randint(-40, 40)
                ly += random.randint(30, 80)
                points.append((lx, ly))
            overlay3 = Image.new("RGBA", img.size, (0, 0, 0, 0))
            d3 = ImageDraw.Draw(overlay3)
            for i in range(len(points) - 1):
                d3.line([points[i], points[i + 1]], fill=(255, 255, 200, 180), width=3)
                d3.line([points[i], points[i + 1]], fill=(*WHITE, 100), width=6)
            img = Image.alpha_composite(img, overlay3)
            # Lightning glow
            img = add_glow(img, points[0][0], points[0][1], 100, (255, 255, 150), 30)
        # Storm clouds
        for _ in range(8):
            cx = random.randint(0, W)
            cy = random.randint(20, 200)
            img = add_glow(img, cx, cy, random.randint(100, 200), (30, 25, 40), 25)
        img = add_particles(img, 50, (255, 255, 150), (0.1, 0.5))

    elif theme == "shadow":
        # Shadow realm
        img = add_gradient(img, (15, 5, 25), (5, 0, 10))
        # Dark tendrils
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        for _ in range(12):
            sx = random.randint(0, W)
            sy = random.randint(0, H)
            points = [(sx, sy)]
            for seg in range(15):
                sx += random.randint(-30, 30)
                sy += random.randint(10, 40)
                points.append((sx, sy))
            for i in range(len(points) - 1):
                draw.line([points[i], points[i + 1]], fill=(*NEON_PINK, 30), width=random.randint(2, 8))
        img = Image.alpha_composite(img, overlay)
        # Shadow eyes
        for _ in range(8):
            ex = random.randint(100, W - 100)
            ey = random.randint(100, H - 100)
            img = add_glow(img, ex, ey, 15, NEON_PINK, 40)
            overlay2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
            d2 = ImageDraw.Draw(overlay2)
            d2.ellipse([ex - 5, ey - 3, ex + 5, ey + 3], fill=(*NEON_PINK, 150))
            img = Image.alpha_composite(img, overlay2)
        img = add_particles(img, 60, NEON_PINK, (0.1, 0.9))
        img = add_particles(img, 30, (100, 0, 80), (0.2, 0.8))

    elif theme == "palace":
        # Crystal Palace - grand finale
        img = add_gradient(img, (25, 15, 60), (10, 5, 25))
        img = add_stars(img, 200, 200)
        # Palace structure
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        # Main palace body
        draw.rectangle([500, 300, W - 500, H - 150], fill=(20, 12, 45), outline=(*GOLD, 60))
        # Dome
        draw.pieslice([600, 150, W - 600, 400], 180, 360, fill=(25, 15, 50), outline=(*GOLD, 60))
        # Towers
        for tx in [400, 600, W - 600, W - 400]:
            draw.rectangle([tx - 25, 200, tx + 25, H - 150], fill=(18, 10, 40), outline=(*GOLD, 40))
            draw.pieslice([tx - 35, 150, tx + 35, 220], 180, 360, fill=(22, 12, 45), outline=(*GOLD, 40))
        # Steps
        for i in range(5):
            y = H - 150 + i * 20
            x1 = 450 + i * 40
            x2 = W - 450 - i * 40
            draw.rectangle([x1, y, x2, y + 20], fill=(15, 8, 35), outline=(*GOLD, 20))
        img = Image.alpha_composite(img, overlay)
        # Crystal decorations
        for _ in range(15):
            cx = random.randint(200, W - 200)
            cy = random.randint(100, H - 200)
            cs = random.randint(10, 30)
            img = draw_crystal(img, cx, cy, cs, MID_PURPLE, GOLD)
        # Golden glow
        img = add_glow(img, 960, 400, 300, GOLD, 20)
        img = add_glow(img, 960, 600, 200, DEEP_PURPLE, 15)
        img = add_light_rays(img, 960, 300, count=12, color=GOLD, length=400, alpha=15)
        img = add_particles(img, 60, GOLD, (0.1, 0.9))
        img = add_particles(img, 30, WHITE, (0.2, 0.7))

    # Common finishing touches
    img = add_noise(img, 12)
    img = add_scanlines(img, 4, 10)
    img = add_radial_gradient(img, (960, 540), 900, (0, 0, 0), BLACK, 50)
    img.convert("RGB").save(os.path.join(BG_DIR, f"chapter_{ch_num:02d}.png"), "PNG")
    print(f"  chapter_{ch_num:02d}.png")


# ─── UI Element Generators ────────────────────────────────────────────────────

def gen_frame_glass():
    """Glass-style UI frame 400x400."""
    w, h = 400, 400
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Outer frame
    draw.rounded_rectangle([0, 0, w - 1, h - 1], radius=20, fill=(20, 15, 40, 160), outline=(*NEON_BLUE, 120), width=2)
    # Inner glass effect
    draw.rounded_rectangle([4, 4, w - 5, h - 5], radius=18, fill=(30, 25, 60, 80), outline=(*ICE_BLUE, 60), width=1)
    # Highlight at top
    for y in range(4, 40):
        t = (y - 4) / 36
        a = int(50 * (1 - t))
        draw.line([(10, y), (w - 10, y)], fill=(*WHITE, a))
    # Corner accents
    for cx, cy in [(15, 15), (w - 16, 15), (15, h - 16), (w - 16, h - 16)]:
        draw.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=(*NEON_BLUE, 150))
    img.save(os.path.join(UI_DIR, "frame_glass.png"), "PNG")
    print("  frame_glass.png")


def gen_button_primary():
    """Neon-styled primary button 300x80."""
    w, h = 300, 80
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Glow behind
    for r in range(20, 0, -1):
        a = int(30 * (1 - r / 20))
        draw.rounded_rectangle([r, r, w - r - 1, h - r - 1], radius=12, fill=(*NEON_BLUE, a))
    # Button body
    draw.rounded_rectangle([4, 4, w - 5, h - 5], radius=10,
                          fill=(0, 60, 100, 200), outline=(*NEON_BLUE, 200), width=2)
    # Top highlight
    draw.rounded_rectangle([8, 6, w - 9, h // 2], radius=8, fill=(*NEON_BLUE, 30))
    # Bottom shadow
    draw.rounded_rectangle([8, h // 2, w - 9, h - 7], radius=8, fill=(0, 20, 40, 50))
    img.save(os.path.join(UI_DIR, "button_primary.png"), "PNG")
    print("  button_primary.png")


def gen_button_secondary():
    """Secondary button 300x80."""
    w, h = 300, 80
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Subtle glow
    for r in range(15, 0, -1):
        a = int(20 * (1 - r / 15))
        draw.rounded_rectangle([r, r, w - r - 1, h - r - 1], radius=12, fill=(*LIGHT_PURPLE, a))
    # Button body
    draw.rounded_rectangle([4, 4, w - 5, h - 5], radius=10,
                          fill=(30, 20, 60, 180), outline=(*LIGHT_PURPLE, 150), width=2)
    # Top highlight
    draw.rounded_rectangle([8, 6, w - 9, h // 2], radius=8, fill=(*LIGHT_PURPLE, 20))
    img.save(os.path.join(UI_DIR, "button_secondary.png"), "PNG")
    print("  button_secondary.png")


def gen_panel_dark():
    """Dark semi-transparent panel 600x400."""
    w, h = 600, 400
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Main panel
    draw.rounded_rectangle([0, 0, w - 1, h - 1], radius=15, fill=(10, 8, 25, 200), outline=(*NEON_BLUE, 60), width=2)
    # Inner border
    draw.rounded_rectangle([4, 4, w - 5, h - 5], radius=13, outline=(*NEON_BLUE, 25), width=1)
    # Top edge highlight
    for y in range(5, 25):
        t = (y - 5) / 20
        a = int(30 * (1 - t))
        draw.line([(15, y), (w - 15, y)], fill=(*WHITE, a))
    img.save(os.path.join(UI_DIR, "panel_dark.png"), "PNG")
    print("  panel_dark.png")


def gen_star_empty():
    """Empty star 128x128."""
    w, h = 128, 128
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = 64, 64
    # Star points
    points = []
    for i in range(10):
        angle = math.pi / 2 + i * math.pi / 5
        r = 50 if i % 2 == 0 else 22
        points.append((cx + r * math.cos(angle), cy - r * math.sin(angle)))
    draw.polygon(points, fill=(30, 25, 50, 100), outline=(*LIGHT_PURPLE, 120), width=2)
    img.save(os.path.join(UI_DIR, "star_empty.png"), "PNG")
    print("  star_empty.png")


def gen_star_filled():
    """Filled golden star 128x128."""
    w, h = 128, 128
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = 64, 64
    points = []
    for i in range(10):
        angle = math.pi / 2 + i * math.pi / 5
        r = 50 if i % 2 == 0 else 22
        points.append((cx + r * math.cos(angle), cy - r * math.sin(angle)))
    # Glow
    for gr in range(20, 0, -2):
        a = int(30 * (1 - gr / 20))
        glow_points = []
        for i in range(10):
            angle = math.pi / 2 + i * math.pi / 5
            r = (50 + gr) if i % 2 == 0 else (22 + gr)
            glow_points.append((cx + r * math.cos(angle), cy - r * math.sin(angle)))
        draw.polygon(glow_points, fill=(*GOLD, a))
    draw.polygon(points, fill=GOLD, outline=(255, 235, 100), width=2)
    # Highlight
    hl_points = []
    for i in range(10):
        angle = math.pi / 2 + i * math.pi / 5
        r = 35 if i % 2 == 0 else 15
        hl_points.append((cx - 5 + r * math.cos(angle), cy - 5 - r * math.sin(angle)))
    draw.polygon(hl_points, fill=(255, 235, 100, 80))
    img.save(os.path.join(UI_DIR, "star_filled.png"), "PNG")
    print("  star_filled.png")


def gen_crown():
    """Golden crown 128x128."""
    w, h = 128, 128
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Crown shape
    points = [
        (20, 100), (20, 55), (35, 70), (50, 30), (64, 60),
        (78, 30), (93, 70), (108, 55), (108, 100)
    ]
    # Glow
    for r in range(15, 0, -2):
        a = int(25 * (1 - r / 15))
        shifted = [(x + random.randint(-1, 1), y + random.randint(-1, 1)) for x, y in points]
        draw.polygon(shifted, fill=(*GOLD, a))
    draw.polygon(points, fill=GOLD, outline=(255, 235, 100), width=2)
    # Jewels
    for jx, jy in [(50, 55), (64, 48), (78, 55)]:
        draw.ellipse([jx - 4, jy - 4, jx + 4, jy + 4], fill=RED)
    # Base band
    draw.rectangle([20, 88, 108, 100], fill=(200, 170, 0), outline=(255, 235, 100), width=1)
    img.save(os.path.join(UI_DIR, "crown.png"), "PNG")
    print("  crown.png")


def gen_coin():
    """Gold coin 64x64."""
    w, h = 64, 64
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = 32, 32
    # Glow
    for r in range(12, 0, -1):
        a = int(30 * (1 - r / 12))
        draw.ellipse([cx - 28 - r, cy - 28 - r, cx + 28 + r, cy + 28 + r], fill=(*GOLD, a))
    # Outer circle
    draw.ellipse([cx - 28, cy - 28, cx + 28, cy + 28], fill=(200, 170, 0), outline=(255, 215, 0), width=2)
    # Inner circle
    draw.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], outline=(255, 235, 100), width=1)
    # Dollar sign
    draw.text((cx - 5, cy - 8), "$", fill=(255, 245, 150))
    # Highlight
    draw.ellipse([cx - 18, cy - 22, cx - 4, cy - 12], fill=(255, 245, 150, 60))
    img.save(os.path.join(UI_DIR, "coin.png"), "PNG")
    print("  coin.png")


def gen_gem_icon():
    """Game icon gem 128x128."""
    w, h = 128, 128
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = 64, 64
    # Glow
    for r in range(25, 0, -2):
        a = int(35 * (1 - r / 25))
        draw.ellipse([cx - 35 - r, cy - 35 - r, cx + 35 + r, cy + 35 + r], fill=(*NEON_BLUE, a))
    # Diamond shape
    points = [(cx, cy - 45), (cx + 35, cy), (cx, cy + 45), (cx - 35, cy)]
    draw.polygon(points, fill=(0, 150, 200), outline=(*NEON_BLUE, 220), width=2)
    # Inner facets
    draw.polygon([(cx, cy - 45), (cx + 35, cy), (cx, cy)], fill=(0, 180, 230, 150))
    draw.polygon([(cx, cy - 45), (cx - 35, cy), (cx, cy)], fill=(0, 120, 170, 150))
    # Highlight
    draw.polygon([(cx - 5, cy - 35), (cx + 15, cy - 5), (cx - 10, cy - 5)], fill=(*WHITE, 80))
    img.save(os.path.join(UI_DIR, "gem_icon.png"), "PNG")
    print("  gem_icon.png")


def gen_progress_bar_bg():
    """Progress bar background 400x40."""
    w, h = 400, 40
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([0, 0, w - 1, h - 1], radius=8, fill=(10, 8, 25, 200), outline=(*NEON_BLUE, 80), width=2)
    # Inner groove
    draw.rounded_rectangle([4, 4, w - 5, h - 5], radius=6, fill=(5, 3, 15, 180))
    img.save(os.path.join(UI_DIR, "progress_bar_bg.png"), "PNG")
    print("  progress_bar_bg.png")


def gen_progress_bar_fill():
    """Progress bar fill 400x40."""
    w, h = 400, 40
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Fill gradient effect
    for y in range(h):
        t = y / h
        c = lerp_color(NEON_BLUE, (0, 150, 200), t)
        a = 220
        draw.line([(8, y), (w - 8, y)], fill=(*c, a))
    # Round the fill to match bar shape
    mask = Image.new("L", (w, h), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.rounded_rectangle([0, 0, w - 1, h - 1], radius=8, fill=255)
    mdraw.rounded_rectangle([4, 4, w - 5, h - 5], radius=6, fill=255)
    img.putalpha(mask)
    # Bright top edge
    draw2 = ImageDraw.Draw(img)
    draw2.rounded_rectangle([6, 4, w - 7, h // 2], radius=5, fill=(*WHITE, 40))
    img.save(os.path.join(UI_DIR, "progress_bar_fill.png"), "PNG")
    print("  progress_bar_fill.png")


def gen_moves_counter():
    """Moves counter frame 120x120."""
    w, h = 120, 120
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = 60, 60
    # Glow
    for r in range(15, 0, -1):
        a = int(25 * (1 - r / 15))
        draw.ellipse([cx - 50 - r, cy - 50 - r, cx + 50 + r, cy + 50 + r], fill=(*NEON_BLUE, a))
    # Outer ring
    draw.ellipse([cx - 50, cy - 50, cx + 50, cy + 50], fill=(15, 10, 35, 200), outline=(*NEON_BLUE, 150), width=3)
    # Inner circle
    draw.ellipse([cx - 40, cy - 40, cx + 40, cy + 40], fill=(10, 6, 25, 200), outline=(*NEON_BLUE, 60), width=1)
    # Tick marks
    for i in range(12):
        angle = i * math.pi / 6
        x1 = cx + 44 * math.cos(angle)
        y1 = cy + 44 * math.sin(angle)
        x2 = cx + 48 * math.cos(angle)
        y2 = cy + 48 * math.sin(angle)
        draw.line([(x1, y1), (x2, y2)], fill=(*NEON_BLUE, 100), width=2)
    img.save(os.path.join(UI_DIR, "moves_counter.png"), "PNG")
    print("  moves_counter.png")


def gen_score_display():
    """Score display frame 300x60."""
    w, h = 300, 60
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Main shape
    draw.rounded_rectangle([0, 0, w - 1, h - 1], radius=10, fill=(10, 8, 25, 200), outline=(*NEON_BLUE, 120), width=2)
    # Inner border
    draw.rounded_rectangle([3, 3, w - 4, h - 4], radius=8, outline=(*NEON_BLUE, 40), width=1)
    # Top highlight
    for y in range(3, h // 3):
        t = (y - 3) / (h // 3 - 3)
        a = int(25 * (1 - t))
        draw.line([(12, y), (w - 12, y)], fill=(*WHITE, a))
    # Side accents
    draw.line([(10, 15), (10, h - 15)], fill=(*GOLD, 80), width=2)
    draw.line([(w - 11, 15), (w - 11, h - 15)], fill=(*GOLD, 80), width=2)
    img.save(os.path.join(UI_DIR, "score_display.png"), "PNG")
    print("  score_display.png")


def gen_level_node(state="unlocked"):
    """Level node - locked/unlocked/completed/perfect 80x80."""
    w, h = 80, 80
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = 40, 40

    colors = {
        "locked": ((30, 25, 50), LIGHT_PURPLE),
        "unlocked": ((15, 40, 60), NEON_BLUE),
        "completed": ((40, 35, 10), GOLD),
        "perfect": ((50, 40, 10), GOLD),
    }
    fill_c, outline_c = colors.get(state, colors["unlocked"])

    # Glow for unlocked/completed
    if state in ("unlocked", "completed", "perfect"):
        for r in range(12, 0, -1):
            a = int(30 * (1 - r / 12))
            draw.ellipse([cx - 35 - r, cy - 35 - r, cx + 35 + r, cy + 35 + r], fill=(*outline_c, a))

    # Circle
    draw.ellipse([cx - 32, cy - 32, cx + 32, cy + 32], fill=fill_c, outline=outline_c, width=2)

    if state == "locked":
        # Lock icon
        draw.arc([cx - 10, cy - 18, cx + 10, cy - 4], 180, 0, fill=(*LIGHT_PURPLE, 150), width=3)
        draw.rounded_rectangle([cx - 14, cy - 6, cx + 14, cy + 14], radius=3, fill=(*LIGHT_PURPLE, 120))
    elif state == "unlocked":
        # Gem shape
        points = [(cx, cy - 15), (cx + 12, cy), (cx, cy + 15), (cx - 12, cy)]
        draw.polygon(points, fill=(*NEON_BLUE, 150), outline=NEON_BLUE)
    elif state == "completed":
        # Star
        points = []
        for i in range(10):
            angle = math.pi / 2 + i * math.pi / 5
            r = 14 if i % 2 == 0 else 6
            points.append((cx + r * math.cos(angle), cy - r * math.sin(angle)))
        draw.polygon(points, fill=GOLD)
    elif state == "perfect":
        # Three small stars
        for sx in [cx - 14, cx, cx + 14]:
            points = []
            for i in range(10):
                angle = math.pi / 2 + i * math.pi / 5
                r = 9 if i % 2 == 0 else 4
                points.append((sx + r * math.cos(angle), cy - r * math.sin(angle)))
            draw.polygon(points, fill=GOLD)

    fname = f"level_node_{state}.png"
    img.save(os.path.join(UI_DIR, fname), "PNG")
    print(f"  {fname}")


def gen_tab(active=True):
    """Tab - active/inactive 200x60."""
    w, h = 200, 60
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    if active:
        draw.rounded_rectangle([0, 0, w - 1, h - 1], radius=8, fill=(0, 60, 100, 200), outline=(*NEON_BLUE, 180), width=2)
        # Bottom highlight
        draw.line([(10, h - 3), (w - 10, h - 3)], fill=(*NEON_BLUE, 200), width=3)
        # Top shine
        for y in range(3, h // 3):
            t = (y - 3) / (h // 3 - 3)
            a = int(30 * (1 - t))
            draw.line([(10, y), (w - 10, y)], fill=(*WHITE, a))
    else:
        draw.rounded_rectangle([0, 0, w - 1, h - 1], radius=8, fill=(20, 15, 40, 150), outline=(*LIGHT_PURPLE, 80), width=1)
    fname = "tab_active.png" if active else "tab_inactive.png"
    img.save(os.path.join(UI_DIR, fname), "PNG")
    print(f"  {fname}")


def gen_tooltip_bg():
    """Tooltip background 300x100."""
    w, h = 300, 100
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([0, 0, w - 1, h - 1], radius=10, fill=(10, 8, 25, 220), outline=(*NEON_BLUE, 100), width=1)
    # Arrow at bottom
    arrow_cx = w // 2
    draw.polygon([(arrow_cx - 10, h - 1), (arrow_cx, h + 8), (arrow_cx + 10, h - 1)], fill=(10, 8, 25, 220))
    # Highlight
    for y in range(3, 15):
        t = (y - 3) / 12
        a = int(20 * (1 - t))
        draw.line([(12, y), (w - 12, y)], fill=(*WHITE, a))
    img.save(os.path.join(UI_DIR, "tooltip_bg.png"), "PNG")
    print("  tooltip_bg.png")


# ─── Character Generators ─────────────────────────────────────────────────────

def draw_mascot_body(draw, cx, cy, size, expression="idle", frame=0):
    """Draw the mascot crystal creature."""
    s = size

    # Body - rounded crystal shape
    body_color = (120, 60, 200)
    body_dark = (80, 40, 160)
    highlight_color = (180, 120, 255)

    # Glow
    for r in range(30, 0, -3):
        a = int(20 * (1 - r / 30))
        draw.ellipse([cx - s + 10 - r, cy - s + 20 - r, cx + s - 10 + r, cy + s - 5 + r],
                    fill=(*NEON_BLUE, a))

    # Main body (crystal blob)
    body_points = [
        (cx, cy - s + 15),            # top
        (cx + s - 15, cy - s // 3),   # right upper
        (cx + s - 20, cy + s // 3),   # right lower
        (cx + s // 3, cy + s - 10),   # bottom right
        (cx - s // 3, cy + s - 10),   # bottom left
        (cx - s + 20, cy + s // 3),   # left lower
        (cx - s + 15, cy - s // 3),   # left upper
    ]
    draw.polygon(body_points, fill=body_color, outline=(*NEON_BLUE, 150))

    # Facets
    draw.polygon([
        (cx, cy - s + 15),
        (cx + s - 15, cy - s // 3),
        (cx, cy)
    ], fill=highlight_color)
    draw.polygon([
        (cx, cy - s + 15),
        (cx - s + 15, cy - s // 3),
        (cx, cy)
    ], fill=body_dark)

    # Small crystal on head
    crystal_bob = int(math.sin(frame * 0.5) * 3)
    draw.polygon([
        (cx, cy - s + 5 + crystal_bob),
        (cx + 8, cy - s + 18 + crystal_bob),
        (cx - 8, cy - s + 18 + crystal_bob)
    ], fill=(*NEON_BLUE, 180))

    # Eyes
    eye_y = cy - s // 4
    eye_spacing = 18

    if expression == "idle":
        # Normal eyes
        for ex in [cx - eye_spacing, cx + eye_spacing]:
            draw.ellipse([ex - 8, eye_y - 6, ex + 8, eye_y + 6], fill=WHITE)
            draw.ellipse([ex - 4, eye_y - 3, ex + 4, eye_y + 3], fill=(20, 10, 40))
            draw.ellipse([ex - 2, eye_y - 4, ex + 1, eye_y - 1], fill=WHITE)  # highlight
    elif expression == "happy":
        # Happy curved eyes (like > <)
        for ex in [cx - eye_spacing, cx + eye_spacing]:
            draw.arc([ex - 8, eye_y - 6, ex + 8, eye_y + 6], 200, 340, fill=WHITE, width=3)
    elif expression == "sad":
        # Sad eyes
        for ex in [cx - eye_spacing, cx + eye_spacing]:
            draw.ellipse([ex - 8, eye_y - 4, ex + 8, eye_y + 8], fill=WHITE)
            draw.ellipse([ex - 4, eye_y, ex + 4, eye_y + 5], fill=(20, 10, 40))
    elif expression == "excited":
        # Star eyes
        for ex in [cx - eye_spacing, cx + eye_spacing]:
            points = []
            for i in range(10):
                angle = math.pi / 2 + i * math.pi / 5
                r = 8 if i % 2 == 0 else 3
                points.append((ex + r * math.cos(angle), eye_y - r * math.sin(angle)))
            draw.polygon(points, fill=GOLD)
    elif expression == "wink":
        # One normal, one wink
        # Left normal
        ex = cx - eye_spacing
        draw.ellipse([ex - 8, eye_y - 6, ex + 8, eye_y + 6], fill=WHITE)
        draw.ellipse([ex - 4, eye_y - 3, ex + 4, eye_y + 3], fill=(20, 10, 40))
        draw.ellipse([ex - 2, eye_y - 4, ex + 1, eye_y - 1], fill=WHITE)
        # Right wink
        ex = cx + eye_spacing
        draw.arc([ex - 8, eye_y - 4, ex + 8, eye_y + 4], 200, 340, fill=WHITE, width=3)

    # Mouth
    mouth_y = cy + s // 6
    if expression == "idle":
        draw.arc([cx - 6, mouth_y - 3, cx + 6, mouth_y + 5], 0, 180, fill=WHITE, width=2)
    elif expression == "happy":
        draw.arc([cx - 10, mouth_y - 5, cx + 10, mouth_y + 8], 0, 180, fill=WHITE, width=2)
    elif expression == "sad":
        draw.arc([cx - 8, mouth_y, cx + 8, mouth_y + 8], 180, 360, fill=WHITE, width=2)
    elif expression == "excited":
        draw.ellipse([cx - 8, mouth_y - 2, cx + 8, mouth_y + 10], fill=WHITE)
        draw.ellipse([cx - 6, mouth_y, cx + 6, mouth_y + 8], fill=(20, 10, 40))
    elif expression == "wink":
        draw.arc([cx - 8, mouth_y - 3, cx + 8, mouth_y + 5], 0, 180, fill=WHITE, width=2)

    # Cheeks (blush)
    if expression in ("happy", "excited"):
        for bx in [cx - s // 2 + 5, cx + s // 2 - 5]:
            by = cy + s // 8
            draw.ellipse([bx - 6, by - 4, bx + 6, by + 4], fill=(*HOT_PINK, 80))


def gen_mascot_idle(frame):
    """Mascot idle animation frame."""
    w, h = 256, 256
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Slight bob
    bob = int(math.sin(frame * 0.8) * 4)
    draw_mascot_body(draw, 128, 128 + bob, 65, "idle", frame)
    img.save(os.path.join(CHAR_DIR, f"mascot_idle_{frame}.png"), "PNG")
    print(f"  mascot_idle_{frame}.png")


def gen_mascot_expression(expression):
    """Mascot with specific expression."""
    w, h = 256, 256
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw_mascot_body(draw, 128, 128, 65, expression, 0)

    # Expression-specific effects
    if expression == "happy":
        # Sparkles
        for _ in range(6):
            sx = random.randint(30, 225)
            sy = random.randint(30, 225)
            draw.ellipse([sx, sy, sx + 4, sy + 4], fill=(*GOLD, 150))
    elif expression == "excited":
        # More sparkles
        for _ in range(10):
            sx = random.randint(20, 235)
            sy = random.randint(20, 235)
            draw.ellipse([sx, sy, sx + 5, sy + 5], fill=(*GOLD, 180))
    elif expression == "sad":
        # Tear drops
        for tx in [110, 146]:
            draw.ellipse([tx - 3, 135, tx + 3, 145], fill=(*ICE_BLUE, 120))

    img.save(os.path.join(CHAR_DIR, f"mascot_{expression}.png"), "PNG")
    print(f"  mascot_{expression}.png")


def draw_enemy(draw, cx, cy, size, enemy_type):
    """Draw an enemy character."""
    s = size

    if enemy_type == 1:
        # Shadow slug - dark blob
        colors = [(40, 10, 60), (30, 8, 50)]
        # Body
        draw.ellipse([cx - s, cy - s // 2, cx + s, cy + s], fill=colors[0], outline=(*NEON_PINK, 100))
        # Eyes
        for ex in [cx - 20, cx + 20]:
            draw.ellipse([ex - 8, cy - 15, ex + 8, cy - 3], fill=RED)
            draw.ellipse([ex - 4, cy - 12, ex + 4, cy - 5], fill=WHITE)
        # Mouth
        draw.arc([cx - 15, cy + 5, cx + 15, cy + 25], 0, 180, fill=(*NEON_PINK, 150), width=2)

    elif enemy_type == 2:
        # Fire imp
        # Body
        draw.ellipse([cx - s + 15, cy - s + 30, cx + s - 15, cy + s - 10], fill=(180, 50, 0), outline=(*ORANGE, 150))
        # Horns
        for hx in [cx - 25, cx + 25]:
            draw.polygon([(hx, cy - s + 30), (hx - 8, cy - s + 10), (hx + 8, cy - s + 30)], fill=(200, 80, 0))
        # Eyes
        for ex in [cx - 18, cx + 18]:
            draw.ellipse([ex - 7, cy - s + 50, ex + 7, cy - s + 62], fill=YELLOW)
            draw.ellipse([ex - 3, cy - s + 52, ex + 3, cy - s + 58], fill=(20, 0, 0))
        # Mouth
        draw.arc([cx - 12, cy - s + 65, cx + 12, cy - s + 80], 0, 180, fill=YELLOW, width=2)

    elif enemy_type == 3:
        # Ice wraith
        # Ghostly body
        for r in range(40, 0, -4):
            a = int(15 * (1 - r / 40))
            draw.ellipse([cx - s + 5 - r, cy - s + 20 - r, cx + s - 5 + r, cy + s + r], fill=(*ICE_BLUE, a))
        draw.ellipse([cx - s + 15, cy - s + 25, cx + s - 15, cy + s - 10], fill=(*ICE_BLUE, 60), outline=(*ICE_BLUE, 100))
        # Hollow eyes
        for ex in [cx - 18, cx + 18]:
            draw.ellipse([ex - 8, cy - 25, ex + 8, cy - 10], fill=(0, 10, 30))
            draw.ellipse([ex - 5, cy - 22, ex + 5, cy - 13], fill=(*ICE_BLUE, 80))
        # Wavy bottom
        for i in range(5):
            wx = cx - 30 + i * 15
            draw.arc([wx, cy + 25, wx + 15, cy + 45], 180, 360, fill=(*ICE_BLUE, 80), width=2)

    elif enemy_type == 4:
        # Toxic shroom
        # Stem
        draw.rectangle([cx - 10, cy + 5, cx + 10, cy + 50], fill=(40, 80, 30))
        # Cap
        draw.ellipse([cx - 45, cy - 40, cx + 45, cy + 15], fill=(0, 120, 30), outline=(*ELEC_GREEN, 120))
        # Spots
        for _ in range(6):
            sx = cx + random.randint(-30, 30)
            sy = cy - 30 + random.randint(0, 30)
            draw.ellipse([sx - 5, sy - 4, sx + 5, sy + 4], fill=(*ELEC_GREEN, 150))
        # Eyes on stem
        for ex in [cx - 12, cx + 12]:
            draw.ellipse([ex - 4, cy + 12, ex + 4, cy + 22], fill=WHITE)
            draw.ellipse([ex - 2, cy + 14, ex + 2, cy + 20], fill=(20, 0, 0))
        # Spores
        for _ in range(8):
            spx = cx + random.randint(-50, 50)
            spy = cy - 50 + random.randint(-20, 0)
            draw.ellipse([spx, spy, spx + 3, spy + 3], fill=(*ELEC_GREEN, 100))

    elif enemy_type == 5:
        # Void walker - dark angular entity
        # Body - angular
        body_points = [
            (cx, cy - 55),
            (cx + 40, cy - 20),
            (cx + 30, cy + 40),
            (cx, cy + 50),
            (cx - 30, cy + 40),
            (cx - 40, cy - 20),
        ]
        draw.polygon(body_points, fill=(15, 5, 30), outline=(*NEON_PINK, 120))
        # Inner void
        inner_points = [
            (cx, cy - 35),
            (cx + 25, cy - 10),
            (cx + 18, cy + 20),
            (cx, cy + 30),
            (cx - 18, cy + 20),
            (cx - 25, cy - 10),
        ]
        draw.polygon(inner_points, fill=(5, 0, 10))
        # Eyes - multiple
        for ey in range(-20, 20, 15):
            for ex in [-12, 12]:
                draw.ellipse([cx + ex - 3, cy + ey - 2, cx + ex + 3, cy + ey + 2], fill=(*NEON_PINK, 180))
        # Tendrils
        for i in range(4):
            tx = cx - 30 + i * 20
            draw.line([(tx, cy + 50), (tx + random.randint(-10, 10), cy + 70)],
                     fill=(*NEON_PINK, 80), width=2)


def gen_enemy(enemy_num):
    """Generate enemy character."""
    w, h = 256, 256
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Glow behind
    glow_colors = {1: NEON_PINK, 2: ORANGE, 3: ICE_BLUE, 4: ELEC_GREEN, 5: (150, 0, 200)}
    gc = glow_colors.get(enemy_num, NEON_BLUE)
    for r in range(30, 0, -3):
        a = int(15 * (1 - r / 30))
        draw.ellipse([128 - 60 - r, 128 - 60 - r, 128 + 60 + r, 128 + 60 + r], fill=(*gc, a))
    draw_enemy(draw, 128, 128, 55, enemy_num)
    img.save(os.path.join(CHAR_DIR, f"enemy_{enemy_num:02d}.png"), "PNG")
    print(f"  enemy_{enemy_num:02d}.png")


# ─── Main ─────────────────────────────────────────────────────────────────────

def main():
    print("=" * 60)
    print("GEMSTORM - Background & UI Image Generator")
    print("=" * 60)

    ensure_dirs()

    # ── Backgrounds ──
    print("\n📜 Generating backgrounds...")

    print("\n  [Main Menu]")
    gen_main_menu()

    print("\n  [Level Select]")
    gen_level_select()

    print("\n  [Game Boards]")
    for theme in ["default", "night", "fire", "ice", "forest", "space", "ocean", "desert"]:
        gen_game_board(theme)

    print("\n  [Level Complete]")
    gen_level_complete()

    print("\n  [Game Over]")
    gen_game_over()

    print("\n  [Shop]")
    gen_shop()

    print("\n  [Aquarium]")
    gen_aquarium()

    print("\n  [Chapters 1-10]")
    for ch in range(1, 11):
        gen_chapter(ch)

    # ── UI Elements ──
    print("\n🎨 Generating UI elements...")

    gen_frame_glass()
    gen_button_primary()
    gen_button_secondary()
    gen_panel_dark()
    gen_star_empty()
    gen_star_filled()
    gen_crown()
    gen_coin()
    gen_gem_icon()
    gen_progress_bar_bg()
    gen_progress_bar_fill()
    gen_moves_counter()
    gen_score_display()
    gen_level_node("locked")
    gen_level_node("unlocked")
    gen_level_node("completed")
    gen_level_node("perfect")
    gen_tab(active=True)
    gen_tab(active=False)
    gen_tooltip_bg()

    # ── Characters ──
    print("\n👾 Generating characters...")

    for frame in range(4):
        gen_mascot_idle(frame)

    for expr in ["happy", "sad", "excited", "wink"]:
        gen_mascot_expression(expr)

    for e in range(1, 6):
        gen_enemy(e)

    # ── Summary ──
    print("\n" + "=" * 60)
    print("✅ Generation complete!")
    print("\nFile counts:")

    bg_files = [f for f in os.listdir(BG_DIR) if f.endswith(".png")]
    ui_files = [f for f in os.listdir(UI_DIR) if f.endswith(".png")]
    char_files = [f for f in os.listdir(CHAR_DIR) if f.endswith(".png")]

    bg_size = sum(os.path.getsize(os.path.join(BG_DIR, f)) for f in bg_files)
    ui_size = sum(os.path.getsize(os.path.join(UI_DIR, f)) for f in ui_files)
    char_size = sum(os.path.getsize(os.path.join(CHAR_DIR, f)) for f in char_files)
    total_size = bg_size + ui_size + char_size

    print(f"  Backgrounds: {len(bg_files)} files ({bg_size / 1024 / 1024:.1f} MB)")
    print(f"  UI Elements: {len(ui_files)} files ({ui_size / 1024 / 1024:.1f} MB)")
    print(f"  Characters:  {len(char_files)} files ({char_size / 1024 / 1024:.1f} MB)")
    print(f"  TOTAL:       {len(bg_files) + len(ui_files) + len(char_files)} files ({total_size / 1024 / 1024:.1f} MB)")
    print("=" * 60)


if __name__ == "__main__":
    main()
