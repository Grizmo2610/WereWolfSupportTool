# 00 - Tổng quan & Kiến trúc

## 1. Sản phẩm
Web "all in one" giúp quản trò điều khiển ván Ma Sói trực tiếp, không cần sổ ghi chép. Một thiết bị (máy tính hoặc điện thoại). Quản trò không chơi.

Hai chế độ:
- **Không bài:** người chơi truyền máy để nhận và xem lại role.
- **Có bài:** chia bài thật, quản trò gán role vào tên khi gọi.

Phạm vi bản đầu: đủ role trong `01` (Ma Cà Rồng viết code nhưng tạm ẩn, xem `03` mục 11), log, hoàn tác, lịch sử ván. Chưa làm: kịch bản (`02`), nhiều thiết bị, tài khoản.

## 2. Bộ tài liệu
| File | Nội dung |
|---|---|
| `00` | Tổng quan, công nghệ |
| `01` | Nhân vật |
| `02` | Kịch bản (để sau) |
| `03` | Luật và engine |
| `04_flow` | Luồng và màn hình |
| `05_storage` | Lưu trữ |
| [`06_new_card`](06_new_card.md) | Quy trình thêm thẻ nhân vật mới |
| `07` | Giao diện, màu, hiệu ứng |
| `08` | Triển khai |
| `09` | Code style |
| `10` | Kịch bản test theo cách sử dụng |

Khi `01` hoặc `02` khác `03`, làm theo `03`.

## 3. Công nghệ (đề xuất)
React + Vite + TypeScript, Zustand, TailwindCSS, Framer Motion, PWA chạy offline. File component là `.tsx`, hook/util là `.ts`; còn lại theo `09`.

App chỉ có frontend.

## 4. Kiến trúc
```
src/
├── core/        # luật thuần TypeScript, không đụng DOM hay storage
│   ├── roles/   # id của các role
│   ├── night.ts     resolver.ts     win.ts
│   ├── game.ts      reducer.ts      random.ts
├── content/     # nạp mô tả role, lời dẫn, mẫu log từ content/
├── platform/    # phần riêng của bản web và app Android
├── storage/     # lưu ván, lịch sử, migration
├── store/       # Zustand, cầu nối UI và core
├── screens/     # theo 04_flow
├── components/
└── styles/      # token màu theo 07
```
- Mọi thao tác của quản trò là một **event**. State = chạy lại danh sách event.
- Hoàn tác = bỏ event cuối. Log sinh ra từ cùng danh sách đó.
- `core/` test được độc lập.
