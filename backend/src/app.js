/**
 * NutriTrack Backend — Express App Setup
 * Lightweight Node.js API for meal logging, nutrition tracking, and AI suggestions.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const mealsRouter = require('./routes/meals');
const progressRouter = require('./routes/progress');
const goalsRouter = require('./routes/goals');
const suggestionsRouter = require('./routes/suggestions');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Security Middleware ──
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

// ── Rate Limiting ──
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests from this IP, please try again later.',
    },
  },
});
app.use(limiter);

// ── Body Parsing ──
app.use(express.json({ limit: '1mb' }));

// ── Root Redirect ──
app.get('/', (req, res) => {
  res.redirect(process.env.ALLOWED_ORIGIN || 'http://localhost:5173');
});

// ── Health Check ──
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', service: 'nutritrack-api', timestamp: new Date().toISOString() });
});

// ── API Routes ──
app.use('/api/v1/meals', mealsRouter);
app.use('/api/v1/progress', progressRouter);
app.use('/api/v1/goals', goalsRouter);
app.use('/api/v1/suggestions', suggestionsRouter);

// ── 404 Handler ──
app.use((req, res) => {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` },
  });
});

// ── Global Error Handler ──
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
  });
});

app.listen(PORT, () => {
  console.log(`🥗 NutriTrack API running on http://localhost:${PORT}`);
});

module.exports = app;
