from rembg import remove
from PIL import Image
inp = Image.open('tmp/obj.png')
out = remove(inp)
out.save('tmp/obj-cut.png')
print('done', out.size, out.mode)
