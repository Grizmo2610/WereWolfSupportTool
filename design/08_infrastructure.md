# 08 - Triển khai

- Build tĩnh bằng Vite, đưa lên Cloudflare Pages.
- PWA: cài được lên màn hình chính, cache toàn bộ để chơi offline.
- Có bản mới thì hỏi trước khi tải lại, không tự làm mới giữa ván.
- Lời hỏi chỉ hiện ở Trang chủ khi không có ván đang chơi. Ván được phát lại từ các event, nên đổi luật giữa ván có thể làm ván chạy khác đi.
- Không server, database, keep-alive.
- Test: chạy thử trực tiếp trên app theo các kịch bản sử dụng trong `10_test_scenarios.md`. Chưa viết test tự động.

## App Android
Bổ sung 29/12/2026.

- Dùng Capacitor, chung mã nguồn với bản web. Mã app là `io.github.grizmo2610.werewolf`, chạy từ Android 8.
- `npm run build:app` build vào `dist-app/` rồi chép vào `android/`. Bản này chứa sẵn mọi tài nguyên và không có service worker.
- Phần gọi tính năng điện thoại nằm trong `src/platform/`: `web.ts` cho bản web, `app.ts` cho app. Code khác chỉ import `#platform`.
- Số phiên bản lấy từ `package.json` cho cả hai bản.
- Khóa ký và `android/keystore.properties` không đưa lên git. Mất khóa thì không cài đè bản mới được.
- Phát bằng file APK trên GitHub Releases, muốn cập nhật thì cài APK mới đè lên.
