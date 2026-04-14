/**
 * Auth Middleware — Mock Firebase Token Verification
 * When Firebase is configured, replace with firebase-admin SDK verification.
 */

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // For development: allow requests without token using a default mock user
    req.uid = 'mock-user-001';
    return next();
  }

  const token = authHeader.split(' ')[1];

  // Mock token verification — in production, use:
  // const decoded = await admin.auth().verifyIdToken(token);
  // req.uid = decoded.uid;
  if (token === 'invalid') {
    return res.status(401).json({
      error: { code: 'UNAUTHENTICATED', message: 'Token is missing or invalid' },
    });
  }

  req.uid = 'mock-user-001';
  next();
}

module.exports = authMiddleware;
