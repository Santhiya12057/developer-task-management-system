# DevTrack — Developer Task Management System

## 1. Project Title
**DevTrack — Developer Task Management System**

---

## 2. Project Overview
DevTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) task management platform engineered for software development teams. It centralizes task planning, prioritization, progress tracking, Kanban workflow visualization, and real-time aggregated analytics backed by MongoDB Atlas and Mongoose ODM.

---

## 3. Problem Statement
Software engineering teams often juggle spreadsheets, chat threads, and disconnected issue trackers to coordinate development work. Without a unified system, developers lose visibility into overdue items, priority distribution, and task ownership across sprint stages (`To Do`, `In Progress`, `Review`, `Completed`).

---

## 4. Objectives
- Provide a centralized RESTful backend and responsive React dashboard for managing development tasks.
- Persist all task records and metadata in MongoDB using Mongoose schema validations.
- Calculate live dashboard metrics (totals, status/priority distributions, completion rate, overdue tasks, upcoming deadlines) dynamically from database queries.
- Enable intuitive task lifecycle tracking through both a searchable/filterable table and a four-column Kanban board.
- Follow clean MVC backend architecture, reusable React component design, centralized error handling, and automated testing.

---

## 5. Features
1. **Overview Dashboard**
   - Real-time MongoDB aggregations for Total, Pending (`To Do`), In Progress, Review, Completed, and Overdue tasks.
   - Overall completion percentage progress bar.
   - Task Status Distribution and Priority Distribution visualizations.
   - Recently Created Tasks and Upcoming Deadlines panels.
2. **Task Management (Full CRUD)**
   - Create, view, edit, and delete tasks with client-side and server-side validation.
   - Confirmation dialog before permanent deletion.
   - Toast notifications for feedback on every mutation.
3. **Kanban Board**
   - Four workflow columns: `To Do`, `In Progress`, `Review`, and `Completed`.
   - Drag-and-drop cards between columns **plus** an accessible per-card status dropdown selector.
   - Every status transition persists via `PATCH /api/tasks/:id/status`.
4. **Search, Filtering & Sorting**
   - Search by task title, filter by status, priority, and assigned developer, and sort by creation date or due date.
   - One-click **Clear Filters** reset.
5. **My Tasks (Authenticated Developer View)**
   - Automatically filters and displays tasks assigned to the logged-in developer (`user.name`).
6. **Authentication & Protected Workspace**
   - Register (`/register`) and Sign In (`/login`) pages backed by `bcryptjs` password hashing and JWT authentication.
   - Protected routes and a Sidebar **Logout** button.
6. **Task Details View**
   - Full view of task title, description, developer, project, priority, status, start/due dates, and `createdAt`/`updatedAt` timestamps with Edit and Delete actions.

---

## 6. Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js 18, Vite, JavaScript (ES2022+), Tailwind CSS, React Router DOM, Axios, Lucide React |
| **Backend** | Node.js, Express.js, Helmet, CORS, dotenv, bcryptjs, jsonwebtoken |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Testing** | Node.js Test Runner (`node:test`), Supertest, MongoDB Memory Server, Vitest, React Testing Library |
| **Tooling** | Git, GitHub, Postman, Code0 VS Code Extension |

---

## 7. Application Architecture

DevTrack follows a decoupled client-server REST architecture:

1. **React Frontend (`frontend/`)**
   - UI components communicate exclusively with `src/services/` (Axios HTTP client), keeping API logic separate from rendering.
   - Global task state, active filters, developer demo selection, and toast notifications are coordinated in `src/context/TaskContext.jsx`.
2. **Express REST API (`backend/`)**
   - Structured using MVC principles: `routes/` map HTTP endpoints to `controllers/`, which interact with Mongoose `models/`.
   - Centralized `errorMiddleware.js` and `notFoundMiddleware.js` normalize Mongoose validation errors, invalid ObjectIds, malformed JSON, and 404 routes into uniform `{ success, message }` JSON responses.
3. **Database Layer (MongoDB Atlas)**
   - Mongoose enforces schema rules, enums, trimmed strings, timestamps, and date consistency (`dueDate >= startDate`).

---

## 8. Project Folder Structure

```text
DevTrack/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── dashboardController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── notFoundMiddleware.js
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   ├── dashboardRoutes.js
│   │   └── taskRoutes.js
│   ├── tests/
│   │   └── taskApi.test.js
│   ├── utils/
│   │   ├── AppError.js
│   │   └── asyncHandler.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PriorityBadge.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskFilters.jsx
│   │   │   ├── TaskForm.jsx
│   │   │   ├── TaskTable.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── context/
│   │   │   └── TaskContext.jsx
│   │   ├── pages/
│   │   │   ├── AllTasks.jsx
│   │   │   ├── CompletedTasks.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── KanbanBoard.jsx
│   │   │   ├── MyTasks.jsx
│   │   │   ├── NotFound.jsx
│   │   │   └── TaskDetails.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── dashboardService.js
│   │   │   └── taskService.js
│   │   ├── tests/
│   │   │   ├── App.test.jsx
│   │   │   └── setup.js
│   │   ├── utils/
│   │   │   └── dateUtils.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── docs/
│   ├── CODE0_DEVELOPMENT_LOG.md
│   └── TESTING.md
├── postman/
│   └── DevTrack.postman_collection.json
├── screenshots/
├── .gitignore
└── README.md
```

---

## 9. MongoDB Database Schema (`Task`)

| Field | Type | Validation / Default |
| :--- | :--- | :--- |
| `title` | `String` | Required, trimmed, 2–150 chars |
| `description` | `String` | Optional, trimmed, max 2000 chars, default `""` |
| `assignedTo` | `String` | Required, trimmed, 2–100 chars |
| `project` | `String` | Optional, trimmed, max 100 chars, default `"General"` |
| `priority` | `String` | Enum: `Low`, `Medium`, `High`, `Critical` (default `Medium`) |
| `status` | `String` | Enum: `To Do`, `In Progress`, `Review`, `Completed` (default `To Do`) |
| `startDate` | `Date` | Optional, default `null` |
| `dueDate` | `Date` | Optional, default `null`; validated `dueDate >= startDate` |
| `createdAt` | `Date` | Managed automatically via Mongoose `timestamps: true` |
| `updatedAt` | `Date` | Managed automatically via Mongoose `timestamps: true` |

---

## 10. API Endpoint Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API health check |
| `POST` | `/api/auth/register` | Register a developer account and return JWT |
| `POST` | `/api/auth/login` | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Get authenticated user profile (`Bearer <token>`) |
| `GET` | `/api/tasks` | List tasks (`search`, `status`, `priority`, `assignedTo`, `sortBy`, `sortOrder`) |
| `GET` | `/api/tasks/:id` | Get a single task by MongoDB ObjectId |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/:id` | Update task fields |
| `PATCH` | `/api/tasks/:id/status` | Update task status (`To Do`, `In Progress`, `Review`, `Completed`) |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID |
| `GET` | `/api/dashboard/stats` | Aggregated counts, completion %, distributions, recent tasks, deadlines |

### Sample Success Response (`POST /api/tasks`)
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "675f1a2b3c4d5e6f7a8b9c01",
    "title": "Implement REST API Endpoints",
    "assignedTo": "Aarav Sharma",
    "project": "DevTrack API",
    "priority": "High",
    "status": "To Do",
    "createdAt": "2026-12-14T10:00:00.000Z",
    "updatedAt": "2026-12-14T10:00:00.000Z"
  }
}
```

### Sample Error Response (`400 Bad Request`)
```json
{
  "success": false,
  "message": "Task title is required"
}
```

---

## 11. Installation Instructions

```bash
# 1. Clone the repository
git clone https://github.com/Santhiya12057/developer-task-management-system.git
cd developer-task-management-system

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

---

## 12. Environment Variable Configuration

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and set your MongoDB Atlas URI:
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/devtrack?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-strong-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://localhost:5174
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_BASE_URL=/api
```

---

## 13. How to Run the Backend
```bash
cd backend
npm run dev   # Development with nodemon
# or
npm start     # Production start
```

## 14. How to Run the Frontend
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 15. Testing Instructions

- **Backend Automated Tests (Node Test Runner + Supertest + MongoDB Memory Server):**
  ```bash
  cd backend
  npm test
  ```
- **Frontend Automated Tests (Vitest + React Testing Library) & Production Build:**
  ```bash
  cd frontend
  npm test
  npm run build
  ```
- **Postman Collection:** Import `postman/DevTrack.postman_collection.json` into Postman with `baseUrl` set to `http://localhost:5000/api`.
- Detailed test cases and verified outputs are recorded in [`docs/TESTING.md`](docs/TESTING.md).

---

## 16. Screenshots
Add captured screenshots of the running application inside `screenshots/`:
- `screenshots/dashboard.png`
- `screenshots/all-tasks.png`
- `screenshots/kanban-board.png`
- `screenshots/task-details.png`

---

## 17. Known Limitations
- **No Role-Admin Enforcement on Task Mutation:** All authenticated users can view/update/delete workspace tasks; role-based restrictions (`Admin` vs `Developer`) are not enforced per task.
- **No Real-Time WebSockets:** Updates refresh via REST API calls rather than push notifications/WebSockets.
- **Single-Workspace Board:** Tasks are grouped by an optional `project` string field rather than isolated team workspaces.

---

## 18. Future Enhancements
- JWT-based authentication and role-based access control (Admin / Developer).
- Task comments, activity history audit log, and file attachments.
- Real-time collaborative updates via Socket.IO.
- Automated email/Slack deadline reminders.

---

## 19. AI Development Experience Using Code0
Code0 VS Code extension activity records and verification outcomes are maintained in [`docs/CODE0_DEVELOPMENT_LOG.md`](docs/CODE0_DEVELOPMENT_LOG.md).
