const validator = require('validator');

/**
 * Kiểm tra URL gốc có hợp lệ không
 * - Phải là URL hợp lệ
 * - Phải bắt đầu bằng http hoặc https
 * @param {string} url - URL cần kiểm tra
 * @returns {{ valid: boolean, message?: string }}
 */
const isValidUrl = (url) => {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return { valid: false, message: 'URL không được để trống' };
  }

  const trimmed = url.trim();

  if (!validator.isURL(trimmed, {
    protocols: ['http', 'https'],
    require_protocol: true,
    require_tld: false, // Cho phép localhost và IP address
  })) {
    return {
      valid: false,
      message: 'URL không hợp lệ. Phải bắt đầu bằng http:// hoặc https://',
    };
  }

  return { valid: true };
};

module.exports = { isValidUrl };
