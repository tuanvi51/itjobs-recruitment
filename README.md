# ITJobs — IT Recruitment Platform

Full-stack IT job-matching and recruitment web application built with **Next.js 15 / React 19** on the front-end and **Express 5 / TypeScript / MongoDB** on the back-end.

## Features

- **Candidate Portal:** Search and filter IT jobs by tech stack and city, view job details with view counters, bookmark saved jobs, apply with PDF CV upload (Cloudinary/Multer), and track application status (`initial`, `viewed`, `approved`, `rejected`).
- **Employer Portal:** Company profile & logo management, employer dashboard, full job posting CRUD (multi-image uploads, salary range, position, working form, tech tags), soft-delete trash/restore, and CV review workflow.
- **Admin Dashboard:** Platform overview metrics, approve/block company and candidate accounts, moderate job posts, and manage city catalogs.
- **Auth & Security:** Multi-role authentication with HTTP-only JWT cookies, bcrypt password hashing, Joi input validation, and email OTP password recovery via Nodemailer.

## Tech Stack

- **Front-end (`fe/`):** Next.js 15, React 19, TypeScript, Tailwind CSS, TinyMCE, FilePond, `just-validate`, Sonner
- **Back-end (`be/`):** Node.js, Express 5, TypeScript, Mongoose / MongoDB, JWT, `bcryptjs`, Joi, Multer, Cloudinary, Nodemailer

## Project Structure

```text
├── be/                     # Express 5 + TypeScript REST API
│   ├── config/             # MongoDB & Cloudinary config
│   ├── controllers/        # Business logic handlers
│   ├── middlewares/        # Auth, upload & error handling
│   ├── models/             # Mongoose schemas (accounts, jobs, CVs, cities, OTP)
│   ├── routes/             # /auth, /user, /company, /job, /search, /city, /upload, /admin
│   └── validates/          # Joi request validators
└── fe/                     # Next.js 15 App Router web client
    └── src/app/            # Pages, shared components & AuthContext
```

## Getting Started

### Prerequisites
- Node.js 20+
- MongoDB instance (local or Atlas)
- Cloudinary & SMTP credentials (for file uploads and OTP emails)

### 1. Back-end (`be/`)
```bash
cd be
npm install
cp .env.example .env   # Fill in DATABASE, JWT_SECRET, CLOUDINARY_*, EMAIL_*
npm start              # Runs on http://localhost:4000
```

Type-check:
```bash
npm run typecheck
```

### 2. Front-end (`fe/`)
```bash
cd fe
npm install
# Create .env.local with: NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev            # Runs on http://localhost:3000
```
