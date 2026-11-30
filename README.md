# ScreenAI – AI Resume Screener

A full-stack AI-powered resume screening web application built with **React**, **Vite**, **Tailwind CSS**, **Node.js**, **Express**, and the **OpenAI API**. ScreenAI parses uploaded PDF resumes, extracts ATS section metadata, evaluates candidates against a target job description using an LLM, and presents structured multi-metric insights in a responsive UI.

## Key Features

- **PDF Resume Parsing & ATS Metadata Extraction**: Extracts normalized text via `multer` + `pdf-parse`, detects contact links (email, GitHub, LinkedIn), and scores standard ATS section completeness.
- **LLM Candidate Screening (OpenAI API)**: Integrates `gpt-4o-mini` with strict JSON schema output for overall match score (0–100), 4-dimension category scores (`skillsMatch`, `experienceRelevance`, `projectImpact`, `atsReadiness`), matched/missing skills, strengths, gaps, and tailored interview questions.
- **Single & Batch Screening**: Screen one resume at a time or upload up to 10 PDFs to rank candidates automatically, with session history, CSV export, and JSON report download.
- **Offline / Demo Fallback Mode**: Deterministic heuristic screening kicks in automatically when `OPENAI_API_KEY` is unset so the full workflow works out of the box.
- **Containerized & CI-Ready**: Includes `Dockerfile`s, `docker-compose.yml`, Node built-in test suite (`npm test`), and GitHub Actions CI.

## Architecture

```mermaid
flowchart LR
  UI[React + Vite + Tailwind UI] -->|multipart/form-data| API[Express REST API]
  API --> PDF[pdf-parse & Section Extractor]
  PDF --> LLM[OpenAI Chat Completions API]
  PDF -.->|No API key| FB[Heuristic Fallback Analyzer]
  LLM --> API
  FB --> API
  API -->|Structured JSON Scorecards| UI
```

## Quick Start

### Option A: Local Development

```bash
# 1. Start Backend (http://localhost:5000)
cd backend
cp .env.example .env
# Add your OPENAI_API_KEY in .env (optional — fallback mode works without it)
npm install
npm test
npm run dev

# 2. Start Frontend (http://localhost:5173)
cd ../frontend
cp .env.example .env
npm install
npm run dev
```

### Option B: Docker Compose

```bash
docker compose up --build
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check and OpenAI API key status |
| `POST` | `/api/screen` | Screen a single PDF (`resume`) against `jobDescription` |
| `POST` | `/api/screen/batch` | Screen and rank up to 10 PDFs (`resumes`) against `jobDescription` |

## Author

**Santhosh S** — [GitHub](https://github.com/Santos-Dev-git)
