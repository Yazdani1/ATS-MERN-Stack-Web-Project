# ATS Resume Builder

Full-stack MERN app: upload a PDF CV, auto-extract every section, edit each section with a rich text editor, and download an ATS-optimised PDF.

- `backend/` — Express 5 + TypeScript + MongoDB (Mongoose)
- `frontend/` — React 19 + Vite + Material UI

---

## Run with Docker (recommended)

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### 1. Set up backend environment variables

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and fill in your values (Cloudinary, Anthropic, JWT secret, etc.). For `MONGODB_URI`:

- **Using MongoDB Atlas (cloud)** — paste your Atlas connection string as-is.
- **Using a local MongoDB server on your machine** — use `mongodb://host.docker.internal:27017/ats-resume` instead of `localhost`, since `localhost` inside a container refers to the container itself, not your host machine.

### 2. Build and run both services

```bash
docker compose up --build
```

- Frontend → [http://localhost:3000](http://localhost:3000)
- Backend API → [http://localhost:5000/api](http://localhost:5000/api)

Stop with `Ctrl+C`, or `docker compose down` to remove the containers. Add `-d` to `docker compose up --build -d` to run in the background.

Re-run `docker compose up --build` after pulling new code so both images rebuild.

---

## Run locally without Docker

**Backend** (port 5000):
```bash
cd backend
npm install
cp .env.example .env   # then fill in values
npm run dev
```

**Frontend** (port 3000):
```bash
cd frontend
npm install
npm run dev
```

Frontend expects `VITE_API_URL` in `frontend/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

---

## Build & lint checks

```bash
# Backend
cd backend && npm run build && npm run lint

# Frontend
cd frontend && npm run build && npm run lint
```

---

## Port conflict (`EADDRINUSE :5000`)

```powershell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000 -State Listen).OwningProcess -Force
```
