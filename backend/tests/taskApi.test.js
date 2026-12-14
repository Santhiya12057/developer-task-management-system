import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import createApp from '../app.js';
import Task from '../models/Task.js';
import User from '../models/User.js';

let mongoServer;
let app;
let authToken;

const createAuthSession = async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Aarav Sharma',
    email: 'aarav@devtrack.dev',
    password: 'password123',
    role: 'Developer',
  });
  return res.body.data.token;
};

before(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([Task.deleteMany({}), User.deleteMany({})]);
  authToken = await createAuthSession();
});

test('GET /api/health returns 200 OK', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.service, 'DevTrack API');
});

test('Authentication flow: register, login, getMe, and unauthenticated guard', async () => {
  const unauthRes = await request(app).get('/api/tasks');
  assert.equal(unauthRes.status, 401);
  assert.equal(unauthRes.body.success, false);

  const duplicateRes = await request(app).post('/api/auth/register').send({
    name: 'Aarav Duplicate',
    email: 'aarav@devtrack.dev',
    password: 'password123',
  });
  assert.equal(duplicateRes.status, 409);

  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'aarav@devtrack.dev',
    password: 'password123',
  });
  assert.equal(loginRes.status, 200);
  assert.equal(loginRes.body.success, true);
  assert.ok(loginRes.body.data.token);
  assert.equal(loginRes.body.data.user.email, 'aarav@devtrack.dev');

  const badLoginRes = await request(app).post('/api/auth/login').send({
    email: 'aarav@devtrack.dev',
    password: 'wrong-password',
  });
  assert.equal(badLoginRes.status, 401);

  const meRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${loginRes.body.data.token}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.data.name, 'Aarav Sharma');
});

test('POST /api/tasks creates a valid task in MongoDB', async () => {
  const payload = {
    title: 'Implement JWT Auth Middleware',
    description: 'Add token verification and role guard',
    assignedTo: 'Aarav Sharma',
    project: 'DevTrack Core',
    priority: 'High',
    status: 'To Do',
    startDate: '2026-12-10',
    dueDate: '2026-12-20',
  };

  const res = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${authToken}`)
    .send(payload);

  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.message, 'Task created successfully');
  assert.equal(res.body.data.title, payload.title);
  assert.equal(res.body.data.assignedTo, payload.assignedTo);
  assert.equal(res.body.data.priority, 'High');
  assert.equal(res.body.data.status, 'To Do');
  assert.ok(res.body.data._id);
  assert.ok(res.body.data.createdAt);
});

test('POST /api/tasks rejects invalid task data', async () => {
  const missingTitle = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${authToken}`)
    .send({ assignedTo: 'Priya Nair' });
  assert.equal(missingTitle.status, 400);
  assert.equal(missingTitle.body.success, false);
  assert.equal(missingTitle.body.message, 'Task title is required');

  const missingDev = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${authToken}`)
    .send({ title: 'Fix CSS Grid' });
  assert.equal(missingDev.status, 400);
  assert.equal(missingDev.body.success, false);
  assert.equal(missingDev.body.message, 'Assigned developer is required');

  const invalidPriority = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      title: 'Refactor API',
      assignedTo: 'Priya Nair',
      priority: 'Urgent',
    });
  assert.equal(invalidPriority.status, 400);
  assert.equal(invalidPriority.body.success, false);

  const badDates = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      title: 'Database Migration',
      assignedTo: 'Priya Nair',
      startDate: '2026-12-20',
      dueDate: '2026-12-10',
    });
  assert.equal(badDates.status, 400);
  assert.equal(badDates.body.message, 'Due date cannot be earlier than start date');

  const invalidDateString = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      title: 'Database Migration',
      assignedTo: 'Priya Nair',
      dueDate: 'not-a-date',
    });
  assert.equal(invalidDateString.status, 400);
  assert.equal(invalidDateString.body.message, 'Invalid due date');
});

test('GET /api/tasks supports search, filters, and sorting', async () => {
  await Task.create([
    {
      title: 'Build Kanban Board UI',
      assignedTo: 'Priya Nair',
      project: 'Frontend',
      priority: 'High',
      status: 'In Progress',
      dueDate: new Date('2026-12-25'),
    },
    {
      title: 'Optimize MongoDB Indexes',
      assignedTo: 'Rohan Verma',
      project: 'Backend',
      priority: 'Critical',
      status: 'To Do',
      dueDate: new Date('2026-12-18'),
    },
    {
      title: 'Write API Unit Tests',
      assignedTo: 'Priya Nair',
      project: 'QA',
      priority: 'Low',
      status: 'Completed',
      dueDate: new Date('2026-12-15'),
    },
  ]);

  const allRes = await request(app)
    .get('/api/tasks')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(allRes.status, 200);
  assert.equal(allRes.body.count, 3);

  const searchRes = await request(app)
    .get('/api/tasks?search=Kanban')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.body.count, 1);
  assert.equal(searchRes.body.data[0].title, 'Build Kanban Board UI');

  const filterRes = await request(app)
    .get('/api/tasks?assignedTo=Priya%20Nair&status=Completed')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(filterRes.status, 200);
  assert.equal(filterRes.body.count, 1);
  assert.equal(filterRes.body.data[0].title, 'Write API Unit Tests');

  const sortRes = await request(app)
    .get('/api/tasks?sortBy=dueDate&sortOrder=asc')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(sortRes.status, 200);
  assert.equal(sortRes.body.data[0].title, 'Write API Unit Tests');
  assert.equal(sortRes.body.data[2].title, 'Build Kanban Board UI');
});

test('GET /api/tasks/:id handles valid, invalid, and non-existing ObjectIds', async () => {
  const created = await Task.create({
    title: 'Setup Helmet Security',
    assignedTo: 'Aarav Sharma',
  });

  const foundRes = await request(app)
    .get(`/api/tasks/${created._id}`)
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(foundRes.status, 200);
  assert.equal(foundRes.body.data.title, 'Setup Helmet Security');

  const invalidIdRes = await request(app)
    .get('/api/tasks/invalid-id-123')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(invalidIdRes.status, 400);
  assert.equal(invalidIdRes.body.success, false);
  assert.equal(invalidIdRes.body.message, 'Invalid task ID format');

  const missingId = new mongoose.Types.ObjectId();
  const notFoundRes = await request(app)
    .get(`/api/tasks/${missingId}`)
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(notFoundRes.status, 404);
  assert.equal(notFoundRes.body.success, false);
  assert.equal(notFoundRes.body.message, 'Task not found');
});

test('PUT /api/tasks/:id and PATCH /api/tasks/:id/status update tasks properly', async () => {
  const created = await Task.create({
    title: 'Initial Title',
    assignedTo: 'Aarav Sharma',
    priority: 'Low',
    status: 'To Do',
    startDate: new Date('2026-12-10'),
    dueDate: new Date('2026-12-15'),
  });

  const updateRes = await request(app)
    .put(`/api/tasks/${created._id}`)
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      title: 'Updated Title',
      priority: 'Critical',
      dueDate: '2026-12-22',
    });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.title, 'Updated Title');
  assert.equal(updateRes.body.data.priority, 'Critical');

  const invalidPartialDateRes = await request(app)
    .put(`/api/tasks/${created._id}`)
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      dueDate: '2026-12-05',
    });
  assert.equal(invalidPartialDateRes.status, 400);
  assert.equal(invalidPartialDateRes.body.message, 'Due date cannot be earlier than start date');

  const statusRes = await request(app)
    .patch(`/api/tasks/${created._id}/status`)
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      status: 'Review',
    });
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.body.data.status, 'Review');

  const badStatusRes = await request(app)
    .patch(`/api/tasks/${created._id}/status`)
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      status: 'Archived',
    });
  assert.equal(badStatusRes.status, 400);
});

test('DELETE /api/tasks/:id deletes a task and returns 404 thereafter', async () => {
  const created = await Task.create({
    title: 'Delete Me',
    assignedTo: 'Rohan Verma',
  });

  const delRes = await request(app)
    .delete(`/api/tasks/${created._id}`)
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(delRes.status, 200);
  assert.equal(delRes.body.success, true);

  const getAfterDel = await request(app)
    .get(`/api/tasks/${created._id}`)
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(getAfterDel.status, 404);
});

test('GET /api/dashboard/stats computes real aggregated counts and distributions', async () => {
  const yesterday = new Date(Date.now() - 86400000 * 2);
  const nextWeek = new Date(Date.now() + 86400000 * 5);

  await Task.create([
    {
      title: 'Overdue Task',
      assignedTo: 'Aarav Sharma',
      priority: 'Critical',
      status: 'To Do',
      dueDate: yesterday,
    },
    {
      title: 'In Progress Task',
      assignedTo: 'Priya Nair',
      priority: 'High',
      status: 'In Progress',
      dueDate: nextWeek,
    },
    {
      title: 'Review Task',
      assignedTo: 'Aarav Sharma',
      priority: 'Medium',
      status: 'Review',
      dueDate: nextWeek,
    },
    {
      title: 'Completed Task',
      assignedTo: 'Rohan Verma',
      priority: 'Low',
      status: 'Completed',
      dueDate: yesterday,
    },
  ]);

  const res = await request(app)
    .get('/api/dashboard/stats')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);

  const stats = res.body.data;
  assert.equal(stats.totalTasks, 4);
  assert.equal(stats.pendingTasks, 1);
  assert.equal(stats.inProgressTasks, 1);
  assert.equal(stats.reviewTasks, 1);
  assert.equal(stats.completedTasks, 1);
  assert.equal(stats.overdueTasks, 1);
  assert.equal(stats.completionPercentage, 25);
  assert.deepEqual(stats.priorityDistribution, {
    Low: 1,
    Medium: 1,
    High: 1,
    Critical: 1,
  });
  assert.equal(stats.recentTasks.length, 4);
  assert.equal(stats.upcomingDeadlines.length, 2);
  assert.deepEqual(stats.developers, ['Aarav Sharma', 'Priya Nair', 'Rohan Verma']);
});
