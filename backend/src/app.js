import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { successResponse } from './utils/apiResponse.js';
import AppError from './utils/AppError.js';
import errorHandler from './middlewares/errorHandler.js';

const app = express();

// ── Core middleware ────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://localhost:3000',
  /\.vercel\.app$/,
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    const isAllowed = allowedOrigins.some((allowed) =>
      allowed instanceof RegExp ? allowed.test(origin) : allowed === origin
    );
    if (isAllowed) return callback(null, true);
    callback(new Error(`CORS: Origin ${origin} not allowed`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Health check ───────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  successResponse(res, 200, 'Server is running', {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ── Routes will be mounted here in later phases ───────────────────────
app.use('/api/auth',  authRoutes);
app.use('/api',       publicRoutes);
app.use('/api/admin', adminRoutes);

// ── 404 handler for unknown routes ────────────────────────────────────
app.all('*', (req, res, next) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
});

// ── Global error handler (must be last) ───────────────────────────────
app.use(errorHandler);

export default app;
