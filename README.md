# VERIDEX
### AI-Powered Forensic Identity Screening & Risk Intelligence Platform

> **Live Booth Demonstration Prototype for Hackathon Judges**  
> *Zero external cloud dependency • Local air-gap operation • Dual-mode verification (Verified vs Suspicious)*

---

## 🚀 Live Demonstration Quick Start

The platform is designed to be demonstrated live to judges with **100% reliability**. Both the FastAPI backend and Vite React frontend are currently running locally.

### URLs
- **Web Booth Interface**: [http://localhost:5173](http://localhost:5173)
- **Backend API & Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

### Officer Credentials
- **Username**: `demo_officer`
- **Password**: `demo123`
*(A 1-click **"Use: demo_officer / demo123"** autofill button is provided on the login screen for instant demonstration)*

---

## 🏆 Dual Demo Modes (Judge Demonstration)

Tell the judges: *"I will demonstrate two complete end-to-end cases showing how the platform responds to genuine credentials versus tampered identity documents."*

| Stage | **MODE 1: VERIFIED CASE** (Alexander M. Vance) | **MODE 2: SUSPICIOUS CASE** (Viktor K. Petrov) |
|---|---|---|
| **1. Ingest Documents** | Synthetic UK Passport, Visa, ID Card | Synthetic Elbonian Passport, Visa, ID Card |
| **2. OCR & MRZ** | `SUCCESS` (ICAO Doc 9303 Checksum Valid) | `SUCCESS` (Extracted & parsed) |
| **3. Validation** | `PASS` (All 5 mandatory checks pass) | `WARNING` (Sub-code format variance flagged) |
| **4. OpenCV Forensics** | `CLEAR` (Uniform ELA compression, score 94.2%) | `REVIEW REQUIRED` (Photo-region ELA splice anomaly detected) |
| **5. Live Face** | Hardware camera or 3D sensor feed | Hardware camera or 3D sensor feed |
| **6. Biometrics** | `MATCH` (Similarity **96.8%**, Liveness: REAL) | `REVIEW` (Similarity **58.4%**, angle divergence) |
| **7. Cross-Document** | `CONSISTENT` (Name, DOB 12 AUG 1991 match) | `⚠ MISMATCH` (Passport DOB: **14 MAY 2007** vs ID DOB: **14 MAY 2008**) |
| **8. Identity Graph** | 6 Nodes (Person, Passport, Visa, ID, Face, Evidence) | 7 Nodes (Person, Credentials, Evidence, + **Critical Alert Node**) |
| **9. Explainable Risk** | **8 / 100 — LOW RISK** | **68 / 100 — MEDIUM RISK** (Why: DOB mismatch, ELA anomaly) |
| **10. Officer Adjudication** | **APPROVE** | **FLAG FOR REVIEW** |
| **11. Audit Trail** | Full chronological ledger with timestamps | Full chronological ledger with timestamps |

---

## 🕹️ "START BOOTH DEMO" One-Click Workflow

In the navigation bar and on the dashboard, you have prominent buttons:
- **`BOOTH DEMO: VERIFIED`**
- **`BOOTH DEMO: SUSPICIOUS`**

When clicked, the platform automatically advances through all 11 stages:
```
DOCUMENT INPUT ➔ OCR & MRZ ➔ VALIDATION ➔ FORENSICS ➔ LIVE FACE ➔ BIOMETRICS ➔ CROSS-CHECK ➔ IDENTITY GRAPH ➔ EXPLAINABLE RISK ➔ OFFICER DECISION ➔ AUDIT TRAIL
```
You can click **"PAUSE BOOTH DEMO"** at any second to stop and explain the live OpenCV ELA heatmap or cross-document mismatch table to the judges.

---

## 🛠️ Architecture & Tech Stack

### Frontend
- **Framework**: React 18 + Vite (JavaScript)
- **Routing**: React Router v6
- **HTTP Client**: Axios with JWT Interceptor
- **Icons**: Lucide React
- **Theme**: Border Control Defense Dark Theme with viewfinder reticles, scanner beams, and responsive grid layouts.

### Backend
- **Framework**: FastAPI (Python 3.12)
- **Server**: Uvicorn ASGI
- **ORM**: SQLAlchemy 2.0 with UUIDs on all 10 tables
- **Security**: JWT Authentication (HS256) + Passlib Bcrypt + RBAC
- **Computer Vision**: OpenCV (`cv2`) for Error Level Analysis (ELA), Laplacian blur calculation, Otsu thresholding, skin color biometric isolation, and HSV histogram correlation.
- **MRZ Engine**: `mrz` package implementing ICAO Doc 9303 TD3 and TD1 parsing with check digits.
- **Database Resilience**: Configured for PostgreSQL 15, with an automatic **zero-downtime SQLite fallback** (`veridex.db`) so the app never crashes if Docker is not active.
- **Graph Resilience**: Configured for Neo4j Bolt driver, with an automatic in-memory graph driver fallback ensuring interactive graph rendering on any local setup.

---

## 📁 Repository Structure

```
veridex_3/
├── docker-compose.yml          # PostgreSQL & Neo4j containers
├── .env.example                # Sample environment variables
├── README.md                   # This documentation
├── backend/
│   ├── requirements.txt        # Python dependencies
│   ├── test_e2e_booth.py       # Full automated 15-step test suite
│   ├── demo_assets/            # Pre-generated synthetic passports, visas, IDs & faces
│   └── app/
│       ├── main.py             # FastAPI entrypoint, lifespan & CORS
│       ├── config.py           # Configuration & environment variables
│       ├── database.py         # SQLAlchemy engine with PostgreSQL-to-SQLite fallback
│       ├── models.py           # 10 UUID database models
│       ├── auth.py             # JWT & RBAC utilities
│       ├── routers/            # API endpoints: auth, cases, documents, face, verification, audit, demo
│       └── services/           # OCR/MRZ, OpenCV forensics, biometrics, cross-check, risk engine, graph
└── frontend/
    ├── package.json            # Node.js dependencies
    ├── vite.config.js          # Vite config with API proxy
    ├── index.html              # HTML entrypoint
    └── src/
        ├── main.jsx            # React root
        ├── App.jsx             # Router & protected layouts
        ├── index.css           # Border control UI stylesheet
        ├── api.js              # Axios instance with auth headers
        ├── components/         # Navbar, Sidebar
        └── pages/              # Login, Dashboard, NewVerification, CasesList, IdentityGraph, AuditTrail, Settings
```

SQLite data and uploaded inspection files are generated locally at runtime and are excluded from version control.

---

## 💻 Manual Commands to Run Locally

If starting fresh on any new machine:

### 1. Backend
```bash
cd backend
python -m venv venv
# On Windows: venv\Scripts\activate | On Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Optional: PostgreSQL and Neo4j
```bash
docker-compose up -d
```
*(If Docker is omitted, Veridex automatically runs its zero-downtime SQLite and in-memory graph fallback).*

### 4. Run Automated E2E Verification
```bash
cd backend
python test_e2e_booth.py
```
*(Confirms all 15 stages pass for both Mode 1 Verified and Mode 2 Suspicious cases).*
