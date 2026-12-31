# 04 - Luồng & Màn hình

## 1. Màn hình
| Màn | Ai cầm máy | Nội dung |
|---|---|---|
| Trang chủ | Quản trò | Ván mới, Tiếp tục, Lịch sử |
| Tạo ván | Quản trò | Chế độ → tên và thứ tự ghế (kéo thả) → số lượng role, kèm cài đặt của từng role → luật chung và thời gian |
| Phát role | Người chơi, lần lượt | Không bài |
| Gán role | Quản trò | Có bài, lồng trong đêm 1 |
| Bảng quản trò | Quản trò | Đêm, ngày, bảng người chơi, role của từng người, nút Log, Hoàn tác, Xem lại thẻ, Các role trong ván, Sửa chỗ ngồi, Hủy ván |
| Xem lại thẻ | Người chơi | Không bài, tách riêng khỏi bảng quản trò |
| Chi tiết role | Người đang cầm máy | Giải thích một role, mở từ thẻ hoặc từ trang Các role trong ván |
| Các role trong ván | Quản trò hoặc người chơi | Giải thích mọi role đang dùng, không gắn với tên ai |
| Kết thúc | Quản trò | Phe thắng, toàn bộ role, log |
| Lịch sử | Quản trò | Danh sách ván, mở log từng ván |

Kiểm tra khi tạo ván: tên không trùng; tổng role bằng số người (có bài: phần thiếu là Dân thường); có ít nhất 1 Sói; Song Sinh đủ 2; Bà Ngoại đi cùng Khăn Đỏ. Role tạm ẩn (`03` mục 11) không hiện trong danh sách chọn.

### Cài đặt của từng role
- Role có tùy chọn riêng (`03` mục 8) thì hiện nút bánh răng trên dòng của role đó, sau khi đã thêm role vào ván. Bớt hết role thì nút ẩn.
- Bấm bánh răng thì các tùy chọn mở ra ngay dưới dòng, bấm lại thì đóng. Role không có tùy chọn thì không có nút.
- Bước luật chỉ còn luật chung và thời gian thảo luận.
- Bật "Lộ role khi chết" và ván có Sói Con thì ngay dưới đó hiện tùy chọn "Sói Con chết: làng treo 2 người", kèm nút giải thích. Tắt "Lộ role khi chết" thì tùy chọn ẩn và không có tác dụng.

### Sắp xếp chỗ ngồi
- Quản trò nhập tên rồi kéo thả cho đúng thứ tự mọi người đang ngồi ngoài đời. App nhắc kiểm tra thứ tự trước khi bắt đầu, vì Khủng Bố và Thám Tử phụ thuộc vào chỗ ngồi.
- Thứ tự là vòng khép kín: người cuối ngồi cạnh người đầu.
- Có người đổi chỗ giữa ván: quản trò bấm **Sửa chỗ ngồi** ở bảng quản trò, kéo thả rồi xác nhận. Không sửa được khi đang giữa một lượt đêm.

### Quản trò điều khiển ván
- Quản trò không chơi, và giữ máy trừ những lúc người chơi cần xem role. Mọi thao tác điều khiển ván do quản trò bấm; người chơi chỉ ra hiệu hoặc nói.
- App nhắc việc, tính kết quả và ghi log. App không tự chuyển bước, kể cả khi hết giờ.
- Người chơi chỉ cầm máy ở màn Phát role, Xem lại thẻ, Các role trong ván và khi được cho xem role mới (mục 4). Các màn này không có nút của quản trò và không lộ thông tin của người khác.
- Từ màn của người chơi về bảng quản trò phải **nhấn giữ**. Nếu tải lại trang, bấm Back hoặc bấm Tiếp tục trong lúc người chơi cầm máy, app mở màn "Đưa máy cho..." hoặc "Trả máy cho quản trò", không mở thẳng bảng quản trò.
- Bảng quản trò hiện role của mọi người, nên không đưa cho người chơi xem.
- Bổ sung 29/12/2026: danh sách người chơi mở ra toàn thẻ úp, quản trò bấm thẻ nào mới thấy role của người đó (`07_ui` mục Bảng người chơi).

## 2. Phát role (không bài)
1. Quản trò bấm bắt đầu phát, app hiện "Đưa máy cho An".
2. An nhận máy, đặt pass (tùy chọn), rồi xem thẻ theo mục 7.
3. An bấm **Chuyển máy**, app hiện "Đưa máy cho" người kế.
4. Người cuối bấm **Chuyển máy** thì app hiện "Trả máy cho quản trò". Quản trò nhấn giữ để vào bảng quản trò, rồi bấm bắt đầu đêm 1.

Xem lại: quản trò mở màn Xem lại thẻ rồi đưa máy → người chơi chọn tên → nhập pass (nếu có) → giữ để xem. Cặp đôi thấy 2 thẻ, giữ thẻ nào xem thẻ đó. Quản trò **nhấn giữ** mới thoát về bảng quản trò. Quên pass: quản trò đặt lại.

## 3. Gán role (có bài)
Người chơi chia bài và tự xem bài của mình. Đêm 1 app nhắc quản trò gọi từng role; ai mở mắt thì quản trò bấm vào tên, đủ số lượng mới đi tiếp. Role có hành động đêm 1 thì làm luôn lượt của mình theo mục 4; role khác chỉ cần gán tên rồi ngủ. Còn lại là Dân thường.

## 4. Ban đêm
Quản trò bấm bắt đầu đêm. Mỗi lượt là một màn, theo thứ tự ở `03` mục 2:
1. App hiện tên role, người đang giữ role (có bài, đêm 1: gán tên trước theo mục 3) và lời dẫn. Quản trò đọc lời dẫn, gọi role đó dậy.
2. Người chơi chỉ tay vào mục tiêu. Quản trò bấm tên trong lưới người chơi rồi **Xác nhận**, hoặc **Bỏ qua** nếu không dùng kỹ năng. Thợ Săn chỉ được gọi ở đêm 1 và phải đánh dấu, không có **Bỏ qua**. Mục tiêu không hợp lệ bị mờ.
3. Lượt có kết quả (các role soi, Ngoại Cảm, Thám Tử, Con Bạc, Khăn Đỏ): app hiện kết quả cho quản trò. Trừ Con Bạc, quản trò báo riêng cho người chơi bằng ký hiệu tay hoặc quay màn hình kết quả cho xem, không nói thành tiếng.
4. Quản trò gọi role đó ngủ, bấm **Lượt kế**.

- Lượt không chỉ chọn mục tiêu: Phù Thủy chọn **Cứu** hoặc **Độc** theo số bình còn lại và luật đang bật; Sói Đầu Đàn có nút **Dùng kỹ năng**; Kẻ Phá Rối chọn 2 người, không chọn được mình; Con Bạc do app chọn ngẫu nhiên, quản trò chỉ bấm xác nhận.
- Sau lượt Cupid, quản trò chạm vai hai người được chọn để họ mở mắt nhận ra nhau.
- Đêm 1, quản trò gọi Bà Ngoại mở mắt và giữ nguyên, rồi gọi Khăn Đỏ mở mắt để hai người nhận ra nhau, sau đó cho cả hai ngủ.
- Đêm sau khi Sói Con chết, lượt đàn Sói cho chọn 1 hoặc 2 người và nhắc riêng quản trò (`03` mục 17). Dùng kỹ năng Sói Đầu Đàn thì ô của người chọn đầu tiên ghi rõ người đó hóa Sói.
- Người có nhãn "Chờ công bố" vẫn được gọi dậy và chọn được như người còn sống (`03` mục 5).
- Gọi giả: màn ghi rõ "Gọi giả" và chỉ có nút **Lượt kế**. Quản trò vẫn đọc lời dẫn và chờ như lượt thật.
- Hết các lượt thì hiện tóm tắt. Quản trò kiểm tra, hoàn tác nếu bấm nhầm, rồi bấm **Chốt đêm**.
- Có người đổi role: app báo cho quản trò ai đổi và đổi thành gì. Đổi trong đêm thì báo ngay sau khi xét hoặc sau **Chốt đêm**, trước khi cả làng dậy; đổi vào ban ngày, hoặc Kẻ Phá Rối đổi khi bật thông báo, thì báo đầu đêm kế tiếp. Kế thừa từ người chờ công bố thì báo sau khi đã công bố, ở đầu đêm kế tiếp. Quản trò chạm vai để đánh thức người đó, không đọc tên hay role, bấm **Cho xem role mới** rồi đưa máy; người chơi xem thẻ theo mục 7. Áp dụng cho cả hai chế độ. Người đã chết không được gọi dậy xem role mới. Ở ván mới, mọi lần đổi role đều báo riêng ở đầu đêm kế tiếp theo mục 10.
- Role mới là Thợ Săn, Cupid hoặc Nhân Bản: sau khi người chơi trả máy, app mở luôn lượt của role đó một lần (`03` mục 13). Cupid không đủ 2 người để ghép thì app báo và bỏ qua lượt.

## 5. Ban ngày
1. Quản trò gọi cả làng dậy. App hiện ai chết, gồm người chết trong đêm và người chết theo từ hôm trước chưa công bố; quản trò đọc cho cả làng. Nạn nhân đang chờ chết của Ma Cà Rồng chỉ hiện cho quản trò, chưa đọc. Chỉ đọc role khi bật "Lộ role khi chết".
2. App nhắc hiệu ứng trong ngày: ai không được nói, ai không được vote, hôm nay có được treo 2 người không (chỉ khi chọn biến thể này cho Sói Con, hoặc ở ván cũ). Nếu bật thông báo và đêm qua Kẻ Phá Rối đã dùng kỹ năng, app nhắc quản trò báo cho cả làng, không nói đổi ai. Lời nhắc về Kẻ Phá Rối chỉ còn ở ván cũ.
3. Quản trò bật đồng hồ thảo luận, có thể tạm dừng hoặc kết thúc sớm. Hết giờ app chỉ báo, quản trò quyết định khi nào vote.
4. Cả làng vote ngoài đời. Quản trò bấm người bị treo hoặc "Không ai", rồi **Xác nhận**.
5. App xử lý hết chuỗi chết theo rồi kiểm tra thắng, và hiện kết quả: người chết, người chết theo, hoặc Hoàng Tử lộ bài và không chết.
   - Có phe thắng: quản trò đọc kết quả và kết thúc ván.
   - Chưa ai thắng: quản trò chỉ đọc người bị treo. Người chết theo hiện cho riêng quản trò với nhãn "Chờ công bố" và được đọc vào sáng hôm sau.
   - Ngày được treo 2 người mà chưa ai thắng thì lặp lại bước 4–5 một lần, không tính người đã chết. Người chờ công bố vẫn chọn được, nhưng lượt đó coi như phí.
6. Nạn nhân của Ma Cà Rồng (nếu có) chết lúc này, sau buổi họp. Quản trò công bố.
7. Chưa ai thắng thì quản trò bấm **Sang đêm**.

App kiểm tra thắng khi **Chốt đêm**, kể cả đêm không ai chết, và sau mỗi lần treo khi đã xử lý hết chuỗi chết theo, và ở đầu đêm nếu Kẻ Phá Rối vừa đổi role. Ván mới kiểm tra ở đầu mọi đêm từ đêm 2, sau khi áp dụng hết đổi vai. Khi có phe thắng, app báo cho quản trò; quản trò bấm **Kết thúc ván** để sang màn Kết thúc, hoặc hoàn tác nếu đã bấm nhầm.

Hủy ván: quản trò bấm **Hủy ván** ở bảng quản trò và xác nhận. Ván được lưu với trạng thái đã hủy.

## 6. Log
Mở được bất cứ lúc nào từ bảng quản trò, nhóm theo đêm và ngày.

```
Đêm 1
- Sói cắn: An
- Bảo Vệ che: Bình
- Tiên Tri soi Chi: Sói
- Phù Thủy: ném độc Dũng
=> An chết (Sói cắn), Dũng chết (bình độc)
```

## 7. Mô tả role cho người chơi
Áp dụng khi người chơi đang cầm máy.

### Xem thẻ: lúc phát role, xem lại và nhận role mới
1. **Giữ thẻ:** hiện tên role, phe và mô tả ngắn 1–2 câu. Trên thẻ không có nút nào.
2. **Thả tay:** thẻ úp lại. Từ lần xem đầu tiên, bên dưới thẻ úp hiện hai nút **Xem chi tiết** và **Chuyển máy**. Vẫn giữ thẻ để xem lại được.
3. **Xem chi tiết:** mở màn riêng, không cần giữ tay. Bấm **Đóng** thì về lại thẻ úp (mở từ trang "Các role trong ván" thì về lại danh sách role).
4. **Chuyển máy:** chỉ bấm được khi thẻ đang úp và màn chi tiết đã đóng.

- Khi xem lại, nút **Chuyển máy** đổi thành **Xong** và đưa về danh sách tên. Khi nhận role mới, **Xong** đưa về màn "Trả máy cho quản trò". Quản trò vẫn nhấn giữ mới về bảng quản trò.
- Hai nút giống nhau với mọi role, để người ngồi cạnh không đoán được.
- Mất focus hoặc ẩn tab thì màn chi tiết tự đóng, về thẻ úp.
- Tải lại trang hoặc bấm Back không mở lại thẻ hay màn chi tiết của người trước.
- Cặp đôi có 2 thẻ: màn chi tiết giải thích cả hai.

### Trang "Các role trong ván"
Dùng cho cả hai chế độ, cần nhất ở chế độ có bài vì app chưa biết ai giữ role nào cho đến khi gán ở đêm 1.
- Liệt kê các role đã chọn khi tạo ván, kể cả Dân thường được tự thêm cho đủ người, chia theo phe. Mỗi dòng có mô tả ngắn, bấm vào để đọc chi tiết.
- Không hiện tên người chơi, không cho biết ai giữ role nào hay ai còn sống.
- Danh sách giữ nguyên suốt ván, kể cả khi có người đổi role.
- Quản trò mở từ bảng quản trò rồi đưa máy cho người chơi đọc. Quản trò nhấn giữ mới quay lại bảng.

### Nội dung mô tả
| Phần | Gồm | Nguồn |
|---|---|---|
| Mô tả ngắn | 1–2 câu về việc role làm được | `01`, chỉnh theo `03` ở chỗ khác nhau |
| Chi tiết | Cách dùng kỹ năng, thời điểm, giới hạn, điều kiện thắng | Viết mới theo `03` |

Nếu luật tùy chọn của ván làm thay đổi kỹ năng thì cả hai phần mô tả ghi theo luật đang bật.

## 8. Nút Back trong app Android
Bổ sung 29/12/2026, chỉ áp dụng cho bản app.

| Đang ở | Back làm gì |
|---|---|
| Người chơi cầm máy, kể cả khi màn chi tiết đang mở | Về màn "Đưa máy cho..." hoặc "Trả máy cho quản trò" |
| Hộp xác nhận, ngăn kéo | Đóng, như bấm Hủy |
| Tạo ván | Lùi một bước; ở bước đầu thì về Trang chủ |
| Bảng quản trò | Về Trang chủ, ván giữ nguyên |
| Lịch sử | Từ chi tiết về danh sách, từ danh sách về Trang chủ |
| Trang chủ | Đưa app xuống nền |
| Màn chơi online (từ bản 0.2.1) | Đóng hộp đang mở. Không có hộp nào thì rời màn phòng, chỗ ngồi vẫn giữ |

## 9. Tạo ván và phát thẻ sau góp ý bản demo

Phần này cập nhật thao tác tạo ván và thời điểm mở chi tiết ở mục 7.

- Phím **Tiếp** trên bàn phím điện thoại hoặc **Enter** đưa con trỏ xuống ô tên kế tiếp. Ở ô cuối, phím **Xong** kết thúc nhập tên. Quản trò bấm **Tiếp theo** để sang bước khác.
- Sau khi xác nhận đúng tên trong lượt phát ban đầu, người chơi giữ thẻ để xem mô tả ngắn. Thả tay thì thẻ úp lại và hiện **Chuyển máy**. Sau khi cả bàn xem xong, **Xem chi tiết** có trong danh sách vai trò, khi xem lại thẻ và khi nhận vai mới. Với chế độ có bài, quản trò có thể mở danh sách ngay.
- Ván không bài mới có công tắc **Mật khẩu người chơi** ở bước luật chung, mặc định tắt. Tắt thì xác nhận tên và vào thẳng thẻ. Bật thì mỗi người có thể đặt mật khẩu theo luồng cũ. Ván đã lưu tiếp tục dùng thiết lập và mật khẩu của ván đó.

## 10. Báo riêng khi đổi vai

- Áp dụng thời điểm đổi vai theo mục 15 của `03_game_engine.md`. Ban ngày đi thẳng theo luồng công bố, thảo luận và bỏ phiếu.
- Đầu đêm có thông báo riêng, app trước hết chỉ nhắc cả làng nhắm mắt. Quản trò nhấn **Tiếp theo** để thấy người cần gọi, rồi chạm vai và đưa máy để chỉ người đó xem vai mới.
- Nếu có nhiều người, quản trò lần lượt xử lý thông báo trước lượt gọi đêm. Người đã chết không có thông báo riêng. Khi app xuống nền trên Android, màn thông báo đang mở quay về lời nhắc nhắm mắt.

## 11. Link ở chân Trang chủ

- Chân Trang chủ có ba link: **GitHub** mở kho mã, **Báo lỗi** và **Đề xuất tính năng** mở trang tạo issue với nhãn `bug` hoặc `enhancement`. Bản APK có thêm **Mở bản web**.
- Link mở ở tab mới trên web và ở trình duyệt của máy trên APK. Cần có mạng. Người gửi issue cần đăng nhập GitHub.

## 12. Menu, Cài đặt và chơi online

Bổ sung cho mục 1, từ bản 0.2.1.

| Màn | Mở từ đâu | Nội dung |
|---|---|---|
| Luật chơi | Trang chủ | Cách chơi trên một máy, một đêm, một ngày, điều kiện thắng |
| Album thẻ | Trang chủ | Mọi thẻ đang dùng, bấm để đọc chi tiết |
| Cài đặt | Trang chủ và nút bánh răng ở góc phải phía trên của mọi màn | Hiệu ứng chuyển động, cảnh nền động, âm thanh, âm lượng, rung, ngôn ngữ |
| Chơi online | Trang chủ, nút **Chơi online**. Đang giữ chỗ trong một phòng thì nút ghi **Trở lại phòng** | Tạo phòng, nhập mã phòng, danh sách phòng đã lưu |
| Chọn chỗ trong phòng | Mã phòng hoặc link mời | Tên, mật khẩu chỗ ngồi, ảnh đại diện. Tên đã có trong phòng thì nhập mật khẩu để vào lại chỗ đó. Ván đang chạy thì vào xem |
| Phòng chờ | Sau khi vào phòng | Người chơi, chat chung, **Các thẻ trong ván**. Chủ phòng chọn vai, luật, thời gian, xếp chỗ và bắt đầu |
| Màn chơi online | Khi chủ phòng bấm **Bắt đầu** | Theo `11_online` mục 1 và `07_ui` mục 13 |

- Luật chơi, Album thẻ và Cài đặt dùng được khi tắt mạng. Chơi online cần mạng.
- Các mục 1–11 ở trên nói về ván trên một máy. Ván online không có quản trò, không có Hoàn tác và không lưu vào Lịch sử.
