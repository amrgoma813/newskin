import numpy as np
from PIL import Image

for name in ('room-modern-light', 'room-terracotta', 'room2-warmdark', 'room-classic'):
    a = np.asarray(Image.open(f'/downloads/{name}.png').convert('RGB')).astype(int)
    H, W = a.shape[:2]
    wall = a[int(H * 0.05):int(H * 0.12), int(W * 0.35):int(W * 0.65)].reshape(-1, 3)
    ref = np.median(wall, axis=0)
    print(name, 'ref', ref.astype(int))
    for label, (fy, fx) in {'sofa/bench mid': (0.72, 0.5), 'furniture left': (0.70, 0.12),
                            'floor': (0.93, 0.5), 'skirting': (0.665, 0.5)}.items():
        px = a[int(H * fy), int(W * fx)]
        print('   ', label, px, 'delta', np.abs(px - ref).astype(int))
