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

### 6.4 Kiểm tra lại bản web 0.1.3 ngày 31/12

- Đạt trên Chromium ở các lượt đã chạy: A1–A6, B6–B7, N1, V2, V4–V5, W1–W2, J3–J5 và W17. Trang chủ hiển thị 0.1.3 theo T4, công tắc hiệu ứng dùng được bằng phím cách và giữ lựa chọn sau khi tải lại theo V1. `typecheck`, `lint` và `build` thành công.
- V3 lỗi khi cuộn danh sách mục tiêu ở 320 × 640 và 844 × 390. Ô mục tiêu đổi viền, Log và Bảng điều khiển mở được, thanh xác nhận vẫn thấy, nhưng thanh trên cuộn khỏi màn hình.
- A9 và F17 còn nhắc tùy chọn thông báo của Kẻ Phá Rối. Theo luật hiện hành, tùy chọn chỉ áp dụng với ván lưu cũ. Với ván mới đã thử, app không báo công khai sáng 1, báo riêng Bình và Hà đầu đêm 2, rồi Hà soi Dũng ra Sói.
- Đợt này kiểm tra một phần bộ kịch bản. Chưa kiểm tra APK, máy thật hoặc nâng cấp ván lưu từ bản cũ.

## Phần 7. Đưa lên mạng
- [x] Triển khai lên Cloudflare Pages, nối với nhánh `main`: https://werewolfsupporttool.pages.dev
- [x] Chạy thử trên bản mạng: A1–A9, A11, B16, chơi trọn ván khi tắt mạng
- [ ] Cài thử trên điện thoại thật, chơi một ván khi tắt mạng
- [x] Ghi phiên bản 0.1.0 và ngày phát hành vào `CHANGELOG.md`

## Phần 8. Góp ý cho bản demo

Bản 0.1.0 là bản demo ý tưởng. Phần này mở khi Hazel có danh sách điểm muốn sửa; các phần 9 đến 11 không phải chờ.

- [x] Chuyển ô tên bằng phím Tiếp/Enter, đổi tùy chọn sang công tắc và gộp số vai với cảnh báo.
- [x] Dời mô tả chi tiết ra khỏi lượt phát thẻ. Thêm tùy chọn mật khẩu theo ván, mặc định tắt.
- [ ] Chạy các thao tác mới trên APK Android, gồm phím Tiếp của bàn phím mềm.
- [x] Hiện tên, ghế và vai ở đầu lượt. Chặn tự soi và tự ném bình độc. Hiện diễn biến đổi vai ở cuối ván.
- [x] Thêm nút giải thích bật/tắt trong phần cài đặt vai.
- [x] Áp dụng đổi vai đầu đêm tiếp theo và báo riêng cho người nhận vai.
- [ ] Kiểm tra giải thích, ràng buộc mục tiêu, màn đầu lượt và diễn biến đổi vai trên APK Android.
- [x] Chốt luật vết cắn của Thanh Niên Cứng và thứ tự đổi vai đầu đêm, cập nhật đặc tả, thẻ và kịch bản.
- [x] Sửa app theo luật vết cắn và thứ tự đổi vai mới, giữ nguyên kết quả của ván cũ.
- [x] Thao tác trên bản web: Q2, Q3, Q4, Q9, Q12, Q16, Q18, Q23–Q28 và ghi chú ở Q32. Các tình huống khác mới kiểm bằng script.
- [x] Reviewer kiểm tra luật vết cắn và thứ tự đổi vai.
- [ ] Chạy Q1–Q32 cùng N4, P3 trên APK Android.
- [x] Đổi luật Sói Con: chết thì đêm kế tiếp đàn Sói được cắn 2 người. Khi lộ role thì có thể chọn làng treo 2 người.
- [x] Thao tác trên bản web: R1–R3, R5–R12. R4 mới kiểm bằng script.
- [ ] Chạy R1–R12 trên APK Android.
- [x] Hazel cài APK trên điện thoại và xác nhận dùng được (2026-12-30). Chưa chạy từng kịch bản.
- [x] Nâng phiên bản lên 0.1.1, ghi ngày phát hành vào `CHANGELOG.md`, đưa lên `main`.

## Phần 9. App Android mở được

### 9.1 Chuẩn bị máy
- [ ] Android Studio, Android SDK 37, Gradle và máy ảo đặt ở ổ E
- [ ] Một máy ảo Android 8 và một máy ảo Android mới nhất

### 9.2 Thêm Capacitor
- [x] Cài Capacitor 9, cấu hình, thư mục `android/`, lệnh `npm run build:app`
- [x] Bản build app bỏ service worker, bản web giữ nguyên
- [x] `src/platform/` có nhánh cho web và cho app
- [x] Icon, màn mở đầu và tên app từ logo
- [x] Yêu cầu WebView 111 và có trang hướng dẫn cập nhật

### 9.3 Kiểm tra nền tảng
- [ ] Lưu ván, pass, font, hình SVG và hiệu ứng chạy đúng trong app
- [ ] Bản web vẫn chạy đúng K3, K4

## Phần 10. Chạy đúng như một app điện thoại

### 10.1 Giữ kín role
- [ ] Che nội dung trong danh sách app gần đây, chặn chụp màn hình khi người chơi cầm máy hoặc có thẻ đang mở
- [ ] Úp thẻ khi có cuộc gọi, kéo thanh thông báo, chuyển app hoặc khóa máy
- [ ] App bị đóng rồi mở lại thì về màn khóa

### 10.2 Nút và cử chỉ Back
- [ ] Back theo từng màn như `04_flow` mục 8

### 10.3 Lưu ván an toàn
- [ ] Bản sao trong vùng file riêng của app, khôi phục khi IndexedDB trống hoặc cũ hơn
- [ ] Thử đóng app giữa lúc lưu và cài đè phiên bản mới

### 10.4 Màn hình và cảm giác bấm
- [ ] Giữ màn hình sáng khi có ván đang chơi, rung khi hết giờ thảo luận
- [ ] Tai thỏ, thanh hệ thống và bàn phím không che nút hay chữ
- [ ] Màn dọc, ngang, máy tính bảng, cỡ chữ hệ thống lớn

**Kiểm tra:** L1 đến L10.

## Phần 11. Xuất APK và thử máy thật

### 11.1 Kịch bản và tài liệu
- [x] Kịch bản cho app: `10_test_scenarios.md` mục 12
- [ ] Bổ sung Capacitor vào `00`, `04`, `05`, `08`, README và hướng dẫn cài
- [x] Viết hướng dẫn tải và cài APK thử từ GitHub Actions

### 11.2 Kiểm tra trên máy ảo và xuất APK
- [x] Thêm workflow tạo APK thử và kịch bản kiểm tra trên máy ảo API 35 và 26
- [x] Cập nhật cách kiểm tra Back và trang cập nhật WebView, thêm chẩn đoán vào chú thích GitHub Actions
- [ ] Chạy nhóm A, B, K và L trên hai máy ảo
- [ ] Khóa ký app, không đưa lên git
- [ ] APK 0.2.0 đã ký, cài thử đúng file đó

### 11.3 Hazel thử trên điện thoại
- [ ] Đưa APK lên GitHub Releases, đánh dấu bản thử
- [ ] Chơi một ván khi tắt mạng
- [ ] Sửa lỗi gặp phải, xuất APK cài đè được

2026-12-29: nhánh `android-app` build APK debug trên GitHub (run 52463822786), kịch bản máy ảo Android 35 và 26 đạt. Còn lại: thử trên điện thoại thật (bước 6), khóa ký và phát hành 0.2.0 (bước 7).

2026-12-30: APK debug của commit `e1ad379` (run 52673594892) build xong, kịch bản máy ảo Android 35 và 26 đạt. Cùng ngày, Hazel xác nhận APK dùng được trên điện thoại. Phiên bản nâng lên 0.1.1.

## Nền làng vùng núi

- [x] Duyệt mẫu Trang chủ cho điện thoại dọc, điện thoại ngang và máy tính.
- [x] Tích hợp hai tranh SVG cho màn dọc và ngang. Tranh phủ kín màn hình, kể cả sau các nút.
- [x] Kiểm tra trên web ở 320×568, 390×844, 844×390 và 1440×900. PWA tải được cả hai SVG khi tắt mạng. Bản tài nguyên Android đã build và đồng bộ.
- [x] Mở rộng cảnh làng sang Tạo ván, quản trò, truyền máy, kết quả và Lịch sử. Thêm sắc độ ngày và đêm cho màn quản trò.
- [x] Chạy U1–U4 trên web. Bản PWA mở lại đúng lượt khi tắt mạng và hiển thị cả hai hướng. Bản tài nguyên Android đã build và đồng bộ.
- [x] Chỉnh màu nút, công tắc và thanh thao tác theo cảnh làng và khung thẻ.
- [x] Chạy V1–V5 trên web, kiểm tra khung dọc 320×568 và 390×844, ngang 844×390 và máy tính 1440×900.
- [x] Cập nhật ảnh bảng quản trò trong README.

## Bảy vai bổ sung

- [x] Ghi tên đề xuất, phe, kỹ năng và tương tác với luật hiện tại trong `design/01_characters.md` và `design/03_game_engine.md`.
- [x] Chốt số phát bắn trong một ngày, cách chọn nhóm của Người Đọc Dấu và cách tìm Sói bên trái Vệ Binh.
- [x] Thêm minh họa vector và đủ bảy mặt thẻ vào tài liệu Nhân vật.
- [x] Cập nhật bảng Nhân vật theo mẫu sáu cột, ghi ngày cập nhật và trạng thái.
- [ ] Triển khai kỹ năng trong app theo kịch bản S1–S14 khi tiếp tục phần luật chơi.

## Nhận góp ý

- [x] Thêm mẫu GitHub cho lỗi, tính năng và thẻ nhân vật mới. Trỏ liên kết từ Trang chủ và README đến mẫu tương ứng.

## Bản 0.1.2: bảy vai mới

Kế hoạch được Hazel duyệt ngày 30/12/2026. Luật bổ sung ở `design/03_game_engine.md` mục 19, kịch bản ở `design/10_test_scenarios.md` mục 20–21. Subagent Luật giữ `src/core/`, Codex (có subagent quản lý) giữ giao diện, subagent Nội dung giữ chữ và tài liệu.

- [x] Đợt 0: khai báo bảy vai (đang ẩn), chữ cho bảy vai, phiên bản 0.1.2 ở chân Trang chủ, tên cài đặt Werewolf.
- [x] Đợt 1: Người Đọc Dấu, Sói Cuồng Săn. S1, S2, S11, T3 đạt trên bản web; S36 đạt sau khi sửa.
- [x] Đợt 2: Vệ Binh Gươm Mẻ, Người Thế Thân. S4–S8, S15–S21, S26, S27, S33–S36 đạt trên bản web.
- [x] Đợt 3: Sói Bạc. S12a, S12b, S22–S25, S29–S32, S41–S45 đạt trên bản web.
- [x] Đợt 4: Xạ Thủ Lĩnh Thưởng, Người Nhặt Di Vật. S3, S9a–S9f, S10, S14, S28 đạt trên bản web.
- [x] Đợt 5: thẻ PNG và tài liệu. S13, một ván 12 người đủ bảy vai, mở lại ván cũ và chơi khi tắt mạng đạt trên bản web.
- [ ] Đưa lên mạng, build APK 0.1.2 và thử trên điện thoại thật (chờ Hazel cho push).

### Quyết định đã chốt (không hỏi lại)

Cách làm:
- Subagent làm song song với Codex. Phiên chính chỉ giao việc, xem diff, commit và báo cáo. Chưa push khi Hazel chưa cho phép.
- Review là chạy kịch bản test trên app, đạt và không lỗi. Code xong thì thẻ chuyển sang In review.
- App hiện 0.1.2 để test. `CHANGELOG.md` ghi ở mục "Chưa phát hành", chưa đổi số phiên bản.
- Tên Werewolf dùng cho tên cài đặt và file APK. Tiêu đề trong app giữ "Ma Sói".

Người Đọc Dấu, Sói Cuồng Săn, Vệ Binh Gươm Mẻ:
- Theo mục 18 của `design/03_game_engine.md`. Sói Cuồng Săn dùng một lần mỗi ván, chỉ chọn số người thường thì chưa mất kỹ năng.

Người Thế Thân:
- Chỉ có tác dụng ban đêm. Treo và phát bắn của Xạ Thủ ban ngày không được thay.
- Trong đêm, mọi thứ xảy ra với người được chọn chuyển sang Thế Thân: cắn, độc, giết, hóa Sói, chết chậm, cấm nói, chiêu mộ, tráo vai, dấu Thợ Săn, Khủng Bố nổ. Thế Thân nhận hết mọi đòn. Ngoại lệ: người được chọn chết theo người yêu thì vẫn chết.
- Người được chọn được bảo vệ hoặc được cứu thì đòn không có tác dụng, không ai chết. Che hoặc cứu Thế Thân thì không chặn được đòn chuyển sang.
- Đòn nhắm vào chính Thế Thân (Sói, Sát Nhân, độc...) không giết được Thế Thân, vì đang thay cho người khác. Đêm Thế Thân bỏ qua thì bị nhắm như người thường.
- Kỹ năng kích hoạt khi chết (Thợ Săn, Khủng Bố, Sói Con...) chỉ tính theo người thực sự chết.
- Được bỏ qua. Không được chọn lại người của đêm trước.
- Tiên Tri soi vẫn ra người được chọn.

Sói Bạc:
- Thức và chọn riêng vào đêm chẵn, cắn được cả Sói. Đòn này tính như đòn cắn của Sói; Sói đang bệnh thì không săn riêng.
- Phe Sói đạt điều kiện thắng thì ván kết thúc như thường, Sói Bạc thua. Sói Bạc chỉ thắng khi là người sống duy nhất.

Người Nhặt Di Vật:
- Không công khai vai. Đầu đêm được gọi riêng để nhận vai của người bị treo chết, dùng vai đó ngay đêm ấy. Lượt treo vẫn xét thắng theo vai cũ.
- Gọi giả mỗi đêm từ đêm 2, kể cả khi không có gì để nhận hoặc đã chết. Bỏ qua chỉ mất lượt đó. Ngày treo 2 người thì được chọn một.

Mặc định đã chọn, chỉ đổi khi Hazel yêu cầu:
- Sói Bạc là Sói duy nhất còn sống thì chưa tính phe Sói thắng, ván tiếp tục đến khi Sói Bạc chết hoặc còn một mình.
- Người Nhặt Di Vật nhận vai tại thời điểm bị treo, kỹ năng như mới.
- Xạ Thủ bị cấm nói hoặc cấm vote vẫn được bắn. Bắn chết Kẻ Chán Đời không làm vai đó thắng. Người chết theo phát bắn được công bố sáng hôm sau.
- Người được chọn là Kẻ Bị Nguyền hoặc Thanh Niên Cứng thì tính kết quả theo vai đó rồi áp dụng lên Thế Thân. Con Bạc trúng người được chọn thì xét Sói theo người được chọn, cái chết chuyển sang Thế Thân.
- Dấu Thợ Săn hoặc Khủng Bố nổ trúng chính Thế Thân vẫn có tác dụng, vì không phải đòn nhắm vào.
- Bợm Nhậu tỉnh rượu không nhận bảy vai mới. Cặp đôi, Sát Nhân và Chủ Giáo Phái được xét thắng trước Sói Bạc.
- Đòn không gây chết nhắm vào chính Thế Thân (ví dụ Sói Đầu Đàn hóa Sói) cũng không có tác dụng trong đêm Thế Thân đang thay cho người khác.
- Cấm nói, cấm vote, chiêu mộ hoặc tráo vai nhắm vào chính Thế Thân cũng không có tác dụng trong đêm đang thay. Dấu Thợ Săn đã chuyển sang Thế Thân thì giữ ở đó các đêm sau. Vết thương chờ chết từ đêm trước của người được chọn không chuyển.
- Vệ Binh Gươm Mẻ chỉ để lại vết thương khi thực sự chết vì đòn cắn của Sói. Đòn săn riêng của Sói Bạc tính như đòn cắn nên cũng để lại vết thương. Sói đang có vết thương thì không bị tính lại.
- Sói Bạc vẫn săn được khi đàn bỏ qua lượt cắn. Phù Thủy được báo cả người Sói Bạc cắn. Sói Đầu Đàn hóa Sói đúng người Sói Bạc cũng cắn thì người đó chết, kỹ năng vẫn mất. Sói Con chết vì Sói Bạc vẫn cho đàn cắn 2 người đêm sau.
- Người Nhặt Di Vật thấy vai của người bị treo trước khi chọn nhận hay bỏ qua, kể cả khi tắt "Lộ role khi chết". Người Nhặt Di Vật trong cặp do Cupid ghép thì không nhận được vai, quản trò gọi giả.
- Xạ Thủ Lĩnh Thưởng bắn trượt thì chỉ quản trò thấy người bắn đã thành Dân thường, app không đọc cho cả làng. Phát bắn giết được Hoàng Tử.
- Xạ Thủ Lĩnh Thưởng đã chết nhưng chưa công bố thì không bắn được, quản trò từ chối ra hiệu.

## Mười ba vai mới, Ngoại Cảm và luật kết thúc ván

Hazel duyệt luật ngày 31/12/2026. Luật chi tiết từng vai ở [bản đề xuất](https://claude.ai/artifact/DrjSHYTMTDkNhKakKiur5J), Đợt 0 chép vào `design/`. Kế hoạch dưới đây chờ Hazel duyệt rồi mới làm.

### Luồng và người làm

| Luồng | Người làm | Phạm vi file | Khi Codex hết hạn mức |
|---|---|---|---|
| Hình | Codex, có subagent quản lý | `assets/roles/`, `assets/cards/` | Dừng chờ, app dùng hình tạm |
| Luật | Subagent Claude | `src/core/` | Làm tiếp |
| Giao diện | Subagent Claude, chia cho Codex khi còn hạn mức | `src/screens/`, `src/components/` | Claude làm hết |
| Nội dung | Subagent Claude | `content/`, `design/`, `docs/` | Làm tiếp |

- Codex ưu tiên vẽ. Còn dưới 10% hạn mức thì chỉ dừng luồng Hình. Có hạn mức trở lại thì vẽ trước, phần còn lại nhận việc giao diện, chạy nhiều phiên cùng lúc, mỗi phiên giữ một nhóm file riêng.
- Hình tạm: vai chưa có SVG thì app mượn hình của một vai có sẵn, khai báo ở `src/content/roleArt.ts`. Có `assets/roles/<id>.svg` thì app tự dùng hình thật. Còn hình tạm thì thẻ chưa chuyển sang Hiện tại.
- Code xong hết các đợt rồi mới chạy kịch bản. Mỗi đợt chỉ cần `typecheck`, `lint`, `build` đạt rồi commit.

### Các đợt

- [x] Đợt 0, chuẩn bị: commit riêng phần cảnh làng và màu nút đang để trong máy. Ghi luật vào `design/01`, `design/03`, kịch bản vào `design/10`. Khai báo 13 id đang ẩn, chữ cho 13 vai, hình tạm, cài đặt chọn mức, phiên bản 0.1.3.
- [x] Đợt 1, luật chung: ván tiếp tục khi còn phe thứ ba, kết quả "Không ai thắng", tùy chọn Sói không cắn được Sát Nhân, Ngoại Cảm ba lựa chọn, tách "là Sói" với "thắng cùng Sói". Ván đã lưu giữ luật cũ.
- [x] Đợt 2, vai ban đêm: Kẻ Phản Bội, Nanh Sói, Sói Huấn Luyện, Tiên Tri Hào Quang, Ông Già, Du Côn.
- [x] Đợt 3, vai ban ngày: Thị Trưởng, Kẻ Thế Tội, Gọi Hồn, Hồn Ma.
- [x] Đợt 4, vai đụng nhiều luật: Thầy Tu, Kẻ Phóng Hỏa, Người Thuần Hóa.
- [x] Đợt 5, kiểm tra: đọc chéo từng dòng luật thắng thua, Thầy Tu và Kẻ Phóng Hỏa. Chạy kịch bản của 13 vai, các vai bị ảnh hưởng, mở lại ván cũ và chơi khi tắt mạng. Sửa lỗi, chạy lại phần đã sửa.
- [x] Đợt 6, hoàn tất: hướng dẫn chơi, README, `CHANGELOG.md`, thẻ chuyển sang In review. Push khi Hazel cho phép.

Luồng Hình, song song từ Đợt 0 khi Codex có hạn mức:
- [x] Hình đợt 1: Hồn Ma, Kẻ Phóng Hỏa, Nanh Sói, Sói Huấn Luyện, Thị Trưởng.
- [x] Hình đợt 2: Thầy Tu, Gọi Hồn, Tiên Tri Hào Quang, Du Côn.
- [x] Hình đợt 3: Kẻ Phản Bội, Ông Già, Kẻ Thế Tội, Người Thuần Hóa.
- [x] Xuất 13 thẻ PNG, so cả bộ, sửa hình dễ nhầm (Thầy Tu với Mục Sư, Gọi Hồn với Bà Đồng, Nanh Sói với các Sói khác).

Kết quả (31/12/2026): 13 vai đã code, review, vẽ và chạy kịch bản; thẻ ở trạng thái In review. Kịch bản mục 24 đạt, trừ J19 không thể xảy ra; các mục cũ đã chạy lại. Chưa chạy: mục chỉ dành cho APK, Q24, F17, R12, máy thật.

2026-12-31: Hazel cho phép đưa lên mạng. Ghi mục 0.1.3 trong `CHANGELOG.md`, chuyển thẻ sang Hiện tại, đẩy `main` và build APK 0.1.3.

### Quyết định đã chốt (không hỏi lại)

- Du Côn: thắng riêng và kết thúc ván ngay khi hai mục tiêu đã chết mà Du Côn còn sống. Khi Du Côn còn sống, ván chưa kết thúc cho Dân hay Sói.
- Hồn Ma: mỗi ngày đưa ra 1 chữ cái, 1 chữ số hoặc 1 icon. Cấm nói thẳng tên người hoặc số ghế.
- Gọi Hồn: người chết phải nói thật. Hỏi được cả Hồn Ma.
- Người Thuần Hóa: gặp Bà Đồng thì bỏ qua, tìm con Sói kế tiếp theo hướng đã chọn.
- Kẻ Phản Bội: vẫn là Dân, tính vào số Dân khi so với số Sói. Giúp Sói và thắng cùng Sói.
- Thầy Tu và Mục Sư là hai vai khác nhau, giữ cả hai. Thầy Tu chọn 1 người vào một đêm bất kỳ, sau đó không đổi được.
- Ngoại Cảm: cài đặt ba lựa chọn "Tính mọi phe" (mặc định), "Phe hiện tại", "Phe ban đầu".
- Nanh Sói: thức lại khi không còn con Sói nào khác biết cắn.
- Kẻ Thế Tội: mức tối thiểu là tổng số người bỏ phiếu. Ví dụ mức 4 mà chỉ có 2 người bỏ phiếu thì hòa phiếu không ai chết.
- Thị Trưởng tự cứu mình được.
- Số Sói bằng hoặc hơn số người còn lại mà còn phe thứ ba (Sát Nhân, Kẻ Phóng Hỏa...) thì ván vẫn tiếp tục, đến khi chỉ còn Sói và phe thứ ba.
- Thêm tùy chọn bật/tắt "Sát Nhân không thể bị Sói cắn".
- Chỉ còn Sói và Sát Nhân: còn từ 2 Sói thì ván chạy tiếp, còn 1 Sói thì Sát Nhân thắng, Sát Nhân chết thì Sói thắng.
- Tùy chọn "Sát Nhân không thể bị Sói cắn" mặc định tắt. Khi bật, Sói vẫn chỉ được Sát Nhân nhưng đòn cắn không có tác dụng. Không áp dụng cho Kẻ Phóng Hỏa.
- Review: chạy kịch bản trên app đạt và không lỗi. Đọc chéo từng dòng cho luật thắng thua, Thầy Tu và Kẻ Phóng Hỏa.
- Codex ưu tiên vẽ. Hết hạn mức thì luồng vẽ chờ, app dùng hình tạm, Claude vẫn làm các phần khác.

## Bản 0.2.1: chơi online, menu và cài đặt

**Hazel duyệt ngày 31/12/2026. Đã có trên trang chính, chưa phát hành bản 0.2.1.** Thiết kế chi tiết ở [plan chơi online](https://claude.ai/artifact/Tyw6sUeTd9JLQcaz5qh8nA). Chế độ một máy và chơi khi tắt mạng giữ nguyên.

Công nghệ đề xuất: web vẫn ở Cloudflare Pages, thêm một Worker trong `server/`, mỗi phòng là một Durable Object, dùng chung luật ở `src/core/`.

### Các phần

- [x] Phần 0, tài liệu: `design/11_online.md`, kịch bản online trong `design/10`, luật online cho đủ 57 vai.
- [x] Phần 0b, Hoàng Tử bản một máy: đã lộ vai thì không bị bỏ phiếu nữa. Ván đã lưu giữ luật cũ.
- [x] Phần 0c, menu: màn Luật chơi, Album thẻ, Cài đặt. Dùng được khi tắt mạng.
- [x] Phần 1, phòng chờ (đã thử trên trình duyệt với server chạy tại máy, chưa thử điện thoại thật và 4G): tạo và vào phòng, tên, mật khẩu, avatar, chat chung, tự nối lại, công cụ người chơi thử.
- [x] Phần 2, bộ dẫn ván: đã chơi trọn một ván 6 người với 5 vai cơ bản trên trình duyệt và Worker cục bộ.
- [x] Phần 3, các vai ban đêm còn lại: đã nối bộ luật vào server và bảng chọn; kiểm tra riêng từng vai tiếp tục ở Phần 7.
- [x] Phần 4, vai ban ngày, chat người chết, Gọi Hồn, Hồn Ma: đã nối vào màn chơi và các kênh; kiểm tra riêng từng vai tiếp tục ở Phần 7.
- [x] Phần 5, trở lại phòng, chuyển chủ phòng, tạm dừng, vào xem giữa ván: đã thử qua WebSocket với Worker cục bộ.
- [ ] Phần 6, bố cục điện thoại và máy tính: đã thử khung 320–1440 px với 4 và 24 người; còn điện thoại thật, APK và 4G.
- [ ] Phần 7, chạy lại toàn bộ kịch bản và phát hành 0.2.1.

Hình: 12 avatar mẫu đã có trong app.

### Còn lại trước khi phát hành 0.2.1

- [ ] Thử trên điện thoại thật, 4G và bàn phím thật. Tìm nguyên nhân kết nối thỉnh thoảng khựng khoảng 8 giây.
- [ ] Chạy ON24, ON75, ON94 và phần còn thiếu của ON4, ON21, ON25, ON77, ON93, ON102.
- [ ] Thử trên giao diện mới: Thị Trưởng, Người Nhặt Di Vật, đêm được cắn 2 người, hai người cùng vai.
- [ ] Build APK có chơi online và thử. APK 0.1.3 hiện chưa có.
- [ ] Nâng số phiên bản, gắn tag và phát hành. Chờ Hazel duyệt.

Lỗi đã soát ra, chưa sửa, chờ Hazel chọn:

- [ ] Bấm Back, Escape hoặc nút quay lại thì rời màn chơi mà không hỏi. Chỗ ngồi vẫn giữ.
- [ ] Bỏ chốt trong 2 giây sau khi đêm đóng sớm thì đêm mở lại.
- [ ] Chủ Giáo Phái chọn lại người đã theo mình thì bị báo thất bại, trong khi `design/01` ghi là báo thành công.
- [ ] Máy chỉ đọc chat có thể bị ngắt rồi nối lại khi phòng nhắn nhiều.
- [ ] Đồng hồ có thể lệch sau khi máy ngủ.
- [ ] Vắng mặt từ ván trước tới khi ván sau đã bắt đầu thì chat còn tin của ván cũ.
- [ ] Đổi kênh chat thì mất tin đang gõ.
- [ ] Server khởi động lại lúc đang lỗi lưu thì chờ chủ phòng bấm **Thử lưu lại**, trong khi `design/11` ghi là tự tính lại.
- [ ] Đang chơi thì không có nút **Rời phòng**, chỉ có ở phòng chờ.
- [ ] Khi chơi online, app không giữ sáng màn hình, không có âm báo hay rung khi đổi bước.
- [ ] Phòng đủ người chơi thì người mới không có nút vào xem.
- [ ] Còn chữ tiếng Việt viết thẳng trong mã, chưa đưa vào `content/ui.yaml`.
- [ ] Vài lỗi kiểm tra dữ liệu và giới hạn kết nối ở server.

Chờ Hazel quyết: người vào xem đang đọc được chat của người chết. Luật chơi trong app chưa có mục chơi online.

### Tiến độ lúc tạm dừng ngày 31/12/2026

Ghi lại thời điểm tạm dừng. Các việc trong mục này đã làm tiếp ở mục sau.

- **Phần 0, 0b, 0c, 1:** xong, đã commit và đẩy lên nhánh `online-v0.2.1`. Phần 1 chưa thử điện thoại thật, 4G và APK.
- **Phần 2, 3, 4, phần luật:** `src/core/online/` đã commit, có luật cho đủ 57 vai. Lượt soát tìm ra 10 lỗi. Bản sửa đang nằm trong thư mục làm việc, chưa commit, chưa thử xong và chưa soát lại.
- **Phần 2, nối luật vào server:** chưa có thay đổi nào trong `server/` và `src/online/`.
- **Server phòng:** soát lại 14 lỗi thì 9 lỗi đã hết, 5 lỗi mới sửa một phần, có thêm vài lỗi mới. Chưa sửa.
- **Màn chơi, Phần 5, 6, 7:** chưa làm.

Bước tiếp theo, theo thứ tự:

1. Hoàn tất bản sửa 10 lỗi luật, chạy lại các phép thử (gồm so 800 ván một máy trước và sau), soát lại rồi commit.
2. Sửa phần còn lại của server: lưu đúng khóa khi mạng chậm, trả đúng lượt thử mã phòng, khách chưa vào không đẩy khách khác ra, chia nhỏ lịch sử chat, cập nhật khi phòng tạm không có chủ, làm mới hạn 7 ngày khi đang mở phòng.
3. Nối luật vào server, cho người chơi thử chơi trọn ván qua kết nối thật, soát lại.
4. Làm cài đặt phòng, màn chơi và chat trong ván cho điện thoại và máy tính.

Chi tiết từng lỗi nằm trong file cục bộ `review-online.local.md`, không đưa lên GitHub.

### Tiếp tục sau khi hạn mức làm mới ngày 31/12/2026

- So sánh 800 ván một máy trước và sau khi sửa core. 45.138 bước tạo cùng trạng thái và chuỗi event trên hai bản.
- Ván online đầu tiên chơi trọn trên sáu trình duyệt, gồm Dân thường, Sói, Tiên Tri, Bảo Vệ và Phù Thủy. Tin kênh Sói chỉ tới đàn. Bỏ phiếu treo Sói và cả phòng thấy Dân làng thắng.
- Kiểm tra thêm với Worker cục bộ: ON2 lấy lại ghế và đổi khóa; ON4, ON18, ON20 kiểm tra dữ liệu theo từng kênh và người xem; ON19 giới hạn gợi ý Hồn Ma; ON21 mở lại đúng ghế; ON26 khóa chat theo buổi; ON92 ép hỏng lần lưu và năm lần thử, sau đó bấm thử lại và chỉ nhận một kết quả. Chuyển chủ phòng tay và xếp người xem vào ván mới đã chạy được. Lịch sử 240 tin được tải đủ sau khi nối lại.
- ON22 đạt qua WebSocket: mất kết nối quá nửa bàn thì tạm dừng sau khoảng 10 giây. Quyền chủ phòng chuyển sau khoảng 120 giây. Chủ cũ quay lại giữ ghế của mình, và chủ mới cho chạy tiếp khi đủ người.
- ON23 chạy biến thể đêm 1: đã khóa một lựa chọn, tạm dừng và khởi động lại Worker. Cùng ván, cùng bước, thời gian còn lại và lựa chọn đều khôi phục. Chủ phòng cho chạy tiếp được.
- ON27 đã thử bản build với mạng tắt: mở Luật chơi, Album thẻ và Cài đặt; Album có 57 vai, Ma Cà Rồng vẫn ẩn, lựa chọn hiệu ứng giữ sau khi tải lại.
- Kiểm tra thêm trên core: ON3, ON7, ON10–ON17 và 10 lỗi đã ghi trong lượt soát luật, gồm lỗi đang tính đêm, kết quả nhắm nhầm Người Thế Thân và phản hồi của Xạ Thủ đang chờ công bố chết.
- ON25 chạy bằng `npm run players:batch`. Cả 50 ván kết thúc trong giới hạn 40 vòng, bao phủ 57 vai và không có event luật bị từ chối. Bộ chạy này kiểm tra core theo đồng hồ mô phỏng. Các ván thử trên trình duyệt và WebSocket dùng Worker cục bộ.
- Kiểm tra nâng cấp với schema SQLite của phòng cũ: giữ phòng, ghế, khóa và tin nhắn. Chạy lại bước nâng cấp lần hai vẫn đọc được dữ liệu.
- Phần 7 còn chạy các kịch bản chưa thử, kiểm tra thiết bị thật và phát hành. Nhánh thử có thể đẩy lên GitHub theo quyền đã cấp. Bản phát hành và tag chờ Hazel duyệt.
- 31/12/2026: Hazel cho đưa bản online lên trang chính và dùng địa chỉ `werewolf-room.hoangtuantu893.workers.dev`. Server chạy trên Cloudflare Workers, cách đưa lên và nơi đặt địa chỉ ghi trong `design/08_infrastructure.md`, mục "Server phòng online".
- Đã chơi trọn hai ván 6 người trên trang thử với server thật, mỗi người một trình duyệt: chat, ban đêm, bầu treo Sói, tải lại trang giữa đêm, vào lại ghế trên máy khác bằng mật khẩu. Còn điện thoại thật, 4G và APK.
- Trang chính đã có Chơi online: chơi trọn một ván 6 người, ván một máy đã lưu từ bản trước vẫn mở được, tạo được ván một máy mới. Khi thử từ một máy, kết nối bị khựng khoảng 8 giây vài lần; lúc đó tải trang web thường cũng khựng. Cần thử lại ở mạng khác và 4G.
- 31/12/2026, sửa theo góp ý của Hazel trên trang chính: thêm Thẻ trong ván, đưa Cài đặt ra góc mọi màn, sắp lại màn chơi online (`design/07_ui.md` mục 13). Chỉ đổi giao diện, server giữ nguyên.
- Đã thử ON103–ON109 trên trình duyệt với server cục bộ: chơi trọn ván 6 người, ván 24 người tới đêm 2, tám vai có thao tác đêm khác nhau và Xạ Thủ Lĩnh Thưởng bắn ban ngày. Trang thử nối được server thật. Còn điện thoại thật và APK. Đưa lên trang chính chờ Hazel duyệt.
- 31/12/2026: Hazel cho đưa giao diện mới lên trang chính, commit `a2feaf5`, server giữ nguyên. Đưa lên trang chính xong đã thử lại: tạo phòng, 4 người vào, bắt đầu ván, mở Thẻ trong ván và Cài đặt giữa ván, tải lại trang vẫn giữ chỗ, hủy ván; ván một máy lưu từ bản cũ mở lại đúng màn. Chưa thử điện thoại thật và APK.
- 31/12/2026: đối chiếu README, `AGENTS.md`, `CHANGELOG.md`, `design/` và `docs/` với app hiện tại. Từ nay mỗi thay đổi phải cập nhật README cùng lúc, quy định ở `AGENTS.md` mục 2.

### Chạy lại sau khi lấy bản mới nhất

- GitHub có ba nhánh. `main` và `online-v0.2.1` cùng ở `f580e54`, `android-app` ở `9cf00c3`.
- A2 dùng 4 người: thiếu hoặc thừa 1 vai thì không đi tiếp được, đủ vai thì vào được màn phát thẻ. B2, phần phát thẻ của M4 và ON109 đạt với thẻ đầu: giữ để xem, thả để úp, mở rồi đóng Cài đặt vẫn ở lượt An và chuyển máy sang Bình.
- ON1 đạt trên Worker cục bộ: tên `aN` trùng với `An`, nút tên ngẫu nhiên đưa ra tên khác và người chơi thứ hai vào được bằng tên riêng. Kiểm tra phần phòng chờ của ON103 với bộ mặc định 4 người: thấy 4 loại thẻ và số lượng từng loại. Bắt đầu ván với bốn trình duyệt riêng, cả bốn cùng vào màn Xem thẻ với 30 giây.
- ON27 đạt trên bản build PWA: tắt mạng, tải lại, mở Luật chơi và Album thẻ có 57 vai, không có Ma Cà Rồng. Đổi Cảnh nền động trong Cài đặt, tải lại vẫn giữ lựa chọn.
- ON25 kết thúc đủ 50 ván mô phỏng, bao phủ 57 vai. `typecheck`, `lint`, `build`, `build:room` và `build:app` qua trên Node.js 26.15.1. `build:app` gồm build web và đồng bộ Capacitor.
- Bản web của `android-app` build riêng thành công, mở được Trang chủ và bước chọn Không bài hoặc Có bài. Chưa chạy lại toàn bộ kịch bản hoặc thử APK, máy thật và 4G.

### Chạy thử APK debug trên OPPO A53

- Cài và mở APK debug 0.1.3 qua ADB trên Android 12. Trang chủ hiển thị được, Album thẻ tải đúng minh họa Sói Cô Độc mới.
- Qua Wi-Fi, mở Chơi online và tạo phòng. Server trả mã phòng và app mở màn chọn chỗ. Chưa chơi trọn ván hoặc chạy L1–L10 và kiểm tra 4G.

### Phát hành 0.2.1

- Web và APK dùng phiên bản 0.2.1 từ `package.json`. Trang chính cập nhật qua nhánh `main`; APK debug tải từ bản phát hành `v0.2.1` trên GitHub.
- Bản phát hành có minh họa Sói Cô Độc mới. Mẫu thẻ và SVG cũ lưu tại `assets/archive/lone_wolf/`.
- APK debug 0.2.1 cài đè và mở được trên OPPO A53 chạy Android 12. Android ghi nhận `versionName=0.2.1`, `versionCode=201`.

### Quyết định đã chốt (không hỏi lại)

- Server tự dẫn ván online, không cần quản trò. Chủ phòng cũng là người chơi, chỉnh giờ và luật.
- Mọi người có cùng quỹ giờ ban đêm. Chỉ hết đêm khi server tính xong kết quả. Mọi người chốt sớm thì đêm kết thúc sớm, chủ phòng tắt được.
- Xem thẻ buổi sáng đầu ván có 30 giây riêng. Chạm để xem thẻ, không phải giữ.
- Tên đặt sau khi vào phòng, chỉ cần không trùng trong phòng. Mật khẩu đơn giản để người khác không xem được vai. Quên mật khẩu thì vào bằng tên khác, không có chức năng đặt lại. Thông tin chỉ lưu trên máy người chơi, hết hạn sau 7 ngày không chơi.
- Có khoảng mười avatar mẫu và thư viện tên ngẫu nhiên.
- Nhật ký hiện trong chat: chat chung ghi việc cả làng thấy, kênh riêng ghi việc mình đã làm và kết quả.
- Sói có chat riêng, chỉ viết được vào ban đêm. Cặp đôi, Song Sinh, Bà Ngoại và Khăn Đỏ không có chat riêng.
- Người chết chat được với nhau, người sống không thấy. Gọi Hồn chat thoải mái với người chết và không lộ vai.
- Bỏ phiếu có hiệu lực khi hơn 50% người còn sống bầu cho một người. Bỏ qua không tính là tham gia. Người nhiều phiếu nhất bị treo, bằng phiếu thì không ai bị treo.
- Hết giờ thảo luận, chủ phòng chọn tự mở bỏ phiếu hoặc chờ bấm.
- Đêm được cắn 2 người: mỗi Sói có 2 phiếu độc lập cho 2 người khác nhau.
- Đổi vai có hiệu lực ngay đầu buổi sáng hoặc đầu buổi tối. Chủ phòng bật tắt việc báo cho cả làng.
- Phù Thủy online không được báo nạn nhân.
- Hồn Ma online chỉ biết như dân, mỗi ngày chat một câu không quá 10 ký tự.
- Hoàng Tử lộ vai mới được sống, sau đó không bị bỏ phiếu nữa. Áp dụng cả bản một máy.
- Vào phòng khi ván đã bắt đầu thì xem được chat như hồn ma, không viết được.
- Máy tính: đồng hồ, danh sách vai và chat ở cột trái, thẻ úp của người chơi ở bên phải. Điện thoại: bàn chơi ở trên, chat ở dưới.
- Kiểm tra bằng kịch bản và người chơi thử do máy điều khiển, chỉ có trên server thử.
- Menu có Luật chơi, Album thẻ và Cài đặt. Cài đặt gồm giao diện, âm thanh, hiệu ứng và ngôn ngữ. Hiện chỉ có tiếng Việt.

## Bản 0.3 và các hạng mục tiếp theo

- [ ] **Bản 0.3 — Chơi kịch bản và sự kiện.** Cho phép chọn kịch bản khi tạo ván. Kịch bản xác định bộ vai, luật tùy chọn và các sự kiện có thể xuất hiện trong ván. Tiếp tục đặc tả trong [Kịch bản](design/02_scenarios.md).
- [ ] **Ngôn ngữ, âm thanh và hiệu ứng.** Bổ sung tiếng Anh bên cạnh tiếng Việt, gồm giao diện, mô tả thẻ và lời dẫn. Thêm âm báo, nhạc nền và hiệu ứng trong ván, cho phép chỉnh hoặc tắt trong Cài đặt.
- [ ] **Tùy chỉnh và tự thêm vai.** Cho phép tải lên vai, tạo vai mới, chỉnh thông tin và thay hình minh họa của thẻ. Chốt phạm vi tùy chỉnh kỹ năng và cách dùng vai tùy chỉnh ở chế độ một máy và online trước khi triển khai.
