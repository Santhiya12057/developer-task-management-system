import { useEffect, useState } from 'react';
import { useTaskContext } from '../context/TaskContext';
import TaskTable from '../components/TaskTable';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmDialog from '../components/ConfirmDialog';

const CompletedTasks = ({ onEditTask }) => {
  const { loading, error, fetchTasks, fetchStats, changeTaskStatus, removeTask, addToast } =
    useTaskContext();

  const [completedTasks, setCompletedTasks] = useState([]);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCompleted = async () => {
    const data = await fetchTasks({ status: 'Completed', sortBy: 'createdAt', sortOrder: 'desc' });
    setCompletedTasks(data);
  };

  useEffect(() => {
    loadCompleted();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await changeTaskStatus(id, status);
      await loadCompleted();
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
      await loadCompleted();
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
      <p className="text-sm text-slate-600">
        Archive of all finished tasks. You can reopen any task by changing its status.
      </p>

      {error && <ErrorMessage message={error} onRetry={loadCompleted} />}

      {loading ? (
        <Loading message="Loading completed tasks..." />
      ) : (
        <TaskTable
          tasks={completedTasks}
          onEdit={onEditTask}
          onDelete={setTaskToDelete}
          onStatusChange={handleStatusChange}
          emptyTitle="No completed tasks yet"
          emptyDescription="Once tasks are marked as Completed, they will appear here."
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete Completed Task"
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

export default CompletedTasks;
