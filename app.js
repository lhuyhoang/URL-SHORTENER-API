require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const urlRoutes = require('./src/routes/urlRoutes');
const redirectRoute = require('./src/routes/redirectRoute');
const { errorHandler, notFound } = require('./src/middlewares/error');
const { globalLimiter } = require('./src/middlewares/rateLimit');

const app = express();

// ─── Kết nối Database ────────────────────────────────────────────────────────
connectDB();

// ─── Middlewares ─────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(globalLimiter); // Rate limit toàn cục

// ─── Health check ────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'URL Shortener API đang hoạt động 🚀',
    timestamp: new Date().toISOString(),
  });
});

// ─── Routes API ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);   // /api/auth/register, /api/auth/login, /api/auth/me
app.use('/api', urlRoutes);         // /api/shorten, /api/urls, /api/urls/:shortCode/stats

// ─── Redirect Route (phải đặt CUỐI để không xung đột với /api/...) ──────────
app.use('/', redirectRoute);        // /:shortCode → redirect 301

// ─── 404 & Error Handlers ────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Khởi động server ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
