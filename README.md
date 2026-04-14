# URL Shortener Service

A production-ready URL Shortener backend built with Node.js, Express.js, MongoDB, and Mongoose.

## Features

- Create short URLs from long URLs
- Redirect short URL to original URL
- Expiration support for links
- Duplicate URL prevention (reuses existing active short URL)
- Invalid and expired link handling
- Analytics support (`clickCount`, `createdAt`, `expiresAt`)
- Base62 short code generation with collision-safe creation flow
- Indexed MongoDB lookups for performance
- Clean architecture with controllers/services/models/routes/middleware
- Request validation and centralized error handling
- API-level rate limiting and security headers

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- express-validator
- express-rate-limit
- helmet
- morgan

## Project Structure

```text
.
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── src
    ├── app.js
    ├── server.js
    ├── config
    │   └── database.js
    ├── controllers
    │   └── url.controller.js
    ├── middleware
    │   ├── asyncHandler.js
    │   ├── errorHandler.js
    │   ├── notFound.js
    │   ├── rateLimiter.js
    │   └── validateRequest.js
    ├── models
    │   ├── counter.model.js
    │   └── url.model.js
    ├── routes
    │   ├── redirect.routes.js
    │   └── url.routes.js
    ├── services
    │   └── url.service.js
    ├── utils
    │   └── base62.js
    └── validators
        └── url.validator.js
```

## API Endpoints

### 1) Create Short URL

- **Method:** `POST`
- **Path:** `/api/shorten`
- **Body:**

```json
{
  "originalUrl": "https://example.com/some/very/long/path",
  "expiresAt": "2026-12-31T23:59:59.000Z"
}
```

`expiresAt` is optional. If omitted, server applies `DEFAULT_EXPIRY_DAYS`.

- **Success Response (new):**

```json
{
  "success": true,
  "message": "Short URL created successfully.",
  "data": {
    "originalUrl": "https://example.com/some/very/long/path",
    "shortCode": "bM",
    "shortUrl": "http://localhost:5000/bM",
    "clickCount": 0,
    "createdAt": "2026-04-14T17:15:00.000Z",
    "expiresAt": "2026-04-21T17:15:00.000Z"
  }
}
```

- **Success Response (reused):**

```json
{
  "success": true,
  "message": "Existing short URL reused.",
  "data": {
    "originalUrl": "https://example.com/some/very/long/path",
    "shortCode": "bM",
    "shortUrl": "http://localhost:5000/bM",
    "clickCount": 3,
    "createdAt": "2026-04-14T17:15:00.000Z",
    "expiresAt": "2026-04-21T17:15:00.000Z"
  }
}
```

### 2) Redirect to Original URL

- **Method:** `GET`
- **Path:** `/:shortCode`
- **Behavior:**
  - `302` redirect if active
  - `404` if not found
  - `410` if expired

### 3) Get URL Stats

- **Method:** `GET`
- **Path:** `/api/stats/:shortCode`
- **Success Response:**

```json
{
  "success": true,
  "data": {
    "shortCode": "bM",
    "originalUrl": "https://example.com/some/very/long/path",
    "clickCount": 8,
    "createdAt": "2026-04-14T17:15:00.000Z",
    "expiresAt": "2026-04-21T17:15:00.000Z",
    "isExpired": false
  }
}
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/url-shortener
BASE_URL=http://localhost:5000
DEFAULT_EXPIRY_DAYS=7
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=200
```

## Local Setup

### Prerequisites

- Node.js 18+
- MongoDB running locally or remotely

### Steps

1. Install dependencies:

```bash
npm install
```

2. Create `.env`:

```powershell
Copy-Item .env.example .env
```

3. Start in development:

```bash
npm run dev
```

Or production start:

```bash
npm start
```

4. Health check:

```http
GET /health
```

## Performance and Data Design

- `shortCode` is unique and indexed for O(1)-style lookup behavior in practice
- `originalUrl` is indexed to quickly detect duplicates
- Counter-based sequence + Base62 encoding provides deterministic and compact short codes
- Collision handling is retry-safe on unique index conflict

## Error Handling

- Validation errors return `400`
- Missing routes return `404`
- Expired links return `410`
- Rate limit excess returns `429`
- Unhandled server errors return `500`

## Security and Reliability

- `helmet` for secure HTTP headers
- Global request rate limiting for abuse control
- Centralized async + error middleware for stable error flow
- Input validation on body and route params

---

Created by Vansh Sharma
