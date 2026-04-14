/**
 * Auth Middleware — Firebase Token Verification
 * Verifies JWT tokens from Firebase Auth.
 */

const admin = require('firebase-admin');

async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  // Development fallback: Allow mock user if explicitly configured or no header
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    if (process.env.NODE_ENV !== 'production') {
      req.uid = 'mock-user-001';
      return next();
    }
    return res.status(401).json({
      error: { code: 'UNAUTHENTICATED', message: 'No authorization header provided' },
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify the Firebase ID matching the token
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.uid = decodedToken.uid;
    next();
  } catch (error) {
    console.error('Auth Error:', error.message);
    
    // Fallback for development debugging
    if (process.env.NODE_ENV !== 'production' && token === 'dev-token') {
      req.uid = 'mock-user-001';
      return next();
    }

    return res.status(401).json({
      error: { code: 'UNAUTHENTICATED', message: 'Invalid or expired auth token' },
    });
  }
}

module.exports = authMiddleware;
