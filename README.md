# NutriTrack — Food & Health App

A web app for logging meals and tracking nutrition, with AI-generated diet suggestions. Built on Google Cloud services end to end.

## What it does

- Log meals and track daily nutritional intake (calories, protein, carbs, fat)
- Set and track health goals, with a progress view
- Get AI-generated meal suggestions based on logged history (Vertex AI / Gemini)
- Runs entirely on managed GCP services — no self-managed servers

See `food_health_app_PRD.md` for the full product spec and `workflow.md` for the application workflow.

## Stack

- **Frontend:** React + Vite, React Router, Chart.js, Firebase Hosting
- **Backend:** Node.js + Express, deployed on Cloud Run
- **Data:** Firestore
- **AI:** Google Cloud Vertex AI
- **Auth/Hosting:** Firebase

## Project layout

```
backend/    Express API (routes: goals, meals, progress, suggestions)
frontend/   React + Vite client
```

## Setup

### Backend
```bash
cd backend
cp .env.example .env   # fill in Vertex AI project/location, Firebase service account
npm install
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env.production   # fill in API base URL + Firebase web config
npm install
npm run dev
```

### Deploy
`./deploy.sh` deploys the backend to Cloud Run and the frontend to Firebase Hosting.
