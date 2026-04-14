# NutriTrack Backend — Cloud Run Dockerfile
FROM node:20-alpine

# Use production environment
ENV NODE_ENV=production

# Set working directory
WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/

# Cloud Run listens on 8080 by default
ENV PORT=8080
EXPOSE 8080

# Start the application
CMD ["node", "src/app.js"]
