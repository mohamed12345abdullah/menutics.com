import app from '../src/app.js';
import { connectDatabase } from '../src/config/database.js';

/**
 * Vercel Serverless Function entry point.
 * Ensures MongoDB connection reuse for API routes before delegating to Express.
 */
export default async function handler(req, res) {
  if (req.url?.startsWith('/api/')) {
    try {
      await connectDatabase();
    } catch (error) {
      console.error('Database connection error:', error.message);
      return res.status(500).json({
        success: false,
        message:
          process.env.NODE_ENV === 'production'
            ? 'Internal Server Error'
            : error.message || 'Database connection failed',
      });
    }
  }

  return new Promise((resolve) => {
    res.once('finish', resolve);
    res.once('close', resolve);
    app(req, res);
  });
}
