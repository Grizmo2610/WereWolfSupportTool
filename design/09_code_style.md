# 09 - Code Style

## 1. Ngôn ngữ

| Ngữ cảnh | Ngôn ngữ |
|---|---|
| Giao tiếp với người dùng (UI text, thông báo, toast, banner) | Tiếng Việt |
| Code: tên biến, hàm, class, file, module | Tiếng Anh |
| Comment trong code | Tiếng Anh |
| Tài liệu thiết kế (các file .md này) | Tiếng Việt |

---

## 2. Comment

**Nguyên tắc: tối thiểu hóa.** Code tốt tự giải thích được. Comment chỉ xuất hiện khi thực sự cần.

**Không cần:**
- Summary đầu file
- Docstring đầy đủ cho từng function
- Comment giải thích code đơn giản ("increment counter by 1")
- Comment lặp lại tên hàm ("this function handles login")

**Nên có:**
- Comment ngắn 1 dòng cho hàm **dài và phức tạp** — giải thích *tại sao*, không phải *cái gì*
- Comment cho logic không hiển nhiên (VD: lý do dùng lookbehind regex, lý do kết quả ngẫu nhiên chỉ phụ thuộc vào `seed`)
- `// TODO:` hoặc `// FIXME:` khi có điểm cần quay lại

**Ví dụ đúng:**
```ts
// a result depends only on its inputs, so undo and replay cannot re-roll it
export function randomFraction(seed: string, round: number, purpose: string): number {
  ...
}
```

**Ví dụ sai:**
```ts
// This function resolves the night
function resolveNight(state: GameState) {
  // Get the wolf target
  const target = getWolfTarget(state)
}
```

---

## 3. Tách hàm

**Nguyên tắc: 1 hàm làm 1 việc.**

- Hàm không làm quá nhiều việc cùng lúc — nếu cần mô tả hàm bằng "và", đó là dấu hiệu cần tách.
- Không có hàm vừa kiểm tra dữ liệu nhập, vừa tính luật, vừa lưu ván.
- Hàm dài hơn ~30–40 dòng nên xem lại xem có tách được không.

**Ví dụ cấu trúc đúng (minh họa):**

```ts
function resolveNight(state: GameState, actions: NightAction[]) {
  const protectedIds = collectProtected(actions)
  const kills = collectKills(actions, protectedIds)
  return applyDeaths(state, applyCounterEffects(state, kills))
}
```

Mỗi hàm nhỏ có thể test độc lập, dễ đọc, dễ sửa.

---

## 4. Đặt tên

**Rõ ràng hơn ngắn gọn.** Không dùng tên viết tắt mơ hồ.

```ts
// Sai
function chkSt() {}
const usr = getU(uid)
const res = proc(d)

// Đúng
function canStartGame() {}
const player = getPlayer(playerId)
const result = processAction(action)
```

**Convention:**
- `camelCase` cho biến và hàm, `PascalCase` cho component và type.
- Hằng số: `UPPER_SNAKE_CASE`.
- File component: `PascalCase.tsx`. File hook, util: `camelCase.ts`.

---

## 5. Cấu trúc file

- Không có summary/description ở đầu file.
- Import sắp xếp theo nhóm: module có sẵn → thư viện → file trong dự án. Mỗi nhóm cách nhau 1 dòng trống.
- Các hàm/class liên quan nhau đặt gần nhau trong file.
- Nếu một file bắt đầu cảm thấy dài (> ~200 dòng), xem xét tách module.

---

## 6. Một số quy tắc cụ thể

**React/TypeScript:**
- Mỗi component trong file riêng.
- Không put business logic trong component — logic vào hook hoặc store.
- Tránh `useEffect` với dependency array phức tạp — nếu cần, tách ra hook riêng.
- Không truyền quá 3–4 props xuống nhiều tầng — dùng store (Zustand) thay vì prop drilling.

**Chung:**
- Không commit code có `console.log` debug còn sót.
- Magic number → đặt thành hằng có tên rõ ràng.
  ```ts
  // Sai
  setTimeout(unlockButtons, 300)

  // Đúng
  const UNLOCK_DELAY_MS = 300
  setTimeout(unlockButtons, UNLOCK_DELAY_MS)
  ```
