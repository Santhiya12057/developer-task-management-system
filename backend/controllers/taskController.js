import mongoose from 'mongoose';
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseOptionalDate = (value, fieldLabel) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(`Invalid ${fieldLabel}`, 400);
  }
  return parsed;
};

const ensureValidObjectId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid task ID format', 400);
  }
};

/**
 * @desc    Get all tasks with optional search, filters, and sorting
 * @route   GET /api/tasks
 */
export const getTasks = asyncHandler(async (req, res) => {
  const {
    search = '',
    status = '',
    priority = '',
    assignedTo = '',
    project = '',
    sortBy = 'createdAt',
    sortOrder = '',
  } = req.query;

  const filter = {};

  if (search && search.trim()) {
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  if (status && status !== 'All') {
    if (!TASK_STATUSES.includes(status)) {
      throw new AppError(`Invalid status filter. Allowed: ${TASK_STATUSES.join(', ')}`, 400);
    }
    filter.status = status;
  }

  if (priority && priority !== 'All') {
    if (!TASK_PRIORITIES.includes(priority)) {
      throw new AppError(`Invalid priority filter. Allowed: ${TASK_PRIORITIES.join(', ')}`, 400);
    }
    filter.priority = priority;
  }

  if (assignedTo && assignedTo !== 'All' && assignedTo.trim()) {
    filter.assignedTo = { $regex: `^${escapeRegex(assignedTo.trim())}$`, $options: 'i' };
  }

  if (project && project !== 'All' && project.trim()) {
    filter.project = { $regex: `^${escapeRegex(project.trim())}$`, $options: 'i' };
  }

  const allowedSortFields = ['createdAt', 'dueDate', 'updatedAt'];
  const activeSortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const defaultOrder = activeSortField === 'dueDate' ? 1 : -1;
  const order = sortOrder === 'asc' ? 1 : sortOrder === 'desc' ? -1 : defaultOrder;

  const tasks = await Task.find(filter).sort({ [activeSortField]: order, _id: -1 });

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

/**
 * @desc    Get single task by ID
 * @route   GET /api/tasks/:id
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id);

  const task = await Task.findById(id);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 */
export const createTask = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    assignedTo,
    project,
    priority,
    status,
    startDate,
    dueDate,
  } = req.body;

  if (typeof title !== 'string' || !title.trim()) {
    throw new AppError('Task title is required', 400);
  }

  if (typeof assignedTo !== 'string' || !assignedTo.trim()) {
    throw new AppError('Assigned developer is required', 400);
  }

  const parsedStartDate = parseOptionalDate(startDate, 'start date');
  const parsedDueDate = parseOptionalDate(dueDate, 'due date');

  if (parsedStartDate && parsedDueDate && parsedDueDate.getTime() < parsedStartDate.getTime()) {
    throw new AppError('Due date cannot be earlier than start date', 400);
  }

  const task = await Task.create({
    title: title.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    assignedTo: assignedTo.trim(),
    project: typeof project === 'string' && project.trim() ? project.trim() : 'General',
    priority: priority || 'Medium',
    status: status || 'To Do',
    startDate: parsedStartDate ?? null,
    dueDate: parsedDueDate ?? null,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task,
  });
});

/**
 * @desc    Update an existing task
 * @route   PUT /api/tasks/:id
 */
export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id);

  const task = await Task.findById(id);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const {
    title,
    description,
    assignedTo,
    project,
    priority,
    status,
    startDate,
    dueDate,
  } = req.body;

  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) {
      throw new AppError('Task title is required', 400);
    }
    task.title = title.trim();
  }

  if (description !== undefined) {
    task.description = typeof description === 'string' ? description.trim() : '';
  }

  if (assignedTo !== undefined) {
    if (typeof assignedTo !== 'string' || !assignedTo.trim()) {
      throw new AppError('Assigned developer is required', 400);
    }
    task.assignedTo = assignedTo.trim();
  }

  if (project !== undefined) {
    task.project = typeof project === 'string' && project.trim() ? project.trim() : 'General';
  }

  if (priority !== undefined) {
    task.priority = priority;
  }

  if (status !== undefined) {
    task.status = status;
  }

  if (startDate !== undefined) {
    task.startDate = parseOptionalDate(startDate, 'start date');
  }

  if (dueDate !== undefined) {
    task.dueDate = parseOptionalDate(dueDate, 'due date');
  }

  if (task.startDate && task.dueDate && task.dueDate.getTime() < task.startDate.getTime()) {
    throw new AppError('Due date cannot be earlier than start date', 400);
  }

  const updatedTask = await task.save();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: updatedTask,
  });
});

/**
 * @desc    Update only a task's status (used by Kanban board & quick actions)
 * @route   PATCH /api/tasks/:id/status
 */
export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id);

  const { status } = req.body;
  if (!status || !TASK_STATUSES.includes(status)) {
    throw new AppError(`Status must be one of: ${TASK_STATUSES.join(', ')}`, 400);
  }

  const task = await Task.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  );

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Task status updated successfully',
    data: task,
  });
});

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id);

  const task = await Task.findByIdAndDelete(id);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: task,
  });
});
