"""The film camera, photographed from every side for ProductTurntable."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import IMAGES, area, camera, cycles, material, mesh, render, reset, world  # noqa: E402
from models import film_camera  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
COUNT = 48

scene = reset()
cycles(scene, 1200, 900, 128)
root = film_camera()
world(scene, (0.8, 0.84, 0.86), 0.5)
mesh("floor", [(-900, -900, 0), (900, -900, 0), (900, 900, 0), (-900, 900, 0)], [(0, 1, 2, 3)],
     material("Floor", (0.78, 0.76, 0.71), 0, 0.5))
area("key", (-20, -18, 30), (0, 0, 3), 14, 11000, (1, 0.95, 0.88), 14)
area("strip", (28, -16, 14), (0, 0, 4), 5, 5200, (1, 1, 1), 20)
area("back", (0, 30, 18), (0, 0, 4), 30, 5200, (0.85, 0.93, 1), 6)
# the camera turns, the light stays put: that is what makes the highlights travel
camera(scene, (0, -45, 17), (0, 0, 3.3), 70)
test = "test" in args
out = args[args.index("test") + 1] if test else os.path.join(IMAGES, "turntable")
for i in (3, 27) if test else range(COUNT):
    root.rotation_euler.z = math.radians(360 * i / COUNT)
    render(scene, os.path.join(out, f"{i:02d}.webp"), 78)
