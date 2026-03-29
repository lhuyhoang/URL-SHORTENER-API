// Unit test cho urlValidator service
const { isValidUrl } = require('../src/services/urlValidator');

describe('urlValidator - isValidUrl()', () => {
  describe('URL hợp lệ', () => {
    it('chấp nhận URL https hợp lệ', () => {
      expect(isValidUrl('https://www.google.com').valid).toBe(true);
    });

    it('chấp nhận URL http hợp lệ', () => {
      expect(isValidUrl('http://example.com').valid).toBe(true);
    });

    it('chấp nhận URL có path phức tạp', () => {
      expect(isValidUrl('https://github.com/user/repo?tab=readme').valid).toBe(true);
    });

    it('chấp nhận URL có port', () => {
      expect(isValidUrl('http://localhost:3000/api').valid).toBe(true);
    });

    it('chấp nhận URL có fragment (#)', () => {
      expect(isValidUrl('https://example.com/page#section').valid).toBe(true);
    });
  });

  describe('URL không hợp lệ', () => {
    it('từ chối chuỗi rỗng', () => {
      const result = isValidUrl('');
      expect(result.valid).toBe(false);
      expect(result.message).toBeDefined();
    });

    it('từ chối null', () => {
      const result = isValidUrl(null);
      expect(result.valid).toBe(false);
    });

    it('từ chối undefined', () => {
      const result = isValidUrl(undefined);
      expect(result.valid).toBe(false);
    });

    it('từ chối URL không có protocol (ftp)', () => {
      const result = isValidUrl('ftp://example.com');
      expect(result.valid).toBe(false);
    });

    it('từ chối URL thiếu protocol (không có http/https)', () => {
      const result = isValidUrl('www.google.com');
      expect(result.valid).toBe(false);
    });

    it('từ chối chuỗi không phải URL', () => {
      const result = isValidUrl('không phải url');
      expect(result.valid).toBe(false);
    });

    it('từ chối URL chỉ là khoảng trắng', () => {
      const result = isValidUrl('   ');
      expect(result.valid).toBe(false);
    });

    it('trả về message lỗi rõ ràng khi không hợp lệ', () => {
      const result = isValidUrl('invalid-url');
      expect(result.valid).toBe(false);
      expect(typeof result.message).toBe('string');
      expect(result.message.length).toBeGreaterThan(0);
    });
  });
});
