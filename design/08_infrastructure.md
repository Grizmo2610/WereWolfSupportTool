# 08 - Triển khai

- Build tĩnh bằng Vite, đưa lên Cloudflare Pages.
- Đẩy lên `main` thì trang chính `werewolfsupporttool.pages.dev` tự cập nhật. Đẩy lên nhánh `online-v0.2.1` thì trang thử `online-v0-2-1.werewolfsupporttool.pages.dev` tự cập nhật. Hai trang dùng chung server phòng.
- PWA: cài được lên màn hình chính, cache toàn bộ để chơi offline. Ván online vẫn cần mạng.
- Có bản mới thì hỏi trước khi tải lại, không tự làm mới giữa ván.
- Lời hỏi chỉ hiện ở Trang chủ khi không có ván đang chơi. Ván được phát lại từ các event, nên đổi luật giữa ván có thể làm ván chạy khác đi.
- Test: chạy thử trực tiếp trên app theo các kịch bản sử dụng trong `10_test_scenarios.md`. Chưa viết test tự động.

## App Android
Bổ sung 29/12/2026.

- Dùng Capacitor, chung mã nguồn với bản web. Mã app là `io.github.grizmo2610.werewolf`, chạy từ Android 8.
- `npm run build:app` build vào `dist-app/` rồi chép vào `android/`. Bản này chứa sẵn mọi tài nguyên và không có service worker.
- Phần gọi tính năng điện thoại nằm trong `src/platform/`: `web.ts` cho bản web, `app.ts` cho app. Code khác chỉ import `#platform`.
- Số phiên bản lấy từ `package.json` cho cả hai bản.
- Khóa ký và `android/keystore.properties` không đưa lên git. Mất khóa thì không cài đè bản mới được.
- Phát bằng file APK trên GitHub Releases, muốn cập nhật thì cài APK mới đè lên.

## Server phòng online
Bổ sung 31/12/2026.

- Phần online chạy trên Cloudflare Workers, tên `werewolf-room`, gói miễn phí, cùng tài khoản với trang web. Cấu hình nằm trong `server/wrangler.jsonc`. `server/dev/` chỉ dùng tại máy, không đưa lên mạng.
- Địa chỉ server đặt ở biến `VITE_ROOM_SERVER` trong `.env.production` (trang web) và `.env.app` (app Android). Đây là địa chỉ công khai, không phải bí mật. `npm run dev` vẫn dùng server tại máy.
- Trang được phép kết nối nằm ở `ALLOWED_ORIGINS` trong `server/wrangler.jsonc`. Thêm trang mới thì sửa ở đây rồi đưa server lên lại.
- Đẩy code lên GitHub chỉ cập nhật trang web, không cập nhật server. Sửa `server/`, `src/core/` hoặc phần dùng chung trong `src/online/` thì phải đưa server lên lại.
- Đưa server lên: chạy `npx wrangler login` một lần, rồi `npx wrangler deploy --cwd server`. Server đưa lên trước, trang web sau.
- Quay lại bản trước: `npx wrangler rollback --name werewolf-room`.
- Tắt phần online: xóa giá trị `VITE_ROOM_SERVER` rồi build lại, nút Chơi online sẽ ẩn. Xóa hẳn server bằng `npx wrangler delete --name werewolf-room`, mọi phòng đang lưu cũng mất.
