const { customAlphabet } = require('nanoid');
const Url = require('../models/Url');

// Bộ ký tự alphanumeric (a-z, A-Z, 0-9)
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Kiểm tra shortCode có tồn tại trong DB chưa
 * @param {string} code - Mã cần kiểm tra
 * @returns {Promise<boolean>} true nếu code chưa tồn tại (unique)
 */
const isUniqueCode = async (code) => {
  const existing = await Url.findOne({ shortCode: code });
  return !existing;
};

/**
 * Tự động sinh mã ngẫu nhiên 6 ký tự alphanumeric, đảm bảo unique
 * @param {number} length - Độ dài mã (mặc định 6)
 * @returns {Promise<string>} Mã unique
 */
const generateShortCode = async (length = 6) => {
  const generate = customAlphabet(alphabet, length);
  let code;
  let attempts = 0;

  // Thử tối đa 10 lần để tránh vòng lặp vô tận
  do {
    code = generate();
    attempts++;
    if (attempts > 10) {
      // Tăng độ dài nếu có quá nhiều xung đột
      code = customAlphabet(alphabet, length + 2)();
    }
  } while (!(await isUniqueCode(code)));

  return code;
};

module.exports = { generateShortCode, isUniqueCode };
