import { useEffect, useState } from 'react';
import { UserCheck } from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import TaskTable from '../components/TaskTable';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmDialog from '../components/ConfirmDialog';

const MyTasks = ({ onNewTask, onEditTask }) => {
  const { user } = useAuth();
  const {
    fetchTasks,
    fetchStats,
    changeTaskStatus,
    removeTask,
    addToast,
    loading,
    error,
  } = useTaskContext();

  const [myTasks, setMyTasks] = useState([]);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const developerName = user?.name || '';

  const loadMyTasks = async () => {
    if (!developerName) {
      setMyTasks([]);
      return;
    }
    const result = await fetchTasks({
      assignedTo: developerName,
      sortBy: 'dueDate',
      sortOrder: 'asc',
    });
    setMyTasks(result);
  };

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    loadMyTasks();
  }, [developerName]);

  const handleStatusChange = async (id, status) => {
    try {
      await changeTaskStatus(id, status);
      await loadMyTasks();
      await fetchStats();
    } catch (err) {
      addToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await removeTask(taskToDelete._id);
      await loadMyTasks();
      await fetchStats();
      setTaskToDelete(null);
    } catch (err) {
      addToast(err.message || 'Failed to delete task', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Tasks assigned to {developerName}
            </h2>
            <p className="text-xs text-slate-500">
              Showing development tasks matching your authenticated account ({user?.role}).
            </p>
          </div>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 self-start sm:self-auto">
          {myTasks.length} {myTasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      {error && <ErrorMessage message={error} onRetry={loadMyTasks} />}

      {loading ? (
        <Loading message={`Loading tasks assigned to ${developerName}...`} />
      ) : (
        <TaskTable
          tasks={myTasks}
          onEdit={onEditTask}
          onDelete={setTaskToDelete}
          onStatusChange={handleStatusChange}
          onCreateNew={onNewTask}
          emptyTitle={`No tasks assigned to ${developerName}`}
          emptyDescription="Create a new task assigned to you to track your personal sprint backlog."
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={
          taskToDelete
            ? `Are you sure you want to permanently delete "${taskToDelete.title}"?`
            : ''
        }
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
};

export default MyTasks;
