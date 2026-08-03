# Library Management System

A production-ready **Library Management System** built with Next.js 15, Express.js, Prisma ORM, and MySQL. Features a modern admin dashboard with dark/light mode, JWT authentication, borrow/return workflows, automatic fine calculation, reports, and charts.

---

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | Next.js 15 (App Router), Tailwind CSS, Lucide React, Recharts |
| Backend      | Node.js, Express.js                 |
| Database     | MySQL                               |
| ORM          | Prisma                              |
| Auth         | JWT + bcrypt                        |
| Validation   | Zod                                 |
| Security     | Helmet, CORS, Rate Limiting         |

---

## Features

- **Authentication** — Admin login, JWT sessions, protected routes, logout
- **Dashboard** — Stats cards, borrow chart, category distribution, recent activity
- **Books** — CRUD, cover upload, search, category/author filters, pagination
- **Authors** — CRUD, search
- **Members** — CRUD, search, duplicate email prevention
- **Borrowing** — Borrow/return, due dates, auto fine calculation, stock checks
- **Search** — Global search across books, authors, and members
- **Reports** — Borrowed, returned, overdue, most borrowed, active members, monthly stats (CSV export)
- **UI** — Responsive sidebar layout, dark/light mode, toasts, skeletons, empty states, confirmation dialogs

---

## Project Structure

```
Library system/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── seed.js            # Sample data + admin user
│   ├── src/
│   │   ├── config/            # App config & Prisma client
│   │   ├── controllers/       # Route handlers
│   │   ├── middleware/        # Auth, validation, upload, errors
│   │   ├── routes/            # Express routers
│   │   ├── services/          # Business logic
│   │   ├── utils/             # Helpers, validators, responses
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/               # Book cover images
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/               # Next.js App Router pages
│   │   ├── components/        # UI, layout, dashboard components
│   │   ├── context/           # Auth, Theme, Toast providers
│   │   ├── lib/               # API client & utilities
│   │   ├── services/          # API service modules
│   │   └── types/             # TypeScript types
│   ├── .env.example
│   └── package.json
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** 18+ and npm
- **MySQL** 8+ running locally (or remote)

---

## Setup Instructions

### 1. Create the MySQL database

```sql
CREATE DATABASE library_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your MySQL credentials:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/library_management"
JWT_SECRET="change-this-to-a-long-random-secret"
JWT_EXPIRES_IN="7d"
PORT=5000
FRONTEND_URL="http://localhost:3000"
```

### 3. Install backend dependencies & migrate

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
```

### 4. Configure & start the frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

### 5. Start the backend (separate terminal)

```bash
cd backend
npm run dev
```

- **Frontend:** http://localhost:3000  
- **Backend API:** http://localhost:5000/api  

---

## Default Admin Login

| Field    | Value               |
|----------|---------------------|
| Email    | `admin@library.com` |
| Password | `admin123`          |

---

## API Endpoints

### Authentication
| Method | Endpoint           | Description        |
|--------|--------------------|--------------------|
| POST   | `/api/auth/login`  | Admin login        |
| GET    | `/api/auth/me`     | Current admin      |

### Books
| Method | Endpoint              | Description     |
|--------|-----------------------|-----------------|
| GET    | `/api/books`          | List books      |
| GET    | `/api/books/:id`      | Book details    |
| POST   | `/api/books`          | Create book     |
| PUT    | `/api/books/:id`      | Update book     |
| DELETE | `/api/books/:id`      | Delete book     |

### Authors
| Method | Endpoint               | Description      |
|--------|------------------------|------------------|
| GET    | `/api/authors`         | List authors     |
| POST   | `/api/authors`         | Create author    |
| PUT    | `/api/authors/:id`     | Update author    |
| DELETE | `/api/authors/:id`     | Delete author    |

### Members
| Method | Endpoint               | Description      |
|--------|------------------------|------------------|
| GET    | `/api/members`         | List members     |
| POST   | `/api/members`         | Create member    |
| PUT    | `/api/members/:id`     | Update member    |
| DELETE | `/api/members/:id`     | Delete member    |

### Borrowing
| Method | Endpoint            | Description       |
|--------|---------------------|-------------------|
| GET    | `/api/borrowings`   | List borrowings   |
| POST   | `/api/borrow`       | Borrow a book     |
| POST   | `/api/return`       | Return a book     |

### Dashboard & Reports
| Method | Endpoint                        | Description          |
|--------|---------------------------------|----------------------|
| GET    | `/api/dashboard`                | Dashboard data       |
| GET    | `/api/dashboard/search?q=`      | Global search        |
| GET    | `/api/dashboard/reports/:type`  | Reports              |

Report types: `borrowed`, `returned`, `overdue`, `most-borrowed`, `active-members`, `monthly`

All endpoints except `/api/auth/login` and `/api/health` require a Bearer JWT token.

---

## Fine Calculation

- Default borrow period: **14 days**
- Fine: **$1.00 per overdue day**
- Configured in `backend/src/config/index.js` (`finePerDay`, `defaultBorrowDays`)

---

## Database Schema (3NF)

- **admins** — Admin accounts
- **authors** — Author profiles
- **books** — Book catalog (FK → authors)
- **members** — Library members
- **borrowings** — Borrow records (FK → members, books)

---

## Scripts

| Command                         | Description                |
|---------------------------------|----------------------------|
| `npm run dev` (backend)         | Start API with nodemon     |
| `npm run start` (backend)       | Start API (production)     |
| `npm run prisma:migrate`        | Run migrations             |
| `npm run prisma:seed`           | Seed sample data           |
| `npm run prisma:studio`         | Open Prisma Studio         |
| `npm run dev` (frontend)        | Start Next.js dev server   |
| `npm run build` (frontend)      | Production build           |

---

## Security

- Passwords hashed with **bcrypt** (12 rounds)
- **JWT** authentication with configurable expiry
- **Helmet** HTTP headers
- **CORS** restricted to frontend origin
- **Rate limiting** on API and login
- Input validation with **Zod**
- Environment-based secrets

---

## License

MIT
