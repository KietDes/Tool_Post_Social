# Cài đặt TKUP Post lần đầu

Làm trên máy tính, theo đúng thứ tự. Tên nút trên trang Meta và Google có thể khác một chút; vướng ở đâu thì chụp màn hình gửi Claude (che các mã bí mật).

> **Không gửi vào chat và không dán vào file nào trong thư mục này:** App Secret, mã GitHub, mã `PTK_KEY`, khóa `GEMINI_KEY`. Chỉ dán vào Script Properties ở bước 4.

Hai địa chỉ sẽ dùng nhiều lần:

| Tên | Giá trị |
|---|---|
| Địa chỉ app | `https://kietdes.github.io/Tool_Post_Social/` |
| Chính sách riêng tư | `https://kietdes.github.io/Tool_Post_Social/rieng-tu.html` |

## Dùng ngay, chưa cần nối Facebook

Mở app, bấm **Dùng ngay, tự bấm đăng**, gõ tên các trang. App soạn bài, chỉnh ảnh, soạn sẵn yêu cầu cho Gemini và giữ lịch. Tới bước đăng: chép nội dung, chia sẻ hoặc tải ảnh, mở Business Suite, chọn đúng trang, dán và bấm đăng, rồi quay lại app bấm **Đã đăng xong**.

- Nháp và lịch chỉ nằm trên máy đang dùng. Xóa dữ liệu trình duyệt là mất.
- App không tự đăng và không tự biết bài đã lên hay chưa. Lịch đầy đủ của trang nằm trong Business Suite.
- Bình luận đầu tiên phải dán tay sau khi bài lên.

Các bước dưới đây dành cho lúc Meta đã mở quyền nhà phát triển.

## Bước 1. Bật trang web cho app
1. Mở `https://github.com/KietDes/Tool_Post_Social/settings/pages`.
2. **Source**: Deploy from a branch. **Branch**: `main`, thư mục `/docs`. Bấm **Save**.
3. Đợi vài phút, mở địa chỉ app. Thấy logo TKUP là được.

## Bước 2. Tạo trang Facebook thử nghiệm
Tạo một Trang mới, ví dụ "TKUP thử nghiệm". Chưa dùng trang LHU ở giai đoạn này.

## Bước 3. Tạo ứng dụng Meta
1. Mở `https://developers.facebook.com/apps`, đăng nhập bằng tài khoản quản lý trang, bấm **Create app**.
2. Tên: `TKUP Post`. Trường hợp sử dụng: **Manage everything on your Page**. Nếu được hỏi về doanh nghiệp, chọn chưa kết nối.
3. Mở **Use cases → Customize**, thêm đủ các quyền:
   `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `pages_manage_engagement`, `pages_read_user_content`, `business_management`
4. Mở phần **Settings** của **Facebook Login for Business** (hoặc **Facebook Login**), điền địa chỉ app vào **Valid OAuth Redirect URIs**, có dấu `/` ở cuối. Lưu.
5. Nếu ứng dụng dùng **Facebook Login for Business**: mở **Configurations → Create**, chọn loại mã **User access token**, chọn 6 quyền ở trên, lưu và ghi lại **Configuration ID**.
6. Mở **App settings → Basic**: điền **Privacy Policy URL** bằng địa chỉ chính sách ở trên, **User data deletion** bằng địa chỉ đó thêm `#xoa`, và tải `docs/icon-1024.png` làm biểu tượng.
7. Chuyển **App Mode** từ *Development* sang **Live**. Theo tài liệu Meta, bài đăng khi còn ở *Development* chỉ người có vai trò trong ứng dụng nhìn thấy. Nếu Meta đòi thêm giấy tờ ở bước này, dừng lại và chụp màn hình gửi Claude.
8. Giữ trang này mở để lấy **App ID** và **App Secret**.

## Bước 4. Tạo máy chủ trên Google
1. Đăng nhập **Gmail cá nhân** đã bật xác minh 2 bước. Mở `https://script.google.com`, bấm **New project**, đặt tên `TKUP Post`.
2. Mở `Code.gs`, xóa hết, dán toàn bộ nội dung file `server/Code.gs`. Chép nhanh: mở `https://raw.githubusercontent.com/KietDes/Tool_Post_Social/main/server/Code.gs`, bấm Ctrl+A rồi Ctrl+C.
3. **Project Settings**: tích **Show "appsscript.json"**. Quay lại Editor, thay nội dung `appsscript.json` bằng file `server/appsscript.json` (`https://raw.githubusercontent.com/KietDes/Tool_Post_Social/main/server/appsscript.json`).
4. **Project Settings → Script Properties**, thêm:

| Property | Value |
|---|---|
| `FB_APP_ID` | App ID ở bước 3 |
| `FB_APP_SECRET` | App Secret ở bước 3 |
| `APP_URL` | `https://kietdes.github.io/Tool_Post_Social/` |
| `FB_CONFIG_ID` | Configuration ID, chỉ khi có ở bước 3.5 |

5. Ở Editor, chọn hàm `caiDat`, bấm **Run**. Google hỏi quyền thì xem và đồng ý. Đây là mã của bạn nên Google có thể cảnh báo ứng dụng chưa xác minh.
6. Chọn hàm `kiemTraCaiDat`, bấm **Run**, xem **Execution log**. Dòng cuối phải là **SẴN SÀNG**. Dòng nào ghi *CHƯA ĐƯỢC* thì sửa đúng chỗ đó rồi chạy lại. Dòng *BỎ QUA* là phần không bắt buộc.
7. **Deploy → New deployment → Web app**. *Execute as*: **Me**. *Who has access*: **Anyone**. Bấm **Deploy** và chép địa chỉ kết thúc bằng `/exec`.

"Anyone" là cần thiết để app gọi được máy chủ. Người lạ gọi vào vẫn phải qua đăng nhập Facebook.

## Bước 5. Nối app với máy chủ
Gửi địa chỉ `/exec` cho Claude để điền vào `docs/config.js` và đẩy lên GitHub. Địa chỉ này không phải mã bí mật.

## Bước 6. Kho góp ý
1. Tạo kho **Private** tên `Tool_Post_Social_GopY`, tích **Add a README**.
2. Mở `https://github.com/settings/personal-access-tokens/new`. **Repository access**: chỉ chọn kho góp ý. **Permissions**: *Issues* và *Contents* đều **Read and write**. Chọn hạn dùng và ghi ngày hết hạn vào lịch.
3. Thêm vào Script Properties: `GH_REPO` = `KietDes/Tool_Post_Social_GopY`, `GH_TOKEN` = mã vừa tạo.

Chưa làm bước này thì góp ý vẫn được giữ trong bảng tính và tự gửi sau.

## Bước 6b. Nối PhotoTK (không bắt buộc)
Làm trên máy tính đã cài PhotoTK và Photoshop.
1. Mở **Script Properties**, chép giá trị `PTK_KEY` (hàm `caiDat` đã tự tạo).
2. Bấm đúp `phototk/CHAY.bat` trong thư mục dự án. Lần đầu, dán địa chỉ `/exec` và mã `PTK_KEY` vào cửa sổ đó.
3. Để cửa sổ mở. App gửi ảnh thì máy tự chỉnh rồi trả lại; 2 ảnh mất khoảng 1 phút.

PhotoTK chỉnh sáng, màu và da nhẹ; không cắt, không lọc bỏ ảnh. Tắt máy thì ảnh nằm chờ, mở lại là chạy tiếp. Lộ mã thì đổi `PTK_KEY` trong Script Properties, xóa `%USERPROFILE%\TKUP_Post\cau_noi.json` rồi chạy lại.

## Bước 6c. Bật AI viết bài
1. Mở `https://aistudio.google.com/apikey` bằng Gmail cá nhân, bấm **Create API key**. Không bật thanh toán để giữ bản miễn phí.
2. Thêm vào Script Properties: `GEMINI_KEY` = khóa vừa tạo.

Ở bản miễn phí, Google có thể dùng thông tin và ảnh gửi vào để cải thiện sản phẩm, và có thể có người xem. Không gửi giấy tờ, thông tin nội bộ hay ảnh riêng tư. Bản miễn phí có giới hạn lượt mỗi ngày; hết lượt thì app báo, các phần khác vẫn chạy bình thường.

## Bước 7. Thử thật
Thử trên trang thử nghiệm, theo thứ tự:
1. Đăng nhập, xem danh sách trang có đúng không.
2. Đăng ngay một bài chữ có bình luận, rồi một album 3 ảnh.
3. Hẹn một bài sau 15 phút, rồi hẹn và xóa một bài khác.
4. Cho AI viết một bài từ 2 ảnh, đối chiếu xem AI có thêm chi tiết không có thật không.
5. Trong Business Suite, hẹn một bài trên trang thử nghiệm. Mở mục **Lịch** trong app, bấm tải lại: bài đó phải hiện với chữ *Đặt ngoài TKUP Post*. Nếu không hiện thì báo Claude.
6. **Quan trọng nhất:** mở bài bằng tài khoản Facebook khác, không quản lý trang và không có vai trò trong ứng dụng. Ghi lại có thấy bài hay không.

## Thêm tài khoản khác (tài khoản B)
Trong ứng dụng Meta: **App roles → Roles → Add people**, chọn vai trò **Tester**. Người đó phải chấp nhận lời mời.

## Đưa app về điện thoại
- **iPhone:** mở địa chỉ app bằng Safari → nút Chia sẻ → **Thêm vào Màn hình chính**. Mở app từ biểu tượng rồi mới đăng nhập. Nếu Facebook mở ở cửa sổ khác và hiện mã 6 số, quay lại app và gõ mã đó.
- **Android:** mở bằng Chrome → menu ba chấm → **Thêm vào màn hình chính** hoặc **Cài đặt ứng dụng**.

## Khi máy chủ có bản mới
Dán lại `server/Code.gs` và `server/appsscript.json`, chạy lại hàm `caiDat` rồi `kiemTraCaiDat` (đồng ý thêm quyền nếu Google hỏi), rồi **Deploy → Manage deployments → bút chì → Version: New version → Deploy**. Không tạo deployment mới, vì địa chỉ `/exec` sẽ đổi.
