# Oppora — Student Opportunity Platform

Oppora is a full-stack platform that helps students discover career opportunities, manage applications, prepare for interviews, and practise with AI-assisted mock tests.

**Live application:** https://oppora-three.vercel.app/

## Live services

| Component | Deployment |
|---|---|
| React frontend | [Vercel](https://oppora-three.vercel.app/) |
| Express API | [Render](https://oppora-backend-ojf4.onrender.com) |
| API health | [Backend health check](https://oppora-backend-ojf4.onrender.com/api/health) |
| RAG service | [Render](https://oppora-rag.onrender.com) |
| RAG API documentation | [FastAPI Swagger UI](https://oppora-rag.onrender.com/docs) |
| Database | MongoDB Atlas |

## Features

- Student registration, login, and profile management.
- Browse and explore internship and job opportunities.
- Save opportunities and manage applications.
- Opportunity recommendations.
- Preparation tracking and learning resources.
- Resume upload, download, and removal.
- Mock tests, question generation, submission, and scoring.
- Retrieval-Augmented Generation (RAG) service for context-supported technical question generation.

## Architecture

Oppora is split into three application services:

1. **Frontend — React 19 + Vite:** the student-facing web application, deployed on Vercel.
2. **Backend — Node.js + Express 5:** authentication, user and opportunity APIs, application workflows, preparation, resources, notifications, and mock-test APIs. It connects to MongoDB Atlas and the RAG service. Deployed on Render.
3. **RAG service — Python + FastAPI:** retrieves relevant content from a FAISS vector index and uses the Groq API for question generation. It uses FastEmbed for embeddings and is deployed on Render.

**Data flow:** React frontend → Express API → MongoDB Atlas. For AI-assisted question generation, the Express API communicates with the FastAPI RAG service.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, React Router, Axios, CSS |
| Backend | Node.js, Express 5, Mongoose, MongoDB, JWT, bcrypt |
| RAG / AI | Python 3.11, FastAPI, FastEmbed, FAISS, Groq API |
| Deployment | Vercel, Render, MongoDB Atlas |

## Repository structure

```text
student-opportunity/
├── client/                 # React + Vite frontend
│   └── src/
├── server/                 # Express backend
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── scripts/
│   └── tests/
├── rag-service/            # FastAPI RAG service
│   ├── app/
│   ├── data/               # Local vector-store data; generated/runtime data
│   └── requirements.txt
├── .github/
├── .gitignore
└── README.md
```

Local virtual environments, dependency folders, environment files, uploaded files, and generated vector-store data are not intended to be committed.

## Run locally

### Prerequisites

- Node.js and npm (use a version supported by Vite 8).
- Python 3.11.
- A MongoDB database, such as MongoDB Atlas.
- A Groq API key for AI question generation.

### 1. Configure the backend

In a terminal at the repository root:

```powershell
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
RAG_SERVICE_URL=http://127.0.0.1:8001
```

Start the Express API:

```powershell
npm run dev
```

The backend runs at `http://localhost:5000`. Its health endpoint is `http://localhost:5000/api/health`.

### 2. Configure and start the RAG service

Open a second terminal at the repository root:

```powershell
cd rag-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `rag-service/.env`:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
```

Start FastAPI locally:

```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

The RAG service runs at `http://localhost:8001`. Interactive API documentation is available at `http://localhost:8001/docs`.

### 3. Configure and start the frontend

Open a third terminal at the repository root:

```powershell
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start Vite:

```powershell
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### Environment variable reference

| Variable | Service | Required | Purpose |
|---|---|---:|---|
| `MONGODB_URI` | Express backend | Yes | MongoDB connection string |
| `JWT_SECRET` | Express backend | Yes | Signs and verifies authentication tokens |
| `PORT` | Express backend | No | HTTP port; hosting platforms may provide this |
| `NODE_ENV` | Express backend | No | Runtime environment |
| `CLIENT_URL` | Express backend | Yes for browser deployment | Allowed frontend origin for CORS |
| `RAG_SERVICE_URL` | Express backend | Yes for RAG integration | Base URL of the FastAPI service |
| `GROQ_API_KEY` | RAG service | Required for generation | Authenticates with Groq |
| `GROQ_MODEL` | RAG service | No | Groq model name; defaults in the application |
| `VITE_API_URL` | Frontend | Yes | Base URL of the Express API |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Express backend | No | Optional email transport configuration |

Never commit real credentials or environment files. Use the hosting provider's environment-variable settings for deployed services. Variables prefixed with `VITE_` are included in the browser build; do not put secrets in them.

## API overview

The Express API is mounted under these route prefixes:

| Prefix | Purpose |
|---|---|
| `/api/auth` | Registration and authentication |
| `/api/users` | User profile and resume operations |
| `/api/opportunities` | Opportunity workflows |
| `/api/recommendations` | Opportunity recommendations |
| `/api/preparation` | Preparation tracking |
| `/api/notifications` | Notifications |
| `/api/mock-tests` | Mock-test workflows |
| `/api/questions` | Question operations |
| `/api/resources` | Learning resources |

Health check: `GET /api/health`.

The FastAPI RAG service exposes:

| Endpoint | Purpose |
|---|---|
| `GET /health` | Service and knowledge-base health |
| `POST /retrieve` | Retrieve relevant indexed content |
| `POST /generate` | Generate questions for a topic and difficulty |

See the live [RAG API documentation](https://oppora-rag.onrender.com/docs) for request schemas.

## Tests and production build

From the repository root:

```powershell
cd server
npm test
```

To create a production frontend build:

```powershell
cd ..\client
npm run build
```

To check frontend dependency advisories:

```powershell
npm audit
```

## Deployment configuration

The deployed application uses:

- **Vercel** for the `client` frontend (project root: `client`; build command: `npm run build`; output directory: `dist`).
- **Render** for the Express backend (service root: `server`; start command: `npm start`).
- **Render** for the FastAPI RAG service (service root: `rag-service`; install dependencies from `requirements.txt` and run Uvicorn using the platform-provided port).
- **MongoDB Atlas** for persistent application data.

Set the environment variables listed above in the corresponding Vercel and Render service settings. Keep secrets out of Git.

**Deployment note:** Resume files are currently written to the backend's local `server/uploads/resumes` directory. Render instances may have ephemeral filesystems, so local uploads should not be treated as durable storage across instance replacement or redeployment.

## Troubleshooting

- **Backend does not start:** confirm `MONGODB_URI` and `JWT_SECRET` are set and that the database accepts the connection.
- **Browser reports a CORS error:** check that `CLIENT_URL` exactly matches the frontend origin.
- **Frontend cannot reach the API:** check `VITE_API_URL` and confirm the backend health endpoint responds.
- **AI question generation fails:** confirm the RAG service is running, `RAG_SERVICE_URL` points to it, and `GROQ_API_KEY` is configured in the RAG service.
- **RAG service has no indexed content:** inspect its startup logs and `/health` response; the service attempts to initialize its knowledge base at startup.

## License

ISC (as declared in the backend package metadata).
