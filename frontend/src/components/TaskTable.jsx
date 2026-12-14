import { Link } from 'react-router-dom';
import { Pencil, Trash2, Eye, AlertCircle } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import EmptyState from './EmptyState';
import { formatDate, isTaskOverdue } from '../utils/dateUtils';
import { TASK_STATUSES } from '../context/TaskContext';

const TaskTable = ({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onCreateNew,
  emptyTitle,
  emptyDescription,
}) => {
  if (!tasks || tasks.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'No tasks found'}
        description={emptyDescription}
        actionLabel={onCreateNew ? 'Create Task' : undefined}
        onAction={onCreateNew}
      />
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-4">Task</th>
              <th className="py-3.5 px-4">Developer</th>
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Due Date</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task.dueDate, task.status);

              return (
                <tr key={task._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 max-w-xs">
                    <Link
                      to={`/tasks/${task._id}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors block truncate"
                    >
                      {task.title}
                    </Link>
                    <span className="text-xs text-slate-500">{task.project || 'General'}</span>
                  </td>

                  <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                    {task.assignedTo}
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <PriorityBadge priority={task.priority} />
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {onStatusChange ? (
                      <select
                        aria-label={`Change status for ${task.title}`}
                        value={task.status}
                        onChange={(e) => onStatusChange(task._id, e.target.value)}
                        className="text-xs font-medium rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {TASK_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <StatusBadge status={task.status} />
                    )}
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        overdue ? 'text-rose-600 font-semibold' : 'text-slate-600'
                      }`}
                    >
                      {overdue && <AlertCircle className="w-3.5 h-3.5" />}
                      <span>{formatDate(task.dueDate)}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      <Link
                        to={`/tasks/${task._id}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        title="View details"
                        aria-label={`View ${task.title}`}
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(task)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="Edit task"
                          aria-label={`Edit ${task.title}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(task)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete task"
                          aria-label={`Delete ${task.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TaskTable;
