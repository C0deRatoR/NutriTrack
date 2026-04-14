# 🔄 NutriTrack — Development & Application Workflow
**Version:** 1.0  
**Project:** NutriTrack Food & Health Website  
**Deployment:** Google Cloud Platform (GCP)

---

## Table of Contents

1. [Repository & Project Setup](#1-repository--project-setup)
2. [Local Development Workflow](#2-local-development-workflow)
3. [Git Branching Strategy](#3-git-branching-strategy)
4. [Frontend Workflow](#4-frontend-workflow)
5. [Backend Workflow](#5-backend-workflow)
6. [GCP Deployment Workflow](#6-gcp-deployment-workflow)
7. [CI/CD Pipeline Workflow](#7-cicd-pipeline-workflow)
8. [User-Facing Page Workflows](#8-user-facing-page-workflows)
9. [Data Flow Diagrams](#9-data-flow-diagrams)
10. [Error Handling Workflow](#10-error-handling-workflow)

---

## 1. Repository & Project Setup

### Step 1 — Initialise Repository

```bash
# Create project
mkdir nutritrack && cd nutritrack
git init
git remote add origin https://github.com/your-org/nutritrack.git
```

### Step 2 — Folder Structure

```
nutritrack/
├── frontend/               # React (Vite) website
├── backend/                # Node.js + Express API
├── .github/workflows/      # CI/CD pipelines
└── README.md
```

### Step 3 — GCP Project Bootstrap

```bash
# Create GCP project
gcloud projects create nutritrack-hackathon
gcloud config set project nutritrack-hackathon

# Enable required APIs
gcloud services enable \
  run.googleapis.com \
  firestore.googleapis.com \
  aiplatform.googleapis.com \
  vision.googleapis.com \
  secretmanager.googleapis.com \
  logging.googleapis.com

# Initialise Firebase
firebase init hosting
firebase init firestore
```

### Step 4 — Secret Manager Setup

```bash
# Store secrets (never hardcode these)
echo -n "your-firebase-private-key" | \
  gcloud secrets create FIREBASE_PRIVATE_KEY --data-file=-

echo -n "your-vertex-project-id" | \
  gcloud secrets create VERTEX_AI_PROJECT_ID --data-file=-
```

---

## 2. Local Development Workflow

### Frontend (runs on port 5173)

```bash
cd frontend
npm install
cp .env.example .env.local   # fill in Firebase config
npm run dev
```

### Backend (runs on port 3000)

```bash
cd backend
npm install
cp .env.example .env         # fill in secrets locally
npm run dev                  # uses nodemon for hot reload
```

### Environment Files

**frontend/.env.local**
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

**backend/.env**
```
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
VERTEX_AI_PROJECT_ID=
VERTEX_AI_LOCATION=us-central1
ALLOWED_ORIGIN=http://localhost:5173
PORT=3000
```

> ⚠️ Both `.env` files are in `.gitignore`. Never commit secrets.

---

## 3. Git Branching Strategy

```
main
 └── develop
      ├── feature/auth-login
      ├── feature/meal-logging
      ├── feature/dashboard
      ├── feature/ai-suggestions
      ├── feature/progress-chart
      └── fix/nutrition-totals
```

### Branch Rules

| Branch | Purpose | Protected |
|---|---|---|
| `main` | Production deployments only | ✅ Yes |
| `develop` | Integration branch, staging deploys | ✅ Yes |
| `feature/*` | New features | ❌ No |
| `fix/*` | Bug fixes | ❌ No |

### Commit Message Convention

```
feat: add meal search endpoint
fix: correct calorie total calculation
test: add unit tests for nutrition service
chore: update firebase dependencies
docs: update API endpoint documentation
```

### Pull Request Flow

```
feature/meal-logging
        │
        │  Open PR → develop
        ▼
  CI runs: lint + tests
        │
        │  Pass ✅
        ▼
  Code review (self or teammate)
        │
        │  Approved ✅
        ▼
  Merge to develop
        │
        ▼
  Staging deploy auto-triggers
        │
        │  Demo ready ✅
        ▼
  Merge develop → main
        │
        ▼
  Production deploy auto-triggers
```

---

## 4. Frontend Workflow

### Page & Component Map

```
App
├── /                    → LandingPage
├── /login               → LoginPage
├── /dashboard           → DashboardPage
│   ├── TodaySummary     (calories + macros ring chart)
│   ├── MealList         (logged meals for today)
│   ├── GoalProgress     (progress bar toward daily target)
│   └── AISuggestion     (Gemini suggestion card)
├── /log                 → MealLogPage
│   ├── FoodSearchBar
│   ├── SearchResults
│   └── MealForm         (quantity, meal type, date)
└── /progress            → ProgressPage
    └── WeeklyChart      (Chart.js bar/line chart)
```

### State Management

No Redux. Simple approach:

- **React Context** — authenticated user state, daily totals
- **useState / useEffect** — local component state
- **Custom hooks** — `useMeals()`, `useGoals()`, `useSuggestion()`

### API Call Pattern

```javascript
// services/mealsService.js
export async function logMeal(mealData) {
  const token = await getFirebaseToken();
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/meals/log`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(mealData)
  });
  if (!res.ok) throw new Error('Failed to log meal');
  return res.json();
}
```

### Frontend Build & Deploy

```bash
cd frontend
npm run build          # outputs to dist/
firebase deploy --only hosting
```

---

## 5. Backend Workflow

### Request Lifecycle

```
Incoming HTTP Request
        │
        ▼
  CORS Middleware       (only allows Firebase Hosting origin)
        │
        ▼
  Helmet Middleware     (security headers)
        │
        ▼
  Rate Limiter          (100 req / 15 min per IP)
        │
        ▼
  Auth Middleware       (verifies Firebase ID token)
        │
  ┌─────┴─────┐
  │ 401       │ Valid
  │ Return    ▼
  └─────  Route Handler
              │
              ▼
        Input Validator   (express-validator)
              │
        ┌─────┴─────┐
        │ 400       │ Valid
        │ Return    ▼
        └─────  Controller
                    │
                    ▼
              Service Layer
              (Firestore / Vertex AI / Food API)
                    │
                    ▼
              JSON Response
```

### Folder Responsibilities

```
backend/src/
├── routes/
│   ├── meals.js         # Route definitions only
│   ├── progress.js
│   ├── goals.js
│   └── suggestions.js
│
├── controllers/
│   ├── mealsController.js    # Handles req/res, calls service
│   ├── progressController.js
│   ├── goalsController.js
│   └── suggestionsController.js
│
├── services/
│   ├── firestoreService.js   # All Firestore reads/writes
│   ├── vertexService.js      # Vertex AI / Gemini calls
│   ├── foodApiService.js     # Open Food Facts API calls
│   └── nutritionService.js   # Calorie/macro calculations
│
├── middleware/
│   ├── auth.js               # Firebase token verification
│   ├── validate.js           # express-validator error handler
│   └── rateLimiter.js
│
├── constants.js
└── app.js                    # Express app setup
```

### Docker Build

```dockerfile
# backend/Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 8080
CMD ["node", "src/app.js"]
```

```bash
# Build and test locally
docker build -t nutritrack-api .
docker run -p 3000:8080 --env-file .env nutritrack-api
```

---

## 6. GCP Deployment Workflow

### Backend — Cloud Run

```bash
# Build and push container to Google Artifact Registry
gcloud builds submit --tag gcr.io/nutritrack-hackathon/api

# Deploy to Cloud Run
gcloud run deploy nutritrack-api \
  --image gcr.io/nutritrack-hackathon/api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-secrets="FIREBASE_PRIVATE_KEY=FIREBASE_PRIVATE_KEY:latest" \
  --set-secrets="VERTEX_AI_PROJECT_ID=VERTEX_AI_PROJECT_ID:latest" \
  --set-env-vars="ALLOWED_ORIGIN=https://nutritrack.web.app"
```

### Frontend — Firebase Hosting

```bash
cd frontend
npm run build
firebase deploy --only hosting
```

### Firestore Security Rules Deploy

```bash
firebase deploy --only firestore:rules
```

### Full Production Deploy (all at once)

```bash
# From repo root
npm run deploy:all
# (script runs backend Cloud Run deploy + firebase deploy in sequence)
```

---

## 7. CI/CD Pipeline Workflow

### GitHub Actions — `.github/workflows/ci-cd.yml`

```
Push / PR to any branch
          │
          ▼
    ┌─── CI Job ───────────────────────────┐
    │  1. Checkout code                    │
    │  2. Install dependencies             │
    │  3. Run ESLint (frontend + backend)  │
    │  4. Run Jest unit tests              │
    │  5. Run Supertest integration tests  │
    │  6. Upload coverage report           │
    └──────────────────────────────────────┘
          │
          │ Only on merge to main
          ▼
    ┌─── CD Job ───────────────────────────┐
    │  1. Build Docker image               │
    │  2. Push to Google Artifact Registry │
    │  3. Deploy backend → Cloud Run       │
    │  4. Build React frontend             │
    │  5. Deploy frontend → Firebase       │
    └──────────────────────────────────────┘
          │
          ▼
    ✅ Production live at:
    https://nutritrack.web.app
```

### Pipeline YAML (abbreviated)

```yaml
name: CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [develop]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd backend && npm ci && npm test
      - run: cd frontend && npm ci && npm test

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: google-github-actions/auth@v2
        with:
          credentials_json: ${{ secrets.GCP_SA_KEY }}
      - run: gcloud builds submit --tag gcr.io/$PROJECT_ID/api ./backend
      - run: gcloud run deploy nutritrack-api --image gcr.io/$PROJECT_ID/api ...
      - run: cd frontend && npm ci && npm run build
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SA_KEY }}
```

---

## 8. User-Facing Page Workflows

### 8.1 — First Visit / Login

```
User visits https://nutritrack.web.app
            │
            ▼
      LandingPage loads
            │
      Not authenticated?
            │ Yes
            ▼
      "Sign in with Google" button
            │
            ▼
      Firebase Auth → Google OAuth popup
            │
            ▼
      Token issued → stored in memory
            │
            ▼
      Backend creates user doc in Firestore
      (if first time)
            │
            ▼
      Redirect → /dashboard
```

### 8.2 — Dashboard Load

```
/dashboard route mounts
        │
        ▼
  useEffect: fetch today's meals
  GET /api/v1/meals/today
        │
        ▼
  Display TodaySummary ring chart
  (calories consumed vs goal)
        │
        ▼
  Display MealList
  (breakfast, lunch, dinner, snacks)
        │
        ▼
  Display GoalProgress bars
  (protein, carbs, fat)
        │
        ▼
  Display AISuggestion card
  (cached or fresh from Gemini)
```

### 8.3 — Logging a Meal

```
User clicks "+ Log Meal"
        │
        ▼
  /log page opens
        │
        ▼
  User types food name in search bar
  (e.g. "banana")
        │
        ▼
  Debounced API call (300ms)
  GET /api/v1/meals/search?q=banana
        │
        ▼
  Results list appears
  (name, calories per serving, macros)
        │
        ▼
  User clicks a result
        │
        ▼
  MealForm appears:
  - Quantity (number input)
  - Serving unit (dropdown)
  - Meal type (breakfast/lunch/dinner/snack)
  - Date (defaults to today)
        │
        ▼
  User clicks "Log Meal"
        │
        ▼
  POST /api/v1/meals/log
        │
        ▼
  Success toast notification
        │
        ▼
  Redirect → /dashboard
  (totals now updated)
```

### 8.4 — Viewing Weekly Progress

```
User clicks "Progress" in nav
        │
        ▼
  /progress page mounts
        │
        ▼
  GET /api/v1/progress?range=7d
        │
        ▼
  Chart.js bar chart renders:
  - X axis: last 7 days
  - Y axis: calories
  - Colour bands: protein / carbs / fat
        │
        ▼
  Summary stats below chart:
  - Average daily calories
  - Days goal was met ✅
  - Best day / worst day
```

### 8.5 — Getting an AI Suggestion

```
User clicks "Suggest a Meal" button
        │
        ▼
  Loading spinner appears
        │
        ▼
  GET /api/v1/suggestions
        │
        ▼
  Backend reads today's meals from Firestore
        │
        ▼
  Constructs Gemini prompt:
  ┌──────────────────────────────────────────┐
  │ "The user has consumed 900 calories     │
  │  today: 30g protein, 120g carbs, 25g   │
  │  fat. Their daily goal is 1800 cal.     │
  │  Suggest one healthy meal for dinner    │
  │  with approximate nutrition values.     │
  │  Keep it concise (3-4 sentences)."      │
  └──────────────────────────────────────────┘
        │
        ▼
  Vertex AI (Gemini 1.5 Flash) responds
        │
        ▼
  Response cached in Firestore for today
  (avoids repeated API calls)
        │
        ▼
  Suggestion card renders on dashboard
```

---

## 9. Data Flow Diagrams

### 9.1 — Authentication Data Flow

```
Browser                Firebase Auth         Backend              Firestore
   │                        │                    │                    │
   │─── Sign in with ──────▶│                    │                    │
   │    Google               │                    │                    │
   │                        │                    │                    │
   │◀── ID Token ───────────│                    │                    │
   │                        │                    │                    │
   │─── API Request ────────────────────────────▶│                    │
   │    (Bearer token)                            │                    │
   │                        │                    │                    │
   │                        │◀── Verify Token ───│                    │
   │                        │─── Valid ─────────▶│                    │
   │                                             │                    │
   │                                             │─── Get/Create ────▶│
   │                                             │    User Doc         │
   │◀─────────────────────────── Response ───────│                    │
```

### 9.2 — Meal Log Data Flow

```
Browser              Backend             Food API           Firestore
   │                    │                    │                  │
   │── Search query ───▶│                    │                  │
   │                    │── Search food ────▶│                  │
   │                    │◀─ Results ─────────│                  │
   │◀─ Search results ──│                    │                  │
   │                    │                    │                  │
   │── Log meal ────────▶│                   │                  │
   │                    │── Write meal doc ────────────────────▶│
   │                    │◀─ Confirm ───────────────────────────│
   │◀─ Success ─────────│                                       │
```

### 9.3 — AI Suggestion Data Flow

```
Browser            Backend           Firestore          Vertex AI
   │                  │                  │                  │
   │── Get suggest ──▶│                  │                  │
   │                  │── Check cache ──▶│                  │
   │                  │◀─ No cache ──────│                  │
   │                  │── Read today's ─▶│                  │
   │                  │   meals           │                  │
   │                  │◀─ Meal data ──────│                  │
   │                  │                              │
   │                  │── Send prompt ───────────────────────▶│
   │                  │◀─ Suggestion ─────────────────────────│
   │                  │── Cache result ──▶│                  │
   │◀─ Suggestion ────│                  │                  │
```

---

## 10. Error Handling Workflow

### Frontend Error Handling

```
API call made
      │
      ▼
  Response received
      │
  ┌───┴────────────────────┐
  │ Status 200-299         │ Status 400-599
  │ ✅ Success             │ ❌ Error
  │ Update UI state        │
  └───────────────────────▼
                    Parse error.message
                          │
                    ┌─────┴──────────────────┐
                    │ 401 Unauthenticated     │ Other errors
                    │ Redirect to /login      │ Show toast notification
                    └─────────────────────────┘
```

### Backend Error Handling

```
Request arrives
      │
      ▼
  Try/catch in controller
      │
  ┌───┴───────────────────────┐
  │ Success                   │ Error thrown
  │ Return 200 + data         │
  └──────────────────────────▼
                       Identify error type
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
         Validation      Firebase          External
         Error           Auth Error        API Error
         400 + details   401               502 + retry
```

### Standard Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "quantity must be a positive number",
    "field": "quantity"
  }
}
```

### Error Codes Reference

| Code | HTTP Status | Meaning |
|---|---|---|
| `UNAUTHENTICATED` | 401 | Missing or invalid Firebase token |
| `VALIDATION_ERROR` | 400 | Invalid request body or params |
| `NOT_FOUND` | 404 | Resource does not exist |
| `RATE_LIMITED` | 429 | Too many requests from this IP |
| `EXTERNAL_API_ERROR` | 502 | Food API or Vertex AI unavailable |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

*NutriTrack Workflow Document — v1.0*
