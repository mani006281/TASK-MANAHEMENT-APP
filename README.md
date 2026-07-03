# Task Management Application  

🔗 **Live Demo:** [https://task-manahement-app.onrender.com](https://task-manahement-app.onrender.com)

*(Note: hosted on Render's free tier — the app may take 30-60 seconds to load if it's been inactive.)*

A full-stack task management web app that lets users register, log in, and manage their personal tasks through a secure REST API.

## Features

- **User Authentication** — Register and log in with hashed passwords (bcrypt) and JWT-based session tokens (24h expiry)
- **Task CRUD** — Create, view, update, and delete tasks
- **User-scoped tasks** — Each user only sees and manages their own tasks (enforced server-side via JWT payload)
- **Task fields** — Title, description, priority, due date, and status (defaults to `pending`)
- **Protected routes** — All task endpoints require a valid JWT via a custom `verifyToken` middleware

## Tech Stack

- **Backend:** Node.js, Express 5
- **Auth:** JWT (`jsonwebtoken`), password hashing with `bcryptjs`
- **Data storage:** JSON file-based storage (`users.json`, `tasks.json`) — lightweight persistence without a full database setup
- **Frontend:** Static HTML/CSS/JavaScript served from the `public` folder
- **Other:** `cors` for cross-origin support

## API Endpoints

| Method | Endpoint            | Description                          | Auth required |
|--------|---------------------|---------------------------------------|:---:|
| POST   | `/api/register`     | Register a new user                   | ❌ |
| POST   | `/api/login`         | Log in and receive a JWT              | ❌ |
| GET    | `/api/tasks`         | Get all tasks for the logged-in user  | ✅ |
| POST   | `/api/tasks`         | Create a new task                     | ✅ |
| PUT    | `/api/tasks/:id`     | Update an existing task               | ✅ |
| DELETE | `/api/tasks/:id`     | Delete a task                         | ✅ |

## Getting Started

\`\`\`bash
# Install dependencies
npm install

# Start the server
npm start
\`\`\`

The app runs at `http://localhost:3000` by default.

## Project Structure

\`\`\`
├── public/            # Frontend (HTML, CSS, JS)
├── server.js          # Express server, routes, and auth logic
├── users.json          # User data (auto-created on first run)
├── tasks.json          # Task data (auto-created on first run)
└── package.json
\`\`\`

## Future Improvements

- Migrate from JSON file storage to a proper database (MongoDB/PostgreSQL) for scalability
- Move JWT secret key to an environment variable instead of hardcoding
- Add input validation and rate limiting
