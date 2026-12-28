# 08 - Triển khai

- Build tĩnh bằng Vite, đưa lên Cloudflare Pages.
- PWA: cài được lên màn hình chính, cache toàn bộ để chơi offline.
- Có bản mới thì hỏi trước khi tải lại, không tự làm mới giữa ván.
- Không server, database, keep-alive.
- Test: Vitest cho `core/` (thứ tự đêm, chết dây chuyền, điều kiện thắng), Playwright cho luồng tạo ván, hoàn tác, mở lại ván.
