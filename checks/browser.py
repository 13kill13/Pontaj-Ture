"""Run after npm run build. Uses a disposable Firefox profile and local fixtures only."""
import os, subprocess, tempfile, threading, functools
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

root = Path(__file__).resolve().parents[1]
done = threading.Event()
results = []
class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def do_GET(self):
        if 'outage=1' in self.path:
            self.send_error(503)
        elif self.path == '/screen':
            self.send_response(200)
            self.send_header('Content-Type','text/html')
            self.end_headers()
            self.wfile.write(f'<iframe width="{width}" height="850" src="/check"></iframe><script>window.onmessage=e=>{{if(e.data==="reopen" && e.origin===location.origin)document.querySelector("iframe").src="/check?reload=1"}}</script>'.encode())
        elif self.path.split('?')[0] == '/check':
            html = (root/'dist/index.html').read_text()
            script = (root/'checks/browser.js').read_text()
            payload = html.replace('</body>', '<script>'+script+'</script></body>').encode()
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.end_headers()
            self.wfile.write(payload)
        else:
            super().do_GET()
    def do_POST(self):
        if self.path == '/stage':
            print(self.rfile.read(int(self.headers['Content-Length'])).decode(),flush=True)
            self.send_response(204)
            self.end_headers()
            return
        if self.path != '/result':
            self.send_error(404)
            return
        results.append(self.rfile.read(int(self.headers['Content-Length'])).decode())
        self.send_response(204)
        self.end_headers()
        done.set()

with tempfile.TemporaryDirectory() as profile, ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Local,directory=str(root/'dist'))) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    width = int(os.getenv('WIDTH','1366'))
    proc = subprocess.Popen(['firefox','--headless','--no-remote','--profile',profile,'--width',str(max(width,800)),'--height','900','http://127.0.0.1:%s/screen'%server.server_port])
    try:
        if not done.wait(70):
            raise SystemExit('Firefox timeout')
        print(results[0])
        if 'FAIL' in results[0]:
            raise SystemExit(1)
    finally:
        proc.terminate()
        proc.wait(timeout=10)
        server.shutdown()
