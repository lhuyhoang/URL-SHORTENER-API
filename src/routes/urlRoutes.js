const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middlewares/auth');
const { shortenLimiter } = require('../middlewares/rateLimit');
const {
  shortenUrl,
  getUserUrls,
  getStats,
  deleteUrl,
} = require('../controllers/urlController');

router.post('/shorten', shortenLimiter, optionalAuth, shortenUrl);

// GET /api/urls - Lấy danh sách link của user (JWT bắt buộc)
router.get('/urls', authenticate, getUserUrls);

router.get('/urls/:shortCode/stats', getStats);

router.delete('/urls/:shortCode', authenticate, deleteUrl);

module.exports = router;
