"""Tạo trang dùng thử docs/thu.html (dữ liệu mẫu, không đụng Facebook) từ đúng mã máy chủ và bộ giả lập."""
import os, shutil, sys
sys.stdout.reconfigure(encoding="utf-8")
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(G + '/docs/thu', exist_ok=True)
shutil.copy(G + '/server/Code.gs', G + '/docs/thu/may_chu.js'); shutil.copy(G + '/tests/gia_lap.js', G + '/docs/thu/gia_lap.js')
s = open(G + '/tests/demo.html', encoding='utf8').read()
s = s.replace('<base href="../docs/">', '<meta name="robots" content="noindex">').replace('../tests/gia_lap.js', 'thu/gia_lap.js').replace('../server/Code.gs', 'thu/may_chu.js').replace("TKUP.demo = true;", "TKUP.demo = true; TKUP.kho = 'thu.';").replace('GL.doc();', 'GL.doc(); GL.mauNgoai();').replace('(bản mẫu)', '(dùng thử)')
open(G + '/docs/thu.html', 'w', encoding='utf8').write(s); print('Đã tạo docs/thu.html')
