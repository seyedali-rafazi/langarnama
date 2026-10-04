<div align="center">

# Langarnama (لنگرنما)

**Interactive real-time maritime surveillance, vessel tracking, and nautical GIS platform**

Live AIS vessel telemetry, high-frequency maritime dead reckoning, tactical drawing tools, and layered nautical data — built with React 19, MapLibre GL, deck.gl, and FastAPI.

[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)](https://vitejs.dev/)
[![MapLibre GL](https://img.shields.io/badge/MapLibre%20GL-4.7+-396ebd?logo=maplibre&logoColor=white)](https://maplibre.org/)
[![deck.gl](https://img.shields.io/badge/deck.gl-9-29323c)](https://deck.gl/)
[![MUI](https://img.shields.io/badge/MUI-7-007fff?logo=mui&logoColor=white)](https://mui.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776ab?logo=python&logoColor=white)](https://www.python.org/)

</div>

---

## 🌐 Live Demo & Endpoints

- **Live Web Application:** [https://www.langarnama.ir/](https://www.langarnama.ir/)
- **Live API Base:** [https://www.langarnama.ir/api/v1](https://www.langarnama.ir/api/v1)
- **Interactive Swagger Docs:** [https://langarnama-backend-9vy7.onrender.com/docs](https://langarnama-backend-9vy7.onrender.com/docs)
- **ReDoc Documentation:** [https://langarnama-backend-9vy7.onrender.com/redoc](https://langarnama-backend-9vy7.onrender.com/redoc)

---

## Overview

**Langarnama** ("Anchor Chronicle") is a dark-themed maritime intelligence and vessel tracking application centered on strategic Middle Eastern and Iranian waters — the Persian Gulf, Strait of Hormuz, Gulf of Oman, and the Caspian Sea.

The platform visualizes live commercial, industrial, and passenger maritime fleets with vessel-type classification, alongside major commercial seaports and coastal maritime stations (VTS, AIS base stations, lighthouses, and coastal radar).

### Key Architectural Highlights

- 🚢 **Live AIS Ingestion & Streaming**: Streams live maritime AIS position reports and vessel static data via **AISStream.io** WebSocket into an async **FastAPI** backend with zero-latency in-memory spatial indexing.
- ⚡ **High-Frequency Dead Reckoning (~20 Hz)**: Smooth client-side interpolation advances vessels along their Course Over Ground (COG) and Speed Over Ground (SOG) using spherical haversine math.
- 🛡️ **Offline & Resilient Fallback**: Gracefully operates with a rich baseline dataset of Persian Gulf and Caspian vessels when disconnected from upstream feeds.
- 🗺️ **100% Token-Free Basemaps**: Fully functional out of the box with zero external API key requirements (Balad, Carto Dark Matter, Carto Voyager, Carto Positron, and Esri Satellite).
- 🚀 **Virtualized Fleet Performance**: High-density fleet views (`/ship`) and multi-layer sidebars powered by `@tanstack/react-virtual` maintaining smooth 60 FPS under thousands of active vessels.
- 📐 **Tactical Drawing & Nautical Measurements**: Comprehensive on-map GIS toolkit featuring geodesic distance rulers, UTM/coordinate navigators, image draping, and regional PNG capture.

---

## Vessel Types & Color Coding

Every vessel is categorized and color-coded across all map layers, badges, tables, and detail pages:

| Indicator | Ship Type | Description & Notable Examples |
|:---:|:---|:---|
| 🔴 **Red** | **Oil Tanker** | VLCC, crude, and chemical/product carriers out of Kharg Island & Assaluyeh |
| 🟠 **Orange** | **Cargo / Container** | Container ships, bulk carriers, and general cargo lines (IRISL, Caspian lines) |
| 🟢 **Green** | **Fishing Vessel** | Commercial trawlers and traditional dhows across Hormozgan, Bushehr, Chabahar |
| 🔵 **Blue** | **Passenger / Ferry** | High-speed ferries and passenger liners connecting Kish, Qeshm, Dubai, and Bandar Abbas |
| 🟡 **Yellow** | **Tug / Support** | Harbor tugboats, offshore supply vessels (OSVs), and pilot crafts |
| ⚪ **Slate** | **Naval / Patrol** | Coast guard, maritime border patrol, and naval defense vessels |

---

## Features

### 🗺️ Map & Visualization Engine

- **5 Token-Free Basemap Styles**:
  - **Dark Matter** (default dark aesthetic via Carto basemaps)
  - **Voyager Streets** (daytime street and navigational topology)
  - **Positron Light** (clean, high-contrast light cartography)
  - **Satellite Imagery** (high-resolution global raster satellite via Esri World Imagery)
  - **Balad** (Iranian local vector basemap via `tiles.raah.ir`)
- **deck.gl 9 WebGL Layering**:
  - `IconLayer`: Heading-rotated, color-coded vessel icons with dynamic sizing (16–64 px)
  - `PathLayer`: Historical voyage wake breadcrumbs colored to match vessel type
  - `ScatterplotLayer`: High-density harbor and station circular nodes
  - `TextLayer`: Optional dynamic vessel name and speed labels
- **Interactive Nautical Controls**:
  - Fly-home preset focused on Persian Gulf & Strait of Hormuz
  - 2D flat view enforcer (prevents map tilt disorientation during tactical work)
  - Compass reset, zoom controls, and fullscreen mode
  - IP-based geolocation (`LocateUser`)
  - Live cursor coordinates display (Lat/Lon) with click-to-copy pick tool
  - Viewport vessel counter badge showing active vessels within current camera bounds

### 🎨 Tactical Drawing Tools

| Tool | Capability |
|---|---|
| 📍 **Marker** | Place customized pins with selectable glyphs (star, circle, square), custom colors, and opacity |
| 📏 **Polyline** | Draw multi-point track lines with real-time length measurements |
| ✏️ **Free Draw** | Freehand sketch on the maritime chart with adjustable brush stroke and color |
| 🔲 **Rectangle** | Drag-to-box area selection with resize and reposition controls |
| 🔷 **Polygon** | Multi-point custom maritime boundary with automatic area calculation |
| ⭕ **Circle** | Radius-based perimeter indicator (in kilometers) from center coordinate |
| ✖️ **Intersection** | Automatic detection and marking of intersection points between drawn lines |

### 🛠️ Geospatial Utilities

| Utility | Capability |
|---|---|
| 🧭 **Go To** | Precision navigation by **Lat/Lon** or **UTM** coordinates (Zone, Hemisphere, Easting, Northing) |
| 📐 **Geodesic Ruler** | Multi-segment nautical distance measurement tool displaying per-segment and cumulative km |
| 🖼️ **Image Overlay** | Georeferenced raster chart draping (JPG/PNG) with scale, rotation, and opacity control |
| 📸 **Capture Area** | Drag-select region of interest and export high-resolution chart capture as PNG |

### 📋 Fleet Directories & Detail Pages

- **Fleet Overview (`/ship`)**: Searchable, filterable directory with virtualized rendering via `@tanstack/react-virtual`. Filter by vessel type, operator, and speed range.
- **Ship Detail (`/ship/:id`)**: Comprehensive vessel particulars: MMSI, IMO, Call Sign, Length Overall (LOA), Beam, Draft, Course Over Ground (COG), Speed Over Ground (SOG), destination, and live ETA calculation with *View on Map* instant navigation.
- **Layers Drawer (`/` sidebar)**: Hierarchical toggling of whole categories (Vessels, Ports, Stations) or individual entities with integrated search and focal zoom.

---

## 🏗️ Architecture & Data Flow

```
┌────────────────────────────────────────────────────────┐
│               AISStream.io WebSocket Feed             │
│            (wss://stream.aisstream.io/v0/stream)       │
└───────────────────────────┬────────────────────────────┘
                            │ Raw AIS NMEA Decoded Packets
                            ▼
┌────────────────────────────────────────────────────────┐
│               Langarnama FastAPI Backend               │
│  - AIS Message Ingestion Worker                        │
│  - Vessel Deduplication & Coordinate Normalization     │
│  - In-Memory Spatial Cache & Wake History Buffer       │
│  - REST API & Dynamic Bounding-Box WebSocket Server    │
└─────────────┬────────────────────────────┬─────────────┘
              │ WebSocket Stream           │ REST /api/v1
              ▼                            ▼
┌────────────────────────────────────────────────────────┐
│               Langarnama React 19 Client               │
│  - LiveShipContext (Dual-channel Motion & Fleet State) │
│  - Haversine Motion Interpolator (~20 Hz)              │
│  - MapLibre GL 4.7 + deck.gl 9 Hardware Rendering      │
│  - Virtualized UI Views (@tanstack/react-virtual)      │
└────────────────────────────────────────────────────────┘
```

---

## 💻 Tech Stack

| Domain | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | [React 19](https://react.dev/) + [TypeScript 5](https://www.typescriptlang.org/) | Core client-side architecture |
| **Bundler & Tooling** | [Vite 5](https://vitejs.dev/) | Development server with instant HMR and rollup production builds |
| **Mapping Engine** | [MapLibre GL JS](https://maplibre.org/) + [react-map-gl](https://visgl.github.io/react-map-gl/) | High-performance WebGL vector basemap rendering |
| **Geospatial Overlays** | [deck.gl 9](https://deck.gl/) | GPU-accelerated vessel, station, and trajectory wake rendering |
| **UI Design System** | [Material UI 7](https://mui.com/) + Emotion | Dark-mode maritime component system |
| **State Management** | [Redux Toolkit](https://redux-toolkit.js.org/) | Map style, draw tool, and UI settings state |
| **Data Fetching** | [TanStack React Query 5](https://tanstack.com/query) | Server state synchronization, caching, and polling fallbacks |
| **List Virtualization** | [TanStack Virtual 3](https://tanstack.com/virtual) | 60 FPS virtualized scrolling for large vessel lists |
| **Backend API** | [FastAPI](https://fastapi.tiangolo.com/) + [Uvicorn](https://www.uvicorn.org/) | Async Python backend with OpenAPI docs |
| **Maritime Telemetry** | [AISStream.io](https://aisstream.io/) | Real-time worldwide AIS maritime data stream |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ (20+ LTS recommended)
- **npm** or **yarn**
- **Python** 3.10+ (for running the local FastAPI backend)

---

### Frontend Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd lng
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

   Key configuration variables in `.env`:
   ```env
   # Backend target for reverse proxy (Vite proxy / Vercel rewrites)
   VITE_BACKEND_TARGET=https://langarnama-backend-9vy7.onrender.com
   VITE_API_BASE_URL=/api/v1
   VITE_WS_URL=wss://langarnama-backend-9vy7.onrender.com/api/v1/ws/live

   # Public domain for SEO sitemap & Open Graph
   VITE_SITE_URL=https://www.langarnama.ir
   VITE_AISSTREAM_API_KEY=your-aisstream-api-key
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

   The app will run at `http://localhost:5173`.

---

### Backend Setup (Optional for Local API Dev)

The frontend connects by default to the deployed backend on Render. To run the backend locally:

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment and install requirements:**
   ```bash
   python -m venv .venv
   .venv\Scripts\activate   # Windows
   pip install -r requirements.txt
   ```

3. **Configure environment:**
   ```bash
   copy .env.example .env
   ```

4. **Launch the FastAPI server:**
   ```bash
   python run.py
   # Or directly with Uvicorn:
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

   - API Server: `http://localhost:8000`
   - Swagger Documentation: `http://localhost:8000/docs`
   - ReDoc Documentation: `http://localhost:8000/redoc`

---

## 📡 API Reference Overview

The backend exposes full RESTful endpoints and a streaming WebSocket:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check & AISStream connection status |
| `GET` | `/api/v1/ships` | List active vessels with filters (`lamin`, `lomin`, `lamax`, `lomax`, `search`, `ship_type`, `speed`) |
| `GET` | `/api/v1/ships/{id}` | Detailed telemetry, dimensions, and particulars for a single vessel |
| `GET` | `/api/v1/ships/{id}/track` | Trajectory waypoints and historical wake breadcrumbs |
| `GET` | `/api/v1/ships/stream/status` | Live AISStream.io connection state and message ingestion metrics |
| `GET` | `/api/v1/ports` | Major commercial ports and marine terminals |
| `GET` | `/api/v1/ports/{code_or_id}` | Port detail by UN/LOCODE or ID |
| `GET` | `/api/v1/stations` | Coastal AIS receivers, VTS stations, radars, and lighthouses |
| `GET` | `/api/v1/stations/{id}` | Coastal station detail |
| `GET` | `/api/v1/stats` | Active fleet metrics (underway, anchored, type distribution, uptime) |
| `WS`  | `/api/v1/ws/live` | Real-time WebSocket pushing live vessels with client-defined bbox filters |

### 📮 Postman Collection

A complete, preconfigured Postman collection is included in the repository:
- **File:** [`backend/langarnama_postman_collection.json`](file:///d:/web%20project/closed%20project/langarnama/lng/backend/langarnama_postman_collection.json)

**How to Import:**
1. Open **Postman** and click **Import**.
2. Drag and drop `backend/langarnama_postman_collection.json`.
3. Set the environment variable `baseUrl` to `http://localhost:8000` or `https://langarnama-backend-9vy7.onrender.com`.

---

## 📁 Project Structure

```
lng/
├── backend/                             # FastAPI Python Backend
│   ├── app/
│   │   ├── api/v1/                      # REST & WebSocket route handlers
│   │   ├── core/                        # Settings & logging configuration
│   │   ├── data/                        # Baseline vessel, port & station JSON
│   │   ├── models/                      # Pydantic schemas
│   │   └── services/                    # AISStream consumer, cache manager & broadcaster
│   ├── tests/                           # Pytest test suite
│   ├── langarnama_postman_collection.json
│   ├── requirements.txt
│   └── run.py                           # Server runner script
├── public/
│   ├── icons/                           # Custom SVG icons
│   ├── robots.txt                       # SEO crawler guidelines
│   └── sitemap.xml                      # Generated sitemap template
├── src/
│   ├── components/
│   │   ├── layout/                      # AppShell (persistent map mount across routes)
│   │   ├── map/                         # LangarnamaMap core
│   │   │   ├── components/
│   │   │   │   ├── CoordinateDisplay/   # Lat/Lon live readout & click-to-pick
│   │   │   │   ├── ExtraMapTools/       # Go To (Lat/Lon & UTM), Ruler, Image Overlay, Capture
│   │   │   │   ├── MapDrawTool/         # Marker, Polyline, Free Draw, Polygon, Circle, etc.
│   │   │   │   ├── MapFlatViewEnforcer/ # Prevents 3D tilt disorientation
│   │   │   │   ├── MapNavigator/        # Compass, zoom, home, locate user
│   │   │   │   └── MapStyleSynchronizer/# Smooth token-free basemap switcher
│   │   │   └── context/                 # MapToolContext (exclusive tool exclusivity)
│   │   └── utils/                       # Collapsible sidebars & accordion tools
│   ├── hooks/
│   │   └── queries/                     # TanStack Query hooks (ships, reference data, stats)
│   ├── pages/
│   │   ├── Home/                        # Interactive maritime map page
│   │   │   ├── components/
│   │   │   │   ├── LayersPanel/         # Virtualized category & entity layer manager
│   │   │   │   ├── MapShipBadge/        # Viewport active vessel counter
│   │   │   │   ├── PortLayer/           # Ports & terminals deck.gl layer
│   │   │   │   ├── ShipLayer/           # Live vessels, wakes, popups, and motion context
│   │   │   │   ├── ShipLegend/          # Vessel type filterable legend
│   │   │   │   └── StationLayer/        # VTS, coastal radar, and lighthouse layers
│   │   │   └── Home.tsx
│   │   ├── Settings/                    # Settings panel (basemap styles, vessel icon size, labels)
│   │   └── Ship/                        # Fleet directory & detailed vessel telemetry
│   │       ├── ShipDetailPage.tsx      # Comprehensive ship parameters & route waypoints
│   │       └── ShipListPage.tsx        # Virtualized fleet list with filters & sorting
│   ├── services/                        # API client, WebSocket managers & query keys
│   ├── store/                           # Redux Toolkit (settings slice, map basemaps)
│   ├── App.tsx                          # App shell, routing & context providers
│   └── main.tsx                         # Client application entry point
├── .env.example
├── package.json
├── tsconfig.json
├── vercel.json                          # Edge proxy rewrites for backend & SPA routes
└── vite.config.ts                       # Vite build configuration & dynamic SEO sitemap generator
```

---

## 🚦 Application Routes

| Path | Description | Query Parameters |
|---|---|---|
| `/` | Interactive nautical chart | `?select=<shipId>` (automatically flies to and focuses target vessel) |
| `/ship` | High-performance virtualized fleet overview | Search, type filtering, speed range |
| `/ship/:id` | Individual vessel telemetry and voyage particulars | — |

---

## 📜 Available Scripts

| Command | Action |
|---|---|
| `npm run dev` | Starts Vite local development server at `http://localhost:5173` |
| `npm run build` | Builds optimized production bundle with split chunks into `dist/` |
| `npm run preview` | Serves local production build for pre-deployment verification |
| `npm run backend` | Helper command to start the Python FastAPI backend server |
| `npm run lint` | Runs ESLint analysis across TypeScript and React code |

---

## 📄 License

This project is private and proprietary. All rights reserved.
