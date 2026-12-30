# Generate an original icon using the Python standard library.
import pathlib, struct, zlib
n = 96
raw = bytearray()
for y in range(n):
    raw.append(0)
    for x in range(n):
        d = (x-48)**2 + (y-48)**2
        ring = 22**2 < d < 40**2
        color = (255, 116, 35, 255) if ring else (24, 19, 42, 255)
        if 35 < x < 42 and 27 < y < 70 or 35 < x < 63 and 27 < y < 34 or 35 < x < 57 and 45 < y < 52:
            color = (255, 240, 218, 255)
        raw.extend(color)
def chunk(kind, data):
    return struct.pack('>I', len(data))+kind+data+struct.pack('>I', zlib.crc32(kind+data)&0xffffffff)
out = pathlib.Path('src/common/logo.png')
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',n,n,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
