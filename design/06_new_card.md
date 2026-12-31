# 06 - Thêm thẻ nhân vật mới

## 1. Trạng thái thẻ

Cột **Trạng thái** trong `01_characters.md` đi theo thứ tự: **Đề xuất** → **TODO** → **In review** → **Hiện tại**.

- **TODO**. Thẻ đã chốt mô tả, lời dẫn và các nội dung cần để triển khai. Kỹ năng chưa được lập trình.
- **Đề xuất**. Thẻ đang được xem xét và còn có thể thay đổi, dù đã có một phần hay đầy đủ nội dung.
- **In review**. Luật đã chốt và code đã xong, đang chờ chạy kịch bản trên app cho đạt và không lỗi. Các bước ở mục 2.
- **Vô hiệu hóa**. Thẻ tạm thời bị ẩn và không thể chọn trong app.
- **Sửa đổi**. Thẻ đã phát hành chính thức, sau đó có thay đổi so với thiết kế tại mốc chuẩn.
- **Hiện tại**. Thẻ đang được dùng và giữ thiết kế tại mốc chuẩn.

Dùng v0.1.1 làm mốc cho các thẻ đã có trong bản này. Với thẻ phát hành về sau, lấy phiên bản chính thức đầu tiên có thẻ làm mốc. Cột **Ngày update** trong bảng ghi ngày phát hành của lần gần nhất cập nhật vai đã phát hành, hoặc ngày cập nhật nội dung của thẻ đang chuẩn bị.

Thay đổi của từng bản ghi trong [CHANGELOG.md](../CHANGELOG.md), không ghi trong `01_characters.md`.

## 2. Các bước

| # | Bước | Việc phải làm | Nơi ghi | Xong khi |
|---|---|---|---|---|
| 1 | Đề xuất | Đặt id, tên tiếng Anh, tên tiếng Việt, phe, mô tả ngắn. Có thể mở issue bằng mẫu đề xuất thẻ trên GitHub | Bảng ở `01_characters.md`, trạng thái **Đề xuất** | Thẻ có dòng trong bảng |
| 2 | Chốt luật | Trả lời các câu ở mục 3 | Mục mới trong `03_game_engine.md`; quyết định ghi vào `ROADMAP.md`, mục "Quyết định đã chốt" | Không còn điểm phải đoán |
| 3 | Viết mô tả | `name`, `short` (tối đa 90 ký tự), `skill`, `when`, `limit`, `win`; `wake` và `sleep` đi cùng nhau nếu quản trò gọi vai dậy | `content/roles.yaml` | `npm run build` không báo lỗi nội dung |
| 4 | Viết kịch bản test | Trường hợp chính, trường hợp biên, tương tác với vai khác, hoàn tác và mở lại ván | `10_test_scenarios.md` | Mỗi luật ở bước 2 có ít nhất một kịch bản |
| 5 | Vẽ thẻ | SVG `viewBox="0 0 512 512"` và PNG mặt thẻ 800×1200, cùng phong cách `07_ui.md` | `assets/roles/<id>.svg`, `assets/cards/<id>.png` | Xem được ở màn hình dọc và ngang |
| 6 | Viết code | Luật, giao diện, nội dung theo mục 4 | `src/`, `content/` | `npm run typecheck`, `lint`, `build`, `build:app` đạt |
| 7 | Kiểm tra | Chạy kịch bản của thẻ và của các vai bị ảnh hưởng trên app | Ghi mã đã chạy và kết quả thực tế | Đạt, không lỗi |
| 8 | In review | Đổi trạng thái khi code đã xong, giữ tới khi bước 7 đạt | `01_characters.md` | Người duyệt chấp nhận |
| 9 | Phát hành | Đổi trạng thái thành **Hiện tại**, cập nhật ngày, hướng dẫn chơi, số vai trong README, chuyển mục changelog | `01_characters.md`, `docs/huong-dan-choi.md`, `README.md`, `CHANGELOG.md` | Bản phát hành có thẻ |

## 3. Câu hỏi khi chốt luật

- Thức lúc nào, gọi ở vị trí nào trong đêm, có gọi giả không.
- Được chọn ai, có được chọn mình, có được bỏ qua, có được chọn lại người cũ.
- Dùng được mấy lần, mất kỹ năng khi nào.
- Bảo Vệ, Mục Sư, bình cứu tác động ra sao.
- Người chết theo, người chờ công bố, tráo vai, kế thừa, Bợm Nhậu xử lý thế nào.
- Thắng cùng ai, xét trước hay sau điều kiện thắng nào.
- Ván đã lưu trước khi có thẻ giữ nguyên kết quả khi mở lại.

## 4. Phần code

| Phần | File |
|---|---|
| Id và phe | `src/core/roles/roleIds.ts`. Giữ id trong `HIDDEN_ROLE_IDS` cho tới khi đủ luật, giao diện và nội dung |
| Luật | `src/core/`: lượt đêm ở `turns.ts`, chọn mục tiêu ở `night.ts`, chốt đêm ở `resolver.ts`, thắng thua ở `win.ts`, sự kiện và trạng thái ở `types.ts`, `reducer.ts` |
| Giao diện | `src/screens/`, `src/components/` |
| Nội dung | `content/roles.yaml`, `content/ui.yaml`, `content/log.yaml`; khóa chữ khai báo ở `src/content/schema.ts` |

Vai mới cũng phải chơi được online:
- Ghi phần khác khi chơi online vào mục "Xử lý đặc biệt khi chơi online" của `01_characters.md`, bảng ở `11_online.md` mục 3 và kịch bản ở `10_test_scenarios.md` mục 25.
- Bỏ id khỏi `HIDDEN_ROLE_IDS` thì vai hiện ở cả bản một máy lẫn bản online (`src/core/online/readyRoles.ts`).
- Phần chọn ban đêm khi chơi online nằm ở `src/core/online/` và `src/screens/online/`.
- Sửa `src/core/` thì phải đưa server phòng lên lại, theo `08_infrastructure.md`.

Luật giữ trong `src/core/` dưới dạng TypeScript thuần. Mỗi thao tác của quản trò là một event, phát lại event phải cho cùng kết quả. Quy ước mã nguồn theo `09_code_style.md`.

## 5. Tệp minh họa gửi kèm đề xuất

- Nếu có hình để dùng trên thẻ, gửi tệp `.svg` vector gốc có thể chỉnh sửa, ưu tiên `viewBox="0 0 512 512"`. Chỉ vẽ minh họa nhân vật. App dựng riêng khung, tên và nhãn phe.
- Tệp phải được vẽ bằng hình và đường vector. Ảnh PNG hoặc JPG chuyển tự động sang SVG, hay ảnh raster nhúng trong SVG, không đáp ứng yêu cầu.
- Ghi tác giả, nguồn và giấy phép sử dụng nếu lấy hình từ bên ngoài. Nếu chưa có tệp minh họa, có thể gửi mô tả hoặc bản phác để đề xuất ý tưởng.
