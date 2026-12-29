"""Thử phototk/cau_noi.py với máy chủ giả. Thêm "that" ANH1 ANH2 để chạy PhotoTK thật trên bản sao ảnh."""
import base64, http.server, importlib.util, json, os, shutil, sys, tempfile, threading, time
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sp = importlib.util.spec_from_file_location("cau_noi", os.path.join(G, "phototk", "cau_noi.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
T = tempfile.mkdtemp(); m.NHA = T; JP = b"\xff\xd8\xff\xe0anh mau"; S = {}; hong = 0

class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        q = json.loads(self.rfile.read(int(self.headers["Content-Length"]))); S["ds"].append(q["viec"])
        if S.get("rot", 0) > 0: S["rot"] -= 1; self.send_response(500); self.end_headers(); return
        if q["key"] != "k": r = {"ok": False, "code": "KEY"}
        elif S.get("huy") == q["viec"]: r = {"ok": True, "data": {"bo": True}}
        elif q["viec"] == "tai": r = {"ok": True, "data": {"data": base64.b64encode(S["anh"][q["i"]]).decode()}}
        elif q["viec"] == "tra": S["ra"][q["i"]] = base64.b64decode(q["data"]); r = {"ok": True, "data": {}}
        else: S["err"] = q.get("err", ""); r = {"ok": True, "data": {}}
        self.send_response(200); self.end_headers(); self.wfile.write(json.dumps(r).encode())
sv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=sv.serve_forever, daemon=True).start()
C = {"api": f"http://127.0.0.1:{sv.server_port}/exec", "key": "k"}
def moi(n=3, **k): S.clear(); S.update(ds=[], ra={}, anh=[JP + bytes([i]) for i in range(n)], **k); return {"lo": "lo-thu", "n": n, "lan": 1}
def dung(x, t):
    global hong; hong += not x; print("ĐẠT " if x else "HỎNG", t)
def gia(vao, ra):
    os.makedirs(ra + "/29-12-2026_TKUP Post")
    for f in os.listdir(vao): shutil.copy(os.path.join(vao, f), ra + "/29-12-2026_TKUP Post/" + f)
def thieu(vao, ra): gia(vao, ra); os.remove(ra + "/29-12-2026_TKUP Post/anh_01.jpg")
def no(vao, ra): raise RuntimeError("Photoshop không mở")

if __name__ == "__main__":
    m.time.sleep, ngu = (lambda s: None), time.sleep
    v = moi(); dung(m.lam(C, v, gia) == "xong 3 ảnh" and [S["ra"][i] for i in range(3)] == S["anh"], "trả đủ ảnh, đúng thứ tự")
    v = moi(rot=2); dung(m.lam(C, v, gia) == "xong 3 ảnh", "máy chủ rớt 2 lần vẫn xong")
    v = moi(); m.lam(C, v, thieu); dung("số 2" in S["err"] and not S["ra"], "thiếu một ảnh: báo lỗi, không trả bộ thiếu")
    v = moi(); m.lam(C, v, no); dung("Photoshop không mở" in S["err"], "PhotoTK hỏng: báo lỗi về app")
    v = moi(huy="tai"); dung("thôi chờ" in m.lam(C, v, no) and "loi" not in S["ds"], "người dùng thôi chờ: dừng êm")
    moi(); 
    try: m.goi({**C, "key": "sai"}, "nhan"); dung(False, "sai mã")
    except m.TuChoi: dung(True, "sai mã thì dừng, không thử mãi")
    dung(not os.listdir(os.path.join(T, "tam")), "ảnh tạm trên máy được xóa")
    if "that" in sys.argv:
        m.time.sleep = ngu; v = moi(len(sys.argv) - 3); S["anh"] = [open(f, "rb").read() for f in sys.argv[3:]]; D = sys.argv[2]
        t = time.time(); print("PhotoTK thật:", m.lam(C, v), round(time.time() - t), "giây", S.get("err", ""))
        for i, b in S["ra"].items(): open(f"{D}/that_{i}.jpg", "wb").write(b)
    shutil.rmtree(T, ignore_errors=True); print("HỎNG", hong); sys.exit(hong)
