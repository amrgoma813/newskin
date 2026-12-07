import os
import shutil

SRC = '/downloads/newskin/dist-pages'
DST = '/tmp/ghp'

removed = 0
for name in os.listdir(DST):
    if name == '.git':
        continue
    p = os.path.join(DST, name)
    if os.path.isdir(p):
        shutil.rmtree(p)
    else:
        os.remove(p)
    removed += 1

copied = 0
for name in os.listdir(SRC):
    s = os.path.join(SRC, name)
    d = os.path.join(DST, name)
    if os.path.isdir(s):
        shutil.copytree(s, d)
    else:
        shutil.copy2(s, d)
    copied += 1

print('removed', removed, 'top-level entries; copied', copied)
