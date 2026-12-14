import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  FolderKanban,
  Pencil,
  Trash2,
  User,
} from 'lucide-react';
import { taskService } from '../services/taskService';
import { useTaskContext } from '../context/TaskContext';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import TaskForm from '../components/TaskForm';
import { formatDate, formatDateTime, isTaskOverdue } from '../utils/dateUtils';

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { editTask, removeTask, fetchStats, addToast } = useTaskContext();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadTask = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await taskService.getTaskById(id);
      setTask(response.data);
    } catch (err) {
      setError(err.message || 'Unable to load task details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTask();
  }, [id]);

  const handleUpdate = async (payload) => {
    setIsSaving(true);
    try {
      const updated = await editTask(task._id, payload);
      setTask(updated);
      await fetchStats();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await removeTask(task._id);
      await fetchStats();
      navigate('/tasks');
    } catch (err) {
      addToast(err.message || 'Failed to delete task', 'error');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return <Loading message="Loading task details..." />;
  }

  if (error || !task) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate('/tasks')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Tasks
        </button>
        <ErrorMessage message={error || 'Task not found'} onRetry={loadTask} />
      </div>
    );
  }

  const overdue = isTaskOverdue(task.dueDate, task.status);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-sm"
          >
            <Pencil className="w-4 h-4" />
            Edit Task
          </button>
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 shadow-sm"
          >
            <Trash2 className="w-4 h-4" />
            Delete Task
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            {overdue && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                Overdue
              </span>
            )}
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{task.title}</h2>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Description
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {task.description || 'No description provided for this task.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Assigned Developer
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{task.assignedTo}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <FolderKanban className="w-3.5 h-3.5" /> Project / Category
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {task.project || 'General'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Start Date
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {formatDate(task.startDate)}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Due Date
              </p>
              <p
                className={`text-sm font-semibold mt-1 ${
                  overdue ? 'text-rose-600' : 'text-slate-900'
                }`}
              >
                {formatDate(task.dueDate)}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Created At
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {formatDateTime(task.createdAt)}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Last Updated
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {formatDateTime(task.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <TaskForm
        isOpen={isEditOpen}
        initialTask={task}
        isSubmitting={isSaving}
        onSubmit={handleUpdate}
        onClose={() => setIsEditOpen(false)}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete Task"
        message={`Are you sure you want to permanently delete "${task.title}"?`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default TaskDetails;
