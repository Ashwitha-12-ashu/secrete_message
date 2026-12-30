# SECRET BOX

> *"Some feelings are never spoken. Some secrets deserve to be revealed."*

**SECRET BOX** is a production-quality, full-stack anonymous class confession and live reveal platform built for college classroom entertainment events. Students can submit anonymous or named messages from their phones, organizers moderate everything from a protected admin dashboard, and approved secrets are unveiled one glowing envelope at a time in a cinematic full-screen projector presentation.

---

## Features

### Student Experience
- **Cinematic Landing Page** with dark velvet purple aesthetics, floating message cards, ambient particles, an animated layered envelope, "How It Works" guide, and transparent privacy explanation.
- **Mobile-First Submission Form** (`/submit`) with 6 categories:
  - Crush Confessions ❤️
  - Funny Memories 😂
  - Appreciation 🫶
  - Never Told 🤫
  - Friendly Roasts 🔥
  - Random Thoughts 💭
- **Live 500-character counter**, visual progress bar, optional receiver dedication, anonymous toggle (ON by default), optional sender name (only stored/shown when anonymous mode is OFF), validation, error handling, and double-submission protection.
- **Confirmation screen**: *"Your secret has safely entered the box! 💌"*

### Backend, Database & Security
- **Node.js + Express + MongoDB (Mongoose)** persistent storage.
- **Strict privacy-by-design**: When `isAnonymous` is `true`, `senderName` is stripped server-side before saving and never returned on public/presentation APIs. No IP addresses or personal identifiers are stored in MongoDB or displayed in the admin UI.
- **Authentication**: Bcrypt-hashed passwords + signed JWT stored in `HttpOnly` cookies (also accepts `Authorization: Bearer`). Zero hardcoded credentials in source code.
- **Safety & Sanitization**: HTML/script tag stripping, server-side `express-validator` checks, rate limiting on submit and login endpoints, and automatic flagging for profanity/abuse, phone numbers, email addresses, external links, and address hints.
- **REST API** with clean separation of public, auth, and protected admin endpoints.

### Protected Admin Dashboard (`/admin`)
- Live stats cards: **Total**, **Pending**, **Approved**, **Rejected**, plus **Flagged** count badge.
- Filter by status, category, flagged-only, and keyword search.
- Stage preview modal before approving.
- Edit messages to redact sensitive details before projecting.
- Toggle **Special Confetti Reveal** flag per message.
- Approve, reject, or permanently delete (with confirmation warning dialog).
- One-click **Launch Presentation** and secure logout.

### Cinematic Presentation Mode (`/presentation`)
- Optimized for **16:9 classroom projectors** and responsive on all screens.
- Dramatic intro screen with *"Tonight, some secrets will finally be heard."* and **START THE REVEAL**.
- **8-step envelope reveal sequence**: atmospheric background → optional suspense countdown (Off / 3s / 5s) → glowing sealed envelope → 3D Framer Motion flap opening & wax seal break → category reveal → smooth typing message reveal → receiver dedication → sender attribution (strictly omitted if anonymous) → holds until organizer advances.
- **Full Organizer Controls**: Next (`→`), Previous (`←`), Pause/Resume (`Space`), Restart, Exit (`Esc`), Shuffle, Random Surprise picker, Category-based reveal selector, Live Sync (polls every 15s and appends newly approved secrets without losing current position), Surprise Remaining Counter, subtle confetti (`canvas-confetti`) for special messages and finale, Fullscreen toggle, and an original synthesized Web Audio API ambient pad toggle (no copyrighted audio files).
- **Special Ending Screen**: *"Every secret had a story. Every message made this class more special."*

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router, canvas-confetti |
| Backend | Node.js (ESM), Express.js, Mongoose, Helmet, CORS, express-rate-limit, express-validator, bcryptjs, jsonwebtoken, cookie-parser |
| Database | MongoDB (local, Docker, or MongoDB Atlas) |

---

## Folder Structure

```text
secrete_message/
├── package.json                 # Convenience root scripts
├── docker-compose.yml           # Optional local MongoDB 7 container
├── .env.example                 # Root reference environment variables
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js            # Startup, DB connect, graceful shutdown
│       ├── app.js               # Express security, CORS, routes, error handlers
│       ├── config/
│       │   ├── env.js           # Env validation
│       │   └── db.js            # Mongoose connection helper
│       ├── models/
│       │   ├── Message.js       # Message schema, indexes, anonymity hook
│       │   └── Admin.js         # Admin schema + bcrypt helpers
│       ├── controllers/
│       │   ├── messageController.js
│       │   ├── authController.js
│       │   └── adminController.js
│       ├── routes/
│       │   ├── messageRoutes.js
│       │   ├── authRoutes.js
│       │   └── adminRoutes.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   ├── rateLimiters.js
│       │   ├── validate.js
│       │   └── errorHandler.js
│       ├── utils/
│       │   ├── constants.js
│       │   ├── sanitize.js      # XSS stripping, safety flags, strict serializers
│       │   └── shuffle.js       # Fisher-Yates shuffle
│       └── scripts/
│           └── createAdmin.js   # CLI script to create/update organizer account
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── constants/categories.js
        ├── services/api.js
        ├── context/AuthContext.jsx
        ├── hooks/
        │   ├── useDocumentTitle.js
        │   ├── useFullscreen.js
        │   └── useAmbientAudio.js
        ├── components/
        │   ├── BackgroundCanvas.jsx
        │   ├── BrandLogo.jsx
        │   ├── Navbar.jsx
        │   ├── GlowingEnvelope.jsx
        │   ├── CategoryBadge.jsx
        │   ├── StatusBadge.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── ConfirmModal.jsx
        │   ├── EditMessageModal.jsx
        │   └── PageTransition.jsx
        └── pages/
            ├── LandingPage.jsx
            ├── SubmitPage.jsx
            ├── AdminLoginPage.jsx
            ├── AdminDashboardPage.jsx
            └── PresentationPage.jsx
```

---

## Installation & Local Setup

### 1. Install dependencies
```bash
npm run install:all
```
Or individually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment Variables

Copy the example files:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env` with real values:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Backend API port | `5050` |
| `NODE_ENV` | `development` or `production` | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/secret_box` |
| `JWT_SECRET` | Random secret string (min 24 chars, recommended 32+) | generate with `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | Session token lifetime | `8h` |
| `CLIENT_ORIGIN` | Allowed frontend origin(s), comma-separated | `http://localhost:5174` |
| `SUBMIT_RATE_LIMIT_MAX` | Max submissions per 15-min window per client | `20` |
| `LOGIN_RATE_LIMIT_MAX` | Max admin login attempts per 15-min window | `10` |
| `ADMIN_USERNAME` | Used only when running `npm run seed:admin` | `organizer` |
| `ADMIN_PASSWORD` | Used only when running `npm run seed:admin` (min 8 chars) | *(choose a strong password)* |

Edit `frontend/.env`:

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5050/api` |

### 3. Start MongoDB

- **Option A (Docker):**
  ```bash
  docker run -d --name secret-box-mongo --restart unless-stopped -p 27017:27017 -v secret_box_mongo_data:/data/db mongo:7
  ```
  (Or `docker compose up -d` if the Docker Compose plugin is installed.)
- **Option B (Local MongoDB):** Start your local `mongod` service.
- **Option C (MongoDB Atlas):** Paste your Atlas `mongodb+srv://...` connection string into `MONGODB_URI`.

### 4. Create the Organizer Admin Account

Make sure `MONGODB_URI` is set in `backend/.env`, then run:
```bash
npm run seed:admin
```
You can either set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `backend/.env` beforehand, or enter them interactively when prompted. Re-running with the same username updates its password.

### 5. Run Backend & Frontend

In terminal 1:
```bash
npm run dev:backend
```
API listens at `http://localhost:5050` (health check: `GET /api/health`).

In terminal 2:
```bash
npm run dev:frontend
```
App opens at `http://localhost:5174`.

---

## REST API Overview

### Public
- `GET /api/health` — Server and MongoDB status
- `POST /api/messages` — Submit a message (`pending` status, rate limited)
- `GET /api/messages/approved` — Approved messages only (`?category=...`)
- `GET /api/messages/approved/shuffled` — Shuffled approved messages (`?category=...`)
- `GET /api/messages/approved/random` — Random approved message (`?category=...&exclude=id1,id2`)
- `GET /api/messages/approved/count` — Total approved count (`?category=...`)

### Authentication
- `POST /api/auth/login` — Organizer sign-in (sets `HttpOnly` JWT cookie)
- `POST /api/auth/logout` — Clear session cookie
- `GET /api/auth/me` — Verify active session

### Protected Admin (Requires Valid Organizer Session)
- `GET /api/admin/stats` — Total, pending, approved, rejected, flagged, and per-category counts
- `GET /api/admin/messages` — Filterable list (`status`, `category`, `flagged`, `search`, `sort`)
- `GET /api/admin/messages/pending` — Pending messages queue
- `GET /api/admin/messages/:id` — Single message details
- `PATCH /api/admin/messages/:id/approve` — Approve message
- `PATCH /api/admin/messages/:id/reject` — Reject message
- `PATCH /api/admin/messages/:id` — Edit message / toggle `isSpecial`
- `DELETE /api/admin/messages/:id` — Permanently delete message

---

## Deployment Guide

### Database: MongoDB Atlas
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user and allow network access from your backend host.
3. Copy the `mongodb+srv://...` connection string into `MONGODB_URI`.

### Backend (Render / Railway / Fly.io)
1. Set the service root directory to `backend`.
2. Build command: `npm install`
3. Start command: `npm start`
4. Configure environment variables:
   - `NODE_ENV=production`
   - `PORT=5050` (or provider default)
   - `MONGODB_URI=<your-atlas-uri>`
   - `JWT_SECRET=<32+-char-random-secret>`
   - `CLIENT_ORIGIN=https://your-frontend-domain.com`
5. Run `npm run seed:admin` once in the service shell (with `ADMIN_USERNAME` and `ADMIN_PASSWORD`) to create your organizer account.

### Frontend (Vercel / Netlify)
1. Set the root directory to `frontend`.
2. Build command: `npm run build`
3. Publish/output directory: `dist`
4. Set environment variable:
   - `VITE_API_URL=https://your-backend-domain.com/api`
5. Add a SPA rewrite rule so direct navigation to `/submit`, `/admin`, and `/presentation` serves `index.html`.
   - Note: In production (`NODE_ENV=production`), auth cookies use `Secure; SameSite=None` so cross-origin frontend + backend HTTPS deployments work seamlessly.

---

## Privacy Notice

In **SECRET BOX**, "Anonymous" means the sender's name is **not stored** with the message and is **never shown** in the organizer dashboard or public presentation. We do not collect accounts, emails, phone numbers, or IP addresses in our database. Because standard web hosting and rate-limiting infrastructure handle network requests, absolute anonymity cannot be promised.
