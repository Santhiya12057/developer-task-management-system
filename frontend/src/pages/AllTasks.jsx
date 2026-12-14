import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';
import TaskFilters from '../components/TaskFilters';
import TaskTable from '../components/TaskTable';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmDialog from '../components/ConfirmDialog';

const AllTasks = ({ onNewTask, onEditTask }) => {
  const {
    tasks,
    loading,
    error,
    filters,
    setFilters,
    resetFilters,
    availableDevelopers,
    fetchTasks,
    fetchStats,
    changeTaskStatus,
    removeTask,
    addToast,
  } = useTaskContext();

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await removeTask(taskToDelete._id);
      await fetchStats();
      setTaskToDelete(null);
    } catch (err) {
      addToast(err.message || 'Failed to delete task', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await changeTaskStatus(id, status);
      await fetchTasks();
      await fetchStats();
    } catch (err) {
      addToast(err.message || 'Failed to update status', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-600">
            Manage, search, filter, and sort all engineering tasks stored in MongoDB.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewTask}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Task
        </button>
      </div>

      <TaskFilters
        filters={filters}
        setFilters={setFilters}
        onReset={resetFilters}
        developers={availableDevelopers}
      />

      {error && <ErrorMessage message={error} onRetry={() => fetchTasks()} />}

      {loading ? (
        <Loading message="Fetching tasks..." />
      ) : (
        <TaskTable
          tasks={tasks}
          onEdit={onEditTask}
          onDelete={setTaskToDelete}
          onStatusChange={handleStatusChange}
          onCreateNew={onNewTask}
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

export default AllTasks;
