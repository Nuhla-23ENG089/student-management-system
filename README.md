# Student Management System (Full Stack)

A full-stack web application for managing student records, built with **React.js, Node.js, Express.js and MySQL**.
Week 4 project of the Codomax Digital Solutions internship. It joins the Week 2 React app and the Week 3 REST API into one deployed system.

**Live demo:** https://student-management-system-mu-weld.vercel.app
**API:** https://student-api-alpha-eight.vercel.app

## Features
- Register, view, edit and delete students (full CRUD, stored in a cloud MySQL database)
- Live search (name, ID, email, course), sorting and filter by course, all handled by the server
- Pagination (6 students per page)
- Export all students to a CSV file
- Validation in the browser **and** on the server, with duplicate student ID and email detection
- Live statistics: total students, number of courses, largest course
- Loading states, error banner with retry, toast messages
- Responsive layout with light and dark mode

## Architecture
```
React (client/)  --fetch-->  Express API (server/)  --mysql2 over TLS-->  TiDB Cloud (MySQL)
   Vercel                          Vercel                                   Singapore
```
- `client/` React + Vite. Every API call lives in `src/api.js`.
- `server/` Express REST API: routes, controllers, validation middleware, central error handling.
- `server/api/index.js` is the serverless entry point used on Vercel. Locally the app runs with `npm start`.
- The students table is created automatically when the server starts.

## Run locally

**1. Database:** start MySQL (for example XAMPP) and import `server/database/schema.sql`.

**2. Backend**
```bash
cd server
npm install
copy .env.example .env     # macOS/Linux: cp .env.example .env
npm start                  # http://localhost:5000
```

**3. Frontend** (second terminal)
```bash
cd client
npm install
npm run dev                # http://localhost:5173
```

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server and database check |
| POST | `/api/students` | Register a student |
| GET | `/api/students` | List (search, course, year, sortBy, order, page, limit) |
| GET | `/api/students/:id` | Get one student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |
| GET | `/api/students/stats` | Totals by course and year |

## Environment variables
**server:** `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, `CLIENT_URL`
**client:** `VITE_API_URL`

## Deployment
- **Database:** TiDB Cloud Starter (MySQL-compatible), encrypted connection
- **Backend:** Vercel, root directory `server`
- **Frontend:** Vercel, root directory `client`

## Author
**Nuhla**, Computer Engineering student
GitHub: [Nuhla-23ENG089](https://github.com/Nuhla-23ENG089)