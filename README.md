# Student Management System (Full Stack)

A full-stack web application for managing student records, built with **React.js, Node.js, Express.js and MySQL**.
Week 4 project of the Codomax Digital Solutions internship. It joins the Week 2 React app and the Week 3 REST API into one working system.

**Live demo:** _add your Vercel link here_
**API:** _add your Render link here_

## Features
- Register, view, edit and delete students (full CRUD, saved in MySQL)
- Live search (name, ID, email, course), sort and filter by course
- Pagination (6 students per page)
- Validation in the browser **and** on the server, with duplicate ID and email detection
- Live statistics: total students, number of courses, largest course
- Loading states, error banner with retry, toast messages
- Responsive layout with light and dark mode

## Architecture
```
React (client/)  --fetch-->  Express API (server/)  --mysql2-->  MySQL
```
- `client/` React + Vite. All API calls live in `src/api.js`.
- `server/` Express REST API: routes, controllers, validation middleware, error handling.
- The database table is created automatically when the server starts.

## Run locally

**1. Database:** start MySQL (XAMPP) and import `server/database/schema.sql`.

**2. Backend**
```bash
cd server
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm start                # http://localhost:5000
```

**3. Frontend** (second terminal)
```bash
cd client
npm install
npm run dev              # http://localhost:5173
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
**server/.env:** `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, `CLIENT_URL`
**client/.env:** `VITE_API_URL`

## Deployment
- Database: TiDB Cloud Starter (MySQL-compatible)
- Backend: Render web service (root directory `server`)
- Frontend: Vercel (root directory `client`)

## Author
**Nuhla**, Computer Engineering student
