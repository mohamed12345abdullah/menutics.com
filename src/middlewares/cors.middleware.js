const getAllowedOrigins = () => {
  const raw = process.env.CORS_ORIGINS || '';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const isLocalDevOrigin = (origin) => {
  try {
    const { hostname } = new URL(origin);
    return hostname === 'localhost' || hostname === '127.0.0.1';
  } catch {
    return false;
  }
};

/**
 * Environment-driven CORS middleware.
 * Allows same-origin requests (such as Swagger UI), enforces CORS_ORIGINS
 * in production, and allows localhost origins during local development.
 */
export const corsMiddleware = (req, res, next) => {
  const origin = req.headers.origin;

  if (!origin) {
    return next();
  }

  const host = req.get('host');
  const requestOrigin = host ? `${req.protocol}://${host}` : null;
  const isSameOrigin = Boolean(requestOrigin && origin === requestOrigin);

  const allowedOrigins = getAllowedOrigins();
  const isProduction = process.env.NODE_ENV === 'production';

  const isAllowed =
    isSameOrigin ||
    allowedOrigins.includes(origin) ||
    (!isProduction && allowedOrigins.length === 0 && isLocalDevOrigin(origin));

  if (!isAllowed) {
    return res.status(403).json({
      success: false,
      message: 'Origin not allowed by CORS',
    });
  }

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  return next();
};
