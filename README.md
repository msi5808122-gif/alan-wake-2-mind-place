# Mind Place — 3D Spatial Investigation & Knowledge Engine

> **An interactive 3D study room and personal memory palace inspired by the *Mind Place* from *Alan Wake 2*** — built with React, TypeScript, Three.js, Express, and Google Gemini AI.

[🇮🇷 مطالعه مستندات به زبان فارسی (README-fa.md)](./README-fa.md)

![Mind Place 3D Room Overview](docs/screenshots/01-mindplace-room.png)

---

## Why Mind Place?

Studying complex technical subjects like **Cisco CCNA**, **MikroTik MTCNA**, **Microsoft MCSA**, and **CompTIA Linux+** often leaves notes scattered across disconnected text files. **Mind Place** turns your notes into a walkable 3D detective's cabin where every course lives as a leather-bound dossier on your bookshelf and every key concept becomes a physical Polaroid, index card, or sticky note pinned to your **Case Board**—connected by 3D red threads that automatically reveal how protocols and systems relate across courses.

---

## Visual Tour

### Interactive 3D Case Board & Red-Thread Knowledge Graph
Drag evidence cards directly across the board, inspect or edit notes, change card styles (`Polaroid`, `Index Card`, `Sticky Note`), and weave red threads between overlapping concepts across different certifications.

![Interactive 3D Case Board](docs/screenshots/02-case-board.png)

### Course Library & 3D Bookshelf
Pull out leather-bound course volumes directly from the walnut bookshelf to open the full split-pane study dossier.

![3D Walnut Course Library](docs/screenshots/03-course-library.png)

### Split-Pane Dossier Reader & Multi-Vendor CLI Lab Sandbox
Read and edit bilingual Markdown notes (English & Persian RTL/LTR), jump across related cross-course chapters, and practice commands in the embedded interactive CLI simulator (**Cisco IOS**, **MikroTik RouterOS**, **Windows PowerShell**, and **Linux Bash**).

![Dossier Reader and CLI Lab](docs/screenshots/04-reader-cli-lab.png)

### AI-Powered Categorization, Semantic Search & Cross-Course Linking
Search concepts (including course aliases like `mtcan -> MTCNA`) to illuminate matching cards and red threads in 3D space, run **AI Synthesize** or **AI Deep Bridge** via Gemini, or click **AI Categorize & Link** when saving new notes.

![Search and Knowledge Graph Retrieval](docs/screenshots/05-search-knowledge-graph.png)

---

## Key Features

- **Atmospheric 3D Lodge Cabin (`Three.js`)**: Custom procedural wood plank textures, vertical cedar walls, warm/cool chiaroscuro lighting rig, banker's lamp, filing cabinet, archive boxes (`312`), ceiling fan, armchair, and dust motes.
- **Direct 3D Interaction**:
  - Camera presets (`1 Room`, `2 Case Board`, `3 Library`, `4 Desk`) plus smooth `OrbitControls`.
  - Drag and reposition pinned evidence cards directly on the Case Board.
  - Hover and click 3D books on the library shelf to pull them out and open their dossiers.
- **Preloaded IT Certification Curriculum**:
  - **CCNA 200-301** (VLANs, 802.1Q, STP, OSPF, ACLs/NAT, Subnetting)
  - **MikroTik MTCNA** (Bridge VLAN Filtering, Stateful Firewall/FastTrack, Recursive Failover & OSPF v7, VPN)
  - **Microsoft MCSA** (Active Directory & FSMO, AD-Integrated DNS/DHCP, GPO & WinRM, Storage Spaces & NTFS)
  - **CompTIA Linux+** (systemd, LXC/Docker, Netfilter/iptables, LVM, SELinux/SSH)
- **Automatic Cross-Course Concept Graph**: Deterministic concept normalization and bridge discovery (`CCNA ↔ MTCNA ↔ MCSA ↔ Linux+`) plus optional **Google Gemini AI** server-side semantic synthesis, note auto-categorization, and deep cross-course discovery.
- **Bilingual Support & Local Persistence**: Full English/Persian (`dir="auto"`) Markdown support, automatic `localStorage` saving, JSON vault export, and procedural ambient cabin audio + tactile SFX.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Three.js (`OrbitControls`, `RoomEnvironment`, procedural canvas textures), Lucide Icons
- **Backend**: Node.js, Express, `@google/genai` (server-side Gemini API proxy routes)
- **Testing & Tooling**: Vite 8, `tsx`, Node built-in test runner (`node:test`)

---

## How to Run Locally (Windows, macOS & Linux)

### Prerequisites

1. **Node.js 22+ (LTS recommended)** — [Download from nodejs.org](https://nodejs.org/)
   - Verify installation:
     ```bash
     node -v
     npm -v
     ```
2. **Git** — [Download from git-scm.com](https://git-scm.com/)
3. *(Optional, for AI features)* A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/).
   > Note: The 3D room, Case Board, note storage, CLI lab sandbox, local concept search, and deterministic cross-course linking all work **offline without an API key**. Only **AI Categorize & Link**, **AI Synthesize**, and **AI Deep Bridge** require `GEMINI_API_KEY`.

---

### 1. Windows Setup (PowerShell or Command Prompt)

Open **PowerShell** (or **Windows Terminal** / **CMD**) and run:

```powershell
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# 2. Install dependencies
npm install

# 3. Create your environment file from the template
Copy-Item .env.example .env
```

Now open `.env` in Notepad (`notepad .env`) and replace `MY_GEMINI_API_KEY` with your actual Gemini API key:

```env
GEMINI_API_KEY="your_real_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

*(Alternatively, set it for the current PowerShell session only without editing `.env`:)*

```powershell
$env:GEMINI_API_KEY="your_real_gemini_api_key_here"
```

Start the development server:

```powershell
npm run dev
```

Or build and run in production mode:

```powershell
npm run build
$env:NODE_ENV="production"
npm start
```

Open your browser and go to: **[http://localhost:3000](http://localhost:3000)**

> **Windows Tip**: If PowerShell blocks script execution (`npm.ps1 cannot be loaded because running scripts is disabled`), either use **Command Prompt (`cmd.exe`)** or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell.

---

### 2. macOS & Linux Setup (Bash / Zsh)

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# 2. Install dependencies
npm install

# 3. Create .env and add your Gemini API key (optional for offline mode)
cp .env.example .env
# Edit .env and set GEMINI_API_KEY="your_real_gemini_api_key_here"

# 4. Start the development server
npm run dev
```

For a production build on macOS/Linux:

```bash
npm run build
NODE_ENV=production npm start
```

Then open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

### 3. Running Tests & Type Checks

```bash
# Run unit tests for the knowledge graph & cross-course linker
npx tsx --test src/engine/knowledgeGraph.test.ts

# Run TypeScript static check
npm run lint
```

---

## Keyboard & Interaction Shortcuts

- **`1` – `4` Buttons**: Switch between `Room`, `Case Board`, `Library`, and `Desk` camera views
- **Drag on Empty Canvas**: Orbit camera freely around the cabin
- **Drag on a Case Board Card**: Reposition the card on the corkboard in real time (red threads follow dynamically)
- **Click a Card or Book Spine**: Open Pin Dossier Drawer or Course Book Reader
- **`H` Key**: Toggle bottom navigation dock visibility

---

## Contributing — Help Us Make Mind Place Better!

**We warmly welcome contributions from developers, 3D artists, designers, and IT students!** Whether you want to fix a small bug, expand the study curriculum, or add new 3D interactions, we would be thrilled to collaborate with you.

### Ideas for Contributions

- **New Course Packs**: Add curated study modules and CLI commands for **CompTIA Security+**, **AWS / Azure**, **MikroTik MTCRE**, **CCNP ENCOR**, **Kubernetes**, or **Python**.
- **3D Scene & Shader Upgrades**: Improve cabin props, add interactive desk items (opening folders on the table, clickable cassette recorder/radio), custom GLSL shaders, or WebGL2 post-processing.
- **Persistent Backend & Sync**: Add SQLite / PostgreSQL / Firebase / Obsidian Markdown folder sync as an alternative to browser `localStorage`.
- **CLI Lab Enhancements**: Expand simulated Cisco IOS, RouterOS, PowerShell, and Linux commands with stateful topology scenarios.
- **UI/UX & Accessibility**: Improve mobile touch controls, keyboard navigation, and bilingual typography.

### How to Contribute

1. **Fork** this repository.
2. Create a feature branch (`git checkout -b feature/my-awesome-feature`).
3. Make your changes and verify `npm run lint`, `npm run build`, and `npx tsx --test src/engine/knowledgeGraph.test.ts`.
4. **Commit** your changes (`git commit -m "Add: describe your improvement"`).
5. **Push** to your fork (`git push origin feature/my-awesome-feature`) and open a **Pull Request**.

Have an idea or found a bug? Feel free to open a **GitHub Issue** — every contribution, big or small, helps make this project more complete!

---

## Project Structure

```text
├── docs/screenshots/          # Documentation screenshots
├── server/
│   └── geminiService.ts       # Server-side Google Gemini integration
├── server.ts                  # Express server & Vite middleware entry point
├── src/
│   ├── components/            # Modals, Case Board drawer, Search & Graph panel, Markdown renderer
│   ├── data/seedVault.ts      # Built-in CCNA, MTCNA, MCSA, and Linux+ curriculum
│   ├── engine/                # Knowledge graph, cross-course linker, CLI lab simulator, unit tests
│   ├── scene/                 # Three.js Mind Place engine, furniture, procedural textures, audio
│   ├── types/mindplace.ts     # Shared TypeScript interfaces
│   └── App.tsx                # Application shell and state management
└── .env.example               # Environment variable template
```
