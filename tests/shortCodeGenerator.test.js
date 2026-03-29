
jest.mock('../src/models/Url', () => ({
  findOne: jest.fn(),
}));

const Url = require('../src/models/Url');
const { generateShortCode, isUniqueCode } = require('../src/services/shortCodeGenerator');

describe('shortCodeGenerator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('isUniqueCode()', () => {
    it('trả về true nếu code chưa tồn tại trong DB', async () => {
      Url.findOne.mockResolvedValue(null); // Không tìm thấy → unique
      const result = await isUniqueCode('abc123');
      expect(result).toBe(true);
    });

    it('trả về false nếu code đã tồn tại trong DB', async () => {
      Url.findOne.mockResolvedValue({ shortCode: 'abc123' }); // Tìm thấy → không unique
      const result = await isUniqueCode('abc123');
      expect(result).toBe(false);
    });
  });

  describe('generateShortCode()', () => {
    it('sinh mã có đúng độ dài mặc định (6 ký tự)', async () => {
      Url.findOne.mockResolvedValue(null); // Luôn unique
      const code = await generateShortCode();
      expect(code).toHaveLength(6);
    });

    it('sinh mã có đúng độ dài tùy chỉnh (8 ký tự)', async () => {
      Url.findOne.mockResolvedValue(null);
      const code = await generateShortCode(8);
      expect(code).toHaveLength(8);
    });

    it('mã chỉ chứa ký tự alphanumeric (a-z, A-Z, 0-9)', async () => {
      Url.findOne.mockResolvedValue(null);
      const code = await generateShortCode(6);
      expect(code).toMatch(/^[a-zA-Z0-9]+$/);
    });

    it('sinh mã mới nếu lần đầu trùng (thử lại lần 2)', async () => {
      // Lần 1: trùng, lần 2: unique
      Url.findOne
        .mockResolvedValueOnce({ shortCode: 'xxxxxx' }) // lần 1 trùng
        .mockResolvedValue(null);                        // lần 2 unique

      const code = await generateShortCode(6);
      expect(code).toMatch(/^[a-zA-Z0-9]+$/);
      expect(Url.findOne).toHaveBeenCalledTimes(2);
    });

    it('các mã sinh ra không giống nhau (ngẫu nhiên)', async () => {
      Url.findOne.mockResolvedValue(null);
      const codes = await Promise.all([
        generateShortCode(),
        generateShortCode(),
        generateShortCode(),
        generateShortCode(),
        generateShortCode(),
      ]);
      const uniqueCodes = new Set(codes);
      // Rất khó để 5 mã ngẫu nhiên giống nhau (xác suất gần như 0)
      expect(uniqueCodes.size).toBeGreaterThan(1);
    });
  });
});
