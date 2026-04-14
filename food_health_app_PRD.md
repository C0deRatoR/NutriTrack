# 🥗 NutriTrack — Food & Health App
## Product Requirements Document (PRD) + Workflow
**Version:** 1.0  
**Type:** Hackathon Project  
**Deployment:** Google Cloud Platform (GCP)  
**Evaluation Focus:** Google Services · Code Quality · Security · Efficiency · Testing · Accessibility

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Goals & Success Metrics](#3-goals--success-metrics)
4. [User Personas](#4-user-personas)
5. [Feature List](#5-feature-list)
6. [Tech Stack](#6-tech-stack)
7. [GCP Architecture](#7-gcp-architecture)
8. [Application Workflow](#8-application-workflow)
9. [API Design](#9-api-design)
10. [Database Schema](#10-database-schema)
11. [Security Plan](#11-security-plan)
12. [Testing Strategy](#12-testing-strategy)
13. [Accessibility Standards](#13-accessibility-standards)
14. [Evaluation Criteria Alignment](#14-evaluation-criteria-alignment)
15. [Project Timeline](#15-project-timeline)
16. [Out of Scope](#16-out-of-scope)

---

## 1. Project Overview

**NutriTrack** is a web-based food and health tracking app that allows users to log daily meals, track nutritional intake, set health goals, and receive AI-powered diet suggestions — all deployed on GCP with standard, maintainable technologies.

The app is designed to be lightweight, accessible, and judge-friendly, leveraging native Google Cloud services wherever possible to score maximum points on Google-service usage.

---

## 2. Problem Statement

Many people struggle to maintain healthy eating habits because:

- Calorie and nutrient tracking is tedious and manual
- Food databases are complex and require expert knowledge to navigate
- Personalized dietary advice is expensive or inaccessible
- Existing apps are bloated with features irrelevant to casual users

**NutriTrack solves this** by providing a simple, fast, and intelligent way for anyone to track food, understand nutrition, and improve eating habits.

---

## 3. Goals & Success Metrics

### Primary Goals

- Let users log meals quickly via text or barcode scan
- Display daily nutritional summaries (calories, protein, carbs, fat)
- Provide AI-generated meal suggestions based on logged history
- Run entirely on GCP with zero self-managed servers

### Success Metrics (Hackathon Demo)

| Metric | Target |
|---|---|
| Meal log time | < 30 seconds per entry |
| Lighthouse Accessibility Score | ≥ 90 |
| API response time | < 500ms (p95) |
| Test coverage | ≥ 70% |
| Uptime during demo | 99.9% |

---

## 4. User Personas

### Persona 1 — Priya, 28, Working Professional
- Wants to lose weight and eat healthier but has little time
- Needs quick logging and simple summaries
- Uses her phone primarily

### Persona 2 — Arjun, 35, Fitness Enthusiast
- Tracks macros closely (protein, carbs, fat)
- Wants data visualisations over time
- Uses desktop and mobile

### Persona 3 — Sneha, 22, College Student
- New to nutrition tracking
- Needs guidance and suggestions
- Primarily mobile user, limited bandwidth

---

## 5. Feature List

### MVP Features (Hackathon Scope)

| # | Feature | Priority |
|---|---|---|
| F1 | User registration & login (Google Sign-In) | P0 |
| F2 | Meal logging via text search | P0 |
| F3 | Daily nutrition summary dashboard | P0 |
| F4 | Nutritional data via open food API | P0 |
| F5 | AI meal suggestions (Vertex AI / Gemini) | P1 |
| F6 | Weekly progress chart | P1 |
| F7 | Health goal setting (calorie target) | P1 |
| F8 | Barcode scan (Google ML Kit / Vision API) | P2 |
| F9 | Export report as PDF | P2 |

### Out of Scope (See Section 16)

- Native mobile apps (iOS/Android)
- Social features / sharing
- Integration with wearables

---

## 6. Tech Stack

> Deliberately simple and standard — no experimental frameworks.

### Frontend

| Layer | Choice | Reason |
|---|---|---|
| Framework | **React (Vite)** | Fast, widely used, easy to maintain |
| Styling | **Tailwind CSS** | Utility-first, no custom CSS complexity |
| Charts | **Chart.js** | Lightweight, well-documented |
| Auth | **Firebase Auth (Google Sign-In)** | Google service ✓, zero server auth code |
| Hosting | **Firebase Hosting** | Google service ✓, free CDN, easy deploy |

### Backend

| Layer | Choice | Reason |
|---|---|---|
| Runtime | **Node.js + Express** | Familiar, huge ecosystem |
| Containerisation | **Docker** | Portable, works with Cloud Run |
| Deployment | **Cloud Run (GCP)** | Google service ✓, serverless containers |
| Database | **Cloud Firestore** | Google service ✓, NoSQL, real-time |
| AI/ML | **Vertex AI (Gemini API)** | Google service ✓, diet suggestion engine |
| Food Data | **Open Food Facts API** | Free, open nutritional database |
| Logging | **Cloud Logging** | Google service ✓, automatic with Cloud Run |
| Secrets | **Secret Manager** | Google service ✓, secure API key storage |

### Why Not Complex?

- No Kubernetes (overkill for a hackathon)
- No microservices (single backend service is sufficient)
- No Redis cache (Firestore caching is adequate at this scale)

---

## 7. GCP Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                             │
│                  React App (Vite + Tailwind)                    │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                   FIREBASE HOSTING (CDN)                        │
│           Static assets served globally at the edge             │
└────────────────────────┬────────────────────────────────────────┘
                         │ REST API calls
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                  CLOUD RUN (Backend API)                        │
│              Node.js + Express — Docker container               │
│   Auto-scales to zero · HTTPS only · Managed SSL               │
└──────┬──────────────────┬───────────────────┬───────────────────┘
       │                  │                   │
       ▼                  ▼                   ▼
┌────────────┐   ┌──────────────────┐  ┌────────────────────┐
│  Firestore │   │  Vertex AI API   │  │  Cloud Vision API  │
│  Database  │   │  (Gemini model)  │  │  (Barcode Scan)    │
└────────────┘   └──────────────────┘  └────────────────────┘
       │
       ▼
┌─────────────────────┐   ┌──────────────────────┐
│   Secret Manager    │   │   Cloud Logging +    │
│   (API keys, env)   │   │   Cloud Monitoring   │
└─────────────────────┘   └──────────────────────┘
```

### GCP Services Used (Evaluation Checklist)

- ✅ Firebase Hosting — static frontend
- ✅ Firebase Auth — Google Sign-In
- ✅ Cloud Run — backend container
- ✅ Cloud Firestore — NoSQL database
- ✅ Vertex AI (Gemini) — AI meal suggestions
- ✅ Cloud Vision API — barcode scanning
- ✅ Secret Manager — secure credentials
- ✅ Cloud Logging — centralised logs
- ✅ Cloud Monitoring — uptime alerts

---

## 8. Application Workflow

### 8.1 Authentication Flow

```
User visits app
      │
      ▼
 Not logged in?
      │ Yes
      ▼
 Google Sign-In (Firebase Auth)
      │
      ▼
 Firebase issues ID token
      │
      ▼
 Token sent with every API request
      │
      ▼
 Backend verifies token via Firebase Admin SDK
      │
      ▼
 Request proceeds or returns 401
```

### 8.2 Meal Logging Flow

```
User types food name (e.g. "2 boiled eggs")
      │
      ▼
Frontend calls backend: POST /api/meals/search?q=boiled+eggs
      │
      ▼
Backend queries Open Food Facts API
      │
      ▼
Returns list of matching food items with nutrition data
      │
      ▼
User selects item + adjusts quantity/serving
      │
      ▼
Frontend calls: POST /api/meals/log
      │
      ▼
Backend saves to Firestore:
  users/{uid}/meals/{date}/{mealId}
      │
      ▼
Dashboard updates with new totals
```

### 8.3 AI Suggestion Flow

```
User clicks "Get Meal Suggestion"
      │
      ▼
Frontend calls: GET /api/suggestions
      │
      ▼
Backend reads today's logs from Firestore
      │
      ▼
Constructs prompt:
  "User has eaten X calories, Yg protein, Zg carbs.
   Their goal is N calories/day.
   Suggest a healthy next meal."
      │
      ▼
Sends prompt to Vertex AI (Gemini 1.5 Flash)
      │
      ▼
Returns suggestion as plain text
      │
      ▼
Displayed on dashboard
```

### 8.4 Weekly Progress Flow

```
User navigates to "Progress" tab
      │
      ▼
Frontend calls: GET /api/progress?range=7d
      │
      ▼
Backend reads 7 days of meal logs from Firestore
      │
      ▼
Aggregates daily calorie + macro totals
      │
      ▼
Returns structured data array
      │
      ▼
Chart.js renders line/bar chart
```

---

## 9. API Design

### Base URL
`https://nutritrack-api-<hash>-uc.a.run.app/api/v1`

### Authentication
All endpoints require `Authorization: Bearer <firebase-id-token>` header.

---

### Meals

**Search food items**
```
GET /meals/search?q={query}
Response: { results: [{ id, name, calories, protein, carbs, fat, serving_unit }] }
```

**Log a meal**
```
POST /meals/log
Body: { foodId, quantity, mealType: "breakfast|lunch|dinner|snack", date }
Response: { success: true, mealLogId }
```

**Get today's meals**
```
GET /meals/today
Response: { meals: [...], totals: { calories, protein, carbs, fat } }
```

**Delete a meal entry**
```
DELETE /meals/{mealLogId}
Response: { success: true }
```

---

### Progress

**Get progress summary**
```
GET /progress?range=7d|30d
Response: { days: [{ date, calories, protein, carbs, fat }] }
```

---

### Goals

**Set/update health goal**
```
PUT /goals
Body: { dailyCalorieTarget, proteinTarget, carbsTarget, fatTarget }
Response: { success: true }
```

**Get current goal**
```
GET /goals
Response: { dailyCalorieTarget, proteinTarget, carbsTarget, fatTarget }
```

---

### AI Suggestions

**Get AI meal suggestion**
```
GET /suggestions
Response: { suggestion: "Consider a grilled chicken salad..." }
```

---

### Error Format

All errors follow:
```json
{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Token is missing or invalid"
  }
}
```

---

## 10. Database Schema

### Firestore Collections

#### `users/{uid}`
```json
{
  "displayName": "Priya Sharma",
  "email": "priya@example.com",
  "createdAt": "2025-01-01T00:00:00Z",
  "goals": {
    "dailyCalorieTarget": 1800,
    "proteinTarget": 60,
    "carbsTarget": 200,
    "fatTarget": 60
  }
}
```

#### `users/{uid}/meals/{mealLogId}`
```json
{
  "date": "2025-01-01",
  "mealType": "lunch",
  "foodName": "Boiled Egg",
  "quantity": 2,
  "servingUnit": "large",
  "calories": 156,
  "protein": 12.6,
  "carbs": 1.1,
  "fat": 10.6,
  "loggedAt": "2025-01-01T12:30:00Z"
}
```

---

## 11. Security Plan

Security is a key evaluation criterion. The following measures are implemented:

### Authentication & Authorisation
- All routes protected with Firebase ID token verification
- Backend uses Firebase Admin SDK to validate tokens server-side
- Users can only read/write their own data (Firestore security rules enforce this)

### Firestore Security Rules
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

### API Security
- CORS restricted to the Firebase Hosting domain only
- All inputs validated and sanitised using `express-validator`
- Rate limiting applied with `express-rate-limit` (100 requests/15 min per IP)
- Helmet.js sets security HTTP headers

### Secret Management
- All API keys (Vertex AI, Open Food Facts) stored in GCP Secret Manager
- Environment variables injected into Cloud Run at runtime
- No secrets in code or `.env` files committed to version control

### Transport Security
- HTTPS enforced everywhere (Firebase Hosting + Cloud Run enforce TLS)
- HSTS headers enabled

---

## 12. Testing Strategy

### Unit Tests (Jest)
- All utility functions (calorie calculation, nutrition aggregation)
- API route handler logic (mocked Firestore + external APIs)
- Target: ≥ 70% line coverage

### Integration Tests (Supertest)
- Full request/response cycle for each API endpoint
- Test authenticated and unauthenticated paths
- Validate error response formats

### Frontend Tests (React Testing Library)
- Key user flows: login, food search, meal log, dashboard display
- Accessibility checks embedded in component tests

### End-to-End Tests (Playwright)
- Happy path: sign in → search food → log meal → view dashboard
- Run against staging URL before final demo

### Sample Test — Meal Logging Endpoint
```javascript
describe('POST /api/v1/meals/log', () => {
  it('returns 401 if no auth token', async () => {
    const res = await request(app).post('/api/v1/meals/log').send({});
    expect(res.status).toBe(401);
  });

  it('logs a valid meal entry', async () => {
    const res = await request(app)
      .post('/api/v1/meals/log')
      .set('Authorization', `Bearer ${testToken}`)
      .send({ foodId: 'egg-001', quantity: 2, mealType: 'lunch', date: '2025-01-01' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
```

### CI/CD
- GitHub Actions runs lint + unit tests on every pull request
- Successful merge to `main` auto-deploys backend to Cloud Run via `gcloud run deploy`
- Firebase Hosting auto-deploys on merge via `firebase deploy --only hosting`

---

## 13. Accessibility Standards

Target: **WCAG 2.1 AA compliance**

### Implementation

| Area | Requirement | Implementation |
|---|---|---|
| Colour contrast | ≥ 4.5:1 for text | Tailwind theme uses tested accessible palette |
| Keyboard navigation | All interactive elements reachable via Tab | Native HTML elements + focus ring styles |
| Screen reader support | Meaningful labels on all inputs | `aria-label`, `aria-describedby` on all form controls |
| Semantic HTML | Proper heading hierarchy (h1 → h2 → h3) | Enforced in React component structure |
| Images | Alt text on all images | Required prop in Image component |
| Error messages | Inline, linked to field via `aria-describedby` | Validated in all form components |
| Motion | Respects `prefers-reduced-motion` | Tailwind `motion-reduce` variant used |
| Font size | Minimum 16px body text | Default Tailwind base set to 1rem |
| Charts | Non-colour indicators for data | Chart.js patterns + text labels alongside colours |

### Tooling
- **Axe DevTools** browser extension used during development
- **Lighthouse** accessibility audit run before demo submission (target ≥ 90)
- **eslint-plugin-jsx-a11y** enforces accessible JSX at lint time

---

## 14. Evaluation Criteria Alignment

### ✅ Use of Google Services

| Service | Where Used |
|---|---|
| Firebase Auth | User login via Google Sign-In |
| Firebase Hosting | Frontend static hosting + CDN |
| Cloud Run | Backend container deployment |
| Cloud Firestore | Primary database |
| Vertex AI (Gemini) | AI meal suggestions |
| Cloud Vision API | Barcode food scanning |
| Secret Manager | Secure credential storage |
| Cloud Logging | Centralised application logs |
| Cloud Monitoring | Uptime and performance alerts |

### ✅ Code Quality
- ESLint + Prettier enforced on frontend and backend
- Clear modular folder structure: `routes/`, `controllers/`, `services/`, `middleware/`
- All functions documented with JSDoc comments
- No magic numbers — all constants in a `constants.js` file
- Git commit history is clean and descriptive

### ✅ Security
- Token-verified routes (no anonymous access to user data)
- Firestore security rules prevent cross-user data access
- Secrets in Secret Manager (not hardcoded)
- Input validation middleware on all POST/PUT routes
- Security headers via Helmet.js

### ✅ Efficiency
- Firestore queries use indexes and limit result sets
- Cloud Run scales to zero when idle (cost-efficient)
- Frontend bundles code-split by route using Vite
- AI calls cached per day per user in Firestore (no repeated Vertex calls)
- Open Food Facts results cached in memory for the session

### ✅ Testing
- Jest unit tests with ≥ 70% coverage
- Supertest integration tests for all API routes
- Playwright E2E for critical user flows
- GitHub Actions CI pipeline enforces tests before deploy

### ✅ Accessibility
- WCAG 2.1 AA targeted throughout
- Lighthouse accessibility score ≥ 90
- jsx-a11y linting enforced
- Keyboard navigable, screen-reader friendly, high-contrast design

---

## 15. Project Timeline

### Hackathon Sprint Plan

| Phase | Tasks | Time |
|---|---|---|
| **Setup** | Repo, GCP project, Firebase init, Cloud Run boilerplate | Hour 1–2 |
| **Auth** | Firebase Auth integration, token middleware, Firestore user creation | Hour 2–4 |
| **Meal Logging** | Food search API, log endpoint, Firestore writes, frontend form | Hour 4–8 |
| **Dashboard** | Today's totals, nutrition breakdown UI, goal display | Hour 8–11 |
| **AI Suggestions** | Vertex AI integration, prompt engineering, frontend card | Hour 11–14 |
| **Progress Chart** | Weekly query, Chart.js visualisation | Hour 14–16 |
| **Security Hardening** | Helmet, rate limiting, Firestore rules, Secret Manager | Hour 16–18 |
| **Testing** | Jest unit tests, Supertest integration, Playwright E2E | Hour 18–21 |
| **Accessibility Audit** | Lighthouse, axe, keyboard testing, fixes | Hour 21–23 |
| **Final Deploy & Demo Prep** | Production deploy, README, demo script | Hour 23–24 |

---

## 16. Out of Scope

The following are explicitly excluded from the hackathon build:

- Native iOS/Android apps (web-responsive only)
- Meal photo recognition (beyond barcode scan)
- Social / community features
- Integration with fitness trackers (Fitbit, Apple Watch)
- Custom food database ingestion
- Offline mode / PWA capabilities
- Multi-language / i18n support
- Payment or premium tier

These can be added post-hackathon.

---

## Appendix A — Folder Structure

```
nutritrack/
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route-level pages
│   │   ├── hooks/            # Custom React hooks
│   │   ├── services/         # API call functions
│   │   └── utils/            # Helpers (calorie calc, formatting)
│   ├── tests/                # React Testing Library tests
│   ├── .eslintrc.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── routes/           # Express route definitions
│   │   ├── controllers/      # Request handlers
│   │   ├── services/         # Business logic + external API calls
│   │   ├── middleware/        # Auth, validation, rate limit
│   │   └── constants.js
│   ├── tests/                # Jest + Supertest tests
│   ├── Dockerfile
│   └── .eslintrc.json
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml         # GitHub Actions pipeline
│
└── README.md
```

---

## Appendix B — Environment Variables

Stored in **GCP Secret Manager**, injected via Cloud Run:

```
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY
VERTEX_AI_PROJECT_ID
VERTEX_AI_LOCATION
OPEN_FOOD_FACTS_BASE_URL
ALLOWED_ORIGIN
```

---

*Document prepared for NutriTrack Hackathon Project — NutriTrack v1.0*
