"""Optional local Lighthouse audit. Pass the path to an installed Lighthouse CLI."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import subprocess,os,sys,json,gzip,io
from pathlib import Path
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def send_head(self):
  # Static production hosts compress textual assets. Use that same transport.
  p=Path(self.translate_path(self.path));p=p/'index.html' if p.is_dir() else p
  if p.is_file() and p.suffix in ['.js','.css','.html','.json','.svg','.webmanifest'] and 'gzip' in self.headers.get('Accept-Encoding',''):
   data=gzip.compress(p.read_bytes());self.send_response(200);self.send_header('Content-Type',self.guess_type(str(p)));self.send_header('Content-Encoding','gzip');self.send_header('Vary','Accept-Encoding');self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','public, max-age=31536000, immutable' if '/assets/' in str(p) else 'no-cache');self.end_headers();return io.BytesIO(data)
  return super().send_head()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory='dist'));Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:exe=p.chromium.executable_path
out='/tmp/planner-lighthouse.json';env=dict(os.environ,CHROME_PATH=exe)
res=subprocess.run([sys.argv[1],f'http://127.0.0.1:{s.server_port}/','--quiet','--output=json',f'--output-path={out}','--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage','--only-categories=performance,accessibility,best-practices,seo'],env=env,timeout=150)
s.shutdown()
if res.returncode:sys.exit(res.returncode)
x=json.load(open(out));print('Lighthouse:',{k:round(v['score']*100) for k,v in x['categories'].items()});print('Metrics:',{k:v['displayValue'] for k,v in x['audits'].items() if k in ['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index']});print('Review:',[(k,v.get('title')) for k,v in x['audits'].items() if v.get('score') is not None and v['score']<.9]);
