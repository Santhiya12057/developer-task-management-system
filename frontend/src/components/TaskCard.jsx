import { Link } from 'react-router-dom';
import { Calendar, User, AlertCircle } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import { formatDate, isTaskOverdue } from '../utils/dateUtils';
import { TASK_STATUSES } from '../context/TaskContext';

const TaskCard = ({ task, onStatusChange, onDragStart }) => {
  const overdue = isTaskOverdue(task.dueDate, task.status);

  return (
    <div
      draggable={Boolean(onDragStart)}
      onDragStart={(e) => onDragStart && onDragStart(e, task)}
      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <PriorityBadge priority={task.priority} />
        <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
          {task.project || 'General'}
        </span>
      </div>

      <Link
        to={`/tasks/${task._id}`}
        className="block text-sm font-semibold text-slate-900 hover:text-indigo-600 transition-colors leading-snug"
      >
        {task.title}
      </Link>

      <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
        <span className="inline-flex items-center gap-1.5 truncate">
          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{task.assignedTo}</span>
        </span>

        <span
          className={`inline-flex items-center gap-1 shrink-0 ${
            overdue ? 'text-rose-600 font-semibold' : 'text-slate-500'
          }`}
        >
          {overdue ? <AlertCircle className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
          {formatDate(task.dueDate)}
        </span>
      </div>

      <div className="pt-2 border-t border-slate-100">
        <label className="sr-only" htmlFor={`kanban-status-${task._id}`}>
          Move {task.title} status
        </label>
        <select
          id={`kanban-status-${task._id}`}
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          className="w-full text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
        >
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              Move to: {status}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TaskCard;
