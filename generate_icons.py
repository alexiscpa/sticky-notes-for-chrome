#!/usr/bin/env python3
"""
Quick icon generator for Smart Sticky Notes extension
Creates simple gradient placeholder icons
"""

try:
    from PIL import Image, ImageDraw, ImageFont
    import os

    # Icon sizes needed
    sizes = [16, 48, 128]

    # Create icons directory if it doesn't exist
    icons_dir = "icons"
    if not os.path.exists(icons_dir):
        os.makedirs(icons_dir)

    for size in sizes:
        # Create a new image with gradient background
        img = Image.new('RGB', (size, size), color='#8b5cf6')
        draw = ImageDraw.Draw(img)

        # Create a simple gradient effect
        for y in range(size):
            # Gradient from purple to pink
            r = int(139 + (236 - 139) * (y / size))
            g = int(92 + (72 - 92) * (y / size))
            b = int(246 + (153 - 246) * (y / size))
            draw.line([(0, y), (size, y)], fill=(r, g, b))

        # Draw a simple sticky note shape
        # Calculate proportional sizes
        margin = max(2, size // 8)
        corner = max(1, size // 16)

        # Draw white rounded rectangle (sticky note)
        note_color = (255, 255, 255, 230)
        draw.rounded_rectangle(
            [margin, margin, size - margin, size - margin],
            radius=corner,
            fill=(255, 255, 255),
            outline=(200, 200, 200),
            width=max(1, size // 32)
        )

        # Draw lines on the note (if large enough)
        if size >= 48:
            line_color = (220, 220, 220)
            line_margin = margin + size // 8
            line_spacing = size // 8
            line_width = max(1, size // 64)

            for i in range(2):
                y_pos = margin + line_margin + (i * line_spacing)
                if y_pos < size - margin - line_margin:
                    draw.line(
                        [(margin + line_margin, y_pos),
                         (size - margin - line_margin, y_pos)],
                        fill=line_color,
                        width=line_width
                    )

        # Save the icon
        filename = f"{icons_dir}/icon{size}.png"
        img.save(filename, "PNG")
        print(f"✓ Created {filename}")

    print(f"\n✓ All icons created successfully!")
    print(f"You can now load the extension in Chrome.")

except ImportError:
    print("PIL (Pillow) is not installed.")
    print("Installing Pillow...")
    import subprocess
    import sys
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    print("\nPillow installed! Please run this script again:")
    print("python3 generate_icons.py")

except Exception as e:
    print(f"Error: {e}")
    print("\nAlternative: Download free icons from:")
    print("https://www.flaticon.com/free-icon/sticky-note_2541988")
