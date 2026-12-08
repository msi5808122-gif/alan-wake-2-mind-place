<div align="center">

# Alan Wake 2: Mind Place — 3D Knowledge Vault & Investigation Engine

**Created by [Pouya Oskueai](https://github.com/msi5808122-gif)**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Launch%203D%20Mind%20Place-d84545?style=for-the-badge&logo=githubpages&logoColor=white)](https://msi5808122-gif.github.io/alen-wake-2-mind-place/)
[![Alan Wake 2 Inspired](https://img.shields.io/badge/Inspired%20by-Alan%20Wake%202-b82b2b?style=for-the-badge)](./README.md)
[![Three.js WebGL](https://img.shields.io/badge/3D%20Engine-Three.js-e89e43?style=for-the-badge&logo=threedotjs&logoColor=white)](./src/scene/MindPlaceEngine.ts)
[![React 19 + TypeScript](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](./package.json)
[![Google Gemini AI](https://img.shields.io/badge/AI%20Engine-Google%20Gemini-8e75b2?style=for-the-badge&logo=googlegemini&logoColor=white)](./server/geminiService.ts)
[![License: MIT](https://img.shields.io/badge/License-MIT-2f855a?style=for-the-badge)](./LICENSE)

> **An interactive 3D study cabin, classified filing cabinet, and AI-powered personal memory palace inspired by the *Mind Place* from *Alan Wake 2*** — built for technical learners, IT engineers, and knowledge architects.

[🚀 Try Live Demo](https://msi5808122-gif.github.io/alen-wake-2-mind-place/) · [🇮🇷 مستندات فارسی (README-fa.md)](./README-fa.md) · [⚡ Quick Start](#-how-to-run-locally-windows-macos--linux) · [🗂️ Filing Cabinet](#-classified-4-drawer-filing-cabinet) · [🤝 Contribute](#-contributing--help-us-make-alan-wake-2-mind-place-even-better)

![Alan Wake 2 Mind Place 3D Room Overview](docs/screenshots/01-mindplace-room.png)

</div>

---

## Table of Contents

- [Why Alan Wake 2: Mind Place?](#-why-alan-wake-2-mind-place)
- [Visual Tour](#-visual-tour)
- [Key Features](#-key-features)
- [Keyboard, Mouse & Room Navigation](#-keyboard-mouse--room-navigation)
- [How to Run Locally (Windows, macOS & Linux)](#-how-to-run-locally-windows-macos--linux)
- [Running Tests & Type Checks](#-running-tests--type-checks)
- [Tech Stack & Architecture](#-tech-stack--architecture)
- [Contributing — Help Us Make Alan Wake 2: Mind Place Even Better!](#-contributing--help-us-make-alan-wake-2-mind-place-even-better)
- [License & Author](#-license--author)

---

## Why Alan Wake 2: Mind Place?

Studying complex certifications and engineering tracks like **Cisco CCNA**, **MikroTik MTCNA**, **Microsoft MCSA**, and **CompTIA Linux+** often leaves your hard-earned knowledge fragmented across isolated Markdown files and cheat sheets.

**Alan Wake 2: Mind Place** transforms your study notes into a living, walkable 3D detective's lodge:
- Every course lives as a leather-bound volume with embossed readable titles on a **domain-categorized 3D walnut bookshelf** (`Networking & Routing`, `Systems & Identity`, `Linux & Security`).
- Key concepts become physical **Polaroids, index cards, and sticky notes** pinned to your textured cork **Case Board** — connected by dynamic **3D red investigation threads** that automatically reveal how protocols and OS mechanics overlap across courses.
- Sensitive credentials, IP subnet plans, configs, and restricted post-mortems live inside a **4-drawer interactive Steel Filing Cabinet** with confidentiality masking and Gemini AI auto-classification.

---

## Visual Tour

### 1. Interactive 3D Case Board & Red-Thread Knowledge Graph
Drag evidence cards directly across the textured cork Case Board, edit notes, switch card styles (`Polaroid`, `Index Card`, `Sticky Note`), and weave red threads between overlapping concepts across certifications.

![Interactive 3D Case Board](docs/screenshots/02-case-board.png)

### 2. Categorized 3D Course Library & Readable Book Spines
Every shelf in the walnut bookcase features brass domain plaques (**Networking & Routing**, **Systems & Identity**, **Linux & Security**) and sharp gold-embossed book spines. Hover to pull volumes out smoothly or click to open their full study dossier.

![Categorized 3D Walnut Course Library](docs/screenshots/03-course-library.png)

### 3. Classified 4-Drawer Filing Cabinet
Click the steel **Filing Cabinet #312** in the 3D cabin (or press `5 Cabinet` / `Filing Cabinet`) to organize special operational files across four drawers:
- **01 · Credentials & Keys** (SSH fingerprints, PSKs, tokens)
- **02 · Topologies & Subnets** (VLAN matrices, IP plans, ASNs)
- **03 · Config & Script Vault** (Cisco IOS, RouterOS, Bash, PowerShell snippets)
- **04 · Classified Investigation** (Post-mortems & special private notes)

Includes **Confidential Content Redaction** (`Reveal Confidential Content`), search filtering, full CRUD editing, and one-click **AI Classify Record** via Gemini.

![Classified 4-Drawer Filing Cabinet](docs/screenshots/06-filing-cabinet.png)

### 4. Course Library & Categories Catalog
Browse, filter, add, and re-categorize every course volume across domain shelves in a structured modal catalog.

![Course Library & Categories Catalog](docs/screenshots/07-library-catalog.png)

### 5. Split-Pane Dossier Reader & Multi-Vendor CLI Lab Sandbox
Read and edit bilingual Markdown notes (**English LTR** & **Persian RTL** via `dir="auto"`), jump across linked cross-course chapters, and practice commands directly inside the embedded CLI simulator (**Cisco IOS**, **MikroTik RouterOS**, **Windows PowerShell**, and **Linux Bash**).

![Dossier Reader and CLI Lab](docs/screenshots/04-reader-cli-lab.png)

### 6. Semantic Search, AI Categorization & Cross-Course Linking
Search any concept (with fuzzy alias normalization such as `mtcan -> MTCNA`) to illuminate matching cards and red threads in 3D space, run **AI Synthesize**, **AI Deep Bridge**, or **Auto-Link Courses on Board**.

![Search and Knowledge Graph Retrieval](docs/screenshots/05-search-knowledge-graph.png)

### 7. Detective Investigation Desk
Zoom freely down to the investigator's desk featuring a leather blotter, active case dossiers, brass magnifying glass, cassette dictaphone, coffee mugs, rotary phone, and banker's lamp.

![Detective Desk Close-Up](docs/screenshots/08-detective-desk.png)

---

## Key Features

- **Atmospheric 3D Lodge Cabin (`Three.js`)**: Procedural wood plank flooring, vertical cedar paneling, warm/cool chiaroscuro lighting, textured cork Case Board, steel filing cabinet (`#312`) with spinning fan and sliding top drawer, archive boxes, magnifying glass, cassette recorder, banker's lamp, ceiling fan, and floating dust particles.
- **Smooth Unrestricted Zoom & Full-Room Exploration**:
  - Zoom smoothly right down to `0.25m` (`Mouse Wheel`, `Zoom In` / `Zoom Out` buttons, or `Q` / `E` keys) to inspect book spines, corkboard cards, desk dossiers, or cabinet labels up close.
  - Walk freely anywhere inside the cabin with **`WASD`** or **Arrow Keys**, double-click any 3D surface to glide toward it, or jump with presets (`1 Room`, `2 Case Board`, `3 Library`, `4 Desk`, `5 Cabinet`).
- **Organized Library Taxonomy & Filing Cabinet**:
  - Shelves categorized into `NETWORKING & ROUTING`, `SYSTEMS & IDENTITY`, `LINUX & SECURITY` (plus custom categories via `Catalog`).
  - Dedicated **4-Drawer Classified Filing Cabinet** with redaction masks and Gemini AI drawer classification (`/api/ai/classify-cabinet`).
- **Preloaded IT Certification Curriculum**:
  - **CCNA 200-301** (VLANs, 802.1Q, STP, OSPF, ACLs/NAT, Subnetting)
  - **MikroTik MTCNA** (Bridge VLAN Filtering, Stateful Firewall/FastTrack, Recursive Failover & OSPF v7, VPN)
  - **Microsoft MCSA** (Active Directory & FSMO, AD-Integrated DNS/DHCP, GPO & WinRM, Storage Spaces & NTFS)
  - **CompTIA Linux+** (systemd, LXC/Docker, Netfilter/iptables, LVM, SELinux/SSH)
- **Automatic Cross-Course Concept Graph + Gemini AI**: Deterministic concept linking (`CCNA ↔ MTCNA ↔ MCSA ↔ Linux+`) offline, plus server-side **Google Gemini AI** endpoints for categorization, synthesis, semantic bridges, and cabinet record classification.
- **Bilingual Support & Local Persistence**: Full English/Persian (`dir="auto"`) Markdown notes, automatic `localStorage` persistence with backward-compatible schema migration, JSON vault export, and procedural cabin rain audio + SFX.

---

## Keyboard, Mouse & Room Navigation

| Control | Action |
| :--- | :--- |
| **`1` – `5` Buttons** | Jump smoothly to `Room`, `Case Board`, `Library`, `Desk`, or `Cabinet` |
| **`W` `A` `S` `D` / `Arrow Keys`** | Walk camera freely around every corner of the 3D room |
| **`Mouse Wheel` / `Q` & `E` / `Zoom` Icons** | Smoothly zoom in and out (`0.25m` – `7.8m`) without getting stuck |
| **Left-Drag on Empty Space** | Orbit camera freely |
| **Right-Drag on Canvas** | Pan view smoothly across bookshelves, walls, and furniture |
| **Double-Click 3D Surface** | Smoothly focus camera toward the clicked point |
| **Drag Card on Case Board** | Reposition pinned evidence cards in real time (red threads follow dynamically) |
| **Click Book / Card / Cabinet** | Open Dossier Reader, Pin Drawer, or Classified Filing Cabinet |
| **`H` Key** | Hide or show the bottom navigation dock |

---

## Live Demo (GitHub Pages — Zero Setup)

Try the full interactive 3D Mind Place directly in your browser without installing anything:

**[Launch Live Demo → `https://msi5808122-gif.github.io/alen-wake-2-mind-place/`](https://msi5808122-gif.github.io/alen-wake-2-mind-place/)**

> In the GitHub Pages Live Demo, the entire 3D cabin, Case Board, Bookshelf, Filing Cabinet (with custom passcode lock), Task Pad, CLI Sandbox, and offline Knowledge Graph engine run 100% in your browser (`localStorage`). For live Google Gemini AI server endpoints, run locally with `GEMINI_API_KEY`.

### Enabling Auto-Deploy on Your GitHub Repository / Fork
This repository includes `.github/workflows/deploy-pages.yml` configured with dynamic subpath building:
1. Push your code to the `main` branch (`msi5808122-gif/alen-wake-2-mind-place` or your fork).
2. On GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. GitHub automatically runs type-checks, unit tests, builds `dist/` with the matching repo base path, and publishes the Live Demo! *(Note: If you rename the repo from `alen-wake-2-mind-place` to `alan-wake-2-mind-place` in GitHub Settings, the workflow automatically updates the subpath.)*

---

## How to Run Locally (Windows, macOS & Linux)

### Prerequisites

1. **Node.js 22+ (LTS recommended)** — [Download from nodejs.org](https://nodejs.org/)
   ```bash
   node -v
   npm -v
   ```
2. **Git** — [Download from git-scm.com](https://git-scm.com/)
3. *(Optional, for AI features)* A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/).
   > The 3D room, Case Board, Bookshelf, Filing Cabinet, CLI lab sandbox, local concept search, and deterministic cross-course linking all work **100% offline without an API key**. Only **AI Categorize & Link**, **AI Synthesize**, **AI Deep Bridge**, and **AI Classify Record** require `GEMINI_API_KEY`.

### Windows Setup (PowerShell or Command Prompt)

```powershell
# 1. Clone the repository
git clone https://github.com/msi5808122-gif/alen-wake-2-mind-place.git
cd alen-wake-2-mind-place

# 2. Install dependencies
npm install

# 3. Create your environment file from the template
Copy-Item .env.example .env
```

Open `.env` (`notepad .env`) and optionally add your Gemini API key:

```env
GEMINI_API_KEY="your_real_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

Start the app in development mode:

```powershell
npm run dev
```

Or build and run in production mode:

```powershell
npm run build
$env:NODE_ENV="production"
npm start
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

> **Windows Tip**: If PowerShell restricts running `npm.ps1`, either use **Command Prompt (`cmd.exe`)** or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell.

### macOS & Linux Setup (Bash / Zsh)

```bash
# 1. Clone the repository
git clone https://github.com/msi5808122-gif/alen-wake-2-mind-place.git
cd alen-wake-2-mind-place

# 2. Install dependencies
npm install

# 3. Create .env and set GEMINI_API_KEY (optional for offline mode)
cp .env.example .env

# 4. Run development server
npm run dev
```

For production on macOS/Linux:

```bash
npm run build
NODE_ENV=production npm start
```

---

## Running Tests & Type Checks

```bash
# Run unit tests for the knowledge graph, cabinet search, and cross-course linker
npx tsx --test src/engine/knowledgeGraph.test.ts

# Run TypeScript static type-check
npm run lint
```

---

## Tech Stack & Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Three.js (`OrbitControls`, `RoomEnvironment`, procedural canvas textures), Lucide React
- **Backend**: Node.js, Express, `@google/genai` (server-side Gemini API proxy routes under `/api/ai/*`)
- **Testing & Build**: Vite 8, `tsx`, Node built-in test runner (`node:test`)

```text
├── docs/screenshots/          # 8 verified documentation screenshots
├── public/                    # robots.txt and sitemap.xml for SEO
├── server/
│   └── geminiService.ts       # Server-side Gemini categorization, synthesis, deep bridges & cabinet AI
├── server.ts                  # Express server & Vite middleware entry point
├── src/
│   ├── components/            # FilingCabinetModal, LibraryCatalogModal, BookReaderModal, PinDossierDrawer, etc.
│   ├── data/seedVault.ts      # Built-in CCNA, MTCNA, MCSA, Linux+ courses + 5 classified cabinet records
│   ├── engine/                # Knowledge graph, cross-course linker, CLI lab simulator, unit tests
│   ├── scene/                 # Three.js MindPlaceEngine, lodge furniture, crisp procedural textures, WebAudio SFX
│   ├── types/mindplace.ts     # Shared TypeScript domain interfaces
│   └── App.tsx                # Application shell and state persistence
├── LICENSE                    # MIT License (Pouya Oskueai)
└── .env.example               # Environment variable template
```

---

## Contributing — Help Us Make Alan Wake 2: Mind Place Even Better!

**We warmly welcome contributions from developers, 3D artists, designers, cybersecurity engineers, and IT students!** Whether you fix a bug, add a new certification pack, or upgrade 3D props and shaders, your Pull Request will help grow this open-source project for everyone.

### Ideas for Contributors
- **New Course Packs**: Cisco CCNP ENCOR, MikroTik MTCRE, CompTIA Security+, Kubernetes (CKA), AWS Solutions Architect, or Python.
- **3D Lodge & Shader Upgrades**: Animated drawer slides on click, interactive cassette audio playback on the desk dictaphone, volumetric fog/rain outside the window, custom GLSL shaders.
- **Cloud / Database Sync**: Optional PostgreSQL, SQLite, Firebase, or local Obsidian Markdown vault sync.
- **Expanded CLI Simulator**: Stateful multi-device packet tracing and router/switch topology labs.

### Pull Request Workflow
1. **Fork** the repository and give it a **Star** if you find it useful!
2. Create your feature branch (`git checkout -b feature/awesome-upgrade`).
3. Verify your changes pass `npm run lint`, `npm run build`, and `npx tsx --test src/engine/knowledgeGraph.test.ts`.
4. **Commit** (`git commit -m "Add: describe your improvement"`), **Push**, and open a **Pull Request**.

---

## License & Author

- **Created & Architected by**: **Pouya Oskueai**
- **License**: [MIT License](./LICENSE)

**Recommended GitHub Repository Topics** *(for repository discovery)*:
`alan-wake-2` · `mind-place` · `threejs` · `knowledge-graph` · `memory-palace` · `3d-study-room` · `filing-cabinet` · `ccna` · `mtcna` · `mcsa` · `linux-plus` · `gemini-ai` · `react` · `typescript` · `pouya-oskueai`
