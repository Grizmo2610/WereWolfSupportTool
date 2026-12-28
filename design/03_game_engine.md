# 03 - Luật & Engine

## 1. Vòng ván
Tạo ván → Phát/gán role → [Đêm → Sáng → Thảo luận → Treo] × N → Kết thúc.

## 2. Thứ tự gọi ban đêm
Role đã chết hoặc hết kỹ năng vẫn **gọi giả**. Role không có trong ván thì không gọi.

**Đầu đêm (từ đêm 2):** xét Bợm Nhậu tỉnh rượu.

**Chỉ đêm 1:** Nhân Bản, Cupid, Song Sinh, Bà Ngoại, Khăn Đỏ. Chế độ có bài gọi thêm mọi role không thức đêm (trừ Dân thường) để gán tên.

**Mỗi đêm:**

| # | Role | Mục tiêu / hành động | Giới hạn |
|---|---|---|---|
| 1 | Đàn Sói | 1 người không phải Sói (Sói Ăn Chay không chọn) | |
| 1a | Sói Đầu Đàn | Biến mục tiêu thành Sói thay vì giết | 1 lần |
| 2 | Bảo Vệ | 1 người, được tự bảo vệ | Không 2 đêm liền |
| 3 | Mục Sư | 1 người miễn đòn Sói đến hết ván | 1 lần |
| 4 | Tiên Tri, Tiên Tri Bí Ẩn, Sói Tiên Tri | Soi 1 người | |
| 5 | Ngoại Cảm | 2 người, cùng phe hay không | |
| 6 | Thám Tử | 1 người (hoặc hàng xóm sống gần nhất) có phải Sói | 1 lần |
| 7 | Phù Thủy | Cứu hoặc độc 1 người | 1 bình mỗi loại |
| 8 | Nữ Thợ Săn | Giết 1 người | 1 lần |
| 9 | Thợ Săn | Đánh dấu 1 người | |
| 10 | Sát Nhân Đơn Độc | Giết 1 người | |
| 11 | Ma Cà Rồng | Hút máu 1 người | |
| 12 | Chủ Giáo Phái | Chiêu mộ 1 người | |
| 13 | Con Bạc (từ đêm 2) | App chọn ngẫu nhiên: trúng Sói thì người đó chết, trượt thì Con Bạc chết | |
| 14 | Pháp Sư | 1 người bị cấm nói hôm sau | |
| 15 | Mụ Già | 1 người không nói, không vote hôm sau | |
| 16 | Kẻ Phá Rối | Kích hoạt đổi role 2 người ngẫu nhiên | 1 lần |
| 17 | Khăn Đỏ (khi Bà Ngoại đã chết) | App cho biết 1 Sói | |

Tiên Tri Tập Sự và Bà Đồng chỉ nhận kỹ năng soi khi Tiên Tri thật chết.

## 3. Kết quả soi
- Tiên Tri, Sói Tiên Tri: "Sói" hoặc "Không phải Sói". Trung lập là "Không phải Sói"; Con Lai là "Sói".
- Tiên Tri Bí Ẩn: đúng tên role.
- Ngoại Cảm: so sánh theo cách Tiên Tri nhìn thấy.

## 4. Chốt đêm (thứ tự xử lý)
1. Áp dụng bảo vệ (Bảo Vệ, Mục Sư).
2. Đòn Sói. Bỏ qua nếu Sói đang nhiễm bệnh hoặc mục tiêu được bảo vệ.
   - Kẻ Bị Nguyền: thành Sói.
   - Sói Đầu Đàn kích hoạt: mục tiêu thành Sói.
   - Thanh Niên Cứng: chết trễ 1 đêm.
   - Người Bị Bệnh chết: Sói mất lượt cắn đêm sau.
3. Bình cứu, rồi các đòn khác (độc, Nữ Thợ Săn, Sát Nhân, Con Bạc). Ma Cà Rồng ghi "chờ chết".
4. Chết dây chuyền, lặp đến khi không còn ai mới: cặp đôi, mục tiêu của Thợ Săn, 2 hàng xóm sống của Khủng Bố.
5. Kế thừa: Tiên Tri Tập Sự, Bà Đồng, Nhân Bản. Hồn Ma chết ở đêm 1.
6. Kẻ Phá Rối đổi role, quản trò lật thẻ mới cho từng người.
7. Kiểm tra thắng.

Nhiều nguyên nhân chết cùng lúc: ghi một nguyên nhân.

## 5. Ban ngày
- Vote ngoài đời; quản trò bấm người bị treo hoặc "Không ai".
- Hoàng Tử: lần đầu bị treo thì lộ bài, không chết.
- Kẻ Chán Đời bị treo: thắng, hết ván.
- Sói Con chết: hôm sau được treo 2 người.
- Ma Cà Rồng: nạn nhân chết sau buổi họp nếu Phù Thủy không cứu.

## 6. Điều kiện thắng
Kiểm tra sau mỗi lần chết. Thắng cùng lúc thì ưu tiên từ trên xuống.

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
| Tiên Tri thấy trung lập là "Không phải Sói" | Bật |
| Lộ role khi chết | Tắt |
| Sói không chốt thì không ai chết | Bật |

## 9. Ngẫu nhiên
Mỗi ván có một `seed`. Kết quả = hàm của (seed, số đêm, mục đích), nên hoàn tác rồi làm lại không "quay" được kết quả khác.

## 10. Giả định cần kiểm tra
- Bình cứu chống được đòn Sói và Ma Cà Rồng, không chống độc hay đòn khác.
- Khủng Bố và Thám Tử tính hàng xóm **còn sống** gần nhất.
- Bảo Vệ và Mục Sư chỉ chống đòn Sói.
