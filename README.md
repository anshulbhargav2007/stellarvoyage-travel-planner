# StellarVoyage Travel Planner

A full-stack travel planner web application with a React + Vite frontend (`frontend/`) and an Express + MongoDB backend (`stellarvoyage-backend/`).

## Project Structure

- `frontend/` — React 19 + Vite + Tailwind CSS + Leaflet client application
- `stellarvoyage-backend/` — Express 5 + Mongoose REST API (with automatic `mongodb-memory-server` fallback if MongoDB Atlas is unavailable)

## Setup & Running Locally

### 1. Backend

```bash
cd stellarvoyage-backend
npm install
cp .env.example .env
# Edit .env with your JWT_SECRET, MONGO_URI, and OPENAI_API_KEY (optional)
npm run dev
```

The backend runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs on `http://localhost:5173`.
