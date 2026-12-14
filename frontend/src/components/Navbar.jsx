import { Menu, Search, Plus, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTaskContext } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';

const PAGE_TITLES = [
  { path: '/', title: 'Dashboard', exact: true },
  { path: '/tasks', title: 'All Tasks' },
  { path: '/my-tasks', title: 'My Tasks' },
  { path: '/kanban', title: 'Kanban Board' },
  { path: '/completed', title: 'Completed Tasks' },
];

const Navbar = ({ onMenuClick, onNewTaskClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { filters, setFilters } = useTaskContext();
  const { user } = useAuth();

  const matched = PAGE_TITLES.find((item) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
  );
  const pageTitle = location.pathname.startsWith('/tasks/')
    ? 'Task Details'
    : matched?.title || 'DevTrack';

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setFilters((prev) => ({ ...prev, search: value }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/tasks') {
      navigate('/tasks');
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-3 flex-1 justify-end max-w-2xl">
        <form onSubmit={handleSearchSubmit} className="hidden sm:block flex-1 max-w-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={filters.search}
              onChange={handleSearchChange}
              placeholder="Search tasks by title..."
              aria-label="Global search tasks"
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>
        </form>

        <button
          type="button"
          onClick={onNewTaskClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Task</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/my-tasks')}
          title={user ? `${user.name} (${user.role})` : 'My Tasks'}
          className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors shrink-0"
        >
          <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <span className="hidden md:inline text-xs font-semibold text-slate-700 max-w-[140px] truncate">
            {user?.name || 'Developer'}
          </span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
