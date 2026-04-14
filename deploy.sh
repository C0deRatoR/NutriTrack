#!/bin/bash

# NutriTrack — Professional GCP Deployment Script
# ----------------------------------------------
# Run this from the project root.
# Make sure you've run 'gcloud auth login' and 'firebase login'.

project_id="gen-lang-client-0899810486"
region="us-central1"

echo "🚀 Starting NutriTrack Deployment to GCP..."

# 1. Backend Build & Deploy (Cloud Run)
echo "📦 Building Backend Container..."
gcloud builds submit --tag gcr.io/$project_id/api ./backend --project $project_id

echo "☁️ Deploying Backend to Cloud Run..."
gcloud run deploy nutritrack-api \
  --image gcr.io/$project_id/api \
  --platform managed \
  --region $region \
  --allow-unauthenticated \
  --project $project_id \
  --set-env-vars="NODE_ENV=production,VERTEX_AI_PROJECT_ID=$project_id,VERTEX_AI_LOCATION=$region,ALLOWED_ORIGIN=https://$project_id.web.app"

# Capture the Service URL for the frontend
backend_url=$(gcloud run services describe nutritrack-api --platform managed --region $region --format 'value(status.url)' --project $project_id)

echo "✅ Backend Live at: $backend_url"

# 2. Frontend Build & Deploy (Firebase)
echo "🎨 Building Frontend..."
cd frontend
# Inject the backend URL into the production build
export VITE_API_BASE_URL="$backend_url/api/v1"
npm install && npm run build

echo "🔥 Deploying to Firebase Hosting..."
firebase deploy --only hosting --project $project_id

echo "🎉 Deployment Complete!"
echo "----------------------------------------------"
echo "Frontend: https://$project_id.web.app"
echo "Backend:  $backend_url"
