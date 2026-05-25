#!/usr/bin/env python3
"""Trace the alpha outline of the crane PNG and output a CSS polygon()."""

import sys
import numpy as np
from PIL import Image
from scipy import ndimage

sys.setrecursionlimit(200000)


def marching_squares_contour(mask):
    """Simple marching squares to find the outer contour of a binary mask."""
    h, w = mask.shape
    padded = np.pad(mask.astype(np.uint8), 1, constant_values=0)

    # Find boundary pixels: opaque pixels adjacent to at least one transparent pixel
    eroded = ndimage.binary_erosion(padded)
    boundary = padded.astype(bool) & ~eroded

    # Remove padding offset
    boundary = boundary[1:-1, 1:-1]

    # Get boundary pixel coordinates
    ys, xs = np.where(boundary)
    if len(ys) == 0:
        return []

    # Order the boundary pixels by angle from centroid, then trace
    # Actually, let's use a different approach: walk the boundary

    # Start from topmost, then leftmost boundary pixel
    coords = list(zip(xs.tolist(), ys.tolist()))
    coords_set = set(coords)

    # Sort to find starting point (topmost, then leftmost)
    start = min(coords, key=lambda p: (p[1], p[0]))

    # Walk the contour using 8-connectivity
    ordered = [start]
    visited = {start}
    current = start

    # 8-direction neighbors (clockwise from right)
    dirs_8 = [(1,0),(1,1),(0,1),(-1,1),(-1,0),(-1,-1),(0,-1),(1,-1)]

    while True:
        found_next = False
        # Try to continue in roughly the same direction
        # Find the previous direction
        if len(ordered) >= 2:
            dx = ordered[-1][0] - ordered[-2][0]
            dy = ordered[-1][1] - ordered[-2][1]
            # Find which direction index this is closest to
            prev_dir = 0
            for i, (ddx, ddy) in enumerate(dirs_8):
                if ddx == (1 if dx > 0 else -1 if dx < 0 else 0) and ddy == (1 if dy > 0 else -1 if dy < 0 else 0):
                    prev_dir = i
                    break
            # Search clockwise starting from the direction after turning left
            search_start = (prev_dir + 6) % 8
        else:
            search_start = 0

        for i in range(8):
            idx = (search_start + i) % 8
            ddx, ddy = dirs_8[idx]
            nx, ny = current[0] + ddx, current[1] + ddy
            neighbor = (nx, ny)

            if neighbor in coords_set and neighbor not in visited:
                ordered.append(neighbor)
                visited.add(neighbor)
                current = neighbor
                found_next = True
                break

        if not found_next:
            break

    return ordered


def rdp_simplify(points, epsilon):
    """Ramer-Douglas-Peucker polygon simplification."""
    if len(points) < 3:
        return points

    start = np.array(points[0], dtype=float)
    end = np.array(points[-1], dtype=float)
    line_vec = end - start
    line_len = np.linalg.norm(line_vec)

    if line_len < 1e-10:
        dists = [np.linalg.norm(np.array(p, dtype=float) - start) for p in points]
    else:
        line_unit = line_vec / line_len
        normal = np.array([-line_unit[1], line_unit[0]])
        dists = [abs(np.dot(np.array(p, dtype=float) - start, normal)) for p in points]

    max_dist = max(dists)
    max_idx = dists.index(max_dist)

    if max_dist > epsilon:
        left = rdp_simplify(points[:max_idx + 1], epsilon)
        right = rdp_simplify(points[max_idx:], epsilon)
        return left[:-1] + right
    else:
        return [points[0], points[-1]]


def main():
    img = Image.open("public/assets/kesha-crane.PNG").convert("RGBA")
    w, h = img.size
    alpha = np.array(img)[:, :, 3]

    # Apply threshold and some morphological cleanup
    mask = alpha > 20

    # Close small holes
    mask = ndimage.binary_closing(mask, iterations=2)
    mask = ndimage.binary_fill_holes(mask)

    # Downsample for manageable tracing
    scale = 8
    small_h, small_w = h // scale, w // scale
    small_mask = np.zeros((small_h, small_w), dtype=bool)
    for sy in range(small_h):
        for sx in range(small_w):
            block = mask[sy*scale:(sy+1)*scale, sx*scale:(sx+1)*scale]
            small_mask[sy, sx] = block.any()

    # Clean up the downsampled mask
    small_mask = ndimage.binary_closing(small_mask, iterations=2)
    small_mask = ndimage.binary_fill_holes(small_mask)

    print(f"Image: {w}x{h}, downsampled to {small_w}x{small_h}")
    print(f"Opaque pixels in downsampled: {small_mask.sum()}")

    contour = marching_squares_contour(small_mask)
    print(f"Raw contour points: {len(contour)}")

    if len(contour) < 3:
        print("Not enough contour points!")
        return

    # Try different epsilon values
    targets = [(20, 30, "CSS_CLIP"), (40, 60, "DETAILED")]
    for min_pts, max_pts, label in targets:
        for eps in [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]:
            simplified = rdp_simplify(contour, eps)
            if len(simplified) <= max_pts:
                break

        # Convert to percentages
        poly_points = []
        for x, y in simplified:
            px = round((x / small_w) * 100, 1)
            py = round((y / small_h) * 100, 1)
            poly_points.append(f"{px}% {py}%")

        print(f"\n=== {label} ({len(simplified)} points, epsilon={eps}) ===")
        polygon_str = "polygon(\n    " + ",\n    ".join(poly_points) + "\n  )"
        print(polygon_str)

    # Also output the crane-layer transform info
    # Find bounding box of the mask in the original image
    rows = np.any(mask, axis=1)
    cols = np.any(mask, axis=0)
    rmin, rmax = np.where(rows)[0][[0, -1]]
    cmin, cmax = np.where(cols)[0][[0, -1]]
    print(f"\nBounding box in original ({w}x{h}):")
    print(f"  x: {cmin}-{cmax} ({cmin/w*100:.1f}%-{cmax/w*100:.1f}%)")
    print(f"  y: {rmin}-{rmax} ({rmin/h*100:.1f}%-{rmax/h*100:.1f}%)")


if __name__ == "__main__":
    main()
