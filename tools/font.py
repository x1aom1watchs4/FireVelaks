"""Fetch licensed DejaVu Sans from upstream, use as ru.ttf."""
import hashlib, io, pathlib, urllib.request, zipfile
root=pathlib.Path('src/common')
root.mkdir(parents=True,exist_ok=True)
font=root/'ru.ttf'
license_path=root/'DejaVu-LICENSE.txt'
if not font.exists() or not license_path.exists():
    url='https://github.com/dejavu-fonts/dejavu-fonts/releases/download/version_2_37/dejavu-fonts-ttf-2.37.zip'
    with urllib.request.urlopen(url,timeout=60) as response:
        data=response.read(12*1024*1024)
    if hashlib.sha256(data).hexdigest()!='7576310b219e04159d35ff61dd4a4ec4cdba4f35c00e002a136f00e96a908b0a':
        raise ValueError('Font archive checksum mismatch')
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        font.write_bytes(z.read('dejavu-fonts-ttf-2.37/ttf/DejaVuSans.ttf'))
        license_path.write_bytes(z.read('dejavu-fonts-ttf-2.37/LICENSE'))
