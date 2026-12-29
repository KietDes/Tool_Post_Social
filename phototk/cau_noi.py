"""Cầu nối TKUP Post <-> PhotoTK. Chạy trên máy tính đã cài PhotoTK, để cửa sổ này mở.
Lấy bộ ảnh đang chờ, cho PhotoTK chỉnh đều màu và làm đẹp da nhẹ (không cắt, không lọc bỏ, không màu film), rồi trả lại app.
Không sửa gì trong PhotoTK. Mã kết nối nằm trong %USERPROFILE%\\TKUP_Post\\cau_noi.json, không nằm trong thư mục dự án."""
import base64, json, os, shutil, subprocess, sys, threading, time, urllib.error, urllib.request

NHA = os.path.join(os.path.expanduser("~"), "TKUP_Post")
CFG = os.path.join(NHA, "cau_noi.json")
PTK = os.environ.get("PHOTOTK", os.path.join(os.path.expanduser("~"), "PhotoTK"))


def cau_hinh():
    if os.path.exists(CFG):
        with open(CFG, encoding="utf-8") as f:
            return json.load(f)
    print("Lần đầu chạy: cần 2 thông tin trong HUONG_DAN.md, phần PhotoTK.")
    api = input("Địa chỉ máy chủ (kết thúc bằng /exec): ").strip()
    key = input("Mã PTK_KEY: ").strip()
    if not (api.startswith("https://script.google.com/") and api.endswith("/exec") and key):
        sys.exit("Thông tin chưa đúng, chưa lưu gì. Hãy chạy lại.")
    c = {"api": api, "key": key}
    goi(c, "nhan_thu")          # sai mã thì dừng ở đây, chưa lưu
    os.makedirs(NHA, exist_ok=True)
    with open(CFG, "w", encoding="utf-8") as f:
        json.dump(c, f)
    return c


class TuChoi(Exception):
    pass


def goi(c, viec, **q):
    than = json.dumps({"action": "ptkMay", "key": c["key"], "viec": viec, **q}).encode()
    for lan in range(4):
        try:
            r = urllib.request.Request(c["api"], than, {"Content-Type": "text/plain;charset=utf-8"})
            with urllib.request.urlopen(r, timeout=120) as f:
                d = json.loads(f.read())
            if d.get("ok"):
                return d.get("data") or {}
            if d.get("code") == "KEY":
                raise TuChoi("Mã PTK_KEY chưa đúng.")
            if d.get("code") == "BAD" and viec == "nhan_thu":
                return {}
            if d.get("code") not in ("BUSY", "SERVER", "LIMIT"):
                raise TuChoi(d.get("msg") or "Máy chủ từ chối.")
            loi = d.get("msg")
        except (urllib.error.URLError, OSError, ValueError) as e:
            loi = type(e).__name__
        time.sleep(3 * (lan + 1))
    raise ConnectionError(loi)


def phototk(vao, ra):
    """Gọi đúng bộ xử lý của PhotoTK đã cài, trả về thư mục kết quả."""
    py = os.path.join(PTK, "runtime", "python.exe")
    app = os.path.join(PTK, "app")
    env = {**os.environ, "PYTHONPATH": app, "PYTHONUTF8": "1", "PYTHONNOUSERSITE": "1"}
    p = subprocess.run([py, "-m", "phototk.pipeline", vao, ra, "TKUP Post", time.strftime("%d-%m-%Y"),
                        "filter=false", "color=true", "crop=false", "retouch=true", "style=su_kien"],
                       cwd=app, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=3600)
    if p.returncode:
        raise RuntimeError("PhotoTK dừng: " + (p.stderr or p.stdout or "").strip()[-250:])
    return p.stdout


def tim_ket_qua(ra, n):
    kq = {}
    for goc, _, ds in os.walk(ra):
        for f in ds:
            ten, duoi = os.path.splitext(f)
            if duoi.lower() in (".jpg", ".jpeg") and ten.startswith("anh_") and ten[4:].isdigit():
                kq[int(ten[4:])] = os.path.join(goc, f)
    thieu = [i + 1 for i in range(n) if i not in kq]
    if thieu:
        raise RuntimeError("PhotoTK không trả ảnh số " + ", ".join(map(str, thieu)))
    return kq


def lam(c, v, xu_ly=phototk):
    lo, n, lan = v["lo"], v["n"], v["lan"]
    tam = os.path.join(NHA, "tam", "".join(k for k in lo if k.isalnum() or k == "-"))
    vao, ra = os.path.join(tam, "vao"), os.path.join(tam, "ra")
    shutil.rmtree(tam, ignore_errors=True)
    os.makedirs(vao)
    os.makedirs(ra)
    dung = threading.Event()

    def nhip():                 # báo còn sống để máy chủ không giao lại bộ ảnh cho lượt khác
        while not dung.wait(60):
            try:
                goi(c, "nhip", lo=lo, lan=lan)
            except Exception:
                pass
    threading.Thread(target=nhip, daemon=True).start()
    try:
        for i in range(n):
            d = goi(c, "tai", lo=lo, lan=lan, i=i)
            if d.get("bo"):
                return "người dùng đã thôi chờ"
            with open(os.path.join(vao, f"anh_{i:02d}.jpg"), "wb") as f:
                f.write(base64.b64decode(d["data"]))
        xu_ly(vao, ra)
        kq = tim_ket_qua(ra, n)
        for i in range(n):
            with open(kq[i], "rb") as f:
                b = f.read()
            if goi(c, "tra", lo=lo, lan=lan, i=i, data=base64.b64encode(b).decode()).get("bo"):
                return "người dùng đã thôi chờ"
        return f"xong {n} ảnh"
    except (ConnectionError, TuChoi):
        raise
    except Exception as e:
        goi(c, "loi", lo=lo, lan=lan, err=str(e)[:250].replace(os.path.expanduser("~"), "~"))
        return "lỗi: " + str(e)[:250]
    finally:
        dung.set()
        shutil.rmtree(tam, ignore_errors=True)


def main():
    if not os.path.exists(os.path.join(PTK, "app", "phototk")):
        sys.exit("Không thấy PhotoTK ở " + PTK)
    try:
        c = cau_hinh()
    except (TuChoi, ConnectionError) as e:
        sys.exit("Chưa kết nối được: " + str(e))
    print("Đã nối với TKUP Post. Để cửa sổ này mở. Đóng cửa sổ là dừng.")
    mat = False
    while True:
        try:
            v = goi(c, "nhan")
            if mat:
                print(time.strftime("%H:%M"), "Đã có mạng lại.")
                mat = False
            if v.get("lo"):
                print(time.strftime("%H:%M"), f"Nhận {v['n']} ảnh, đang chỉnh...")
                print(time.strftime("%H:%M"), lam(c, v))
                continue
        except TuChoi as e:
            sys.exit(str(e) + " Xóa file " + CFG + " rồi chạy lại để nhập mã mới.")
        except ConnectionError:
            if not mat:
                print(time.strftime("%H:%M"), "Mất mạng, đang tự thử lại.")
            mat = True
        time.sleep(30)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
