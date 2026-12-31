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
    <img src="assets/icons/icon-512.png" alt="Logo" width="80" height="80">
  </a>

<h3 align="center">Ma Sói (Werewolf Host Assistant)</h3>

  <p align="center">
    Web app for Werewolf / Mafia: host a face-to-face game offline, or play online in a private room
    <br />
    <a href="design/00_overview_and_architecture.md"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://werewolfsupporttool.pages.dev">View Demo</a>
    &middot;
    <a href="https://github.com/Grizmo2610/WereWolfSupportTool/issues/new?template=bug-report.yml">Report Bug</a>
    &middot;
    <a href="https://github.com/Grizmo2610/WereWolfSupportTool/issues/new?template=feature-request.yml">Request Feature</a>
  </p>
</div>

---

## About The Project

[![Werewolf host dashboard during the night phase][product-screenshot]](https://werewolfsupporttool.pages.dev)

**Ma Sói** replaces the host's notebook in a face-to-face game of Werewolf. The app calls each role in order with narration to read aloud, records what happens at night, and works out who dies and which side wins. The host confirms every step on one shared device, and the game keeps working without a network. Groups who are apart can play online instead: everyone joins a private room from their own device and the server runs the game. The interface is in Vietnamese.

The face-to-face mode runs entirely in the browser. Only online play needs the room server. The project has five main parts:
1. **Game Engine (`/src/core`)**: Pure TypeScript rules that rebuild the state and the log from the same list of events.
2. **React Web App (`/src`)**: Web client built with Vite and Tailwind CSS. Games are saved on the device in IndexedDB.
3. **Room Server (`/server`)**: Cloudflare Worker with one Durable Object per online room. It uses the same rules as the web app.
4. **Text and Artwork (`/content`, `/assets`)**: Role descriptions, narration and labels in YAML, and an SVG illustration for each role.
5. **Design Specifications (`/design`)**: Design documents covering architecture, rules, screens, storage, UI and test scenarios.

### Core Features

* **Two Game Modes**: The app deals the roles and the phone is passed around, or the host deals real cards and assigns roles during night 1.
* **Role Management**: 57 roles for 4 to 24 players, including day-time shots and pardons, night substitution and private role inheritance. Roles with their own rules have a settings button.
* **Private Roles**: On a shared device, players hold their card to reveal it. The host can enable optional player passwords before the deal. On the host's list, cards stay face down until the host taps them.
* **Day & Night Cycles**: Night calls with narration, death announcements, a discussion timer and voting.
* **Log, Undo & History**: Go back one step at a time, read the log by night and day, and reopen finished games.
* **Offline Support**: Every step is saved, and the app can be installed on the home screen.
* **Online Play**: 4 to 24 players join a private room by code or link. The server deals roles, runs the game clock, resolves actions and votes, and sends each player only the chat channels they can read.
* **Cards in the Game**: Online players can open the list of cards in play at any time and read what each one does. The list never shows who holds a card.
* **Guide, Album & Settings**: Read the rules and browse all 57 cards from the home screen. Change sound and motion from the corner button on any screen.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Documentation

Explore the system design and architecture documents:
* 🏛️ [Overview & Architecture](design/00_overview_and_architecture.md)
* 🐺 [Characters & Roles](design/01_characters.md)
* 📜 [Scenarios & Rules](design/02_scenarios.md)
* ⚙️ [Game Engine](design/03_game_engine.md)
* 🗺️ [Flow & Screens](design/04_flow.md)
* 🗄️ [Storage](design/05_storage.md)
* 🎨 [UI/UX Design](design/07_ui.md)
* ☁️ [Infrastructure](design/08_infrastructure.md)
* 📝 [Code Style](design/09_code_style.md)
* 🧪 [Test Scenarios](design/10_test_scenarios.md)
* 🌐 [Online Play](design/11_online.md)
* 📖 [How to Play (Vietnamese)](docs/huong-dan-choi.md)
* 📋 [Changelog](CHANGELOG.md)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Built With

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/TailwindCSS-4-38Bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Zustand-5-443E38?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Motion-15-0055FF?style=for-the-badge" />
  <img src="https://img.shields.io/badge/PWA-Offline-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white" />
</p>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Getting Started & Installation

### Prerequisites

* Node.js 24 or later
* npm

### 1. Clone the Repository

```sh
git clone https://github.com/Grizmo2610/WereWolfSupportTool.git
```

2. Open the project folder

```sh
cd WereWolfSupportTool
```

### 2. Run the Web App

```bash
npm install
npm run dev
```

For a local online room, start `npm run dev:room` in another terminal and open **Chơi online** in the Vite development app. `npm run players -- ROOM_CODE --count 5` fills seats with simulated players, and `npm run players:batch` runs 50 games against the shared rules. Production builds already point to the room server of the live site, set in `.env.production`.

### 3. Build and Try It Offline

```bash
npm run build
npm run preview
```

Open the app once, then turn the network off and reload.

### 4. Install on a Phone

Open [werewolfsupporttool.pages.dev](https://werewolfsupporttool.pages.dev) and add it to the home screen. A plain HTTP address on the local network is not enough, because browsers block the encryption and offline features the app needs.

The Android test APK requires Android 8 or later and Android System WebView 111 or later. Download and install the APK using the [Vietnamese Android installation guide](docs/cai-dat-android.md).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Usage

### Game Flow

1. **Host Setup** — The host picks a mode, enters names, drags players into their seats, then chooses roles and rules.
2. **Dealing Roles** — Players pass the phone to see their cards, or take real cards from the host.
3. **Night Phase** — The host reads the narration and records each role's choice.
4. **Day Phase** — The app shows what to announce and runs the discussion timer.
5. **Voting** — The host records who is eliminated, or that nobody is.
6. **Victory Condition** — Villagers win when all werewolves are gone, and werewolves win when they equal or outnumber the others, though neither side wins while a neutral killer, cult leader or hoodlum is alive. Lovers and neutral roles have their own ways to win.

For online play, open **Chơi online**, create a room and share its code or link. The room host picks the roles, rules and step times. The server then moves the game from step to step.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Roadmap

* [x] System architecture and design documentation
* [x] Game engine with 57 roles
* [x] Both game modes, log, undo and history
* [x] UI animations, home screen install and offline play
* [x] Full test scenario run in the browser
* [x] Deployment to Cloudflare Pages
* [x] First run of the Android test APK on a real phone
* [ ] Full test scenario run on real phones
* [x] Rules guide, card album and settings in the main menu
* [x] Online play on the live site
* [ ] Online play checked on real phones and mobile data (room creation passed over Wi-Fi on the OPPO A53)
* [x] Android APK with online play
* [x] Version 0.2.1 release
* [ ] Version 0.3 scenarios and in-game events
* [ ] English localization, expanded audio, background music, and effects
* [ ] Custom roles, role uploads, and replaceable card artwork

See the [open issues](https://github.com/Grizmo2610/WereWolfSupportTool/issues) for a full list of proposed features and known issues.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Contributing

Use the [GitHub issue forms](https://github.com/Grizmo2610/WereWolfSupportTool/issues/new/choose) for bug reports, feature requests, and new role proposals. Attach editable, original vector SVGs when supplying card artwork. See the [card contribution guide](design/06_new_card.md) for the artwork requirements.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

### Top Contributors:

<a href="https://github.com/Grizmo2610/WereWolfSupportTool/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=Grizmo2610/WereWolfSupportTool" />
</a>

---

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Contact

Grizmo2610 - [hoangtuantu893@gmail.com](mailto:hoangtuantu893@gmail.com)

Project Link: [https://github.com/Grizmo2610/WereWolfSupportTool](https://github.com/Grizmo2610/WereWolfSupportTool)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Acknowledgments

* Classic Werewolf / Mafia party game rules
* React & Vite ecosystem
* [Animation skills by Emil Kowalski](https://github.com/emilkowalski/skills)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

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
