# AGENTS.md

## 1. PROJECT CONTEXT
- Web chơi Ma Sói, có hai cách chơi: ván trên một thiết bị do quản trò điều khiển và ván online trong phòng riêng, mỗi người một máy.
- Ván trên một thiết bị chỉ cần frontend và chơi được khi tắt mạng. Ván online cần mạng và server phòng trong `server/`.
- Hai chế độ của ván trên một thiết bị: không bài (truyền máy xem role) và có bài (quản trò gán role vào tên trong đêm 1).
- Trạng thái: bản 0.2.1 có cả hai cách chơi trên trang chính và APK Android. Việc còn lại xem cuối `ROADMAP.md`.
- Tech stack: React, Vite, TypeScript, Zustand, TailwindCSS, Framer Motion, IndexedDB, PWA, Capacitor cho app Android, Cloudflare Workers và Durable Objects cho server phòng.
- Tài liệu nằm trong `design/`, bắt đầu từ `00_overview_and_architecture.md`. Khi `01` hoặc `02` khác `03` thì theo `03`.
- Tài liệu và UI viết tiếng Việt; code và comment viết tiếng Anh. Chi tiết trong `09_code_style.md`.
- Ván trên một thiết bị: quản trò điều khiển mọi bước; người chơi chỉ cầm máy để xem role. App không tự chuyển bước.
- Ván online: luật chung trong `design/11_online.md`, phần riêng của từng vai trong `design/01_characters.md`. Server chia vai và tự chuyển bước theo giờ, không có quản trò.
- Phong cách hình ảnh giữ theo `07_ui` mục 1–5 và hai thẻ mẫu trong `images/`.
- Tài nguyên thật của app (SVG role, icon) nằm trong `assets/`, hình role ở `assets/roles/<tên_role>.svg`. `images/` chỉ chứa ảnh mẫu và ảnh demo.
- Kiểm tra bằng cách chạy thử trực tiếp trên app theo các kịch bản sử dụng trong `design/10_test_scenarios.md`, chưa viết test tự động.
- Không áp dụng skill `test-driven-development`, kể cả khi skill khác yêu cầu dùng nó. Sửa lỗi thì tái hiện và kiểm tra lại bằng kịch bản sử dụng.
- Ma Cà Rồng vẫn được thiết kế và viết code nhưng tạm ẩn khỏi ván chơi.
- Khi bổ sung thiết kế theo yêu cầu của người dùng: viết thêm, không viết đè nội dung cũ.

## 2. ROADMAP
| Hạng mục | Trạng thái |
|---|---|
| Đọc bộ tài liệu thiết kế | done |
| Mô tả role cho người chơi (`04_flow` mục 7, `07_ui` mục 6) | done |
| Sửa `04_flow` theo vai trò quản trò, thêm cơ chế tương tác vào `07_ui` mục 7 | done |
| Bỏ Hồn Ma khỏi `01` và `03` | done |
| Cập nhật luật bình cứu, thứ tự ghế, role tạm ẩn | done |
| Chốt luật Kẻ Bị Nguyền và Thám Tử | done |
| Viết kịch bản test theo cách sử dụng (`10_test_scenarios.md`) | done |
| Lập kế hoạch, chia phần và phân công (`ROADMAP.md`) | done |
| Luồng hình: SVG role, icon | done |
| Luồng nội dung: mô tả role, lời dẫn, hướng dẫn chơi | done |
| Phần 1: dựng khung | done |
| Phần 2: ván cơ bản, chế độ có bài | done |
| Phần 3: chế độ không bài, giữ kín role | done |
| Phần 4: đủ role và luật | done |
| Phần 5: lịch sử, hiệu ứng, chạy offline | done |
| Phần 6: kiểm tra toàn bộ | done |
| Sửa theo góp ý: xếp chỗ, giấu role, hiệu ứng mềm | done |
| Phần 7: đưa lên mạng | in progress |
| Phần 8: góp ý cho bản demo | đã sửa luồng tạo ván, phát thẻ, màn quản trò và báo đổi vai riêng ban đêm; Hazel đã dùng được APK trên điện thoại, chưa chạy từng kịch bản |
| Luật vết cắn của Thanh Niên Cứng và thứ tự đổi vai (`ROADMAP` phần 8) | đã sửa app, đã thử một phần trên bản web, Reviewer đã soát; Hazel đã dùng được APK trên điện thoại, chưa chạy từng kịch bản |
| Luật Sói Con chết (`ROADMAP` phần 8) | đã sửa app, đã thử trên bản web, Reviewer đã soát; Hazel đã dùng được APK trên điện thoại, chưa chạy từng kịch bản |
| Phiên bản 0.1.1 | đã nâng phiên bản, ghi `CHANGELOG.md` và đưa lên `main`; khóa ký APK chưa làm |
| Phần 9: app Android mở được | in progress |
| Phần 10: chạy đúng như một app điện thoại | in progress |
| Phần 11: xuất APK và thử máy thật | đã cài APK debug trên OPPO A53 chạy Android 12, mở Album và tạo phòng online qua Wi-Fi; còn bộ kịch bản máy thật và thử 4G |
| Nền làng vùng núi | đã dùng SVG dọc và ngang ở Trang chủ, Tạo ván, quản trò, truyền máy, kết quả và Lịch sử |
| Nút và thanh thao tác | đã chỉnh theo màu vàng đồng, xanh navy và viền xanh xám; V1–V5 đạt trên web, ảnh README đã cập nhật |
| Kiểm tra lại web 0.1.3 | V3 có lỗi thanh trên cuộn khỏi màn hình; V2, V4, V5, W1–W2 và W17 đạt ở các lượt đã chạy; chi tiết ở ROADMAP phần 6.4 |
| Bảy vai bổ sung | đã phát hành trong bản 0.1.3; chưa thử trên điện thoại |
| Mười ba vai mới, Ngoại Cảm và luật kết thúc ván | đã phát hành trong bản 0.1.3 ngày 31/12/2026; chưa thử máy thật |
| Bảng Nhân vật | đã thêm cột thẻ, ngày cập nhật và trạng thái theo mốc phát hành |
| Bản 0.2.1: chơi online, Luật chơi, Album thẻ, Cài đặt | web và APK phát hành cùng phiên bản, server phòng chạy trên Cloudflare; còn chạy nốt kịch bản, thử 4G và sửa các lỗi đã soát ra, xem cuối `ROADMAP.md` |
| Góp ý khi chơi online thử | đã thêm Thẻ trong ván, nút Cài đặt ở góc mọi màn và sắp lại màn chơi online; đã thử trên trình duyệt và đưa lên trang chính ngày 31/12/2026; chưa thử điện thoại thật và APK |
| Đối chiếu tài liệu với app ngày 31/12/2026 | đã cập nhật README, `design/`, `docs/`, ROADMAP và CHANGELOG |
| Chạy lại bản `f580e54` sau khi fetch | đã kiểm tra tạo ván một máy, truyền thẻ, PWA offline và phòng online cục bộ; yêu cầu Node.js và kết quả chi tiết xem cuối `ROADMAP.md` |
| Mẫu nhận góp ý GitHub | có hướng dẫn và ví dụ cho báo lỗi, yêu cầu tính năng, đề xuất thẻ mới; minh họa thẻ gửi kèm cần SVG vector gốc |
| Bản 0.3 và các hạng mục tiếp theo | dự kiến chơi kịch bản và sự kiện ở bản 0.3; thêm tiếng Anh, âm thanh, nhạc nền, hiệu ứng và vai tùy chỉnh |

Todo chi tiết, phân công và tiến độ từng phần nằm trong [ROADMAP.md](ROADMAP.md).

**Cập nhật tài liệu cùng lúc với thay đổi:**
- Thay đổi nào ảnh hưởng tới người dùng, cách cài và chạy, cấu trúc repo hoặc trạng thái dự án thì cập nhật luôn `README.md`, `ROADMAP.md`, `AGENTS.md` và `CHANGELOG.md` trong cùng lần làm.
- File nào không có gì phải đổi thì vẫn phải mở ra kiểm tra.
- Một phần chỉ được coi là xong khi bốn file này khớp nhau và khớp với app.

## 3. ROLES
- Writer: chỉ thực hiện trong phạm vi đã duyệt.
- Reviewer: agent độc lập, chỉ kiểm tra, không sửa.

## 4. REVIEW STRICTNESS
- Chưa chốt với người dùng. Tạm dùng mức chặt: từng dòng, gồm cả trường hợp biên và mâu thuẫn giữa các file.

## 5. RESTRICTED-READING RULE
- Subagent chỉ đọc file liên quan tới việc được giao, giới hạn độ sâu thư mục, không quét toàn bộ cây.

## 6. OUTPUT RULES
- Không xin lỗi, không câu thừa.
- Không đặt tóm tắt hay giải thích ở đầu file kết quả.
- Ghi chú và lưu ý chỉ viết trong chat, không viết trong file kết quả.

## 7. Tài liệu cần đọc trước khi sửa

Đọc [tổng quan](design/00_overview_and_architecture.md) trước. Sau đó chọn tài liệu theo phần đang làm.

| Phần việc | Nguồn đặc tả |
|---|---|
| Phân vai, gọi đêm, xử lý hành động, ban ngày, thắng thua | [Luật và engine](design/03_game_engine.md), đối chiếu [danh mục vai trò](design/01_characters.md). Kịch bản trong `02` dành cho giai đoạn sau. |
| Hai chế độ chơi, thao tác quản trò, màn hình và log | [Luồng và màn hình](design/04_flow.md) và [tương tác UI](design/07_ui.md). |
| Thẻ vai trò và responsive | [Thiết kế UI](design/07_ui.md), [mẫu Dân làng](images/dan-lang-card-reference.png) và [mẫu Sói](images/soi-card-reference.png). Dùng SVG cho minh họa và HTML/CSS cho khung, tên, nhãn phe. |
| Luật chơi online, kênh chat, phòng, tin giữa máy và server | [Chơi online](design/11_online.md) và mục "Xử lý đặc biệt khi chơi online" của [danh mục vai trò](design/01_characters.md). |
| Server phòng online, cách đưa lên và địa chỉ | [Triển khai](design/08_infrastructure.md), mục "Server phòng online". |
| Lưu, mở lại ván và chạy offline | [Lưu trữ](design/05_storage.md) và [triển khai PWA](design/08_infrastructure.md). |
| Quy ước mã nguồn và kiểm tra | [Code style](design/09_code_style.md) và [kịch bản chạy thử](design/10_test_scenarios.md). |

README viết tiếng Anh và bắt buộc giữ đúng bố cục mẫu do người dùng chốt: thứ tự mục, tiêu đề, huy hiệu, dòng "back to top". Khi app thay đổi thì phải sửa README theo quy định ở mục 2, và chỉ sửa nội dung trong từng mục. Phạm vi và kiến trúc bản offline theo `design/00_overview_and_architecture.md`. Khi gặp luật chưa chốt, đối chiếu `03` mục 10–11 và báo lại điểm thiếu nếu phần đang làm cần quyết định đó.

## 8. Khi triển khai và kiểm tra

- Giữ luật trong `src/core/` dưới dạng TypeScript thuần. Màn hình gửi thao tác của quản trò qua store. Core xử lý event và tính kết quả để UI hiển thị.
- Dùng cùng chuỗi event để tính state và log. Lưu ván vào IndexedDB sau mỗi event. Khi làm luồng hoàn tác hoặc mở lại ván, kiểm tra phát lại event cho cùng kết quả, kể cả lựa chọn ngẫu nhiên theo `seed`.
- Khi sửa luồng truyền máy, kiểm tra ở chế độ không bài rằng người cầm máy chỉ thấy thẻ của mình theo thao tác đã đặc tả. Khi sửa PWA, dùng bản build để kiểm tra tải lại, tiếp tục ván và chơi khi tắt mạng.
- Chọn các mã kịch bản liên quan trong `10_test_scenarios.md` và thao tác trực tiếp trên app. Khi báo kết quả, ghi mã đã chạy, kết quả thực tế và phần chưa kiểm tra. Khi có mã nguồn, chạy các lệnh kiểm tra kiểu và build đã khai báo trong `package.json` của repo.
- Lệnh hay dùng: `npm run dev`, `npm run dev:room` (server phòng tại máy), `npm run players -- <mã phòng> --count 5` (người chơi thử), `npm run typecheck`, `npm run lint`, `npm run build`, `npm run build:room` (build thử server, không đưa lên mạng), `npm run build:app` (app Android).
- Đẩy lên `main` là trang chính tự cập nhật, đẩy lên `online-v0.2.1` là trang thử tự cập nhật. Server phòng phải đưa lên riêng khi `server/`, `src/core/` hoặc phần dùng chung trong `src/online/` thay đổi.
- Ghi thay đổi đã hoàn thành có ảnh hưởng đến người dùng hoặc tài liệu vào [CHANGELOG.md](CHANGELOG.md) theo [hướng dẫn](design/CHANGELOG_GUIDE.md).

## 9. Công cụ Codex trong repo

- Skill nằm trong `.agents/skills/`. Dùng `vercel-react-best-practices` cho React/Vite, `frontend-design` và `web-design-guidelines` cho UI, `motion`, `emil-design-eng` và `gestures` cho hiệu ứng và kéo thả, `web-pwa-offline-first` cho PWA. Chỉ dùng `dexiejs` nếu đã chọn Dexie cho IndexedDB.
- Cấu hình MCP nằm trong [.codex/config.toml](.codex/config.toml). Dùng Context7 để tra tài liệu thư viện theo phiên bản đang dùng, Playwright để thao tác trên app theo kịch bản thủ công và Chrome DevTools để kiểm tra lỗi trình duyệt, responsive hoặc hiệu năng.

## 10. Khi gần hết hạn mức

Trước mỗi phần và trước khi giao việc cho Codex, kiểm tra hạn mức còn lại.

- **Claude còn dưới 30% hạn mức tuần:** commit ở trạng thái chạy được, ghi tiến độ vào `ROADMAP.md` rồi dừng tới khi hạn mức làm mới.
- **Codex còn dưới 10%:** chỉ tạm dừng luồng của Codex, các luồng khác tiếp tục theo `ROADMAP.md`. Codex có hạn mức trở lại thì giao việc tiếp.
- **Việc ưu tiên thấp nhất:** chỉ làm khi mọi việc còn lại trong kế hoạch đều phải chờ Codex, theo thứ tự:
  1. Thêm hình nền, hoàn thiện logo, sắp xếp lại mã nguồn, chia `assets/` thành thư mục theo loại như role, logo, hình nền.
  2. Làm xong mà Codex vẫn chưa có hạn mức thì viết lại tài liệu cho rõ và dễ theo dõi hơn.
- Commit nhỏ, mỗi commit một việc, tiêu đề nói rõ thay đổi gì. Không sửa lại các commit đã push.
- Nhánh `online-v0.2.1`: Hazel cho phép (31/12/2026) tự đẩy lên GitHub sau mỗi phần lớn, không cần hỏi lại. Nhánh `main`, tag, bản phát hành, đẩy đè lịch sử và deploy Worker vẫn phải chờ Hazel đồng ý.
- Commit chỉ đứng tên người dùng: không có dòng `Co-Authored-By`, link phiên làm việc hay chỗ nào ghi Claude hoặc Codex là tác giả.
