# Hướng dẫn viết changelog

1. Ghi các thay đổi đã hoàn thành vào mục `Chưa phát hành` trong [CHANGELOG.md](../CHANGELOG.md). Các hạng mục dự kiến tiếp tục theo dõi trong tài liệu thiết kế hoặc roadmap.
2. Mỗi dòng nêu một thay đổi đáng chú ý và tác động cụ thể. Với tính năng, viết theo thao tác người dùng thực hiện được. Với thiết kế hoặc tài liệu, nêu phần đặc tả đã bổ sung hoặc cập nhật.
3. Nhóm theo nội dung thực tế. Dùng các mục `Thêm mới`, `Thay đổi`, `Sửa lỗi`, `Loại bỏ` hoặc `Tài liệu`. Bỏ các nhóm trống.
4. Khi phát hành, tạo mục `[x.y.z] — YYYY-MM-DD` ngay dưới `Chưa phát hành`, chuyển các mục thuộc bản phát hành vào đó và giữ `Chưa phát hành` ở trên cùng cho các thay đổi tiếp theo. Xếp bản mới nhất trước và dùng [Semantic Versioning](https://semver.org/lang/vi/).

## Ví dụ cách ghi

- **Tài liệu** — Bổ sung kịch bản chạy thử thao tác hoàn tác lượt của quản trò.
- **Thêm mới** — Quản trò có thể mở lại ván đã lưu trên thiết bị.
- **Sửa lỗi** — Khi hoàn tác kết quả bỏ phiếu, danh sách người còn sống được khôi phục đúng.
