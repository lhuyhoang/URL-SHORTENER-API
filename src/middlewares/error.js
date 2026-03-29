/**
 * Global error handler middleware
 * Phải được đăng ký CUỐI CÙNG trong app.js (sau tất cả routes)
 */
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);

  // Lỗi Mongoose validation
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: 'Dữ liệu không hợp lệ', details: messages });
  }

  // Lỗi Mongoose duplicate key (ví dụ shortCode hoặc email đã tồn tại)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      error: `${field} đã tồn tại. Vui lòng dùng giá trị khác.`,
    });
  }

  // Lỗi JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Token không hợp lệ.' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token đã hết hạn.' });
  }

  // Lỗi Mongoose cast (ID không đúng format ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'ID không hợp lệ.' });
  }

  // Lỗi mặc định
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Lỗi máy chủ nội bộ.';
  res.status(statusCode).json({ error: message });
};

/**
 * Middleware xử lý route không tìm thấy (404)
 */
const notFound = (req, res, next) => {
  const error = new Error(`Không tìm thấy đường dẫn: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

module.exports = { errorHandler, notFound };
