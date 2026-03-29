const mongoose = require('mongoose');

// Schema lưu chi tiết mỗi lần click vào link rút gọn (điểm thưởng)
const clickSchema = new mongoose.Schema(
  {
    // Tham chiếu đến URL được click
    urlId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Url',
      required: true,
    },
    // Địa chỉ IP của người click
    ip: {
      type: String,
      default: 'unknown',
    },
    // Thông tin trình duyệt / thiết bị
    userAgent: {
      type: String,
      default: 'unknown',
    },
    // Thời điểm click
    clickedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

// Index để tăng tốc query theo urlId
clickSchema.index({ urlId: 1 });

module.exports = mongoose.model('Click', clickSchema);
