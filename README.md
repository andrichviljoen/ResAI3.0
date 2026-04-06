# Actuarial Reserving Tool (MVP)

A lightweight full-stack actuarial reserving tool with:

- **Frontend:** React + TypeScript + Handsontable + Plotly
- **Backend:** FastAPI + pandas + numpy

## Structure

- `frontend/` React app with spreadsheet triangle input and reserving outputs.
- `backend/` FastAPI API for validation and chain ladder calculations.

## Backend run

```bash
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

## Frontend run

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_BASE_URL` if needed.
