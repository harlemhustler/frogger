import base64,json,sys,time
from pathlib import Path
from io import BytesIO
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'hosted-worker'))
import server
from background import remove_background
source=Path(__file__).resolve().parents[1]/'verification/variants-20261231/handoff/examples/Wolf1.webp'
original=source.read_bytes();start=time.monotonic();result=remove_background({'files':[{'name':source.name,'data':base64.b64encode(original).decode()}]})
row=result['outputFiles'][0];assert row['path']=='No Background/Wolf1_nobg.png'
output=base64.b64decode(row['data']);image=Image.open(BytesIO(output));before=Image.open(BytesIO(original));assert image.size==before.size and image.mode=='RGBA'
alpha=image.getchannel('A');low,high=alpha.getextrema();assert low==0 and high>200,'Output must retain foreground and remove background'
assert source.read_bytes()==original
folder=Path(__file__).resolve().parents[1]/'verification/background-20270101';folder.mkdir(exist_ok=True);(folder/'Wolf1_nobg.png').write_bytes(output)
print(json.dumps({'passed':True,'size':image.size,'alphaRange':[low,high],'seconds':round(time.monotonic()-start,2),'originalUnchanged':True,'path':row['path']}))
