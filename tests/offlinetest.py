"""Test the Pages subpath on localhost. Serve a distinct shell revision after install."""
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
import json, re

class Site(SimpleHTTPRequestHandler):
    revision=False
    def log_message(self,*args):pass
    def do_GET(self):
        url=urlsplit(self.path).path
        if not url.startswith('/niroogah/'):return self.send_error(404)
        self.path='/_site/'+url.removeprefix('/niroogah/')
        if self.revision and self.path=='/_site/runtime.js':
            body=re.sub(rb'"version": "[a-f0-9]+"',b'"version": "next"',Path('_site/runtime.js').read_bytes(),count=1)
            self.send_response(200);self.send_header('Content-Type','text/javascript');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body);return
        super().do_GET()

server=ThreadingHTTPServer(('127.0.0.1',0),Site)
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/niroogah/'
with sync_playwright() as pw:
    chrome=pw.chromium.launch(channel='chrome')
    ctx=chrome.new_context(viewport={'width':390,'height':844})
    errors=[]
    ctx.on('weberror',lambda error:errors.append(str(error.error)))
    p=ctx.new_page();p.set_default_timeout(14000)
    def ready():
        p.wait_for_function("document.querySelector('#offlineStatus')?.textContent.includes('آماده') && navigator.serviceWorker.controller")
    p.goto(url);ready()
    cache_files="""async()=>{const all=await caches.keys();return (await Promise.all(all.map(async k=>(await (await caches.open(k)).keys()).map(r=>r.url)))).flat()}"""
    assert not [f for f in p.evaluate(cache_files) if '.mp4' in f]
    p.click('#offlineStatus')
    for key in ['lever','v2']:
        p.locator(f'[data-film*="{key}"]').click()
        p.wait_for_function('k=>Array.from(downloads.children).some(b=>b.dataset.film.includes(k)&&b.textContent.includes("حذف"))',arg=key)
    assert len([f for f in p.evaluate(cache_files) if '.mp4' in f])==2
    p.click('#play');p.wait_for_function('s.t>.1')
    Site.revision=True
    p.evaluate('async()=>{let r=await navigator.serviceWorker.ready;await r.update()}')
    p.wait_for_function('async()=>!!(await navigator.serviceWorker.ready).waiting')
    assert p.evaluate('running && s.t>.1')
    p.close();p=ctx.new_page();p.set_default_timeout(15000)
    p.goto(url);ready()
    p.wait_for_function("async()=> (await caches.keys()).some(k=>k.endsWith('shell-next')) && !(await caches.keys()).some(k=>k.includes('shell-')&&!k.endsWith('shell-next'))")
    ctx.set_offline(True)
    for path in ['lever.html','','index.html']:
        p.goto(url+path);p.reload();ready()
        assert p.evaluate('!!document.fonts.check("15px v") || document.fonts.status==="loading"')
        ranges=p.evaluate("""async()=>{const out=[];for(const range of ['bytes=0-99','bytes=-12','bytes=999999999-']){
          const r=await fetch(lesson.src,{headers:{Range:range}});out.push([r.status,(await r.arrayBuffer()).byteLength])}return out}""")
        assert ranges==[[206,100],[206,12],[416,0]],ranges
        p.click('#watch');p.wait_for_function('lesson.currentTime>.1')
        p.evaluate('lesson.currentTime=lesson.duration-10');p.wait_for_function('!lesson.seeking&&lesson.currentTime>lesson.duration-9.95&&!lesson.error')
        p.click('#exitFilm');print('airplane mode playback and seek',path)
    p.click('#offlineStatus');p.locator('[data-film*="lever"]').click()
    p.wait_for_function("document.querySelector('[data-film*=lever]').textContent.includes('ذخیره')")
    assert len([f for f in p.evaluate(cache_files) if '.mp4' in f])==1
    assert not errors,errors
    chrome.close()
server.shutdown()
