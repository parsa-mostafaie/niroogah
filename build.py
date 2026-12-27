from pathlib import Path
import base64

def data(path, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode()

def read(name):
    return Path(name).read_text('utf-8-sig')

css = read('style.css').replace('font.woff2', data(Path('font.woff2'), 'font/woff2'))

def build(page, output, scripts, film, optional=False):
    src = read(page)
    def replace(tag, value):
        nonlocal src
        assert src.count(tag) == 1, (page, tag)
        src = src.replace(tag, value)

    replace('<link rel="stylesheet" href="style.css">', '<style>'+css+'</style>')
    for script in ['icons', 'charts', *scripts]:
        replace(f'<script src="{script}.js"></script>', '<script>'+read(script+'.js')+'</script>')
    for source, standalone in [('index.html','Niroogah.html'), ('lever.html','Niroogah-lever.html')]:
        src = src.replace(f'href="{source}"', f'href="{standalone}"')
    tag = f'src="{film}"'
    if optional and not Path(film).exists():
        replace(tag, '')
    else:
        replace(tag, 'src="'+data(Path(film), 'video/mp4')+'"')
    tmp = Path(output + '.tmp')
    tmp.write_text(src+'<!--'+read('OFL.txt')+'-->', 'utf8')
    tmp.replace(output)

build('index.html', 'Niroogah.html', ['physics','scene','builder','swing','app'], 'film/Jargheh-v2.mp4')
build('lever.html', 'Niroogah-lever.html', ['lever','lever-scene'], 'film/Jargheh-lever.mp4', optional=True)
