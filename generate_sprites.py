#!/usr/bin/env python3
"""
GEMSTORM Sprite Generator
Generates all gem sprite images, effect animations, and particles
for the GEMSTORM match-3 cyberpunk game.
"""

import os
import math
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# === Configuration ===
BASE_DIR = "/home/z/my-project"
IMAGES_GEMS = os.path.join(BASE_DIR, "public/images/gems")
SPRITES_GEMS = os.path.join(BASE_DIR, "public/sprites/gems")
IMAGES_EFFECTS = os.path.join(BASE_DIR, "public/images/effects")
SPRITES_PARTICLES = os.path.join(BASE_DIR, "public/sprites/particles")

# Ensure directories exist
for d in [IMAGES_GEMS, SPRITES_GEMS, IMAGES_EFFECTS, SPRITES_PARTICLES]:
    os.makedirs(d, exist_ok=True)

# === Gem Definitions ===
GEM_TYPES = {
    "ruby":     {"primary": (220, 30, 50),   "secondary": (180, 10, 30),  "highlight": (255, 120, 130), "glow": (255, 50, 70),    "name": "Ruby"},
    "sapphire": {"primary": (30, 100, 255),  "secondary": (10, 60, 200),  "highlight": (130, 180, 255), "glow": (50, 130, 255),   "name": "Sapphire"},
    "emerald":  {"primary": (30, 220, 80),   "secondary": (10, 160, 50),  "highlight": (130, 255, 160), "glow": (50, 255, 100),   "name": "Emerald"},
    "amethyst": {"primary": (140, 40, 200),  "secondary": (100, 20, 160), "highlight": (200, 130, 255), "glow": (160, 60, 255),   "name": "Amethyst"},
    "topaz":    {"primary": (255, 200, 40),  "secondary": (200, 150, 20), "highlight": (255, 235, 140), "glow": (255, 210, 60),   "name": "Topaz"},
    "diamond":  {"primary": (100, 220, 255), "secondary": (60, 180, 230), "highlight": (200, 240, 255), "glow": (120, 230, 255),  "name": "Diamond"},
    "bomb":     {"primary": (160, 30, 30),   "secondary": (120, 10, 10),  "highlight": (255, 100, 50),  "glow": (255, 80, 20),    "name": "Bomb"},
    "lightning":{"primary": (255, 230, 50),  "secondary": (200, 180, 20), "highlight": (255, 255, 180), "glow": (255, 240, 80),   "name": "Lightning"},
    "cross":    {"primary": (200, 200, 220), "secondary": (160, 160, 180),"highlight": (240, 240, 255), "glow": (220, 220, 255),  "name": "Cross"},
    "rainbow":  {"primary": (255, 50, 50),   "secondary": (50, 50, 255),  "highlight": (255, 255, 255), "glow": (200, 100, 255),  "name": "Rainbow"},
}

# === Utility Functions ===

def lerp_color(c1, c2, t):
    """Linearly interpolate between two RGB colors."""
    t = max(0.0, min(1.0, t))
    return (
        int(c1[0] + (c2[0] - c1[0]) * t),
        int(c1[1] + (c2[1] - c1[1]) * t),
        int(c1[2] + (c2[2] - c1[2]) * t),
    )

def radial_gradient(size, center_color, edge_color, center=None, radius=None):
    """Create a radial gradient image."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    pixels = img.load()
    cx, cy = center or (size // 2, size // 2)
    r = radius or (size // 2)
    for y in range(size):
        for x in range(size):
            dist = math.sqrt((x - cx) ** 2 + (y - cy) ** 2)
            t = min(dist / r, 1.0)
            color = lerp_color(center_color, edge_color, t)
            alpha = int(255 * (1.0 - t ** 2)) if t < 1.0 else 0
            pixels[x, y] = (*color, alpha)
    return img

def draw_rounded_rect(draw, bbox, radius, fill=None, outline=None, width=1):
    """Draw a rounded rectangle."""
    x1, y1, x2, y2 = bbox
    r = radius
    if fill:
        draw.rectangle([x1 + r, y1, x2 - r, y2], fill=fill)
        draw.rectangle([x1, y1 + r, x2, y2 - r], fill=fill)
        draw.pieslice([x1, y1, x1 + 2 * r, y1 + 2 * r], 180, 270, fill=fill)
        draw.pieslice([x2 - 2 * r, y1, x2, y1 + 2 * r], 270, 360, fill=fill)
        draw.pieslice([x1, y2 - 2 * r, x1 + 2 * r, y2], 90, 180, fill=fill)
        draw.pieslice([x2 - 2 * r, y2 - 2 * r, x2, y2], 0, 90, fill=fill)
    if outline:
        draw.arc([x1, y1, x1 + 2 * r, y1 + 2 * r], 180, 270, fill=outline, width=width)
        draw.arc([x2 - 2 * r, y1, x2, y1 + 2 * r], 270, 360, fill=outline, width=width)
        draw.arc([x1, y2 - 2 * r, x1 + 2 * r, y2], 90, 180, fill=outline, width=width)
        draw.arc([x2 - 2 * r, y2 - 2 * r, x2, y2], 0, 90, fill=outline, width=width)
        draw.line([x1 + r, y1, x2 - r, y1], fill=outline, width=width)
        draw.line([x1 + r, y2, x2 - r, y2], fill=outline, width=width)
        draw.line([x1, y1 + r, x1, y2 - r], fill=outline, width=width)
        draw.line([x2, y1 + r, x2, y2 - r], fill=outline, width=width)


def draw_gem_base(size, gem_key):
    """Draw a beautiful 3D faceted gemstone base shape."""
    colors = GEM_TYPES[gem_key]
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx, cy = size // 2, size // 2
    r = int(size * 0.38)  # gem radius

    # === Drop shadow ===
    shadow_offset = int(size * 0.04)
    shadow_r = r + int(size * 0.02)
    shadow_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow_img)
    shadow_draw.ellipse(
        [cx - shadow_r, cy - shadow_r + shadow_offset,
         cx + shadow_r, cy + shadow_r + shadow_offset],
        fill=(0, 0, 0, 80)
    )
    shadow_img = shadow_img.filter(ImageFilter.GaussianBlur(radius=size * 0.04))
    img = Image.alpha_composite(img, shadow_img)
    draw = ImageDraw.Draw(img)

    # === Outer glow / radiance ===
    glow_r = r + int(size * 0.10)
    glow_img = radial_gradient(size, (*colors["glow"], 100), (*colors["glow"], 0), radius=glow_r)
    img = Image.alpha_composite(img, glow_img)
    draw = ImageDraw.Draw(img)

    # === Main gem body (octagonal shape for faceted look) ===
    # Create octagonal gem shape
    points = []
    n_sides = 8
    for i in range(n_sides):
        angle = math.pi / 8 + (2 * math.pi * i / n_sides)
        px = cx + r * math.cos(angle)
        py = cy + r * math.sin(angle)
        points.append((px, py))

    # Draw main gem body with gradient simulation using multiple overlapping shapes
    # Dark base
    draw.polygon(points, fill=colors["secondary"])

    # Lighter inner facets - draw overlapping shapes for 3D effect
    inner_points = []
    for i in range(n_sides):
        angle = math.pi / 8 + (2 * math.pi * i / n_sides)
        px = cx + r * 0.85 * math.cos(angle)
        py = cy + r * 0.85 * math.sin(angle)
        inner_points.append((px, py))
    draw.polygon(inner_points, fill=colors["primary"])

    # Upper facets (lighter - catching light from top-left)
    upper_facet_points = []
    for i in range(n_sides):
        angle = math.pi / 8 + (2 * math.pi * i / n_sides)
        factor = 0.65 if i < n_sides // 2 else 0.5
        px = cx + r * factor * math.cos(angle)
        py = cy - int(size * 0.02) + r * factor * math.sin(angle)
        upper_facet_points.append((px, py))
    # Top-left highlight facet
    draw.polygon([
        (cx - r * 0.15, cy - r * 0.35),
        (cx - r * 0.55, cy - r * 0.15),
        (cx - r * 0.3, cy + r * 0.1),
        (cx + r * 0.05, cy - r * 0.1),
    ], fill=lerp_color(colors["primary"], colors["highlight"], 0.4))

    # Bottom-right darker facet
    draw.polygon([
        (cx + r * 0.1, cy + r * 0.1),
        (cx + r * 0.5, cy + r * 0.3),
        (cx + r * 0.3, cy + r * 0.6),
        (cx - r * 0.05, cy + r * 0.4),
    ], fill=lerp_color(colors["primary"], colors["secondary"], 0.3))

    # Center bright facet
    draw.polygon([
        (cx, cy - r * 0.3),
        (cx - r * 0.2, cy),
        (cx, cy + r * 0.3),
        (cx + r * 0.2, cy),
    ], fill=lerp_color(colors["primary"], colors["highlight"], 0.25))

    # Edge highlight (subtle rim light on top-left)
    for i in range(n_sides // 2 + 1):
        angle = math.pi / 8 + (2 * math.pi * i / n_sides)
        x1 = cx + r * math.cos(angle)
        y1 = cy + r * math.sin(angle)
        x2 = cx + (r - 2) * math.cos(angle)
        y2 = cy + (r - 2) * math.sin(angle)
        draw.line([(x1, y1), (x2, y2)], fill=(*colors["highlight"], 120), width=max(1, size // 64))

    # === Specular highlight (white spot) ===
    spec_x = cx - int(r * 0.25)
    spec_y = cy - int(r * 0.25)
    spec_r = int(r * 0.22)
    spec_img = radial_gradient(size, (255, 255, 255, 220), (255, 255, 255, 0),
                                center=(spec_x, spec_y), radius=spec_r)
    img = Image.alpha_composite(img, spec_img)

    # === Inner radiance ===
    inner_glow = radial_gradient(size, (*colors["highlight"], 60), (*colors["primary"], 0),
                                  center=(cx, cy), radius=r * 0.6)
    img = Image.alpha_composite(img, inner_glow)

    # === Outline ===
    draw = ImageDraw.Draw(img)
    draw.polygon(points, outline=(*colors["secondary"], 200), width=max(1, size // 80))

    return img


def draw_special_gem_features(img, gem_key, size):
    """Add distinctive features for special gem types."""
    colors = GEM_TYPES[gem_key]
    cx, cy = size // 2, size // 2
    r = int(size * 0.38)
    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    if gem_key == "bomb":
        # Bomb: dark sphere with fuse on top and orange glow
        # Fuse
        fuse_width = max(2, size // 32)
        draw.line([(cx, cy - r), (cx + r * 0.2, cy - r - r * 0.3), (cx + r * 0.1, cy - r - r * 0.5)],
                  fill=(139, 90, 43), width=fuse_width)
        # Spark at fuse tip
        spark_r = max(3, size // 25)
        spark_cx = int(cx + r * 0.1)
        spark_cy = int(cy - r - r * 0.5)
        for angle in range(0, 360, 30):
            ex = spark_cx + int(spark_r * 1.5 * math.cos(math.radians(angle)))
            ey = spark_cy + int(spark_r * 1.5 * math.sin(math.radians(angle)))
            draw.line([(spark_cx, spark_cy), (ex, ey)], fill=(255, 200, 50, 200), width=max(1, size // 64))
        draw.ellipse([spark_cx - spark_r, spark_cy - spark_r, spark_cx + spark_r, spark_cy + spark_r],
                     fill=(255, 200, 50, 220))
        # Inner orange glow
        glow_overlay = radial_gradient(size, (255, 120, 30, 80), (255, 80, 20, 0),
                                        center=(cx, cy), radius=r * 0.7)
        overlay = Image.alpha_composite(overlay, glow_overlay)
        # Skull-like marking (simple X pattern)
        mark_r = int(r * 0.25)
        draw = ImageDraw.Draw(overlay)
        draw.line([(cx - mark_r, cy - mark_r), (cx + mark_r, cy + mark_r)],
                  fill=(255, 200, 50, 150), width=max(2, size // 32))
        draw.line([(cx + mark_r, cy - mark_r), (cx - mark_r, cy + mark_r)],
                  fill=(255, 200, 50, 150), width=max(2, size // 32))

    elif gem_key == "lightning":
        # Lightning bolt symbol
        bolt_width = max(2, size // 20)
        bolt_points = [
            (cx + r * 0.1, cy - r * 0.7),
            (cx - r * 0.2, cy - r * 0.05),
            (cx + r * 0.1, cy - r * 0.05),
            (cx - r * 0.15, cy + r * 0.7),
            (cx + r * 0.15, cy + r * 0.15),
            (cx - r * 0.1, cy + r * 0.15),
        ]
        draw.polygon(bolt_points, fill=(255, 255, 200, 230))
        # Electric sparks around the gem
        for i in range(8):
            angle = random.uniform(0, 2 * math.pi)
            sx = cx + int(r * 0.85 * math.cos(angle))
            sy = cy + int(r * 0.85 * math.sin(angle))
            for j in range(3):
                ex = sx + int(r * 0.2 * math.cos(angle + random.uniform(-0.5, 0.5)))
                ey = sy + int(r * 0.2 * math.sin(angle + random.uniform(-0.5, 0.5)))
                draw.line([(sx, sy), (ex, ey)], fill=(255, 255, 100, 180), width=max(1, size // 64))

    elif gem_key == "cross":
        # White/silver cross shape overlay
        arm_w = int(r * 0.3)
        arm_l = int(r * 0.75)
        draw.rectangle([cx - arm_w, cy - arm_l, cx + arm_w, cy + arm_l], fill=(240, 240, 255, 200))
        draw.rectangle([cx - arm_l, cy - arm_w, cx + arm_l, cy + arm_w], fill=(240, 240, 255, 200))
        # Inner cross highlight
        arm_w2 = int(arm_w * 0.5)
        arm_l2 = int(arm_l * 0.8)
        draw.rectangle([cx - arm_w2, cy - arm_l2, cx + arm_w2, cy + arm_l2], fill=(255, 255, 255, 150))
        draw.rectangle([cx - arm_l2, cy - arm_w2, cx + arm_l2, cy + arm_w2], fill=(255, 255, 255, 150))
        # Silver edge glow
        edge_glow = radial_gradient(size, (220, 220, 255, 40), (180, 180, 220, 0),
                                     center=(cx, cy), radius=r * 0.9)
        overlay = Image.alpha_composite(overlay, edge_glow)

    elif gem_key == "rainbow":
        # Rainbow gradient overlay
        rainbow_colors = [
            (255, 50, 50),    # red
            (255, 150, 50),   # orange
            (255, 255, 50),   # yellow
            (50, 255, 50),    # green
            (50, 150, 255),   # blue
            (150, 50, 255),   # indigo
            (255, 50, 255),   # violet
        ]
        # Create rainbow arc segments
        n_arcs = len(rainbow_colors)
        arc_r_outer = r * 0.85
        arc_r_inner = r * 0.25
        for i, color in enumerate(rainbow_colors):
            start_angle = -90 + (i * 360 / n_arcs)
            end_angle = -90 + ((i + 1) * 360 / n_arcs)
            # Draw pie slice
            draw.pieslice(
                [cx - arc_r_outer, cy - arc_r_outer, cx + arc_r_outer, cy + arc_r_outer],
                start_angle, end_angle,
                fill=(*color, 160)
            )
        # Cut out center
        draw.ellipse(
            [cx - arc_r_inner, cy - arc_r_inner, cx + arc_r_inner, cy + arc_r_inner],
            fill=(0, 0, 0, 0)
        )
        # White sparkle in center
        center_glow = radial_gradient(size, (255, 255, 255, 120), (255, 255, 255, 0),
                                       center=(cx, cy), radius=r * 0.3)
        overlay = Image.alpha_composite(overlay, center_glow)

    img = Image.alpha_composite(img, overlay)
    return img


def create_gem_image(size, gem_key):
    """Create a complete gem image at the given size."""
    img = draw_gem_base(size, gem_key)
    img = draw_special_gem_features(img, gem_key, size)
    return img


def create_selected_gem(size, gem_key):
    """Create a gem with a selection glow ring."""
    img = create_gem_image(size, gem_key)
    colors = GEM_TYPES[gem_key]

    # Add pulsing glow ring
    ring_overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(ring_overlay)
    cx, cy = size // 2, size // 2
    r = int(size * 0.44)
    ring_w = max(3, size // 16)

    # Multiple rings for glow effect
    for i in range(5):
        alpha = 200 - i * 35
        rr = r + i * 2
        draw.ellipse([cx - rr, cy - rr, cx + rr, cy + rr],
                     outline=(*colors["glow"], max(0, alpha)), width=ring_w)

    ring_overlay = ring_overlay.filter(ImageFilter.GaussianBlur(radius=size * 0.02))
    img = Image.alpha_composite(img, ring_overlay)
    return img


def create_hint_gem(size, gem_key):
    """Create a gem with a pulsing hint glow."""
    img = create_gem_image(size, gem_key)
    colors = GEM_TYPES[gem_key]

    # Add broader, softer glow for hint
    hint_overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    cx, cy = size // 2, size // 2
    r = int(size * 0.42)

    # Large soft glow
    glow = radial_gradient(size, (*colors["highlight"], 100), (*colors["glow"], 0),
                            center=(cx, cy), radius=r + int(size * 0.12))
    hint_overlay = Image.alpha_composite(hint_overlay, glow)

    # Pulsing ring
    draw = ImageDraw.Draw(hint_overlay)
    ring_w = max(2, size // 24)
    for i in range(3):
        rr = r + i * 4
        alpha = 180 - i * 50
        draw.ellipse([cx - rr, cy - rr, cx + rr, cy + rr],
                     outline=(*colors["highlight"], max(0, alpha)), width=ring_w)

    hint_overlay = hint_overlay.filter(ImageFilter.GaussianBlur(radius=size * 0.015))
    img = Image.alpha_composite(img, hint_overlay)
    return img


def create_destroy_frame(size, gem_key, frame_idx, total_frames=8):
    """Create a frame of the destroy animation."""
    t = frame_idx / (total_frames - 1)  # 0.0 to 1.0

    colors = GEM_TYPES[gem_key]
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    cx, cy = size // 2, size // 2

    # Phase 1 (0-0.4): Gem glows and starts to crack
    # Phase 2 (0.4-0.7): Gem fragments outward
    # Phase 3 (0.7-1.0): Particles fade out

    if t < 0.4:
        # Glow intensifies
        glow_intensity = t / 0.4
        # Draw gem with increasing glow
        gem = create_gem_image(size, gem_key)
        # Add intense glow overlay
        glow_r = int(size * 0.45 * (1 + glow_intensity * 0.3))
        glow = radial_gradient(size, (*colors["glow"], int(180 * glow_intensity)),
                                (*colors["glow"], 0), center=(cx, cy), radius=glow_r)
        gem = Image.alpha_composite(gem, glow)
        # White flash
        flash = radial_gradient(size, (255, 255, 255, int(120 * glow_intensity)),
                                 (255, 255, 255, 0), center=(cx, cy), radius=int(size * 0.3))
        gem = Image.alpha_composite(gem, flash)
        img = gem

    elif t < 0.7:
        # Fragment phase
        frag_t = (t - 0.4) / 0.3
        # Draw fragments moving outward
        n_frags = 8
        for i in range(n_frags):
            angle = (2 * math.pi * i / n_frags) + random.uniform(-0.3, 0.3)
            dist = size * 0.15 * frag_t
            fx = cx + int(dist * math.cos(angle))
            fy = cy + int(dist * math.sin(angle))
            frag_size = int(size * 0.12 * (1 - frag_t * 0.5))
            alpha = int(255 * (1 - frag_t * 0.3))

            # Each fragment is a small colored triangle
            frag_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
            frag_draw = ImageDraw.Draw(frag_img)
            pts = []
            for j in range(3):
                a = angle + (2 * math.pi * j / 3)
                px = fx + int(frag_size * math.cos(a))
                py = fy + int(frag_size * math.sin(a))
                pts.append((px, py))
            frag_draw.polygon(pts, fill=(*colors["primary"], alpha))
            img = Image.alpha_composite(img, frag_img)

        # Central flash
        flash_alpha = int(200 * (1 - frag_t))
        flash_r = int(size * 0.25 * (1 + frag_t * 0.5))
        flash = radial_gradient(size, (*colors["highlight"], flash_alpha),
                                 (255, 255, 255, 0), center=(cx, cy), radius=flash_r)
        img = Image.alpha_composite(img, flash)

    else:
        # Fade out phase
        fade_t = (t - 0.7) / 0.3
        n_particles = 6
        for i in range(n_particles):
            angle = (2 * math.pi * i / n_particles) + random.uniform(-0.5, 0.5)
            dist = size * (0.15 + 0.35 * fade_t)
            px = cx + int(dist * math.cos(angle))
            py = cy + int(dist * math.sin(angle))
            p_size = max(1, int(size * 0.04 * (1 - fade_t)))
            alpha = int(200 * (1 - fade_t))

            p_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
            p_draw = ImageDraw.Draw(p_img)
            p_draw.ellipse([px - p_size, py - p_size, px + p_size, py + p_size],
                           fill=(*colors["highlight"], alpha))
            img = Image.alpha_composite(img, p_img)

    return img


def create_spawn_frame(size, gem_key, frame_idx, total_frames=6):
    """Create a frame of the spawn animation."""
    t = frame_idx / (total_frames - 1)  # 0.0 to 1.0
    colors = GEM_TYPES[gem_key]
    cx, cy = size // 2, size // 2

    # Spawn: gem appears from nothing with a flash
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))

    if t < 0.3:
        # Initial flash/gathering energy
        flash_t = t / 0.3
        glow = radial_gradient(size, (*colors["glow"], int(150 * flash_t)),
                                (*colors["glow"], 0), center=(cx, cy), radius=int(size * 0.3 * flash_t))
        # Bright center
        center_flash = radial_gradient(size, (255, 255, 255, int(200 * flash_t)),
                                         (255, 255, 255, 0), center=(cx, cy), radius=int(size * 0.1 * flash_t))
        img = Image.alpha_composite(glow, center_flash)

    elif t < 0.7:
        # Gem materializes with scale-up
        mat_t = (t - 0.3) / 0.4
        # Draw gem at scaled size
        scale = 0.3 + 0.7 * mat_t
        gem = create_gem_image(size, gem_key)
        # Scale the gem
        new_size = int(size * scale)
        if new_size < 2:
            new_size = 2
        gem_small = gem.resize((new_size, new_size), Image.LANCZOS)
        # Paste centered
        offset = (cx - new_size // 2, cy - new_size // 2)
        img.paste(gem_small, offset, gem_small)
        # Add glow
        glow_alpha = int(120 * (1 - mat_t * 0.5))
        glow = radial_gradient(size, (*colors["glow"], glow_alpha),
                                (*colors["glow"], 0), center=(cx, cy), radius=int(size * 0.4))
        img = Image.alpha_composite(img, glow)

    else:
        # Settle with slight bounce
        settle_t = (t - 0.7) / 0.3
        bounce = 1.0 + 0.05 * math.sin(settle_t * math.pi)
        gem = create_gem_image(size, gem_key)
        new_size = int(size * bounce)
        gem_scaled = gem.resize((new_size, new_size), Image.LANCZOS)
        offset = (cx - new_size // 2, cy - new_size // 2)
        img.paste(gem_scaled, offset, gem_scaled)
        # Residual glow fading
        glow_alpha = int(60 * (1 - settle_t))
        glow = radial_gradient(size, (*colors["glow"], glow_alpha),
                                (*colors["glow"], 0), center=(cx, cy), radius=int(size * 0.35))
        img = Image.alpha_composite(img, glow)

    return img


def create_idle_frame(size, gem_key, frame_idx, total_frames=4):
    """Create a frame of the idle bounce animation."""
    t = frame_idx / total_frames  # 0.0 to ~0.75 (cycles)
    colors = GEM_TYPES[gem_key]
    cx, cy = size // 2, size // 2

    # Gentle bounce + subtle glow pulse
    bounce_y = int(math.sin(t * 2 * math.pi) * size * 0.02)
    glow_pulse = 0.5 + 0.5 * math.sin(t * 2 * math.pi)

    gem = create_gem_image(size, gem_key)

    # Apply vertical offset
    shifted = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    shifted.paste(gem, (0, -bounce_y), gem)

    # Glow pulse
    glow_alpha = int(30 + 40 * glow_pulse)
    glow = radial_gradient(size, (*colors["glow"], glow_alpha),
                            (*colors["glow"], 0), center=(cx, cy), radius=int(size * 0.42))
    shifted = Image.alpha_composite(shifted, glow)

    return shifted


def create_explosion_frame(size, frame_idx, total_frames=12):
    """Create a frame of the explosion effect."""
    t = frame_idx / (total_frames - 1)
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    cx, cy = size // 2, size // 2

    if t < 0.15:
        # Initial flash
        flash_t = t / 0.15
        flash_r = int(size * 0.2 * flash_t)
        flash = radial_gradient(size, (255, 255, 200, int(255 * flash_t)),
                                 (255, 200, 50, 0), center=(cx, cy), radius=max(1, flash_r))
        img = Image.alpha_composite(img, flash)

    elif t < 0.4:
        # Expanding fireball
        fire_t = (t - 0.15) / 0.25
        fire_r = int(size * 0.15 + size * 0.35 * fire_t)
        fire_alpha = int(220 * (1 - fire_t * 0.5))
        fire = radial_gradient(size, (255, 200, 50, fire_alpha),
                                (255, 80, 20, 0), center=(cx, cy), radius=fire_r)
        img = Image.alpha_composite(img, fire)

        # Particles flying out
        random.seed(frame_idx * 42)
        for i in range(12):
            angle = random.uniform(0, 2 * math.pi)
            dist = size * 0.1 + size * 0.35 * fire_t
            px = cx + int(dist * math.cos(angle))
            py = cy + int(dist * math.sin(angle))
            p_r = max(1, int(size * 0.04 * (1 - fire_t * 0.3)))
            p_color = random.choice([(255, 200, 50), (255, 150, 30), (255, 100, 20), (255, 255, 100)])
            p_draw_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
            p_draw = ImageDraw.Draw(p_draw_img)
            p_draw.ellipse([px - p_r, py - p_r, px + p_r, py + p_r], fill=(*p_color, int(200 * (1 - fire_t))))
            img = Image.alpha_composite(img, p_draw_img)

    else:
        # Smoke and fading particles
        fade_t = (t - 0.4) / 0.6
        random.seed(frame_idx * 42 + 100)
        for i in range(16):
            angle = random.uniform(0, 2 * math.pi)
            dist = size * (0.2 + 0.4 * fade_t) + random.uniform(-size * 0.05, size * 0.05)
            px = cx + int(dist * math.cos(angle))
            py = cy + int(dist * math.sin(angle))
            p_r = max(1, int(size * 0.03 * (1 - fade_t)))
            p_color = random.choice([(255, 200, 50), (200, 100, 30), (150, 150, 150), (100, 100, 100)])
            alpha = int(180 * (1 - fade_t))
            p_draw_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
            p_draw = ImageDraw.Draw(p_draw_img)
            p_draw.ellipse([px - p_r, py - p_r, px + p_r, py + p_r], fill=(*p_color, alpha))
            img = Image.alpha_composite(img, p_draw_img)

        # Smoke ring
        if fade_t < 0.7:
            ring_r = int(size * (0.15 + 0.3 * fade_t))
            ring_draw = ImageDraw.Draw(img)
            ring_alpha = int(60 * (1 - fade_t / 0.7))
            ring_w = max(2, int(size * 0.04))
            ring_draw.ellipse([cx - ring_r, cy - ring_r, cx + ring_r, cy + ring_r],
                              outline=(200, 200, 200, ring_alpha), width=ring_w)

    return img


def create_lightning_frame(size, frame_idx, total_frames=8):
    """Create a frame of the lightning effect."""
    t = frame_idx / (total_frames - 1)
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    cx, cy = size // 2, size // 2

    random.seed(frame_idx * 777)

    # Draw lightning bolts from center outward
    n_bolts = 3 + (frame_idx % 3)
    for b in range(n_bolts):
        angle = random.uniform(0, 2 * math.pi)
        bolt_length = size * 0.3 + size * 0.2 * t

        # Generate jagged bolt path
        points = [(cx, cy)]
        x, y = cx, cy
        segments = 6
        for s in range(segments):
            seg_len = bolt_length / segments
            jitter = size * 0.06
            x += int(seg_len * math.cos(angle) + random.uniform(-jitter, jitter))
            y += int(seg_len * math.sin(angle) + random.uniform(-jitter, jitter))
            points.append((x, y))

        # Draw bolt with glow
        bolt_alpha = int(255 * (1 - t * 0.5))
        for width_mult in [3, 2, 1]:
            w = max(1, int(size * 0.02 * width_mult))
            alpha = int(bolt_alpha / width_mult)
            color = (200, 200, 255, alpha) if width_mult > 1 else (255, 255, 255, alpha)
            for i in range(len(points) - 1):
                draw = ImageDraw.Draw(img)
                draw.line([points[i], points[i + 1]], fill=color, width=w)

    # Central flash
    if t < 0.3:
        flash_alpha = int(200 * (1 - t / 0.3))
        flash = radial_gradient(size, (200, 200, 255, flash_alpha),
                                 (100, 100, 255, 0), center=(cx, cy), radius=int(size * 0.2))
        img = Image.alpha_composite(img, flash)

    return img


def create_star_burst(size):
    """Create a star burst effect."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    cx, cy = size // 2, size // 2

    # Multiple star rays
    n_rays = 16
    for i in range(n_rays):
        angle = (2 * math.pi * i / n_rays)
        ray_length = size * 0.4 + (size * 0.05 if i % 2 == 0 else 0)
        ray_width = max(1, size // 40)

        # Draw ray as thin triangle
        draw = ImageDraw.Draw(img)
        inner_r = size * 0.05
        x1 = cx + int(inner_r * math.cos(angle - 0.05))
        y1 = cy + int(inner_r * math.sin(angle - 0.05))
        x2 = cx + int(inner_r * math.cos(angle + 0.05))
        y2 = cy + int(inner_r * math.sin(angle + 0.05))
        x3 = cx + int(ray_length * math.cos(angle))
        y3 = cy + int(ray_length * math.sin(angle))

        # Alternate colors
        if i % 3 == 0:
            color = (255, 255, 200, 200)
        elif i % 3 == 1:
            color = (200, 200, 255, 180)
        else:
            color = (255, 200, 255, 160)

        draw.polygon([(x1, y1), (x2, y2), (x3, y3)], fill=color)

    # Central bright glow
    center_glow = radial_gradient(size, (255, 255, 255, 230), (255, 255, 200, 0),
                                   center=(cx, cy), radius=int(size * 0.15))
    img = Image.alpha_composite(img, center_glow)

    # Outer glow
    outer_glow = radial_gradient(size, (255, 255, 200, 80), (255, 200, 100, 0),
                                  center=(cx, cy), radius=int(size * 0.35))
    img = Image.alpha_composite(img, outer_glow)

    return img


def create_combo_text(text, size_w, size_h, color):
    """Create combo text image."""
    img = Image.new("RGBA", (size_w, size_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Try to use a bold font, fall back to default
    try:
        font_size = int(size_h * 0.7)
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
    except (OSError, IOError):
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", font_size)
        except (OSError, IOError):
            font = ImageFont.load_default()

    # Get text bounding box
    bbox = draw.textbbox((0, 0), text, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    tx = (size_w - text_w) // 2
    ty = (size_h - text_h) // 2

    # Draw text with glow
    # Outer glow
    for offset in range(3, 0, -1):
        glow_alpha = 60 // offset
        draw.text((tx - offset, ty), text, fill=(*color, glow_alpha), font=font)
        draw.text((tx + offset, ty), text, fill=(*color, glow_alpha), font=font)
        draw.text((tx, ty - offset), text, fill=(*color, glow_alpha), font=font)
        draw.text((tx, ty + offset), text, fill=(*color, glow_alpha), font=font)

    # Main text
    draw.text((tx, ty), text, fill=(*color, 255), font=font)

    # White outline/highlight
    draw.text((tx, ty), text, fill=(255, 255, 255, 180), font=font, stroke_width=1, stroke_fill=(*color, 255))

    return img


def create_sparkle_frame(size, frame_idx, total_frames=6):
    """Create a sparkle animation frame."""
    t = frame_idx / total_frames
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    cx, cy = size // 2, size // 2
    draw = ImageDraw.Draw(img)

    # 4-pointed star that rotates and pulses
    rotation = t * math.pi / 2
    pulse = 0.5 + 0.5 * math.sin(t * math.pi * 2)
    star_r = int(size * 0.35 * (0.6 + 0.4 * pulse))
    inner_r = int(star_r * 0.15)

    # Draw 4-pointed star
    points = []
    n_points = 8
    for i in range(n_points):
        angle = rotation + (2 * math.pi * i / n_points)
        r = star_r if i % 2 == 0 else inner_r
        px = cx + int(r * math.cos(angle))
        py = cy + int(r * math.sin(angle))
        points.append((px, py))

    draw.polygon(points, fill=(255, 255, 255, int(200 * pulse)))

    # Central glow
    glow = radial_gradient(size, (255, 255, 200, int(150 * pulse)),
                            (255, 255, 200, 0), center=(cx, cy), radius=int(size * 0.2))
    img = Image.alpha_composite(img, glow)

    return img


def create_score_popup_frame(size_w, size_h, frame_idx, total_frames=5):
    """Create a score popup animation frame."""
    t = frame_idx / (total_frames - 1)
    img = Image.new("RGBA", (size_w, size_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Score text that scales up and fades
    scale = 0.8 + 0.2 * math.sin(t * math.pi)
    alpha = int(255 * (1 - t * 0.3))

    try:
        font_size = int(size_h * 0.65 * scale)
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
    except (OSError, IOError):
        font = ImageFont.load_default()

    text = "+100"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_w = bbox[2] - bbox[0]
    tx = (size_w - text_w) // 2
    ty = (size_h - font_size) // 2 - int(t * size_h * 0.15)

    # Glow
    draw.text((tx, ty), text, fill=(255, 255, 100, alpha // 2), font=font)
    # Main text
    draw.text((tx, ty), text, fill=(255, 255, 255, alpha), font=font)

    return img


def create_particle(size, color, shape="circle"):
    """Create a single particle image."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = size // 2, size // 2
    r = size // 3

    if shape == "circle":
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(*color, 220))
        # Small highlight
        hr = r // 3
        draw.ellipse([cx - hr - r // 4, cy - hr - r // 4, cx + hr - r // 4, cy + hr - r // 4],
                     fill=(255, 255, 255, 100))
    elif shape == "diamond":
        points = [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]
        draw.polygon(points, fill=(*color, 220))
    elif shape == "triangle":
        points = [(cx, cy - r), (cx + r, cy + r), (cx - r, cy + r)]
        draw.polygon(points, fill=(*color, 220))
    elif shape == "star":
        points = []
        for i in range(10):
            angle = -math.pi / 2 + (2 * math.pi * i / 10)
            rr = r if i % 2 == 0 else r // 2
            px = cx + int(rr * math.cos(angle))
            py = cy + int(rr * math.sin(angle))
            points.append((px, py))
        draw.polygon(points, fill=(*color, 220))
    elif shape == "square":
        draw.rectangle([cx - r, cy - r, cx + r, cy + r], fill=(*color, 220))
    elif shape == "hex":
        points = []
        for i in range(6):
            angle = 2 * math.pi * i / 6
            px = cx + int(r * math.cos(angle))
            py = cy + int(r * math.sin(angle))
            points.append((px, py))
        draw.polygon(points, fill=(*color, 220))

    # Add glow
    glow = radial_gradient(size, (*color, 60), (*color, 0), center=(cx, cy), radius=r + 4)
    img = Image.alpha_composite(img, glow)

    return img


# === Main Generation ===

def generate_all():
    """Generate all sprite images."""
    total_files = 0
    total_size = 0

    print("=" * 60)
    print("GEMSTORM Sprite Generator")
    print("=" * 60)

    # --- Generate Gem Sprites ---
    for gem_key in GEM_TYPES:
        print(f"\nGenerating sprites for {GEM_TYPES[gem_key]['name']} ({gem_key})...")

        # A) High-res static gem (256x256)
        img = create_gem_image(256, gem_key)
        path = os.path.join(IMAGES_GEMS, f"{gem_key}_256.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
        print(f"  ✓ {gem_key}_256.png")

        # B) Medium gem (128x128)
        img = create_gem_image(128, gem_key)
        path = os.path.join(IMAGES_GEMS, f"{gem_key}_128.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
        # Also save to sprites dir
        path2 = os.path.join(SPRITES_GEMS, f"{gem_key}_128.png")
        img.save(path2, "PNG")
        total_files += 1
        total_size += os.path.getsize(path2)
        print(f"  ✓ {gem_key}_128.png")

        # C) Small gem (64x64)
        img = create_gem_image(64, gem_key)
        path = os.path.join(IMAGES_GEMS, f"{gem_key}_64.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
        print(f"  ✓ {gem_key}_64.png")

        # D) Tiny gem (32x32)
        img = create_gem_image(32, gem_key)
        path = os.path.join(IMAGES_GEMS, f"{gem_key}_32.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
        print(f"  ✓ {gem_key}_32.png")

        # E) Selected state (128x128 with glow ring)
        img = create_selected_gem(128, gem_key)
        path = os.path.join(IMAGES_GEMS, f"{gem_key}_selected.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
        # Also to sprites
        path2 = os.path.join(SPRITES_GEMS, f"{gem_key}_selected.png")
        img.save(path2, "PNG")
        total_files += 1
        total_size += os.path.getsize(path2)
        print(f"  ✓ {gem_key}_selected.png")

        # F) Hint state (128x128 with pulsing glow)
        img = create_hint_gem(128, gem_key)
        path = os.path.join(IMAGES_GEMS, f"{gem_key}_hint.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
        path2 = os.path.join(SPRITES_GEMS, f"{gem_key}_hint.png")
        img.save(path2, "PNG")
        total_files += 1
        total_size += os.path.getsize(path2)
        print(f"  ✓ {gem_key}_hint.png")

        # G) Destroy animation frames (8 frames at 128x128)
        for frame in range(8):
            img = create_destroy_frame(128, gem_key, frame, 8)
            path = os.path.join(IMAGES_GEMS, f"{gem_key}_destroy_{frame}.png")
            img.save(path, "PNG")
            total_files += 1
            total_size += os.path.getsize(path)
            path2 = os.path.join(SPRITES_GEMS, f"{gem_key}_destroy_{frame}.png")
            img.save(path2, "PNG")
            total_files += 1
            total_size += os.path.getsize(path2)
        print(f"  ✓ {gem_key}_destroy_0-7.png (8 frames)")

        # H) Spawn animation frames (6 frames at 128x128)
        for frame in range(6):
            img = create_spawn_frame(128, gem_key, frame, 6)
            path = os.path.join(IMAGES_GEMS, f"{gem_key}_spawn_{frame}.png")
            img.save(path, "PNG")
            total_files += 1
            total_size += os.path.getsize(path)
            path2 = os.path.join(SPRITES_GEMS, f"{gem_key}_spawn_{frame}.png")
            img.save(path2, "PNG")
            total_files += 1
            total_size += os.path.getsize(path2)
        print(f"  ✓ {gem_key}_spawn_0-5.png (6 frames)")

        # I) Idle bounce frames (4 frames at 128x128)
        for frame in range(4):
            img = create_idle_frame(128, gem_key, frame, 4)
            path = os.path.join(IMAGES_GEMS, f"{gem_key}_idle_{frame}.png")
            img.save(path, "PNG")
            total_files += 1
            total_size += os.path.getsize(path)
            path2 = os.path.join(SPRITES_GEMS, f"{gem_key}_idle_{frame}.png")
            img.save(path2, "PNG")
            total_files += 1
            total_size += os.path.getsize(path2)
        print(f"  ✓ {gem_key}_idle_0-3.png (4 frames)")

    # --- Generate Effects ---
    print("\n\nGenerating effect sprites...")

    # Explosion frames (12 frames at 128x128)
    for frame in range(12):
        img = create_explosion_frame(128, frame, 12)
        path = os.path.join(IMAGES_EFFECTS, f"explosion_frames_{frame}.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
    print("  ✓ explosion_frames_0-11.png (12 frames)")

    # Lightning frames (8 frames at 128x128)
    for frame in range(8):
        img = create_lightning_frame(128, frame, 8)
        path = os.path.join(IMAGES_EFFECTS, f"lightning_frames_{frame}.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
    print("  ✓ lightning_frames_0-7.png (8 frames)")

    # Star burst (256x256)
    img = create_star_burst(256)
    path = os.path.join(IMAGES_EFFECTS, "star_burst.png")
    img.save(path, "PNG")
    total_files += 1
    total_size += os.path.getsize(path)
    print("  ✓ star_burst.png")

    # Combo text images (256x64 each)
    combo_texts = [
        ("sweet", (255, 150, 50)),
        ("great", (50, 200, 255)),
        ("amazing", (50, 255, 100)),
        ("fantastic", (200, 100, 255)),
        ("incredible", (255, 50, 200)),
        ("legendary", (255, 215, 0)),
    ]
    for text, color in combo_texts:
        img = create_combo_text(text.upper(), 256, 64, color)
        path = os.path.join(IMAGES_EFFECTS, f"combo_text_{text}.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
    print("  ✓ combo_text_*.png (6 combos)")

    # Sparkle frames (6 frames at 64x64)
    for frame in range(6):
        img = create_sparkle_frame(64, frame, 6)
        path = os.path.join(IMAGES_EFFECTS, f"sparkle_frames_{frame}.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
    print("  ✓ sparkle_frames_0-5.png (6 frames)")

    # Score popup frames (5 frames at 128x48)
    for frame in range(5):
        img = create_score_popup_frame(128, 48, frame, 5)
        path = os.path.join(IMAGES_EFFECTS, f"score_popup_frames_{frame}.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
    print("  ✓ score_popup_frames_0-4.png (5 frames)")

    # --- Generate Particles ---
    print("\n\nGenerating particle sprites...")

    particle_colors = [
        (255, 50, 50),    # red
        (255, 100, 50),   # orange-red
        (255, 150, 50),   # orange
        (255, 200, 50),   # gold
        (255, 255, 50),   # yellow
        (200, 255, 50),   # lime
        (50, 255, 50),    # green
        (50, 255, 150),   # mint
        (50, 255, 255),   # cyan
        (50, 150, 255),   # sky blue
        (50, 50, 255),    # blue
        (100, 50, 255),   # indigo
        (150, 50, 255),   # violet
        (200, 50, 255),   # purple
        (255, 50, 255),   # magenta
        (255, 50, 200),   # pink
        (255, 100, 150),  # rose
        (255, 200, 200),  # light pink
        (200, 255, 255),  # light cyan
        (255, 255, 200),  # light yellow
    ]

    particle_shapes = ["circle", "diamond", "triangle", "star", "square", "hex"]

    for i in range(20):
        color = particle_colors[i]
        shape = particle_shapes[i % len(particle_shapes)]
        img = create_particle(32, color, shape)
        path = os.path.join(SPRITES_PARTICLES, f"particle_{i}.png")
        img.save(path, "PNG")
        total_files += 1
        total_size += os.path.getsize(path)
    print("  ✓ particle_0-19.png (20 particles)")

    # --- Summary ---
    print("\n" + "=" * 60)
    print("GENERATION COMPLETE!")
    print("=" * 60)
    print(f"Total files generated: {total_files}")
    print(f"Total size: {total_size / 1024 / 1024:.2f} MB")
    print(f"\nDirectories:")
    print(f"  {IMAGES_GEMS}")
    print(f"  {SPRITES_GEMS}")
    print(f"  {IMAGES_EFFECTS}")
    print(f"  {SPRITES_PARTICLES}")

    return total_files, total_size


if __name__ == "__main__":
    random.seed(42)  # Reproducible results
    total_files, total_size = generate_all()
