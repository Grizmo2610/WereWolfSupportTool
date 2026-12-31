# 05 - Lưu trữ

Toàn bộ nằm trên thiết bị, dùng IndexedDB.

```ts
interface Game {
  schemaVersion: number
  id: string
  mode: 'no-card' | 'with-card'
  status: 'active' | 'finished' | 'cancelled'
  createdAt: string
  seed: string
  players: { id: string; name: string; seat: number; passHash?: string; passSalt?: string }[]
  roleCounts: Record<string, number>
  options: RuleOptions
  events: GameEvent[]
  winner?: string
}

interface GameEvent {
  seq: number
  round: number
  phase: 'setup' | 'night' | 'day'
  type: string          // assign_role, wolf_target, witch_poison, resolve_night, lynch...
  actorIds: string[]
  targetIds: string[]
  data?: Record<string, unknown>
}
```

- `seat` là vị trí lúc bắt đầu ván, tính từ 0; màn hình hiện `seat + 1`. Đổi chỗ giữa ván lưu bằng event `reorder_seats`, `data` chứa mảng id theo thứ tự mới.
- Lưu ngay sau mỗi event, tải lại trang không mất ván.
- State và log đều suy ra từ `events`, không lưu bản sao.
- Ván đã xong chỉ đọc. Có thể xóa từng ván.
- Pass lưu dạng hash có salt. Chỉ để chống nhìn trộm, không phải bảo mật thật.
- Xóa dữ liệu trình duyệt sẽ mất lịch sử.

## Bản sao trong app Android
Bổ sung 29/12/2026.

- Sau mỗi lần lưu vào IndexedDB, app ghi thêm mỗi ván một file JSON trong vùng riêng của app. Hệ thống có thể dọn IndexedDB khi máy gần đầy.
- Mở app: ván nào thiếu trong IndexedDB hoặc có `revision` cũ hơn thì lấy lại từ bản sao.
- Xóa ván thì xóa bản sao trước, để ván không quay lại.
- Ghi bản sao hỏng không tính là lưu hỏng. Gỡ app thì mất cả hai.

## Tùy chọn mật khẩu khi tạo ván

- Ván mới lưu `playerPasswords` cùng thiết lập. Ván không bài mặc định tắt, bật thì hiện bước đặt mật khẩu trong lượt phát.
- Ván cũ thiếu trường này tiếp tục theo luồng đặt mật khẩu cũ. Mật khẩu đã lưu vẫn được kiểm tra khi vào thẻ.

## Thời điểm đổi vai

- Ván mới lưu `roleChangesAtNight` cùng thiết lập. Thay đổi chờ đến đầu đêm được suy ra khi phát lại chuỗi sự kiện, nên tải lại và hoàn tác giữ đúng thời điểm áp dụng.
- Ván mới lưu `options.wolf_cub_lynch`. Ván cũ thiếu trường này nghĩa là dùng luật cũ: Sói Con chết thì làng được treo 2 người. Khi mở ván đã lưu, không điền giá trị mặc định cho trường này.
- Ván cũ thiếu `roleChangesAtNight` phát lại theo luật đổi vai tại thời điểm được ghi. Khi tiếp tục ván cũ, app chỉ hiện thông báo riêng vào ban đêm.
- Ván mới lưu thêm `delayedBites: true`. Trường này bật luật vết cắn và thứ tự đổi vai đầu đêm ở `03` mục 15 và 16. Vết cắn và người chờ hóa Sói cũng được suy ra khi phát lại, không lưu riêng.
- Ván thiếu `delayedBites` phát lại và chơi tiếp theo luật vết cắn và thứ tự đổi vai cũ, kể cả ván đã có `roleChangesAtNight`.

## Cài đặt và chơi online

Bổ sung từ bản 0.2.1. Các mục trên nói về ván trên một máy.

- Cài đặt (cảnh nền, âm thanh, âm lượng, rung) và lựa chọn hiệu ứng chuyển động nằm trong `localStorage`, không nằm trong IndexedDB.
- Chơi online: máy giữ mã phòng, khóa ghế, tên và ảnh đại diện trong `localStorage` (`werewolf-online-seats`), tối đa 7 ngày kể từ lần chơi cuối. Mật khẩu không lưu trên máy.
- Ván, tin nhắn và cài đặt phòng nằm trên server, theo `11_online` mục 9 và 10. Phòng tự xóa 7 ngày sau thao tác cuối cùng.
- Ván online không ghi vào IndexedDB nên không có trong Lịch sử.
