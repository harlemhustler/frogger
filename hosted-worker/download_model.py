"""Fetch only the fixed model artifact during image build and verify its identity."""
import hashlib,os,urllib.request
from pathlib import Path
path=Path(os.environ['U2NET_HOME'])/'models/u2netp/u2netp.onnx';path.parent.mkdir(parents=True,exist_ok=True)
with urllib.request.urlopen('https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx',timeout=60) as response:data=response.read(10*1024*1024)
if hashlib.sha256(data).hexdigest()!='309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8':raise RuntimeError('Model integrity check failed')
path.write_bytes(data);path.chmod(0o644)
