import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { TASK_PRIORITIES, TASK_STATUSES } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { toDateInputValue } from '../utils/dateUtils';

const INITIAL_FORM = {
  title: '',
  description: '',
  assignedTo: '',
  project: 'General',
  priority: 'Medium',
  status: 'To Do',
  startDate: '',
  dueDate: '',
};

const TaskForm = ({ isOpen, initialTask = null, onSubmit, onClose, isSubmitting = false }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [validationErrors, setValidationErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (initialTask) {
      setFormData({
        title: initialTask.title || '',
        description: initialTask.description || '',
        assignedTo: initialTask.assignedTo || '',
        project: initialTask.project || 'General',
        priority: initialTask.priority || 'Medium',
        status: initialTask.status || 'To Do',
        startDate: toDateInputValue(initialTask.startDate),
        dueDate: toDateInputValue(initialTask.dueDate),
      });
    } else {
      setFormData({
        ...INITIAL_FORM,
        assignedTo: user?.name || '',
      });
    }
    setValidationErrors({});
    setSubmitError('');
  }, [isOpen, initialTask, user]);

  if (!isOpen) return null;

  const validate = () => {
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = 'Task title is required.';
    } else if (formData.title.trim().length < 2) {
      errors.title = 'Task title must be at least 2 characters.';
    }

    if (!formData.assignedTo.trim()) {
      errors.assignedTo = 'Assigned developer is required.';
    } else if (formData.assignedTo.trim().length < 2) {
      errors.assignedTo = 'Developer name must be at least 2 characters.';
    }

    if (!TASK_PRIORITIES.includes(formData.priority)) {
      errors.priority = 'Please select a valid priority.';
    }

    if (!TASK_STATUSES.includes(formData.status)) {
      errors.status = 'Please select a valid status.';
    }

    if (formData.startDate && formData.dueDate) {
      const start = new Date(formData.startDate);
      const due = new Date(formData.dueDate);
      if (due.getTime() < start.getTime()) {
        errors.dueDate = 'Due date cannot be earlier than start date.';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      assignedTo: formData.assignedTo.trim(),
      project: formData.project.trim() || 'General',
      priority: formData.priority,
      status: formData.status,
      startDate: formData.startDate || null,
      dueDate: formData.dueDate || null,
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setSubmitError(err.message || 'Failed to save task.');
    }
  };

  const isEditing = Boolean(initialTask);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div
        className="w-full max-w-xl bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="task-form-title" className="text-lg font-bold text-slate-900">
            {isEditing ? 'Edit Development Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {submitError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {submitError}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 mb-1">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Implement REST API pagination"
              className={`w-full px-3.5 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                validationErrors.title ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
              }`}
            />
            {validationErrors.title && (
              <p className="mt-1 text-xs text-rose-600">{validationErrors.title}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Description
            </label>
            <textarea
              id="task-description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Technical details, acceptance criteria, or notes..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-assignedTo"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Assigned Developer <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-assignedTo"
                name="assignedTo"
                type="text"
                value={formData.assignedTo}
                onChange={handleChange}
                placeholder="e.g., Aarav Sharma"
                className={`w-full px-3.5 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  validationErrors.assignedTo
                    ? 'border-rose-400 bg-rose-50/30'
                    : 'border-slate-300'
                }`}
              />
              {validationErrors.assignedTo && (
                <p className="mt-1 text-xs text-rose-600">{validationErrors.assignedTo}</p>
              )}
            </div>

            <div>
              <label htmlFor="task-project" className="block text-sm font-medium text-slate-700 mb-1">
                Project / Category
              </label>
              <input
                id="task-project"
                name="project"
                type="text"
                value={formData.project}
                onChange={handleChange}
                placeholder="e.g., Backend API"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700 mb-1">
                Priority
              </label>
              <select
                id="task-priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
              {validationErrors.priority && (
                <p className="mt-1 text-xs text-rose-600">{validationErrors.priority}</p>
              )}
            </div>

            <div>
              <label htmlFor="task-status" className="block text-sm font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                id="task-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {validationErrors.status && (
                <p className="mt-1 text-xs text-rose-600">{validationErrors.status}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-startDate"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Start Date
              </label>
              <input
                id="task-startDate"
                name="startDate"
                type="date"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="task-dueDate" className="block text-sm font-medium text-slate-700 mb-1">
                Due Date
              </label>
              <input
                id="task-dueDate"
                name="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={handleChange}
                className={`w-full px-3.5 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  validationErrors.dueDate ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
                }`}
              />
              {validationErrors.dueDate && (
                <p className="mt-1 text-xs text-rose-600">{validationErrors.dueDate}</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 shadow-sm"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
