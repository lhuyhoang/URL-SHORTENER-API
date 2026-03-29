const Url = require('../models/Url');
const Click = require('../models/Click');
const { generateShortCode, isUniqueCode } = require('../services/shortCodeGenerator');
const { isValidUrl } = require('../services/urlValidator');

/**
 * POST /api/shorten
 * Rút gọn URL. Hỗ trợ custom alias
 */
const shortenUrl = async (req, res, next) => {
  try {
    const { originalUrl, customAlias } = req.body;

    // 1. Validate URL gốc
    const validation = isValidUrl(originalUrl);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message });
    }

    let shortCode;
    let isCustom = false;

    // 2. Xử lý custom alias
    if (customAlias) {
      const alias = customAlias.trim();

      // Validate alias: chỉ chấp nhận alphanumeric và dấu gạch ngang
      if (!/^[a-zA-Z0-9-_]{3,20}$/.test(alias)) {
        return res.status(400).json({
          error:
            'Custom alias chỉ được chứa chữ cái, số, dấu gạch ngang (-) hoặc (_). Độ dài 3–20 ký tự.',
        });
      }

      // Kiểm tra alias có unique không
      const unique = await isUniqueCode(alias);
      if (!unique) {
        return res.status(409).json({ error: `Alias "${alias}" đã được sử dụng. Vui lòng chọn alias khác.` });
      }

      shortCode = alias;
      isCustom = true;
    } else {
      // 3. Tự động sinh mã ngẫu nhiên 6 ký tự
      shortCode = await generateShortCode(6);
    }

    // 4. Tạo document URL mới
    const url = await Url.create({
      originalUrl: originalUrl.trim(),
      shortCode,
      isCustomAlias: isCustom,
      userId: req.user ? req.user._id : null,
    });

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    const shortUrl = `${baseUrl}/${shortCode}`;

    res.status(201).json({
      message: 'Rút gọn URL thành công!',
      shortUrl,
      shortCode,
      originalUrl: url.originalUrl,
      isCustomAlias: url.isCustomAlias,
      clicks: 0,
      createdAt: url.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /:shortCode
 * Redirect đến URL gốc (301), tăng counter clicks, lưu click detail.
 */
const redirectUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode });
    if (!url) {
      return res.status(404).json({ error: `Không tìm thấy link với mã "${shortCode}".` });
    }

    // Tăng clicks
    await Url.findByIdAndUpdate(url._id, { $inc: { clicks: 1 } });

    // Lưu thông tin click chi tiết
    await Click.create({
      urlId: url._id,
      ip: req.ip || req.connection?.remoteAddress || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
    });

    // Redirect 301 về URL gốc
    return res.redirect(301, url.originalUrl);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/urls/:shortCode/stats
 * Xem thống kê chi tiết của một link rút gọn.
 */
const getStats = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode }).populate('userId', 'username email');
    if (!url) {
      return res.status(404).json({ error: `Không tìm thấy link với mã "${shortCode}".` });
    }

    // Lấy 10 click gần nhất
    const recentClicks = await Click.find({ urlId: url._id })
      .sort({ clickedAt: -1 })
      .limit(10)
      .select('ip userAgent clickedAt -_id');

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

    res.status(200).json({
      shortCode: url.shortCode,
      shortUrl: `${baseUrl}/${url.shortCode}`,
      originalUrl: url.originalUrl,
      isCustomAlias: url.isCustomAlias,
      clicks: url.clicks,
      createdAt: url.createdAt,
      updatedAt: url.updatedAt,
      owner: url.userId ? { username: url.userId.username, email: url.userId.email } : null,
      recentClicks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/urls
 * Lấy danh sách tất cả link của user đang đăng nhập (yêu cầu JWT).
 */
const getUserUrls = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [urls, total] = await Promise.all([
      Url.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-userId'),
      Url.countDocuments({ userId: req.user._id }),
    ]);

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

    const result = urls.map((url) => ({
      shortCode: url.shortCode,
      shortUrl: `${baseUrl}/${url.shortCode}`,
      originalUrl: url.originalUrl,
      isCustomAlias: url.isCustomAlias,
      clicks: url.clicks,
      createdAt: url.createdAt,
    }));

    res.status(200).json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      urls: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/urls/:shortCode
 * Xóa link rút gọn (chỉ owner được xóa). Yêu cầu JWT.
 */
const deleteUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode });
    if (!url) {
      return res.status(404).json({ error: `Không tìm thấy link với mã "${shortCode}".` });
    }

    // Kiểm tra quyền: chỉ owner mới được xóa
    if (!url.userId || url.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Bạn không có quyền xóa link này.' });
    }

    // Xóa URL và tất cả click liên quan
    await Promise.all([
      Url.findByIdAndDelete(url._id),
      Click.deleteMany({ urlId: url._id }),
    ]);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { shortenUrl, redirectUrl, getStats, getUserUrls, deleteUrl };
