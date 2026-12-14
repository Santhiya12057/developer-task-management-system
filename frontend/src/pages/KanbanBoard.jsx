import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { TASK_STATUSES, useTaskContext } from '../context/TaskContext';
import TaskCard from '../components/TaskCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const COLUMN_ACCENTS = {
  'To Do': 'border-t-slate-400',
  'In Progress': 'border-t-blue-500',
  Review: 'border-t-amber-500',
  Completed: 'border-t-emerald-500',
};

const KanbanBoard = ({ onNewTask }) => {
  const { tasks, loading, error, fetchTasks, fetchStats, changeTaskStatus, addToast } =
    useTaskContext();
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  useEffect(() => {
    fetchTasks({ sortBy: 'createdAt', sortOrder: 'desc' });
  }, [fetchTasks]);

  const handleStatusUpdate = async (taskId, newStatus) => {
    const existing = tasks.find((t) => t._id === taskId);
    if (!existing || existing.status === newStatus) return;

    try {
      await changeTaskStatus(taskId, newStatus);
      await fetchStats();
    } catch (err) {
      addToast(err.message || 'Failed to update task status', 'error');
    }
  };

  const handleDragStart = (e, task) => {
    setDraggedTaskId(task._id);
    e.dataTransfer.setData('text/plain', task._id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, columnStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== columnStatus) {
      setDragOverColumn(columnStatus);
    }
  };

  const handleDrop = async (e, columnStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDragOverColumn(null);
    setDraggedTaskId(null);

    if (taskId) {
      await handleStatusUpdate(taskId, columnStatus);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Drag and drop task cards between columns, or use the status selector on each card.
        </p>
        <button
          type="button"
          onClick={onNewTask}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {error && (
        <ErrorMessage
          message={error}
          onRetry={() => fetchTasks({ sortBy: 'createdAt', sortOrder: 'desc' })}
        />
      )}

      {loading && tasks.length === 0 ? (
        <Loading message="Loading Kanban board..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {TASK_STATUSES.map((columnStatus) => {
            const columnTasks = tasks.filter((task) => task.status === columnStatus);
            const isOver = dragOverColumn === columnStatus;

            return (
              <section
                key={columnStatus}
                onDragOver={(e) => handleDragOver(e, columnStatus)}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => handleDrop(e, columnStatus)}
                className={`rounded-xl border border-slate-200 border-t-4 ${
                  COLUMN_ACCENTS[columnStatus]
                } bg-slate-100/70 p-3.5 min-h-[420px] transition-colors ${
                  isOver ? 'ring-2 ring-indigo-400 bg-indigo-50/60' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <h2 className="text-sm font-bold text-slate-800">{columnStatus}</h2>
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-white text-slate-700 border border-slate-200">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {columnTasks.length === 0 ? (
                    <div className="py-10 px-4 text-center rounded-lg border border-dashed border-slate-300 bg-white/50 text-xs text-slate-500">
                      No tasks in {columnStatus}
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        onStatusChange={handleStatusUpdate}
                        onDragStart={handleDragStart}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default KanbanBoard;
