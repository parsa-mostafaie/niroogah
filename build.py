from pathlib import Path
import base64,hashlib,json,shutil,sys
from html.parser import HTMLParser
from urllib.parse import urlsplit
import re

def data(path, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode()

def read(name):
    return Path(name).read_text('utf-8-sig')

# Compact, timed transcripts are built only from the local editorial sources.
lever=json.loads(read('film/lever-timeline.json'))
clock=dict(lever['clock'])
lines=[]
for line in read('film/lever-cues.txt').splitlines():
    t,role,text=line.split(maxsplit=2)
    lines.append([round(clock[float(t)],3),role,' '.join(text.replace('/',' ').split())])
pulley=[[round(item['start'],3),item['speaker'],item['caption']] for item in json.loads(read('film/voices-v2.json'))]
Path('transcripts.js').write_text('const transcripts='+json.dumps([pulley,lines],ensure_ascii=False)+'\n','utf8',newline='\n')
css = read('style.css').replace('font.woff2', data(Path('font.woff2'), 'font/woff2'))

def build(page, output, scripts, film):
    src = read(page)
    def replace(tag, value):
        nonlocal src
        assert src.count(tag) == 1, (page, tag)
        src = src.replace(tag, value)

    replace('<link rel="stylesheet" href="style.css">', '<style>'+css+'</style>')
    replace('<link rel="manifest" href="manifest.webmanifest">','')
    replace('<link rel="stylesheet" href="classroom.css">','<style>'+read('classroom.css')+'</style>')
    replace('<script src="offline.js"></script>','')
    for script in ['icons','charts',*scripts,'transcripts','classroom','experience']:
        replace(f'<script src="{script}.js"></script>', '<script>'+read(script+'.js')+'</script>')
    for source, standalone in [('index.html','Niroogah.html'), ('lever.html','Niroogah-lever.html')]:
        src = src.replace(f'href="{source}"', f'href="{standalone}"')
    tag = f'src="{film}"'
    replace(tag, 'src="'+data(Path(film), 'video/mp4')+'"')
    replace('src="author-avatar.svg"', 'src="'+data(Path('author-avatar.svg'), 'image/svg+xml')+'"')
    tmp = Path(output + '.tmp')
    tmp.write_text(src+'<!--'+read('OFL.txt')+'-->', 'utf8')
    tmp.replace(output)

build('index.html', 'Niroogah.html', ['physics','scene','builder','swing','app'], 'film/Jargheh-v2.mp4')
build('lever.html', 'Niroogah-lever.html', ['lever','lever-scene','anatomy'], 'film/Jargheh-lever.mp4')

shell='index.html lever.html style.css classroom.css icons.js charts.js physics.js scene.js builder.js swing.js app.js lever.js lever-scene.js transcripts.js classroom.js experience.js anatomy.js offline.js author-avatar.svg font.woff2 OFL.txt lucide-LICENSE.txt manifest.webmanifest icon-192.png icon-512.png'.split()
films=['film/Jargheh-lever.mp4','film/Jargheh-v2.mp4']
def digest(files):
    sha=hashlib.sha256()
    for name in files:
        sha.update(name.encode())
        sha.update(Path(name).read_bytes())
    return sha.hexdigest()[:16]
runtime={'version':digest(shell+films+['sw.js']),'files':shell,'movies':{f:{'version':digest([f]),'bytes':Path(f).stat().st_size} for f in films}}
Path('runtime.js').write_text('const runtime='+json.dumps(runtime)+'\n',encoding='utf8',newline='\n')
class References(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in ('href','src','poster') and value:
                refs.add(value)

if '--site' in sys.argv:
    target=Path('_site')
    (target/'film').mkdir(parents=True,exist_ok=True)
    allowed=set(shell+films+['runtime.js','sw.js'])
    for name in allowed:
        shutil.copyfile(name,target/name)
    actual={p.relative_to(target).as_posix() for p in target.rglob('*') if p.is_file() or p.is_symlink()}
    assert actual==allowed, ('unexpected public files',actual^allowed)
    refs=set()
    for page in ('index.html','lever.html'):
        References().feed((target/page).read_text('utf8'))
    manifest=json.loads((target/'manifest.webmanifest').read_text('utf8'))
    refs.update(icon['src'] for icon in manifest['icons'])
    refs.add(manifest['start_url'])
    for name in ('classroom.css','style.css'):
        refs.update(m.strip().strip("'").strip('"') for m in re.findall(r'url\(([^)]+)\)',read(name)))
    for ref in refs:
        if ref.startswith(('data:','#')):continue
        path=urlsplit(ref).path.removeprefix('./') or 'index.html'
        assert path in allowed, ('broken runtime link',ref)
    print(len(actual),'runtime files;',len(refs),'references checked')
