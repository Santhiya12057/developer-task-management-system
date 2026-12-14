import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ListChecks,
  Clock,
  PlayCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { useTaskContext, TASK_PRIORITIES, TASK_STATUSES } from '../context/TaskContext';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import EmptyState from '../components/EmptyState';
import { formatDate } from '../utils/dateUtils';

const STATUS_BAR_COLORS = {
  'To Do': 'bg-slate-400',
  'In Progress': 'bg-blue-500',
  Review: 'bg-amber-500',
  Completed: 'bg-emerald-500',
};

const PRIORITY_BAR_COLORS = {
  Low: 'bg-slate-400',
  Medium: 'bg-indigo-500',
  High: 'bg-orange-500',
  Critical: 'bg-rose-500',
};

const Dashboard = ({ onNewTask }) => {
  const { stats, statsLoading, error, fetchStats } = useTaskContext();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (statsLoading && !stats) {
    return <Loading message="Loading dashboard statistics..." />;
  }

  if (error && !stats) {
    return <ErrorMessage message={error} onRetry={fetchStats} />;
  }

  const totalTasks = stats?.totalTasks ?? 0;
  const completionPct = stats?.completionPercentage ?? 0;
  const statusDistribution = stats?.statusDistribution ?? {};
  const priorityDistribution = stats?.priorityDistribution ?? {};
  const recentTasks = stats?.recentTasks ?? [];
  const upcomingDeadlines = stats?.upcomingDeadlines ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Tasks"
          value={totalTasks}
          subtitle="All tracked items"
          icon={ListChecks}
          accent="indigo"
        />
        <StatCard
          title="Pending (To Do)"
          value={stats?.pendingTasks ?? 0}
          subtitle="Awaiting start"
          icon={Clock}
          accent="slate"
        />
        <StatCard
          title="In Progress"
          value={stats?.inProgressTasks ?? 0}
          subtitle={`${stats?.reviewTasks ?? 0} in review`}
          icon={PlayCircle}
          accent="blue"
        />
        <StatCard
          title="Completed"
          value={stats?.completedTasks ?? 0}
          subtitle={`${completionPct}% completion rate`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Overdue"
          value={stats?.overdueTasks ?? 0}
          subtitle="Past due date"
          icon={AlertTriangle}
          accent="rose"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Overall Completion Progress</h2>
            <p className="text-xs text-slate-500">
              {stats?.completedTasks ?? 0} of {totalTasks} tasks completed
            </p>
          </div>
          <span className="text-2xl font-bold text-indigo-600">{completionPct}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {totalTasks === 0 ? (
        <EmptyState
          title="No development tasks yet"
          description="Create your first task to populate live MongoDB statistics, status distributions, and upcoming deadlines."
          actionLabel="Create First Task"
          onAction={onNewTask}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900 mb-4">
                Task Status Distribution
              </h2>
              <div className="space-y-4">
                {TASK_STATUSES.map((status) => {
                  const count = statusDistribution[status] ?? 0;
                  const pct = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;

                  return (
                    <div key={status} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">{status}</span>
                        <span className="text-slate-500 font-medium">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            STATUS_BAR_COLORS[status]
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900 mb-4">
                Priority Distribution
              </h2>
              <div className="space-y-4">
                {TASK_PRIORITIES.map((priority) => {
                  const count = priorityDistribution[priority] ?? 0;
                  const pct = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;

                  return (
                    <div key={priority} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">{priority}</span>
                        <span className="text-slate-500 font-medium">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            PRIORITY_BAR_COLORS[priority]
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recently Created Tasks</h2>
                <Link
                  to="/tasks"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="divide-y divide-slate-100">
                {recentTasks.map((task) => (
                  <Link
                    key={task._id}
                    to={`/tasks/${task._id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{task.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {task.assignedTo} • {task.project || 'General'}
                      </p>
                    </div>
                    <StatusBadge status={task.status} />
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Upcoming Deadlines</h2>
                <Link
                  to="/kanban"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Open board <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {upcomingDeadlines.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No upcoming deadlines scheduled.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {upcomingDeadlines.map((task) => (
                    <Link
                      key={task._id}
                      to={`/tasks/${task._id}`}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{task.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Due {formatDate(task.dueDate)} • {task.assignedTo}
                        </p>
                      </div>
                      <PriorityBadge priority={task.priority} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
