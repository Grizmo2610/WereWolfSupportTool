# Roadmap

## Cách làm mỗi phần nhỏ

1. **Plan:** đọc đúng tài liệu liên quan, chọn mã kịch bản trong `design/10_test_scenarios.md` để kiểm tra.
2. **Implement:** viết trong phạm vi của phần đó.
3. **Verify:** chạy kiểm tra kiểu và build, thao tác các kịch bản đã chọn trên app, xem ảnh chụp màn hình.
4. Commit, review chéo, sửa lỗi, cập nhật file này và `CHANGELOG.md`. Push sau mỗi phần lớn.

Trước mỗi phần, kiểm tra weekly usage. Còn dưới 30% thì commit phần đang dở ở trạng thái chạy được, ghi tiến độ và dừng. Khi hạn mức làm mới thì làm tiếp.

Không viết test tự động.

## Phân công

| Người làm | Việc | Người review |
|---|---|---|
| Claude Code | Luật chơi, lưu ván, store, lượt đêm, luồng giữ kín role, tích hợp | Codex |
| Codex, một phiên riêng cho hình | SVG role, mặt sau thẻ, icon | Claude Code |
| Codex, phiên khác cho code, sau khi vẽ xong | Các mục ghi **(Codex)** bên dưới | Claude Code |
| Gemini CLI | Nháp mô tả role và lời dẫn ngắn | Claude Code, đối chiếu với `03` |
| Subagent Claude Code | Hướng dẫn chơi, mẫu log, README | Claude Code |

Nếu tới mục **(Codex)** mà Codex còn đang vẽ, Claude Code làm mục khác trước hoặc nhận luôn mục đó.

## Ba luồng chạy song song

| Luồng | Phụ thuộc | Nơi lưu |
|---|---|---|
| Hình | Không | `assets/` |
| Nội dung | Không | `content/` |
| Code | Phần 1 đến 7 làm lần lượt | `src/` |

- Code không chờ hình hay nội dung. Role chưa có hình thì app hiện khung thẻ kèm tên; có file `assets/roles/<tên_role>.svg` thì app tự dùng.
- Mỗi luồng chỉ sửa thư mục của mình và commit riêng.
- `images/` chỉ chứa ảnh mẫu và ảnh demo.

## Luồng hình

- [x] Duyệt phong cách bằng Tiên Tri và Sói Đầu Đàn
- [x] Đợt 1: Dân thường, Sói, Bảo Vệ, Phù Thủy, Thợ Săn, Cupid
- [x] Đợt 2: Nữ Thợ Săn, Mục Sư, Thám Tử, Ngoại Cảm, Tiên Tri Bí Ẩn, Tiên Tri Tập Sự, Con Bạc, Bợm Nhậu
- [x] Đợt 3: Người Bị Bệnh, Khủng Bố, Con Lai, Kẻ Bị Nguyền, Nhân Bản, Bà Ngoại, Khăn Đỏ, Song Sinh
- [x] Đợt 4: Pháp Sư, Mụ Già, Hoàng Tử, Thanh Niên Cứng, Sói Con, Sói Cô Độc, Sói Ăn Chay
- [x] Đợt 5: Sói Tiên Tri, Bà Đồng, Kẻ Chán Đời, Sát Nhân Đơn Độc, Chủ Giáo Phái, Ma Cà Rồng, Kẻ Phá Rối; vẽ lại Sói Cô Độc và Sói Ăn Chay
- [x] Mặt sau thẻ, logo và thẻ Cặp đôi
- [x] Xuất PNG cho thẻ (`assets/cards/`) và các cỡ icon mà điện thoại, máy tính cần
- [x] So cả bộ cạnh nhau, sửa hình dễ nhầm với role khác

## Luồng nội dung

- [x] Mô tả ngắn, chi tiết và lời dẫn cho 38 role, có câu thay đổi theo luật đang bật
- [x] Đối chiếu từng role với `03`
- [x] Mẫu câu log và phần đọc cho làng
- [x] Hướng dẫn chơi cho quản trò và cho người chơi
- [x] README theo bản offline; mục chưa có thông tin thì để trống

## Phần 1. Dựng khung

### 1.1 Khởi tạo dự án
- [x] Tạo dự án React, Vite, TypeScript ở gốc repo, thêm Zustand, TailwindCSS và Framer Motion
- [x] Bật kiểm tra kiểu chặt, thêm lệnh `dev`, `typecheck`, `lint`, `build`
- [x] Tạo cây thư mục theo `00` mục 4

### 1.2 Nền giao diện
- [x] Token màu, cỡ chữ, khoảng cách theo `07`; chữ nhỏ nhất 14px, lời dẫn từ 20px
- [x] Đóng gói font Space Grotesk và Plus Jakarta Sans có tiếng Việt
- [x] Khung trang, nút, hộp xác nhận, nút nhấn giữ 1 giây

### 1.3 Nội dung tách khỏi code
- [x] Định dạng YAML trong `content/` cho role, lời dẫn, mẫu log và hướng dẫn
- [x] Nạp nội dung lúc build, thiếu mục hoặc sai định dạng thì báo lỗi rõ

**Xong khi:** app mở được, build sạch, trang mẫu đọc rõ ở điện thoại, tablet và máy tính.

## Phần 2. Ván cơ bản chạy từ đầu đến cuối (có bài)

### 2.1 Lõi ván
- [x] Event, reducer, phát lại, hoàn tác, ngẫu nhiên theo `seed`
- [x] Lưu IndexedDB bằng thư viện `idb` sau mỗi event, có `schemaVersion`
- [x] Store nối giao diện với lõi

### 2.2 Tạo ván
- [x] Nhập tên, số lượng role, luật chung, thời gian; kiểm tra hợp lệ
- [x] Nút bánh răng cho cài đặt riêng của từng role
- [x] **(Codex)** Kéo thả chỗ ngồi, nút lùi và tiến ghế, viền hai người ngồi cạnh

### 2.3 Đêm và ngày cơ bản
- [x] Lượt đêm, gán tên đêm 1, gọi giả, tóm tắt, **Chốt đêm**
- [x] Sói, Tiên Tri, Bảo Vệ, Phù Thủy, Dân thường
- [x] Công bố sáng, treo người, thắng của Sói và Dân
- [x] **(Codex)** Đồng hồ thảo luận
- [x] **(Codex)** Màn Log và màn Kết thúc
- [x] Hủy ván

**Kiểm tra:** A1, A3 đến A9; C1 đến C5, C16, C17, C22, C26; D1, D4, D9, D10, D14; G1, G2, G7, G8, G11; H1, H3, H12; K1, K3, K5. Phần xem lại ván đã hủy của K5 chạy ở phần 5, khi có màn Lịch sử.

## Phần 3. Không bài và giữ kín role

### 3.1 Thẻ và phát role
- [x] Chọn chế độ khi tạo ván
- [x] Lõi chia role ngẫu nhiên theo `seed`, lưu pass dạng băm
- [x] **(Codex)** Thẻ úp, giữ để xem, lật thẻ, chế độ giảm chuyển động, thẻ khi xoay ngang
- [x] Tự úp khi mất focus hoặc ẩn tab, khóa nút 300ms, màn chi tiết
- [x] Phát role lần lượt, pass tùy chọn, đặt lại pass

### 3.2 Xem lại và trang chung
- [x] Xem lại thẻ
- [x] **(Codex)** Các role trong ván
- [x] Tải lại trang, Back và Tiếp tục luôn về màn chuyển máy

**Kiểm tra:** A2; B1 đến B15, trừ B11 phần xem role mới và B13, để sang phần 4.

## Phần 4. Đủ role và luật

### 4.1 Role ban đêm còn lại
- [x] Các role soi, Mục Sư, Nữ Thợ Săn, Sát Nhân, Con Bạc, Pháp Sư, Mụ Già, Khăn Đỏ, Thám Tử
- [x] Các loại Sói, Thanh Niên Cứng, Người Bị Bệnh
- [x] Kiểm tra trên app và trên lõi: phần C và D còn lại, K2

### 4.2 Chết dây chuyền và chờ công bố
- [x] Cupid, Thợ Săn, Khủng Bố, hàng xóm theo vòng ghế, nhãn **Chờ công bố**
- [x] Kiểm tra trên app và trên lõi: phần E, B13

### 4.3 Đổi role giữa ván
- [x] Kẻ Bị Nguyền, Tiên Tri Tập Sự, Bà Đồng, Nhân Bản, Kẻ Phá Rối, Bợm Nhậu
- [x] Cho xem role mới, lượt một lần của Thợ Săn, Cupid và Nhân Bản
- [x] Kiểm tra trên app và trên lõi: phần F, B11

### 4.4 Ban ngày và thắng thua còn lại
- [x] Hoàng Tử, Sói Con, Kẻ Chán Đời, Song Sinh, Cặp đôi, Chủ Giáo Phái, Sói Cô Độc, Sát Nhân
- [x] Ma Cà Rồng: viết code và để ẩn; chưa có điều kiện thắng nên chỉ kiểm tra được là không xuất hiện trong ván
- [x] Kiểm tra trên app và trên lõi: phần G và H còn lại, trừ H17 để sang phần 5

## Phần 5. Hoàn thiện

### 5.1 Lịch sử và ván đã xong
- [x] **(Codex)** Danh sách ván, xem log, xóa từng ván
- [x] Kiểm tra: H17, K6

### 5.2 Hiệu ứng và bố cục
- [x] **(Codex)** Chuyển đêm và ngày, đốm ma trơi, chế độ giảm chuyển động
- [x] **(Codex)** Vòng ghế trên máy tính

### 5.3 Chạy offline
- [x] Cài lên màn hình chính, lưu sẵn toàn bộ tài nguyên, hỏi trước khi cập nhật
- [x] Kiểm tra trên bản build: K3, K4

## Phần 6. Kiểm tra toàn bộ

### 6.1 Luật và luồng
- [x] Chạy lại đủ 150 kịch bản, ghi kết quả từng mã ([bảng kết quả](docs/ket-qua-kiem-tra.md))
- [x] Sửa lỗi, chạy lại mã lỗi và các mã liên quan

### 6.2 Kiểm tra bằng mắt
- [x] Chụp mọi màn ở điện thoại dọc nhỏ và thường, điện thoại ngang, tablet, máy tính
- [x] Xem từng ảnh: chữ đè nhau, bị cắt, quá nhỏ, khó đọc trên nền, bố cục lệch, nút bị che
- [x] Thử tên dài, 24 người, mô tả dài nhất và cỡ chữ hệ thống lớn

### 6.3 Góp ý của Hazel ngày 29/12
- [x] Xếp chỗ: bỏ vòng ghế, dùng lưới ở mọi cỡ máy, kéo được ngay
- [x] Bảng người chơi: thẻ úp, bấm mới lật ra role
- [x] Cài skill `emil-design-eng` và `gestures`, làm mềm ngăn kéo, hộp xác nhận, bánh răng và lật thẻ
- [x] Nút bật tắt hiệu ứng trong app
- [x] Sửa lỗi kéo một người xong không kéo được nữa

## Phần 7. Đưa lên mạng
- [x] Triển khai lên Cloudflare Pages, nối với nhánh `main`: https://werewolfsupporttool.pages.dev
- [x] Chạy thử trên bản mạng: A1–A9, A11, B16, chơi trọn ván khi tắt mạng
- [ ] Cài thử trên điện thoại thật, chơi một ván khi tắt mạng
- [x] Ghi phiên bản 0.1.0 và ngày phát hành vào `CHANGELOG.md`
