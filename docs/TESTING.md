# DevTrack Testing Documentation

This document records the automated test suites, verification commands, and observed results for DevTrack.

---

## 1. Backend Automated API & Database Tests

- **Command:** `cd backend && npm test` (`node --test tests/*.test.js`)
- **Database Used for Automated Suite:** `mongodb-memory-server` (real MongoDB 7.0.24 instance started in memory for isolated, repeatable integration tests)
- **HTTP Client:** `supertest` against `createApp()` in `backend/app.js`
- **Observed Result:** **9 / 9 tests passed (0 failed)**

### Verified Test Cases (`backend/tests/taskApi.test.js`)
1. `GET /api/health returns 200 OK` — **PASS**
2. `Authentication flow: register, login, getMe, and unauthenticated guard` (`401` on protected route without token, `409` on duplicate email, `200` login, `401` invalid password, `200` `/api/auth/me`) — **PASS**
3. `POST /api/tasks creates a valid task in MongoDB` — **PASS**
4. `POST /api/tasks rejects invalid task data` (missing title, missing assigned developer, invalid priority enum, `dueDate < startDate`, invalid date string) — **PASS**
5. `GET /api/tasks supports search, filters, and sorting` (`search`, `assignedTo`, `status`, `sortBy=dueDate&sortOrder=asc`) — **PASS**
6. `GET /api/tasks/:id handles valid, invalid, and non-existing ObjectIds` (`200`, `400`, `404`) — **PASS**
7. `PUT /api/tasks/:id and PATCH /api/tasks/:id/status update tasks properly` (including partial update date validation and invalid status rejection) — **PASS**
8. `DELETE /api/tasks/:id deletes a task and returns 404 thereafter` — **PASS**
9. `GET /api/dashboard/stats computes real aggregated counts and distributions` (totals, status counts, overdue exclusion of completed tasks, completion %, priority distribution, recent tasks, upcoming deadlines, distinct developers) — **PASS**

---

## 2. Frontend Automated Component & Workflow Tests

- **Command:** `cd frontend && npm test` (`vitest run`)
- **Test Runner & Libraries:** Vitest, React Testing Library, `@testing-library/user-event`, `jsdom`
- **API Layer Mocking:** `authService`, `taskService`, and `dashboardService` mocked with `vi.mock` to test UI states deterministically without a live Atlas database.
- **Observed Result:** **8 / 8 tests passed (0 failed)**

### Verified Test Cases (`frontend/src/tests/App.test.jsx`)
1. `redirects unauthenticated users to Login and signs in via API` — **PASS**
2. `allows registering a new account from Register page and logging out` — **PASS**
3. `renders loading state and then Dashboard statistics from backend API` — **PASS**
4. `displays error message when Dashboard API fails` — **PASS**
5. `displays empty state when no tasks exist` — **PASS**
6. `validates and creates a new task via TaskForm` — **PASS**
7. `supports search/filtering, editing, and deleting tasks on All Tasks page` — **PASS**
8. `updates task status on Kanban Board without drag-and-drop` — **PASS**

---

## 3. Frontend Production Build Verification

- **Command:** `cd frontend && npm run build` (`vite build`)
- **Observed Result:** **PASS** — `1682` modules transformed and bundled into `dist/index.html`, `dist/assets/*.css`, and `dist/assets/*.js`.
