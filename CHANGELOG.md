# Changelog — Werewolf

## Chưa phát hành

### Tài liệu

- Bổ sung hướng dẫn và ví dụ cho các mẫu báo lỗi, yêu cầu tính năng và đề xuất thẻ mới. Hình gửi để dùng làm minh họa thẻ cần là SVG vector gốc.
- Ghi kế hoạch chơi kịch bản và sự kiện cho bản 0.3, cùng các hạng mục tiếng Anh, âm thanh, nhạc nền, hiệu ứng và vai tùy chỉnh.

## [0.2.1] — 2027-01-01

### Thêm mới

- Trang chủ có thêm **Luật chơi**, **Album thẻ** đủ 57 vai và **Cài đặt**. Cả ba dùng được khi tắt mạng, Cài đặt mở được khi đang trong ván.
- Ván một máy có âm báo khi sang đêm, sang ngày và sắp hết giờ thảo luận. Chỉnh âm lượng, tắt âm thanh, rung và cảnh nền động trong Cài đặt.
- Chơi Ma Sói online qua phòng riêng với 4–24 người. Chủ phòng chọn bộ vai, luật và thời gian. Server chia vai, dẫn ván theo giờ, xử lý kỹ năng và bỏ phiếu.
- Kênh chat Chung, Riêng, Sói, Người chết và Cùng vai. Có thể vào xem ván, trở lại ghế cũ, chuyển chủ phòng, tạm dừng và chơi ván mới cùng nhóm.
- Trang web kết nối tới server phòng trên Cloudflare Workers. Hướng dẫn đưa server lên nằm trong `design/08_infrastructure.md`.
- Chơi online xem được **Thẻ trong ván** ở phòng chờ, khi đang chơi, khi đã chết và khi vào xem. Danh sách có hình, tên, phe, số lượng; bấm một thẻ để đọc chức năng. Quản trò của ván một máy cũng thấy số lượng từng thẻ.
- Nút **Cài đặt** nằm ở góc phải phía trên của mọi màn. Mở khi đang chơi không mất tin đang gõ hay lựa chọn đang có.

### Thay đổi

- Thẻ Sói Cô Độc dùng minh họa sói trắng có sừng trong ván, Album thẻ và ảnh thẻ PNG.
- Nút **Hiệu ứng chuyển động** chuyển từ Trang chủ và bảng điều khiển vào Cài đặt.
- Màn chơi online được sắp lại: chạm vào ô người chơi để chọn, câu hướng dẫn ở trên, nút **Chốt** và **Bỏ qua** luôn ở cùng một chỗ. Điện thoại có bàn chơi ở trên, chat ở dưới và thu gọn được. Laptop đủ 24 người không phải cuộn.
- Mục **Cài đặt** trong bảng điều khiển của quản trò chuyển ra nút ở góc.
- Hoàng Tử đã lộ bài thì làng không bỏ phiếu treo được nữa. Ván đã lưu giữ luật cũ.

### Sửa lỗi

- Khi lưu kết quả online thất bại, app giữ lựa chọn đã nhận để thử lại cùng bước. Kết quả chỉ hiện sau khi lưu thành công.
- Vào lại phòng online tải lịch sử chat theo từng trang và giữ đúng khóa ghế khi phản hồi về chậm.

### Tài liệu

- Cập nhật hướng dẫn cài APK dành cho Android và ghi rõ bản APK hỗ trợ Chơi online.
- Ghi kết quả mở APK debug, xem thẻ Sói Cô Độc và tạo phòng qua Wi-Fi trên OPPO A53 chạy Android 12.
- Cập nhật yêu cầu Node.js 24 trở lên trong README, cách mở phòng online cục bộ và tùy chọn mật khẩu khi truyền máy.
- Nối các kịch bản giữ kín vai cũ với M4 để ghi đúng nút hiện khi phát thẻ và khi xem lại thẻ.
- Giải thích trạng thái thẻ chuyển từ tài liệu Nhân vật sang hướng dẫn thêm thẻ mới. Tài liệu Nhân vật chỉ còn bảng các vai.
- Thêm `design/11_online.md`, mục "Xử lý đặc biệt khi chơi online" trong tài liệu Nhân vật và kịch bản ON1–ON109.
- Đối chiếu README, `design/` và `docs/` với app hiện tại: thêm chơi online, server phòng, Cài đặt ở góc và Thẻ trong ván; thay ảnh bảng quản trò trong README.
- Hướng dẫn chơi có mục **Chơi online**, sửa phần đặt mật khẩu và xem thẻ cho đúng app.
- `AGENTS.md` quy định mỗi thay đổi phải cập nhật README, ROADMAP, AGENTS và CHANGELOG trong cùng lần làm.
- Trả tên mục 0.1.3 đã bị ghi nhầm thành 0.1.2.
- Ghi kế hoạch bản 0.2.1 vào `ROADMAP.md`: chơi online, màn Luật chơi, Album thẻ và Cài đặt.

## [0.1.3] — 2026-12-31

### Thêm mới

- Chân Trang chủ có link tới GitHub, báo lỗi và đề xuất tính năng. Bản APK có thêm link mở bản web.
- Bảy vai mới: Xạ Thủ Lĩnh Thưởng bắn vào ban ngày; Người Thế Thân chịu thay người khác trong đêm; Vệ Binh Gươm Mẻ để lại vết thương cho Sói; Người Nhặt Di Vật nhận vai của người bị treo; Người Đọc Dấu soi nhóm ba người; Sói Cuồng Săn giúp đàn cắn thêm một người; Sói Bạc săn riêng vào đêm chẵn và thắng một mình.
- Chân Trang chủ hiện số phiên bản của app.
- Mười ba vai mới: Thị Trưởng cứu người bị treo; Tiên Tri Hào Quang được chỉ người có vai; Thầy Tu giữ một người khỏi chết ban đêm; Ông Già chết dần vì tuổi; Hồn Ma gợi ý mỗi ngày; Gọi Hồn hỏi người đã chết; Kẻ Thế Tội chết thay khi hòa phiếu; Người Thuần Hóa làm Sói mất kỹ năng; Sói Huấn Luyện tự chọn phe; Nanh Sói thức lại khi đàn hết Sói biết cắn; Kẻ Phản Bội thắng cùng Sói; Du Côn thắng khi hai mục tiêu chết; Kẻ Phóng Hỏa tẩm xăng rồi đốt.
- Chọn được cách Ngoại Cảm so phe: **Tính mọi phe**, **Phe hiện tại** hoặc **Phe ban đầu**.
- Bật được **Sát Nhân không thể bị Sói cắn** trong cài đặt của Sát Nhân Đơn Độc.

### Thay đổi

- Còn vai phe thứ ba sống thì phe Dân và phe Sói chưa thắng; không còn ai sống thì kết quả là **Không ai thắng**. Ván đã lưu giữ luật cũ.
- Ngoại Cảm so theo phe thật (Con Lai là Dân) và coi mỗi vai Trung lập là một phe riêng.
- Trang chủ có cảnh làng vùng núi phủ kín màn hình, với bố cục SVG riêng cho hướng dọc và hướng ngang.
- Cảnh làng cũng phủ kín các màn tạo ván, quản trò, truyền máy, kết quả và Lịch sử. Màn quản trò đổi sắc độ giữa đêm và ngày.
- Đổi nút chính sang vàng đồng, chỉnh nút phụ, công tắc và thanh thao tác theo màu xanh của khung thẻ.
- Tên app khi cài trên điện thoại hoặc máy tính và tên file APK đổi thành Werewolf. Tiêu đề trong app vẫn là Ma Sói.

### Tài liệu

- Bổ sung bảy mặt thẻ SVG, tên, phe và luật dự kiến trong tài liệu Nhân vật.
- Chốt luật bảy vai mới, thêm kịch bản test và hướng dẫn chơi cho các vai này.
- Ghi luật, kịch bản test, mặt thẻ SVG và hướng dẫn chơi cho mười ba vai tiếp theo, Ngoại Cảm ba lựa chọn và luật kết thúc ván mới.
- Thêm tài liệu quy trình thêm thẻ nhân vật mới.
- Bảng Nhân vật hiển thị thẻ, ngày cập nhật và trạng thái theo mốc phát hành.
- Cập nhật ảnh bảng quản trò trong README theo giao diện mới.
- Thêm mẫu GitHub để báo lỗi, yêu cầu tính năng và đề xuất thẻ nhân vật mới.
- Tài liệu thiết kế chỉ còn nội dung app đang dùng, ví dụ code viết bằng TypeScript. README dùng logo của app.

## [0.1.1] — 2026-12-30

### Thêm mới

- Có app Android cài từ APK, chơi được khi tắt mạng. App giữ màn hình sáng, rung khi hết giờ thảo luận, dùng được nút Back và lưu thêm một bản sao của ván.
- App Android chặn chụp màn hình khi có thẻ đang mở.
- Hiện các lần đổi vai theo thứ tự trên màn cuối ván và khi xem lại trong Lịch sử.
- Thêm nút giải thích bên cạnh tùy chọn từng vai để xem ví dụ khi bật và khi tắt.
- Thêm công tắc **Mật khẩu người chơi** khi tạo ván không bài. Mặc định tắt để người chơi xác nhận tên rồi xem thẻ ngay.
- Tạo APK thử trên GitHub Actions và chạy kiểm tra khởi động, lưu ván, nút Back và màn hình giữ kín vai trò trên máy ảo Android.
- Hiện hướng dẫn cập nhật Android System WebView khi máy dùng phiên bản thấp hơn 111.

### Thay đổi

- Vai mới có hiệu lực từ đầu đêm kế tiếp. Quản trò báo riêng sau khi cả làng nhắm mắt, kể cả khi Kẻ Phá Rối đã dùng kỹ năng.
- Thanh Niên Cứng bị Sói Đầu Đàn cắn bằng kỹ năng sẽ hóa Sói muộn hơn một đêm. Trong đêm kế tiếp sau khi bị cắn, chỉ bình cứu gỡ được vết cắn. Vết cắn theo người bị cắn khi tráo vai.
- Đầu đêm, app tráo vai trước rồi mới hóa Sói, kế thừa và xét Bợm Nhậu. Ván đã lưu giữ luật và thứ tự cũ.
- Quản trò thấy **Chờ chết vì vết cắn** hoặc **Chờ hóa Sói** trên thẻ đã lật trong bảng người chơi.
- Sói Con chết trong đêm hoặc ban ngày thì đêm kế tiếp đàn Sói được cắn 2 người. Khi bật **Lộ role khi chết**, quản trò có thể chọn để làng treo 2 người thay thế. Ván đã lưu giữ luật cũ.
- Hiện riêng số ghế, tên và vai của từng người ở đầu lượt ban đêm.
- Dùng công tắc bật/tắt cho luật chung và tùy chọn từng vai. Hiển thị số vai đã chọn và cảnh báo trong cùng một ô cố định.
- Chỉ mở mô tả chi tiết sau khi phát xong, từ danh sách vai trò, thẻ xem lại hoặc thẻ vai mới.

### Loại bỏ

- Bỏ tùy chọn **Thông báo khi Kẻ Phá Rối dùng kỹ năng** khi tạo ván mới. Quản trò luôn báo riêng cho người đổi vai vào ban đêm.

### Sửa lỗi

- Chặn tự soi và tự ném bình độc. Phù Thủy vẫn có thể tự dùng bình cứu.
- Phím **Tiếp** trên điện thoại hoặc **Enter** chuyển sang ô tên người chơi tiếp theo.
- Ghi bản sao ván vào tệp tạm trước khi thay bản cũ và báo lỗi nếu không xóa được bản sao.
- Khóa lại màn hình người chơi khi app xuống nền và giữ chế độ chặn chụp màn hình trong ngăn kéo Người chơi.
- Sửa cấu hình giao diện khởi động Android để dùng các tài nguyên có trong dự án.
- Sửa cách máy ảo xác nhận nút Back đưa app xuống nền và trang cập nhật WebView xuất hiện. Khi kiểm tra thất bại, GitHub Actions hiện thông tin chẩn đoán ngay trong chú thích.

### Tài liệu

- Thêm hướng dẫn tải và cài APK thử trên điện thoại Android.
- Chốt luật vết cắn của Thanh Niên Cứng, gồm đòn cắn bằng kỹ năng Sói Đầu Đàn, bình cứu, tráo vai và Con Bạc. Đầu đêm tráo vai trước rồi mới hóa Sói và kế thừa.
- Cập nhật mô tả thẻ Thanh Niên Cứng, Sói Đầu Đàn, Mục Sư, Con Bạc, Tiên Tri Tập Sự và Bà Đồng theo luật vết cắn và thứ tự đổi vai. Bổ sung kịch bản Q1–Q32.
- Chốt luật Sói Con: Sói được cắn 2 người ngay đêm kế tiếp và không công bố tác dụng này cho làng; chỉ công bố khi chọn cho làng treo 2 người. Bổ sung kịch bản R1–R12.

## [0.1.0] — 2026-12-29

### Thêm mới

- Khung ứng dụng React chạy được trên máy, có màn Trang chủ và các thành phần nền: nút, nút nhấn giữ, hộp xác nhận, thẻ role.
- Chơi được một ván có bài từ đầu đến cuối với Dân thường, Sói, Tiên Tri, Bảo Vệ và Phù Thủy: tạo ván, gọi đêm, công bố, bỏ phiếu, thắng thua, log, hoàn tác, hủy ván. Ván được lưu trên máy sau mỗi thao tác.
- Mô tả ngắn, mô tả chi tiết và lời dẫn cho 38 role trong `content/roles.yaml`, sửa được mà không cần đụng tới code.
- Hình minh họa SVG cho đủ 38 role theo phong cách thẻ mẫu, lưu trong `assets/roles/`.
- Sắp xếp chỗ ngồi bằng cách kéo thả trong lưới, chuột và ngón tay đều kéo được ngay; sửa được cả giữa ván khi không có lượt đêm đang mở.
- Đồng hồ thảo luận có tạm dừng, chạy tiếp, kết thúc sớm và báo khi sắp hết giờ.
- Log chia theo từng đêm và ngày; màn Kết thúc hiện role và tình trạng của mọi người.
- Nút bánh răng trên dòng của role khi tạo ván chứa tùy chọn riêng của role đó; bước luật chỉ còn luật chung.
- Đủ 37 vai trò chơi được, gồm các role soi, Cupid, Thợ Săn, Khủng Bố, các loại Sói, Kẻ Phá Rối và các role trung lập. Ma Cà Rồng vẫn ẩn.
- Khi có người đổi vai trò, app báo cho quản trò và cho người đó xem thẻ mới. Ai nhận Thợ Săn, Cupid hay Nhân Bản giữa ván được dùng kỹ năng một lần ngay lúc đó.
- Ban ngày nhắc ai bị cấm nói, ai không được vote, khi nào được treo 2 người và ai đang chờ công bố.
- Thêm các cách thắng của Cặp đôi, Song Sinh, Kẻ Chán Đời, Sát Nhân Đơn Độc, Chủ Giáo Phái và Sói Cô Độc. Kẻ Phá Rối còn sống thì thắng cùng.
- Cài được lên màn hình chính và chơi trọn ván khi tắt mạng. Có bản mới thì app hỏi ở Trang chủ, chỉ khi không có ván đang chơi.
- Có hướng dẫn chơi cho quản trò và người chơi trong `docs/huong-dan-choi.md`, README viết lại theo bản offline.
- Có Lịch sử các ván đã kết thúc hoặc đã hủy, xem lại vai trò, log và xóa từng ván.
- Chế độ không bài: app chia vai trò ngẫu nhiên, lần lượt đưa máy cho từng người, giữ thẻ để xem và thả tay là úp lại. Mỗi người đặt được pass, quản trò đặt lại được khi quên.
- Xem lại thẻ và trang "Các role trong ván" cho người chơi. Quản trò phải nhấn giữ 1 giây mới về bảng điều khiển; tải lại trang hay bấm Back không làm lộ thẻ.
- Chơi được trên mạng tại https://werewolfsupporttool.pages.dev, mở một lần rồi dùng được khi tắt mạng.
- Logo và mặt sau thẻ.
- Danh sách người chơi mở ra toàn thẻ úp, quản trò bấm thẻ nào thì thẻ đó lật ra role; đóng danh sách thì mọi thẻ úp lại.
- Ngăn kéo, hộp xác nhận, cài đặt của role và thẻ mở đóng mềm hơn. Nút **Hiệu ứng chuyển động** bật được hiệu ứng cả khi máy đang tắt.
- Nền chuyển dần giữa đêm và ngày, đốm ma trơi ở Trang chủ và ban đêm; tắt khi máy bật giảm chuyển động.
- Tải lại trang khi người chơi đang cầm máy thì vào thẳng màn khóa, không qua Trang chủ.
- Không lưu được lúc chuyển máy thì máy vẫn ở người đang cầm và báo lỗi; bấm lại để thử lần nữa.

### Tài liệu

- Thêm bảng kết quả chạy đủ 150 kịch bản trong `docs/ket-qua-kiem-tra.md`.
- Chốt luật: Kẻ Phá Rối thắng cùng phe thắng nếu còn sống khi ván kết thúc; Bà Ngoại và Khăn Đỏ nhận ra nhau từ đêm 1. Bổ sung kịch bản C29, H20 và H21.
- Thêm `ROADMAP.md` với các phần việc, phân công giữa Claude Code và Codex, cùng mã kịch bản kiểm tra của từng phần.
- Đặc tả web Ma Sói chạy offline trên một thiết bị, gồm luật chơi, luồng thao tác của quản trò và lưu ván trên thiết bị.
- Bổ sung thiết kế thẻ vai trò, mẫu Dân làng và Sói, cùng kịch bản chạy thử thủ công.
- Chốt thời điểm kiểm tra thắng và công bố người chết theo, cùng luật của Sói Đầu Đàn, Thợ Săn, Sát Nhân, Tiên Tri và Kẻ Bị Nguyền; bỏ hai luật tùy chọn không còn dùng.
- Kẻ Phá Rối tự chọn hai người để đổi role và có tùy chọn thông báo cho làng; bổ sung luật cho người chết chưa công bố và kỹ năng khi nhận role mới, kể cả Thợ Săn và Cupid nhận role sau đêm 1.
