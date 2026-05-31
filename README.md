# Simple Learning Management System

A beginner-friendly final year project built with FastAPI, SQLite, React, Vite, Tailwind CSS, Axios, React Router, SQLAlchemy, Pydantic, JWT authentication, and password hashing.

## Folder Structure

```text
lms/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── config.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routers/
│   │   ├── auth/
│   │   └── utils/
│   ├── uploads/
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Features

- Registration, login, logout, JWT authentication, password hashing
- Roles: Admin, Instructor, Student
- Student dashboard, enrollment, lessons, progress update, profile update
- Instructor dashboard, course CRUD, lesson upload, thumbnail URL/file support in API
- Admin dashboard, users, courses, statistics
- Course categories, details page, cards, search, pagination buttons
- MCQ quiz with automatic result calculation
- SQLite database automatically created locally
- Swagger API docs
- Dark mode and profile image upload

## Software Installation

Install these first:

- Python 3.10 or newer
- Node.js 18 or newer
- VS Code

Recommended VS Code extensions:

- Python
- Pylance
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- Prettier

## Backend Setup

Open a terminal in the project folder:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger Docs:

```text
http://127.0.0.1:8000/docs
```

The SQLite database file is created automatically when the backend starts.

## Frontend Setup

Open a second terminal in the project folder:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Demo Accounts

The backend creates sample users and courses automatically.

```text
Admin:
email: admin@example.com
password: admin123

Instructor:
email: instructor@example.com
password: instructor123

Student:
email: student@example.com
password: student123
```

## Main API Routes

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/courses
GET    /api/courses/{course_id}
POST   /api/courses
PUT    /api/courses/{course_id}
DELETE /api/courses/{course_id}
POST   /api/courses/{course_id}/thumbnail
POST   /api/courses/{course_id}/lessons
POST   /api/courses/{course_id}/enroll
GET    /api/courses/student/enrolled
POST   /api/courses/progress

GET    /api/quizzes/courses/{course_id}
POST   /api/quizzes/courses/{course_id}
GET    /api/quizzes/mine
GET    /api/quizzes/{quiz_id}
PUT    /api/quizzes/{quiz_id}
DELETE /api/quizzes/{quiz_id}
POST   /api/quizzes/{quiz_id}/questions
PUT    /api/quizzes/questions/{question_id}
DELETE /api/quizzes/questions/{question_id}
GET    /api/quizzes/{quiz_id}/attempt-status
POST   /api/quizzes/{quiz_id}/submit
GET    /api/quizzes/{quiz_id}/attempts
GET    /api/quizzes/{quiz_id}/leaderboard

GET    /api/admin/stats
GET    /api/admin/users
DELETE /api/admin/users/{user_id}

PUT    /api/users/profile
POST   /api/users/profile/image
```

## Database Models

SQLite tables are created from SQLAlchemy models:

- users
- courses
- lessons
- enrollments
- progress
- quizzes
- quiz_questions
- quiz_attempts

## Quiz / MCQ Module

Tutors can create one quiz per course. A quiz contains MCQ questions, four options, a correct option, timer duration, passing percentage, active status, one-time student attempt tracking, automatic result generation, and leaderboard ranking.

Instructor create quiz request:

```json
{
  "title": "Python Basics Quiz",
  "description": "Short MCQ test for Python beginners",
  "duration_minutes": 10,
  "passing_score": 50,
  "is_active": true,
  "questions": [
    {
      "question": "Which keyword creates a function in Python?",
      "option_a": "func",
      "option_b": "function",
      "option_c": "def",
      "option_d": "method",
      "correct_option": "C"
    }
  ]
}
```

Student submit quiz request:

```json
{
  "answers": [
    {
      "question_id": 1,
      "selected_option": "C"
    }
  ],
  "time_taken_seconds": 42
}
```

Quiz result response:

```json
{
  "attempt_id": 1,
  "score": 1,
  "total_questions": 1,
  "percentage": 100,
  "passing_score": 50,
  "passed": true,
  "time_taken_seconds": 42
}
```

Leaderboard response item:

```json
{
  "rank": 1,
  "student_name": "Student User",
  "score": 2,
  "total_questions": 2,
  "percentage": 100,
  "passed": true,
  "time_taken_seconds": 42,
  "attempted_at": "2026-05-27T10:00:00"
}
```

Quiz database relationships:

- `Course` has one `Quiz`
- `Quiz` has many `QuizQuestion`
- `Quiz` has many `QuizAttempt`
- `QuizAttempt` belongs to one `User` student
- One student can attempt a quiz only once

Frontend pages:

- `/courses/:id/quiz` for students
- `/instructor/quizzes` for instructors/admins

PostgreSQL note:

This project currently runs with SQLite because it was built as a simple localhost project. The quiz models use standard SQLAlchemy relationships, so PostgreSQL can be used later by installing `psycopg2-binary` and changing `DATABASE_URL` in `backend/.env`, for example:

```text
DATABASE_URL=postgresql://postgres:password@localhost:5432/lms_db
```

## Run Checklist

1. Start backend with `uvicorn app.main:app --reload`
2. Visit `http://127.0.0.1:8000/docs`
3. Start frontend with `npm run dev`
4. Visit `http://localhost:5173`
5. Login using any demo account
6. Test student enrollment, instructor course creation, admin statistics, and quiz submission

## Notes For Final Year Submission

This project avoids PostgreSQL, MySQL, Docker, Kubernetes, and microservices. It uses a simple local SQLite database and runs fully on localhost with only Python and Node.js installed.
