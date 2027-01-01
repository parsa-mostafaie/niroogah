"""From repo root: python film/render-lever.py [--render]."""
import sys, subprocess, base64, json, os
from pathlib import Path
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path('film')
sources=Path(os.environ.get('NIROOGAH_LEVER_SOURCES',root))
tmp = Path('review')
tmp.mkdir(exist_ok=True)
from lever_voice import work
movie=json.loads((work/'movie.json').read_text('utf8'))
frames=len(movie['jaw'])
duration=frames/24
assert abs(movie['clock'][-1][1]-duration)<1e-6
with sync_playwright() as pw:
    chrome = pw.chromium.launch(channel='chrome',args=['--disable-accelerated-2d-canvas'])
    page = chrome.new_page()
    font = base64.b64encode(Path('font.woff2').read_bytes()).decode()
    page.set_content('<style>@font-face{font-family:Vazir;font-weight:100 950;src:url(data:font/woff2;base64,'+font+')}</style><canvas width="1280" height="720"></canvas>')
    page.evaluate("async()=>{if(!(await document.fonts.load('900 45px Vazir')).length)throw Error('font')}")
    page.evaluate('d=>window.movie=d',movie)
    helpers=(root/'film.js').read_text('utf8').split('function sky(')[0]
    page.add_script_tag(content=helpers)
    page.add_script_tag(path=str(sources/'studio.js'))
    page.add_script_tag(path=str(sources/'lever-film.js'))
    page.evaluate("""()=>{c.font='900 57px Vazir';for(let [,words] of movie.captions){
      if(words.length>2 || c.measureText(words.map(w=>w[2]).join(' ')).width>950) throw Error('Long caption')
    }}""")
    def frame(i):
        return base64.b64decode(page.evaluate('frame',i))
    if '--render' in sys.argv:
        print(frames,duration,flush=True)
        cmd=['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','-','-i',work/'mix.wav','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',work/'Jargheh-lever.mp4']
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:
            for i in range(frames):
                encoder.stdin.write(frame(i))
                if i%480==0:print(i,flush=True)
            encoder.stdin.close()
            if encoder.wait():raise RuntimeError('encode')
    else:
        (work/'cover-lever.jpg').write_bytes(base64.b64decode(page.evaluate('poster()')))
        times=[.4,2,7.8,14,17,18.9,22,32,37,42,50.8,56,62,65,68,71,77,81.7,86,92,96,100.6,103,109,116,123,129,134]
        sheet=Image.new('RGB',(1600,1575))
        for j,t in enumerate(times):
            pic=Image.open(BytesIO(frame(round(24*page.evaluate('screenTime',t)))))
            sheet.paste(pic.resize((400,225)),(j%4*400,j//4*225))
        sheet.save(work/'lever-frames.jpg',quality=94)
    chrome.close()
