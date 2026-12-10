# NIS Deal-Scout — AI Investor Matchmaker, EOI Generator & Role-Based Platform (NIS 2026)

**NIS Deal-Scout** is a full-stack AI copilot and deal-matching workspace built for the **Nepal Infrastructure Summit 2026 (NIS 2026)**, featuring a **User (Investor/Farmer)** and **Government** role-based portal, structured **22-project NIS 2026 Project Bank**, deterministic **HAM vs. PPP + Credit Enhancement** capital modeling, automated **Non-Binding Expression of Interest (EOI)** `.docx` generation, **Supabase / SQLite** persistence, CSV export, and **bilingual (Nepali / English)** localization.

---

## 1. System Architecture & How This Project Works

The platform separates **User (Investor / Field)** workflows from **Government** oversight using role-based access control (RBAC) over a shared cloud/local database:

```text
+-----------------------------------------------------------------------------+
|                    React + Vite + Tailwind CSS v4 Frontend (:5173)          |
|  - Role-Based Login Portal (User / Investor vs. Government Official)        |
|  - Bilingual UI & Localization Toggle (English / Nepali - नेपाली)          |
|  - 22-Project NIS 2026 Bank Cards (Search, Sector Filters, Modality Badges)  |
|  - AI Copilot Chat + Quick Prompt Chips + Instant .docx EOI Download        |
|  - Interactive EOI Modal Form (Pre-filled Indicative Equity Share)          |
|  - Government / Admin EOI Submission Log Drawer (KPIs, Filter, CSV Export)  |
+--------------------------------------+--------------------------------------+
                                       | HTTP / JSON (REST + JWT Auth)
                                       v
+-----------------------------------------------------------------------------+
|                         Python FastAPI Backend (:8000)                      |
|  GET /health | GET /projects | POST /chat                                 |
|  POST /generate-eoi | GET /eois | GET /eois/export-csv | GET /download-eoi  |
+--------------+-----------------------+-----------------------+--------------+
               |                       |                       |
               v                       v                       v
+----------------------+   +-----------------------+   +----------------------+
|   PydanticAI Agent   |   |    eoi_generator.py   |   |  Supabase PostgreSQL |
|   + Ollama Local     |-->|  python-docx (.docx)  |-->|  + SQLite Fallback   |
|   (qwen3.5:9b)       |   |  generated_eois/      |   |  (RBAC + EOI Ledger) |
+----------------------+   +-----------------------+   +----------------------+
```

### End-to-End Workflow

1. **Role-Based Authentication (`User` vs. `Government`):** The React client signs users in directly with Supabase Auth. Investor accounts receive the normal authenticated role; an administrator assigns government access through trusted `app_metadata.role = "gov"`. FastAPI validates bearer tokens with Supabase and checks that trusted role for government-only EOI logs and CSV export.
2. **Project Bank Discovery & Filtering:** Users browse all **22 core government-backed NIS 2026 projects** (`NIS-01` through `NIS-22`) across Energy, Transport, Urban, Industry, Tech Infra, Multipurpose, Agriculture, and Mixed sectors—including flagship digital projects like the **Rolwaling/Manang AI Data Center (`NIS-16`)** and **Maheshphat Satellite IT City (`NIS-13`)**.
3. **Deterministic Modality & Capital Modeling:**
   - **HAM (Hybrid Annuity Model — 5 projects):** Models ~40% upfront government construction support and 60% private financing backed by indexed escrow annuities (eliminating toll/traffic volume risk).
   - **PPP with Credit Enhancement (11+ projects):** Models 75:25 debt-to-equity structures alongside Viability Gap Funding (VGF), minimum-revenue floors, pre-tender land/EIA clearance mandates, and **7-day dividend/debt repatriation under amended FITTA 2075**.
4. **One-Click Non-Binding EOI Generation & Audit:** Users submit EOIs either conversationally via the AI Copilot or via a structured modal form. Each EOI generates a formatted `.docx` letter addressed to the project's approving authority and logs the record in **Supabase / SQLite** for Government review and CSV export.

---

## 2. How to Use This Project (Investor & Demo Guide)

### A. For Investors Using the Platform

1. **Sign In as User / Investor:** Log in via the User portal and select your preferred language (**English** or **Nepali**).
2. **Match Capital to Bankable Deals:**
   - Use the AI Copilot chat (e.g., _"Show low-traffic-risk HAM tunnel projects under $25M equity"_ or _"Compare Rolwaling/Manang AI Data Center and Maheshphat IT City"_) or filter cards by sector and modality.
3. **Inspect Equity & Policy Protections:** Click **Analyze** on any project card to review the exact government vs. private debt/equity split, approving authority (e.g., OIBN for projects above NPR 6 billion), and FITTA 2075 repatriation rules.
4. **Download a Ready-to-Submit EOI:** Click **Draft EOI** on a card, verify the pre-calculated indicative equity share, enter company and contact details, and download the `.docx` Non-Binding Expression of Interest immediately.

### B. For Pitching & Demonstrating to Investors

- **Highlight Capital Efficiency:** The stack runs on lightweight open-source tooling (**FastAPI**, **React + Vite**, **Supabase free/pro tier**, and local **Ollama `qwen3.5:9b`** inference), eliminating expensive GPU server overhead during pilot deployment.
- **Demonstrate Live Dual-Portal Value:** Walk through a 3-minute live demo—first generating an EOI as a foreign/domestic investor in the **User** view, then switching to the **Government** view to show real-time pipeline aggregation, committed equity KPIs, and one-click CSV reporting.

---

## 3. Dubbing & Bilingual Localization (Nepali ↔ English)

This project supports **dubbing and localization** across two modes:

1. **Bilingual UI & Content Localization (Nepali / English):**
   - All core interface labels, project cards, financial terms (`HAM`, `PPP`, `EOI`), and AI copilot responses support **English** and **Nepali (नेपाली)** so domestic contractors, provincial officials, and international funds can collaborate seamlessly.
2. **Video / Audio Walkthrough Dubbing Script:**
   - **Scene 1 — Login & Role Selection (0:00–0:30):** _"Welcome to NIS Deal-Scout for the Nepal Infrastructure Summit 2026. Investors sign in through the User Portal, while OIBN and Ministry officials access the Government Portal."_ / _"नेपाल पूर्वाधार सम्मेलन २०२६ को 'एनआईएस डिल-स्काउट' मा स्वागत छ। लगानीकर्ताहरूले युजर पोर्टलबाट र सरकारी अधिकारीहरूले गभर्नमेन्ट पोर्टलबाट लगइन गर्न सक्नुहुन्छ।"_
   - **Scene 2 — Project Discovery & AI Copilot (0:30–1:15):** _"Filter 22 core infrastructure projects—from HAM tunnels like Daunne to the Rolwaling/Manang AI Data Center—and simulate equity splits backed by 7-day FITTA repatriation."_
   - **Scene 3 — EOI Generation & Government Log (1:15–2:00):** _"Click Draft EOI to generate an official Word document in seconds, automatically logged in Supabase for Government review and CSV export."_

---

## 4. Folder Structure

```text
nis-deal-scout-supabase/
├── README.md
├── .env.example
├── supabase/
│   └── schema.sql              # PostgreSQL tables, RLS policies, KPI view & 22-project seed
├── backend/
│   ├── requirements.txt        # Python dependencies
│   ├── supabase_client.py      # Supabase client initialization
│   ├── projects_db.py          # 22 core NIS 2026 projects & HAM/PPP financial math
│   ├── eoi_db.py               # Supabase + SQLite fallback persistence & summary stats
│   ├── eoi_generator.py        # python-docx Non-Binding EOI builder
│   ├── agent.py                # PydanticAI agent & tool calling (Ollama qwen3.5:9b)
│   ├── main.py                 # FastAPI server, RBAC login, EOI & CSV export routes
│   └── generated_eois/         # Output directory for generated .docx files
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── index.css
        ├── main.jsx
        └── App.jsx             # Split-screen UI, User/Gov Login, Modal & Admin Drawer
```

---

## 5. Setup & Installation

### Prerequisites

- **Python 3.10+** and `pip`
- **Node.js 18+** and `npm`
- **Ollama** installed locally with `qwen3.5:9b` (`ollama pull qwen3.5:9b`)
- **Supabase** project (optional; automatically falls back to local SQLite if `.env` keys are omitted)

### Step 1: Database Setup (Supabase)

1. Open your Supabase project's **SQL Editor**.
2. Paste and execute `supabase/schema.sql` to create `nis_projects`, `eoi_submissions`, `eoi_summary_stats`, Row Level Security (RLS) policies, and seed all 22 NIS 2026 core projects.

### Step 2: Backend Setup (`backend/`)

```bash
cd backend
cp ../.env.example .env
# Add SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and the server-only SUPABASE_SECRET_KEY, plus OLLAMA settings
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs are available at `http://127.0.0.1:8000/docs`.

### Step 3: Frontend Setup (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. The frontend uses the official `@supabase/supabase-js` client for browser sessions and automatic token refresh. `@supabase/ssr` and Next.js middleware are intended for server-rendered Next.js apps and are not part of this Vite project.

### Supabase Auth and protected access

1. Copy `frontend/.env.example` to `frontend/.env.local` and set the project URL and **publishable** key from the NIS Deal-Scout Supabase project's Connect dialog. Do not put the service role key in the frontend.
2. In Supabase Dashboard, enable email/password under **Authentication → Sign In / Providers**. Set the local app URL (`http://localhost:5173`) under **Authentication → URL Configuration** for development.
3. New sign-ups receive investor access. Government access is assigned by an administrator in **Authentication → Users** by setting the user's `app_metadata` to `{ "role": "gov" }`. Do not accept a role from the sign-up form or user metadata.
4. Start the FastAPI backend with the same Supabase project URL and publishable key for bearer-token validation. Add the complete server-only `SUPABASE_SECRET_KEY` to `backend/.env` to store EOI records in Supabase; never use that key in the frontend. A legacy `SUPABASE_SERVICE_ROLE_KEY` is also accepted. EOI logs and CSV export require the `gov` app metadata role.

The frontend stores the Supabase session in browser `localStorage`, refreshes it with the session refresh token, and sends the access token as `Authorization: Bearer ...` to the FastAPI API. The backend's `current_user` dependency validates the token with `supabase.auth.get_user`; `government_user` additionally requires `app_metadata.role == "gov"`. The frontend hides the workspace until sign-in and redirects non-government sessions away from `/admin`.

`GET /projects` is public at the API layer; the frontend's sign-in gate is not a substitute for a backend authorization check. The `/chat`, EOI generation, EOI log, CSV export, and EOI download routes require a valid bearer token. `/eois` and `/eois/export-csv` also require the trusted government role. The backend database client uses the server-only `SUPABASE_SECRET_KEY` (or the accepted legacy `SUPABASE_SERVICE_ROLE_KEY`), which bypasses RLS. FastAPI's bearer-token and role checks therefore protect requests routed through this service; the SQL policies do not replace those checks.

---

## 6. Core API Endpoints

| Method & Endpoint              | Access Role | Description                                                                                  |
| :----------------------------- | :---------- | :------------------------------------------------------------------------------------------- |
| `GET /health`                  | Public      | Checks API status, loaded project count, and Supabase/SQLite connection state.               |
| `GET /projects`                | Public      | Returns all 22 core NIS 2026 Project Bank records.                                           |
| `POST /chat`                   | User / Gov  | Conversational AI Copilot endpoint for project matching, HAM/PPP math, and EOI drafting.     |
| `POST /generate-eoi`           | User / Gov  | Generates a `.docx` Non-Binding EOI from modal input and logs it to Supabase/SQLite.         |
| `GET /eois`                    | Government  | Returns aggregate equity KPIs and filtered EOI submission rows.                              |
| `GET /eois/export-csv`         | Government  | Streams persisted EOI submissions as a UTF-8 BOM `.csv` spreadsheet.                         |
| `GET /download-eoi/{filename}` | User / Gov  | Downloads a generated `.docx` EOI document from `generated_eois/`.                           |
