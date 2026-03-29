const rateLimit = require('express-rate-limit');

/**
 * Rate limiter cho endpoint POST /api/shorten
 * Giới hạn: 100 request / IP / phút
 */
const shortenLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 phút
  max: 100,            // Tối đa 100 request
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Quá nhiều yêu cầu rút gọn URL. Vui lòng thử lại sau 1 phút.',
    retryAfter: '60 giây',
  },
});

/**
 * Rate limiter tổng quát cho toàn bộ API
 * Giới hạn: 300 request / IP / phút
 */
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Quá nhiều yêu cầu. Vui lòng thử lại sau.',
  },
});

module.exports = { shortenLimiter, globalLimiter };
