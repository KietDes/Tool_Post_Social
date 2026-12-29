"""Chạy bộ thử trong Chrome ẩn: python tests/chay.py test.html e2e.html ngau_nhien.html?giay=50"""
import http.server, os, subprocess, sys, tempfile, threading, shutil
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
kq, xong = {}, {}

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a): super().__init__(*a, directory=ROOT)
    def log_message(s, *a): pass
    def end_headers(s): s.send_header("Cache-Control", "no-store"); super().end_headers()
    def do_POST(s):
        ten = s.path.strip("/"); kq[ten] = s.rfile.read(int(s.headers["Content-Length"])).decode("utf8")
        s.send_response(204); s.end_headers()
        if ten in xong: xong[ten].set()

class May(http.server.ThreadingHTTPServer):
    request_queue_size = 256      # mặc định 5: Chrome mở trang dồn dập sẽ bị từ chối kết nối

def chay(i, trang, cho):
    ten = trang.split("?")[0]; xong[ten] = threading.Event()
    sv = May(("127.0.0.1", 0), H); threading.Thread(target=sv.serve_forever, daemon=True).start()
    d = tempfile.mkdtemp()
    p = subprocess.Popen([CHROME, "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={d}", "--window-size=420,900",
                          f"http://127.0.0.1:{sv.server_port}/tests/{trang}"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if not xong[ten].wait(cho): kq[ten] = "HỎNG quá giờ, lần cuối: " + kq.get("dem", "?")
    p.terminate(); p.wait(); sv.shutdown(); shutil.rmtree(d, ignore_errors=True)

if __name__ == "__main__":
    ds = [a for a in sys.argv[1:] if not a.startswith("-")]; cho = int(os.environ.get("CHO", 100))
    t = [threading.Thread(target=chay, args=(i, x, cho)) for i, x in enumerate(ds)]
    [x.start() for x in t]; [x.join() for x in t]
    for x in ds:
        r = kq[x.split("?")[0]]; print("==", x); print("\n".join(l for l in r.split("\n") if "-v" in sys.argv or not l.startswith("OK")))
    sys.exit(any("HỎNG " in "\n".join(kq[x.split("?")[0]].split("\n")[1:]) or kq[x.split("?")[0]].startswith("HỎNG") for x in ds))
