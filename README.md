# TKUP Post

App điện thoại (thêm vào màn hình chính) để đăng và hẹn lịch bài lên nhiều Trang Facebook, có xem lại từng trang, bình luận đầu và bong bóng góp ý.

- `docs/` — app, chạy bằng GitHub Pages
- `server/` — máy chủ Google Apps Script. Mã bí mật nằm trong Script Properties, **không nằm trong kho này**
- `phototk/` — chương trình nối với PhotoTK, chạy trên máy tính
- `tests/` — bộ thử với Facebook, Google và GitHub giả lập
- [HUONG_DAN.md](HUONG_DAN.md) — cài đặt lần đầu
- [KE_HOACH.md](KE_HOACH.md) — các quyết định đã chốt và việc tiếp theo

## Thử trên máy
Cần Python và Google Chrome. Nếu thư mục nằm trên Google Drive, chép ra ổ C rồi chạy để không bị chậm.
```
python tests/chay.py test.html e2e.html "ngau_nhien.html?giay=40&xen=1" "bam_loan.html?giay=45"
```
Bản dùng thử với dữ liệu mẫu cho điện thoại: `https://kietdes.github.io/Tool_Post_Social/thu.html`. Sau khi sửa mã, chạy `python tests/dong_goi.py` để cập nhật trang này.

Xem bản mẫu trên máy: chạy `python -m http.server 8790` ở thư mục này rồi mở `http://localhost:8790/tests/demo.html?demo=1`.
