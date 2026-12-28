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
