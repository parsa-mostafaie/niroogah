from pathlib import Path
import base64
src=Path('index.html').read_text('utf-8-sig')
css=Path('style.css').read_text('utf-8-sig').replace('font.woff2','data:font/woff2;base64,'+base64.b64encode(Path('font.woff2').read_bytes()).decode())
src=src.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
for f in ['scene','physics','builder','swing','app']:
 src=src.replace('<script src="'+f+'.js"></script>','<script>'+Path(f+'.js').read_text('utf-8-sig')+'</script>')
Path('Niroogah.html').write_text(src+'<!--'+Path('OFL.txt').read_text('utf8')+'-->','utf8')
