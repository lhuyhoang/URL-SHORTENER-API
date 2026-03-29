# URL Shortener API 🔗

RESTful API dịch vụ rút gọn URL tương tự Bitly / TinyURL. Xây dựng với **Node.js + Express + MongoDB (Mongoose)**.

---

## Tính năng

- ✅ Rút gọn URL dài thành link ngắn (6 ký tự alphanumeric ngẫu nhiên)
- ✅ Custom alias: tự đặt tên link theo ý muốn
- ✅ Redirect 301 về URL gốc khi truy cập link ngắn
- ✅ Thống kê số lần click, xem 10 click gần nhất (IP, user-agent, thời gian)
- ✅ Rate limiting: 100 request / IP / phút cho endpoint shorten
- ✅ Authentication JWT: đăng ký/đăng nhập, quản lý link cá nhân
- ✅ Chỉ owner mới được xóa link của mình
- ✅ Validation đầy đủ: URL phải hợp lệ, bắt đầu http/https
- ✅ Unit tests với Jest

---

## Yêu cầu

- Node.js >= 18
- MongoDB (local hoặc Atlas)

---

## Cài đặt

```bash
# 1. Clone project
git clone <repo-url>
cd url-shortener-api

# 2. Cài dependencies
npm install

# 3. Tạo file .env
cp .env.example .env
# Chỉnh sửa MONGO_URI và JWT_SECRET trong .env

# 4. Chạy development server
npm run dev
```

---

## Cấu hình `.env`

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/url-shortener
JWT_SECRET=your_super_secret_key_here
BASE_URL=http://localhost:3000
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/api/auth/register` | Đăng ký tài khoản | Không |
| POST | `/api/auth/login` | Đăng nhập, nhận JWT | Không |
| GET | `/api/auth/me` | Xem thông tin bản thân | JWT |

#### POST `/api/auth/register`
```json
// Request body
{
  "username": "Test_user",
  "email": "testuser1@example.com",
  "password": "password123"
}

// Response 201
{
  "message": "Đăng ký thành công!",
  "token": "eyJhbGc...",
  "user": { "id": "...", "username": "Test_user", "email": "testuser1@example.com" }
}
```

#### POST `/api/auth/login`
```json
// Request body
{
  "email": "testuer1@example.com",
  "password": "password123"
}

// Response 200
{
  "message": "Đăng nhập thành công!",
  "token": "eyJhbGc..."
}
```

---

### URL Shortener

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/api/shorten` | Rút gọn URL | Không (JWT tùy chọn) |
| GET | `/:shortCode` | Redirect 301 về URL gốc | Không |
| GET | `/api/urls/:shortCode/stats` | Xem thống kê link | Không |
| GET | `/api/urls` | Danh sách link của user | JWT |
| DELETE | `/api/urls/:shortCode` | Xóa link (chỉ owner) | JWT |

#### POST `/api/shorten`
```json
// Request body (auto-generate mã)
{
  "originalUrl": "https://www.google.com/very/long/url/here"
}

// Request body (custom alias - điểm thưởng)
{
  "originalUrl": "https://www.google.com/very/long/url/here",
  "customAlias": "my-google"
}

// Response 201
{
  "message": "Rút gọn URL thành công!",
  "shortUrl": "http://localhost:3000/abc123",
  "shortCode": "abc123",
  "originalUrl": "https://www.google.com/very/long/url/here",
  "isCustomAlias": false,
  "clicks": 0,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### GET `/:shortCode`
```
HTTP 301 → https://www.google.com/very/long/url/here
```

#### GET `/api/urls/:shortCode/stats`
```json
// Response 200
{
  "shortCode": "abc123",
  "shortUrl": "http://localhost:3000/abc123",
  "originalUrl": "https://www.google.com/...",
  "clicks": 42,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "owner": { "username": "john_doe", "email": "john@example.com" },
  "recentClicks": [
    { "ip": "127.0.0.1", "userAgent": "Mozilla/5.0...", "clickedAt": "2024-01-02T..." }
  ]
}
```

#### GET `/api/urls` _(yêu cầu JWT)_
```
Authorization: Bearer eyJhbGc...
```
```json
// Response 200
{
  "total": 5,
  "page": 1,
  "totalPages": 1,
  "urls": [
    {
      "shortCode": "abc123",
      "shortUrl": "http://localhost:3000/abc123",
      "originalUrl": "https://google.com",
      "clicks": 42,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### DELETE `/api/urls/:shortCode` _(yêu cầu JWT + là owner)_
```
Authorization: Bearer eyJhbGc...
Response: 204 No Content
```

---

## Error Responses

| Status | Ý nghĩa |
|--------|---------|
| 400 | Dữ liệu không hợp lệ (URL sai, thiếu trường) |
| 401 | Chưa đăng nhập hoặc token hết hạn |
| 403 | Không có quyền thực hiện |
| 404 | Không tìm thấy resource |
| 409 | Xung đột (alias đã tồn tại, email đã dùng) |
| 429 | Rate limit - quá nhiều request |
| 500 | Lỗi server nội bộ |

```json
// Format lỗi chung
{ "error": "Mô tả lỗi" }
```

---

## Chạy Tests

```bash
# Chạy unit tests
npm test

# Chạy với coverage report
npm run test:coverage
```

Tests cover:
- `shortCodeGenerator`: tạo mã ngẫu nhiên, kiểm tra unique
- `urlValidator`: validate URL hợp lệ/không hợp lệ

---

## Cấu trúc dự án

```
url-shortener-api/
├── src/
│   ├── config/
│   │   └── db.js                 # Kết nối MongoDB
│   ├── controllers/
│   │   ├── authController.js     # Register, login, getMe
│   │   └── urlController.js      # Shorten, redirect, stats, list, delete
│   ├── middlewares/
│   │   ├── auth.js               # JWT authenticate + optionalAuth
│   │   ├── rateLimit.js          # express-rate-limit
│   │   └── error.js              # Global error handler
│   ├── models/
│   │   ├── Url.js                # Schema URL rút gọn
│   │   ├── User.js               # Schema User (bcrypt hash)
│   │   └── Click.js              # Schema tracking click (IP, UA)
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth/*
│   │   ├── urlRoutes.js          # /api/shorten, /api/urls/*
│   │   └── redirectRoute.js      # /:shortCode → redirect
│   └── services/
│       ├── shortCodeGenerator.js # nanoid + uniqueness check
│       └── urlValidator.js       # validator.isURL
├── tests/
│   ├── shortCodeGenerator.test.js
│   └── urlValidator.test.js
├── app.js                        # Entry point
├── .env                          # Biến môi trường (không commit)
├── .env.example                  # Template .env
├── .gitignore
├── package.json
└── README.md
```

---

## Tính năng

- ✅ **Authentication & Authorization**: JWT + bcrypt, chỉ owner quản lý/xóa link
- ✅ **Custom alias**: Người dùng tự đặt shortCode (3–20 ký tự, alphanumeric/-/_)
- ✅ **Click tracking chi tiết**: Lưu IP, User-Agent, timestamp vào model `Click` riêng
- ✅ **Unit tests**: Jest test cho `shortCodeGenerator` và `urlValidator`
- ✅ **Mongoose + Schema validation** đầy đủ

---

## Postman Collection

Import file `postman_collection.json` vào Postman để test tất cả endpoints.

**Biến môi trường Postman:**
- `base_url`: `http://localhost:3000`
- `token`: _(tự động điền sau khi login)_
