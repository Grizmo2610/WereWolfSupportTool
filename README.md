<!-- Improved compatibility of back to top link -->

<a id="readme-top"></a>

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![project\_license][license-shield]][license-url]

<br />
<div align="center">
  <a href="https://github.com/Grizmo2610/WereWolfSupportTool">
    <img src="images/Werewolf-logo.png" alt="Logo" width="80" height="80">
  </a>

<h3 align="center">Ma Sói: trợ lý cho quản trò</h3>

  <p align="center">
    Web giúp quản trò điều khiển ván Ma Sói trên một thiết bị, chơi được khi tắt mạng
    <br />
    <a href="docs/huong-dan-choi.md"><strong>Xem hướng dẫn chơi »</strong></a>
    <br />
    <br />
    <a href="https://github.com/Grizmo2610/WereWolfSupportTool/issues/new?labels=bug">Báo lỗi</a>
    &middot;
    <a href="https://github.com/Grizmo2610/WereWolfSupportTool/issues/new?labels=enhancement">Đề xuất tính năng</a>
  </p>
</div>

---

## Giới thiệu

[![Ảnh màn hình app][product-screenshot]](https://github.com/Grizmo2610/WereWolfSupportTool)

**Ma Sói** thay sổ ghi chép của quản trò trong ván chơi trực tiếp. App gọi vai trò theo thứ tự kèm lời dẫn, ghi lại lựa chọn trong đêm, tính người chết và phe thắng. Quản trò bấm từng bước, app không tự chuyển. App chỉ có frontend và dữ liệu ván nằm trên máy.

### Tính năng chính

* **Hai chế độ:** không bài (app chia vai trò, truyền máy để xem) và có bài (chia bài thật, quản trò gán vai trò trong đêm 1).
* **37 vai trò, 4 đến 24 người chơi:** vai trò nào có luật riêng thì chỉnh ở nút bánh răng.
* **Giữ kín vai trò:** người chơi giữ thẻ mới thấy, đặt được pass riêng. Danh sách của quản trò luôn úp, bấm thẻ nào mới lật thẻ đó.
* **Xếp chỗ bằng kéo thả:** đổi được cả giữa ván khi có người chuyển chỗ.
* **Ban đêm và ban ngày:** gọi giả, công bố người chết, đồng hồ thảo luận, ghi kết quả bỏ phiếu.
* **Log và hoàn tác:** xem lại theo từng đêm và ngày, lùi từng bước, mở lại các ván cũ trong Lịch sử.
* **Chơi khi tắt mạng:** ván được lưu sau mỗi thao tác, app cài được lên màn hình chính.

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

---

## Tài liệu

* 📖 [Hướng dẫn chơi](docs/huong-dan-choi.md)
* 🏛️ [Tổng quan và kiến trúc](design/00_overview_and_architecture.md)
* 🐺 [Danh mục vai trò](design/01_characters.md)
* 📜 [Kịch bản và luật](design/02_scenarios.md)
* ⚙️ [Luật và engine](design/03_game_engine.md)
* 🗺️ [Luồng và màn hình](design/04_flow.md)
* 🗄️ [Lưu trữ](design/05_storage.md)
* 🎨 [Thiết kế UI](design/07_ui.md)
* ☁️ [Triển khai và PWA](design/08_infrastructure.md)
* 📝 [Code style](design/09_code_style.md)
* 🧪 [Kịch bản chạy thử](design/10_test_scenarios.md) và [kết quả](docs/ket-qua-kiem-tra.md)
* 📋 [Changelog](CHANGELOG.md)

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

---

## Công nghệ

<p align="center">
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="TailwindCSS 4" />
  <img src="https://img.shields.io/badge/Zustand-5-443E38?style=for-the-badge&logo=react&logoColor=white" alt="Zustand 5" />
  <img src="https://img.shields.io/badge/Motion-15-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Motion 15" />
  <img src="https://img.shields.io/badge/PWA-offline-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA offline" />
</p>

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

---

## Cài đặt và chạy

### Yêu cầu

* Node.js 20.19 trở lên (nhánh 20), hoặc 22.13 trở lên
* npm

### 1. Tải mã nguồn

```sh
git clone https://github.com/Grizmo2610/WereWolfSupportTool.git
cd WereWolfSupportTool
```

### 2. Chạy bản phát triển

```sh
npm install
npm run dev
```

### 3. Chạy bản build

Dùng bản này để thử chơi khi tắt mạng.

```sh
npm run build
npm run preview
```

Trên điện thoại cần mở app qua HTTPS. Địa chỉ HTTP trong mạng nội bộ không đủ, vì trình duyệt chặn các hàm mã hóa và service worker mà app cần.

### 4. Kiểm tra mã nguồn

```sh
npm run typecheck
npm run lint
```

### Cấu trúc thư mục

```
assets/       logo, mặt sau thẻ, icon, hình role
build/        plugin đọc và kiểm tra content/*.yaml
content/      chữ hiển thị trên app
design/       tài liệu thiết kế
docs/         tài liệu cho người dùng
src/
  core/       luật chơi, TypeScript thuần
  storage/    lưu ván vào IndexedDB, pass
  store/      Zustand, nối giao diện với core
  screens/    các màn hình
  components/ thành phần giao diện
  content/    đọc nội dung và hình role
  styles/     CSS
```

### Sửa nội dung và hình

* `content/ui.yaml`: tên nút, tiêu đề, thông báo.
* `content/roles.yaml`: tên, mô tả, lời dẫn của từng role.
* `content/log.yaml`: các dòng log.
* `assets/roles/<mã_role>.svg`: hình role, tên file trùng với khóa trong `content/roles.yaml`.

Giữ nguyên tên khóa và các chỗ điền như `{name}`. Nội dung được kiểm tra khi chạy `npm run dev` hoặc `npm run build`, sai thì app báo lỗi.

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

---

## Cách chơi

1. **Tạo ván:** chọn chế độ, nhập tên, kéo thả chỗ ngồi, chọn vai trò và luật.
2. **Phát vai trò:** truyền máy cho từng người xem thẻ, hoặc chia bài thật.
3. **Ban đêm:** đọc lời dẫn, chọn người được chỉ trong từng lượt, rồi chốt đêm.
4. **Ban ngày:** đọc phần công bố, bật đồng hồ thảo luận.
5. **Bỏ phiếu:** ghi người bị treo hoặc không treo ai.
6. **Kết thúc:** app báo phe thắng, hiện vai trò của mọi người và lưu ván vào Lịch sử.

Chi tiết từng bước nằm trong [hướng dẫn chơi](docs/huong-dan-choi.md).

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

---

## Roadmap

* [x] Tài liệu thiết kế và luật
* [x] Hai chế độ chơi, đủ 37 vai trò
* [x] Log, hoàn tác, lịch sử ván
* [x] Hiệu ứng, cài lên màn hình chính, chơi khi tắt mạng
* [x] Chạy đủ kịch bản kiểm tra trên trình duyệt
* [ ] Đưa lên Cloudflare Pages
* [ ] Chơi thử trên điện thoại thật

Tiến độ chi tiết nằm trong [ROADMAP.md](ROADMAP.md). Góp ý và lỗi đã biết nằm ở [danh sách issue](https://github.com/Grizmo2610/WereWolfSupportTool/issues).

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

---

## Đóng góp

1. Fork dự án
2. Tạo nhánh mới (`git checkout -b feature/AmazingFeature`)
3. Commit thay đổi (`git commit -m 'Add some AmazingFeature'`)
4. Push nhánh (`git push origin feature/AmazingFeature`)
5. Mở Pull Request

Đọc [AGENTS.md](AGENTS.md) và [code style](design/09_code_style.md) trước khi sửa mã nguồn.

### Người đóng góp

<a href="https://github.com/Grizmo2610/WereWolfSupportTool/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=Grizmo2610/WereWolfSupportTool" alt="Những người đóng góp" />
</a>

---

## Giấy phép

Phát hành theo giấy phép MIT. Xem [LICENSE](LICENSE).

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

---

## Liên hệ

Grizmo2610 - [hoangtuantu893@gmail.com](mailto:hoangtuantu893@gmail.com)

Link dự án: [https://github.com/Grizmo2610/WereWolfSupportTool](https://github.com/Grizmo2610/WereWolfSupportTool)

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

---

## Lời cảm ơn

* Luật chơi Ma Sói / Mafia truyền thống
* Cộng đồng React và Vite
* [Bộ skill hiệu ứng của Emil Kowalski](https://github.com/emilkowalski/skills)

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

---

[contributors-shield]: https://img.shields.io/github/contributors/Grizmo2610/WereWolfSupportTool.svg?style=for-the-badge
[contributors-url]: https://github.com/Grizmo2610/WereWolfSupportTool/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/Grizmo2610/WereWolfSupportTool.svg?style=for-the-badge
[forks-url]: https://github.com/Grizmo2610/WereWolfSupportTool/network/members
[stars-shield]: https://img.shields.io/github/stars/Grizmo2610/WereWolfSupportTool.svg?style=for-the-badge
[stars-url]: https://github.com/Grizmo2610/WereWolfSupportTool/stargazers
[issues-shield]: https://img.shields.io/github/issues/Grizmo2610/WereWolfSupportTool.svg?style=for-the-badge
[issues-url]: https://github.com/Grizmo2610/WereWolfSupportTool/issues
[license-shield]: https://img.shields.io/github/license/Grizmo2610/WereWolfSupportTool.svg?style=for-the-badge
[license-url]: https://github.com/Grizmo2610/WereWolfSupportTool/blob/main/LICENSE
[product-screenshot]: images/screenshot.png
