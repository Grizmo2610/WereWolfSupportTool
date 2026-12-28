# 08 - Triển khai

- Build tĩnh bằng Vite, đưa lên Cloudflare Pages.
- PWA: cài được lên màn hình chính, cache toàn bộ để chơi offline.
- Có bản mới thì hỏi trước khi tải lại, không tự làm mới giữa ván.
- Lời hỏi chỉ hiện ở Trang chủ khi không có ván đang chơi. Ván được phát lại từ các event, nên đổi luật giữa ván có thể làm ván chạy khác đi.
- Không server, database, keep-alive.
- Test: chạy thử trực tiếp trên app theo các kịch bản sử dụng trong `10_test_scenarios.md`. Chưa viết test tự động.
