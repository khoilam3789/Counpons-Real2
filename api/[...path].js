import mongoose from 'mongoose';
import app from '../backend/src/app.js';
import connectDB from '../backend/src/config/db.js';

let dbPromise;

const ensureDB = () => {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve();
  }

  if (!dbPromise) {
    dbPromise = connectDB().catch((error) => {
      console.error('[Vercel] DB Connection Failed:', error.message);
      dbPromise = null;
      throw error;
    });
  }

  return dbPromise;
};

export default async function handler(req, res) {
  try {
    await ensureDB();
    return app(req, res);
  } catch (error) {
    console.error('[Vercel] Handler Error:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      debug: process.env.NODE_ENV !== 'production' ? error.message : undefined,
    });
  }
}
