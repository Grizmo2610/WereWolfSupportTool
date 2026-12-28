# 00 - Tổng quan & Kiến trúc

## 1. Sản phẩm
Web "all in one" giúp quản trò điều khiển ván Ma Sói trực tiếp, không cần sổ ghi chép. Một thiết bị (máy tính hoặc điện thoại). Quản trò không chơi.

Hai chế độ:
- **Không bài:** người chơi truyền máy để nhận và xem lại role.
- **Có bài:** chia bài thật, quản trò gán role vào tên khi gọi.

Phạm vi bản đầu: đủ role trong `01` (Ma Cà Rồng viết code nhưng tạm ẩn, xem `03` mục 11), log, hoàn tác, lịch sử ván. Chưa làm: kịch bản (`02`), nhiều thiết bị, tài khoản.

## 2. Bộ tài liệu
| File | Nội dung | So với bản online |
|---|---|---|
| `00` | Tổng quan, công nghệ | Viết lại |
| `01` | Nhân vật | Bỏ Hồn Ma, tạm ẩn Ma Cà Rồng |
| `02` | Kịch bản (để sau) | Giữ nguyên |
| `03` | Luật và engine | Viết lại |
| `04_flow` | Luồng và màn hình | Mới, thay `04_auth` |
| `05_storage` | Lưu trữ | Thay `05_database` |
| `07` | Giao diện, màu, hiệu ứng | Viết lại |
| `08` | Triển khai | Viết lại |
| `09` | Code style | Giữ nguyên |
| `10` | Kịch bản test theo cách sử dụng | Mới |

Bỏ `06_websocket` vì không có server. Khi `01` hoặc `02` khác `03`, làm theo `03`.

## 3. Công nghệ (đề xuất)
React + Vite + TypeScript, Zustand, TailwindCSS, Framer Motion, PWA chạy offline. File component là `.tsx`, hook/util là `.ts`; còn lại theo `09`.

Hiện thiết kế chỉ có frontend. Việc thêm backend sẽ quyết định sau.

## 4. Kiến trúc
```
src/
├── core/        # luật thuần TypeScript, không đụng DOM hay storage
│   ├── roles/   # metadata + xử lý từng role
│   ├── night.ts     resolver.ts     win.ts
│   ├── events.ts    reducer.ts      random.ts
├── storage/     # lưu ván, lịch sử, migration
├── store/       # Zustand, cầu nối UI và core
├── screens/     # theo 04_flow
├── components/
└── styles/      # token màu theo 07
```
- Mọi thao tác của quản trò là một **event**. State = chạy lại danh sách event.
- Hoàn tác = bỏ event cuối. Log sinh ra từ cùng danh sách đó.
- `core/` test được độc lập, sau này dùng lại được nếu thêm backend.
