"""Build the standalone Worker with public assets; no credentials are embedded."""
from pathlib import Path
import base64,json,mimetypes
root=Path(__file__).resolve().parent
assets={}
for path in sorted((root/'public').rglob('*')):
 if path.is_file():
  kind=mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
  assets['/'+path.relative_to(root/'public').as_posix()]=[kind,base64.b64encode(path.read_bytes()).decode()]
worker=(root/'worker/index.mjs').read_text().replace("import '../public/shared.js';",(root/'public/shared.js').read_text(),1)
(root/'dist').mkdir(exist_ok=True)
(root/'dist/index.mjs').write_text('const assets='+json.dumps(assets,separators=(',',':'))+';\n'+worker)
print('Built dist/index.mjs')
