import mongoose from 'mongoose';

export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const TASK_STATUSES = ['To Do', 'In Progress', 'Review', 'Completed'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Task title must be at least 2 characters long'],
      maxlength: [150, 'Task title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    assignedTo: {
      type: String,
      required: [true, 'Assigned developer is required'],
      trim: true,
      minlength: [2, 'Assigned developer name must be at least 2 characters long'],
      maxlength: [100, 'Assigned developer name cannot exceed 100 characters'],
    },
    project: {
      type: String,
      trim: true,
      maxlength: [100, 'Project name cannot exceed 100 characters'],
      default: 'General',
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`,
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: `Status must be one of: ${TASK_STATUSES.join(', ')}`,
      },
      default: 'To Do',
    },
    startDate: {
      type: Date,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
      validate: {
        validator: function (value) {
          if (!value || !this.startDate) {
            return true;
          }
          return value.getTime() >= this.startDate.getTime();
        },
        message: 'Due date cannot be earlier than start date',
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

taskSchema.index({ status: 1, priority: 1 });
taskSchema.index({ assignedTo: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

export default Task;
