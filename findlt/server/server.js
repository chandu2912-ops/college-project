import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import claimRoutes from './routes/claimRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

// Health & DB status endpoint
app.get('/api/health', (_req, res) => {
  const readyState = mongoose.connection.readyState; // 1 = connected
  res.json({
    status: 'ok',
    service: 'FindIt AI Backend',
    database: readyState === 1 ? 'connected' : 'disconnected',
    readyState,
  });
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/notifications', notificationRoutes);

// Start server after attempting DB connection
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`FindIt AI Express server running on http://localhost:${PORT}`);
  });
});
