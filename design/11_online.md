# 11 - Chơi online

Phần khác của từng vai khi chơi online nằm ở [01 - Nhân vật, mục "Xử lý đặc biệt khi chơi online"](01_characters.md#xử-lý-đặc-biệt-khi-chơi-online). File này ghi phần chạy chung. Luật gốc vẫn theo [03 - Luật & Engine](03_game_engine.md). Chỗ ghi "(mặc định)" được liệt kê lại ở mục 11.

Từ dùng trong file:

- **Còn sống theo làng:** người chưa được công bố chết, gồm cả người chờ công bố.
- **Chờ công bố:** đã chết theo luật nhưng làng chưa biết, công bố vào sáng kế tiếp (`life: 'pending'`).
- **Đã chết:** đã công bố chết (`life: 'dead'`).
- **Người xem:** vào phòng sau khi ván đã bắt đầu, không có ghế.

## 1. Vòng ván online

Phòng chờ → Xem thẻ → [Đêm → Tính kết quả → Công bố → Thảo luận → Bỏ phiếu → Chờ Thị Trưởng → Kết quả bỏ phiếu] × N → Kết thúc. **Tạm dừng** chen được vào mọi bước, trừ Phòng chờ, Tính kết quả và Kết thúc. **Lỗi lưu** (`error`) chỉ xảy ra khi không lưu được kết quả của một bước.

| Bước | Mã | Giờ mặc định | Khoảng chỉnh | Ai làm gì | Hết giờ thì |
|---|---|---|---|---|---|
| Phòng chờ | `lobby` | Không giới hạn | | Mọi người đặt tên, avatar, chat chung. Chủ phòng xếp chỗ, chọn vai, luật, giờ và bắt đầu | |
| Xem thẻ | `reveal` | 30 giây | 15–120 giây | Mỗi người xem thẻ của mình. Chat chung khóa (mặc định) | Sang đêm 1. Không kết thúc sớm |
| Đêm | `night` | 60 giây, đêm 1 là 90 giây | 30–180 giây, đêm 1 là 45–300 giây | Người còn sống theo làng làm bảng của mình. Kênh riêng mở ô nhập | Sang Tính kết quả |
| Tính kết quả | `resolving` | Khoảng 2 giây | Không chỉnh | Bảng chọn đã khóa trên máy. Server chờ tới mốc đóng nhận rồi tính một lần | Lưu xong mới sang Công bố |
| Công bố | `dawn` | 8 giây (mặc định) | Không chỉnh | Xem ai chết, ai bị cấm, vai mới của mình. Chat chung còn khóa | Sang Thảo luận |
| Thảo luận | `discussion` | 5 phút | 1–20 phút | Chat chung, dùng kỹ năng ban ngày. Chủ phòng thêm từng 1 phút, hoặc mở bỏ phiếu bất kỳ lúc nào | Tự mở bỏ phiếu, hoặc đứng ở 0:00 chờ chủ phòng bấm, theo lựa chọn khi tạo ván |
| Bỏ phiếu | `vote` | 45 giây | 20–180 giây | Người có quyền bầu theo mục 6. Vẫn chat chung | Đếm phiếu. Người chưa bầu tính là không tham gia |
| Chờ Thị Trưởng | `mayor` | 10 giây | Không chỉnh | Thị Trưởng bấm cứu được. Ai thấy tên người sắp bị treo thì theo mục 6 | Xử lý lượt treo |
| Kết quả bỏ phiếu | `vote_result` | 10 giây. Ván có Người Nhặt Di Vật thì kết quả cuối trong ngày là 15 giây (mặc định) | Không chỉnh | Xem kết quả. Người Nhặt Di Vật chọn di vật, chỉ ở kết quả cuối trong ngày | Sang đêm, hoặc sang lượt bỏ phiếu thứ hai của ngày treo 2 người |
| Kết thúc | `end` | Không giới hạn | | Xem vai, nhật ký và mọi kênh. Chủ phòng bấm **Về phòng chờ** | |
| Tạm dừng | `paused` | Không giới hạn | | Xem được, không chọn và không chat được (mặc định). Lựa chọn đã gửi vẫn giữ | Chủ phòng cho chạy tiếp thì đồng hồ chạy tiếp từ số giây còn lại |

**Mốc đóng nhận:** mỗi bước có đúng một mốc, là 2 giây sau giờ hết bước hiện trên máy.

- Server ghi giờ nhận cho mỗi tin theo đồng hồ của mình. Giờ nhận trước hoặc đúng mốc thì tính, sau mốc thì từ chối với lý do hết giờ.
- Alarm đóng bước đặt sau mốc 1 mili giây. Khi chạy, server xử lý hết tin có giờ nhận không quá mốc rồi mới đóng bước. Alarm chạy sớm hơn mốc thì đặt lại, không đóng.
- Bước Chờ Thị Trưởng dài đúng 10 giây tính tới mốc, đã gồm 2 giây này, nên máy hiện 8 giây.
- Bước kết thúc sớm thì giờ hết bước dời về lúc đó và mốc tính lại theo.

**Lưu kết quả bị lỗi:** server thử lại 5 lần, cách nhau 1, 2, 4, 8 và 16 giây (mặc định). Vẫn lỗi thì phòng chuyển sang trạng thái `error`: mọi máy hiện "Chưa lưu được kết quả", không máy nào nhận kết quả, lựa chọn đã khóa giữ nguyên. Chủ phòng bấm **Thử lưu lại**, hoặc server khởi động lại thì tự tính lại từ lựa chọn đã lưu và ra cùng kết quả.

**Không ai chơi:** ba vòng liên tiếp, mỗi vòng là một đêm và ngày sau đó, mà không người chơi nào gửi gì thì server tự tạm dừng trước khi mở đêm kế tiếp (mặc định). Chốt, bấm Bỏ qua, bầu và nhắn tin đều tính là có gửi. Lựa chọn do server chọn giúp thì không tính. Chạy tiếp thì đếm lại từ đầu.

Lựa chọn của chủ phòng khi tạo ván:

| Lựa chọn | Mặc định |
|---|---|
| Các mốc giờ ở bảng trên | Như bảng |
| Hết đêm sớm khi mọi người đã chốt | Bật |
| Hết giờ thảo luận thì tự mở bỏ phiếu | Bật (mặc định) |
| Báo cho cả làng có người bị tráo vai | Tắt (mặc định) |
| Luật chung và luật riêng của vai | Theo `03` mục 8 và 20, trừ các tùy chọn đã bỏ ở `01` |

Chủ phòng đã chết vẫn giữ quyền chủ phòng (mặc định). Chủ phòng không có thêm thông tin nào về ván.

### Hết đêm sớm

- Mỗi người còn sống theo làng luôn có ít nhất một việc. Ai không có lượt đêm đó, hết kỹ năng, hoặc có vai mà server tự chọn thì có bảng **Bạn nghi ai**: chọn một người hoặc bỏ qua. Lựa chọn này chỉ hiện trong kênh Riêng của họ và không ảnh hưởng tới ván.
- Mọi bảng dùng chung bố cục: lưới người chơi, **Chốt**, **Bỏ qua**, cùng đồng hồ.
- Đêm hết sớm khi mọi người còn sống theo làng đều đã chốt hoặc bỏ qua mọi việc của mình. Sớm nhất là 15 giây sau khi vào đêm (mặc định).
- Điều kiện này không xét tới vai, nên vai đã chết, vai hết kỹ năng và vai không có lượt đều như nhau. Server không chờ thêm cho vai đã chết và cũng không báo vai nào không còn ai giữ.
- Người chờ công bố cũng phải chốt như mọi người. Người mất kết nối mà chưa chốt thì chờ hết giờ.
- Không máy nào nhận số người đã chốt hay tên người chưa chốt, kể cả máy chủ phòng.
- Bỏ phiếu cũng đóng sớm, 3 giây sau khi mọi người có quyền bầu đã bầu hoặc chọn bỏ qua (nút **Không treo ai**) (mặc định).

## 2. Kênh chat

Quyền đọc và viết nằm trong một hàm duy nhất, dùng cho cả gửi tin, gửi nhật ký và tải lại tin cũ. Server chặn, không chỉ ẩn ô nhập.

| Kênh | Mã | Ai đọc | Ai viết | Nhật ký |
|---|---|---|---|---|
| Chung | `public` | Cả phòng | Theo bảng quyền viết bên dưới | Tin công khai ở mục 8 |
| Riêng | `private:<người>` | Chỉ người đó | Không ai | Việc đã làm, kết quả, vai mới, người cùng nhóm, người mình nghi |
| Sói | `pack` | Sói đang thức cùng đàn, còn sống theo làng | Như bên trái, chỉ ở bước Đêm | Ai vào hoặc rời đàn, ai đang bầu ai, mục tiêu cuối, đêm được cắn 2 người, đêm bị nhiễm bệnh |
| Người chết | `dead` | Người đã chết, Gọi Hồn, người xem | Người đã chết ở mọi bước từ Đêm tới Kết quả bỏ phiếu. Gọi Hồn còn sống chỉ ở bước Đêm | Ai vừa sang |
| Cùng vai | `role:<vai>` | Những người còn sống theo làng cùng giữ một vai có lượt chung trong đêm | Như bên trái, chỉ ở bước Đêm | Mỗi người đang chọn ai, lựa chọn chung cuối cùng |

**Quyền viết ở kênh Chung**

| Bước | Còn sống theo làng | Bị cấm nói | Hồn Ma | Đã chết | Người xem |
|---|---|---|---|---|---|
| Phòng chờ, Kết thúc | Có | Có | Có | Có | Có |
| Xem thẻ, Đêm, Tính kết quả, Công bố, Tạm dừng | Không | Không | Không | Không | Không |
| Thảo luận, Bỏ phiếu, Chờ Thị Trưởng, Kết quả bỏ phiếu | Có | Không | Một câu mỗi ngày | Không | Không |

**Đếm ký tự của Hồn Ma:** chuẩn hóa NFC, bỏ khoảng trắng ở hai đầu, gộp khoảng trắng liền nhau thành một, rồi đếm theo ký tự người dùng nhìn thấy (`Intl.Segmenter`, `granularity: 'grapheme'`). Chữ có dấu là một, emoji là một, khoảng trắng ở giữa cũng tính là một. Không nhận câu rỗng hoặc xuống dòng, và chặn câu dài hơn 40 đơn vị mã (mặc định). Câu bị từ chối không làm mất lượt. Lượt làm mới ở mỗi buổi sáng.

**Ai thuộc kênh Sói:** vai trong lượt Đàn Sói ở `03` mục 20.4. Nanh Sói và Bà Đồng theo `01`.

**Ai thuộc kênh Cùng vai:** từ hai người còn sống theo làng giữ cùng một vai có lượt chọn mỗi đêm. Kênh Sói không tính là kênh Cùng vai, nên hai Sói Tiên Tri có cả hai kênh. Vai không có lượt đêm thì không mở kênh và không báo nhau (mặc định).

**Đọc tin cũ**

- Server ghi lại khoảng thời gian mỗi người thuộc một kênh. Tin chỉ gửi cho người mà lúc tin được viết đang thuộc kênh đó. Dòng nhật ký theo cùng quy tắc.
- Người mới vào kênh Sói hoặc kênh Cùng vai không thấy tin trước đó. Người rời kênh vẫn đọc lại tin của thời gian mình ở trong kênh, không nhận tin mới (mặc định).
- Người vừa chết và người xem đọc được kênh Người chết từ đầu ván (mặc định). Gọi Hồn chỉ đọc từ lúc nhận vai, mất vai thì không nhận tin mới.
- Kênh Chung đọc được từ đầu.
- Người chờ công bố giữ nguyên mọi kênh đang có và chưa thấy kênh Người chết. Tới lúc công bố mới rời kênh Sói, kênh Cùng vai và sang kênh Người chết.
- Hết ván thì mọi người đọc được mọi kênh, chỉ viết được ở kênh Chung.

**Tên hiển thị:** Gọi Hồn đang sống viết ở kênh Người chết thì server thay tên, avatar và ghế bằng "Gọi Hồn" trước khi gửi. Hai Gọi Hồn dùng chung nhãn này (mặc định). Từ lúc được công bố chết, người đó viết bằng tên thật, tin cũ vẫn giữ nhãn tới khi hết ván. Người chết không được báo vai của nhau.

**Cấm nói** chỉ khóa kênh Chung, tính theo người, từ lúc Công bố tới hết ngày.

## 3. Bảng 57 vai

Bảng này chỉ ghi phần cần khi viết code. Luật online của từng vai xem ở [01](01_characters.md#xử-lý-đặc-biệt-khi-chơi-online).

- **Kiểu chọn:** `target n` chọn n người; `suspect` là bảng **Bạn nghi ai**; `draw` là server tự chọn; `day` là nút ban ngày. Vai có lượt nhưng đêm đó không dùng được thì cũng dùng `suspect`.
- **Kết quả ngay:** "Có" là gửi khi chốt, "Đầu đêm" là gửi khi vào đêm, "Hết đêm" là gửi ở bước Công bố. Dấu * nghĩa là dời tới hết đêm ở đêm 1 khi ván có Sói Huấn Luyện. Kết quả đã gửi thì lượt bị khóa, và kỹ năng được tính theo đúng kết quả đó. Gửi lại lệnh hoặc nối lại chỉ nhận lại kết quả cũ.
- **Đổi sau chốt:** đổi được cho tới mốc đóng nhận ở mục 1.

| # | Mã vai | Tên | Bước | Kiểu chọn | Bắt buộc | Kết quả ngay | Đổi sau chốt |
|---|---|---|---|---|---|---|---|
| 1 | `villager` | Dân thường | Mỗi đêm | `suspect` | Không | Không có | Có |
| 2 | `seer` | Tiên Tri | Mỗi đêm | `target 1` | Không | Có* | Không |
| 3 | `apprentice_seer` | Tiên Tri Tập Sự | Mỗi đêm | `suspect` | Không | Không có | Có |
| 4 | `mystic_seer` | Tiên Tri Bí Ẩn | Mỗi đêm | `target 1` | Không | Có* | Không |
| 5 | `clairvoyant` | Ngoại Cảm | Mỗi đêm | `target 2` | Không | Có* | Không |
| 6 | `detective` | Thám Tử | Một đêm | `target 1` | Không | Có* | Không |
| 7 | `guard` | Bảo Vệ | Mỗi đêm | `target 1` | Không | Không có | Có |
| 8 | `priest` | Mục Sư | Một đêm | `target 1` | Không | Không có | Có |
| 9 | `witch` | Phù Thủy | Mỗi đêm còn bình | `save`, `poison` | Không | Không có | Có |
| 10 | `hunter` | Thợ Săn | Đêm 1, hoặc đêm đầu sau khi nhận vai | `target 1` | Có | Không có | Có |
| 11 | `huntress` | Nữ Thợ Săn | Một đêm | `target 1` | Không | Không có | Có |
| 12 | `plague_bearer` | Người Bị Bệnh | Mỗi đêm | `suspect` | Không | Không có | Có |
| 13 | `cupid` | Cupid | Đêm 1, hoặc đêm đầu sau khi nhận vai | `target 2` | Không | Có, báo cho cặp đôi | Không |
| 14 | `terrorist` | Khủng Bố | Mỗi đêm | `suspect` | Không | Không có | Có |
| 15 | `halfbreed` | Con Lai | Mỗi đêm | `suspect` | Không | Không có | Có |
| 16 | `cursed` | Kẻ Bị Nguyền | Mỗi đêm | `suspect` | Không | Không có | Có |
| 17 | `clone` | Nhân Bản | Đêm 1, hoặc đêm đầu sau khi nhận vai | `target 1` | Không | Không có | Có |
| 18 | `grandmother` | Bà Ngoại | Mỗi đêm | `suspect` | Không | Đầu đêm 1 | Có |
| 19 | `red_hood` | Khăn Đỏ | Mỗi đêm | `draw` khi Bà Ngoại đã chết, kèm `suspect` | Không | Đầu đêm | Có |
| 20 | `twin` | Song Sinh | Mỗi đêm | `suspect` | Không | Đầu đêm 1 | Có |
| 21 | `sorcerer` | Pháp Sư | Mỗi đêm | `target 1` | Không | Không có | Có |
| 22 | `old_hag` | Mụ Già | Mỗi đêm | `target 1` | Không | Không có | Có |
| 23 | `prince` | Hoàng Tử | Mỗi đêm | `suspect` | Không | Không có | Có |
| 24 | `tough_youth` | Thanh Niên Cứng | Mỗi đêm | `suspect` | Không | Không có | Có |
| 25 | `gambler` | Con Bạc | Từ đêm 2 | `draw`, kèm `suspect` | Không | Hết đêm | Có |
| 26 | `drunkard` | Bợm Nhậu | Mỗi đêm | `suspect` | Không | Không có | Có |
| 27 | `bounty_hunter` | Xạ Thủ Lĩnh Thưởng | Thảo luận, Bỏ phiếu | `day` 1 người; đêm là `suspect` | Không | Có | Không |
| 28 | `stand_in` | Người Thế Thân | Mỗi đêm | `target 1` | Không | Không có | Có |
| 29 | `rust_guard` | Vệ Binh Gươm Mẻ | Mỗi đêm | `suspect` | Không | Không có | Có |
| 30 | `relic_keeper` | Người Nhặt Di Vật | Kết quả bỏ phiếu | `day` 1 di vật; đêm là `suspect` | Không | Đầu đêm | Có |
| 31 | `trail_reader` | Người Đọc Dấu | Mỗi đêm còn kỹ năng | `target 1` | Không | Có* | Không |
| 32 | `mayor` | Thị Trưởng | Chờ Thị Trưởng | `day` nút cứu; đêm là `suspect` | Không | Hết bước | Không |
| 33 | `aura_seer` | Tiên Tri Hào Quang | Mỗi đêm | `draw`, kèm `suspect` | Không | Đầu đêm* | Có |
| 34 | `monk` | Thầy Tu | Một đêm | `target 1` | Không | Không có | Có |
| 35 | `old_man` | Ông Già | Mỗi đêm | `suspect` | Không | Không có | Có |
| 36 | `ghost` | Hồn Ma | Ban ngày | Một câu ở kênh Chung | Không | Không có | Không |
| 37 | `spirit_caller` | Gọi Hồn | Mỗi đêm | `suspect`, chat với người chết | Không | Không có | Có |
| 38 | `scapegoat` | Kẻ Thế Tội | Mỗi đêm | `suspect` | Không | Không có | Có |
| 39 | `tamer` | Người Thuần Hóa | Một đêm | Trái hoặc phải | Không | Không có | Có |
| 40 | `trained_wolf` | Sói Huấn Luyện | Đêm 1 | Theo Sói hoặc theo Dân | Có | Có | Không |
| 41 | `traitor` | Kẻ Phản Bội | Mỗi đêm | `suspect` | Không | Không có | Có |
| 42 | `werewolf` | Sói | Mỗi đêm | `target 1`, đêm được cắn 2 người là tới 2 | Không | Không có | Có |
| 43 | `alpha_wolf` | Sói Đầu Đàn | Mỗi đêm | Như Sói, thêm nút bật tắt | Không | Không có | Có |
| 44 | `wolf_cub` | Sói Con | Mỗi đêm | Như Sói | Không | Không có | Có |
| 45 | `lone_wolf` | Sói Cô Độc | Mỗi đêm | Như Sói | Không | Không có | Có |
| 46 | `vegetarian_wolf` | Sói Ăn Chay | Mỗi đêm | `suspect` | Không | Không có | Có |
| 47 | `wolf_seer` | Sói Tiên Tri | Mỗi đêm | Như Sói, thêm `target 1` để soi | Không | Có*, chỉ lượt soi | Không, chỉ lượt soi |
| 48 | `medium` | Bà Đồng | Mỗi đêm | `suspect` | Không | Không có | Có |
| 49 | `ravenous_wolf` | Sói Cuồng Săn | Mỗi đêm | Như Sói, thêm `target 1` một lần mỗi ván | Không | Không có | Có |
| 50 | `silver_wolf` | Sói Bạc | Mỗi đêm | Như Sói, thêm `target 1` ở đêm chẵn | Không | Không có | Có |
| 51 | `fang_wolf` | Nanh Sói | Mỗi đêm | Như Sói khi thức, `suspect` khi ngủ | Không | Không có | Có |
| 52 | `fool` | Kẻ Chán Đời | Mỗi đêm | `suspect` | Không | Không có | Có |
| 53 | `solo_killer` | Sát Nhân Đơn Độc | Mỗi đêm | `target 1` | Không | Không có | Có |
| 54 | `cult_leader` | Chủ Giáo Phái | Mỗi đêm | `target 1` | Không | Hết đêm | Có |
| 55 | `saboteur` | Kẻ Phá Rối | Một đêm | `target 2` | Không | Không có | Có |
| 56 | `hoodlum` | Du Côn | Đêm 1, hoặc đêm đầu sau khi nhận vai | `target 2` | Có | Không có | Có |
| 57 | `arsonist` | Kẻ Phóng Hỏa | Mỗi đêm | `target 1` hoặc đốt | Không | Hết đêm | Có |

## 4. Phụ thuộc trong đêm

### Nguyên tắc

1. Đầu đêm, server xử lý hết việc ở mục 5 rồi mới mở bảng chọn. Trạng thái lúc đó là **trạng thái đầu đêm**.
2. Trong đêm, server chỉ lưu lựa chọn, chưa đưa vào `src/core/`. Có hai việc có tác dụng ngay với người chơi: cặp đôi được báo và Sói Huấn Luyện vào đàn.
3. Kết quả ngay được tính từ trạng thái đầu đêm. Kết quả này an toàn vì trong lượt đêm chỉ có Sói Huấn Luyện làm đổi vai ngay. Mọi đổi vai khác xảy ra ở bước Công bố hoặc trước khi mở bảng.
4. Hết giờ, server đưa lựa chọn vào core theo thứ tự lượt của `buildTurns`, rồi gọi `resolve_night` một lần. Ai gửi trước hay sau không làm đổi kết quả, trừ hai Cupid mới trong cùng một đêm.
5. Trước khi đưa vào, server kiểm tra lại từng lựa chọn. Lựa chọn không còn hợp lệ thì thành `skip_action`, riêng vai bắt buộc thì chọn ngẫu nhiên lại. Không còn mục tiêu hợp lệ, hoặc không đủ số người phải chọn, thì vai bắt buộc cũng bỏ qua lượt.

### Từng phụ thuộc

Kết quả theo luật nằm ở `03` và `01`. Bảng này ghi cách server xử lý khi mọi người gửi cùng lúc.

| Lựa chọn | Phụ thuộc vào | Server xử lý |
|---|---|---|
| Mọi lượt ở đêm 1 | Hồn Ma chết đầu tiên | Đi qua lượt `ghost` ngay khi vào đêm, trước khi mở bảng, nên không ai chọn được Hồn Ma |
| Phiếu của đàn | Sói Huấn Luyện, lựa chọn phe | Theo Sói thì gỡ phiếu đang trỏ vào người đó. Hết giờ thì xét lựa chọn phe trước, đếm phiếu của đàn sau |
| Tiên Tri, Tiên Tri Bí Ẩn, Sói Tiên Tri, Ngoại Cảm, Thám Tử, Người Đọc Dấu, Tiên Tri Hào Quang | Sói Huấn Luyện ở đêm 1 | Ván có `trained_wolf` thì đêm 1 không gửi kết quả ngay. Tính sau khi đã xét lựa chọn phe |
| Người Đọc Dấu | Đủ ba người khác nhau | Tính theo người còn sống theo làng lúc đầu đêm. Con số này không đổi trong đêm |
| Cặp đôi | Cupid | Báo ngay từ lựa chọn đã lưu. Event `night_action` của Cupid vẫn đưa vào core lúc hết giờ. Trong đêm đó không lượt nào khác cần biết cặp đôi trước khi tính |
| Hai Cupid mới trong cùng một đêm | Lựa chọn của nhau | Mỗi người một lượt bổ sung riêng. Server xét theo thứ tự nhận: lựa chọn đầu được báo cho cặp đôi và khóa. Lựa chọn sau có người đã thuộc cặp thì xử lý như lựa chọn trùng cặp ở `01` |
| Mọi đòn và tác dụng ban đêm | Người Thế Thân | Core tự chuyển khi tính, vì lượt `stand_in` đứng trước. Không gửi gì cho các bên trong đêm |
| Đòn cắn, đòn giết, lửa | Bảo Vệ, Mục Sư, Thầy Tu, bình cứu | Core xét khi tính. Phù Thủy không nhận gì từ lựa chọn của Sói nên không phải chờ |
| Kỹ năng Sói Đầu Đàn | Phiếu của đàn | Áp dụng lên mục tiêu xếp đầu sau khi đếm phiếu. `convert` chỉ gửi khi đàn có mục tiêu |
| Đòn thêm của Sói Cuồng Săn | Phiếu của đàn | Đếm phiếu trước. Đàn còn suất trống, kể cả đêm được cắn 2 người mà chỉ có một mục tiêu, thì ghép người chọn thêm vào `targetIds` trước khi gọi core. Chỉ gửi `extraBite` khi đàn đã đủ mục tiêu, vì core từ chối trường hợp còn lại |
| Đêm được cắn 2 người | Sói Con chết trước đó | `doubleBiteRound` đã có từ đầu đêm |
| Lượt của đàn và lượt săn riêng | Đàn nhiễm bệnh | `wolvesSickRound` đã có từ đầu đêm. Bảng của Sói thành `suspect` và kênh Sói ghi lý do |
| Người Thuần Hóa | Vị trí Sói, Sói Huấn Luyện | Core tìm Sói lúc nhận event, tức là sau khi đã xét lựa chọn phe |
| Lượt đêm của Người Nhặt Di Vật | Vai vừa nhận | Đã chọn ở bước Kết quả bỏ phiếu, nhận vai trước khi mở bảng, nên vai mới có bảng ngay và kết quả soi không lệch |
| Nanh Sói thức | Các Sói khác | Xét ở đầu đêm, không xét lại giữa đêm |
| Con Bạc | Ai sắp hóa Sói trong đêm | Tính bằng `isGamblerRight` sau khi mọi lượt của đêm đã vào core và ngay trước `resolve_night`. Kết quả chỉ gửi ở bước Công bố |
| Vai chỉ gọi ở đêm 1, nhận giữa ván | Vai mới | Lượt bổ sung nằm chung trong bảng của đêm kế tiếp, dùng một lần. Hết giờ, server gửi `notice_done` và `bonus_action` hoặc `bonus_skip` trước mọi lượt thường. Dấu Thợ Săn đặt lúc này vẫn chuyển được sang Người Thế Thân |
| Từ hai người cùng vai | Lựa chọn của nhau | Theo mục 7. Vai có kết quả ngay thì chỉ gửi khi mọi người có quyền chọn trong lượt đó đã chốt cùng một lựa chọn hợp lệ. Chưa đủ hoặc khác nhau thì tính lúc hết đêm |

### Lý do khóa ô được phép gửi

Máy người chơi không tự tính ô nào bị khóa. Server gửi danh sách ô kèm lý do. `getInvalidReason` hiện viết cho quản trò, nên một số lý do sẽ làm lộ thông tin nếu gửi nguyên.

| Lý do trong core | Gửi cho người chơi |
|---|---|
| `dead` | Gửi khi người đó đã chết. Riêng Du Côn, core còn trả `dead` cho người chờ công bố: không gửi và không chặn |
| `self`, `seer_self`, `witch_poison_self`, `guard_self` | Chỉ gửi cho ô của chính người nhận |
| `guarded_last_night`, `stood_last_night` | Chỉ gửi khi người nhận đã tự chọn người đó đêm trước, hoặc đã đọc lựa chọn chung đó ở kênh Cùng vai. Không lấy thẳng `lastGuarded` hay `lastStoodFor` của core để dựng bảng |
| `no_three` | Gửi, suy ra được từ số người còn sống theo làng |
| `wolf_teammate` | Chỉ gửi cho người đang ở trong kênh Sói. Core còn trả lý do này cho Bà Đồng và Nanh Sói đang ngủ: không gửi và không chặn |
| `in_couple` | Không gửi và không chặn |
| `in_cult`, `doused` | Chỉ gửi với người nằm trong danh sách thành công của vai đó. Người dính do Người Thế Thân thì không gửi và không chặn |

Core xét `self`, `seer_self`, `guard_self` và lựa chọn đêm trước theo cả nhóm cùng giữ vai. Ô bị khóa vì người cùng vai thì không gửi lý do và không chặn. Lúc đếm, phiếu mà core không nhận cho cả nhóm thì bị bỏ, không báo lỗi nêu tên mục tiêu.

Người chơi chọn một ô mà core không nhận vì lý do họ không được biết thì server trả dấu đã nhận như thường, rồi bỏ qua lựa chọn đó lúc tính. Không bao giờ gửi lỗi riêng cho trường hợp này.

## 5. Đổi vai

Thứ tự lấy từ `startNight()` và `resolveNight()`, chia làm hai lần. Bản một máy giữ nguyên một lần ở đầu đêm.

### Đầu ngày, ngay sau khi tính đêm

| # | Việc | Đọc gì | Không xảy ra khi |
|---|---|---|---|
| 1 | Xét thắng lần đầu | Vai đang có trong đêm, người vừa chết | Có phe thắng thì kết thúc ván, bỏ các bước sau |
| 2 | Tráo vai | `pendingSwap`, vai hiện tại của hai người | Cả hai đã chết, hoặc lượt tráo bị Người Thế Thân làm hỏng |
| 3 | Thuần hóa | `pendingTamed`, vai sau khi tráo | Người đó đã chết, hoặc không còn là Sói thuần hóa được |
| 4 | Hóa Sói | `pendingConversions`, vai sau hai bước trên | Người đó đã chết, hoặc đã mang vai phe Sói |
| 5 | Kế thừa | Người vừa được công bố chết sáng nay, gồm người chờ công bố từ hôm trước. Đọc vai sau khi tráo | Người kế thừa đã chết, hoặc người chết không còn mang vai cần kế thừa |
| 6 | Bỏ thông báo của người đã chết | `notices` | |
| 7 | Xét thắng lần hai | Vai mới | |

### Đầu đêm

| # | Việc | Đọc gì | Không xảy ra khi |
|---|---|---|---|
| 1 | Sang vòng mới | Xóa dữ liệu của ngày, `doubleBiteRound` đã qua | |
| 2 | Kế thừa | Người bị treo, bị bắn hoặc được công bố trong ngày | Như bước 5 ở trên. Người chết theo còn chờ công bố thì để tới sáng |
| 3 | Bợm Nhậu tỉnh rượu | `seed`, vòng hiện tại | Đêm 1, hoặc Bợm Nhậu không còn sống |
| 4 | Xét thắng | Vai sau hai bước trên | Đêm 1 |
| 5 | Nanh Sói thức lại | Sói còn biết cắn | Đêm 1 |
| 6 | Người Nhặt Di Vật nhận vai | Lựa chọn ở bước Kết quả bỏ phiếu, vai của người bị treo lúc bị treo | Đã bỏ qua, đang có cặp, đang chờ công bố, hoặc không còn giữ vai này |
| 7 | Xét lại Nanh Sói và xét thắng | Chỉ khi bước 6 có nhận vai | |
| 8 | Mở bảng đêm | Vai cuối cùng của mỗi người | |

- Vai mới có kỹ năng ban ngày dùng được ngay trong ngày đó. Vai mới có lượt đêm thì dùng từ đêm kế tiếp nếu nhận đầu ngày, từ đêm đó nếu nhận đầu đêm.
- Phe và điều kiện thắng đổi cùng lúc với vai, nên các lần xét thắng trong ngày tính theo vai mới.
- Kênh chat đổi cùng lúc với vai. Vào kênh Sói đầu ngày thì đọc được ngay nhưng tới đêm mới viết được.
- Xét thắng sau: tính đêm, đổi vai đầu ngày, mỗi phát bắn, mỗi lượt treo, đổi vai đầu đêm. Không xét giữa đêm, kể cả khi có lượt bổ sung.
- **Thông báo riêng:** ghi vai mới, không ghi vì sao đổi (mặc định). Đổi nhiều lần trong một buổi thì chỉ báo vai cuối.
- **Thông báo công khai:** chỉ có câu báo có người bị tráo vai, khi chủ phòng bật và bước tráo vai có xảy ra. Không ghi tên. Hóa Sói, thuần hóa, kế thừa và tỉnh rượu không bao giờ báo công khai.

## 6. Bỏ phiếu

### Công thức

- **S:** số người còn sống theo làng, tính lúc đóng phiếu.
- **K:** số người trong S đang bị cấm vote.
- **V = S − K:** số người có quyền bầu.
- **P:** số người có quyền bầu đã bầu cho một người hợp lệ.
- Cuộc bỏ phiếu có hiệu lực khi **2 × P > V**. Số phiếu cần là `floor(V / 2) + 1`.

**Bỏ qua** (nút **Không treo ai**) và không bầu đều không tính vào P. Cả hai khác nhau ở chỗ **Bỏ qua** được tính là đã làm xong, nên giúp đóng phiếu sớm.

### Kết quả

1. Không có hiệu lực: không ai bị treo, kể cả khi ván có Kẻ Thế Tội.
2. Có hiệu lực và một người nhiều phiếu nhất: người đó bị treo.
3. Có hiệu lực và bằng phiếu ở mức cao nhất: không ai bị treo. Ván có Kẻ Thế Tội đang sống thì Kẻ Thế Tội chết thay.

| Tình huống | V | P | Kết quả |
|---|---|---|---|
| 8 người sống, 4 người bầu An | 8 | 4 | Cần 5, không có hiệu lực |
| 8 người sống, 4 người bầu An, 2 người Bỏ qua | 8 | 4 | Cần 5, không có hiệu lực |
| 8 người sống, An 3 phiếu, Bình 2 phiếu | 8 | 5 | An bị treo |
| 8 người sống, An 2, Bình 2, Chi 1 | 8 | 5 | Bằng phiếu |
| 8 người sống, 1 người bị cấm vote, An 3, Bình 1 | 7 | 4 | Cần 4, An bị treo |
| 7 người sống theo làng, trong đó 1 người chờ công bố, An 4 phiếu | 7 | 4 | An bị treo. V không loại người chờ công bố |

### Chi tiết

- Được bầu chính mình (mặc định). Đổi phiếu được tới khi đóng phiếu.
- Trong lúc bỏ phiếu không ai thấy phiếu của người khác hay số người đã bầu. Đóng phiếu thì kênh Chung ghi ai bầu cho ai, ai Bỏ qua, ai không bầu.
- Người chờ công bố có quyền bầu, bị bầu được và được đếm như người sống, vì loại họ ra sẽ lộ là đã chết. Bị treo thì công bố ngay, không ai chết thêm, lượt treo coi như đã dùng.
- Người bị bắn trong lúc bỏ phiếu: phiếu của họ và phiếu bầu cho họ đều bị gỡ. Ai mất phiếu thì được bầu lại nếu còn giờ.
- Hoàng Tử đã lộ vai có ô bị khóa, theo `isVoteImmune` của core. Người đó bị đổi vai thì ô mở lại, nên cả làng biết người này không còn là Hoàng Tử. Đây là điều được chấp nhận công khai, vai mới vẫn giữ kín.
- **Ngày treo 2 người:** xong lượt đầu thì mở ngay lượt hai, không thảo luận thêm (mặc định). S, K, V, P đếm lại từ đầu. Lượt đầu không có hiệu lực vẫn mất lượt đó. Có phe thắng sau lượt đầu thì không có lượt hai.
- **Chờ Thị Trưởng:** ván có Thị Trưởng trong danh sách vai thì mọi lượt có hiệu lực và có một người nhiều phiếu nhất đều chờ đủ 10 giây như nhau. Kể cả khi Thị Trưởng đã chết hoặc đã dùng kỹ năng, và khi người đó là Hoàng Tử chưa lộ vai nên sẽ sống. Lần cứu hợp lệ đầu tiên được khóa, không rút lại được, và vẫn chờ tới mốc đóng nhận. Cả làng thấy tên người nhiều phiếu nhất trong lúc chờ. Lượt không có hiệu lực hoặc hòa phiếu thì không chờ, trừ trường hợp ở dòng dưới. Ván không có Thị Trưởng thì bỏ bước này và xử lý lượt treo ngay khi đóng phiếu.
- **Hòa phiếu có hiệu lực khi ván có cả Thị Trưởng và Kẻ Thế Tội:** luôn chờ đủ 10 giây, dù Kẻ Thế Tội còn sống hay không. Trong lúc chờ chỉ Thị Trưởng thấy tên người sắp chết, hoặc thấy không có ai. Cả làng chỉ thấy "Đang chờ kết quả". Thị Trưởng cứu thì kênh Chung ghi hòa phiếu và không ai chết, giống khi Kẻ Thế Tội đã chết, để không lộ vai.

## 7. Luật thay cho quản trò

### Phiếu của đàn Sói

- Mỗi Sói biết cắn có một phiếu. Đêm được cắn 2 người thì mỗi Sói có tối đa 2 phiếu cho 2 người khác nhau. Server từ chối bầu trùng.
- Sói không bầu hoặc Bỏ qua thì không đếm. Không có phiếu nào thì đàn không cắn.
- Xếp mục tiêu theo số phiếu giảm dần. Bằng phiếu thì xếp theo số ngẫu nhiên từ `seed`, vòng và mã người. Lấy 1 hoặc 2 người đầu. Cách này không phụ thuộc thứ tự gửi.
- Đêm được cắn 2 người mà cả đàn chỉ bầu một người thì chỉ cắn một.
- Đêm đàn nhiễm bệnh thì không có phiếu, không có đòn thêm và không có lượt săn riêng.
- Kênh Sói có một dòng cho mỗi Sói ghi lựa chọn hiện tại, đổi thì sửa dòng đó (mặc định). Dòng này nằm trong `view`, không phải tin chat. Kênh Cùng vai cũng vậy. Hết giờ ghi mục tiêu cuối cùng. Không ghi đòn cắn có tác dụng hay không.

### Từ hai người cùng giữ một vai

- Có thể có ba người cùng vai, ví dụ Tiên Tri Tập Sự, Nhân Bản và Người Nhặt Di Vật cùng nhận vai Tiên Tri từ một lượt treo. Mọi quy tắc dưới đây tính trên tất cả người còn quyền chọn.
- Cả nhóm dùng chung một lượt, như `03` mục 4. Cách chọn giống phiếu của đàn: ai được nhiều phiếu hơn thì lấy, bằng nhau thì ngẫu nhiên theo `seed`. Chỉ một người chọn thì lấy lựa chọn đó. Vai chọn hai người thì cả cặp là một phiếu.
- Các Phù Thủy bầu theo cả cặp cứu và độc: mỗi cặp (cứu ai, độc ai) là một phiếu, mỗi người chỉ chọn được bình mình còn. Bình đã dùng bị trừ ở mọi Phù Thủy còn bình loại đó. Bình cứu không bị trừ theo luật "Cứu nhầm vẫn mất bình" thì không ai bị trừ. Không độc được Phù Thủy khác trong nhóm.
- Kỹ năng dùng một lần khác trong lượt chung thì trừ của người ngồi ghế trước, như core hiện nay. Những người khác còn kỹ năng của mình.
- Lượt bổ sung của vai chỉ gọi ở đêm 1 và kỹ năng ban ngày thì tính riêng từng người, không chọn chung.
- Các Thị Trưởng: mỗi người có một lần cứu riêng. Mỗi lượt treo chỉ được cứu một lần, server nhận ai trước thì tính người đó và chỉ trừ kỹ năng của người đó.
- Các Xạ Thủ: mỗi người có đạn riêng. Cả bàn chỉ có một phát mỗi ngày theo `shotRound`, server nhận ai trước thì tính người đó. Người bắn trượt mới mất vai.

### Người chờ công bố

- Máy của họ giống hệt lúc còn sống. Server không gửi trạng thái chờ công bố cho bất kỳ ai, kể cả chính họ.
- Lượt đêm vẫn có tác dụng theo `03` mục 5. Kỹ năng ban ngày bấm được nhưng không có tác dụng và không báo cho làng.

### Người mất kết nối

Lựa chọn đã gửi vẫn giữ. Chưa gửi thì xử lý như không bấm kịp. Vào lại trong giờ thì chọn tiếp được.

### Ngẫu nhiên

- Mọi lần chọn dùng `randomFraction(seed, vòng, mục đích)` của core. Mục đích của phần online có tiền tố `online:`, ví dụ `online:pack:<mã người>`, `online:timeout:hunter:<mã người>`, `online:shared:seer:<mã người>`, để không trùng với mục đích của core.
- `seed` do server tạo lúc bắt đầu và không gửi cho máy nào trước khi hết ván, vì biết `seed` là tính được bài đã chia.

## 8. Ai thấy gì

Server dựng gói dữ liệu riêng cho từng người bằng cách liệt kê trường được gửi, không lấy trạng thái đầy đủ rồi xóa bớt.

| Trường | Chính mình | Cùng đàn Sói | Đã chết | Người xem | Sau khi hết ván |
|---|---|---|---|---|---|
| `gameId`, `stepId`, bước, vòng, giờ hết bước, chủ phòng, luật, giờ, danh sách vai trong ván | Có | Có | Có | Có | Có |
| Ghế, tên, avatar, đang kết nối hay không của mọi người | Có | Có | Có | Có | Có |
| Ai đã công bố chết | Có | Có | Có | Có | Có |
| Vai đã công khai: Hồn Ma, Hoàng Tử đã lộ, người chết khi bật lộ vai | Có | Có | Có | Có | Có |
| Vai của chính mình, kỹ năng còn lại | Có | Chỉ của mình | Chỉ của mình | Không có | Vai của mọi người |
| Bảng chọn, lựa chọn đã gửi, dấu đã nhận | Có | Chỉ của mình | Không có | Không có | Không có |
| Ai trong đàn, phiếu cắn hiện tại của đàn | Không | Có | Không | Không | Có |
| Người cùng nhóm: cặp đôi, Song Sinh, Bà Ngoại và Khăn Đỏ | Nhóm của mình | Nhóm của mình | Nhóm của mình | Không | Có |
| Danh sách riêng: người đã chiêu mộ, người đã tẩm xăng, người đã đánh dấu | Của mình | Của mình | Của mình | Không | Có |
| Người sắp bị treo (`candidate`), ở bước Chờ Thị Trưởng | Một người nhiều phiếu nhất: có. Hòa phiếu: chỉ Thị Trưởng | Như cột trước | Một người nhiều phiếu nhất: có. Hòa phiếu: không | Như cột trước | Có |
| Di vật: tên và vai của những người thực sự chết vì bị treo trong ngày | Chỉ Người Nhặt Di Vật, ở kết quả bỏ phiếu cuối trong ngày, kể cả khi tắt lộ vai | Không | Không | Không | Có |
| Tin nhắn và nhật ký | Theo mục 2 | Theo mục 2 | Theo mục 2 | Theo mục 2 | Tất cả |
| Nguyên nhân chết, vết cắn, vết thương, bước chuyển của Người Thế Thân, `seed` | Không | Không | Không | Không | Có |

Không gửi cho ai trước khi hết ván: trạng thái chờ công bố, số người đã chốt, vai nào không còn người giữ, tin nhắn ở kênh mà người đó không thuộc, kể cả việc kênh đó có tin mới. Mọi số thứ tự gửi tới máy đều đếm riêng cho người nhận.

### Tin công khai

| Lúc | Kênh Chung ghi |
|---|---|
| Đầu đêm 1, ván có Hồn Ma | Ai là Hồn Ma |
| Công bố | Ai đã chết, hoặc đêm qua không ai chết. Người chờ công bố từ hôm trước nằm chung danh sách. Tên xếp theo ghế, vì thứ tự của core có thể lộ nguyên nhân |
| Công bố | Ai bị cấm nói, ai bị cấm vote, trừ người đã chết. Có người bị tráo vai nếu chủ phòng bật. Hôm nay được treo 2 người, nếu dùng biến thể đó của Sói Con |
| Có phát bắn | Ai bị bắn chết |
| Đóng phiếu | Ai bầu cho ai, có hiệu lực hay không |
| Kết quả bỏ phiếu | Ai bị treo, ai được tha, Hoàng Tử lộ vai, hòa phiếu, hoặc không ai bị treo |
| Việc của phòng | Đổi chủ phòng, tạm dừng, chạy tiếp |

- Tin chết ban đêm không ghi nguyên nhân, như app hiện nay. Bị treo và bị bắn thì làng thấy trực tiếp. Người chết cũng không được báo nguyên nhân của mình (mặc định).
- Người chết theo khi có người bị treo hoặc bị bắn thì không nêu trong ngày. Sáng hôm sau mới công bố.
- Bật "Lộ role khi chết" thì mỗi tin chết kèm vai lúc chết và thẻ lật ngửa với cả phòng. Tắt thì vai chỉ hiện khi hết ván.

## 9. Phòng

- **Tạo phòng:** mã 6 ký tự từ bộ chữ và số bỏ các ký tự dễ nhầm `0 O 1 I L` (mặc định). Vào bằng mã hoặc link.
- **Số người:** 4 đến 24 người chơi, tính cả chủ phòng. Thêm tối đa 10 người xem (mặc định).
- **Tên:** từ 1 đến 20 ký tự (mặc định), so trùng bằng `toNameKey` của core: NFC, bỏ khoảng trắng thừa, không phân biệt hoa thường. Người xem cũng phải đặt tên không trùng.
- **Mật khẩu:** từ 4 đến 32 ký tự. Server lưu dạng băm có muối, không ghi vào nhật ký.
- **Khóa ghế:** máy tự tạo một khóa ngẫu nhiên và gửi kèm lúc vào ghế. Máy giữ khóa 7 ngày kể từ lần chơi cuối, server chỉ giữ dạng băm.

| Tình huống | Xử lý |
|---|---|
| Có khóa đúng | Vào thẳng ghế cũ, nhận gói dữ liệu mới nhất và tin bị lỡ |
| Không có khóa, đúng tên và mật khẩu | Nhận khóa mới do máy tạo, hủy khóa cũ, máy cũ bị đưa ra ngoài |
| Sai mật khẩu | Không cho biết gì về ghế. Sai 5 lần trong 10 phút thì khóa ghế đó 10 phút với địa chỉ mạng đang thử (mặc định) |
| Cùng một khóa mở ở hai nơi | Kết nối sau được dùng, kết nối trước nhận tin đã mở ở nơi khác |
| Quên mật khẩu | Không đặt lại được, chủ phòng cũng không mở được ghế của người khác. Người chơi vào lại bằng tên khác. Ván đang chạy thì vào làm người xem |
| Vào khi ván đang chạy, không có ghế | Vào làm người xem. Ván sau được xếp ghế nếu còn chỗ |
| Rời phòng khi ván đang chạy | Ghế giữ nguyên, xử lý như mất kết nối (mặc định) |
| Mời ra khỏi phòng | Chủ phòng chỉ làm được ở Phòng chờ và Kết thúc (mặc định) |
| Phiên bản giao thức không khớp | Không cho vào, báo cần cập nhật |

- **Chuyển chủ phòng:** chủ phòng mất kết nối quá 2 phút thì quyền chuyển cho người chơi đang có mặt ở ghế kế tiếp theo vòng, không xét còn sống hay đã chết (mặc định). Không có ai thì chuyển cho người chơi đầu tiên vào lại. Chủ cũ quay lại không tự lấy lại quyền, chủ mới chuyển tay được. Chủ phòng đang có mặt cũng chuyển quyền cho người khác được bất cứ lúc nào.
- **Tạm dừng tay:** chủ phòng bấm lúc nào cũng được, trừ các bước đã ghi ở mục 1.
- **Tự tạm dừng:** khi số người còn sống theo làng đang mất kết nối nhiều hơn một nửa, kéo dài liên tục 10 giây (mặc định). Bấm chạy tiếp được khi không còn quá nửa mất kết nối. Quy tắc này được ưu tiên hơn việc ván tự chạy theo giờ. Đến hạn trong lúc Tính kết quả thì tính và lưu xong trước, rồi tạm dừng ở bước Công bố nếu vẫn còn quá nửa mất kết nối.
- **Hủy ván:** chủ phòng hủy thì sang Kết thúc, không phe nào thắng, vai và các kênh mở như hết ván (mặc định).
- **Về phòng chờ để chơi ván mới:** giữ danh sách người, tên, mật khẩu, avatar và cài đặt. Người xem được xếp ghế theo thứ tự vào. Xóa trạng thái ván, lựa chọn, tin nhắn và quyền kênh của ván cũ.
- **Hết hạn:** phòng tự xóa 7 ngày sau thao tác cuối cùng của người trong phòng.
- **Chỗ ngồi:** chỉ đổi ở Phòng chờ, không đổi giữa ván (mặc định).

| Giới hạn (mặc định) | Mức |
|---|---|
| Độ dài tin nhắn | 200 ký tự |
| Tốc độ nhắn | 5 tin trong 10 giây mỗi người |
| Tạo phòng | 5 phòng mỗi giờ từ một địa chỉ mạng |
| Thử mã phòng | 20 lần trong 10 phút từ một địa chỉ mạng |

## 10. Cấu trúc code

| Thư mục | Chứa gì | Không được |
|---|---|---|
| `src/core/` | Luật hiện có. Điểm khác online nằm sau `GameSetup.online` | Biết về phòng, chat, kết nối |
| `src/core/online/` | Bộ dẫn ván: trạng thái ván online, nhận lựa chọn, hết giờ, đếm phiếu, gói dữ liệu cho từng người, quyền kênh. TypeScript thuần | Đọc đồng hồ, gọi ngẫu nhiên, đọc ghi hay gửi mạng. Giờ và `seed` là tham số |
| `src/online/` | Kiểu tin nhắn dùng chung, kết nối phía trình duyệt | Chứa luật |
| `server/` | Worker và Durable Object: WebSocket Hibernation, SQLite, alarm, mật khẩu, giới hạn tốc độ | Chứa luật |
| `server/dev/` | Người chơi thử, gán vai, rút ngắn giờ, xem theo góc nhìn từng người | Có mặt trong bản build chính thức |

### Thay đổi trong core khi `online` bật

`GameSetup` thêm `online?: true`. Ván cũ không có trường này nên phát lại như trước. `createOnlineGame` bật cờ cùng các cờ luật mới của `createGame`, dùng `mode: 'no-card'` và ép `witch_sees_victim: false`.

| Chỗ | Khi `online` |
|---|---|
| `finishNight` | Sau lần xét thắng đầu, chạy các bước đầu ngày ở mục 5 ngay trong event `resolve_night`, rồi xóa `pendingSwap`, `pendingTamed`, `pendingConversions`, `heirsWaiting` |
| `startNight` | Giữ nguyên thứ tự. Các mục trên đã rỗng nên chỉ còn phần của ban ngày |
| `getInvalidReason` | `wolf_teammate` chỉ áp dụng với Sói thuộc kênh Sói. Du Côn chọn được người chờ công bố |
| `judgeBites` | Đòn của đàn vào Bà Đồng hoặc Nanh Sói đang ngủ thì không có tác dụng. Không đặt điều kiện này trong `judgeBite`, vì đòn săn riêng của Sói Bạc cũng dùng hàm đó |
| `shoot` | Không đặt `revealed` |
| Phù Thủy: `isActionComplete`, `getInvalidReason`, `spendAbilities` | `actorIds` là mọi Phù Thủy còn bình. Bình hợp lệ khi có ít nhất một người trong nhóm còn bình đó, thay vì chỉ xét người đầu. Độc bị chặn với mọi người trong nhóm. Trừ bình đã dùng ở mọi người trong nhóm còn bình đó, thay vì chỉ `actorIds[0]` |
| `findReadyMayor`, `canPardon`, `lynch` | Nhận mã Thị Trưởng từ `actorIds` của event, xét và trừ kỹ năng của đúng người đó, thay vì người đầu tiên |
| `getBountyShooter`, `canShootAt`, `shoot` | Nhận mã Xạ Thủ từ `actorIds` của event. `shotRound` giữ nguyên |
| `settleBonus` | Không xét thắng khi Du Côn chọn bổ sung. Nhánh ghép đôi của hai người cuối cùng giữ nguyên |

Bộ dẫn ván không dùng các event `spirit_reveal`, `spirit_ask`, `reorder_seats`. Câu của Hồn Ma ghi bằng `ghost_clue`.

### Từ bước sang event

| Lúc | Event gửi vào core |
|---|---|
| Vào đêm | `start_night`, rồi `relic_take` hoặc `relic_skip` nếu có `relicOffer`, rồi `next_turn` để qua lượt Hồn Ma ở đêm 1 |
| Hết đêm | Lượt bổ sung: `notice_done`, `bonus_action` hoặc `bonus_skip`. Từng lượt theo thứ tự: `night_action` hoặc `skip_action`, rồi `next_turn`. Cuối cùng `resolve_night` |
| Đầu ngày hoặc đầu đêm, `awaitsLastCouple` đúng | `notice_done` tới lượt của Cupid mới, rồi `bonus_action` ghép hai người còn lại. Core xét thắng ngay sau đó |
| Ban ngày | `start_discussion`, `start_vote`, `bounty_shot`, `ghost_clue` |
| Hết bước Chờ Thị Trưởng, hoặc ngay khi đóng phiếu nếu lượt đó không có bước này | `lynch`, kèm `pardon` nếu có người cứu. Chỉ kèm `tie` khi ván có Kẻ Thế Tội, vì core từ chối `tie` khi không có vai này. Ván không có thì gửi `targetIds` rỗng, còn kết quả hòa phiếu do phần online ghi vào kênh Chung. Mọi lượt đều gửi, kể cả không có hiệu lực. Không ai bị treo thì `targetIds` rỗng |
| Hết ván | `end_game` hoặc `cancel_game` |

`appendEvent` trả lại ván cũ khi event không hợp lệ và không báo lỗi. Bộ dẫn ván phải so số event trước và sau, sai thì ghi lỗi rồi gửi event thay thế: ban đêm là `skip_action` hoặc `bonus_skip`, lượt treo là `lynch` với `targetIds` rỗng và không kèm `tie` hay `pardon`.

### Kiểu chính

```ts
interface OnlineGame {
  gameId: string                      // new for every game played in the room
  stepId: string                      // new each time a phase opens
  game: Game                          // core events, the only source of rules state
  phase: OnlinePhase                  // the codes in section 1 and error, lobby excluded
  deadline: number | null             // epoch ms, null when nothing is timed
  cutoff: number | null               // the one instant that decides whether an input counts
  pausedFrom?: { phase: OnlinePhase; remainingMs: number }
  saveRetry?: { phase: OnlinePhase; attempt: number; nextAt: number | null }   // null: waits for the host
  settings: OnlineSettings            // durations, early end, auto vote, public swap notice
  submissions: Record<PlayerId, Submission[]>   // current night only
  ballots: Record<PlayerId, Ballot>             // current vote only
  idleRounds: number                  // rounds in a row without any player input
  relicChoice?: string | null
  pardonBy?: PlayerId
  landed: { recruited: PlayerId[]; doused: PlayerId[] }   // what each role may see, kept by role
  memberships: Membership[]           // who was in which channel, from and to
}

type Submission = { task: TaskId; choice: Choice | null; locked: boolean }   // null: skipped
type Ballot = { kind: 'player'; targetId: PlayerId } | { kind: 'skip' }
type Viewer = { kind: 'player'; id: PlayerId } | { kind: 'spectator' }

function step(state: OnlineGame, input: OnlineInput, now: number): StepResult
function getView(state: OnlineGame, viewer: Viewer): ClientView
function canRead(state: OnlineGame, viewer: Viewer, line: ChannelLine): boolean
function canWrite(state: OnlineGame, viewer: Viewer, channel: ChannelId): boolean
```

- `OnlineInput` là lựa chọn đêm, phiếu, phát bắn, cứu, chọn di vật, tin nhắn, lệnh của chủ phòng, hoặc `tick` khi alarm chạy.
- `StepResult` gồm trạng thái mới, các dòng nhật ký theo kênh, và lý do từ chối nếu có.
- `ClientView` chỉ có các trường ở mục 8. Bảng chọn là danh sách `task`, mỗi `task` có kiểu chọn, số người, các ô kèm lý do khóa, và lựa chọn đã gửi.
- `step` chạy lại với cùng trạng thái, đầu vào và giờ thì cho cùng kết quả.

### Tin giữa máy và server

Mọi tin là JSON qua WebSocket. Tin từ máy có `id` do máy tạo. Mọi tin làm thay đổi ván kèm thêm `gameId` và `stepId`. `stepId` đổi mỗi lần một bước mở ra, kể cả lượt bỏ phiếu thứ hai trong ngày. Tạm dừng rồi chạy tiếp thì giữ mã cũ.

- Sai `gameId` thì từ chối. Sai `stepId` thì cũng từ chối, nên lệnh cứu tới muộn không rơi vào lượt treo sau. Mã của bước vừa hết giờ còn dùng được tới mốc đóng nhận.
- Riêng `chat` gửi từ bước trước vẫn nhận nếu cùng vòng và lúc nhận người đó còn quyền viết ở kênh ấy.
- `id` của lệnh, lựa chọn và phản hồi riêng được lưu trong cùng một giao dịch, theo khóa `(gameId, ghế, id)`.
- Thứ tự kiểm tra: xác thực ghế của kết nối, tìm phản hồi đã lưu theo khóa trên, rồi mới kiểm tra `gameId`, `stepId` và mốc đóng nhận. Có phản hồi đã lưu thì gửi lại đúng phản hồi đó và không xử lý lần nữa, kể cả khi bước đã đóng hoặc server vừa khởi động lại. Ghế khác gửi cùng `id` thì không nhận được phản hồi này.

| Máy gửi | Nội dung |
|---|---|
| `hello` | Phiên bản giao thức, khóa ghế nếu có, con trỏ tin nhắn của riêng người đó |
| `join`, `claim_seat` | Tên, mật khẩu và khóa ghế do máy tạo. `join` kèm avatar và vào làm người chơi hay người xem. `claim_seat` để vào lại ghế cũ |
| `set_profile` | Đổi tên hoặc avatar ở Phòng chờ |
| `host` | Một lệnh của chủ phòng: cài đặt, xếp chỗ, bắt đầu, thêm giờ, mở bỏ phiếu, tạm dừng, chạy tiếp, thử lưu lại (`retry_save`, chỉ ở `error`), hủy, ván mới, chuyển quyền, mời ra |
| `play` | Một thao tác trong ván: `submit` (`task`, lựa chọn hoặc bỏ qua, chốt hay chưa), `vote` (người được bầu hoặc bỏ qua), và kỹ năng ban ngày `shoot`, `pardon`, `relic` |
| `chat` | Kênh, nội dung |
| `leave` | Rời phòng |
| `history` | Xin tin cũ theo từng trang, từ con trỏ đang có |

| Server gửi | Nội dung |
|---|---|
| `entrance` | Cho người chưa có ghế: mã phòng, bước, tên chủ phòng, số người và các tên đã dùng |
| `welcome` | Toàn bộ `ClientView` gồm `gameId` và `stepId`, tin bị lỡ |
| `view` | `ClientView` mới gồm `gameId` và `stepId`, kèm số phiên bản đếm riêng cho người nhận. Máy bỏ gói cũ hơn. Chỉ gửi khi phần người đó được thấy có thay đổi |
| `history` | Một trang tin cũ, kèm mã trang kế nếu còn |
| `lines` | Tin chat và nhật ký thuộc kênh người đó được đọc |
| `ack` | `id` đã lưu, kèm kết quả nếu là loại có kết quả ngay |
| `reject` | `id` và mã lý do, danh sách ở `RejectCode` trong `src/online/protocol.ts` |
| `presence` | Ai đang kết nối |
| `replaced` | Ghế đã mở ở nơi khác |

- Con trỏ tin nhắn là mã ngẫu nhiên của tin cuối đã nhận ở từng kênh người đó được đọc, không phải số thứ tự toàn phòng. Server gửi các tin được đọc sau mã đó. Kênh vừa được mở quyền thì chưa có con trỏ, nên server gửi toàn bộ phần được đọc.
- Server lưu xong mới gửi `ack`. Máy chưa nhận `ack` thì gửi lại khi nối lại.
- Sang bước mới, server gửi `view` cho mọi máy cùng lúc, sau khi đã lưu.
- Durable Object chỉ có một alarm. Server đặt alarm theo mốc gần nhất trong: ngay sau mốc đóng nhận hoặc lúc hết bước, thử lưu lại, chuyển chủ phòng, tự tạm dừng, xóa phòng.
- SQLite giữ: phòng và cài đặt, ghế kèm băm mật khẩu và băm khóa, event của ván, `gameId`, `stepId`, bước hiện tại, giờ hết bước, mốc đóng nhận, bước đang tạm dừng và số giây còn lại, lần thử lưu đang chờ, lựa chọn của bước hiện tại, `id` lệnh kèm phản hồi riêng, tin nhắn, khoảng thời gian thuộc kênh. Dựng lại được toàn bộ sau khi Durable Object ngủ hoặc khởi động lại.

## 11. Các quyết định (mặc định)

Quyết định của từng vai được đánh dấu "(mặc định)" trong bảng ở `01`. Phần chung:

- Chat chung khóa ở Xem thẻ, Công bố và Tạm dừng.
- Công bố 8 giây, Kết quả bỏ phiếu 10 hoặc 15 giây, đêm sớm nhất 15 giây, đóng phiếu sớm sau 3 giây.
- Hết giờ thảo luận thì tự mở bỏ phiếu. Báo công khai việc tráo vai thì tắt.
- Các khoảng chỉnh giờ ở mục 1.
- Chủ phòng đã chết vẫn giữ quyền.
- Người rời kênh vẫn đọc lại tin của thời gian mình ở trong kênh. Người vừa chết và người xem đọc kênh Người chết từ đầu.
- Hai người cùng vai chỉ có kênh chung khi vai đó có lượt đêm.
- Cách đếm và giới hạn câu của Hồn Ma ngoài mức 10 ký tự.
- Thông báo đổi vai không ghi lý do. Người chết không được báo nguyên nhân.
- Được bầu chính mình. Lượt treo thứ hai không có thảo luận thêm.
- Kênh Sói sửa một dòng cho mỗi Sói thay vì ghi thêm dòng mỗi lần đổi.
- Các mức giới hạn, độ dài tên, bộ ký tự mã phòng, số người xem và cách khóa khi sai mật khẩu ở mục 9.
- Số lần thử lưu lại. Tự tạm dừng sau 3 vòng không ai gửi gì.
- Tự tạm dừng sau 10 giây, thứ tự chuyển chủ phòng, rời phòng, mời ra, hủy ván, không đổi chỗ giữa ván.
