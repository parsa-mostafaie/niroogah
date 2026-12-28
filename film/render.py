import base64,json,sys,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
tmp=Path('review')
src=Path('film')
data=json.loads((tmp/'timeline-v2.json').read_text('utf8'))
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--disable-accelerated-2d-canvas'])
 page=b.new_page()
 page.set_content('<style>@font-face{font-family:Vazir;font-weight:100 950;src:url(data:font/woff2;base64,'+base64.b64encode(Path('font.woff2').read_bytes()).decode()+')}</style><canvas width="1280" height="720"></canvas>')
 page.evaluate("async()=>{if(!(await document.fonts.load('900 40px Vazir')).length)throw Error('font')}")
 page.evaluate('(d)=>window.movie=d',data)
 page.add_script_tag(path=str(src/'film.js'))
 page.add_script_tag(path='film/studio.js')
 def frame(f):return base64.b64decode(page.evaluate('frame',f))
 if '--cover' in sys.argv:
  (tmp/'cover.jpg').write_bytes(base64.b64decode(page.evaluate('cover()')))
 elif '--render' in sys.argv:
  out=tmp/'Jargheh-v2.mp4'
  p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','-','-i',tmp/'mix-v2.wav','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',out],stdin=-1)
  for i in range(round(24*data['duration'])):
   p.stdin.write(frame(i))
   if i%240==0:print(i,flush=True)
  p.stdin.close()
  if p.wait():raise RuntimeError('encode')
 else:
  sheet=Image.new('RGB',(1440,270*6))
  for j,i in enumerate([0,1,4,6,9,12,14,18,19,20,21,23,26,27,32,34,35,36]):
   f=round((data['finale']+2)*24) if i==36 else round((data['lines'][i]['start']+(2.2 if i==35 else .94))*24)
   pic=Image.open(BytesIO(frame(f)))
   sheet.paste(pic.resize((480,270)),(j%3*480,j//3*270))
  sheet.save(tmp/'v2-frames.jpg',quality=95)
 b.close()
