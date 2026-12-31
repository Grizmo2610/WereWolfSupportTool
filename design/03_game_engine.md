# 03 - Luật & Engine

## 1. Vòng ván
Tạo ván → Phát/gán role → [Đêm → Sáng → Thảo luận → Treo] × N → Kết thúc.

## 2. Thứ tự gọi ban đêm
Role đã chết hoặc hết kỹ năng vẫn **gọi giả**. Role không có trong ván thì không gọi.

**Đầu đêm (từ đêm 2):** nạn nhân của Ma Cà Rồng chết, đổi role nếu Kẻ Phá Rối đã dùng kỹ năng đêm trước, biến thành Sói, kế thừa, xét Bợm Nhậu tỉnh rượu, rồi kiểm tra thắng (mục 15).

**Chỉ đêm 1:** Nhân Bản, Cupid, Song Sinh, Bà Ngoại, Khăn Đỏ, Thợ Săn (bắt buộc đánh dấu 1 người). Các đêm sau không gọi những lượt này, kể cả gọi giả; riêng Khăn Đỏ theo dòng cuối của bảng dưới. Bà Ngoại và Khăn Đỏ nhận ra nhau ở đêm 1: Bà Ngoại mở mắt trước và giữ nguyên, Khăn Đỏ mở mắt sau, hai người nhìn nhau rồi cùng nhắm mắt. Chế độ có bài gọi thêm mọi role không thức đêm (trừ Dân thường) để gán tên.

Đêm 1 của chế độ có bài, app chưa biết ai giữ role nào cho tới khi gán, nên thứ tự gọi đổi như sau để kết quả soi luôn đúng:
- Các role chỉ cần gán tên được gọi trước tiên.
- Tiên Tri Bí Ẩn và Ngoại Cảm được gọi sau cùng. Khi bật "Tiên Tri thấy phe Trung lập" thì Tiên Tri và Sói Tiên Tri cũng gọi sau cùng.

**Mỗi đêm:**

| # | Role | Mục tiêu / hành động | Giới hạn |
|---|---|---|---|
| 1 | Đàn Sói | 1 người không phải Sói (Sói Ăn Chay không chọn) | |
| | Đàn Sói, đêm sau khi Sói Con chết | Cắn 1 hoặc 2 người khác nhau (mục 17) | Chỉ một đêm |
| 1a | Sói Đầu Đàn | Biến mục tiêu thành Sói thay vì giết. Thanh Niên Cứng thành Sói muộn hơn 1 đêm (mục 16) | 1 lần, bị chặn vẫn mất lượt |
| 2 | Bảo Vệ | 1 người, được tự bảo vệ | Không 2 đêm liền |
| 3 | Mục Sư | 1 người miễn đòn Sói đến hết ván | 1 lần |
| 4 | Tiên Tri, Tiên Tri Bí Ẩn, Sói Tiên Tri | Soi 1 người | |
| 5 | Ngoại Cảm | 2 người, cùng phe hay không | |
| 6 | Thám Tử | Chọn 1 người: trong 3 người gồm người đó và 2 hàng xóm (mục 12) có Sói hay không | 1 lần |
| 7 | Phù Thủy | Cứu 1 người khỏi mọi nguyên nhân chết trong đêm, hoặc độc 1 người | 1 bình mỗi loại |
| 8 | Nữ Thợ Săn | Giết 1 người | 1 lần |
| 9 | Sát Nhân Đơn Độc | Giết 1 người, kể cả Sói | |
| 10 | Ma Cà Rồng (tạm ẩn) | Hút máu 1 người | |
| 11 | Chủ Giáo Phái | Chiêu mộ 1 người | |
| 12 | Con Bạc (từ đêm 2) | App chọn ngẫu nhiên: trúng Sói thì người đó chết, trượt thì Con Bạc chết | |
| 13 | Pháp Sư | 1 người bị cấm nói hôm sau | |
| 14 | Mụ Già | 1 người không nói, không vote hôm sau | |
| 15 | Kẻ Phá Rối | Chọn 2 người để đổi role cho nhau, không được chọn mình | 1 lần |
| 16 | Khăn Đỏ (khi Bà Ngoại đã chết) | App cho biết 1 Sói | |

Tiên Tri Tập Sự và Bà Đồng chỉ nhận kỹ năng soi khi Tiên Tri thật chết.

## 3. Kết quả soi
- Tiên Tri, Sói Tiên Tri: "Sói" hoặc "Dân làng". Con Lai là "Sói". Trung lập là "Dân làng"; bật "Tiên Tri thấy phe Trung lập" (mục 8) thì hiện "Trung lập".
- Tiên Tri Bí Ẩn: đúng tên role.
- Ngoại Cảm: so sánh theo cách Tiên Tri nhìn thấy.
- Thám Tử: "Có Sói" nếu ít nhất 1 trong 3 người là Sói, ngược lại là "Không có Sói". Không cho biết là ai. Tính theo role thật, nên Con Lai không phải Sói.

## 4. Chốt đêm (thứ tự xử lý)
1. Áp dụng bảo vệ (Bảo Vệ, Mục Sư) và bình cứu. Người được cứu không chết ở mọi bước bên dưới, kể cả chết dây chuyền. Người được bảo vệ hoặc được cứu ngay đêm bị cắn thì coi như chưa bị cắn. Vết cắn từ đêm trước chỉ bình cứu gỡ được (mục 16).
2. Đòn Sói. Bỏ qua nếu Sói đang nhiễm bệnh hoặc mục tiêu được bảo vệ. Mục tiêu được cứu thì không chết và không đổi role.
   - Kẻ Bị Nguyền: thành Sói.
   - Sói Đầu Đàn kích hoạt: mục tiêu thành Sói, riêng Thanh Niên Cứng theo dòng dưới. Mục tiêu được bảo vệ hoặc được cứu thì không đổi role, Sói Đầu Đàn vẫn mất lượt kỹ năng.
   - Thanh Niên Cứng: xét trước kỹ năng của Sói Đầu Đàn. Bị cắn thường thì chết trễ 1 đêm, bị cắn bằng kỹ năng thì hóa Sói trễ 1 đêm (mục 16).
   - Vết cắn thường từ đêm trước đến hạn: người đó chết trừ khi được bình cứu, kể cả khi đêm nay không có đòn Sói hoặc đòn Sói bị chặn.
   - Người Bị Bệnh chết: Sói mất lượt cắn đêm sau.
3. Các đòn khác (độc, Nữ Thợ Săn, Sát Nhân, Con Bạc). Ma Cà Rồng ghi "chờ chết".
4. Chết dây chuyền, lặp đến khi không còn ai mới: cặp đôi, mục tiêu của Thợ Săn, 2 hàng xóm sống của Khủng Bố.
   - Kẻ Bị Nguyền chết vì nguyên nhân khác đòn Sói: chết luôn, không thành Sói.
5. Kế thừa: Tiên Tri Tập Sự, Bà Đồng, Nhân Bản. Nhân Bản nhận role với kỹ năng như mới. Ở ván mới, bước này chuyển sang đầu đêm kế tiếp (mục 15).
6. Kẻ Phá Rối đổi role nếu tắt thông báo, quản trò cho từng người xem thẻ mới. Nếu bật thông báo thì đổi vào đầu đêm sau. Ván mới không còn tùy chọn thông báo và luôn đổi vào đầu đêm kế tiếp (mục 15).
   - Role, phe và điều kiện thắng đổi theo. Kỹ năng của role nhận được như mới, ví dụ Phù Thủy có lại đủ 2 bình.
   - Một người chết trước khi đổi: vẫn đổi. Người sống nhận role của người đã chết; người chết nhận role cũ của người sống và vẫn chết. Cả hai đều chết thì không có gì xảy ra.
   - Người nhận role chỉ gọi ở đêm 1 sau lượt đó: xem mục 13.
7. Kiểm tra thắng, một lần, sau khi đã xử lý hết các bước trên.

Nhiều nguyên nhân chết cùng lúc: ghi một nguyên nhân.

Làm rõ thêm:
- Người vừa bị biến thành Sói ở bước 2 đã tính là Sói khi xét Con Bạc ở bước 3. Thanh Niên Cứng bị cắn bằng kỹ năng chỉ tính là Sói từ đêm sau đêm bị cắn (mục 16).
- Người vừa nhận Cupid khi chỉ còn 2 người sống được ghép đôi trước, sau đó mới kiểm tra thắng.
- Hai người sống cùng giữ một role (do kế thừa hoặc đổi role) thức cùng lúc và chọn chung một mục tiêu. Kỹ năng dùng 1 lần tính cho từng người.
- Lộ role khi chết: đọc role lúc chết, không phải role sau khi Kẻ Phá Rối đổi.

## 5. Ban ngày
- Vote ngoài đời; quản trò bấm người bị treo hoặc "Không ai".
- Treo người cũng xử lý hết chuỗi chết dây chuyền (mục 4 bước 4) rồi mới kiểm tra thắng.
  - Có phe thắng: báo kết quả và kết thúc ván ngay.
  - Chưa ai thắng: ván tiếp tục. Người bị treo được công bố ngay; người chết theo đã tính là chết nhưng đến sáng hôm sau mới công bố, cùng người chết trong đêm.
- Người chờ công bố được coi như còn sống cho đến khi công bố, trừ khi kiểm tra thắng (tính là đã chết):
  - Đêm đó vẫn được gọi dậy và kỹ năng vẫn có tác dụng, không phải gọi giả.
  - Vẫn bị chọn làm mục tiêu được, hoặc bị treo ở lượt thứ hai của ngày treo 2 người. Lượt đó coi như phí, không có tác dụng gì thêm.
  - Vẫn tính là hàng xóm (mục 12).
  - Người kế thừa chỉ nhận role sau khi cái chết được công bố.
- Kẻ Phá Rối đã dùng kỹ năng và bật thông báo: sáng hôm sau quản trò báo cho cả làng là kỹ năng đã được dùng, không nói đổi ai. Chỉ áp dụng cho ván cũ, ván mới không báo công khai (mục 15).
- Hoàng Tử: lần đầu bị treo thì lộ bài, không chết. Đã lộ bài thì không bị bỏ phiếu treo nữa, kể cả lượt treo thứ hai trong ngày, nhưng vẫn được bỏ phiếu. Bị đổi sang vai khác thì treo được như thường. Người mới nhận vai Hoàng Tử có kỹ năng như mới. Ván đã lưu từ trước giữ luật cũ: lần treo sau thì chết.
- Kẻ Chán Đời bị treo: thắng, hết ván.
- Sói Con chết: đêm kế tiếp đàn Sói được cắn 2 người. Khi bật "Lộ role khi chết" thì có thể chọn làng treo 2 người vào ngày hôm sau (mục 17).
- Ma Cà Rồng: nạn nhân chết sau buổi họp nếu Phù Thủy không cứu.

## 6. Điều kiện thắng
Kiểm tra sau khi xử lý hết chuỗi chết của mỗi đêm hoặc mỗi lần treo, không kiểm tra giữa chuỗi. Kiểm tra thêm một lần ở đầu đêm: ván mới kiểm tra ở mọi đêm từ đêm 2, sau khi áp dụng hết đổi vai (mục 15), ván cũ chỉ kiểm tra khi Kẻ Phá Rối vừa đổi role. Thắng cùng lúc thì ưu tiên từ trên xuống.

| Ai thắng | Điều kiện |
|---|---|
| Cặp đôi | Là 2 người sống cuối cùng |
| Song Sinh | Là 2 người sống cuối cùng |
| Kẻ Chán Đời | Bị treo |
| Sát Nhân | Sống sót cuối, hoặc còn 1 mình nó và 1 người khác |
| Chủ Giáo Phái | Mọi người sống đều trong giáo phái |
| Sói Cô Độc | Sói đạt điều kiện thắng và nó là Sói duy nhất |
| Sói | Số Sói ≥ số người không phải Sói |
| Dân | Hết Sói, không còn Sát Nhân và Ma Cà Rồng |

Kẻ Phá Rối còn sống khi ván kết thúc thì thắng cùng phe thắng, dù phe nào thắng. Người chết theo đang chờ công bố tính là đã chết, như khi kiểm tra thắng. Kẻ Phá Rối không làm ván kết thúc.

## 7. Bợm Nhậu
Từ đêm 2, mỗi đêm 30% tỉnh rượu, một lần duy nhất. Có thể nhận:
- Dân thường, Tiên Tri, Tiên Tri Bí Ẩn, Ngoại Cảm, Thám Tử, Bảo Vệ, Mục Sư, Phù Thủy, Thợ Săn, Nữ Thợ Săn.
- Pháp Sư, Mụ Già, Hoàng Tử, Thanh Niên Cứng, Người Bị Bệnh, Khủng Bố, Con Lai, Kẻ Bị Nguyền.

Role độc nhất đã có trong ván (kể cả người giữ đã chết) không được nhận. Chỉ Dân thường được trùng. Hết role hợp lệ thì thành Dân thường.

## 8. Luật tùy chọn
| Tùy chọn | Mặc định |
|---|---|
| Phù Thủy được báo người bị cắn | Tắt |
| Cứu nhầm vẫn mất bình | Bật |
| Dùng 2 bình một đêm | Tắt |
| Bảo Vệ tự bảo vệ (không 2 đêm liền) | Bật |
| Tiên Tri thấy phe Trung lập (tắt thì hiện "Dân làng") | Tắt |
| Lộ role khi chết | Tắt |
| Sói Con chết: làng treo 2 người. Chỉ hiện khi bật "Lộ role khi chết" và ván có Sói Con (mục 17) | Tắt |
| Thông báo khi Kẻ Phá Rối dùng kỹ năng (bật thì đổi role vào đầu đêm sau, tắt thì đổi ngay đêm đó). Chỉ còn ở ván cũ (mục 15) | Tắt |

Tùy chọn của riêng role nằm trong cài đặt của role đó khi tạo ván (`04_flow` mục 1), không nằm trong luật chung:
- Phù Thủy: được báo người bị cắn, cứu nhầm vẫn mất bình, dùng 2 bình một đêm.
- Bảo Vệ: tự bảo vệ.
- Tiên Tri, Sói Tiên Tri, Ngoại Cảm: thấy phe Trung lập. Đây là một cài đặt dùng chung, đổi ở role nào cũng như nhau.
- Kẻ Phá Rối: thông báo khi dùng kỹ năng (chỉ còn ở ván cũ).
- Luật chung: lộ role khi chết, và ngay bên dưới là tùy chọn của Sói Con khi đủ điều kiện hiện.

## 9. Ngẫu nhiên
Mỗi ván có một `seed`. Kết quả = hàm của (seed, số đêm, mục đích), nên hoàn tác rồi làm lại không "quay" được kết quả khác.

## 10. Luật đã chốt và điểm còn chờ
Đã chốt:
- Bình cứu cứu được mọi nguyên nhân chết trong đêm: đòn Sói, độc, Nữ Thợ Săn, Sát Nhân, Con Bạc, Ma Cà Rồng, chết trễ và chết dây chuyền.
- Bảo Vệ và Mục Sư chỉ chống đòn Sói.
- Khủng Bố và Thám Tử tính người ngồi gần nhất theo thứ tự ghế ở mục 12.
- Kẻ Bị Nguyền chỉ thành Sói khi đòn Sói đáng lẽ giết được. Chết vì bất kỳ nguyên nhân nào khác thì chết luôn, không có tùy chọn đổi luật này. Được bảo vệ hoặc được cứu thì vẫn là Kẻ Bị Nguyền. Mục tiêu của Sói Đầu Đàn cũng theo quy tắc này, riêng Thanh Niên Cứng theo mục 16.
- Thám Tử hỏi chung cho 3 người: người được chọn và 2 hàng xóm.
- Kiểm tra thắng sau khi xử lý hết chuỗi chết. Người chết theo vào ban ngày được công bố sáng hôm sau, trừ khi ván kết thúc ngay (mục 5).
- Sói Đầu Đàn dùng kỹ năng lên người được bảo vệ hoặc được cứu thì vẫn mất lượt kỹ năng.
- Thợ Săn chỉ được gọi ở đêm 1 và bắt buộc đánh dấu.
- Người chờ công bố được coi như còn sống cho đến khi công bố (mục 5).
- Nhân Bản và người bị Kẻ Phá Rối đổi role nhận kỹ năng như mới.
- Kẻ Phá Rối tự chọn 2 người, không chọn được mình. Đổi role là đổi cả phe và điều kiện thắng. Một trong hai người chết trước khi đổi thì vẫn đổi (mục 4 bước 6).
- Nhận role Thợ Săn hoặc Cupid sau đêm 1 vẫn được dùng kỹ năng một lần (mục 13).
- Sát Nhân Đơn Độc giết được mọi người, kể cả Sói.
- Sói bỏ qua thì không có đòn cắn mới, nhưng Thanh Niên Cứng bị cắn từ đêm trước vẫn chết khi đến hạn. Các đòn khác vẫn có tác dụng. Đây là luật cố định.
- Vết cắn theo người, không theo role. Đàn Sói vẫn chọn được người đang có vết cắn, trừ đồng đội Sói (mục 16).
- Đầu đêm đổi role của Kẻ Phá Rối trước, rồi mới biến thành Sói, kế thừa và xét Bợm Nhậu (mục 15).
- Kẻ Phá Rối còn sống khi ván kết thúc thì thắng cùng phe thắng (mục 6).
- Bà Ngoại và Khăn Đỏ mở mắt nhận ra nhau ở đêm 1 (mục 2).

Còn chờ:
- Điều kiện thắng của Ma Cà Rồng (mục 11).

## 11. Role tạm ẩn
- Ma Cà Rồng dành cho một kịch bản khác. Vẫn thiết kế và viết code đầy đủ, nhưng chưa đưa vào chơi.
- Metadata của role có cờ `hidden`. Role ẩn không hiện khi tạo ván, không vào trang "Các role trong ván", không được gọi đêm và không thể nhận ngẫu nhiên.
- Điều kiện thắng của Ma Cà Rồng được chốt cùng kịch bản đó.

## 12. Thứ tự ghế
- Người chơi ngồi thành vòng khép kín: người ở ghế cuối ngồi cạnh người ở ghế đầu.
- Hàng xóm là người **còn sống** gần nhất ở mỗi bên. Gặp người đã chết thì đi tiếp cùng chiều. Người chờ công bố từ trước (mục 5) vẫn tính là còn sống. Hai bên gặp cùng một người thì chỉ tính một lần.
- Khủng Bố nổ: hàng xóm đã chết vì đòn khác trong cùng đêm thì bỏ qua, tính người còn sống kế tiếp. Hàng xóm được bình cứu thì sống và không tính sang người kế.
- Cấu trúc dữ liệu: mảng id theo thứ tự ghế, hàng xóm tính bằng chỉ số vòng `(i ± 1 + n) % n`. Mảng cho đúng tính chất của danh sách liên kết vòng, dễ lưu, dễ kéo thả và dễ hoàn tác hơn.
- Đổi chỗ giữa ván là một event `reorder_seats` chứa thứ tự mới, chỉ có tác dụng từ lúc đổi và hoàn tác được.

## 13. Nhận role chỉ gọi ở đêm 1
Áp dụng khi nhận role sau lượt gọi đêm 1, dù qua Nhân Bản, Kẻ Phá Rối hay Bợm Nhậu tỉnh rượu.
- Thợ Săn, Cupid, Nhân Bản: được dùng kỹ năng một lần ngay sau khi xem role mới, trước khi ván đi tiếp.
- Thợ Săn: dấu của người giữ role trước không còn hiệu lực, chỉ tính dấu mới.
- Cupid: cặp cũ giữ nguyên. Chỉ ghép được 2 người còn sống và đang không thuộc cặp nào. Không đủ 2 người như vậy thì bỏ qua lượt.

## 14. Ràng buộc chọn mục tiêu

- Tiên Tri, Tiên Tri Bí Ẩn và Sói Tiên Tri không thể soi chính mình. Luật áp dụng cả khi người chơi nhận vai đó giữa ván.
- Phù Thủy không thể tự ném bình độc. Bình cứu vẫn chọn được chính Phù Thủy theo điều kiện hiện có. Bảo Vệ dùng tùy chọn tự bảo vệ của ván.
- Kiểm tra ở màn chọn và khi ghi hành động mới. Phát lại ván vẫn dùng hành động đã lưu.

## 15. Đổi vai ở đầu đêm kế tiếp

Áp dụng từ các ván tạo theo luật mới. Mục này cập nhật thời điểm áp dụng trong mục 4, 7, 8 và cách kiểm tra thắng ở mục 6.

- Khi chốt đêm, xác định ai đủ điều kiện hóa Sói, ai sẽ kế thừa vai và cặp nào được Kẻ Phá Rối chọn. Xử lý bảo vệ, bình cứu, cái chết và tiêu hao kỹ năng theo luật hiện hành. Trong ngày, người đang chờ đổi vẫn có vai và phe cũ.
- Đầu đêm kế tiếp, trước khi gọi lượt đầu tiên, áp dụng lần lượt: nạn nhân của Ma Cà Rồng chết cuối ngày, tráo vai, biến thành Sói, kế thừa, xét Bợm Nhậu, rồi kiểm tra thắng. Người chờ hóa Sói mà đã chết thì không hóa. Người kế thừa phải còn sống. Với Kẻ Phá Rối vẫn đổi khi một trong hai người chết, bỏ qua khi cả hai chết. Người chờ công bố được coi như còn sống khi xét điều kiện này.
- Bợm Nhậu tỉnh rượu ngay ở đầu đêm mà kết quả xảy ra, sớm nhất đêm 2. Người nhận kỹ năng chỉ gọi ở đêm đầu vẫn có lượt bổ sung như mục 13.
- Kế thừa đọc vai sau khi tráo. Người chết đã bị tráo vai thì người kế thừa nhận vai mới của người đó. Tiên Tri chết và bị tráo sang vai khác thì Tiên Tri Tập Sự và Bà Đồng giữ vai cũ.
- Đến hạn hóa Sói mà đã mang một vai phe Sói do tráo vai thì giữ vai đó. Nhiều người có thể cùng hóa Sói ở một đầu đêm.
- Con Bạc vẫn tính mục tiêu đủ điều kiện bị biến thành Sói khi xét cược trong đêm bị cắn, trừ Thanh Niên Cứng (mục 16). Kỹ năng này không làm vai mới có hiệu lực sớm.
- Ban ngày kiểm tra thắng theo các vai đang có hiệu lực. Đầu đêm kiểm tra lại sau khi áp dụng đổi vai, giữ ngoại lệ ghép đôi của Cupid. Ván kết thúc trước đêm kế tiếp thì không áp dụng thay đổi đang chờ.
- Bỏ tùy chọn thông báo công khai Kẻ Phá Rối. Các thông báo đổi vai được thực hiện riêng trong đêm.
- Ván tạo trước khi có thứ tự này giữ thứ tự cũ: biến thành Sói, kế thừa, tráo vai, Bợm Nhậu.

## 16. Vết cắn của Thanh Niên Cứng

Áp dụng cho ván tạo theo luật mới. Ván cũ giữ luật lúc tạo ván. Gọi đêm bị cắn là đêm N.

- Đòn cắn chỉ để lại vết cắn khi không bị Bảo Vệ hoặc Mục Sư chặn và không được bình cứu trong đêm N. Bị chặn hoặc được cứu thì coi như chưa bị cắn, lần bị cắn sau tính lại từ đầu.
- Bị cắn thường: chết vào cuối đêm N+1, kể cả khi Sói bỏ qua hoặc mất lượt cắn đêm đó.
- Bị cắn bằng kỹ năng Sói Đầu Đàn: chưa hóa Sói cho đến hết đêm N+1, hóa Sói ở đầu đêm N+2 nếu còn sống. Trong thời gian đó vẫn giữ vai cũ, trừ khi bị Kẻ Phá Rối tráo vai. Chết vì nguyên nhân khác trước lúc đó thì không hóa.
- Trong đêm N+1, Bảo Vệ và Mục Sư không gỡ được vết cắn. Bình cứu gỡ được cả hai loại. Bình tính là đã dùng, kể cả khi tắt "Cứu nhầm vẫn mất bình".
- Đàn Sói vẫn chọn được người đang có vết cắn, trừ khi người đó đang mang vai phe Sói do tráo vai, vì Sói không cắn đồng đội. Vết cắn đầu quyết định kết quả, đòn sau không thêm tác dụng.
- Sói Đầu Đàn bật kỹ năng thì luôn mất lượt, dù đòn cắn có tác dụng hay không.
- Vết cắn theo người, không theo vai. Bị tráo vai thì người bị cắn vẫn chết hoặc hóa Sói đúng hạn. Người kia không có vết cắn.
- Người có vết cắn thường bị tráo thành Người Bị Bệnh rồi chết khi đến hạn thì Sói không mất lượt cắn. Sói chỉ mất lượt khi đòn cắn trong đêm giết Người Bị Bệnh.
- Con Bạc trúng người này ngay đêm N bị cắn bằng kỹ năng thì tính là trượt. Sang đêm N+1, người đó sẽ hóa Sói ở đầu đêm kế tiếp nên tính là trúng, trừ khi được bình cứu.
- Trong bảng người chơi, mặt thẻ đã lật ghi "Chờ chết vì vết cắn" hoặc "Chờ hóa Sói". "Chờ hóa Sói" hiện với mọi người sắp hóa Sói, trừ người đã mang vai phe Sói. Chỉ quản trò thấy ghi chú này.

## 17. Sói Con chết

Áp dụng cho ván tạo theo luật mới. Ván cũ giữ luật cũ: ngày hôm sau làng được treo 2 người.

- Sói Con chết trong đêm N, bị treo ở ngày N hoặc chết theo người khác trong ngày N thì đêm N+1 đàn Sói được cắn 2 người khác nhau. Đàn Sói có thể chỉ cắn 1 người hoặc bỏ qua. Chỉ có tác dụng trong đêm N+1, không cộng dồn hay để dành.
- Biến thể: khi bật "Lộ role khi chết", quản trò có thể bật thêm "Sói Con chết: làng treo 2 người". Khi đó ngày hôm sau làng được treo 2 người, đàn Sói vẫn cắn 1 người như thường. Tắt "Lộ role khi chết" thì luôn áp dụng luật cắn 2 người.
- Mỗi đòn cắn được xét riêng theo luật bảo vệ, bình cứu, Kẻ Bị Nguyền, Thanh Niên Cứng và Người Bị Bệnh. Bình cứu chỉ cứu 1 người.
- Kỹ năng Sói Đầu Đàn chỉ áp dụng cho người được chọn đầu tiên. Người thứ hai bị cắn thường.
- Đêm đó đàn Sói đang mất lượt vì Người Bị Bệnh thì không cắn được ai, lượt cắn thêm cũng mất.
- Bật "Phù Thủy được báo người bị cắn" thì Phù Thủy được báo cả hai người.
- App chỉ nhắc quản trò, không đưa Sói Con vào phần đọc cho cả làng. Quản trò báo cho đàn Sói bằng ký hiệu tay.
- Sói Con chết theo người khác vào ban ngày và còn chờ công bố: đêm đó vẫn thức cùng đàn (mục 5), và đàn Sói vẫn được cắn 2 người. Không cần chờ công bố.
- Chỉ công bố tác dụng của Sói Con cho cả làng khi ván dùng biến thể làng treo 2 người. Luật cắn 2 người thì không công bố.

## 18. Bảy vai bổ sung

### Sói Cuồng Săn

- Đề xuất dùng một lần mỗi ván trong lượt Đàn Sói để chọn thêm một người còn sống khác phe Sói. Chốt lượt với đòn cắn thêm thì mất kỹ năng, kể cả khi mục tiêu được bảo vệ hoặc cứu.
- Đề xuất cộng với đêm được cắn thêm do Sói Con chết, tối đa ba mục tiêu khác nhau. Đòn thêm là đòn cắn thường. Khi đàn Sói mất lượt do nhiễm bệnh thì không thể kích hoạt kỹ năng.

### Xạ Thủ Lĩnh Thưởng

- Khi còn sống và còn đạn, có thể ra hiệu cho quản trò ở bất kỳ bước ban ngày nào trước khi ván kết thúc. Công khai vai Xạ Thủ khi dùng lần đầu. Quản trò xác nhận người được chỉ định. Xét phe thật tại thời điểm bắn, nên Con Lai được tính là Dân làng.
- Bắn Sói thì giữ đạn. Bắn người ngoài phe Sói thì hết đạn và chuyển thành Dân thường. Cả hai trường hợp đều xử lý đòn bắn và chuỗi chết liên quan trước khi xét thắng.
- Tối đa một phát mỗi ngày. Bắn trúng Sói thì giữ đạn và sớm nhất được bắn lại vào ngày hôm sau.

### Người Thế Thân

- Đề xuất mỗi đêm chọn một người còn sống khác mình. Lựa chọn có hiệu lực trong đêm đó và ngày kế tiếp. Khi vào đêm mới thì hết hiệu lực.
- Đề xuất mỗi lần chọn chịu thay đòn có tác dụng đầu tiên. Xét bảo vệ và bình cứu trước khi thế thân. Người được chọn thoát đòn đó, Người Thế Thân chết thay. Đòn sau vẫn có thể trúng mục tiêu ban đầu.
- Đề xuất tính các đòn tấn công trực tiếp bất kể người ra đòn, gồm cắn, độc, đòn giết ban đêm và phát bắn của Xạ Thủ. Bỏ phiếu treo, chết theo người yêu, tự chết và vết thương có từ đêm trước nằm ngoài kỹ năng này.

### Vệ Binh Gươm Mẻ

- Kích hoạt nếu đàn Sói cắn chết Vệ Binh trong đêm N. Sói mang vết thương tiếp tục hành động trong ngày N và đêm N+1. Nếu vẫn còn sống, chết cuối đêm N+1 và được công bố sáng N+1.
- Đề xuất vết thương theo người, kể cả khi người đó đổi vai. Bình cứu có thể cứu trong đêm vết thương đến hạn, theo luật bình cứu hiện có.
- Từ ghế Vệ Binh, đi theo hướng số ghế giảm và vòng từ ghế đầu về ghế cuối. Bỏ qua người không phải Sói và người đã chết. Dừng ở con Sói còn sống đầu tiên. Nếu đi hết vòng mà không gặp con Sói nào còn sống, không ai mang vết thương.

### Người Nhặt Di Vật

- Sau khi có người thực sự chết do treo, Người Nhặt Di Vật còn sống và không thuộc cặp do Cupid ghép có thể công khai thẻ cũ để nhận vai của đúng người bị treo. Người chết theo và Hoàng Tử được tha không tạo lượt nhận vai.
- Đề xuất nhận đúng vai tại thời điểm người bị treo chết. Thẻ mới được xem riêng. Người nhận có kỹ năng như mới, theo quy ước kế thừa hiện tại.
- Đề xuất quản trò cho dùng hoặc bỏ qua trước khi chốt thắng của lượt treo, vì vai nhận được có thể làm đổi phe.

### Người Đọc Dấu

- Mỗi đêm có thể soi một nhóm gồm đúng ba người còn sống khác nhau. Quản trò chỉ báo có ít nhất một Sói hay không, tính theo phe thật như Thám Tử. Có Sói thì đêm sau vẫn được dùng. Không có Sói thì mất kỹ năng tới hết ván. Bỏ qua không làm mất kỹ năng.
- Chọn một người còn sống làm vị trí giữa. Hai người còn lại là hàng xóm còn sống gần nhất ở mỗi phía theo vòng ghế hiện tại. Nếu không đủ ba người khác nhau thì không soi được.

### Sói Bạc

- Đi săn cùng đàn mỗi đêm. Đề xuất gọi săn riêng vào các đêm chẵn, bắt đầu từ đêm 2. Chọn một người còn sống khác mình và có thể chọn cả Sói. Đòn săn riêng vẫn có thể dùng khi đàn bỏ qua lượt săn.
- Chỉ thắng riêng khi còn sống một mình. Đề xuất khi Sói Bạc còn sống cùng người khác, điều kiện ngang quân số của đàn chưa kết thúc ván. Sói Bạc vẫn tính là Sói khi bị soi và khi xét mục tiêu của lượt săn chung.

## 19. Bảy vai bổ sung: luật đã chốt

Áp dụng cho phiên bản 0.1.2. Mục này thay các dòng trái ngược ở mục 18. Các dòng còn lại của mục 18, kể cả dòng ghi "Đề xuất", vẫn áp dụng.

### Người Nhặt Di Vật

- Không công khai thẻ và không công khai vai.
- Đầu đêm sau khi có người bị treo chết, quản trò gọi riêng Người Nhặt Di Vật để nhận hoặc bỏ qua. Nhận thì dùng vai mới ngay đêm đó.
- Lượt treo vẫn xét thắng theo vai cũ. Ván kết thúc ngay sau lượt treo thì không có lượt nhận vai.
- Gọi giả mỗi đêm từ đêm 2, kể cả khi không có gì để nhận hoặc Người Nhặt Di Vật đã chết.
- Bỏ qua chỉ mất lượt đó, lần treo sau vẫn được chọn nhận.
- Ngày treo 2 người thì được chọn một.
- Nhận vai của người bị treo tại thời điểm bị treo, kỹ năng như mới.

### Người Thế Thân

- Mỗi đêm chọn lại một người còn sống khác mình. Được bỏ qua lượt. Không được chọn người đã chọn ở đêm ngay trước đó.
- Những gì xảy ra với người được chọn trong đêm thì xảy ra với Người Thế Thân: bị cắn, bị độc, bị giết, hóa Sói, chết chậm, cấm nói, chiêu mộ, tráo vai, dấu Thợ Săn, Khủng Bố nổ. Người được chọn không chịu những tác dụng đó.
- Nhận hết mọi đòn trong đêm, không giới hạn ở đòn đầu tiên.
- Kết quả đến muộn của một đòn trong đêm, như hóa Sói hoặc chết chậm, vẫn thuộc về Người Thế Thân.
- Ngoại lệ: chết theo người yêu không chuyển sang Người Thế Thân, người được chọn vẫn chết bình thường.
- Người được chọn bị treo ban ngày thì Người Thế Thân không chết thay.
- Phát bắn ban ngày của Xạ Thủ Lĩnh Thưởng không chuyển sang Người Thế Thân.
- Người được chọn được bảo vệ hoặc được cứu thì đòn không có tác dụng, không ai chết. Che hoặc cứu Người Thế Thân thì không chặn được đòn chuyển sang.
- Đòn nhắm vào chính Người Thế Thân (Sói, Sát Nhân, độc...) không giết được Người Thế Thân khi đang thay cho người khác. Đêm bỏ qua thì bị nhắm như người thường.
- Dấu Thợ Săn hoặc Khủng Bố nổ trúng chính Người Thế Thân vẫn có tác dụng, vì không phải đòn nhắm vào.
- Kỹ năng kích hoạt khi chết (Thợ Săn, Khủng Bố, Sói Con...) chỉ tính theo người thực sự chết.
- Người được chọn là Kẻ Bị Nguyền hoặc Thanh Niên Cứng thì tính kết quả theo vai đó rồi áp dụng lên Người Thế Thân.
- Con Bạc trúng người được chọn thì xét Sói theo người được chọn, cái chết chuyển sang Người Thế Thân.
- Đang thay cho người khác thì đòn không gây chết nhắm vào chính Người Thế Thân (Sói Đầu Đàn hóa Sói, cấm nói, cấm vote, chiêu mộ, tráo vai) cũng không có tác dụng.
- Dấu Thợ Săn đã chuyển sang Người Thế Thân thì giữ ở đó các đêm sau.
- Vết thương chờ chết từ đêm trước của người được chọn không chuyển.
- Tiên Tri soi vẫn ra người được chọn.

### Sói Bạc

- Thức và chọn riêng vào các đêm chẵn, bắt đầu từ đêm 2.
- Bảo Vệ và bình cứu chặn được đòn săn riêng.
- Đòn săn riêng tính như đòn cắn của Sói: Kẻ Bị Nguyền hóa Sói, Thanh Niên Cứng chết trễ, cắn chết Người Bị Bệnh thì đàn Sói nhiễm bệnh.
- Đàn Sói đang mất lượt vì nhiễm bệnh thì không có lượt săn riêng.
- Phe Sói đạt điều kiện thắng thì ván kết thúc như thường, Sói Bạc thua. Sói Bạc chỉ thắng khi là người sống duy nhất.
- Sói Bạc là Sói duy nhất còn sống thì chưa tính phe Sói thắng, ván tiếp tục đến khi Sói Bạc chết hoặc còn một mình.
- Cặp đôi, Sát Nhân và Chủ Giáo Phái được xét thắng trước Sói Bạc.
- Vẫn săn được khi đàn bỏ qua lượt cắn.
- Phù Thủy được báo cả người Sói Bạc cắn.
- Sói Đầu Đàn hóa Sói đúng người Sói Bạc cũng cắn thì người đó chết, kỹ năng vẫn mất.
- Sói Con chết vì Sói Bạc vẫn cho đàn cắn 2 người đêm sau.

### Sói Cuồng Săn

- Dùng một lần mỗi ván. Chỉ chọn số người thường thì chưa mất kỹ năng.

### Vệ Binh Gươm Mẻ

- Vết thương đi theo người.
- Chỉ để lại vết thương khi Vệ Binh thực sự chết vì đòn cắn của Sói, kể cả đòn săn riêng của Sói Bạc.
- Sói đang có vết thương thì không bị tính lại.

### Xạ Thủ Lĩnh Thưởng

- Bị cấm nói hoặc cấm vote vẫn được bắn.
- Bắn chết Kẻ Chán Đời không làm vai đó thắng.
- Người chết theo phát bắn được công bố sáng hôm sau.

### Bợm Nhậu

- Tỉnh rượu không nhận bảy vai bổ sung.

## 20. Mười ba vai mới, Ngoại Cảm và luật kết thúc ván

Áp dụng cho ván tạo từ phiên bản 0.1.3. Mục này thay các dòng trái ngược ở mục 2–18. Ván đã lưu trước đó giữ luật lúc tạo ván, kể cả điều kiện thắng và cách so phe của Ngoại Cảm. Vai chưa code xong vẫn bị ẩn (mục 11). Chỗ ghi "(mặc định)" là chi tiết chưa được chốt riêng, sửa khi có yêu cầu.

### 20.1. Điều kiện thắng

Vai **phe thứ ba** là Sát Nhân Đơn Độc, Kẻ Phóng Hỏa, Chủ Giáo Phái và Du Côn. Còn một người trong số này sống thì phe Dân và phe Sói chưa thắng, kể cả khi số Sói đã bằng hoặc hơn số người còn lại. Kẻ Chán Đời và Kẻ Phá Rối không giữ ván.

Thắng cùng lúc thì ưu tiên từ trên xuống:

| Ai thắng | Điều kiện |
|---|---|
| Cặp đôi | Là 2 người sống cuối cùng |
| Song Sinh | Là 2 người sống cuối cùng |
| Kẻ Chán Đời | Bị treo |
| Du Côn | Du Côn còn sống và cả hai mục tiêu đã chết |
| Sát Nhân | Còn một mình, hoặc còn nó và 1 người khác không phải Kẻ Phóng Hỏa |
| Kẻ Phóng Hỏa | Còn một mình, hoặc còn nó và 1 người khác không phải Sát Nhân |
| Chủ Giáo Phái | Mọi người sống đều trong giáo phái |
| Sói Bạc | Là người sống duy nhất |
| Sói Cô Độc | Sói đạt điều kiện thắng và nó là Sói duy nhất |
| Sói | Số Sói ≥ số người không phải Sói, không còn vai phe thứ ba, và Sói duy nhất còn sống không phải Sói Bạc |
| Dân | Hết Sói, không còn vai phe thứ ba và Ma Cà Rồng |
| Không ai thắng | Không còn ai sống |

- Người chờ công bố tính là đã chết khi xét thắng, như mục 5.
- Sát Nhân và Kẻ Phóng Hỏa còn lại một mình với nhau thì ván tiếp tục đến khi còn một người.
- Du Côn đã đủ hai mục tiêu chết mà còn sống thì thắng trước Sát Nhân và Kẻ Phóng Hỏa, theo bảng ở trên. Chưa đủ mục tiêu mà chỉ còn Du Côn và người giết thì người giết thắng (mặc định).
- Du Côn chết cùng lúc hoặc trước mục tiêu cuối thì không thắng.
- "Không ai thắng" thì Kẻ Phá Rối cũng không thắng.

### 20.2. Chỉ còn Sói và Sát Nhân

- Còn từ 2 Sói thì đêm và ngày vẫn chạy tiếp. Còn 1 Sói và Sát Nhân thì Sát Nhân thắng. Sát Nhân chết trước thì Sói thắng.
- Tùy chọn **Sát Nhân không thể bị Sói cắn** nằm trong cài đặt của Sát Nhân Đơn Độc, mặc định tắt.
- Khi bật, Sói vẫn chỉ được Sát Nhân nhưng đòn không có tác dụng: đòn cắn, đòn cắn thêm của Sói Cuồng Săn, đòn săn riêng của Sói Bạc và kỹ năng Sói Đầu Đàn. Kỹ năng dùng một lần vẫn mất. Phù Thủy vẫn được báo như thường nếu bật tùy chọn đó.
- Người Thế Thân chọn Sát Nhân thì đòn cắn xét theo Sát Nhân: không có tác dụng và không chuyển sang Người Thế Thân (mặc định).
- Tùy chọn không áp dụng cho Kẻ Phóng Hỏa.

### 20.3. Ngoại Cảm

Cài đặt riêng của Ngoại Cảm, ba lựa chọn. "Tiên Tri thấy phe Trung lập" không còn tác động đến Ngoại Cảm, Tiên Tri giữ nguyên.

| Lựa chọn | Cách so hai người |
|---|---|
| Tính mọi phe (mặc định) | Cùng phe nếu chung phe theo vai, hoặc cả hai thuộc giáo phái |
| Phe hiện tại | Người đã bị chiêu mộ chỉ còn là người của giáo phái |
| Phe ban đầu | Chỉ xét phe theo vai, bỏ qua việc bị chiêu mộ |

- Tính theo phe thật: Con Lai là Dân, Kẻ Phản Bội cùng phe với Sói.
- Mỗi vai Trung lập là một phe riêng. Chủ Giáo Phái và người đã được chiêu mộ là một phe (trừ "Phe ban đầu").
- "Theo vai" là vai đang giữ, nên đổi vai, Kẻ Bị Nguyền hóa Sói và lựa chọn của Sói Huấn Luyện đều được tính (mặc định).
- Cặp đôi không được tính là một phe (mặc định).

### 20.4. Vị trí gọi trong đêm

Đầu đêm, theo thứ tự: nạn nhân Ma Cà Rồng chết, tráo vai, **Người Thuần Hóa đổi vai Sói** (mặc định), hóa Sói, kế thừa, Bợm Nhậu, kiểm tra thắng, xét Nanh Sói thức lại, rồi lượt Người Nhặt Di Vật.

Đêm 1: **Hồn Ma**, các lượt chỉ gán tên (thêm **Thị Trưởng, Ông Già, Gọi Hồn, Kẻ Thế Tội, Kẻ Phản Bội**), Nhân Bản, Cupid, Song Sinh, Bà Ngoại, Khăn Đỏ, Thợ Săn, **Du Côn**, rồi các lượt hằng đêm.

Lượt hằng đêm: Người Thế Thân, **Sói Huấn Luyện (chỉ đêm 1)**, Đàn Sói (gồm Nanh Sói), Sói Bạc, Bảo Vệ, Mục Sư, **Thầy Tu**, Tiên Tri, Tiên Tri Bí Ẩn, Sói Tiên Tri, Ngoại Cảm, **Tiên Tri Hào Quang**, Thám Tử, Người Đọc Dấu, **Người Thuần Hóa**, Phù Thủy, Nữ Thợ Săn, Sát Nhân, **Kẻ Phóng Hỏa**, Ma Cà Rồng, Chủ Giáo Phái, Con Bạc, Pháp Sư, Mụ Già, Kẻ Phá Rối, Khăn Đỏ.

- Chế độ có bài, đêm 1: Tiên Tri Hào Quang được gọi sau cùng như Tiên Tri Bí Ẩn và Ngoại Cảm.
- Vai chết hoặc hết kỹ năng vẫn gọi giả. Hồn Ma, Sói Huấn Luyện và Du Côn chỉ gọi đêm 1. Ông Già, Thị Trưởng, Gọi Hồn, Kẻ Thế Tội, Kẻ Phản Bội không có lượt đêm.
- Người nhận vai chỉ gọi ở đêm 1 sau lượt đó: Du Côn được dùng một lần như mục 13. Sói Huấn Luyện và Hồn Ma không thể được nhận sau đêm 1.
- Bợm Nhậu tỉnh rượu không nhận vai nào trong 13 vai này.

### 20.5. Thị Trưởng (`mayor`, phe Dân)

- Sau khi quản trò chọn người bị treo và trước khi người đó chết, Thị Trưởng được lộ vai để cứu, kể cả cứu chính mình. Dùng một lần mỗi ván.
- Người được cứu không chết, không kéo ai chết theo. Kẻ Chán Đời được cứu thì không thắng. Lượt treo coi như đã dùng, không bỏ phiếu lại.
- Hoàng Tử tự thoát lần đầu nên không cần cứu. Cứu được Kẻ Thế Tội.
- Người được cứu không tạo lượt cho Người Nhặt Di Vật và không kích hoạt Sói Con.
- Bị cấm nói hoặc cấm vote vẫn cứu được. Đã chết nhưng chưa công bố thì không cứu được (mặc định, giống Xạ Thủ).
- Thẻ đã lộ thì ghi là đã công khai. Nhận vai này qua đổi vai hoặc kế thừa thì có lại một lần (mặc định).

### 20.6. Tiên Tri Hào Quang (`aura_seer`, phe Dân)

- Mỗi đêm app chọn ngẫu nhiên theo `seed` một người còn sống không phải Dân thường, trừ chính mình. Quản trò chỉ cho biết đó là ai, không nói phe hay vai. Có thể ra Sói.
- Không chỉ lại người cũ khi còn người chưa được chỉ. Đã chỉ hết thì bắt đầu vòng mới. Không còn ai hợp lệ thì quản trò lắc đầu (mặc định).
- "Dân thường" xét theo vai đang giữ: người đã thành Dân thường không được chỉ (mặc định).
- Tạo ván phải có từ 2 Dân thường trở lên, tính cả Dân thường app tự thêm.
- Hoàn tác rồi làm lại vẫn ra đúng người đó.

### 20.7. Thầy Tu (`monk`, phe Dân)

- Vào một đêm bất kỳ, chọn một người, được chọn mình. Chọn rồi không đổi được. Được bỏ qua để dùng đêm khác.
- Có hiệu lực ngay đêm đó đến hết ván, theo người chứ không theo vai, vẫn giữ khi Thầy Tu chết.
- Người được ban phép không chết ban đêm vì bất kỳ nguyên nhân nào: cắn, săn riêng, độc, Nữ Thợ Săn, Sát Nhân, Con Bạc, Ông Già, vết thương, vết cắn chờ chết, chết theo người yêu, Thợ Săn, Khủng Bố.
- Vẫn chết vì lửa, bị treo, phát bắn của Xạ Thủ và các cái chết ban ngày. Người chết theo trong đêm vì một người bị đốt vẫn được Thầy Tu giữ (mặc định).
- Đòn cắn không có tác dụng: Kẻ Bị Nguyền không hóa Sói, Sói Đầu Đàn không biến được và vẫn mất kỹ năng, Người Bị Bệnh không lây, Vệ Binh không để lại vết thương.
- Vết cắn hoặc vết thương chờ từ đêm trước được gỡ khi được ban phép, gồm cả chờ hóa Sói (mặc định).
- Không chặn chiêu mộ, cấm nói, cấm vote, tráo vai, Người Thuần Hóa (mặc định).
- **Người Thế Thân:** Người Thế Thân đã được ban phép thì không chết khi chịu đòn thay. Đây là ngoại lệ của luật "che Người Thế Thân không chặn đòn chuyển sang". Lượt chọn của Thầy Tu không chuyển sang Người Thế Thân (mặc định).
- Thầy Tu khác Mục Sư: Mục Sư chỉ chống đòn Sói.

### 20.8. Ông Già (`old_man`, phe Dân)

| Đêm | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|
| Khả năng chết trong đêm, nếu còn sống | 10% | 20% | 35% | 55% | 75% | 100% |

- Không có lượt gọi. App quyết theo `seed` khi chốt đêm. Từ đêm 8 luôn 100%.
- Bình cứu chỉ giữ được đêm đó, đêm sau xét tiếp. Thầy Tu giữ được đến hết ván. Bảo Vệ và Mục Sư không cứu được.
- Sáng công bố như người chết bình thường, chỉ quản trò thấy nguyên nhân.
- Số đêm tính theo ván, người nhận vai giữa ván dùng tỉ lệ của đêm hiện tại (mặc định).
- Người Thế Thân đang thay cho Ông Già không nhận cái chết này (mặc định, giống vết thương từ đêm trước).

### 20.9. Hồn Ma (`ghost`, phe Dân)

- Được gọi đầu tiên trong đêm 1, chết ngay và quản trò báo cho cả làng. Không bị ghép đôi hay bị chọn làm mục tiêu.
- Mở mắt suốt ván, không bỏ phiếu, không ra dấu. Mỗi ngày đưa ra đúng 1 chữ cái, 1 chữ số hoặc 1 icon, không nói thẳng tên người hoặc số ghế. App nhắc quản trò và có ô ghi lại, được bỏ trống. Ô ghi chấp nhận một ký tự, quản trò tự giữ luật cấm (mặc định).
- Thắng cùng phe Dân. Không tính là người sống, nên ván có Hồn Ma bắt đầu với ít hơn một người.
- Cái chết này không kích hoạt gì, không tạo lượt cho Người Nhặt Di Vật.

### 20.10. Gọi Hồn (`spirit_caller`, phe Dân)

- Lộ vai ở bất kỳ bước ban ngày nào. Từ đó mỗi ngày hỏi tối đa một câu có/không, trước khi chốt người bị treo, kể cả ngày vừa lộ (mặc định: còn hỏi được khi đang ở màn bỏ phiếu).
- Chỉ hỏi người cả làng đã biết là chết. Người chết phải nói thật, cả làng nghe. Hỏi được cả Hồn Ma, kể cả về những gì Hồn Ma thấy ban đêm.
- Bị cấm nói vẫn được hỏi. Đã chết, kể cả chưa công bố, thì không hỏi được.
- App ghi ai được hỏi và trả lời có hay không, không ghi nội dung câu hỏi.

### 20.11. Kẻ Thế Tội (`scapegoat`, phe Dân)

- Ván có Kẻ Thế Tội thì màn bỏ phiếu thêm **Hòa phiếu** bên cạnh **Không ai**, kể cả khi vai này đã chết, để không lộ vai (mặc định).
- Cài đặt của vai: **số người bỏ phiếu tối thiểu**, là tổng số người đã bỏ phiếu. Chọn từ 2 đến số người chơi, mặc định 4 (mặc định).
- App không đếm phiếu. Quản trò tự đếm, app nhắc mức đã cài. Chưa đủ mức thì bấm **Không ai**.
- Hòa đủ mức thì Kẻ Thế Tội chết như bị treo: chết dây chuyền, Người Nhặt Di Vật và Thị Trưởng áp dụng như người bị treo.
- Kẻ Thế Tội đã chết thì hòa phiếu không giết ai. Ngày treo 2 người, mỗi lượt đều chọn được **Hòa phiếu**.

### 20.12. Người Thuần Hóa (`tamer`, phe Dân)

- Một đêm bất kỳ, một lần mỗi ván, chọn **trái** hoặc **phải**. Trái là chiều số ghế giảm, như Vệ Binh Gươm Mẻ (mặc định).
- App tìm con Sói còn sống gần nhất theo hướng đó, bỏ qua Bà Đồng. Người Thuần Hóa không được biết đó là ai.
- Người bị tìm thấy được xác định lúc xác nhận lượt (mặc định). Sói thường thành Dân thường. Sói có kỹ năng, gồm cả Sói Bạc, Sói Cô Độc và Nanh Sói, thành Sói thường.
- Đổi vai ở đầu đêm kế tiếp và báo riêng, nên đòn cắn đêm đó vẫn có tác dụng. Người đó chết trước lúc đổi, hoặc đã bị tráo sang vai không phải Sói, thì không có gì xảy ra. Kỹ năng vẫn mất.
- Con Sói cuối cùng bị thuần hóa thì Dân thắng ở đầu đêm kế tiếp, nếu không còn phe thứ ba.
- Sói Con bị thuần hóa không tạo đêm cắn 2 người. Người bị Người Thế Thân thay không ảnh hưởng tới lượt này (mặc định).

### 20.13. Sói Huấn Luyện (`trained_wolf`, tự chọn phe)

- Đêm 1, được gọi trước đàn Sói và bắt buộc chọn. Theo Sói thì thành Sói thường, dậy cùng đàn ngay đêm đó. Theo Dân thì thành Dân thường.
- Từ đó mọi vai soi và mọi điều kiện thắng thấy theo vai mới. Không gửi thêm thông báo đổi vai vì người chơi tự chọn.
- Không được tính là con Sói bắt buộc khi tạo ván. Ván cần ít nhất một Sói khác.
- Trước khi chọn thì không phải Sói (mặc định).

### 20.14. Nanh Sói (`fang_wolf`, phe Sói)

- Đêm 1 thức và cắn cùng đàn, sau đó ngủ cho đến khi không còn con Sói nào khác biết cắn. Sói Ăn Chay và Bà Đồng không tính là biết cắn.
- Xét ở đầu mỗi đêm. Đã thức lại thì thức đến hết ván.
- Luôn tính là Sói khi bị soi, khi xét quân số, khi Người Thuần Hóa tìm Sói và khi đàn chọn mục tiêu.
- Người nhận vai này sau đêm 1 cũng ngủ cho đến khi đủ điều kiện (mặc định).
- Quản trò gọi đàn như thường, không báo cho cả làng là Nanh Sói đang ngủ hay đã thức.

### 20.15. Kẻ Phản Bội (`traitor`, phe Dân)

- Không biết ai là Sói, Sói cũng không biết vai này. Không có lượt đêm.
- Không phải Sói: tính vào số người không phải Sói, Sói cắn được, Tiên Tri thấy Dân làng, Thám Tử, Người Đọc Dấu, Con Bạc và Xạ Thủ không tính là Sói. Ngoại Cảm thấy cùng phe với Sói.
- Thắng khi phe Sói thắng, dù còn sống hay đã chết. Không thắng cùng phe Dân.
- Phe Sói đạt điều kiện với Sói Cô Độc là Sói duy nhất thì Kẻ Phản Bội vẫn thắng. Sói Bạc thắng một mình thì không (mặc định).

### 20.16. Du Côn (`hoodlum`, Trung lập)

- Đêm 1 bắt buộc chọn 2 người khác mình. Chết vì lý do nào cũng tính.
- Cả hai đã chết mà Du Côn còn sống thì Du Côn thắng một mình và ván kết thúc ngay, ban ngày hay ban đêm.
- Nhận vai giữa ván thì được chọn 2 người còn sống một lần, giống Thợ Săn. Không đủ 2 người thì bỏ qua (mặc định).
- Mục tiêu gắn với người được chọn, không chuyển sang Người Thế Thân và không đổi theo tráo vai (mặc định).

### 20.17. Kẻ Phóng Hỏa (`arsonist`, Trung lập)

- Mỗi đêm chọn một: tẩm xăng 1 người, đốt tất cả người đã tẩm, hoặc bỏ qua. Không tự tẩm mình, không tẩm lại người đang có xăng (mặc định).
- Đốt xong thì hết xăng, phải tẩm lại. Xăng theo người, không theo vai. Người nhận vai Kẻ Phóng Hỏa sau này đốt được những người đã tẩm (mặc định).
- Bảo Vệ, Mục Sư và Thầy Tu không chặn được lửa. Bình cứu của Phù Thủy cứu được 1 người.
- Chết vì lửa vẫn kéo theo cặp đôi, Thợ Săn, Khủng Bố như các cái chết trong đêm. Kẻ Bị Nguyền chết luôn.
- Tẩm xăng hoặc đốt trúng người đang được Người Thế Thân thay thì chuyển sang Người Thế Thân. Người Thế Thân đã có xăng từ đêm trước vẫn cháy khi bị đốt (mặc định).
- Thắng theo mục 20.1.

### 20.18. Với các vai đã có

- **Người Nhặt Di Vật** nhận được các vai mới của người bị treo, kỹ năng như mới. Không thể có Hồn Ma hay Sói Huấn Luyện.
- **Kẻ Phá Rối** tráo được các vai mới. Dấu Thầy Tu, xăng và mục tiêu Du Côn đã ghi trên người thì ở lại với người đó.
- **Sói Bạc:** đòn săn riêng theo luật đòn cắn, nên Thầy Tu chặn được và tùy chọn của Sát Nhân áp dụng được.
- **Phù Thủy** chỉ được báo người bị Sói cắn, không được báo người bị tẩm xăng hay Ông Già.
- **Nhân Bản** kế thừa các vai mới như thường. Mục tiêu là Sói Huấn Luyện thì kế thừa vai người đó đã chọn (Sói hoặc Dân thường).
