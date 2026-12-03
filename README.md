# 🌌 Planetarious

### ✨ An open, interactive web planetarium for exploring the sky

[![🌐 Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Planetarious-38bdf8?style=for-the-badge)](https://bloxdworld-code.github.io/Planetarious/)
[![⚙️ Built with Vite](https://img.shields.io/badge/⚙️_Built_with-Vite-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![🔵 TypeScript](https://img.shields.io/badge/🔵_TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

Planetarious is a full-screen, interactive sky map that turns your browser into a virtual observatory. 🪐 Explore stars, constellations, planets, and the Sun and Moon while traveling through time or changing your observer location.

---

## 🚀 Live Experience

### 🌐 **[Open Planetarious](https://bloxdworld-code.github.io/Planetarious/)**

No telescope required — just open the page and look up! 🔭

---

## 🧭 Features

- 🌠 **4,500 generated background stars** plus named star positions
- ⭐ **Named star inspection** with magnitude, azimuth, and altitude
- 🛰️ **Solar-system objects**: Sun, Moon, Mercury, Venus, Mars, Jupiter, and Saturn
- 🔗 **Constellation lines** for Orion, Ursa Major, Cassiopeia, Cygnus, and seasonal triangles
- 🧭 **Azimuth / altitude grid** with adaptive scale labels
- 🗺️ **Stereographic sky projection** focused on your chosen view
- 📍 **Custom latitude and longitude** settings
- 📡 **Browser geolocation support** for an instant local sky
- 🕰️ **Interactive time controls** for past, present, and future views
- 🔍 **Mouse-wheel, hold-button, and pinch zoom**
- 🖱️ **Drag-to-pan** navigation
- ☀️ **Dynamic atmosphere and daylight rendering**
- 🏷️ **Optional labels, constellation lines, grid, and atmosphere**
- 🪐 **Saturn ring rendering** at closer zoom levels
- 📱 **Responsive canvas interface** for desktop and touch devices

---

## 🎮 How to Use

| Action | Control |
|---|---|
| 🖱️ Explore the sky | Drag the canvas |
| 🔍 Zoom in or out | Use `+` / `−`, the scroll wheel, or pinch gestures |
| 🔄 Reset zoom | Click **1x** |
| 🏷️ Inspect an object | Click a star or planet |
| ⏸️ Pause time | Click **Pause / Play** |
| ⏪ Move backward | Click `<<` |
| ⏩ Move forward | Click `>>` |
| 🕒 Return to the present | Click **Now** |
| 📍 Set an observing location | Enter latitude and longitude |
| 📡 Use your current location | Click **GPS** |
| 🌌 Toggle displays | Use the Grid, Constellations, Labels, and Atmosphere buttons |

---

## 🛠️ Technology

- **🟦 TypeScript** — astronomy calculations and application logic
- **🎨 HTML Canvas** — real-time sky rendering
- **💅 CSS** — responsive controls and polished HUD
- **⚡ Vite** — development server and production builds
- **🚀 GitHub Actions** — automated GitHub Pages deployment

The project deliberately uses lightweight, client-side calculations and generated star data instead of a large external catalog dependency. 🌍

---

## 🧪 Getting Started

### ✅ Prerequisites

- Node.js 20 or newer
- npm

### 📦 Install

```bash
npm install
```

### 💻 Start the development server

```bash
npm run dev
```

Vite will print a local address, usually:

```text
http://localhost:5173
```

### 🏗️ Create a production build

```bash
npm run build
```

The optimized static site is written to the `dist/` directory. 📁

### 👀 Preview the build

```bash
npm run preview
```

---

## 📂 Project Structure

```text
Planetarious/
├── .github/workflows/deploy.yml  # 🚀 GitHub Pages deployment
├── src/
│   ├── astro.ts                  # 🧮 Astronomy and projection math
│   ├── catalog.ts                # ⭐ Stars and constellation data
│   ├── main.ts                   # 🎮 Rendering and interaction
│   └── style.css                 # 🎨 Interface styling
├── index.html                    # 🏠 Page and HUD structure
├── package.json                  # 📦 Scripts and dependencies
├── tsconfig.json                 # 🟦 TypeScript configuration
└── vite.config.ts                # ⚡ Vite build configuration
```

---

## 🔭 Astronomy Implementation

Planetarious includes:

- 📅 Julian-date conversion
- 🌍 Local sidereal time calculations
- 🔄 Right ascension / declination to altitude / azimuth conversion
- 🗺️ Stereographic projection for the sky canvas
- 🪐 Low-precision orbital calculations for the Moon and naked-eye planets
- 🌅 Daylight and horizon rendering

> The orbital models are intended for an engaging, educational visual experience rather than high-precision scientific surveying. 🧑‍🔬

---

## 🌐 Deployment

Every push to `main` automatically:

1. 📥 Checks out the repository
2. 🟢 Installs Node.js 20
3. 📦 Installs npm dependencies
4. 🧪 Typechecks and builds the app
5. 📤 Uploads the `dist` directory
6. 🚀 Publishes it to GitHub Pages

Deployment can also be started manually with **Run workflow** in the GitHub Actions tab. ✅

---

## 🤝 Contributing

Contributions are always welcome! 💖

1. 🍴 Fork the repository
2. 🌿 Create a feature branch
3. ✨ Make your changes
4. 🧪 Run `npm run build`
5. 📬 Open a pull request

Ideas, bug reports, design improvements, and astronomy enhancements are all appreciated. 🌟

---

## 🧭 Future Ideas

- 🌙 Moon phase details
- 🧭 Compass and viewing-direction helpers
- 🌌 Deep-sky object catalog
- 🔎 Search for named stars and objects
- 🌠 Meteor shower timelines
- 🌗 More advanced twilight and atmospheric effects
- 🌍 Additional observational locations
- 📸 Screenshot and sharing tools

---

## 📜 License

No license has been specified for this repository yet. Please check with the repository owner before reusing or distributing the project. ⚖️

---

<p align="center">
  <strong>🌌 Look up. Explore the sky. Discover Planetarious. ✨</strong>
</p>
