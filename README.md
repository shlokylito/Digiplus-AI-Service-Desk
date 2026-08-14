# 🛠️ DigiPlus AI Service Desk — Local / Zero-API-Key Edition

A full-stack, local-first IT Service Desk and incident triage platform featuring a **100% local Natural Language Processing (NLP) recommendation engine**. 

The system matches support tickets to relevant knowledge base articles and detects duplicate historical incidents using **TF-IDF Vector Space Modeling** and **Cosine Similarity**, requiring **zero external AI API keys, cloud subscriptions, or remote databases**.

---

## 🌟 Key Features

* **🎫 Incident Lifecycle Management**: Create, view, update, delete, and resolve incidents through states (`🔴 Open` $\to$ `🟡 In Progress` $\to$ `🟢 Resolved`).
* **🤖 Genuine Local NLP / AI Triage**: Real mathematical text vectorization using Term Frequency-Inverse Document Frequency (TF-IDF) and Cosine Similarity to calculate matching relevance percentages.
* **📚 Standard Knowledge Base**: 10 comprehensive Technical Support Runbooks (VPN, Active Directory, Wi-Fi, Outlook, Printers, Databases, etc.) indexed for instant retrieval.
* **🔎 Similar Incident Detection**: Compares incoming incidents against previous closed and open tickets to identify recurring issues and reuse proven resolutions.
* **📊 Live Metric Dashboard**: Real-time stats (`Total Incidents`, `🔴 Open`, `🟡 In Progress`, `🟢 Resolved`, `⚠️ High Priority`), category distribution progress bars, and recent incident logs.
* **🔍 Search & Multi-Faceted Filtering**: Real-time keyword search across titles and descriptions, filterable by Status, Priority, and Category with multiple sorting options.
* **💾 Local JSON Database**: Lightweight persistence storing records directly in `backend/data/incidents.json` and `backend/data/knowledge.json` that remain intact across server restarts.
* **🛡️ Zero External Dependencies**: 100% private and offline-capable without OpenAI, Gemini, Anthropic, MongoDB Atlas, Firebase, or Supabase.

---

## 🏗️ Architecture & Tech Stack

```text
digiplus-service-desk/
│
├── frontend/                     # React + Vite Client
│   ├── src/
│   │   ├── components/           # UI Badges, Cards, Modals, AI Analysis Component
│   │   ├── pages/                # Dashboard, IncidentsList, IncidentDetail, Form, KnowledgeBase
│   │   ├── services/api.js       # Axios API client configured for backend
│   │   ├── App.jsx               # React Router & Layout
│   │   ├── main.jsx              # Application Bootstrap
│   │   └── index.css             # Tailwind CSS Design System
│   ├── package.json
│   └── vite.config.js
│
├── backend/                      # Node.js + Express Server
│   ├── data/
│   │   ├── incidents.json        # 10 persistent seed support incidents
│   │   └── knowledge.json        # 10 technical knowledge base articles
│   ├── routes/
│   │   ├── incidentRoutes.js     # REST endpoints for CRUD, analyze, and resolve
│   │   └── knowledgeRoutes.js    # Knowledge base query endpoints
│   ├── services/
│   │   └── aiService.js          # Pure TF-IDF + Cosine Similarity recommendation engine
│   ├── utils/
│   │   └── database.js           # Safe async JSON file read/write utility
│   ├── server.js                 # Express server configuration & error middleware
│   └── package.json
│
├── package.json                  # Root runner scripts (concurrently)
└── README.md
```

### Technology Matrix:
* **Frontend**: React 18, Vite 5, Tailwind CSS, React Router 6, Axios, Lucide React Icons.
* **Backend**: Node.js, Express 4, CORS.
* **Database**: Local JSON File Storage (`fs.promises`).
* **AI/NLP Engine**: Custom JavaScript Vector Space Model (TF-IDF, Tokenizer, Stopwords filter, Porter-inspired stemmer, Cosine Similarity).

---

## 🧠 Local AI / NLP Recommendation Engine Explained

This project strictly adheres to the assessment requirement: **"AI must be a meaningful part of the application and cannot rely on simple if/else keyword shortcuts."**

Instead of hardcoded rules or expensive LLMs, the system implements an Information Retrieval vector space pipeline:

```text
Incident (Title + Description)
             ↓
  1. Text Preprocessing & Normalization
     (Lowercasing, punctuation removal)
             ↓
  2. Tokenization & Stopword Filtering
     (Filter non-informative words like "the", "and", "is")
             ↓
  3. Morphological Stemming
     ("connections" -> "connect", "failing" -> "fail", "printers" -> "print")
             ↓
  4. N-Gram Extraction (Unigrams & Bigrams)
     ("vpn connection", "password reset", "database pool")
             ↓
  5. TF-IDF Matrix Computation
     (Calculate Term Frequency & Inverse Document Frequency across KB)
             ↓
  6. Cosine Similarity Calculation
     (Calculate angular distance between query vector and each KB vector)
             ↓
  7. Ranking & Recommendation Generation
     (Top matched articles, relevance %, probable root cause, actionable steps)
```

### Mathematical Formulations:

#### 1. Term Frequency ($TF$):
Measures how frequently a term $t$ appears in document $d$, normalized by document length:
$$TF(t, d) = \frac{\text{Count of term } t \text{ in document } d}{\text{Total terms in document } d}$$

#### 2. Inverse Document Frequency ($IDF$):
Measures how unique or informative term $t$ is across the entire corpus of $N$ documents ($DF(t)$ is document frequency):
$$IDF(t) = \ln\left(1 + \frac{N}{1 + DF(t)}\right) + 1$$

#### 3. TF-IDF Weight:
$$v_d(t) = TF(t, d) \times IDF(t)$$

#### 4. Cosine Similarity ($\cos \theta$):
Calculates the cosine of the angle between the query vector $\vec{q}$ and document vector $\vec{d}$:
$$\text{Similarity}(\vec{q}, \vec{d}) = \frac{\vec{q} \cdot \vec{d}}{\|\vec{q}\| \|\vec{d}\|} = \frac{\sum_{t} q(t) \cdot d(t)}{\sqrt{\sum_t q(t)^2} \cdot \sqrt{\sum_t d(t)^2}}$$

The resulting similarity score ranges from $0.0$ to $1.0$ ($0\%$ to $100\%$ relevance).

---

## 🚦 Transparent Severity & Priority Detection

Rather than an opaque black box, priority is suggested through a transparent heuristics analyzer that evaluates urgent technical signals:
* **⚠️ High Priority Signals**: `completely unavailable`, `outage`, `critical`, `cannot access`, `all users`, `multiple users`, `down`, `emergency`, `urgent`, `production`, `data loss`, `blocker`.
* **Medium Priority Signals**: `slow`, `error`, `failing`, `intermittent`, `disconnected`, `warning`, `locked`, `crashes`, `timeout`, `permission`.
* **Low Priority**: General assistance inquiries, minor setup requests.

---

## 📡 REST API Documentation

### Incidents Endpoints (`/api/incidents`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/incidents` | List all incidents with optional `?search=`, `?status=`, `?priority=`, `?category=`, and `?sort=` |
| `GET` | `/api/incidents/:id` | Get single incident details |
| `POST` | `/api/incidents` | Create a new incident (`title`, `description`, `category`, `priority`) |
| `PUT` | `/api/incidents/:id` | Update incident fields or status |
| `DELETE` | `/api/incidents/:id` | Permanently remove incident from `incidents.json` |
| `POST` | `/api/incidents/:id/analyze` | Run local TF-IDF & Cosine Similarity analysis, persists `aiAnalysis` |
| `POST` | `/api/incidents/:id/resolve` | Mark as `Resolved` with mandatory resolution notes |

### Knowledge Base Endpoints (`/api/knowledge`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/knowledge` | Retrieve all 10 indexed KB articles with optional `?search=` and `?category=` |
| `GET` | `/api/knowledge/:id` | Get full technical runbook by ID (`kb1` - `kb10`) |

---

## 🚀 Quick Setup & Installation

### Prerequisites
* [Node.js](https://nodejs.org/) (version 18+ recommended)
* `npm` (bundled with Node.js)

### Step 1: Install Dependencies
Run the installation command in the root folder (or inside both `backend` and `frontend`):

```bash
# In digiplus-service-desk/
npm run install:all
```

Or manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Step 2: Start the Full-Stack Application
From the root folder:

```bash
npm run dev
```

This starts:
* **Backend API Server**: `http://localhost:5000`
* **Frontend Vite App**: `http://localhost:3000`

---

## 🎓 Interview & Demonstration Guide

### 1. How does local persistence work?
All incident modifications, creations, deletions, and resolutions are written asynchronously to `backend/data/incidents.json` using Node.js `fs.promises`. Restarting the backend server preserves all changes.

### 2. How does the AI recommendation work without an API key?
When an engineer clicks **🤖 Analyze Incident**:
1. The backend combines the incident's title and description.
2. It strips stopwords, stems the tokens, and computes the TF-IDF vector against all 10 pre-loaded knowledge base runbooks.
3. Cosine similarity determines the angular distance to each article in high-dimensional term space.
4. The system extracts the top matches, computes the similarity percentage (e.g. 82%), suggests the category based on the closest matching cluster, and pulls actionable troubleshooting steps directly from the highest-scoring runbook.

### 3. What are the advantages and limitations of this local approach?
* **Advantages**: Zero API cost ($0.00), zero latency/cloud dependency, complete data privacy, fully deterministic and explainable math.
* **Limitations**: TF-IDF relies on lexical and morphological overlap rather than deep semantic contextual embeddings (e.g. BERT/GPT). Synonyms not captured by stemming require presence in the knowledge base corpus.
