# AGENTS.md

## 1. PROJECT CONTEXT
- Web hỗ trợ quản trò điều khiển ván Ma Sói trực tiếp trên một thiết bị, chạy offline, chỉ có frontend.
- Hai chế độ: không bài (truyền máy xem role) và có bài (quản trò gán role vào tên trong đêm 1).
- Trạng thái: đang ở giai đoạn thiết kế, chưa có mã nguồn.
- Tech stack đề xuất: React, Vite, TypeScript, Zustand, TailwindCSS, Framer Motion, IndexedDB, PWA.
- Tài liệu nằm trong `design/`, bắt đầu từ `00_overview_and_architecture.md`. Khi `01` hoặc `02` khác `03` thì theo `03`.
- `05_database.md` và `06_websocket.md` thuộc bản online cũ, không áp dụng cho bản này.
- Tài liệu và UI viết tiếng Việt; code và comment viết tiếng Anh. Chi tiết trong `09_code_style.md`.
- Quản trò điều khiển mọi bước của ván; người chơi chỉ cầm máy để xem role. App không tự chuyển bước.
- Phong cách hình ảnh giữ theo `07_ui` mục 1–5 và hai thẻ mẫu trong `images/`.
- Kiểm tra bằng cách chạy thử trực tiếp trên app theo các kịch bản sử dụng trong `design/10_test_scenarios.md`, chưa viết test tự động.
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
| Viết nội dung mô tả chi tiết cho từng role | not started |
| Lập kế hoạch và viết mã nguồn | not started |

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
