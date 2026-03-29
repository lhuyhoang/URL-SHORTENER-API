const mongoose = require('mongoose');
const validator = require('validator');

// Schema cho URL được rút gọn
const urlSchema = new mongoose.Schema(
  {
    // URL gốc cần rút gọn
    originalUrl: {
      type: String,
      required: [true, 'URL gốc là bắt buộc'],
      trim: true,
      validate: {
        validator: (v) =>
          validator.isURL(v, { protocols: ['http', 'https'], require_protocol: true }),
        message: 'URL gốc không hợp lệ, phải bắt đầu bằng http hoặc https',
      },
    },
    // Mã rút gọn
    shortCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    // Cờ xác định đây là custom alias hay tự động sinh
    isCustomAlias: {
      type: Boolean,
      default: false,
    },
    // Số lần click
    clicks: {
      type: Number,
      default: 0,
    },
    // User sở hữu 
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Url', urlSchema);
