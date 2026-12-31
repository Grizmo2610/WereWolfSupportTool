# 10 - Kịch bản test

## 1. Cách dùng
- Làm trực tiếp trên app như một quản trò thật. Mỗi kịch bản là một ván mới, trừ khi ghi khác.
- **Ván mẫu:** chế độ có bài để tự gán được role. 8 người theo thứ tự ghế: An, Bình, Chi, Dũng, Hà, Khoa, Lan, Minh. Dũng là Sói. Luật tùy chọn để mặc định.
- **Ván nhỏ:** như ván mẫu nhưng chỉ có 4 người đầu: An, Bình, Chi, Dũng.
- Người không được ghi role là Dân thường. Lượt không được nhắc tới thì bấm **Bỏ qua**. Ngày không được nhắc tới thì chọn "Không ai".
- Đêm 1 của chế độ có bài: gán tên cho mọi role ghi ở cột Chuẩn bị, kể cả role chưa dùng kỹ năng đêm đó. Role không thức đêm thì gán tên rồi sang lượt kế.
- Chọn mục tiêu xong luôn bấm **Xác nhận**. Các đòn trong đêm chỉ có kết quả sau **Chốt đêm**.
- Kịch bản cần so sánh một luật tùy chọn khi tắt và khi bật thì chơi hai ván riêng, đặt luật trước khi bắt đầu.
- Đạt khi mọi kết quả mong đợi đều đúng và log ghi đúng những gì đã xảy ra.

## 2. Tạo ván và chỗ ngồi
| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| A1 | Màn Tạo ván, đang hợp lệ | Lần lượt đổi một thứ rồi trả lại: hai người trùng tên; không có Sói; 1 Song Sinh; có Bà Ngoại mà không có Khăn Đỏ; có Khăn Đỏ mà không có Bà Ngoại | Mỗi lần đều báo đúng lỗi và không cho bắt đầu |
| A2 | Không bài, 8 người | Chọn 7 role, rồi 8, rồi 9 | Chỉ khi đủ 8 role mới bắt đầu được |
| A3 | Có bài, 8 người | Chọn 1 Sói, 1 Tiên Tri. Ở ván khác chọn 9 role | 2 role: bắt đầu được, 6 người còn lại được tính là Dân thường. 9 role: không bắt đầu được |
| A4 | Ván mẫu, chưa bắt đầu | Kéo Dũng vào giữa An và Bình | Thứ tự: An, Dũng, Bình, Chi, Hà, Khoa, Lan, Minh. Số ghế cập nhật ngay |
| A5 | Tiếp A4 | Xem ô cuối. Trên máy tính, bấm chuột vào một ô rồi kéo ngay, không giữ | Ô cuối ghi "Cạnh ghế 1". Ô đi theo chuột ngay, các ô khác dạt ra |
| A6 | Tiếp A4 | Chọn ô Dũng bằng bàn phím, bấm phím mũi tên phải hai lần | Thứ tự về lại An, Bình, Chi, Dũng, Hà, Khoa, Lan, Minh |
| A7 | Màn Tạo ván | Tìm Ma Cà Rồng trong danh sách role | Không có. Bắt đầu ván thì trang "Các role trong ván" và lượt đêm cũng không có |
| A8 | Màn Tạo ván trên điện thoại, 12 người | Kéo người ở ghế 1 xuống sát mép dưới rồi thả ở ghế cuối | Lưới tự cuộn, các ô khác dạt ra, số ghế cập nhật khi thả. Ô cuối ghi "Cạnh ghế 1". Màu lặp lại sau 8 người nhưng luôn kèm số ghế |
| A9 | Màn Tạo ván | Ở bước role: xem dòng Tiên Tri, Phù Thủy, Bảo Vệ và Kẻ Phá Rối khi số lượng là 0, thêm từng role rồi bấm bánh răng. Xem dòng Dân thường. Sang bước luật | Số lượng 0 thì không có bánh răng, thêm role thì có, Dân thường không bao giờ có. "Tiên Tri thấy phe Trung lập" và "Thông báo khi Kẻ Phá Rối dùng kỹ năng" nằm trong cài đặt của role và đang tắt. Bước luật chỉ còn "Lộ role khi chết" và thời gian. Không có luật cho Kẻ Bị Nguyền chết vì nguyên nhân khác thành Sói, không có luật "Sói không chốt thì không ai chết" |
| A10 | Màn Xếp chỗ trên điện thoại | Kéo ở dấu chấm góc ô; chạm giữ ngắn trên ô rồi kéo; vuốt nhanh trên ô | Hai cách đầu dời được ô. Vuốt nhanh thì trang cuộn, thứ tự giữ nguyên |
| A11 | Màn Xếp chỗ, và **Sửa chỗ ngồi** giữa ván | Kéo nhiều người liên tiếp. Xen vào: bấm đúp một ô, bôi đen chữ trên trang rồi kéo, kéo tiếp khi ô trước còn đang trượt | Lần nào cũng kéo được và ô về đúng chỗ thả |

## 3. Phát role và giữ kín role
Dùng chế độ không bài, 8 người theo thứ tự ghế của ván mẫu, có 1 Sói, 1 Tiên Tri và 6 Dân thường, trừ khi ghi khác.

Khi kiểm tra luồng phát thẻ hiện tại, theo M4 ở mục 13. Với B1–B2, kiểm tra nút **Chuyển máy** sau khi thả thẻ. B3 và B5 áp dụng khi xem lại thẻ sau khi phát xong.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| B1 | Máy đang ở lượt của An | An giữ thẻ rồi thả tay | Đang giữ: hiện tên role, phe, mô tả ngắn, không có nút. Thả tay: thẻ úp, hiện **Xem chi tiết** và **Chuyển máy** |
| B2 | Lượt của An, chưa xem thẻ | Nhìn màn hình | Chưa có hai nút |
| B3 | An đã xem thẻ | Bấm **Xem chi tiết**, rồi **Đóng** | Màn chi tiết không có nút **Chuyển máy**. Đóng thì về thẻ úp |
| B4 | An đang giữ thẻ | Chuyển sang app khác rồi quay lại | Thẻ đã úp |
| B5 | An đang mở màn chi tiết | Chuyển sang app khác rồi quay lại | Màn chi tiết đã đóng, thẻ úp |
| B6 | An đã chuyển máy, Bình đang xem thẻ | Tải lại trang, bấm Tiếp tục nếu app về Trang chủ. Làm lại với nút Back | Cả hai lần đều về màn "Đưa máy cho Bình". Không thấy thẻ của An hay Bình, không vào được bảng quản trò |
| B7 | Minh là người cuối, đã xem thẻ | Bấm **Chuyển máy** | Hiện "Trả máy cho quản trò". Chạm nhanh không mở được bảng, giữ 1 giây mới mở |
| B8 | An có đặt pass | Quản trò mở Xem lại thẻ, chọn An, nhập sai rồi nhập đúng | Sai: không xem được. Đúng: xem được, nút là **Xong** và đưa về danh sách tên |
| B9 | An đã đặt pass rồi quên | Quản trò đặt lại pass cho An. An thử pass cũ rồi pass mới | Pass cũ không xem được. Pass mới xem được thẻ, role không đổi |
| B10 | Đang trong ván | Quản trò mở "Các role trong ván" và đưa máy. Mở chi tiết một role rồi **Đóng** | Có mọi role đã chọn kèm mô tả, chia theo phe. Đóng thì về lại danh sách. Không có tên người chơi hay ai còn sống. Phải nhấn giữ mới về bảng |
| B11 | Người chơi đang cầm máy ở một trong ba màn: Xem lại thẻ, Các role trong ván, xem role mới (làm F1) | Ở từng màn, thử tải lại trang, bấm Back, và mở lại app rồi bấm Tiếp tục | Luôn về màn "Đưa máy cho..." hoặc "Trả máy cho quản trò". Không hiện thẻ và không mở thẳng bảng quản trò |
| B12 | An là Dân thường, Bình là Sói | Lần lượt xem thẻ của từng người, thả tay và bấm ngay vào chỗ nút, rồi bấm lại sau nửa giây | Bấm ngay khi vừa thả thì không có gì xảy ra. Mặt sau thẻ, màu và vị trí hai nút giống nhau ở cả hai người |
| B13 | Có Cupid. Đêm 1 ghép An với Hà | Mở Xem lại thẻ, chọn An, giữ từng thẻ, mở **Xem chi tiết**, rồi **Xong** | Có 2 thẻ, giữ thẻ nào chỉ mở thẻ đó. Màn chi tiết giải thích cả hai. **Xong** về danh sách tên |
| B14 | Có Bảo Vệ. Một ván bật, một ván tắt "Bảo Vệ tự bảo vệ" | Mở chi tiết Bảo Vệ ở mỗi ván | Mô tả ghi đúng theo luật của ván đó |
| B15 | Lượt của An | Xoay ngang điện thoại rồi giữ thẻ. Trên máy tính thì giữ phím cách. Bật giảm chuyển động rồi giữ thẻ | Thẻ co theo chiều cao, mô tả vẫn chỉ hiện khi giữ. Phím cách mở thẻ, thả ra thì úp. Khi giảm chuyển động, thẻ đổi mặt ngay |
| B16 | Đang trong đêm 1, Dũng đã gán Sói | Trên máy tính, xem cột trái, bấm **Người chơi**, bấm thẻ Dũng, bấm **Người chơi** hai lần | Lúc đầu không thấy ai. Mở ra toàn thẻ úp. Chỉ thẻ Dũng lật ra Sói. Đóng rồi mở lại thì mọi thẻ đều úp |
| B17 | Máy đang tắt hiệu ứng động | Mở **Cài đặt**, bật **Hiệu ứng chuyển động**, tải lại, mở bảng điều khiển, một thẻ và cài đặt sau bánh răng. Sau đó tắt nút | Khi bật: ngăn kéo trượt, thẻ lật, cài đặt mở dần, lựa chọn còn nguyên sau khi tải lại. Khi tắt: mọi thứ đổi ngay |

## 4. Ban đêm
Dùng ván mẫu.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| C1 | Bình là Tiên Tri | Đêm 1 bắt đầu | App gọi Sói rồi Tiên Tri. Mỗi role phải gán đủ tên mới đi tiếp. Người chưa gán là Dân thường |
| C2 | Bình là Tiên Tri | Đêm 1 Sói cắn Bình. Sang đêm 2 | Vẫn có lượt Tiên Tri, ghi "Gọi giả" và chỉ có nút **Lượt kế** |
| C3 | Ván mẫu | Đêm 1 Sói bỏ qua | Không ai chết |
| C4 | Bình là Bảo Vệ | Đêm 1 Sói cắn An, Bình che An. Sang đêm 2 | Đêm 1 không ai chết. Đêm 2 tên An bị mờ trong lượt Bảo Vệ |
| C5 | Bình là Bảo Vệ, Chi là Phù Thủy | Bình che An, Chi độc An | An chết vì độc |
| C6 | Bình là Mục Sư, Chi là Nữ Thợ Săn | Đêm 1 Bình chọn An. Đêm 2 Sói cắn An. Đêm 3 Chi giết An. Sang đêm 4 | Đêm 2 An sống và lượt Mục Sư là gọi giả. Đêm 3 An chết. Đêm 4 lượt Nữ Thợ Săn là gọi giả |
| C7 | Bình là Con Lai, Chi là Kẻ Chán Đời, An là Tiên Tri | Đêm 1 soi Dũng, đêm 2 soi Bình, đêm 3 soi Chi | "Sói", "Sói", "Dân làng" |
| C8 | An là Tiên Tri Bí Ẩn, Bình là Con Lai | Đêm 1 soi Bình | Hiện đúng "Con Lai" |
| C9 | An là Ngoại Cảm, Bình là Con Lai | Đêm 1 chọn Dũng và Bình. Đêm 2 chọn Dũng và Chi | Đêm 1 cùng phe. Đêm 2 khác phe |
| C10 | Bình là Thanh Niên Cứng | Đêm 1 Sói cắn Bình. Đêm 2 Sói bỏ qua | Sáng 1 Bình còn sống. Sáng 2 Bình chết |
| C11 | Bình là Người Bị Bệnh | Đêm 1 Sói cắn Bình. Sang đêm 2. Đêm 3 Sói cắn An | Sáng 1 Bình chết. Đêm 2 Sói không cắn được, không ai chết. Sáng 3 An chết |
| C12 | Bình là Pháp Sư, Chi là Mụ Già | Đêm 1 Bình chọn An, Chi chọn Hà | Ngày 1: An có nhãn "Cấm nói". Hà có nhãn "Cấm nói" và "Không vote". Ngày 2 các nhãn đó hết |
| C13 | Bình là Con Bạc | Đêm 1 gán Bình. Đêm 2 bấm xác nhận ở lượt Con Bạc, rồi **Chốt đêm** | Đêm 1 chỉ gán tên, app không chọn ai. Đêm 2 app chọn ngẫu nhiên: trúng Dũng thì Dũng chết và Dân thắng, trượt thì Bình chết và ván tiếp tục |
| C14 | Dũng là Sói Đầu Đàn, Bình là Bảo Vệ | Đêm 1 Dũng chọn An và bật **Dùng kỹ năng**, Bình che An. Sang đêm 2 | An sống và không thành Sói. Đêm 2 không còn dùng được kỹ năng này |
| C15 | An là Bà Ngoại, Bình là Khăn Đỏ | Đêm 1 Sói cắn An. Sang đêm 2 | Đêm 2 có lượt Khăn Đỏ, app hiện Dũng là Sói |
| C16 | Bình là Bảo Vệ | Đêm 1 Sói cắn Bình, Bình tự che. Sang đêm 2. Ở ván khác tắt "Bảo Vệ tự bảo vệ" | Bật: Bình sống, đêm 2 tên Bình bị mờ trong lượt Bảo Vệ. Tắt: tên Bình bị mờ ngay từ đêm 1 |
| C17 | Đang giữa lượt Sói ở đêm 1 | Tìm cách sửa chỗ ngồi. Thử lại ở ngày 1 | Giữa lượt Sói không sửa được. Ngày 1 sửa được |
| C18 | An là Thám Tử | Đêm 1 chọn Chi, xác nhận. Sang đêm 2 | Khi chọn Chi, Bình và Dũng được viền theo. Kết quả "Có Sói", vì Dũng ngồi cạnh Chi. Không nói là ai. Đêm 2 lượt Thám Tử là gọi giả |
| C19 | An là Thám Tử, Bình là Con Lai | Đêm 1 chọn Bình | "Không có Sói": An, Bình, Chi đều không phải Sói |
| C20 | An là Thám Tử | Đêm 1 Sói cắn Chi, An bỏ qua. Đêm 2 An chọn Bình | "Có Sói", vì Chi đã chết nên tính sang Dũng |
| C21 | Minh là Sói thay cho Dũng, Hà là Thám Tử | Đêm 1 chọn An | "Có Sói", vì Minh ở ghế cuối ngồi cạnh An |
| C22 | Chi là Phù Thủy | Sói bỏ qua, Chi độc An | An chết vì độc. Sói bỏ qua không chặn các đòn khác |
| C23 | Có 2 Sói là Dũng và Khoa, Hà là Hoàng Tử | Đêm 1 gán Dũng, rồi Khoa, rồi thử chọn Dũng làm mục tiêu | Bộ đếm hiện "Sói 1/2" rồi "Sói 2/2", đủ 2 mới được chọn mục tiêu. Dũng và Khoa bị mờ. Hà được gán tên nhưng không có thao tác kỹ năng |
| C24 | Dũng là Sói, Khoa là Sói Ăn Chay, Hà là Sói Tiên Tri, Bình là Con Lai, Chi là Kẻ Chán Đời | Đêm 1 và 2 Sói bỏ qua. Hà soi Bình đêm 1, soi Chi đêm 2 | Dũng, Khoa, Hà đều bị mờ khi chọn người để cắn. Kết quả soi: "Sói", rồi "Dân làng" |
| C25 | An và Bình là Song Sinh | Chơi đêm 1, sang đêm 2 | Đêm 1 có lượt Song Sinh, gán đủ 2 người mới đi tiếp. Đêm 2 không còn lượt này |
| C26 | Ván mẫu | Đêm 1 Sói cắn An. Bấm **Chốt đêm** rồi hủy ở bước xác nhận. Bấm lại và xác nhận | Hủy: vẫn ở tóm tắt, lựa chọn cắn An còn nguyên. Xác nhận: An chết, log ghi một lần |
| C27 | An là Tiên Tri, Bình là Ngoại Cảm, Chi là Kẻ Chán Đời. Bật "Tiên Tri thấy phe Trung lập" | Đêm 1 An soi Chi, Bình chọn Chi và Hà. Đêm 2 An soi Hà | An: "Trung lập", rồi "Dân làng". Bình: khác phe. Khi tắt luật này thì An thấy Chi là "Dân làng" và Bình được báo cùng phe |
| C28 | An là Sát Nhân Đơn Độc | Đêm 1 Sói bỏ qua, An chọn Dũng | Chọn được Dũng. Dũng chết, ván chưa kết thúc |
| C29 | An là Bà Ngoại, Bình là Khăn Đỏ | Chơi lượt của hai role ở đêm 1, sang đêm 2 | Lời dẫn đêm 1 cho Bà Ngoại giữ mắt mở, gọi Khăn Đỏ dậy để hai người nhận ra nhau, rồi cho cả hai ngủ. App không hiện Sói nào. Đêm 2 không có lượt của hai role này |

## 5. Bình cứu
Dùng ván mẫu, Chi là Phù Thủy. Mỗi dòng là một ván riêng.

| Mã | Chuẩn bị | Thao tác trong đêm | Kết quả mong đợi |
|---|---|---|---|
| D1 | | Sói cắn An, Chi cứu An | Không ai chết |
| D2 | Bình là Nữ Thợ Săn | Sói cắn Minh, Chi cứu An, Bình giết An | Minh chết, An sống |
| D3 | Bình là Sát Nhân Đơn Độc | Sói cắn Minh, Chi cứu An, Bình giết An | Minh chết, An sống |
| D4 | Bật "Dùng 2 bình một đêm" | Chi cứu An và độc An | An sống, cả hai bình đều hết |
| D5 | Bình là Cupid, ghép An với Hà | Sói cắn An, Chi cứu Hà | An chết, Hà sống |
| D6 | Bình là Con Bạc | Đêm 2 Chi cứu Bình, Con Bạc trượt | Bình sống. Nếu Con Bạc trúng Sói thì làm lại bằng ván mới |
| D7 | Bình là Thanh Niên Cứng | Đêm 1 Sói cắn Bình. Đêm 2 Chi cứu Bình | Bình không chết ở đêm 2 |
| D8 | Bình là Người Bị Bệnh | Đêm 1 Sói cắn Bình, Chi cứu Bình | Bình sống, đêm 2 Sói vẫn cắn được |
| D9 | | Đêm 1 Sói cắn An, Chi cứu Hà. Sang đêm 2. Chơi hai ván, bật rồi tắt "Cứu nhầm vẫn mất bình" | An chết ở cả hai ván. Đêm 2 nút **Cứu** bị mờ khi bật luật, còn dùng được khi tắt |
| D10 | Hai ván: tắt rồi bật "Phù Thủy được báo người bị cắn" | Sói cắn An, sang lượt Phù Thủy | Tắt: không hiện ai bị cắn. Bật: hiện An bị cắn |
| D11 | Bình là Thanh Niên Cứng | Đêm 1 Sói cắn Bình, Chi cứu Bình. Sang đêm 2, Sói bỏ qua | Bình sống qua cả hai đêm |
| D12 | An là Khủng Bố | Sói cắn An, Chi cứu Bình | An và Minh chết, Bình sống. Chi không bị tính thay cho Bình |
| D13 | An là Thợ Săn | Sói cắn An, Chi cứu Hà, An đánh dấu Hà | An chết, Hà sống |
| D14 | Luật mặc định | Đêm 1 Chi cứu An, rồi thử độc Hà. Đêm 2 Chi độc Hà | Đêm 1 không dùng được bình thứ hai. Đêm 2 bình độc vẫn còn và Hà chết |
| D15 | An là Kẻ Bị Nguyền, Bình là Tiên Tri | Đêm 1 Sói cắn An, Chi cứu An. Đêm 2 Bình soi An | An sống, vẫn là Kẻ Bị Nguyền. Kết quả soi là "Dân làng" |
| D16 | Dũng là Sói Đầu Đàn | Đêm 1 Dũng chọn An và bật **Dùng kỹ năng**, Chi cứu An. Sang đêm 2 | An sống, giữ role cũ. Đêm 2 không còn dùng được kỹ năng này |

## 6. Chết dây chuyền và hàng xóm
Dùng ván mẫu.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| E1 | An là Khủng Bố | Đêm 1 Sói cắn An | An, Bình và Minh chết: ghế cuối nằm cạnh ghế đầu |
| E2 | An là Khủng Bố | Đêm 1 Sói cắn Bình. Đêm 2 Sói cắn An | Đêm 2 An, Chi và Minh chết: bỏ qua Bình đã chết |
| E3 | An là Khủng Bố | Ngày 1 bấm **Sửa chỗ ngồi**, kéo Hà vào giữa An và Bình, xác nhận. Đêm 2 Sói cắn An | An, Hà và Minh chết. Bình sống |
| E4 | An là Khủng Bố, ván mới | Ngày 1 sửa chỗ như E3 rồi hoàn tác ngay. Đêm 2 Sói cắn An | Sau hoàn tác, thứ tự về như ban đầu. An, Bình và Minh chết |
| E5 | An là Cupid, ghép Bình với Hà | Đêm 1 Sói cắn Bình | Bình và Hà chết |
| E6 | An là Thợ Săn | Đêm 1 An đánh dấu Hà, Sói cắn An | An và Hà chết |
| E7 | An là Thợ Săn, Chi là Cupid ghép Bình với Hà | Đêm 1 An đánh dấu Bình, Sói cắn An | An, Bình và Hà chết. Mỗi người chỉ hiện một nguyên nhân |
| E8 | An là Khủng Bố, Hà là Phù Thủy | Đêm 1 Sói cắn An, Hà độc Bình | An, Bình, Chi và Minh chết: Bình đã chết vì độc nên tính sang Chi |
| E9 | An là Khủng Bố | Ngày 1 treo An. Sang ngày 2 | An, Bình và Minh chết. Ngày 1 phần đọc cho làng chỉ có An, Bình và Minh có nhãn "Chờ công bố". Sáng 2 đọc tên Bình và Minh |
| E10 | Bình là Phù Thủy | Đêm 1 Sói cắn An, Bình độc An | An chết, phần kết quả chỉ ghi một nguyên nhân. Log vẫn có cả hai hành động |
| E11 | An là Thợ Săn | Đêm 1 An đánh dấu Hà, Sói bỏ qua. Ngày 1 treo An. Sang ngày 2 | An và Hà chết. Ngày 1 chỉ đọc An, sáng 2 đọc Hà |
| E12 | An là Thợ Săn | Đêm 1 tìm nút **Bỏ qua** ở lượt Thợ Săn, rồi đánh dấu Hà, Sói bỏ qua. Đêm 2 Sói cắn An | Đêm 1 không có nút **Bỏ qua**. Đêm 2 không có lượt Thợ Săn, kể cả gọi giả. An và Hà chết |
| E13 | An là Khủng Bố, Bình là Tiên Tri | Ngày 1 treo An. Đêm 2 Bình soi Dũng | Bình có nhãn "Chờ công bố" nhưng đêm 2 vẫn có lượt thật, kết quả là "Sói". Sáng 2 đọc tên Bình và Minh |
| E14 | An là Khủng Bố | Ngày 1 treo An. Đêm 2 Sói cắn Bình | Chọn được Bình. Sáng 2 chỉ đọc tên Bình và Minh, không ai chết thêm |
| E15 | An là Khủng Bố, Bình là Tiên Tri, Chi là Tiên Tri Tập Sự | Ngày 1 treo An. Đêm 2 Bình soi Hà. Đêm 3 Chi soi Dũng | Đêm 2 Bình còn được soi, Chi chưa được soi. Sáng 2 đọc tên Bình và Minh. Đêm 3 Chi soi ra "Sói" |

## 7. Đổi role giữa ván
Dùng ván mẫu.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| F1 | An là Kẻ Bị Nguyền, Bình là Tiên Tri | Đêm 1 Sói cắn An. Đêm 2 Bình soi An | Đêm 1 không ai chết, app báo An thành Sói và có nút **Cho xem role mới**. Đêm 2 kết quả là "Sói" |
| F2 | An là Kẻ Bị Nguyền, Bình là Bảo Vệ | Sói cắn An, Bình che An | An vẫn là Kẻ Bị Nguyền |
| F3 | Dũng là Sói Đầu Đàn | Đêm 1 chọn An và bật **Dùng kỹ năng**. Sang đêm 2 | An sống và thành Sói. Đêm 2 không dùng lại được kỹ năng này |
| F4 | An là Tiên Tri, Bình là Tiên Tri Tập Sự | Đêm 1 Sói cắn An. Đêm 2 Bình soi Dũng | Đêm 1 Bình chỉ được gán tên, chưa được soi. App báo sau **Chốt đêm**. Đêm 2 kết quả là "Sói" |
| F5 | An là Tiên Tri, Bình là Tiên Tri Tập Sự | Ngày 1 treo An. Sang đêm 2 | App báo ở đầu đêm 2, không báo giữa ban ngày. Bình được soi |
| F6 | An là Tiên Tri, Bình là Bà Đồng | Đêm 1 Sói cắn An. Đêm 2 Bình soi Chi | Đêm 1 Bình chưa được soi. App báo Bình thành Sói Tiên Tri. Đêm 2 kết quả là "Dân làng" |
| F7 | An là Nhân Bản, Bình là Bảo Vệ | Đêm 1 An chọn Bình, Sói cắn Bình | App báo An thành Bảo Vệ. Đêm 2 An được chọn người để che |
| F8 | An là Kẻ Phá Rối, Bình là Tiên Tri. Tắt "Thông báo khi Kẻ Phá Rối dùng kỹ năng" | Đêm 1 An thử chọn chính mình, rồi chọn Bình và Hà. Đêm 2 Hà soi Dũng | Ô của An bị mờ, chọn đủ 2 người mới xác nhận được. Sau **Chốt đêm** app báo Bình thành Dân thường, Hà thành Tiên Tri, từng người xem riêng thẻ mới. Sáng 1 không có thông báo cho làng. Đêm 2 kết quả soi là "Sói", lượt Kẻ Phá Rối là gọi giả |
| F9 | An là Bợm Nhậu, Bình là Tiên Tri, Chi là Bảo Vệ | Đêm 1 Sói cắn Bình, các đêm sau bỏ qua. Chơi đến khi app báo An tỉnh rượu, rồi thêm 2 đêm nữa. Quá đêm 10 chưa tỉnh thì ghi "chưa quan sát được" và chơi ván mới | Không tỉnh ở đêm 1. Role mới nằm trong danh sách ở `03` mục 7, không phải Tiên Tri hay Bảo Vệ. Không đổi role lần hai |
| F10 | Làm F1 đến bước **Cho xem role mới** | Đưa máy, xem thẻ, bấm **Xong** | Hiện "Trả máy cho quản trò", phải nhấn giữ mới về bảng |
| F11 | An là Kẻ Bị Nguyền, Bình là Phù Thủy | Đêm 1 Sói bỏ qua, Bình độc An | An chết, không thành Sói |
| F12 | An là Kẻ Bị Nguyền, Bình là Cupid ghép An với Hà | Đêm 1 Sói cắn Hà | An và Hà chết. An không thành Sói |
| F13 | An là Kẻ Bị Nguyền | Ngày 1 treo An | An chết, không thành Sói |
| F14 | An là Kẻ Bị Nguyền, Bình là Khủng Bố | Đêm 1 Sói cắn Bình | An, Bình và Chi chết. An không thành Sói |
| F15 | An là Kẻ Bị Nguyền, Bình là Khủng Bố | Ngày 1 treo Bình. Sang ngày 2 | An, Bình và Chi chết. An không thành Sói. Sáng 2 mới đọc tên An và Chi |
| F16 | An là Kẻ Bị Nguyền, Bình là Phù Thủy | Đêm 1 Sói cắn An, Bình độc An | An chết |
| F17 | Như F8 nhưng bật "Thông báo khi Kẻ Phá Rối dùng kỹ năng" | Đêm 1 An chọn Bình và Hà. Chơi hết ngày 1. Đêm 2 Hà soi Dũng | Sáng 1 app nhắc báo cho làng là kỹ năng đã được dùng, không nói đổi ai. Trong ngày 1 Bình vẫn là Tiên Tri. Đầu đêm 2 app báo đổi role rồi mới gọi các lượt. Hà soi ra "Sói" |
| F18 | An là Kẻ Phá Rối, Chi là Tiên Tri. Tắt thông báo | Đêm 1 An chọn Bình và Dũng. Đêm 2 Chi soi Dũng, Sói bỏ qua. Ngày 2 treo Bình | Bình thành Sói, Dũng thành Dân thường. Kết quả soi Dũng là "Dân làng". Treo Bình thì Dân thắng |
| F19 | An là Kẻ Phá Rối, Chi là Phù Thủy. Tắt thông báo | Đêm 1 Chi cứu Lan, An chọn Chi và Hà. Xem lượt Phù Thủy ở đêm 2 | Hà là Phù Thủy và có đủ 2 bình |
| F20 | An là Nhân Bản, Chi là Phù Thủy | Đêm 1 An chọn Chi, Sói cắn Chi, Chi cứu Lan. Xem lượt Phù Thủy ở đêm 2 | Chi chết, An thành Phù Thủy và có đủ 2 bình |
| F21 | An là Kẻ Phá Rối, Bình là Tiên Tri. Tắt thông báo | Đêm 1 Sói cắn Bình, An chọn Bình và Hà. Đêm 2 Hà soi Dũng | Bình chết. Hà thành Tiên Tri, chỉ Hà được gọi dậy xem thẻ mới. Đêm 2 kết quả là "Sói" |
| F22 | Như F21 nhưng bật thông báo | Đêm 1 Sói bỏ qua, An chọn Bình và Hà. Ngày 1 treo Bình. Đêm 2 Hà soi Dũng | Đầu đêm 2 Hà thành Tiên Tri, Bình vẫn chết. Kết quả soi là "Sói" |
| F23 | An là Kẻ Phá Rối, Bình là Phù Thủy. Dũng và Khoa là Sói | Đêm 1 Sói bỏ qua, Bình độc Dũng, An chọn Dũng và Hà. Ngày 1 không treo ai. Sang đêm 2 | Sáng 1 Dũng chết, ván tiếp tục vì còn Khoa. Đầu đêm 2 Hà thành Sói và được gọi dậy xem thẻ mới, Dũng vẫn chết |
| F24 | An là Kẻ Phá Rối, Bình là Phù Thủy. Tắt thông báo | Đêm 1 Sói cắn Hà, Bình độc Lan, An chọn Hà và Lan | Hà và Lan chết. App không báo ai đổi role |
| F25 | An là Kẻ Phá Rối, Bình là Thợ Săn | Đêm 1 Bình đánh dấu Lan, Sói bỏ qua, An chọn Bình và Hà. Đầu đêm 2 Hà xem thẻ mới rồi đánh dấu Minh, Sói bỏ qua. Ngày 2 treo Hà. Sang ngày 3 | App mở lượt đánh dấu cho Hà ngay sau khi xem thẻ. Hà và Minh chết, Lan sống |
| F26 | An là Kẻ Phá Rối, Bình là Cupid | Đêm 1 Bình ghép Chi với Lan, Sói bỏ qua, An chọn Bình và Hà. Đầu đêm 2 Hà xem thẻ mới, thử chọn Chi, rồi ghép Khoa với Minh, Sói bỏ qua. Ngày 2 treo Khoa. Sang ngày 3 | Chi và Lan bị mờ, ghi "Đang có cặp". Khoa và Minh chết, Chi và Lan còn sống và vẫn là một cặp |
| F27 | Ván nhỏ. An là Kẻ Phá Rối, Bình là Cupid. Tắt thông báo | Đêm 1 Bình ghép Chi với Dũng, Sói cắn An, An chọn Bình và Chi | An chết, Chi thành Cupid. Chỉ còn Bình chưa có cặp nên app báo không đủ người và bỏ qua lượt ghép. Ván tiếp tục |

## 8. Ban ngày
Dùng ván mẫu.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| G1 | Ngày 1 | Bật đồng hồ, tạm dừng, chạy tiếp, để hết giờ | Tạm dừng thì số đứng yên. Sắp hết giờ thì đổi màu cảnh báo. Hết giờ chỉ báo, đứng ở 0:00, không tự sang bước vote |
| G2 | Ngày 1 | Chọn "Không ai", xác nhận | Không ai chết, có nút **Sang đêm** |
| G3 | An là Hoàng Tử | Ngày 1 treo An. Ngày 2 thử treo An lần nữa, rồi treo Bình | Ngày 1 An lộ bài và sống. Ngày 2 ô của An ghi "Hoàng Tử đã lộ bài", không chọn được; Bình vẫn treo được. Ván đã lưu trước bản 0.2.1 vẫn treo được An và An chết |
| G4 | An là Sói Con. Bật "Lộ role khi chết" và "Sói Con chết: làng treo 2 người" | Ngày 1 treo An. Ngày 2 treo Bình rồi Chi. Sang ngày 3 | Ngày 2 app nhắc được treo 2 người, xử lý xong Bình mới tới lượt thứ hai, Bình bị mờ. Ngày 3 chỉ treo 1 người |
| G5 | An là Sói Con, Bình là Kẻ Chán Đời. Bật "Lộ role khi chết" và "Sói Con chết: làng treo 2 người" | Ngày 1 treo An. Ngày 2 treo Bình | Kẻ Chán Đời thắng ngay, không treo người thứ hai |
| G6 | An là Cupid, ghép Bình với Hà | Ngày 1 treo Bình. Sang ngày 2 | Bình và Hà chết. Ngày 1 chỉ đọc Bình, sáng 2 đọc Hà |
| G7 | Hai ván: tắt rồi bật "Lộ role khi chết" | Đêm 1 Sói cắn An, xem phần đọc cho làng | Tắt: không có role. Bật: có role của An |
| G8 | Ngày 1 | Bật đồng hồ rồi kết thúc sớm | Đồng hồ dừng. App chờ quản trò, không tự chọn ai và không tự sang đêm |
| G9 | 5 người: An, Bình, Chi, Dũng, Hà. An là Sói Con, Dũng là Sói, Chi là Phù Thủy. Bật "Lộ role khi chết" và "Sói Con chết: làng treo 2 người" | Đêm 1 Sói cắn Hà, Chi độc An. Ngày 1 treo Bình | Ngày 1 app nhắc được treo 2 người. Treo Bình xong Sói thắng ngay, không có lượt treo thứ hai |
| G10 | An là Sói Con. Bật "Lộ role khi chết" và "Sói Con chết: làng treo 2 người" | Ngày 1 treo An. Ngày 2 lượt đầu chọn "Không ai", lượt sau treo Chi | Chọn "Không ai" xong vẫn còn lượt thứ hai. Chi chết |
| G11 | Ngày 1 | Chọn Bình, bấm **Xác nhận** rồi hủy ở bước xác nhận. Đổi sang "Không ai" và xác nhận | Bình còn sống, log không ghi treo Bình |
| G12 | An là Sói Con, Bình là Khủng Bố. Bật "Lộ role khi chết" và "Sói Con chết: làng treo 2 người" | Ngày 1 treo An. Ngày 2 treo Bình, rồi treo Chi. Sang ngày 3 | Chi và Minh chết theo Bình, có nhãn "Chờ công bố". Lượt thứ hai vẫn chọn được Chi và không ai chết thêm. Sáng 3 đọc tên Minh |

## 9. Điều kiện thắng
Dùng ván nhỏ, trừ khi ghi khác.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| H1 | | Ngày 1 treo Dũng | Dân thắng |
| H2 | Ván mẫu, An là Sát Nhân Đơn Độc | Ngày 1 treo Dũng | Ván chưa kết thúc |
| H3 | | Đêm 1 Sói cắn An. Ngày 1 treo Bình | Sói thắng khi còn Chi và Dũng |
| H4 | An là Kẻ Bị Nguyền | Đêm 1 Sói cắn An. Ngày 1 không treo ai rồi sang đêm 2 | Sau **Chốt đêm** ván chưa kết thúc. Đầu đêm 2 An hóa Sói và Sói thắng dù không ai chết |
| H5 | Dũng là Sói Cô Độc | Như H3 | Sói Cô Độc thắng |
| H6 | An là Kẻ Chán Đời | Ngày 1 treo An | Kẻ Chán Đời thắng |
| H7 | An là Kẻ Chán Đời | Đêm 1 Sói cắn An | An chết, không thắng, ván tiếp tục |
| H8 | Chi là Cupid, ghép An với Dũng | Đêm 1 Sói cắn Bình. Ngày 1 treo Chi | Cặp đôi thắng, không phải Sói |
| H9 | An và Bình là Song Sinh | Ngày 1 treo Chi. Ngày 2 treo Dũng | Song Sinh thắng, không phải Dân |
| H10 | An là Sát Nhân Đơn Độc | Đêm 1 An giết Bình. Ngày 1 treo Chi | Sát Nhân thắng, không phải Sói |
| H11 | An là Chủ Giáo Phái | Đêm 1, 2, 3 lần lượt chiêu mộ Bình, Chi, Dũng | Chốt đêm 1 và 2 chưa ai thắng. Chủ Giáo Phái thắng khi **Chốt đêm** 3 |
| H12 | Làm H1 đến lúc app báo thắng | Bấm hoàn tác thay vì **Kết thúc ván** | Dũng sống lại, về bước chọn người bị treo |
| H13 | An là Khủng Bố | Đêm 1 Sói cắn An | An, Bình và Dũng chết, còn Chi. Dân thắng |
| H14 | 5 người: An, Bình, Chi, Dũng, Hà. An là Sói Cô Độc, Dũng là Sói | Đêm 1 Sói cắn Hà | Còn 2 Sói và 2 người khác. Sói thắng, không phải Sói Cô Độc |
| H15 | An và Bình là Song Sinh, Chi là Cupid ghép An với Bình | Đêm 1 Sói cắn Chi. Ngày 1 treo Dũng | Cặp đôi thắng, không phải Song Sinh hay Dân |
| H16 | An là Sát Nhân Đơn Độc, Bình là Phù Thủy | Đêm 1 Sói cắn Bình, Bình độc Dũng, An giết Chi | Chỉ còn An. Sát Nhân thắng |
| H17 | Làm H1 đến lúc app báo thắng | Bấm **Kết thúc ván**, rồi về Trang chủ, mở Lịch sử | Màn Kết thúc có phe thắng, role của mọi người và log chia theo đêm, ngày. Ván có trong Lịch sử với cùng log |
| H18 | An là Khủng Bố | Ngày 1 treo An | Bình và Dũng chết theo, còn Chi. Dân thắng và kết thúc ngay trong ngày 1. App không báo Sói thắng |
| H19 | 5 người: An, Bình, Chi, Dũng, Hà. An là Khủng Bố, Dũng là Sói | Ngày 1 treo An | Bình và Hà chết theo, còn Chi và Dũng. Sói thắng và kết thúc ngay trong ngày 1 |
| H20 | An là Kẻ Phá Rối | Đêm 1 Sói và An bỏ qua. Ngày 1 treo Dũng | Dân thắng, màn Kết thúc ghi An thắng cùng |
| H21 | An là Kẻ Phá Rối | Đêm 1 Sói cắn An. Ngày 1 treo Dũng | Dân thắng, An không thắng cùng vì đã chết |

## 10. Hoàn tác, lưu và mở lại
Dùng ván mẫu.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| K1 | Bình là Tiên Tri. Đêm 1 đã xác nhận Sói cắn An, đang ở lượt Tiên Tri | Xem nút **Hoàn tác** rồi bấm. Xác nhận Sói cắn Bình, bỏ qua Tiên Tri, **Chốt đêm** | Nút ghi rõ thao tác sắp bỏ. Bình chết, An sống. Log chỉ có Bình |
| K2 | Bình là Con Bạc, đã xong lượt đêm 2, chưa **Chốt đêm** | Ghi lại tên app chọn. Hoàn tác lượt Con Bạc rồi làm lại, 3 lần | Lần nào cũng ra đúng tên đó |
| K3 | Bình là Tiên Tri. Đêm 1 Sói đã cắn An, đang ở lượt Tiên Tri | Tải lại trang, bấm Tiếp tục. Bỏ qua Tiên Tri, **Chốt đêm** | Về đúng lượt Tiên Tri. Chốt đêm thì An chết |
| K4 | Đã cài app và mở một lần | Đóng app, tắt mạng, mở lại, chơi hết một ván, mở Lịch sử | Mở và chơi được bình thường. Ván có trong Lịch sử khi vẫn tắt mạng |
| K5 | Đang trong ván | Bấm **Hủy ván** rồi thoát khỏi bước xác nhận. Bấm lại và xác nhận | Thoát: ván còn nguyên. Xác nhận: ván nằm trong Lịch sử với trạng thái đã hủy |
| K6 | Có ván đã kết thúc | Mở từ Lịch sử, rồi xóa | Xem được log nhưng không sửa được. Xóa xong thì mất khỏi danh sách |

## 11. Kịch bản chờ chốt
| Mã | Nội dung | Đang chờ |
|---|---|---|
| X1 | Ma Cà Rồng hút máu, công bố sau buổi họp, điều kiện thắng | Kịch bản riêng của Ma Cà Rồng |

## 12. App Android

Chạy trên bản APK. Bổ sung 29/12/2026.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| L1 | Mới cài app, máy tắt mạng từ đầu | Mở app, tạo ván, chơi hết một ván, mở Lịch sử | Chơi được bình thường, ván có trong Lịch sử |
| L2 | Người chơi đang cầm máy | Mở danh sách app gần đây, rồi thử chụp màn hình | Không thấy nội dung màn, ảnh chụp bị chặn |
| L3 | Người chơi đang giữ thẻ, rồi đang mở màn chi tiết | Kéo thanh thông báo, về màn hình chính, khóa máy | Lần nào thẻ cũng úp, màn chi tiết đóng |
| L4 | Bình đang xem thẻ | Đóng hẳn app rồi mở lại | Về màn "Đưa máy cho Bình" |
| L5 | Ở từng màn trong `04_flow` mục 8 | Bấm Back | Đúng như bảng |
| L6 | Có ván đang chơi | Xóa IndexedDB, giữ file của app, mở lại | Ván còn nguyên, chơi tiếp được |
| L7 | Có ván đã kết thúc | Xóa ván trong Lịch sử, đóng hẳn app rồi mở lại | Ván không quay lại |
| L8 | Có ván đang chơi | Cài APK mới đè lên | Tiếp tục được ván |
| L9 | Đặt thời gian tắt màn hình 15 giây | Để yên ở bảng quản trò, rồi ở Trang chủ | Trong ván màn vẫn sáng, ở Trang chủ thì tắt |
| L10 | Máy có thanh điều hướng và tai thỏ | Đi qua các màn ở dọc và ngang, nhập tên với bàn phím mở | Không nút hay chữ nào bị che |

## 13. Tạo ván và phát thẻ sau góp ý bản demo

Các kịch bản dưới đây cập nhật kết quả mong đợi của A2, A3, A9, B1, B3 và B12 theo luồng mới.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| M1 | Tạo ván trên web và Android | Dùng Enter hoặc phím Tiếp liên tiếp qua các ô tên, gõ cả tên tiếng Việt | Con trỏ chuyển từng ô sau khi nhập xong. Ô cuối kết thúc nhập, vẫn ở bước 1 cho đến khi bấm **Tiếp theo** |
| M2 | Đang chọn vai | Cuộn danh sách khi thiếu, đủ và thừa vai. Làm lại ở chế độ có bài khi chọn ít vai hơn số người | Số đã chọn và thông báo ở cùng một ô luôn thấy. Có bài báo số Dân thường sẽ tự thêm và cho đi tiếp nếu không có lỗi khác |
| M3 | Chọn Tiên Tri trong ván không bài | Mở tùy chọn Tiên Tri, gạt công tắc bằng chạm hoặc phím cách. Sang luật chung và kiểm tra **Mật khẩu người chơi** | Công tắc dùng được bằng bàn phím và chạm. Mật khẩu của ván mới mặc định tắt |
| M4 | Ván không bài mặc định | Xác nhận tên, xem và chuyển thẻ qua tất cả người chơi. Sau đó mở danh sách vai, xem lại thẻ và thử nhận vai mới theo F1 | Không hỏi mật khẩu. Phát thẻ chỉ có **Chuyển máy** sau khi thả thẻ. Sau khi phát xong, ba luồng tra mô tả đều mở được **Xem chi tiết** |
| M5 | Ván không bài bật mật khẩu | Đặt mật khẩu cho một người, tải lại trước khi chuyển máy rồi nhập sai và nhập đúng. Làm lại với một ván cũ đã có mật khẩu | Phải nhập đúng mới thấy thẻ, kể cả sau khi mở lại ván |

## 14. Màn đầu lượt và đổi vai

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| N1 | Có bài, tên Sói là 1, Tiên Tri là Bình | Gán Sói và Tiên Tri trong đêm 1. Thử soi Bình rồi soi người khác | Có số ghế, tên và vai ở đầu lượt. Bình bị khóa với lý do **Không thể tự soi**. Khi hiện kết quả riêng thì ẩn danh sách đầu lượt |
| N2 | Sói cắn đúng Phù Thủy | Chọn bình độc rồi chọn bình cứu | Bình độc khóa chính Phù Thủy. Bình cứu cho chọn chính Phù Thủy và cứu được khi chốt đêm |
| N3 | Dũng là Kẻ Bị Nguyền | Sói cắn Dũng, chốt đêm, kết thúc ván rồi mở lại trong Lịch sử | Cả hai màn hiện **Kẻ Bị Nguyền → Sói**. Khi hoàn tác lần chốt đêm, lần đổi vai được gỡ khỏi kết quả |
| N4 | Ván nhỏ, có bài. An là Kẻ Phá Rối, Bình là Tiên Tri, Chi là Kẻ Bị Nguyền, Dũng là Sói | Đêm 1 Sói cắn Chi, An tráo Chi với Bình. Chốt đêm, hoàn tác, chốt lại. Ngày 1 không treo ai. Sang đêm 2, bấm **Kết thúc ván** rồi mở ván trong Lịch sử | Đầu đêm 2 Sói thắng vì còn 2 Sói và 2 người khác. Cả hai màn hiện Chi là **Kẻ Bị Nguyền → Tiên Tri → Sói** một lần, Bình là **Tiên Tri → Kẻ Bị Nguyền**. Việc gán vai ban đầu không xuất hiện thành lần đổi |
| N5 | Màn chọn vai có tùy chọn Tiên Tri, Bảo Vệ, Phù Thủy và Kẻ Phá Rối | Tắt mạng sau khi tải app. Mở từng hộp **ⓘ**. Đóng bằng **Đóng**, Escape hoặc Back | Hiện đúng ví dụ bật/tắt, trở về phần cài đặt đang xem và giữ nguyên trạng thái công tắc |

## 15. Đổi vai riêng vào ban đêm

Áp dụng cho ván mới và thay kết quả mong đợi về thời điểm đổi vai hoặc thông báo trong các mục trước. Ở N5, kiểm tra tùy chọn của Tiên Tri, Bảo Vệ và Phù Thủy. Tùy chọn thông báo của Kẻ Phá Rối không còn, bỏ qua phần bật hoặc tắt thông báo ở mục 7.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| P1 | Sói cắn đúng Kẻ Bị Nguyền, không ai cứu | Chốt đêm, xem vai trong ngày, tải lại rồi vào đêm sau | Ngày hiện vai cũ, không hiện thông báo. Khi vào đêm sau, chỉ hiện nhắc nhắm mắt. Bấm **Tiếp theo** mới thấy thông báo riêng và sau đó người chơi xem được thẻ Sói |
| P2 | Như P1 | Treo Kẻ Bị Nguyền vào ban ngày | Không hóa Sói ở đêm sau, không có thông báo cho người đã chết |
| P3 | Ván nhỏ, có bài. An là Kẻ Phá Rối, Bình là Tiên Tri, Chi là Kẻ Bị Nguyền, Dũng là Sói | Đêm 1 Sói cắn Chi, An tráo Chi với Bình. Chốt đêm, xem vai trong ngày, không treo ai. Sang đêm 2, hoàn tác rồi vào lại đêm 2, bấm **Kết thúc ván** | Ban ngày không đổi vai hay nhắc cả làng. Đầu đêm 2 tráo vai trước rồi Chi mới hóa Sói, Sói thắng. Hoàn tác thì Bình và Chi về vai cũ. Kết quả và Lịch sử hiện Chi là **Kẻ Bị Nguyền → Tiên Tri → Sói** một lần, Bình thành Kẻ Bị Nguyền |
| P4 | Tiên Tri chết trong đêm, có Tiên Tri Tập Sự | Chốt đêm rồi sang đêm kế tiếp | Buổi sáng chỉ công bố cái chết. Đầu đêm, Tiên Tri Tập Sự nhận vai riêng và sau đó có lượt soi |

## 16. Vết cắn của Thanh Niên Cứng và thứ tự đổi vai

Dùng ván mẫu, trong đó Bình là Thanh Niên Cứng, Dũng là Sói Đầu Đàn, Chi là Phù Thủy khi cần. "Kỹ năng" là kỹ năng của Sói Đầu Đàn. Áp dụng cho ván mới, trừ Q24.

Riêng mục này, sáng 1 là buổi sáng nhận vai, sáng 2 là buổi sáng sau đêm 1, sáng 3 sau đêm 2, sáng 4 sau đêm 3. Các mục khác vẫn gọi sáng 1 là buổi sáng sau đêm 1.

### Đòn cắn

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| Q1 | Đêm 1 cắn Bình. Đêm 2 Sói bỏ qua | Sáng 2 không ai chết. Sáng 3 Bình chết |
| Q2 | Đêm 1 cắn Bình, bật kỹ năng. Đêm 2 Sói bỏ qua | Bình giữ vai Thanh Niên Cứng đến hết đêm 2, sáng 3 còn sống. Đầu đêm 3 Bình hóa Sói. Từ đêm 2 không còn nút kỹ năng |
| Q3 | Đêm 1 cắn Bình. Đêm 2 cắn Bình, có và không bật kỹ năng | Vẫn chọn được Bình. Bật kỹ năng thì mất lượt. Sáng 3 Bình chết |
| Q4 | Đêm 1 cắn Bình, bật kỹ năng. Đêm 2 cắn Bình | Vẫn chọn được Bình. Sáng 3 Bình còn sống. Đầu đêm 3 hóa Sói |
| Q5 | Đêm 1 cắn Bình. Đêm 2 cắn An | Sáng 3 An và Bình cùng chết |

### Bảo Vệ, Mục Sư, Phù Thủy

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| Q6 | Đêm 1 cắn Bình, bật kỹ năng, Bảo Vệ che Bình. Đêm 2 cắn Bình | Đêm 1 coi như không bị cắn, kỹ năng đã mất. Sáng 4 Bình chết |
| Q7 | Như Q6, thay Bảo Vệ bằng Mục Sư | Không đòn cắn nào có tác dụng, kỹ năng đã mất |
| Q8 | Đêm 1 cắn Bình. Đêm 2 Bảo Vệ che hoặc Mục Sư ban phước cho Bình | Sáng 3 Bình vẫn chết |
| Q9 | Như Q8, đêm 1 có bật kỹ năng | Đầu đêm 3 Bình vẫn hóa Sói |
| Q10 | Đêm 1 cắn Bình, bật kỹ năng, Chi cứu Bình. Đêm 2 cắn Bình | Đêm 1 coi như không bị cắn, bình cứu và kỹ năng đã mất. Sáng 4 Bình chết |
| Q11 | Đêm 1 cắn Bình. Đêm 2 Chi cứu Bình. Đêm 3 cắn Bình | Sáng 3 Bình sống, coi như chưa bị cắn. Sáng 4 còn sống. Sáng 5 Bình chết |
| Q12 | Đêm 1 cắn Bình, bật kỹ năng. Đêm 2 Chi cứu Bình | Bình không hóa Sói, giữ vai Thanh Niên Cứng |
| Q13 | Chạy Q10, Q11, Q12 khi tắt "Cứu nhầm vẫn mất bình" | Bình cứu mất ở cả ba ván. Q10: bình chặn vết cắn ngay trong đêm. Q11: bình gỡ vết cắn sẽ giết Bình ở cuối đêm 2. Q12: bình gỡ vết cắn sẽ làm Bình hóa Sói ở đầu đêm 3 |

### Chết do nguồn khác và vai khác

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| Q14 | Đêm 1 cắn Bình, Chi độc Bình | Sáng 2 Bình chết vì độc. Sáng 3 không công bố lại |
| Q15 | Đêm 1 cắn Bình. Ban ngày sau đó treo Bình | Bình chết ngay. Sáng 3 không công bố lại |
| Q16 | Đêm 1 cắn Bình, bật kỹ năng. Bình bị treo hoặc bị độc trước đêm 3 | Bình chết, không hóa Sói |
| Q17 | Cupid ghép Bình với Hà. Đêm 1 cắn Bình | Sáng 2 cả hai còn sống. Sáng 3 cả hai chết |
| Q18 | Đêm 2 cắn Bình, bật kỹ năng, Con Bạc trúng Bình. App chọn người khác thì chơi lại bằng ván mới | Tính là trượt: Con Bạc chết, Bình còn sống và hóa Sói ở đầu đêm 4 |
| Q19 | Đêm 1 cắn Bình, Kẻ Phá Rối tráo Bình với Tiên Tri | Đầu đêm 2 hai người đổi vai. Sáng 3 Bình chết dù đang là Tiên Tri. Người kia không có vết cắn |
| Q20 | Cắn Kẻ Bị Nguyền, có và không bật kỹ năng | Hóa Sói ở đầu đêm kế tiếp. Bật kỹ năng thì mất lượt |
| Q21 | Cắn Người Bị Bệnh, bật kỹ năng | Hóa Sói ở đầu đêm kế tiếp, Sói không mất lượt cắn |
| Q22 | Bảo Vệ che Người Bị Bệnh khi bị cắn | Không chết, đêm sau Sói vẫn cắn được |

### Hoàn tác, mở lại, ván cũ

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| Q23 | Ở Q2, hoàn tác rồi chốt lại đêm 1 và đêm 2. Tải lại trang sau mỗi lần chốt | Kết quả không đổi |
| Q24 | Cài APK trước khi đổi luật nhưng đã có đổi vai ở đầu đêm kế tiếp, chơi hai ván có Kẻ Bị Nguyền là Minh và An là Kẻ Phá Rối, đêm 1 cắn Bình bằng kỹ năng. Ván đầu chơi đến khi kết thúc. Ván sau dừng ở đêm 2, ghi lại vai và log của cả hai. Cài đè APK mới ký cùng khóa, không gỡ app. Không dùng nút cập nhật của bản web vì nút này ẩn khi đang có ván. Mở ván đầu trong Lịch sử, bấm **Tiếp tục** ở ván sau. Đêm 2 cắn Minh, An tráo Minh với Hà là Tiên Tri, rồi sang đêm 3 | Ván đầu giữ nguyên diễn biến, người chết và phe thắng. Ván sau vẫn ghi Bình hóa Sói từ đầu đêm 2. Đầu đêm 3 vẫn theo thứ tự cũ: Minh hiện **Kẻ Bị Nguyền → Sói → Tiên Tri**, Hà thành Sói |

### Kẻ Phá Rối tráo vai

An là Kẻ Phá Rối và chọn tráo ở đêm 1. Đầu đêm kế tiếp, app tráo vai trước, sau đó mới xét hóa Sói, kế thừa và Bợm Nhậu. Vết cắn theo người bị cắn.

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| Q25 | Đêm 1 cắn Bình bằng kỹ năng, tráo Bình với Hà là Tiên Tri | Đầu đêm 2 Bình thành Tiên Tri, Hà thành Thanh Niên Cứng. Đầu đêm 3 Bình hóa Sói |
| Q26 | Đêm 1 cắn Minh là Kẻ Bị Nguyền, tráo Minh với Hà là Tiên Tri | Đầu đêm 2 Minh thành Tiên Tri rồi hóa Sói, Hà thành Kẻ Bị Nguyền. Diễn biến của Minh: **Kẻ Bị Nguyền → Tiên Tri → Sói** |
| Q27 | Đêm 1 cắn chết Hà là Tiên Tri, tráo Hà với Lan là Dân thường. Có Tiên Tri Tập Sự | Đầu đêm 2 Lan thành Tiên Tri. Tiên Tri Tập Sự giữ vai cũ |
| Q28 | Nhân Bản chọn Hà là Bảo Vệ. Đêm 1 cắn chết Hà, tráo Hà với Lan là Dân thường | Đầu đêm 2 Lan thành Bảo Vệ, Nhân Bản thành Dân thường |

### Tình huống bổ sung

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| Q29 | Minh là Kẻ Bị Nguyền. Đêm 1 cắn Bình, bật kỹ năng. Đêm 2 cắn Minh | Sáng 3 cả hai còn sống và giữ vai cũ. Đầu đêm 3 Bình và Minh cùng hóa Sói, mỗi người được báo riêng |
| Q30 | Đêm 1 cắn Bình, bật kỹ năng. Đêm 2 Sói bỏ qua, Con Bạc trúng Bình. App chọn người khác thì chơi lại bằng ván mới. Làm thêm một ván có Chi cứu Bình ở đêm 2 | Không cứu: tính là trúng, Bình chết. Có cứu: tính là trượt, Con Bạc chết, Bình sống và giữ vai Thanh Niên Cứng |
| Q31 | An là Kẻ Phá Rối. Đêm 1 cắn Bình, bật kỹ năng, An tráo Bình với Dũng. Đêm 2 Sói bỏ qua | Đầu đêm 2 Bình thành Sói Đầu Đàn, Dũng thành Thanh Niên Cứng và không có vết cắn. Trong lượt Sói đêm 2, tên Bình bị mờ vì là đồng đội Sói. Thẻ của Bình không ghi "Chờ hóa Sói". Đầu đêm 3 Bình vẫn là Sói Đầu Đàn, không đổi thành Sói thường |
| Q32 | Đêm 1 cắn Bình, chốt đêm. Mở **Người chơi**, lật thẻ của Bình. Làm lại ở ván khác có bật kỹ năng | Mặt thẻ đã lật ghi "Chờ chết vì vết cắn" ở ván đầu, "Chờ hóa Sói" ở ván sau. Thẻ còn úp không hiện ghi chú |

## 17. Sói Con chết

Ván 10 người. An là Sói Con, Dũng là Sói Đầu Đàn, Khoa là Sói, Chi là Phù Thủy, Giang là Bảo Vệ, Minh là Kẻ Bị Nguyền, Bình là Thanh Niên Cứng, Hà, Lan và Nam là Dân thường. Tắt "Lộ role khi chết", trừ khi có ghi khác.

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| R1 | Ngày 1 treo An. Đêm 2 cắn Hà và Lan | Lượt Sói đêm 2 nhắc quản trò được cắn 2 người. Phần đọc cho làng không nhắc Sói Con. Sáng sau đêm 2, Hà và Lan chết. Ngày 2 chỉ treo 1 người |
| R2 | Đêm 1 Chi độc An. Đêm 2 cắn Hà và Lan. Sang đêm 3 | Ngày 1 chỉ treo 1 người. Đêm 2 cắn được 2 người. Đêm 3 chỉ cắn được 1 người |
| R3 | Ngày 1 treo An. Đêm 2 chỉ cắn Hà. Làm lại và bấm **Bỏ qua** | Xác nhận được khi chọn 1 người, chỉ Hà chết. Bỏ qua thì không ai chết vì đòn Sói |
| R4 | Ngày 1 treo An. Đêm 2 cắn Hà và Lan, Giang bảo vệ Hà, Chi cứu Lan | Không ai chết vì đòn Sói |
| R5 | Ngày 1 treo An. Đêm 2 cắn Minh và Bình | Sáng sau đêm 2 cả hai còn sống. Đầu đêm 3 Minh hóa Sói. Bình chết cuối đêm 3 |
| R6 | Ngày 1 treo An. Đêm 2 bật kỹ năng Sói Đầu Đàn, chọn Hà rồi chọn Lan | Ô của Hà ghi là người hóa Sói. Lan chết. Đầu đêm 3 Hà hóa Sói |
| R7 | Màn Luật: bật rồi tắt "Lộ role khi chết". Làm lại khi ván không có Sói Con | Tùy chọn của Sói Con chỉ hiện khi "Lộ role khi chết" đang bật và ván có Sói Con |
| R8 | Bật "Lộ role khi chết" và "Sói Con chết: làng treo 2 người". Ngày 1 treo An | Đêm 2 chỉ cắn được 1 người. Ngày 2 được treo 2 người |
| R9 | Bật cả hai tùy chọn như R8, sau đó tắt "Lộ role khi chết" rồi bắt đầu ván. Ngày 1 treo An | Đêm 2 cắn được 2 người. Ngày 2 chỉ treo 1 người |
| R10 | Bật "Phù Thủy được báo người bị cắn". Ngày 1 treo An. Đêm 2 cắn Hà và Lan | Lượt Phù Thủy hiện tên cả Hà và Lan |
| R11 | Ở R1, hoàn tác lần chốt đêm 2, tải lại trang rồi chốt lại | Kết quả không đổi |
| R12 | Mở tiếp ván lưu trước khi đổi luật, trong đó Sói Con vừa chết | Đêm kế tiếp chỉ cắn 1 người. Ngày hôm sau được treo 2 người như luật cũ |

## 18. Bảy vai bổ sung

Các kịch bản ở mục này dành cho bước triển khai kỹ năng sau khi hoàn thành thẻ.

Dùng ván mẫu có bài, trừ khi ghi khác. Vai ghi trong cột **Chuẩn bị** thay cho vai mặc định của người đó.

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| S1 | An là Sói Cuồng Săn | Đêm 1, bật kỹ năng trong lượt Đàn Sói, chọn Bình và Chi rồi chốt đêm. Sang đêm 2 | Bình và Chi chết. Đêm 2 đàn chỉ được cắn một người và An đã mất kỹ năng. |
| S2 | Ván 10 người ở mục 17. Dũng là Sói Cuồng Săn | Ngày 1 treo An là Sói Con. Đêm 2 bật kỹ năng của Dũng, chọn Hà, Lan và Nam rồi chốt đêm | Đàn chọn được ba người khác nhau và cả ba chết. Đêm sau đàn trở lại một đòn. |
| S3 | An là Xạ Thủ Lĩnh Thưởng, Khoa là Sói, Bình là Con Lai | Ngày 1 bắn Dũng. Thử bắn tiếp khi vẫn trong ngày 1. Ngày 2 bắn Bình | Vai Xạ Thủ của An được công khai khi bắn lần đầu. Dũng chết, An còn đạn nhưng không bắn tiếp trong ngày 1. Bình chết ở ngày 2, An thành Dân thường. |
| S4 | An là Người Thế Thân | Đêm 1 An chọn Bình. Đàn Sói cắn Bình. Chốt đêm | An chết thay, Bình sống. Sáng hôm sau chỉ công bố An chết. |
| S5 | An là Người Thế Thân, Chi là Bảo Vệ hoặc Phù Thủy | Chạy hai ván. An chọn Bình, đàn Sói cắn Bình. Ván đầu Chi bảo vệ Bình. Ván sau Chi dùng bình cứu Bình. Chốt mỗi đêm | Đòn cắn bị chặn trước khi thế thân ở cả hai ván. An và Bình đều sống. |
| S6 | An là Người Thế Thân | Đêm 1 An chọn Bình, đàn Sói bỏ qua. Ngày 1 treo Bình | Bình chết do bị treo. An vẫn sống. |
| S7 | An là Vệ Binh Gươm Mẻ, Lan là Sói, Minh là Dân thường | Đêm 1 đàn Sói cắn chết An. Ngày 1 không treo ai. Sang đêm 2, kiểm tra Lan vẫn được gọi cùng đàn rồi chốt đêm | Sáng 1 chỉ An chết. Vết thương đi từ ghế An qua Minh đến Lan, bỏ qua Dũng ở phía xa hơn. Lan hành động đến hết đêm 2 rồi được công bố chết sáng 2. |
| S8 | An là Vệ Binh Gươm Mẻ, Chi là Bảo Vệ | Chi bảo vệ An khi đàn Sói cắn An đêm 1. Chốt tiếp đêm 2 sau khi đàn bỏ qua | An không chết vì đòn cắn. Sáng 2 không có Sói chết do vết thương từ An. |
| S9 | An là Người Nhặt Di Vật, Dũng là Sói duy nhất | Đêm 1 đàn bỏ qua. Ngày 1 treo Dũng, rồi chọn cho An dùng kỹ năng | Quản trò được xử lý kỹ năng trước khi chốt thắng. Thẻ cũ của An được công khai và vai Sói mới được báo riêng. Phe Dân làng chưa thắng vì An nhận vai Sói. |
| S10 | An là Người Nhặt Di Vật, Chi là Cupid, Khoa là Sói cùng Dũng | Cupid ghép An với Bình ở đêm 1. Ngày 1 treo Dũng | An giữ vai Người Nhặt Di Vật. Quản trò không thể cho An nhận vai từ Dũng. |
| S11 | An là Người Đọc Dấu | Đêm 1 soi Chi. Ngày 1 treo Chi. Đêm 2 soi Bình. Đêm 3 soi Lan. Sang đêm 4 | Hai lần đầu đều có Sói. Đêm 2 bỏ qua ghế Chi đã chết nên Dũng là hàng xóm còn sống của Bình. Đêm 3 nhóm Khoa, Lan, Minh không có Sói. Đêm 4 An đã mất quyền soi. |
| S12 | Ván 6 người. Bình là Sói thường, Dũng là Sói Bạc, những người khác là Dân thường | Đêm 1 cả đàn cắn Hà. Ngày 1 treo Khoa. Đêm 2 đàn bỏ qua và Dũng săn riêng Bình. Ngày 2 treo Chi. Đêm 3 đàn cắn An | Đêm 1 không có lượt săn riêng. Ván chưa kết thúc khi phe Sói ngang quân số sau ngày 1. Đêm 2 Dũng cắn được Bình và sáng 2 công bố Bình chết. Đêm 3 không có lượt săn riêng. Dũng thắng riêng khi là người duy nhất còn sống. |
| S13 | Ván 8 người, không bài. Chọn bảy vai mới và một Dân thường | Phát thẻ bằng cách truyền máy. Lần lượt mở và úp cả tám thẻ | Mỗi người chỉ xem được thẻ của mình. Cả bảy thẻ mới đều có hình, tên, phe và mô tả. Các thao tác úp thẻ và chuyển máy hoạt động như cũ. |
| S14 | Như S3 | Ngày 1 cho An bắn Dũng. Tải lại trang, mở tiếp ván, hoàn tác rồi bắn Dũng lại | Sau khi mở tiếp, Dũng vẫn chết và An đã bắn trong ngày 1. Sau khi hoàn tác, Dũng sống và An có quyền bắn. Bắn lại cho cùng kết quả. |

## 19. Link ở chân Trang chủ

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| T1 | Mở bản web, có mạng | Ở Trang chủ, bấm lần lượt **GitHub**, **Báo lỗi**, **Đề xuất tính năng** | Mỗi link mở tab mới, đúng kho mã hoặc trang tạo issue (GitHub có thể yêu cầu đăng nhập). Không có link **Mở bản web**. |
| T2 | Mở APK, có mạng | Bấm lần lượt bốn link, sau mỗi lần quay lại app | Link mở ở trình duyệt của máy, **Mở bản web** vào đúng trang web. App vẫn ở Trang chủ. |

## 20. Bảy vai bổ sung: kịch bản cập nhật

Theo luật ở mục 19 của `03_game_engine.md`. S9a, S9b và S9c thay cho S9 ở mục 18. S12a và S12b thay cho S12 ở mục 18. Dùng ván mẫu có bài, trừ khi ghi khác.

### Người Nhặt Di Vật

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| S9a | An là Người Nhặt Di Vật, Dũng là Sói duy nhất | Đêm 1 đàn bỏ qua. Ngày 1 treo Dũng | Phe Dân làng thắng ngay. Không có lượt nhận vai |
| S9b | An là Người Nhặt Di Vật, Dũng và Khoa là Sói | Đêm 1 đàn bỏ qua. Ngày 1 treo Dũng. Sang đêm 2, chọn cho An nhận vai | Ban ngày không có thao tác nhận vai và thẻ của An không được công khai. Đầu đêm 2 quản trò gọi riêng An. An xem vai Sói mới và thức cùng Khoa ngay đêm 2 |
| S9c | Như S9b | Đầu đêm 2 chọn **Bỏ qua** | An giữ vai Người Nhặt Di Vật, không thức cùng đàn Sói |
| S9d | An là Người Nhặt Di Vật | Đi qua đêm 2 khi chưa ai bị treo. Ở ván khác, An chết rồi sang đêm kế | Đêm nào từ đêm 2 cũng có lượt gọi giả |
| S9e | Như S9b, thêm Hà là Dân thường | Ngày 1 treo Hà. Đêm 2 bỏ qua. Ngày 2 treo Dũng. Sang đêm 3 | Đêm 3 An được chọn nhận vai Sói |
| S9f | An là Người Nhặt Di Vật, Dũng là Sói Con, Khoa là Sói, bật "Lộ role khi chết" và "Sói Con chết: làng treo 2 người" | Đêm 1 đàn bỏ qua. Ngày 1 treo Dũng. Đêm 2 ở lượt của An chọn **Bỏ qua**. Ngày 2 treo Hà và Lan. Sang đêm 3 | An được chọn một trong hai vai của Hà và Lan |

### Người Thế Thân

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| S15 | An là Người Thế Thân, Chi là Thợ Săn | Đêm 1 Chi đánh dấu Bình, đàn bỏ qua. Đêm 2 An chọn Bình, đàn cắn Chi | Sáng sau đêm 2, Chi và An chết. Bình sống |
| S16 | An là Người Thế Thân, Chi là Khủng Bố | Đêm 1 An chọn Bình, đàn cắn Chi | Chi chết, Khủng Bố nổ: Dũng chết, An chết thay Bình. Bình sống |
| S17 | An là Người Thế Thân, Chi là Cupid | Đêm 1 Cupid ghép Bình với Hà, An chọn Bình, đàn cắn Hà | Hà chết, Bình chết theo người yêu. An sống |
| S18 | An là Người Thế Thân | Đêm 1 An chọn Bình, đàn bỏ qua. Ngày 1 treo Bình | Bình chết. An sống |
| S19 | An là Người Thế Thân, Dũng là Sói Đầu Đàn, Khoa là Sói | Đêm 1 An chọn Bình, đàn cắn Bình và bật kỹ năng. Qua ngày 1 sang đêm 2 | Đầu đêm 2 An hóa Sói và thức cùng đàn. Bình giữ vai cũ |
| S20 | An là Người Thế Thân, Chi là Bảo Vệ hoặc Phù Thủy | Chạy hai ván. An chọn Bình, đàn cắn Bình. Ván đầu Chi bảo vệ Bình, ván sau Chi cứu Bình | Không ai chết ở cả hai ván |
| S21 | An là Người Thế Thân, Chi là Phù Thủy | Đêm 1 An chọn Bình, đàn cắn Bình, Chi ném độc Bình | An chết. Bình sống. Sáng chỉ công bố An, ghi một nguyên nhân chết |
| S26 | An là Người Thế Thân | Đêm 1 bấm **Bỏ qua** ở lượt của An, đàn cắn Bình | Bình chết. An sống |
| S27 | An là Người Thế Thân | Đêm 1 An chọn Bình. Đêm 2 thử chọn lại Bình. Đêm 3 chọn Bình | Đêm 2 không chọn được Bình, vẫn chọn được người khác hoặc bỏ qua. Đêm 3 chọn được Bình |
| S28 | An là Người Thế Thân, Chi là Xạ Thủ Lĩnh Thưởng | Đêm 1 An chọn Bình, đàn bỏ qua. Ngày 1 Chi bắn Bình | Bình chết. An sống. Chi thành Dân thường |
| S33 | An là Người Thế Thân, Chi là Sát Nhân Đơn Độc | Đêm 1 An chọn Bình, đàn cắn An, Chi giết An. Đêm 2 An bỏ qua, đàn cắn An | An sống qua đêm 1. An chết ở đêm 2 |
| S34 | An là Người Thế Thân, Chi là Bảo Vệ hoặc Phù Thủy | Chạy hai ván. An chọn Bình, đàn cắn Bình. Chi bảo vệ hoặc cứu An | An chết, Bình sống ở cả hai ván |
| S35 | An là Người Thế Thân, Bình là Khủng Bố | Đêm 1 An chọn Chi, đàn cắn Bình | Bình chết. Khủng Bố nổ trúng An và Chi: An chết thay Chi và cũng chịu phần của mình. Chi sống |
| S37 | An là Người Thế Thân, Dũng là Sói Đầu Đàn, Khoa là Sói | Đêm 1 An chọn Bình, đàn cắn An và bật kỹ năng. Sang đêm 2 | An giữ vai, không thức cùng đàn. Dũng mất kỹ năng |
| S38 | An là Người Thế Thân, Chi là Pháp Sư | Đêm 1 An chọn Bình, Chi cấm nói An | Sáng 1 không ai bị cấm nói |
| S39 | An là Người Thế Thân, Chi là Thợ Săn | Đêm 1 An chọn Bình, Chi đánh dấu Bình. Đêm 2 An bỏ qua, đàn cắn Chi | Chi và An chết. Bình sống |
| S40 | An là Người Thế Thân, Bình là Thanh Niên Cứng | Đêm 1 đàn cắn Bình. Đêm 2 An chọn Bình, đàn bỏ qua | Bình chết cuối đêm 2. An sống |

### Sói Bạc

Ván mẫu, Dũng là Sói Bạc, Khoa là Sói, Chi là Bảo Vệ hoặc Phù Thủy.

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| S22 | Đi qua đêm 1, 2, 3, 4, đàn bỏ qua mọi đêm | Lượt săn riêng chỉ có ở đêm 2 và 4. Đêm 1 và 3 Sói Bạc chỉ thức cùng đàn |
| S23 | Đêm 2 Sói Bạc săn Bình, Chi là Bảo Vệ bảo vệ Bình | Bình sống |
| S24 | Đêm 2 Sói Bạc săn Bình, Chi là Phù Thủy cứu Bình | Bình sống, bình cứu mất |
| S25 | Đêm 2 Sói Bạc săn Khoa | Khoa chết. Sói Bạc không chọn được chính mình |
| S29 | Bình là Kẻ Bị Nguyền. Đêm 2 Sói Bạc săn Bình. Sang đêm 3 | Sáng 2 Bình còn sống. Đầu đêm 3 Bình hóa Sói |
| S30 | Bình là Thanh Niên Cứng. Đêm 2 Sói Bạc săn Bình. Qua đêm 3 | Sáng 2 Bình còn sống. Bình chết cuối đêm 3 |
| S31 | Bình là Người Bị Bệnh. Đêm 2 Sói Bạc săn Bình. Sang đêm 3 | Bình chết. Đêm 3 đàn Sói mất lượt cắn |
| S32 | Bình là Người Bị Bệnh. Đêm 1 đàn cắn Bình. Sang đêm 2 | Đêm 2 đàn mất lượt cắn và không có lượt săn riêng |
| S41 | An là Vệ Binh Gươm Mẻ. Đêm 2 Sói Bạc săn An. Qua đêm 3 | An chết. Khoa mang vết thương, chết cuối đêm 3 |
| S42 | Đêm 2 đàn bỏ qua, Sói Bạc săn Bình | Bình chết |
| S43 | Chi là Phù Thủy, bật "Phù Thủy được báo người bị cắn". Đêm 2 đàn cắn Hà, Sói Bạc săn Bình | Lượt Phù Thủy hiện cả Hà và Bình |
| S44 | Khoa là Sói Đầu Đàn. Đêm 2 đàn cắn Bình và bật kỹ năng, Sói Bạc săn Bình | Bình chết. Khoa mất kỹ năng |
| S45 | Khoa là Sói Con. Đêm 2 Sói Bạc săn Khoa. Sang đêm 3 | Khoa chết. Đêm 3 đàn được cắn 2 người |

### Sói Cuồng Săn

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| S36 | An là Sói Cuồng Săn | Đêm 1 bật kỹ năng nhưng chỉ chọn một người rồi chốt đêm. Sang đêm 2 | An vẫn còn kỹ năng |

### Sói Bạc và điều kiện thắng

Ván 6 người: An, Bình, Chi, Dũng, Hà, Khoa. Bình là Sói thường, Dũng là Sói Bạc.

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| S12a | Đêm 1 đàn cắn Hà. Ngày 1 treo Khoa | Phe Sói thắng ngay, Sói Bạc thua |
| S12b | Đêm 1 đàn bỏ qua. Ngày 1 treo An. Đêm 2 đàn bỏ qua, Dũng săn riêng Bình. Ngày 2 treo Chi. Đêm 3 đàn cắn Hà. Ngày 3 treo Khoa | Đêm 1 và 3 không có lượt săn riêng. Sau đêm 3 còn Dũng và Khoa, ván chưa kết thúc. Sau ngày 3 Sói Bạc thắng một mình |

## 21. Số phiên bản

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| T3 | Mở bản web và APK | Ở Trang chủ, xem chân trang | Có dòng "Phiên bản 0.1.2" |

## 22. Cảnh làng trong ván

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| U1 | Ván có bài | Đi qua bốn bước tạo ván, màn Sẵn sàng, kết quả và Lịch sử | Cảnh làng hiển thị phủ kín màn hình, các nút và nội dung vẫn nhìn rõ. |
| U2 | Ván có bài với Sói và Tiên Tri | Đi từ Đàn Sói qua kết quả soi riêng, chốt đêm và các bước ban ngày. Xoay ngang | Nền dùng sắc xanh vào đêm và ấm hơn vào ngày. Khi đổi hướng, tranh phủ kín khung mới. Kết quả soi riêng giữ cơ chế ẩn thông tin của quản trò. |
| U3 | Ván không bài đang phát thẻ | Xem thẻ người đầu, chuyển máy cho người thứ hai rồi tải lại | Màn chuyển máy dùng cùng nền tĩnh cho cả hai người. Sau tải lại chỉ thấy màn giao máy đúng người, thẻ chưa mở. |
| U4 | Bản PWA đã tải đủ tài nguyên, có ván đang chơi | Tắt mạng rồi tải lại. Bấm **Tiếp tục** và đổi hướng màn hình | Về đúng bước của ván. Cả hai bố cục SVG vẫn hiển thị. |

## 23. Màu nút và thanh thao tác

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| V1 | Trang chủ, chưa có ván | Xem **Ván mới**, **Tiếp tục**, dùng phím cách để đổi công tắc hiệu ứng rồi tải lại | Nút chính màu vàng, nút Tiếp tục bị vô hiệu hóa và có màu xám xanh. Công tắc có viền tiêu điểm và ghi nhớ lựa chọn. |
| V2 | Màn dọc rộng 320 px | Đi qua bốn bước tạo ván và bấm **Bắt đầu ván** | Thanh điều hướng có lề, nút vẫn bấm được và trang không tràn ngang. |
| V3 | Ván có bài, ở lượt Sói | Chọn mục tiêu. Mở và đóng Log, Bảng điều khiển. Kiểm tra màn dọc và ngang | Ô đã chọn có viền vàng, nút Xác nhận chuyển sang trạng thái bật. Thanh trên và thanh dưới giữ được vị trí trên màn hình. |
| V4 | Ván đang thảo luận ban ngày | Bật đồng hồ, tạm dừng, chạy tiếp, kết thúc sớm rồi bỏ phiếu | Nút và thanh mới vẫn thực hiện đúng từng thao tác. Hộp xác nhận mở và chốt được kết quả. |
| V5 | Ván không bài | Phát đủ thẻ và giữ nút trả máy cho quản trò | Truyền máy và giữ để mở hoạt động như trước. |

## 24. Mười ba vai mới, Ngoại Cảm và luật kết thúc ván

Theo mục 20 của `03_game_engine.md`. Chạy sau khi code xong toàn bộ các vai. Dùng **Ván mẫu** (Dũng là Sói) trừ khi ghi khác.

### Phiên bản

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| T4 | Mở bản web và APK bản 0.1.3, thay cho T3 | Ở Trang chủ, xem chân trang | Có dòng "Phiên bản 0.1.3" |

### Kết thúc ván

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| W1 | Ván nhỏ, Dũng là Sói, Chi là Sát Nhân | Đêm 1 Sói cắn An, Sát Nhân bỏ qua | Còn Bình, Chi, Dũng, ván tiếp tục |
| W2 | Tiếp W1 | Treo Bình | Còn Sát Nhân và 1 Sói: Sát Nhân thắng |
| W3 | Ván mẫu 6 người, Dũng và Khoa là Sói, Chi là Sát Nhân | Qua đêm và ngày cho tới khi còn Dũng, Khoa, Chi | Ván chưa kết thúc, đêm vẫn chạy |
| W4 | Tiếp W3 | Treo Chi | Sói thắng |
| W5 | Ván nhỏ, Dũng là Sói, Chi là Chủ Giáo Phái | Đêm 1 cắn An. Ngày 1 treo Bình | Còn Chi và Dũng, Chi chưa thu phục Dũng: ván tiếp tục |
| W6 | Ván mẫu có Chủ Giáo Phái | Treo hết Sói khi Chủ Giáo Phái còn sống và chưa đủ giáo phái | Dân chưa thắng |
| W7 | Có Kẻ Phóng Hỏa và Sát Nhân | Loại tất cả người khác | Ván tiếp tục đến khi còn một người |
| W8 | Kẻ Phóng Hỏa tẩm mọi người còn sống, kể cả đòn cuối làm chết hết | Đốt khi cũng có đòn khác giết Kẻ Phóng Hỏa | Kết quả "Không ai thắng" |
| W9 | Ván lưu trước bản 0.1.3, có Sát Nhân và 2 Sói | Mở lại, đưa về số Sói bằng số người còn lại | Sói thắng như luật cũ |
| W10 | Kẻ Phá Rối đã chết khi ra "Không ai thắng" (còn sống thì không thể ra kết quả này) | Xem màn kết quả | Kẻ Phá Rối không được ghi thắng |
| W11 | Ván nhỏ, Chi là Sát Nhân, tắt tùy chọn | Đêm 1 Sói cắn Chi | Chi chết |
| W12 | Như W11, bật **Sát Nhân không thể bị Sói cắn** | Đêm 1 Sói chọn Chi | Chọn được, chốt đêm Chi sống |
| W13 | Bật tùy chọn, Dũng là Sói Đầu Đàn | Bật kỹ năng lên Sát Nhân | Sát Nhân không đổi vai, kỹ năng mất |
| W14 | Bật tùy chọn, có Sói Bạc | Đêm 2 săn riêng Sát Nhân | Sát Nhân sống |
| W15 | Bật tùy chọn, có Kẻ Phóng Hỏa | Đêm 1 Sói cắn Kẻ Phóng Hỏa | Kẻ Phóng Hỏa chết |

### Ngoại Cảm

Ván mẫu có Ngoại Cảm, Chủ Giáo Phái, Con Lai, Kẻ Chán Đời.

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| Y1 | Màn cài đặt Ngoại Cảm | Ba lựa chọn, mặc định "Tính mọi phe". Đổi cài đặt Tiên Tri không đổi Ngoại Cảm |
| Y2 | So Con Lai với Dân thường | Cùng phe |
| Y3 | So Kẻ Chán Đời với Dân thường | Khác phe ở cả ba lựa chọn |
| Y4 | Chiêu mộ Dũng (Sói), đêm sau so Dũng với một Sói khác, ở cả ba lựa chọn | Cùng, khác, cùng theo thứ tự mọi phe, hiện tại, ban đầu |
| Y5 | So Dũng đã bị chiêu mộ với một Dân đã bị chiêu mộ | Cùng, cùng, khác |
| Y6 | Ván lưu trước bản 0.1.3 có Ngoại Cảm | Con Lai vẫn cùng phe Sói như cũ |

### Sói Huấn Luyện, Nanh Sói, Kẻ Phản Bội

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| J1 | An là Sói Huấn Luyện | Đêm 1 chọn theo Sói | An thức cùng Dũng ngay đêm đó, Tiên Tri soi ra Sói |
| J2 | Như J1 | Chọn theo Dân | An là Dân thường, Sói cắn được |
| J3 | Ván không có Sói nào ngoài Sói Huấn Luyện | Xem màn Tạo ván | Báo thiếu Sói |
| J4 | Như J1 | Tìm nút bỏ qua lượt | Không có, phải chọn |
| J5 | Như J1 | Chọn phe, hoàn tác, chọn phe kia, tải lại app | Vai theo lần chọn cuối |
| J6 | An là Nanh Sói, Dũng là Sói | Đi qua đêm 1, 2 | Đêm 1 An thức cùng đàn, đêm 2 ngủ |
| J7 | Như J6 | Treo Dũng ngày 1, sang đêm 2 | An thức và cắn được |
| J8 | An là Nanh Sói, Bình là Sói Ăn Chay, Dũng là Sói | Dũng chết | An thức dù Sói Ăn Chay còn sống |
| J9 | Như J7, sau đó có Kẻ Bị Nguyền hóa Sói | Sang đêm kế | An vẫn thức |
| J10 | An là Nanh Sói đang ngủ | Ngoại Cảm, Thám Tử và xét quân số | An tính là Sói |
| J11 | Chi là Kẻ Phản Bội | Sói cắn Chi | Chi chết như người thường |
| J12 | Như J11 | Tiên Tri soi Chi; Ngoại Cảm so Chi với Dũng | Dân làng; cùng phe |
| J13 | Ván nhỏ, Chi là Kẻ Phản Bội | Đạt 1 Sói và 1 Dân | Sói thắng, Chi được ghi thắng kể cả đã chết |
| J14 | Như J11 | Treo Dũng | Dân thắng, Kẻ Phản Bội không thắng |
| J15 | Kẻ Phản Bội và Sói Bạc | Sói Bạc thắng một mình | Kẻ Phản Bội không thắng |

### Tiên Tri Hào Quang, Ông Già, Du Côn

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| J16 | An là Tiên Tri Hào Quang | Đêm 1 | App chỉ một người không phải Dân thường, không phải An, không hiện phe hay vai |
| J17 | Như J16 | Hoàn tác rồi làm lại, tải lại app | Cùng một người |
| J18 | Ván có 3 vai ngoài Dân thường và Tiên Tri Hào Quang | Đi qua nhiều đêm | Chỉ hết từng người mới lặp lại |
| J19 | Không dựng được khi ván còn chạy: luôn còn một Sói hoặc vai phe thứ ba | Không chạy | Bỏ kịch bản này |
| J20 | Màn Tạo ván | Chọn Tiên Tri Hào Quang với dưới 2 Dân thường | Không bắt đầu được |
| J21 | An là Ông Già | Đi qua đêm 1, 2 | Không chết vì tuổi |
| J22 | Như J21 | Sói bỏ qua đến đêm 8 | An chết muộn nhất đêm 8, sáng công bố như thường, log quản trò ghi nguyên nhân |
| J23 | Như J21, có Phù Thủy | Cứu An đêm Ông Già chết | An sống đêm đó, đêm sau xét tiếp |
| J24 | Như J21, có Bảo Vệ | Bảo vệ An vào đêm An chết vì tuổi | Vẫn có thể chết vì tuổi |
| J25 | Đêm Ông Già chết | Hoàn tác, chốt lại | Kết quả không đổi |
| J26 | An là Du Côn | Đêm 1 chọn Bình, Chi; thử chọn mình, thử bỏ qua | Không chọn được mình, không bỏ qua được |
| J27 | Như J26 | Sói cắn Bình, ngày treo Chi | Du Côn thắng ngay khi Chi chết |
| J28 | Như J26, An là mục tiêu của đòn làm chết mục tiêu cuối (cặp đôi với Chi) | Treo Chi | Du Côn không thắng |
| J29 | Như J26 | Treo Dũng khi Du Côn còn sống | Dân chưa thắng |
| J30 | Như J26, có Người Thế Thân chọn Bình đêm 1 | Qua ván | Mục tiêu vẫn là Bình |
| J31 | Nhân Bản chọn Du Côn, Du Côn chết | Đầu đêm sau | Nhân Bản được chọn 2 người một lần |

### Thị Trưởng, Kẻ Thế Tội, Gọi Hồn, Hồn Ma

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| Z1 | An là Thị Trưởng | Treo Bình, An lộ vai cứu | Bình sống, không bỏ phiếu lại, không kéo ai chết theo |
| Z2 | Như Z1 | Treo An, An tự cứu | An sống |
| Z3 | Như Z1 | Đã cứu một lần, treo lượt sau | Không còn lựa chọn cứu |
| Z4 | Thị Trưởng, Kẻ Chán Đời | Treo Kẻ Chán Đời rồi cứu | Ván tiếp tục |
| Z5 | Thị Trưởng, Sói Con | Treo Sói Con rồi cứu | Không có đêm cắn 2 người |
| Z6 | Thị Trưởng cứu | Hoàn tác, chọn không cứu | Người bị treo chết, kỹ năng còn |
| Z7 | An là Kẻ Thế Tội, mức 4 | Xem màn bỏ phiếu | Có **Hòa phiếu** và dòng nhắc mức 4 |
| Z8 | Như Z7, 5 người bỏ phiếu hòa | Bấm **Hòa phiếu** | An chết như bị treo |
| Z9 | Như Z7, chỉ 2 người bỏ phiếu hòa | Bấm **Không ai** | Không ai chết |
| Z10 | Kẻ Thế Tội đã chết | Bấm **Hòa phiếu** | Không ai chết, nút vẫn hiện |
| Z11 | Người Nhặt Di Vật, Kẻ Thế Tội chết do hòa | Đầu đêm sau | Được mời nhận vai Kẻ Thế Tội |
| Z12 | An là Gọi Hồn, Bình đã công bố chết | Lộ vai ở ngày 2, hỏi Bình | App ghi người được hỏi và có hay không |
| Z13 | Như Z12 | Hỏi thêm câu thứ hai trong ngày | Không được |
| Z14 | Như Z12, có người chết chưa công bố | Mở danh sách người được hỏi | Không có người đó |
| Z15 | Như Z12, An bị cấm nói | Hỏi | Vẫn được |
| Z16 | An chết | Ngày sau | Không còn quyền hỏi |
| Z17 | An là Hồn Ma | Đêm 1 | Hồn Ma được gọi đầu tiên, chết ngay, báo cho cả làng, không chọn được ở lượt nào |
| Z18 | Như Z17 | Mỗi ngày ghi 1 ký tự hoặc icon, thử bỏ trống | Log ghi đúng, bỏ trống được |
| Z19 | Như Z17, ván nhỏ | Xét quân số sau đêm 1 | Hồn Ma không tính là người sống |
| Z20 | Như Z17, Dân thắng | Xem kết quả | Hồn Ma thắng cùng Dân |
| Z21 | Z17, có Gọi Hồn | Hỏi Hồn Ma | Hỏi được |

### Thầy Tu

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| I1 | An là Thầy Tu | Đêm 1 bỏ qua, đêm 2 chọn Bình, đêm 3 xem lượt | Chỉ dùng được một lần, đêm 3 gọi giả |
| I2 | Như I1, chọn chính mình | Sói cắn An | An sống |
| I3 | Thầy Tu giữ Bình | Lần lượt: Sói cắn, độc, Nữ Thợ Săn, Sát Nhân, Con Bạc, cặp đôi chết, Khủng Bố nổ | Bình sống qua mọi đêm |
| I4 | Thầy Tu giữ Bình | Treo Bình, hoặc Xạ Thủ bắn, hoặc đốt | Bình chết |
| I5 | Bình là Kẻ Bị Nguyền được giữ | Sói cắn | Không hóa Sói |
| I6 | Bình bị Thanh Niên Cứng cắn đêm trước | Đêm sau Thầy Tu chọn Bình | Bình không chết |
| I7 | Người Thế Thân được ban phép, chọn Chi | Sói cắn Chi | Không ai chết |
| I8 | Thầy Tu chết sau khi đã ban phép | Sói cắn người được giữ | Vẫn sống |
| I9 | Thầy Tu giữ Bình | Chủ Giáo Phái chiêu mộ, Pháp Sư cấm nói Bình | Cả hai vẫn có tác dụng |
| I10 | Như I2 | Hoàn tác lượt chọn, tải lại app | Lượt còn nguyên, chưa mất kỹ năng |

### Kẻ Phóng Hỏa

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| I11 | An là Kẻ Phóng Hỏa | Đêm 1 tẩm Bình, đêm 2 tẩm Chi, đêm 3 đốt | Bình và Chi chết cùng sáng 3 |
| I12 | Như I11 | Thử tẩm chính mình, tẩm lại Bình | Không chọn được |
| I13 | Sau I11 | Đêm sau xem lựa chọn đốt khi chưa tẩm ai | Không ai chết |
| I14 | Bình bị tẩm, có Bảo Vệ, Mục Sư, Thầy Tu che Bình | Đốt | Bình chết |
| I15 | Bình bị tẩm, có Phù Thủy | Đốt, Phù Thủy cứu Bình | Bình sống, người khác bị tẩm vẫn chết |
| I16 | Người Thế Thân chọn Bình | Tẩm Bình, đêm sau đốt | Xăng nằm trên Người Thế Thân, Người Thế Thân chết |
| I17 | Bình và Chi là cặp đôi, Bình bị tẩm | Đốt | Cả hai chết |
| I18 | Kẻ Phóng Hỏa còn 1 người khác | Xét thắng | Kẻ Phóng Hỏa thắng |
| I19 | Sau khi tẩm | Hoàn tác, tải lại, mở lại ván | Danh sách xăng đúng như trước |

### Người Thuần Hóa

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| I20 | An là Người Thuần Hóa, Dũng là Sói | Đêm 1 chọn một hướng | Không hiện tên Sói; Dũng vẫn cắn đêm 1; đầu đêm 2 Dũng được báo riêng thành Dân thường và Dân thắng |
| I21 | Hai Sói hai bên, một là Sói Đầu Đàn | Chọn hướng tới Sói Đầu Đàn | Người đó thành Sói thường |
| I22 | Bà Đồng nằm trước Sói theo hướng chọn | Chọn hướng đó | Bỏ qua Bà Đồng, trúng Sói kế tiếp |
| I23 | Sói tìm thấy chết trước đầu đêm sau | Sang đêm | Không đổi gì, kỹ năng đã mất |
| I24 | Sói Con bị thuần hóa | Sang đêm | Không có đêm cắn 2 người |
| I25 | Có Sát Nhân, Sói cuối bị thuần hóa | Sang đêm | Ván tiếp tục |

### Ván cũ và chơi khi tắt mạng

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| W16 | Ván lưu bằng bản 0.1.2, đang chơi và đã xong | Mở lại bằng bản 0.1.3 | Lượt, kết quả và log giữ nguyên |
| W17 | Bản PWA đã tải đủ, ván có vai mới | Tắt mạng, tải lại, chơi tiếp một đêm và một ngày | Chạy bình thường, hình vai hiển thị |
| W18 | Màn Tạo ván khi vai mới còn ẩn | Xem danh sách vai và trang xem thẻ | Không có vai đang ẩn |

## 25. Bản online

Theo [11 - Chơi online](11_online.md) và mục "Xử lý đặc biệt khi chơi online" của [01](01_characters.md). Chạy trên server thử với người chơi thử.

- Ván mẫu có 8 người như mục 1, Dũng là Sói, gán vai bằng công cụ của server thử. Ván nhỏ có 4 người đầu.
- Người không được ghi vai là Dân thường. Người không được nhắc tới thì bấm **Bỏ qua**. Ngày không được nhắc tới thì không ai bầu.
- "Treo X" nghĩa là đủ số người có quyền bầu cùng bầu X để cuộc bỏ phiếu có hiệu lực và X nhiều phiếu nhất. Chỗ ghi số phiếu cụ thể thì theo đúng số đó.
- "Sáng 1" là buổi sáng sau đêm 1, "ngày 1" là ban ngày tiếp theo đó.
- Mỗi kịch bản có chuyện riêng tư thì xem thêm dữ liệu gửi tới máy của một người không liên quan.

### Phòng, giờ và luật chung

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| ON1 | Phòng chờ đã có An | Vào phòng, đặt tên trùng với An, khác hoa thường. Bấm nút tên ngẫu nhiên | Báo trùng, không vào được. Nút ngẫu nhiên cho tên chưa ai dùng |
| ON2 | An đã có ghế | Vào chỗ của An từ máy khác, sai rồi đúng mật khẩu | Sai thì không thấy vai. Đúng thì vào được và máy cũ mất quyền |
| ON3 | Ván mẫu | Bắt đầu ván, không ai mở thẻ | Đủ 30 giây thì vào đêm 1, giờ đêm không bị trừ |
| ON4 | Ván mẫu, An là Dân thường | Ban đêm, xem dữ liệu gửi tới máy của An | Có vai của An, danh sách vai trong ván và vai đã công khai. Không có vai còn kín của người khác, lựa chọn của họ hay tin ở kênh An không được đọc |
| ON5 | Dũng và Khoa là Sói | Hai Sói chat, Dũng chọn An, Khoa chọn Bình | Chỉ Sói thấy chat. Bằng phiếu thì cắn ngẫu nhiên một trong hai |
| ON6 | Dũng, Khoa là Sói, Hà là Sói Con. Ngày 1 treo Hà | Đêm 2 Dũng thử bầu An hai lần, rồi bầu An và Bình. Khoa bầu An và Chi | Không cho bầu trùng. An bị cắn, cùng một người ngẫu nhiên trong Bình và Chi |
| ON7 | An là Tiên Tri | Soi ba đêm liền | Kênh Riêng còn đủ ba kết quả, người khác không thấy |
| ON8 | Hai ván: bật và tắt hết đêm sớm | Mọi người chốt sớm | Ván đầu tính kết quả ngay khi đã qua 15 giây. Ván sau chờ đủ giờ |
| ON9 | Ván mẫu, làm chậm mạng | Ba ván, cho giờ nhận ở server là 1 mili giây trước mốc đóng nhận, đúng mốc, và 1 mili giây sau mốc | Hai lần đầu được tính. Lần ba bị từ chối và máy báo hết giờ. Không máy nào sang sáng trước khi có kết quả |
| ON10 | Bình là Bảo Vệ, Chi là Phù Thủy | Dũng cắn An, Bình và Chi cùng cứu An | An sống, bình cứu đã dùng, giống bản một máy. Phù Thủy không được báo nạn nhân |
| ON11 | 8 người sống | Ba lượt bỏ phiếu ở ba ván: 4 người bầu An; 4 người bầu An và 2 người Bỏ qua; 5 người bầu An | Hai lần đầu không có hiệu lực. Lần ba An bị treo |
| ON12 | Hai ván, ván sau có Hà là Kẻ Thế Tội | An 3 phiếu, Bình 3 phiếu | Ván đầu không ai bị treo. Ván sau Hà chết thay |
| ON13 | Hai ván với hai lựa chọn của chủ phòng | Để hết giờ thảo luận | Tự mở bỏ phiếu, hoặc chờ chủ phòng bấm |
| ON14 | An là Hoàng Tử | Ngày 1 treo An. Ngày 2 thử bầu An, rồi An bầu Bình | An lộ vai và sống. Ngày 2 không ai chọn được An, phiếu của An vẫn được tính |
| ON15 | Bình là Pháp Sư, Chi là Mụ Già | Đêm 1 Bình chọn An, Chi chọn Hà. Ngày 1 An và Hà thử nhắn và bầu | An không nhắn được ở kênh Chung nhưng bầu được. Hà không nhắn và không bầu được. Ngày 2 cả hai bình thường |
| ON16 | An là Kẻ Phá Rối, Bình là Tiên Tri. Hai ván: bật rồi tắt báo cho cả làng | Đêm 1 An tráo Bình với Hà | Sáng 1 hai người nhận vai mới. Kênh Chung chỉ báo khi bật và không ghi tên |
| ON17 | An là Kẻ Bị Nguyền | Đêm 1 Dũng nhắn vài câu rồi cắn An | Sáng 1 An thấy kênh Sói, không thấy tin của đêm 1. Đêm 2 An nhắn và bầu được |
| ON18 | An là Gọi Hồn. Bình đã công bố chết | Đêm 2 An và Bình nhắn cho nhau ở kênh Người chết | Hai người đọc được nhau, An hiện tên là "Gọi Hồn". Người sống khác không nhận được gì |
| ON19 | An là Hồn Ma | Ngày 1 thử gửi câu 11 ký tự, rồi câu 10 ký tự, rồi thêm một câu. Ngày 2 gửi lại | Câu 11 ký tự bị chặn và không mất lượt. Câu 10 ký tự gửi được. Câu tiếp theo bị chặn tới ngày 2 |
| ON20 | Ván đang chạy, đã có người chết | Một người mới vào phòng | Đọc được kênh Chung và kênh Người chết, không viết được, không thấy vai và kênh Sói. Cả phòng thấy tên người xem |
| ON21 | Ván mẫu | Ở từng bước, khóa máy, đổi mạng, đóng trình duyệt rồi vào lại | Vào đúng chỗ, đúng bước, đủ tin nhắn, thẻ đang úp |
| ON22 | Hai ván | Ván đầu chủ phòng mất mạng 2 phút. Ván sau 5 trong 8 người sống mất mạng quá 10 giây | Quyền chuyển cho người đang có mặt. Ván sau tự tạm dừng |
| ON23 | Đang ở đêm 2, vài người đã chốt | Tạm dừng, khởi động lại server, hôm sau chạy tiếp | Ván còn nguyên, lựa chọn đã chốt và số giây còn lại đúng như trước |
| ON24 | Ván 4 người và 24 người | Chơi trên điện thoại và laptop | Không chữ nào bị che hay quá nhỏ, laptop không phải cuộn lưới thẻ |
| ON25 | Người chơi thử | Tự chơi 50 ván bằng kiểu có chọn và có bầu, đổi bộ vai để đủ 57 vai | Mỗi ván chạy tối đa 40 vòng. Tới đó chưa xong thì chủ phòng hủy ván. Mọi bước đều sang bước kế đúng giờ, không kẹt, không lỗi |
| ON26 | Dũng là Sói, An là Gọi Hồn, đã có người chết | Ban ngày Dũng thử nhắn ở kênh Sói, An thử nhắn ở kênh Người chết. Làm lại ban đêm | Ban ngày bị chặn, vẫn đọc lại được. Ban đêm gửi được |
| ON27 | App đã tải đủ, tắt mạng | Mở Luật chơi, Album thẻ, Cài đặt. Đổi cài đặt rồi mở lại app | Đủ 57 vai, không có Ma Cà Rồng. Cài đặt được nhớ |

### Từng vai khi chơi online

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| ON28 | An là Tiên Tri, Bình là Tiên Tri Bí Ẩn, Chi là Ngoại Cảm, Hà là Thám Tử, Lan là Người Đọc Dấu | Đêm 1 cả năm người chốt trước khi Dũng chọn. Thử đổi lựa chọn | Kết quả hiện ngay cho từng người và đúng như bản một máy. Không đổi được nữa |
| ON29 | Chi là Phù Thủy, tắt "Cứu nhầm vẫn mất bình" | Đêm 1 Dũng cắn An, Chi cứu Hà | Trong đêm không có tin về nạn nhân. An chết. Sáng 1 Chi còn bình cứu |
| ON30 | An là Thợ Săn, Bình là Du Côn | Đêm 1 cả hai không bấm gì | Server chọn ngẫu nhiên: An có một người bị đánh dấu, Bình có hai người khác mình. Cả hai thấy lựa chọn đó trong kênh Riêng |
| ON31 | An là Cupid | Đêm 1 An chốt Bình và Hà, thử đổi | Bình và Hà nhận báo ngay, không có chat riêng, người khác không thấy gì. An không đổi được |
| ON32 | An là Cupid, Bình là Nhân Bản | Đêm 1 cả hai không bấm gì. Xem đêm 2 | Không có cặp đôi, Bình giữ vai. Đêm 2 cả hai chỉ có bảng **Bạn nghi ai** |
| ON33 | An là Bà Ngoại, Bình là Khăn Đỏ, Hà và Lan là Song Sinh | Vào đêm 1. Dũng cắn An. Sang đêm 2 | Đầu đêm 1 hai cặp được báo tên nhau trong kênh Riêng. Đầu đêm 2 Bình được báo Dũng là Sói |
| ON34 | Bình là Thanh Niên Cứng | Đêm 1 Dũng cắn Bình. Đêm 2 Dũng bỏ qua | Sáng 1 Bình không nhận tin nào về vết cắn. Sáng 2 Bình chết, không ghi nguyên nhân. Hết ván mới thấy vết cắn |
| ON35 | An là Con Bạc | Qua đêm 2 | Trong đêm An chưa thấy server nhắm vào ai. Sáng 2 kênh Riêng của An ghi tên và trúng hay trượt |
| ON36 | An là Xạ Thủ Lĩnh Thưởng, Khoa là Sói | Ngày 1 An bắn Dũng rồi thử bắn tiếp. Ngày 2 An bắn Bình | Kênh Chung chỉ ghi người bị bắn chết, không ghi An. Ngày 1 không bắn thêm được. Sau phát thứ hai chỉ An được báo thành Dân thường |
| ON37 | An là Người Nhặt Di Vật, Bình là Tiên Tri | Ngày 1 treo Bình, An chọn nhận ở bước kết quả. Đêm 2 An soi Dũng | Người khác không thấy bảng của An. Đầu đêm 2 An là Tiên Tri, soi ra Sói ngay đêm đó |
| ON38 | Như ON37 | An không bấm gì. Ngày 2 treo Chi | An giữ vai cũ, ngày 2 lại được chọn nhận vai của Chi |
| ON39 | An là Thị Trưởng | Ngày 1 đủ phiếu treo Bình, An bấm cứu. Ngày 2 đủ phiếu treo Chi | Kênh Chung ghi Bình được tha, không ghi An. Ngày 2 vẫn chờ đủ 10 giây rồi Chi chết |
| ON40 | Hà là Kẻ Thế Tội, 8 người sống | Ngày 1 An 2 phiếu, Bình 2 phiếu. Ngày 2 An 3 phiếu, Bình 3 phiếu | Ngày 1 không có hiệu lực, Hà sống. Ngày 2 Hà chết |
| ON41 | An là Tiên Tri Hào Quang | Vào đêm 1 | Kênh Riêng ghi ngay một người không phải Dân thường, không ghi phe hay vai |
| ON42 | An là Ông Già | Bỏ qua mọi đêm tới khi An chết | Kênh Chung và máy của An chỉ ghi An đã chết. Hết ván mới thấy nguyên nhân |
| ON43 | An là Hồn Ma | Bắt đầu đêm 1. Ngày 1 gửi "Khoa là Sói", rồi "👨‍👩‍👧 có dấu" | Kênh Chung báo An là Hồn Ma ngay đầu đêm 1, An vào kênh Người chết, không ai chọn được An. Câu đầu có 11 ký tự nên bị chặn. Câu sau có 8 ký tự nên gửi được |
| ON44 | An là Gọi Hồn, bị Pháp Sư cấm nói ở ngày 2. Bình đã chết | Đêm 3 An nhắn ở kênh Người chết. Đêm đó Dũng cắn An | An nhắn được. Sáng 3 An sang kênh Người chết bằng tên thật, tin cũ vẫn ghi "Gọi Hồn" |
| ON45 | An là Người Thuần Hóa, Khoa là Sói | Đêm 1 An chọn hướng tới Dũng, Dũng và Khoa cắn Bình | Bình chết. An chỉ thấy đã dùng kỹ năng. Sáng 1 Dũng được báo thành Dân thường và rời kênh Sói |
| ON46 | An là Sói Huấn Luyện | Đêm 1 Dũng chọn An trước. An chọn theo Sói | Phiếu của Dũng bị gỡ và Dũng được báo. An vào kênh Sói, chat và bầu được ngay |
| ON47 | An là Sói Huấn Luyện | Đêm 1 An không bấm gì, Dũng chọn An. Chạy hai ván có `seed` khác nhau để ra cả hai phe | Ra Sói: phiếu cắn An bị bỏ, không ai chết. Ra Dân: An chết |
| ON48 | An là Kẻ Phản Bội | Qua đêm 1, xem máy của An và Dũng | Không máy nào có tin về người kia |
| ON49 | Dũng là Sói Đầu Đàn, Khoa là Sói | Đêm 1 cả hai không bầu ai, Dũng bật kỹ năng. Đêm 2 cả hai bầu An, Dũng bật kỹ năng | Đêm 1 không mất kỹ năng. Sáng 2 An thành Sói và vào kênh Sói |
| ON50 | Dũng là Sói Ăn Chay, Khoa là Sói | Đêm 1 Dũng nhắn ở kênh Sói, Khoa bầu An | Dũng không có phiếu cắn. An bị cắn |
| ON51 | Dũng là Sói Tiên Tri, Khoa là Sói | Đêm 1 Dũng bầu An và soi Bình | Kết quả soi hiện ngay ở kênh Riêng của Dũng, Khoa không thấy. An bị cắn |
| ON52 | An là Bà Đồng, Dũng là Sói Đầu Đàn | Đêm 1 Dũng chọn An và bật kỹ năng | Ô của An không bị khóa. Sáng 1 không ai chết, An giữ vai. Kênh Sói vẫn ghi mục tiêu và việc dùng kỹ năng. Không ai được báo An là Bà Đồng hay vì sao đòn cắn không có tác dụng. Đêm 2 Dũng hết kỹ năng |
| ON53 | Dũng là Sói Cuồng Săn, Khoa là Sói | Đêm 1 hai người bầu Bình, Dũng chọn thêm Chi. Ở ván khác không ai bầu, Dũng chỉ chọn thêm Chi | Ván đầu Bình và Chi chết, mất kỹ năng. Ván sau Chi chết, còn kỹ năng |
| ON54 | Dũng là Sói Bạc, Khoa là Sói | Đêm 1 xem bảng của Dũng. Đêm 2 cả hai bầu An, Dũng săn riêng Khoa | Đêm 1 không có lượt săn riêng. Sáng 2 An và Khoa chết. Kênh Sói không ghi lượt săn riêng |
| ON55 | An là Nanh Sói | Đêm 1 An chat với Dũng. Đêm 2 Dũng nhắn. Ngày 2 treo Dũng. Sang đêm 3 | Từ sáng 1 An không nhận tin mới ở kênh Sói. Đêm 3 An vào lại, đọc được tin đêm 1, không thấy tin đêm 2 |
| ON56 | Chi là Chủ Giáo Phái, An là Người Thế Thân | Đêm 1 An chọn Bình, Chi chiêu mộ Bình. Đêm 2 An bỏ qua, Chi chiêu mộ lại Bình | Sáng 1 Chi được báo không thành công, không thấy tên An. Đêm 2 chọn được Bình. Sáng 2 báo thành công. An và Bình không được báo |
| ON57 | Chi là Kẻ Phóng Hỏa, An là Người Thế Thân | Đêm 1 An chọn Bình, Chi tẩm Bình. Đêm 2 Chi bấm Đốt | Sáng 1 Chi được báo không thành công, danh sách rỗng. Nút Đốt vẫn bấm được. Sáng 2 An chết |

### Đổi vai đầu ngày và đầu đêm

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| ON58 | An là Tiên Tri, Bình là Tiên Tri Tập Sự | Chạy hai ván. Ván đầu đêm 1 Dũng cắn An. Ván sau ngày 1 treo An | Ván đầu Bình nhận vai ở sáng 1. Ván sau Bình nhận vai ở đầu đêm 2. Cả hai ván Bình soi được ở đêm 2 |
| ON59 | An là Kẻ Phá Rối, Bình là Tiên Tri, Chi là Kẻ Bị Nguyền, Khoa là Dân thường | Đêm 1 Dũng cắn Chi, An tráo Chi với Bình | Sáng 1 Bình thành Kẻ Bị Nguyền. Chi chỉ nhận một thông báo là thành Sói |
| ON60 | An là Kẻ Phá Rối, Hà là Xạ Thủ Lĩnh Thưởng | Đêm 1 An tráo Hà với Bình. Ngày 1 Bình bắn Dũng | Bình bắn được ngay ngày 1, Dũng chết và Dân thắng |
| ON61 | Ván nhỏ, An là Kẻ Bị Nguyền | Đêm 1 Dũng cắn An | Sáng 1 An hóa Sói, còn 2 Sói và 2 người khác nên Sói thắng ngay |
| ON62 | An là Kẻ Bị Nguyền, Chi là Phù Thủy | Đêm 1 Dũng cắn An, Chi độc Dũng | Dân thắng ở lần xét đầu. An không hóa Sói |
| ON63 | An là Kẻ Phá Rối, Bình là Thợ Săn | Đêm 1 Bình đánh dấu Lan, An tráo Bình với Hà. Đêm 2 Hà không bấm gì. Xem đêm 3 | Hà có lượt đánh dấu ở đêm 2, server chọn giúp. Đêm 3 không còn lượt này. Dấu trên Lan hết hiệu lực |
| ON64 | Ván nhỏ, An là Nhân Bản, Bình là Cupid, Dũng là Sói Bạc | Đêm 1 An chọn Bình, Bình bỏ qua, Dũng cắn Bình. Ngày 1 treo Chi | Sáng 1 An thành Cupid. Đầu đêm 2 server ghép An với Dũng, cặp đôi thắng |
| ON65 | An là Hoàng Tử đã lộ vai, Bình là Kẻ Phá Rối | Đêm 2 Bình tráo An với Chi. Ngày 2 treo An, 5 phiếu. Ngày 3 treo Chi, 5 phiếu | Ngày 2 ô của An mở lại. Vai mới của An chỉ có trên máy An, của Chi chỉ có trên máy Chi. An chết. Ngày 3 Chi lộ vai và sống |
| ON66 | An là Nhân Bản, Hà là Người Nhặt Di Vật, Bình là Bảo Vệ | Đêm 1 An chọn Bình. Ngày 1 treo Bình, Hà nhận vai. Đêm 2 An và Hà chọn hai người khác nhau | Đầu đêm 2 hai người cùng là Bảo Vệ và có kênh chung. Hết đêm chỉ một trong hai lựa chọn có tác dụng, chọn theo `seed` |

### Lựa chọn phụ thuộc nhau

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| ON67 | An là Sói Huấn Luyện, Bình là Tiên Tri | Đêm 1 Bình soi An rồi An mới chọn theo Sói | Bình thấy phải chờ hết đêm. Sáng 1 kết quả là Sói |
| ON68 | An là Người Thế Thân, Chi là Bảo Vệ | Đêm 1 cho Dũng, An, Chi chốt theo mọi thứ tự: Dũng cắn Bình, An chọn Bình, Chi bảo vệ Hà | Thứ tự nào An cũng chết và Bình sống |
| ON69 | Dũng và Khoa là Sói | Đêm 1 Dũng chọn An, Khoa chọn Bình. Chạy lại cùng `seed`, đổi thứ tự gửi | Hai lần cắn cùng một người |
| ON70 | Bình là Người Bị Bệnh | Đêm 1 Dũng cắn Bình. Vào đêm 2 | Dũng không có phiếu cắn, kênh Sói ghi đàn bị nhiễm bệnh. Người khác không thấy tin này |

### Kiểm tra lộ thông tin

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| ON71 | An là Khủng Bố | Ngày 1 treo An. Xem dữ liệu của mọi máy tới sáng 2 | Kênh Chung chỉ ghi An. Không máy nào, kể cả của Bình và Minh, có dấu hiệu Bình và Minh đang chờ công bố. Hai người vẫn có bảng đêm. Sáng 2 mới công bố |
| ON72 | An là Khủng Bố, Bình là Thị Trưởng, Khoa là Sói Con. Bật "Lộ role khi chết" và "Sói Con chết: làng treo 2 người" | Ngày 1 treo Khoa, Bình không cứu. Ngày 2 lượt đầu treo An nên Bình chờ công bố, lượt hai treo Hà và Bình bấm cứu | Lượt hai vẫn chờ 10 giây. Hà chết, làng không biết Bình đã bấm |
| ON73 | An là Kẻ Phá Rối, Bình là Du Côn, Hà là Khủng Bố | Đêm 1 An tráo Bình với Chi. Ngày 1 treo Hà. Đêm 2 Chi mở bảng Du Côn | Ô của Dũng và Khoa, đang chờ công bố, không bị khóa và không có ghi chú |
| ON74 | An là Tiên Tri đã chết, Bình là Dân thường, Chi là Mục Sư đã dùng kỹ năng | Đêm 3 so màn hình của Bình và Chi. Mọi người còn sống chốt sớm | Hai màn cùng bố cục, cùng đồng hồ. Đêm hết sớm như thường, không có tin nào về vai Tiên Tri |
| ON75 | Ván mẫu | Đêm 1 cho 3 người chốt, xem máy của chủ phòng và người khác | Không có số người đã chốt, không có tên người đã chốt |
| ON76 | An là Khủng Bố | Đêm 1 Dũng cắn An. Xem danh sách chết sáng 1 | An, Bình, Minh xếp theo ghế, không ghi nguyên nhân |
| ON77 | Ván mẫu | Tìm `seed`, vai còn kín của người khác, tin ở kênh không được đọc và nguyên nhân chết ban đêm trong mọi gói tin tới máy một Dân thường, từ lúc bắt đầu tới trước khi hết ván | Không có |
| ON78 | Dùng công cụ gửi tin trực tiếp | Dân thường gửi tin vào kênh Sói, gửi lựa chọn của lượt Sói, gửi lệnh chủ phòng | Server từ chối cả ba với lý do chung, không máy nào khác nhận gì |

### Vào lại phòng

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| ON79 | An là Tiên Tri | Đêm 1 An chốt soi Dũng, ngắt mạng trước khi có dấu đã nhận, rồi nối lại | Lựa chọn được tính một lần, kết quả hiện lại đúng |
| ON80 | Dũng là Sói | Đêm 1 Dũng mở ghế trên trình duyệt thứ hai bằng tên và mật khẩu | Máy mới thấy đủ tin của kênh Sói và lựa chọn đã gửi. Máy cũ không nhận thêm gì |
| ON81 | An quên mật khẩu, máy đã mất khóa ghế | An nhập sai mật khẩu, rồi vào bằng tên khác ở Phòng chờ. Làm lại khi ván đang chạy | App gợi ý vào bằng tên khác. Ở Phòng chờ, An có ghế mới. Khi ván đang chạy, An chỉ được xem. Không ai mở được ghế cũ của An, kể cả chủ phòng |
| ON82 | Ván đã kết thúc | Chủ phòng bấm **Về phòng chờ** | Giữ danh sách người, người xem được xếp ghế. Không còn vai và tin nhắn của ván cũ |
| ON83 | Phòng không có thao tác nào | Trên server thử, đẩy giờ tới 7 ngày sau thao tác cuối | Phòng bị xóa, link cũ báo phòng không còn |

### Vai và tình huống khác

| Mã | Chuẩn bị | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| ON84 | An là Bợm Nhậu | Bỏ qua mọi đêm tới khi An tỉnh rượu | Sớm nhất ở đầu đêm 2. An được báo vai mới ở kênh Riêng và có bảng của vai đó ngay đêm ấy. Kênh Chung không ghi gì |
| ON85 | Dũng là Sói Cô Độc, Khoa là Sói | Đêm 1 xem kênh Sói trên hai máy | Hai người thấy nhau trong đàn, không thấy vai riêng của nhau |
| ON86 | An là Thị Trưởng, Hà là Kẻ Thế Tội | Ngày 1 Bình 3 phiếu, Chi 3 phiếu, An bấm cứu. Ở ván khác Hà đã chết trước đó, phiếu cũng hòa | Cả hai ván đều chờ đủ 10 giây, làng chỉ thấy "Đang chờ kết quả" rồi "hòa phiếu, không ai chết". Chỉ máy của An thấy tên Hà ở ván đầu |
| ON87 | An là Nhân Bản, Hà là Người Nhặt Di Vật, Bình là Phù Thủy | Đêm 1 An chọn Bình. Ngày 1 treo Bình, Hà nhận vai. Đêm 2 An cứu Lan, Hà độc Chi | Chỉ một trong hai cặp lựa chọn có tác dụng, theo `seed`. Bình đã dùng bị trừ ở cả An và Hà, bình kia còn ở cả hai |
| ON88 | Như ON87 nhưng Bình là Thị Trưởng | Ngày 2 đủ phiếu treo Chi, An bấm cứu trước, Hà bấm sau. Ngày 3 đủ phiếu treo Lan, Hà bấm cứu | Ngày 2 Chi được tha, chỉ An mất kỹ năng. Ngày 3 Lan được tha |
| ON89 | Như ON87 nhưng Bình là Xạ Thủ Lĩnh Thưởng, Khoa là Sói | Ngày 2 An bắn Dũng, Hà thử bắn Chi. Ngày 3 Hà bắn Chi | Ngày 2 chỉ Dũng chết. Ngày 3 Chi chết, Hà thành Dân thường, An còn đạn |
| ON90 | An là Kẻ Phá Rối, Bình là Cupid | Đêm 1 Bình ghép Chi với Lan, An tráo Bình với Hà. Đêm 2 Hà chọn Chi và Khoa | Ô của Chi không khóa, không có nhãn. Lựa chọn được nhận như thường. Khoa không được báo gì, Chi và Lan vẫn là một cặp |
| ON91 | Ván mẫu | Khác quy ước chung: trong ba vòng không máy nào bấm gì, kể cả **Bỏ qua**, không bầu và không nhắn. Sau đó chủ phòng cho chạy tiếp | Server tạm dừng trước khi mở đêm 4 và báo ở kênh Chung. Chạy tiếp thì vào đêm 4 |
| ON92 | Server thử, cho thao tác lưu bị lỗi | Hết đêm 1. Để lỗi quá 5 lần thử, sửa lỗi rồi chủ phòng bấm **Thử lưu lại** | Mọi máy hiện "Chưa lưu được kết quả", không máy nào thấy kết quả. Thử lại thì ra đúng kết quả của lựa chọn đã khóa |
| ON93 | An là Thị Trưởng, ngày treo 2 người | Giữ lại lệnh cứu của lượt đầu, gửi tới server ở lượt hai. Bấm **Về phòng chờ**, bắt đầu ván mới rồi gửi lại lệnh của ván cũ | Cả hai lần bị từ chối, kỹ năng của An còn nguyên |
| ON94 | Dũng và Khoa là Sói, An là Dân thường | Đêm 1 hai Sói nhắn 20 tin. An ngắt mạng rồi nối lại. So gói tin của An với ván Sói không nhắn | Con trỏ và số phiên bản của An không cho thấy có tin ở kênh khác |
| ON95 | An là Tiên Tri | Đêm 1 An chốt soi Dũng. Khởi động lại server trước khi máy nhận trả lời, máy gửi lại lệnh cũ | Nhận đúng kết quả đã lưu, không bị báo là đã khóa |
| ON96 | Ván mẫu | Hơn nửa người sống mất mạng, đủ 10 giây đúng lúc Tính kết quả | Server tính và lưu xong rồi tạm dừng ở bước Công bố |
| ON97 | An là Nhân Bản, Bình là Tiên Tri, Chi là Tiên Tri Tập Sự, Hà là Người Nhặt Di Vật | Đêm 1 An chọn Bình. Ngày 1 treo Bình, Hà nhận vai. Đêm 2 An và Chi chốt soi Dũng, sau đó Hà chốt soi Dũng | Ba người cùng là Tiên Tri và chung một kênh. Chưa có kết quả khi mới hai người chốt. Hà chốt xong thì cả ba nhận kết quả |
| ON98 | Ván mẫu, không có Kẻ Thế Tội | Ngày 1 An 3 phiếu, Bình 3 phiếu | Kênh Chung ghi hòa phiếu, không ai chết, ván sang đêm 2 |
| ON99 | An là Thị Trưởng, Hà là Hoàng Tử | Ngày 1 treo Hà, An không cứu | Chờ đủ 10 giây như người khác rồi Hà mới lộ vai và sống. Trong lúc chờ không máy nào khác biết Hà là Hoàng Tử |
| ON100 | An là Người Nhặt Di Vật, Khoa là Sói Con. Bật "Lộ role khi chết" và "Sói Con chết: làng treo 2 người" | Ngày 1 treo Khoa, An bỏ qua. Ngày 2 treo Bình rồi treo Lan | Ngày 2, kết quả lượt đầu không có bảng di vật. Kết quả lượt hai cho An chọn giữa Bình và Lan |
| ON101 | An là Tiên Tri, đã nhận kết quả soi | Từ ghế của Bình gửi lại đúng `id` lệnh của An. Sau khi sang Công bố, từ ghế An gửi lại lệnh cũ | Bình không nhận được kết quả. An nhận lại đúng kết quả đã lưu |
| ON102 | Server thử | Khởi động lại server lúc đang tạm dừng ở đêm 2, rồi ở ván khác lúc đang ở `error` | Tạm dừng: còn đúng bước và số giây. Lỗi lưu: không mất lựa chọn, tính lại ra cùng kết quả |

### Thẻ trong ván, Cài đặt và bố cục

| Mã | Chuẩn bị | Thao tác | Kết quả cần có |
|---|---|---|---|
| ON103 | Phòng 8 người, chủ phòng đã chọn vai | Mở **Các thẻ trong ván** ở phòng chờ, khi đang chơi, khi đã chết và bằng máy người xem | Mọi máy thấy cùng danh sách và số lượng. Bấm một thẻ thì đọc được chức năng. Không có tên người giữ thẻ |
| ON104 | Đang ở đêm có Kẻ Phá Rối hoặc Sói Đầu Đàn | Tráo hoặc đổi vai một người, sang ngày rồi mở danh sách | Danh sách và số lượng như lúc đầu ván |
| ON105 | Đang gõ dở một tin, đã chọn một người | Bấm nút Cài đặt ở góc, đổi âm lượng, đóng lại | Vẫn ở bước đang chơi, còn tin đang gõ và người đã chọn |
| ON106 | Đang mở Thẻ của tôi | Chuyển app rồi quay lại; làm lại với mất kết nối | Thẻ đã úp, không tự mở lại |
| ON107 | An là Phù Thủy, đêm 1 đã mở Đầu độc | Sang đêm 2 | Nút **Cứu** được chọn trước |
| ON108 | Ván 6 và 24 người | Xem ở 360x640, 390x844, 844x390, 768x1024, 1366x768, 1920x1080, mở bàn phím khi chat | Nút thao tác luôn thấy, trang không cuộn ngang. Từ 1366x768 thấy đủ 24 ô. Bàn phím không che ô nhập |
| ON109 | Ván một máy, không bài | Mở Cài đặt khi đang xem thẻ rồi đóng lại | Vẫn ở thẻ của người đó, thẻ đang úp |

### Kịch bản cũ cho kết quả khác khi chơi online

Khi chạy lại các mục trước trên bản online, những mã sau có kết quả khác: F1, F3, F4, F6, F7, F8, F18, F19, F20, F21, F22, F23, F25, F26, F27, H4, N3, N4, P1, P3, P4, Q16, Q19, Q20, Q21, Q25–Q29, Q31, R5, R6, S19, S29, J9, I20, I21, I23, I25 đổi vai ngay đầu buổi sáng thay vì đầu đêm; ở P2 người bị treo đã là Sói; ngoài ra F26 và F27 không còn khóa hay ghi nhãn người đang có cặp; D10, R10, S43 không còn báo nạn nhân; S3 và S14 không lộ Xạ Thủ; S9b–S9f chọn di vật ở bước kết quả bỏ phiếu và không có gọi giả; Z1–Z6 không lộ Thị Trưởng; Z7–Z9 dùng mức hơn 50% người tham gia; Z12–Z16 và Z21 thay bằng chat với người chết; Z18 thay bằng một câu mỗi ngày; mục 3, 10, 13, C17, E3, E4, G1, G8, G11 và các bước hoàn tác không áp dụng vì không có quản trò.
