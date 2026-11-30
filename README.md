# ScreenAI – AI Resume Screener

A full-stack AI-powered resume screening web application built with **React**, **Vite**, **Tailwind CSS**, **Node.js**, **Express**, and the **OpenAI API**. ScreenAI parses uploaded PDF resumes, evaluates them against a target job description using an LLM, and presents structured candidate insights in a responsive UI.

## Features

- **PDF Resume Parsing**: Extracts and normalizes text from uploaded PDF resumes using `multer` and `pdf-parse`.
- **LLM Candidate Screening**: Integrates the OpenAI API (`gpt-4o-mini` by default) with structured JSON output to compute an ATS match score (0–100), hiring recommendation, matched/missing skills, strengths, red flags, and tailored interview questions.
- **Batch Screening & Comparison**: Compare multiple candidates in a session history table and export results to CSV.
- **Offline / Demo Fallback**: Includes a deterministic keyword-based analyzer fallback when `OPENAI_API_KEY` is not configured so you can test the full UI immediately.
- **Responsive UI**: Built with React, Vite, and Tailwind CSS with drag-and-drop PDF upload and interactive score breakdowns.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express.js, Multer, pdf-parse, OpenAI SDK

## Project Structure

```text
screenai-resume-screener/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── config/openai.js
│       ├── controllers/screeningController.js
│       ├── middleware/upload.js
│       ├── middleware/errorHandler.js
│       ├── routes/screeningRoutes.js
│       └── services/
│           ├── pdfParser.js
│           └── resumeAnalyzer.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── services/api.js
        └── components/
```

## Getting Started

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Add your OPENAI_API_KEY to .env
npm install
npm run dev
```

The Express API runs on `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The React + Vite app runs on `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check and OpenAI configuration status |
| `POST` | `/api/screen` | Upload a PDF resume (`resume`) + `jobDescription` (`multipart/form-data`) |
| `POST` | `/api/screen/batch` | Upload up to 10 PDF resumes (`resumes`) + `jobDescription` |

## Author

**Santhosh S** — [GitHub](https://github.com/Santos-Dev-git)
