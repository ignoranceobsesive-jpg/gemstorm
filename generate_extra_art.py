#!/usr/bin/env python3
"""
GEMSTORM Extra Art Generator
Generates high-resolution game art PNGs using PIL/Pillow.
Cyberpunk palette: deep purples #2D1B69, neon blues #00D4FF, electric greens #39FF14, dark #050510
"""

import os
import math
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# === Configuration ===
BASE = "/home/z/my-project/public/images"

# Cyberpunk color palette
C_DARK     = (5, 5, 16)        # #050510
C_PURPLE   = (45, 27, 105)     # #2D1B69
C_NEONBLUE = (0, 212, 255)     # #00D4FF
C_GREEN    = (57, 255, 20)     # #39FF14
C_PINK     = (255, 0, 128)     # #FF0080
C_GOLD     = (255, 215, 0)     # #FFD700
C_WHITE    = (255, 255, 255)   # #FFFFFF
C_RUBY     = (220, 20, 60)     # #DC143C
C_SAPPHIRE = (30, 80, 220)     # #1E50DC
C_EMERALD  = (0, 180, 80)      # #00B450
C_AMETHYST = (160, 60, 220)    # #A03CDC
C_TOPAZ    = (255, 180, 0)     # #FFB400
C_DIAMOND  = (200, 230, 255)   # #C8E6FF

def ensure_dir(path):
    os.makedirs(path, exist_ok=True)

def lerp_color(c1, c2, t):
    t = max(0, min(1, t))
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))

def add_gradient(img, c1, c2, vertical=True):
    """Fill image with a gradient from c1 to c2."""
    draw = ImageDraw.Draw(img)
    w, h = img.size
    for i in range(h if vertical else w):
        t = i / (h if vertical else w)
        color = lerp_color(c1, c2, t)
        if vertical:
            draw.line([(0, i), (w, i)], fill=color)
        else:
            draw.line([(i, 0), (i, h)], fill=color)

def add_noise(img, intensity=15):
    """Add subtle noise texture - makes PNG much larger (prevents compression)."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    pixels = overlay.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            n = random.randint(-intensity, intensity)
            pixels[x, y] = (128 + n, 128 + n, 128 + n, 25)
    return Image.alpha_composite(img.convert("RGBA"), overlay)

def add_scanlines(img, gap=3, alpha=20):
    """Add CRT-style scanlines."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = img.size
    for y in range(0, h, gap):
        draw.line([(0, y), (w, y)], fill=(0, 0, 0, alpha))
    return Image.alpha_composite(img.convert("RGBA"), overlay)

def finalize_image(img, noise_intensity=15, scanline_gap=4, scanline_alpha=15):
    """Apply final post-processing: noise + scanlines, convert to RGB for saving."""
    img = add_noise(img, noise_intensity)
    img = add_scanlines(img, scanline_gap, scanline_alpha)
    return img.convert("RGB")

def add_radial_glow(draw, cx, cy, radius, color, alpha_max=180):
    """Draw a radial glow effect using concentric circles."""
    for r in range(radius, 0, -2):
        alpha = int(alpha_max * (1 - r / radius) ** 2)
        alpha = max(0, min(255, alpha))
        c = (*color[:3], alpha)
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c)

def add_particles(img, count, color, size_range=(1, 4), alpha_range=(80, 220)):
    """Add random particle dots."""
    draw = ImageDraw.Draw(img)
    w, h = img.size
    for _ in range(count):
        x = random.randint(0, w - 1)
        y = random.randint(0, h - 1)
        s = random.randint(size_range[0], size_range[1])
        a = random.randint(alpha_range[0], alpha_range[1])
        c = (*color[:3], a)
        draw.ellipse([x - s, y - s, x + s, y + s], fill=c)

def add_light_rays(img, cx, cy, count=12, color=C_NEONBLUE, length=400, width=2):
    """Draw emanating light rays from a point."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for i in range(count):
        angle = (2 * math.pi * i) / count + random.uniform(-0.1, 0.1)
        ex = cx + math.cos(angle) * length
        ey = cy + math.sin(angle) * length
        a = random.randint(30, 100)
        draw.line([(cx, cy), (int(ex), int(ey))], fill=(*color[:3], a), width=width)
    img.paste(Image.alpha_composite(img.convert("RGBA"), overlay))
    return img.convert("RGBA")

def add_stars(img, count=200, brightness_range=(100, 255)):
    """Add twinkling stars to an image."""
    draw = ImageDraw.Draw(img)
    w, h = img.size
    for _ in range(count):
        x = random.randint(0, w - 1)
        y = random.randint(0, h - 1)
        b = random.randint(brightness_range[0], brightness_range[1])
        s = random.choice([1, 1, 1, 2, 2, 3])
        draw.ellipse([x - s, y - s, x + s, y + s], fill=(b, b, b, b))

def add_nebula_cloud(img, cx, cy, radius, color, count=50):
    """Draw a nebula-like cloud with overlapping circles."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for _ in range(count):
        ox = cx + random.gauss(0, radius * 0.4)
        oy = cy + random.gauss(0, radius * 0.4)
        r = random.randint(radius // 4, radius // 2)
        a = random.randint(10, 50)
        draw.ellipse([ox - r, oy - r, ox + r, oy + r], fill=(*color[:3], a))
    img = Image.alpha_composite(img.convert("RGBA"), overlay)
    return img

def draw_glow_line(draw, x1, y1, x2, y2, color, width=3, glow_width=12):
    """Draw a glowing line."""
    # Outer glow
    draw.line([(x1, y1), (x2, y2)], fill=(*color[:3], 30), width=glow_width)
    draw.line([(x1, y1), (x2, y2)], fill=(*color[:3], 60), width=glow_width // 2)
    # Core
    draw.line([(x1, y1), (x2, y2)], fill=(*color[:3], 255), width=width)

def draw_gem_shape(draw, cx, cy, size, color, facets=8):
    """Draw a gem/crystal shape with facets."""
    points = []
    for i in range(facets):
        angle = (2 * math.pi * i) / facets - math.pi / 2
        r = size if i % 2 == 0 else size * 0.6
        x = cx + math.cos(angle) * r
        y = cy + math.sin(angle) * r
        points.append((x, y))
    # Draw with glow
    glow_size = size + 8
    glow_points = []
    for i in range(facets):
        angle = (2 * math.pi * i) / facets - math.pi / 2
        r = glow_size if i % 2 == 0 else glow_size * 0.6
        x = cx + math.cos(angle) * r
        y = cy + math.sin(angle) * r
        glow_points.append((x, y))
    draw.polygon(glow_points, fill=(*color[:3], 40))
    draw.polygon(points, fill=color)
    # Highlight
    highlight = lerp_color(color, C_WHITE, 0.5)
    highlight_points = []
    for i in range(facets):
        angle = (2 * math.pi * i) / facets - math.pi / 2
        r = (size * 0.4) if i % 2 == 0 else (size * 0.25)
        x = cx + math.cos(angle) * r - size * 0.15
        y = cy + math.sin(angle) * r - size * 0.15
        highlight_points.append((x, y))
    draw.polygon(highlight_points, fill=(*highlight[:3], 120))

def draw_text_cyberpunk(img, text, cx, cy, size=48, color=C_NEONBLUE):
    """Draw text with glow effect (using default font)."""
    draw = ImageDraw.Draw(img)
    # Use default font scaled up by drawing multiple times
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", size)
    except:
        font = ImageFont.load_default()
    # Glow layers
    for offset in range(4, 0, -1):
        alpha = 30 + offset * 10
        draw.text((cx, cy), text, fill=(*color[:3], alpha), font=font, anchor="mm")
    # Core text
    draw.text((cx, cy), text, fill=color, font=font, anchor="mm")


# ============================================================
# 1. Transition Backgrounds
# ============================================================
def generate_transitions():
    print("Generating transition backgrounds...")
    out = os.path.join(BASE, "backgrounds")
    ensure_dir(out)
    
    themes = [
        # t1: Nebula swirl (purples and blues)
        {"name": "transition_01", "c1": (20, 10, 60), "c2": (80, 30, 150), "c3": (0, 100, 200),
         "effect": "nebula"},
        # t2: Electric storm (lightning)
        {"name": "transition_02", "c1": (10, 10, 30), "c2": (30, 30, 80), "c3": (0, 180, 255),
         "effect": "lightning"},
        # t3: Crystal cave interior
        {"name": "transition_03", "c1": (15, 20, 40), "c2": (40, 80, 120), "c3": (100, 200, 255),
         "effect": "crystals"},
        # t4: Ocean depths
        {"name": "transition_04", "c1": (0, 5, 20), "c2": (0, 40, 80), "c3": (0, 120, 180),
         "effect": "ocean"},
        # t5: Volcanic eruption
        {"name": "transition_05", "c1": (40, 5, 0), "c2": (150, 30, 0), "c3": (255, 150, 0),
         "effect": "volcanic"},
        # t6: Arctic aurora
        {"name": "transition_06", "c1": (5, 10, 30), "c2": (0, 80, 60), "c3": (0, 255, 150),
         "effect": "aurora"},
        # t7: Desert sunset
        {"name": "transition_07", "c1": (60, 20, 40), "c2": (200, 80, 30), "c3": (255, 200, 50),
         "effect": "sunset"},
        # t8: Forest canopy
        {"name": "transition_08", "c1": (5, 20, 5), "c2": (20, 80, 20), "c3": (57, 255, 14),
         "effect": "forest"},
        # t9: Mountain peaks
        {"name": "transition_09", "c1": (20, 20, 40), "c2": (60, 60, 100), "c3": (200, 220, 255),
         "effect": "mountain"},
        # t10: Cosmic portal
        {"name": "transition_10", "c1": (20, 0, 40), "c2": (80, 0, 160), "c3": (0, 212, 255),
         "effect": "portal"},
    ]
    
    for t in themes:
        w, h = 1920, 1080
        img = Image.new("RGBA", (w, h), C_DARK)
        
        # Base gradient
        add_gradient(img, t["c1"], t["c2"])
        img = img.convert("RGBA")
        
        effect = t["effect"]
        
        if effect == "nebula":
            img = add_nebula_cloud(img, w // 4, h // 3, 300, C_PURPLE, 80)
            img = add_nebula_cloud(img, w * 3 // 4, h * 2 // 3, 350, C_NEONBLUE, 80)
            img = add_nebula_cloud(img, w // 2, h // 2, 250, C_PINK, 60)
            add_stars(img, 300)
            img = add_light_rays(img, w // 2, h // 2, 8, C_NEONBLUE, 500, 3)
            
        elif effect == "lightning":
            overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            draw = ImageDraw.Draw(overlay)
            # Multiple lightning bolts
            for _ in range(6):
                sx = random.randint(200, w - 200)
                sy = 0
                points = [(sx, sy)]
                while sy < h:
                    sy += random.randint(20, 80)
                    sx += random.randint(-60, 60)
                    sx = max(50, min(w - 50, sx))
                    points.append((sx, sy))
                    # Branch
                    if random.random() < 0.3:
                        bx, by = sx, sy
                        for _ in range(random.randint(2, 5)):
                            bx += random.randint(-40, 40)
                            by += random.randint(20, 50)
                            draw.line([(bx - random.randint(-40,40), by - random.randint(10,30)), (bx, by)],
                                     fill=(200, 220, 255, 150), width=2)
                
                for i in range(len(points) - 1):
                    draw.line([points[i], points[i+1]], fill=(180, 200, 255, 30), width=12)
                    draw.line([points[i], points[i+1]], fill=(200, 220, 255, 80), width=6)
                    draw.line([points[i], points[i+1]], fill=(255, 255, 255, 220), width=2)
            
            # Flash
            draw.rectangle([0, 0, w, h], fill=(200, 200, 255, 15))
            img = Image.alpha_composite(img, overlay)
            add_particles(img, 100, C_NEONBLUE, (1, 3))
            
        elif effect == "crystals":
            draw = ImageDraw.Draw(img)
            # Crystal formations
            for _ in range(25):
                cx = random.randint(0, w)
                cy = random.randint(0, h)
                crystal_h = random.randint(40, 200)
                crystal_w = random.randint(10, 30)
                points = [
                    (cx, cy - crystal_h),
                    (cx - crystal_w, cy),
                    (cx + crystal_w, cy),
                ]
                shade = random.uniform(0.3, 1.0)
                c = lerp_color(t["c2"], t["c3"], shade)
                draw.polygon(points, fill=(*c, 180))
                # Highlight edge
                draw.line([(cx, cy - crystal_h), (cx - crystal_w, cy)], fill=(*t["c3"], 120), width=1)
            
            # Glowing particles
            add_particles(img, 200, t["c3"], (1, 4), (100, 255))
            img = add_light_rays(img, w // 2, h // 2, 16, t["c3"], 300, 2)
            
        elif effect == "ocean":
            draw = ImageDraw.Draw(img)
            # Water caustics
            for _ in range(60):
                cx = random.randint(0, w)
                cy = random.randint(0, h)
                r = random.randint(20, 100)
                draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(*t["c3"], 15))
            # Bubbles
            for _ in range(100):
                bx = random.randint(0, w)
                by = random.randint(0, h)
                br = random.randint(3, 15)
                draw.ellipse([bx - br, by - br, bx + br, by + br], outline=(*t["c3"], 60), width=1)
                # Highlight
                draw.ellipse([bx - br//2, by - br//2, bx - br//4, by - br//4], fill=(255, 255, 255, 80))
            # Deep light rays
            overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            odraw = ImageDraw.Draw(overlay)
            for _ in range(8):
                sx = random.randint(0, w)
                for i in range(20):
                    spread = i * 8
                    alpha = max(0, 40 - i * 2)
                    odraw.line([(sx - spread, i * (h // 20)), (sx + spread, (i + 1) * (h // 20))],
                              fill=(*t["c3"], alpha), width=3)
            img = Image.alpha_composite(img, overlay)
            
        elif effect == "volcanic":
            draw = ImageDraw.Draw(img)
            # Lava cracks
            for _ in range(15):
                sx = random.randint(0, w)
                sy = random.randint(h // 2, h)
                points = [(sx, sy)]
                for _ in range(random.randint(5, 15)):
                    nx = points[-1][0] + random.randint(-30, 30)
                    ny = points[-1][1] + random.randint(-20, 20)
                    points.append((nx, ny))
                for i in range(len(points) - 1):
                    draw.line([points[i], points[i+1]], fill=(255, 100, 0, 30), width=10)
                    draw.line([points[i], points[i+1]], fill=(255, 150, 0, 80), width=4)
                    draw.line([points[i], points[i+1]], fill=(255, 220, 50, 200), width=1)
            # Eruption particles
            add_particles(img, 300, (255, 150, 0), (1, 5), (100, 255))
            # Smoke at top
            img = add_nebula_cloud(img, w // 2, 100, 400, (60, 40, 30), 60)
            
        elif effect == "aurora":
            overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            draw = ImageDraw.Draw(overlay)
            # Aurora bands
            for band in range(5):
                y_base = 100 + band * 120
                points = []
                for x in range(0, w + 20, 20):
                    y = y_base + math.sin(x * 0.005 + band) * 60 + random.randint(-10, 10)
                    points.append((x, y))
                for i in range(len(points) - 1):
                    c = lerp_color(C_GREEN, C_NEONBLUE, band / 5)
                    draw.line([points[i], points[i+1]], fill=(*c, 50), width=40)
                    draw.line([points[i], points[i+1]], fill=(*c, 80), width=20)
                    draw.line([points[i], points[i+1]], fill=(*c, 120), width=4)
            img = Image.alpha_composite(img, overlay)
            add_stars(img, 400)
            # Snow particles
            add_particles(img, 80, C_WHITE, (1, 4), (80, 200))
            
        elif effect == "sunset":
            draw = ImageDraw.Draw(img)
            # Sun
            sun_y = h // 3
            for r in range(200, 0, -2):
                t_val = r / 200
                c = lerp_color((255, 255, 200), (255, 100, 0), t_val)
                a = int(60 * (1 - t_val))
                draw.ellipse([w//2 - r, sun_y - r, w//2 + r, sun_y + r], fill=(*c, a))
            draw.ellipse([w//2 - 40, sun_y - 40, w//2 + 40, sun_y + 40], fill=(255, 240, 180))
            # Silhouette dunes
            dune_y = h * 3 // 4
            for x in range(0, w, 2):
                dy = dune_y + int(30 * math.sin(x * 0.008)) + int(15 * math.sin(x * 0.02))
                draw.rectangle([x, dy, x + 2, h], fill=(10, 5, 15))
            add_particles(img, 50, (255, 200, 50), (1, 2), (50, 150))
            
        elif effect == "forest":
            draw = ImageDraw.Draw(img)
            # Trees/trunks
            for _ in range(30):
                tx = random.randint(0, w)
                tw = random.randint(15, 40)
                th = random.randint(200, 600)
                ty = h - th
                shade = random.uniform(0.2, 0.5)
                trunk_c = lerp_color((10, 30, 10), (30, 60, 20), shade)
                draw.rectangle([tx - tw//2, ty, tx + tw//2, h], fill=(*trunk_c, 200))
                # Canopy
                cr = random.randint(60, 150)
                canopy_c = lerp_color((20, 80, 20), (40, 160, 30), shade)
                draw.ellipse([tx - cr, ty - cr, tx + cr, ty + cr//2], fill=(*canopy_c, 150))
            # Light filtering through
            overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            odraw = ImageDraw.Draw(overlay)
            for _ in range(15):
                lx = random.randint(0, w)
                ly = 0
                lw = random.randint(20, 60)
                for i in range(0, h, 3):
                    lw += 1
                    odraw.line([(lx - lw//2, i), (lx + lw//2, i)], fill=(57, 255, 14, 8))
            img = Image.alpha_composite(img, overlay)
            add_particles(img, 100, C_GREEN, (1, 3), (60, 180))
            
        elif effect == "mountain":
            draw = ImageDraw.Draw(img)
            # Mountain silhouettes (3 layers)
            for layer in range(3):
                depth = layer / 3
                base_y = h // 2 + layer * 100
                points = [(0, h)]
                for x in range(0, w + 40, 40):
                    y = base_y + int(200 * math.sin(x * 0.003 + layer * 2)) + random.randint(-20, 20)
                    points.append((x, y))
                points.append((w, h))
                c = lerp_color(t["c2"], t["c3"], depth)
                draw.polygon(points, fill=(*c, 180))
            # Snow caps
            overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            odraw = ImageDraw.Draw(overlay)
            for _ in range(10):
                sx = random.randint(0, w)
                sy = h // 2 + random.randint(-50, 50) + int(150 * math.sin(sx * 0.003))
                odraw.ellipse([sx - 60, sy - 20, sx + 60, sy + 10], fill=(255, 255, 255, 100))
            img = Image.alpha_composite(img, overlay)
            add_stars(img, 200)
            
        elif effect == "portal":
            draw = ImageDraw.Draw(img)
            # Concentric portal rings
            cx, cy = w // 2, h // 2
            for r in range(500, 20, -5):
                t_val = r / 500
                c = lerp_color(C_PURPLE, C_NEONBLUE, 1 - t_val)
                a = int(80 * (1 - t_val ** 2))
                draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(*c, a), width=3)
            # Portal center glow
            for r in range(100, 0, -2):
                a = int(200 * (1 - r / 100))
                draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(200, 180, 255, a))
            img = add_light_rays(img, cx, cy, 24, C_NEONBLUE, 600, 2)
            add_stars(img, 300)
            add_particles(img, 150, C_PINK, (1, 4), (80, 200))
        
        finalize_image(img).save(os.path.join(out, f"{t['name']}.png"), "PNG")
        print(f"  Saved {t['name']}.png")


# ============================================================
# 2. Level Thumbnails
# ============================================================
def generate_level_thumbnails():
    print("Generating level thumbnails...")
    out = os.path.join(BASE, "levels")
    ensure_dir(out)
    
    palettes = [
        [(45, 27, 105), (0, 212, 255)],   # Purple to Cyan
        [(0, 50, 80), (57, 255, 14)],      # Deep blue to Green
        [(80, 0, 40), (255, 0, 128)],      # Dark red to Pink
        [(40, 20, 0), (255, 180, 0)],      # Brown to Gold
        [(0, 40, 40), (0, 255, 200)],      # Teal to Aqua
        [(60, 0, 60), (200, 100, 255)],    # Purple to Lavender
        [(0, 30, 60), (100, 200, 255)],    # Navy to Sky
        [(40, 40, 0), (255, 255, 0)],      # Dark to Yellow
        [(30, 0, 50), (255, 50, 150)],     # Violet to Hot pink
        [(0, 40, 20), (0, 255, 128)],      # Forest to Mint
    ]
    
    patterns = ["gradient", "radial", "diagonal", "diamond", "stripes", "circles", "hexagons", "waves", "crosshatch", "spiral"]
    
    for i in range(1, 101):
        random.seed(i * 42)  # Reproducible
        w, h = 320, 180
        img = Image.new("RGBA", (w, h), C_DARK)
        draw = ImageDraw.Draw(img)
        
        pal_idx = (i - 1) % len(palettes)
        pat_idx = (i - 1) % len(patterns)
        c1, c2 = palettes[pal_idx]
        pattern = patterns[pat_idx]
        
        # Slight variation per level
        shift = (i * 7) % 50
        c1 = tuple(max(0, min(255, c + shift - 25)) for c in c1)
        c2 = tuple(max(0, min(255, c + shift)) for c in c2)
        
        if pattern == "gradient":
            for y in range(h):
                t = y / h
                draw.line([(0, y), (w, y)], fill=lerp_color(c1, c2, t))
        elif pattern == "radial":
            add_gradient(img, c1, (C_DARK[0]+10, C_DARK[1]+10, C_DARK[2]+10))
            draw = ImageDraw.Draw(img)
            cx, cy = w // 2, h // 2
            for r in range(150, 0, -3):
                t = 1 - r / 150
                draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=lerp_color(c1, c2, t))
        elif pattern == "diagonal":
            for y in range(h):
                for x in range(0, w, 4):
                    t = (x + y) / (w + h)
                    draw.rectangle([x, y, x + 4, y + 1], fill=lerp_color(c1, c2, t))
        elif pattern == "diamond":
            add_gradient(img, c1, c2)
            draw = ImageDraw.Draw(img)
            cx, cy = w // 2, h // 2
            for s in range(0, 200, 20):
                points = [(cx, cy - s), (cx + s, cy), (cx, cy + s), (cx - s, cy)]
                draw.polygon(points, outline=(*c2, 100), width=2)
        elif pattern == "stripes":
            for x in range(0, w, 20):
                t = x / w
                draw.rectangle([x, 0, x + 10, h], fill=lerp_color(c1, c2, t))
                draw.rectangle([x + 10, 0, x + 20, h], fill=(*C_DARK, 200))
        elif pattern == "circles":
            add_gradient(img, c1, c2)
            draw = ImageDraw.Draw(img)
            for _ in range(8):
                cx = random.randint(0, w)
                cy = random.randint(0, h)
                r = random.randint(20, 60)
                draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(*c2, 120), width=2)
        elif pattern == "hexagons":
            add_gradient(img, c1, c2)
            draw = ImageDraw.Draw(img)
            for row in range(-1, 10):
                for col in range(-1, 10):
                    cx = col * 40 + (20 if row % 2 else 0)
                    cy = row * 35
                    points = []
                    for k in range(6):
                        angle = math.pi / 3 * k + math.pi / 6
                        points.append((cx + 18 * math.cos(angle), cy + 18 * math.sin(angle)))
                    draw.polygon(points, outline=(*c2, 80), width=1)
        elif pattern == "waves":
            for y in range(h):
                for x in range(0, w, 2):
                    wave = math.sin(x * 0.05 + y * 0.02) * 0.5 + 0.5
                    draw.rectangle([x, y, x + 2, y + 1], fill=lerp_color(c1, c2, wave))
        elif pattern == "crosshatch":
            add_gradient(img, c1, c2)
            draw = ImageDraw.Draw(img)
            for d in range(-h, w + h, 15):
                draw.line([(d, 0), (d + h, h)], fill=(*c2, 40), width=1)
                draw.line([(d + h, 0), (d, h)], fill=(*c2, 40), width=1)
        elif pattern == "spiral":
            for angle in range(0, 1080, 2):
                r = angle * 0.1
                x = w // 2 + int(r * math.cos(math.radians(angle)))
                y = h // 2 + int(r * math.sin(math.radians(angle)))
                if 0 <= x < w and 0 <= y < h:
                    t = angle / 1080
                    draw.ellipse([x-2, y-2, x+2, y+2], fill=lerp_color(c1, c2, t))
        
        # Add level number overlay
        draw = ImageDraw.Draw(img)
        draw.rectangle([10, h - 35, 70, h - 10], fill=(*C_DARK, 180))
        draw.rectangle([10, h - 35, 70, h - 10], outline=(*c2, 200), width=1)
        
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
        except:
            font = ImageFont.load_default()
        draw.text((40, h - 22), f"L{i:03d}", fill=(*c2, 220), font=font, anchor="mm")
        
        # Add subtle particle effects
        add_particles(img, random.randint(10, 30), c2, (1, 3), (40, 120))
        
        finalize_image(img, noise_intensity=10, scanline_gap=3, scanline_alpha=10).save(os.path.join(out, f"level_thumb_{i:03d}.png"), "PNG")
        if i % 20 == 0:
            print(f"  Generated {i}/100 thumbnails")


# ============================================================
# 3. Gem Showcase Images
# ============================================================
def generate_showcase():
    print("Generating showcase images...")
    out = os.path.join(BASE, "showcase")
    ensure_dir(out)
    
    gem_data = [
        ("ruby_showcase", C_RUBY, "RUBY"),
        ("sapphire_showcase", C_SAPPHIRE, "SAPPHIRE"),
        ("emerald_showcase", C_EMERALD, "EMERALD"),
        ("amethyst_showcase", C_AMETHYST, "AMETHYST"),
        ("topaz_showcase", C_TOPAZ, "TOPAZ"),
        ("diamond_showcase", C_DIAMOND, "DIAMOND"),
    ]
    
    for name, color, label in gem_data:
        size = 1024
        img = Image.new("RGBA", (size, size), C_DARK)
        draw = ImageDraw.Draw(img)
        
        # Radial background gradient
        cx, cy = size // 2, size // 2
        for r in range(500, 0, -1):
            t = r / 500
            c = lerp_color(C_DARK, color, 0.15 * (1 - t))
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(*c, int(255 * (1 - t) + 10)))
        
        # Light rays behind gem
        img = add_light_rays(img, cx, cy, 16, color, 450, 3)
        draw = ImageDraw.Draw(img)
        
        # Large gem shape
        gem_size = 200
        draw_gem_shape(draw, cx, cy - 40, gem_size, color, facets=10)
        
        # Sparkle effects around gem
        for _ in range(40):
            sx = random.randint(100, size - 100)
            sy = random.randint(100, size - 100)
            sr = random.randint(1, 4)
            a = random.randint(80, 220)
            draw.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(*color, a))
        
        # Ring around gem
        for r in [230, 240]:
            draw.ellipse([cx - r, cy - 40 - r, cx + r, cy - 40 + r], outline=(*color, 60), width=2)
        
        # Label
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 56)
        except:
            font = ImageFont.load_default()
        # Glow text
        for offset in range(6, 0, -1):
            draw.text((cx, cy + 250), label, fill=(*color, 20 + offset * 8), font=font, anchor="mm")
        draw.text((cx, cy + 250), label, fill=(*color, 255), font=font, anchor="mm")
        
        finalize_image(img).save(os.path.join(out, f"{name}.png"), "PNG")
        print(f"  Saved {name}.png")
    
    # all_gems.png (2048x1024)
    w, h = 2048, 1024
    img = Image.new("RGBA", (w, h), C_DARK)
    draw = ImageDraw.Draw(img)
    add_gradient(img, (10, 5, 25), C_DARK)
    draw = ImageDraw.Draw(img)
    
    all_gems = [
        (C_RUBY, "RUBY"), (C_SAPPHIRE, "SAPPHIRE"), (C_EMERALD, "EMERALD"),
        (C_AMETHYST, "AMETHYST"), (C_TOPAZ, "TOPAZ"), (C_DIAMOND, "DIAMOND"),
    ]
    
    spacing = w // 6
    for i, (color, label) in enumerate(all_gems):
        gx = spacing // 2 + i * spacing
        gy = h // 2 - 30
        draw_gem_shape(draw, gx, gy, 100, color, facets=10)
        # Glow ring
        draw.ellipse([gx - 130, gy - 130, gx + 130, gy + 130], outline=(*color, 40), width=2)
        # Label
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 32)
        except:
            font = ImageFont.load_default()
        for off in range(4, 0, -1):
            draw.text((gx, gy + 160), label, fill=(*color, 20 + off * 8), font=font, anchor="mm")
        draw.text((gx, gy + 160), label, fill=(*color, 220), font=font, anchor="mm")
    
    add_particles(img, 200, C_NEONBLUE, (1, 3), (40, 150))
    finalize_image(img).save(os.path.join(out, "all_gems.png"), "PNG")
    print("  Saved all_gems.png")
    
    # logo_large.png (1024x1024)
    size = 1024
    img = Image.new("RGBA", (size, size), C_DARK)
    draw = ImageDraw.Draw(img)
    
    # Background decoration
    for r in range(500, 0, -5):
        a = int(20 * (1 - r / 500))
        draw.ellipse([size//2 - r, size//2 - r, size//2 + r, size//2 + r], fill=(45, 27, 105, a))
    
    # Hexagonal frame
    hex_points = []
    for i in range(6):
        angle = math.pi / 3 * i - math.pi / 6
        hex_points.append((size//2 + 280 * math.cos(angle), size//2 + 280 * math.sin(angle)))
    draw.polygon(hex_points, outline=(*C_NEONBLUE, 120), width=4)
    hex_inner = []
    for i in range(6):
        angle = math.pi / 3 * i - math.pi / 6
        hex_inner.append((size//2 + 260 * math.cos(angle), size//2 + 260 * math.sin(angle)))
    draw.polygon(hex_inner, outline=(*C_NEONBLUE, 60), width=2)
    
    # GEMSTORM text
    try:
        font_big = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 96)
        font_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 36)
    except:
        font_big = ImageFont.load_default()
        font_sub = ImageFont.load_default()
    
    # Glow effect for title
    for off in range(10, 0, -1):
        draw.text((size//2, size//2 - 40), "GEM", fill=(*C_NEONBLUE, 10 + off * 5), font=font_big, anchor="mm")
        draw.text((size//2, size//2 + 60), "STORM", fill=(*C_GREEN, 10 + off * 5), font=font_big, anchor="mm")
    draw.text((size//2, size//2 - 40), "GEM", fill=C_NEONBLUE, font=font_big, anchor="mm")
    draw.text((size//2, size//2 + 60), "STORM", fill=C_GREEN, font=font_big, anchor="mm")
    
    # Subtitle
    draw.text((size//2, size//2 + 140), "MATCH 3  •  CYBERPUNK EDITION", fill=(*C_PURPLE, 180), font=font_sub, anchor="mm")
    
    # Small gems around logo
    for i in range(6):
        angle = math.pi / 3 * i - math.pi / 6
        gx = size//2 + 340 * math.cos(angle)
        gy = size//2 + 340 * math.sin(angle)
        gem_c = [C_RUBY, C_SAPPHIRE, C_EMERALD, C_AMETHYST, C_TOPAZ, C_DIAMOND][i]
        draw_gem_shape(draw, int(gx), int(gy), 30, gem_c, facets=6)
    
    add_particles(img, 150, C_NEONBLUE, (1, 3), (40, 150))
    finalize_image(img).save(os.path.join(out, "logo_large.png"), "PNG")
    print("  Saved logo_large.png")
    
    # logo_wide.png (2048x512)
    w, h = 2048, 512
    img = Image.new("RGBA", (w, h), C_DARK)
    draw = ImageDraw.Draw(img)
    add_gradient(img, (15, 8, 35), C_DARK)
    draw = ImageDraw.Draw(img)
    
    # Side decorations
    for y in range(0, h, 20):
        t = y / h
        c = lerp_color(C_PURPLE, C_NEONBLUE, t)
        draw.line([(0, y), (30, y)], fill=(*c, 60), width=2)
        draw.line([(w - 30, y), (w, y)], fill=(*c, 60), width=2)
    
    # Center title
    try:
        font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 120)
        font_sub2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 40)
    except:
        font_title = ImageFont.load_default()
        font_sub2 = ImageFont.load_default()
    
    for off in range(12, 0, -1):
        draw.text((w//2, h//2 - 30), "GEMSTORM", fill=(*C_NEONBLUE, 10 + off * 4), font=font_title, anchor="mm")
    draw.text((w//2, h//2 - 30), "GEMSTORM", fill=C_NEONBLUE, font=font_title, anchor="mm")
    draw.text((w//2, h//2 + 70), "CYBERPUNK  MATCH-3  ADVENTURE", fill=(*C_PURPLE, 180), font=font_sub2, anchor="mm")
    
    # Gems flanking text
    for i, (gx, c) in enumerate([(w//2 - 400, C_RUBY), (w//2 - 300, C_SAPPHIRE), (w//2 - 200, C_EMERALD),
                                   (w//2 + 200, C_AMETHYST), (w//2 + 300, C_TOPAZ), (w//2 + 400, C_DIAMOND)]):
        draw_gem_shape(draw, gx, h//2 - 30, 40, c, facets=8)
    
    add_particles(img, 200, C_NEONBLUE, (1, 2), (30, 120))
    finalize_image(img).save(os.path.join(out, "logo_wide.png"), "PNG")
    print("  Saved logo_wide.png")


# ============================================================
# 4. Story/Cutscene Images
# ============================================================
def generate_story():
    print("Generating story images...")
    out = os.path.join(BASE, "story")
    ensure_dir(out)
    
    w, h = 1920, 1080
    
    story_specs = [
        # Intro cutscenes
        ("story_intro_01", "cosmic", "The gems of power were scattered across the dimensions..."),
        ("story_intro_02", "ruins", "Ancient temples hold the keys to their retrieval."),
        ("story_intro_03", "portal_open", "Only a skilled gem matcher can unlock the portals."),
        ("story_intro_04", "cityscape", "Welcome to Neo Arcadia, the last cyberpunk city."),
        ("story_intro_05", "hero_rise", "Your journey begins now, Gem Matcher."),
        # Chapter 1
        ("story_ch1_01", "forest_dark", "Chapter 1: The Enchanted Glade"),
        ("story_ch1_02", "gem_discovery", "You found the first gem fragment!"),
        ("story_ch1_03", "enemy_appears", "A shadow creature blocks your path!"),
        # Chapter 5
        ("story_ch5_01", "volcanic_dark", "Chapter 5: The Molten Core"),
        ("story_ch5_02", "lava_battle", "The ground trembles as gems rain from the sky!"),
        ("story_ch5_03", "fire_gem", "You've claimed the Fire Gem!"),
        # Chapter 10
        ("story_ch10_01", "cosmic_throne", "Chapter 10: The Cosmic Throne"),
        ("story_ch10_02", "final_battle", "The final confrontation begins!"),
        ("story_ch10_03", "victory_light", "The gems unite in blinding light!"),
        # Ending
        ("story_ending_01", "peaceful", "Peace returns to the dimensions."),
        ("story_ending_02", "celebration", "The people celebrate their hero!"),
        ("story_ending_03", "horizon", "But new adventures await on the horizon..."),
    ]
    
    for name, theme, caption in story_specs:
        img = Image.new("RGBA", (w, h), C_DARK)
        
        # Theme-specific generation
        if theme in ("cosmic", "cosmic_throne"):
            add_gradient(img, (10, 5, 30), (30, 10, 60))
            img = add_nebula_cloud(img, w // 3, h // 3, 400, C_PURPLE, 80)
            img = add_nebula_cloud(img, w * 2 // 3, h * 2 // 3, 300, C_NEONBLUE, 60)
            add_stars(img, 400)
            if theme == "cosmic_throne":
                draw = ImageDraw.Draw(img)
                # Throne silhouette
                tx, ty = w // 2, h // 2
                points = [(tx-80, ty+100), (tx-100, ty-150), (tx-60, ty-200),
                          (tx, ty-220), (tx+60, ty-200), (tx+100, ty-150), (tx+80, ty+100)]
                draw.polygon(points, fill=(20, 10, 40))
                for r in range(200, 0, -3):
                    a = int(60 * (1 - r / 200))
                    draw.ellipse([tx - r, ty - r, tx + r, ty + r], fill=(255, 200, 0, a))
        
        elif theme in ("ruins", "forest_dark"):
            c1 = (5, 15, 10) if "forest" in theme else (15, 10, 20)
            c2 = (20, 60, 30) if "forest" in theme else (60, 30, 50)
            add_gradient(img, c1, c2)
            draw = ImageDraw.Draw(img)
            # Columns/pillars
            for i in range(8):
                cx = 100 + i * (w // 8)
                ch = random.randint(300, 700)
                cw = random.randint(30, 60)
                shade = random.uniform(0.3, 0.6)
                col_c = lerp_color(c1, c2, shade)
                draw.rectangle([cx - cw//2, h - ch, cx + cw//2, h], fill=(*col_c, 180))
                # Top
                draw.rectangle([cx - cw, h - ch, cx + cw, h - ch + 20], fill=(*col_c, 200))
            if "forest" in theme:
                add_particles(img, 80, C_GREEN, (1, 3), (40, 150))
            else:
                add_particles(img, 80, C_NEONBLUE, (1, 3), (40, 150))
        
        elif theme == "portal_open":
            add_gradient(img, (15, 5, 30), C_PURPLE)
            draw = ImageDraw.Draw(img)
            cx, cy = w // 2, h // 2
            for r in range(400, 10, -3):
                t = r / 400
                c = lerp_color(C_PURPLE, C_NEONBLUE, 1 - t)
                a = int(100 * (1 - t ** 2))
                draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(*c, a), width=3)
            for r in range(80, 0, -2):
                a = int(220 * (1 - r / 80))
                draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(200, 180, 255, a))
            img = add_light_rays(img, cx, cy, 20, C_NEONBLUE, 500, 3)
        
        elif theme == "cityscape":
            add_gradient(img, (5, 5, 15), (20, 15, 50))
            draw = ImageDraw.Draw(img)
            # Buildings
            for i in range(30):
                bx = random.randint(0, w)
                bw = random.randint(40, 120)
                bh = random.randint(150, 600)
                by = h - bh
                draw.rectangle([bx, by, bx + bw, h], fill=(15, 10, 35))
                # Windows
                for wy in range(by + 10, h - 10, 20):
                    for wx in range(bx + 5, bx + bw - 5, 15):
                        if random.random() < 0.6:
                            wc = random.choice([C_NEONBLUE, C_PINK, C_GREEN, C_TOPAZ])
                            draw.rectangle([wx, wy, wx + 8, wy + 10], fill=(*wc, random.randint(100, 220)))
            # Neon signs
            for _ in range(5):
                sx = random.randint(100, w - 100)
                sy = random.randint(200, 600)
                sc = random.choice([C_NEONBLUE, C_PINK, C_GREEN])
                draw.rectangle([sx, sy, sx + 80, sy + 30], fill=(*sc, 100))
        
        elif theme in ("hero_rise", "victory_light", "celebration"):
            c1 = (20, 10, 50)
            c2 = (40, 20, 80)
            add_gradient(img, c1, c2)
            draw = ImageDraw.Draw(img)
            # Silhouette figure
            fx, fy = w // 2, h * 2 // 3
            draw.ellipse([fx - 25, fy - 200, fx + 25, fy - 150], fill=(0, 0, 0, 200))
            draw.rectangle([fx - 30, fy - 150, fx + 30, fy], fill=(0, 0, 0, 200))
            # Aura glow
            for r in range(200, 0, -3):
                a = int(50 * (1 - r / 200))
                c = C_NEONBLUE if theme != "victory_light" else C_GOLD
                draw.ellipse([fx - r, fy - 100 - r, fx + r, fy - 100 + r], fill=(*c, a))
            if theme == "celebration":
                # Fireworks
                for _ in range(8):
                    fwx = random.randint(200, w - 200)
                    fwy = random.randint(100, 400)
                    for angle in range(0, 360, 20):
                        length = random.randint(30, 80)
                        ex = fwx + int(length * math.cos(math.radians(angle)))
                        ey = fwy + int(length * math.sin(math.radians(angle)))
                        fc = random.choice([C_NEONBLUE, C_PINK, C_GREEN, C_GOLD, C_TOPAZ])
                        draw.line([(fwx, fwy), (ex, ey)], fill=(*fc, 150), width=2)
            elif theme == "victory_light":
                img = add_light_rays(img, fx, fy - 100, 24, C_GOLD, 600, 3)
        
        elif theme in ("volcanic_dark", "lava_battle"):
            add_gradient(img, (40, 5, 0), (100, 20, 0))
            draw = ImageDraw.Draw(img)
            # Lava rivers
            for _ in range(5):
                points = [(random.randint(0, w), random.randint(h // 2, h))]
                for _ in range(10):
                    points.append((points[-1][0] + random.randint(-80, 80),
                                  points[-1][1] - random.randint(30, 80)))
                for i in range(len(points) - 1):
                    draw.line([points[i], points[i+1]], fill=(255, 100, 0, 30), width=15)
                    draw.line([points[i], points[i+1]], fill=(255, 180, 0, 100), width=5)
                    draw.line([points[i], points[i+1]], fill=(255, 255, 100, 200), width=1)
            add_particles(img, 200, (255, 150, 0), (1, 5), (100, 255))
        
        elif theme == "fire_gem":
            add_gradient(img, (30, 5, 0), (80, 20, 5))
            draw = ImageDraw.Draw(img)
            draw_gem_shape(draw, w // 2, h // 2, 150, (255, 80, 0), facets=10)
            img = add_light_rays(img, w // 2, h // 2, 16, (255, 150, 0), 400, 3)
            add_particles(img, 150, (255, 100, 0), (1, 4), (80, 220))
        
        elif theme in ("enemy_appears",):
            add_gradient(img, (15, 5, 20), (40, 10, 50))
            draw = ImageDraw.Draw(img)
            # Dark figure
            ex, ey = w // 2, h // 2
            draw.ellipse([ex - 80, ey - 200, ex + 80, ey - 40], fill=(10, 0, 20, 200))
            draw.polygon([(ex - 60, ey - 40), (ex - 100, ey + 150), (ex + 100, ey + 150), (ex + 60, ey - 40)],
                        fill=(10, 0, 20, 200))
            # Glowing eyes
            draw.ellipse([ex - 30, ey - 140, ex - 10, ey - 110], fill=(255, 0, 50, 220))
            draw.ellipse([ex + 10, ey - 140, ex + 30, ey - 110], fill=(255, 0, 50, 220))
            # Dark aura
            for r in range(300, 0, -5):
                a = int(30 * (1 - r / 300))
                draw.ellipse([ex - r, ey - r, ex + r, ey + r], fill=(80, 0, 40, a))
        
        elif theme == "gem_discovery":
            add_gradient(img, (10, 15, 30), (30, 50, 80))
            draw = ImageDraw.Draw(img)
            draw_gem_shape(draw, w // 2, h // 2, 120, C_EMERALD, facets=10)
            img = add_light_rays(img, w // 2, h // 2, 16, C_GREEN, 400, 3)
            add_particles(img, 200, C_GREEN, (1, 4), (80, 220))
        
        elif theme == "final_battle":
            add_gradient(img, (20, 0, 30), (60, 10, 80))
            draw = ImageDraw.Draw(img)
            # Two opposing forces
            for side, color in [(w // 4, C_NEONBLUE), (w * 3 // 4, C_PINK)]:
                sx = side
                for r in range(250, 0, -3):
                    a = int(60 * (1 - r / 250))
                    draw.ellipse([sx - r, h // 2 - r, sx + r, h // 2 + r], fill=(*color, a))
            # Clash in middle
            cx = w // 2
            for r in range(150, 0, -2):
                a = int(100 * (1 - r / 150))
                draw.ellipse([cx - r, h // 2 - r, cx + r, h // 2 + r], fill=(255, 255, 255, a))
            img = add_light_rays(img, cx, h // 2, 20, C_GOLD, 400, 3)
        
        elif theme == "peaceful":
            add_gradient(img, (10, 15, 30), (30, 50, 100))
            draw = ImageDraw.Draw(img)
            # Gentle stars
            add_stars(img, 200, (150, 255))
            # Peaceful glow
            for r in range(400, 0, -5):
                a = int(30 * (1 - r / 400))
                draw.ellipse([w//2 - r, h//2 - r, w//2 + r, h//2 + r], fill=(100, 200, 255, a))
            add_particles(img, 80, C_NEONBLUE, (1, 3), (30, 120))
        
        elif theme == "horizon":
            add_gradient(img, (20, 10, 40), (60, 30, 80))
            draw = ImageDraw.Draw(img)
            # Horizon line
            horizon_y = h * 2 // 3
            draw.rectangle([0, horizon_y, w, h], fill=(30, 20, 60))
            for r in range(300, 0, -3):
                a = int(80 * (1 - r / 300))
                draw.ellipse([w//2 - r, horizon_y - r//3, w//2 + r, horizon_y + r//3], fill=(255, 150, 50, a))
            add_stars(img, 300)
            # Silhouette
            draw.rectangle([w//2 - 5, horizon_y - 60, w//2 + 5, horizon_y], fill=(0, 0, 0, 200))
            draw.ellipse([w//2 - 12, horizon_y - 80, w//2 + 12, horizon_y - 56], fill=(0, 0, 0, 200))
            add_particles(img, 60, C_NEONBLUE, (1, 2), (30, 100))
        
        # Add cinematic bars (letterbox)
        draw = ImageDraw.Draw(img)
        bar_h = 80
        draw.rectangle([0, 0, w, bar_h], fill=(0, 0, 0, 200))
        draw.rectangle([0, h - bar_h, w, h], fill=(0, 0, 0, 200))
        
        # Caption text at bottom
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 32)
        except:
            font = ImageFont.load_default()
        draw.text((w // 2, h - bar_h // 2), caption, fill=(*C_NEONBLUE, 200), font=font, anchor="mm")
        
        finalize_image(img).save(os.path.join(out, f"{name}.png"), "PNG")
        print(f"  Saved {name}.png")


# ============================================================
# 5. Achievement Badges
# ============================================================
def generate_achievements():
    print("Generating achievement badges...")
    out = os.path.join(BASE, "achievements")
    ensure_dir(out)
    
    badge_icons = [
        "star", "gem", "crown", "lightning", "shield", "sword",
        "trophy", "heart", "flame", "ice", "moon", "sun",
        "skull", "eye", "wing", "arrow", "key", "lock",
        "ring", "scroll", "hammer", "axe", "scroll", "potion",
        "compass", "map", "book", "scroll", "diamond", "medal"
    ]
    
    badge_colors = [
        C_GOLD, C_NEONBLUE, C_GREEN, C_PINK, C_PURPLE, C_RUBY,
        C_TOPAZ, C_AMETHYST, (255, 80, 0), (0, 180, 255), (180, 180, 255), (255, 255, 100),
        (200, 50, 50), (100, 200, 100), (200, 200, 200), (255, 150, 50),
        (150, 100, 50), (100, 100, 200), (200, 150, 0), (200, 200, 100),
        (150, 150, 200), (200, 100, 50), (180, 180, 100), (100, 200, 200),
        (150, 200, 100), (200, 150, 150), (100, 100, 150), (180, 150, 100),
        C_DIAMOND, (255, 200, 50),
    ]
    
    size = 256
    cx, cy = size // 2, size // 2
    
    for i in range(1, 31):
        random.seed(i * 137)  # Reproducible
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        color = badge_colors[(i - 1) % len(badge_colors)]
        icon = badge_icons[(i - 1) % len(badge_icons)]
        
        # Outer glow
        for r in range(120, 115, -1):
            a = int(60 * (1 - (r - 115) / 5))
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(*color, a))
        
        # Badge circle background
        draw.ellipse([cx - 110, cy - 110, cx + 110, cy + 110], fill=(*C_DARK, 240))
        
        # Badge ring
        draw.ellipse([cx - 110, cy - 110, cx + 110, cy + 110], outline=(*color, 200), width=4)
        draw.ellipse([cx - 100, cy - 100, cx + 100, cy + 100], outline=(*color, 80), width=2)
        
        # Inner gradient fill
        for r in range(95, 0, -1):
            t = r / 95
            c = lerp_color(C_DARK, color, 0.15 * (1 - t))
            a = int(200 * (1 - t * 0.5))
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(*c, a))
        
        # Draw icon
        draw_icon(draw, cx, cy, icon, color, 50)
        
        # Badge number
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
        except:
            font = ImageFont.load_default()
        draw.text((cx, cy + 80), f"#{i:02d}", fill=(*color, 150), font=font, anchor="mm")
        
        finalize_image(img, noise_intensity=10, scanline_gap=3, scanline_alpha=10).save(os.path.join(out, f"achievement_{i:02d}.png"), "PNG")
        if i % 10 == 0:
            print(f"  Generated {i}/30 badges")


def draw_icon(draw, cx, cy, icon, color, s):
    """Draw a simple icon shape centered at (cx, cy) with size s."""
    c = color
    # All icons drawn with basic shapes
    
    if icon == "star":
        points = []
        for i in range(10):
            angle = math.pi / 5 * i - math.pi / 2
            r = s if i % 2 == 0 else s * 0.4
            points.append((cx + r * math.cos(angle), cy - 10 + r * math.sin(angle)))
        draw.polygon(points, fill=(*c, 220))
    
    elif icon == "gem":
        draw_gem_shape(draw, cx, cy - 10, s, c, facets=8)
    
    elif icon == "crown":
        pts = [(cx - s, cy + s//3 - 10), (cx - s, cy - s//3 - 10),
               (cx - s//2, cy - 10), (cx, cy - s + 10),
               (cx + s//2, cy - 10), (cx + s, cy - s//3 - 10),
               (cx + s, cy + s//3 - 10)]
        draw.polygon(pts, fill=(*c, 220))
        # Crown jewels
        draw.ellipse([cx - s//3 - 4, cy - s//4 - 14, cx - s//3 + 4, cy - s//4 - 6], fill=(255, 255, 255, 180))
        draw.ellipse([cx - 4, cy - s + 6, cx + 4, cy - s + 14], fill=(255, 255, 255, 180))
        draw.ellipse([cx + s//3 - 4, cy - s//4 - 14, cx + s//3 + 4, cy - s//4 - 6], fill=(255, 255, 255, 180))
    
    elif icon == "lightning":
        pts = [(cx - s//4, cy - s - 5), (cx + s//6, cy - s//6 - 5),
               (cx - s//8, cy - s//6 - 5), (cx + s//4, cy + s - 5),
               (cx - s//6, cy + s//6 - 5), (cx + s//8, cy + s//6 - 5),
               (cx - s//4, cy - s - 5)]
        draw.polygon(pts, fill=(*c, 220))
    
    elif icon == "shield":
        pts = [(cx, cy - s - 5), (cx + s, cy - s//2 - 5),
               (cx + s * 3//4, cy + s//2 - 5), (cx, cy + s - 5),
               (cx - s * 3//4, cy + s//2 - 5), (cx - s, cy - s//2 - 5)]
        draw.polygon(pts, fill=(*c, 200))
        draw.polygon(pts, outline=(*c, 255), width=2)
    
    elif icon == "sword":
        # Blade
        draw.line([(cx, cy - s - 5), (cx, cy + s//3 - 5)], fill=(*c, 220), width=6)
        # Guard
        draw.line([(cx - s//2, cy + s//6 - 5), (cx + s//2, cy + s//6 - 5)], fill=(*c, 220), width=5)
        # Pommel
        draw.ellipse([cx - 6, cy + s//3 - 11, cx + 6, cy + s//3 + 1], fill=(*c, 220))
        # Tip
        draw.polygon([(cx - 3, cy - s - 5), (cx, cy - s - 15), (cx + 3, cy - s - 5)], fill=(*c, 220))
    
    elif icon == "trophy":
        # Cup
        draw.rectangle([cx - s//2, cy - s//2 - 10, cx + s//2, cy + s//4 - 10], fill=(*c, 200))
        # Handles
        draw.arc([cx - s - 5, cy - s//2 - 10, cx - s//2, cy + s//4 - 10], 90, 270, fill=(*c, 200), width=3)
        draw.arc([cx + s//2, cy - s//2 - 10, cx + s + 5, cy + s//4 - 10], 270, 90, fill=(*c, 200), width=3)
        # Base
        draw.rectangle([cx - s//3, cy + s//4 - 10, cx + s//3, cy + s//2 - 10], fill=(*c, 180))
        draw.rectangle([cx - s//2, cy + s//2 - 10, cx + s//2, cy + s * 3//5 - 10], fill=(*c, 180))
        # Star on cup
        draw.polygon([(cx, cy - s//3 - 10), (cx + 5, cy - s//3 + 5 - 10),
                      (cx + 10, cy - s//3 - 10), (cx + 5, cy - s//3 - 5 - 10)],
                     fill=(255, 255, 255, 150))
    
    elif icon == "heart":
        points = []
        for t in range(0, 360, 5):
            angle = math.radians(t)
            x = s * 0.8 * (16 * math.sin(angle) ** 3) / 16
            y = -s * 0.8 * (13 * math.cos(angle) - 5 * math.cos(2*angle) - 2 * math.cos(3*angle) - math.cos(4*angle)) / 16
            points.append((cx + x, cy - 5 + y))
        draw.polygon(points, fill=(*c, 220))
    
    elif icon == "flame":
        pts = [(cx, cy - s - 5), (cx + s//2, cy - s//4 - 5), (cx + s//3, cy + s//3 - 5),
               (cx, cy + s//2 - 5), (cx - s//3, cy + s//3 - 5), (cx - s//2, cy - s//4 - 5)]
        draw.polygon(pts, fill=(*c, 200))
        inner_pts = [(cx, cy - s//2 - 5), (cx + s//4, cy - s//8 - 5),
                     (cx + s//6, cy + s//6 - 5), (cx, cy + s//3 - 5),
                     (cx - s//6, cy + s//6 - 5), (cx - s//4, cy - s//8 - 5)]
        draw.polygon(inner_pts, fill=(255, 200, 50, 180))
    
    elif icon == "ice":
        # Snowflake-like
        for angle in range(0, 360, 60):
            rad = math.radians(angle)
            ex = cx + s * math.cos(rad)
            ey = cy - 5 + s * math.sin(rad)
            draw.line([(cx, cy - 5), (int(ex), int(ey))], fill=(*c, 220), width=3)
            # Branches
            mid_x = cx + s * 0.5 * math.cos(rad)
            mid_y = cy - 5 + s * 0.5 * math.sin(rad)
            for branch_angle in [angle - 30, angle + 30]:
                brad = math.radians(branch_angle)
                bx = mid_x + s * 0.3 * math.cos(brad)
                by = mid_y - 5 + s * 0.3 * math.sin(brad)
                draw.line([(int(mid_x), int(mid_y)), (int(bx), int(by))], fill=(*c, 180), width=2)
    
    elif icon == "moon":
        draw.ellipse([cx - s, cy - s - 5, cx + s, cy + s - 5], fill=(*c, 220))
        draw.ellipse([cx - s//3, cy - s - 5, cx + s, cy + s - 5], fill=(*C_DARK, 240))
    
    elif icon == "sun":
        draw.ellipse([cx - s//2, cy - s//2 - 5, cx + s//2, cy + s//2 - 5], fill=(*c, 220))
        for angle in range(0, 360, 30):
            rad = math.radians(angle)
            x1 = cx + s * 0.6 * math.cos(rad)
            y1 = cy - 5 + s * 0.6 * math.sin(rad)
            x2 = cx + s * math.cos(rad)
            y2 = cy - 5 + s * math.sin(rad)
            draw.line([(int(x1), int(y1)), (int(x2), int(y2))], fill=(*c, 180), width=3)
    
    elif icon == "skull":
        draw.ellipse([cx - s//2 - 5, cy - s//2 - 15, cx + s//2 + 5, cy + s//4 - 5], fill=(*c, 200))
        draw.ellipse([cx - s//3 - 5, cy - s//4 - 15, cx - 5, cy + s//10 - 5], fill=(*C_DARK, 240))
        draw.ellipse([cx + 5, cy - s//4 - 15, cx + s//3 + 5, cy + s//10 - 5], fill=(*C_DARK, 240))
        draw.polygon([(cx - s//6, cy + s//6 - 5), (cx, cy + s//3 - 5), (cx + s//6, cy + s//6 - 5)], fill=(*C_DARK, 200))
        draw.line([(cx - s//3, cy + s//3 - 5), (cx + s//3, cy + s//3 - 5)], fill=(*C_DARK, 180), width=2)
    
    elif icon == "eye":
        # Eye shape
        draw.ellipse([cx - s, cy - s//2 - 5, cx + s, cy + s//2 - 5], fill=(*c, 180))
        draw.ellipse([cx - s//2, cy - s//3 - 5, cx + s//2, cy + s//3 - 5], fill=(*C_DARK, 220))
        draw.ellipse([cx - s//4, cy - s//5 - 5, cx + s//4, cy + s//5 - 5], fill=(*c, 220))
        draw.ellipse([cx - 5, cy - 8, cx + 5, cy + 2], fill=(255, 255, 255, 180))
    
    elif icon == "wing":
        # Left wing
        pts_l = [(cx, cy - 5), (cx - s, cy - s//2 - 5), (cx - s * 3//4, cy - 5),
                 (cx - s, cy - s//4 - 5), (cx - s//2, cy + s//4 - 5)]
        draw.polygon(pts_l, fill=(*c, 200))
        # Right wing
        pts_r = [(cx, cy - 5), (cx + s, cy - s//2 - 5), (cx + s * 3//4, cy - 5),
                 (cx + s, cy - s//4 - 5), (cx + s//2, cy + s//4 - 5)]
        draw.polygon(pts_r, fill=(*c, 200))
    
    elif icon == "arrow":
        pts = [(cx, cy - s - 5), (cx + s//2, cy - s//3 - 5), (cx + s//6, cy - s//3 - 5),
               (cx + s//6, cy + s//2 - 5), (cx - s//6, cy + s//2 - 5),
               (cx - s//6, cy - s//3 - 5), (cx - s//2, cy - s//3 - 5)]
        draw.polygon(pts, fill=(*c, 220))
    
    elif icon == "key":
        draw.ellipse([cx - s//3 - 10, cy - s - 5, cx + s//3 + 10, cy - s//2 - 5], outline=(*c, 220), width=4)
        draw.line([(cx, cy - s//2 - 5), (cx, cy + s//2 - 5)], fill=(*c, 220), width=4)
        draw.line([(cx, cy + s//4 - 5), (cx + s//4, cy + s//4 - 5)], fill=(*c, 220), width=3)
        draw.line([(cx, cy + s//2 - 5), (cx + s//4, cy + s//2 - 5)], fill=(*c, 220), width=3)
    
    elif icon == "lock":
        draw.rectangle([cx - s//2, cy - s//4 - 5, cx + s//2, cy + s//2 - 5], fill=(*c, 200))
        draw.arc([cx - s//3, cy - s - 5, cx + s//3, cy - s//4 - 5], 180, 0, fill=(*c, 220), width=4)
        draw.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=(*C_DARK, 200))
    
    elif icon == "ring":
        draw.ellipse([cx - s//2 - 10, cy - s//2 - 10, cx + s//2 + 10, cy + s//2 + 10], outline=(*c, 220), width=6)
        draw.ellipse([cx - s//4, cy - s//2 - 20, cx + s//4, cy - s//2], fill=(*c, 200))
    
    elif icon == "scroll":
        draw.rectangle([cx - s//3, cy - s//2 - 5, cx + s//3, cy + s//2 - 5], fill=(*c, 180))
        draw.ellipse([cx - s//3 - 5, cy - s//2 - 10, cx + s//3 + 5, cy - s//2 + 5], fill=(*c, 220))
        draw.ellipse([cx - s//3 - 5, cy + s//2 - 10, cx + s//3 + 5, cy + s//2 + 5], fill=(*c, 220))
        for ly in range(cy - s//3, cy + s//3, 8):
            draw.line([(cx - s//5, ly - 5), (cx + s//5, ly - 5)], fill=(*C_DARK, 150), width=2)
    
    elif icon == "hammer":
        draw.line([(cx + s//4, cy - s - 5), (cx - s//4, cy + s//2 - 5)], fill=(*c, 180), width=5)
        draw.rectangle([cx - s//2, cy - s - 10, cx + s//2, cy - s//2 - 10], fill=(*c, 220))
    
    elif icon == "axe":
        draw.line([(cx, cy - s - 5), (cx, cy + s//2 - 5)], fill=(*c, 180), width=4)
        pts = [(cx, cy - s - 5), (cx - s//2, cy - s//3 - 5), (cx - s//2, cy + s//6 - 5), (cx, cy - 5)]
        draw.polygon(pts, fill=(*c, 220))
    
    elif icon == "potion":
        draw.rectangle([cx - s//6, cy - s - 5, cx + s//6, cy - s//2 - 5], fill=(*c, 180))
        draw.polygon([(cx - s//3, cy - s//2 - 5), (cx + s//3, cy - s//2 - 5),
                      (cx + s//2, cy + s//4 - 5), (cx - s//2, cy + s//4 - 5)], fill=(*c, 180))
        draw.ellipse([cx - s//2, cy - s//6 - 5, cx + s//2, cy + s//4 - 5], fill=(*c, 150))
        # Bubbles
        draw.ellipse([cx - 3, cy - s//4 - 5, cx + 3, cy - s//4 + 1], fill=(255, 255, 255, 120))
        draw.ellipse([cx + 5, cy - s//6 - 5, cx + 11, cy], fill=(255, 255, 255, 100))
    
    elif icon == "compass":
        draw.ellipse([cx - s, cy - s - 5, cx + s, cy + s - 5], outline=(*c, 200), width=3)
        draw.polygon([(cx, cy - s * 3//4 - 5), (cx + s//6, cy - 5), (cx - s//6, cy - 5)], fill=(255, 50, 50, 180))
        draw.polygon([(cx, cy + s * 3//4 - 5), (cx + s//6, cy - 5), (cx - s//6, cy - 5)], fill=(*c, 180))
    
    elif icon == "map":
        pts = [(cx - s//2 - 10, cy - s//2 - 5), (cx - s//4, cy - s//3 - 5),
               (cx, cy - s//2 - 5), (cx + s//4, cy - s//3 - 5),
               (cx + s//2 + 10, cy - s//2 - 5), (cx + s//2 + 10, cy + s//2 - 5),
               (cx + s//4, cy + s//3 - 5), (cx, cy + s//2 - 5),
               (cx - s//4, cy + s//3 - 5), (cx - s//2 - 10, cy + s//2 - 5)]
        draw.polygon(pts, fill=(*c, 150), outline=(*c, 220))
        # X mark
        draw.line([(cx - 10, cy - 15), (cx + 10, cy + 5)], fill=(255, 50, 50, 200), width=3)
        draw.line([(cx + 10, cy - 15), (cx - 10, cy + 5)], fill=(255, 50, 50, 200), width=3)
    
    elif icon == "book":
        draw.rectangle([cx - s//2, cy - s//2 - 5, cx, cy + s//2 - 5], fill=(*c, 180))
        draw.rectangle([cx, cy - s//2 - 5, cx + s//2, cy + s//2 - 5], fill=(*c, 150))
        draw.line([(cx, cy - s//2 - 5), (cx, cy + s//2 - 5)], fill=(*c, 220), width=3)
        # Pages
        for ly in range(cy - s//3, cy + s//3, 6):
            draw.line([(cx - s//3, ly - 5), (cx - 3, ly - 5)], fill=(255, 255, 255, 80), width=1)
    
    elif icon == "diamond":
        pts = [(cx, cy - s - 5), (cx + s * 2//3, cy - 5),
               (cx, cy + s - 5), (cx - s * 2//3, cy - 5)]
        draw.polygon(pts, fill=(*c, 200))
        draw.line([(cx, cy - s - 5), (cx, cy + s - 5)], fill=(255, 255, 255, 80), width=1)
        draw.line([(cx - s * 2//3, cy - 5), (cx + s * 2//3, cy - 5)], fill=(255, 255, 255, 80), width=1)
    
    elif icon == "medal":
        draw.ellipse([cx - s//2, cy - s//2 - 5, cx + s//2, cy + s//2 - 5], fill=(*c, 200))
        draw.ellipse([cx - s//3, cy - s//3 - 5, cx + s//3, cy + s//3 - 5], fill=(*c, 220))
        # Ribbon
        draw.polygon([(cx - s//3, cy - s//2 - 5), (cx - s//2, cy - s - 5),
                      (cx - s//6, cy - s - 5), (cx, cy - s//2 - 5)], fill=(*c, 150))
        draw.polygon([(cx + s//3, cy - s//2 - 5), (cx + s//2, cy - s - 5),
                      (cx + s//6, cy - s - 5), (cx, cy - s//2 - 5)], fill=(*c, 150))
        # Star on medal
        star_pts = []
        for i in range(10):
            angle = math.pi / 5 * i - math.pi / 2
            r = s//4 if i % 2 == 0 else s//8
            star_pts.append((cx + r * math.cos(angle), cy - 5 + r * math.sin(angle)))
        draw.polygon(star_pts, fill=(255, 255, 255, 150))
    
    else:
        # Fallback: simple circle
        draw.ellipse([cx - s//2, cy - s//2 - 5, cx + s//2, cy + s//2 - 5], fill=(*c, 200))


# ============================================================
# Main
# ============================================================
if __name__ == "__main__":
    random.seed(42)  # Global seed for reproducibility
    
    print("=" * 60)
    print("GEMSTORM Extra Art Generator")
    print("=" * 60)
    
    generate_transitions()
    generate_level_thumbnails()
    generate_showcase()
    generate_story()
    generate_achievements()
    
    print("\n" + "=" * 60)
    print("All art generation complete!")
    print("=" * 60)
