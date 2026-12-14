import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { taskService } from '../services/taskService';
import { dashboardService } from '../services/dashboardService';

const TaskContext = createContext(null);

export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const TASK_STATUSES = ['To Do', 'In Progress', 'Review', 'Completed'];

export const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  assignedTo: 'All',
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [toasts, setToasts] = useState([]);
  const [activeDeveloper, setActiveDeveloperState] = useState(() => {
    return localStorage.getItem('devtrack_active_developer') || '';
  });

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  const setActiveDeveloper = useCallback((developer) => {
    setActiveDeveloperState(developer);
    if (developer) {
      localStorage.setItem('devtrack_active_developer', developer);
    } else {
      localStorage.removeItem('devtrack_active_developer');
    }
  }, []);

  const fetchTasks = useCallback(async (overrideParams = null) => {
    setLoading(true);
    setError(null);
    try {
      const params = overrideParams ?? filters;
      const response = await taskService.getTasks(params);
      setTasks(response.data || []);
      return response.data || [];
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const response = await dashboardService.getStats();
      setStats(response.data);
      return response.data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const addTask = useCallback(
    async (payload) => {
      const response = await taskService.createTask(payload);
      addToast(response.message || 'Task created successfully', 'success');
      return response.data;
    },
    [addToast]
  );

  const editTask = useCallback(
    async (id, payload) => {
      const response = await taskService.updateTask(id, payload);
      setTasks((prev) => prev.map((t) => (t._id === id ? response.data : t)));
      addToast(response.message || 'Task updated successfully', 'success');
      return response.data;
    },
    [addToast]
  );

  const changeTaskStatus = useCallback(
    async (id, status) => {
      const response = await taskService.updateTaskStatus(id, status);
      setTasks((prev) => prev.map((t) => (t._id === id ? response.data : t)));
      addToast(`Moved task to "${status}"`, 'success');
      return response.data;
    },
    [addToast]
  );

  const removeTask = useCallback(
    async (id) => {
      const response = await taskService.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      addToast(response.message || 'Task deleted successfully', 'success');
      return response.data;
    },
    [addToast]
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const availableDevelopers = useMemo(() => {
    const names = new Set(stats?.developers || []);
    for (const task of tasks) {
      if (task.assignedTo) names.add(task.assignedTo);
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [stats, tasks]);

  const value = {
    tasks,
    stats,
    loading,
    statsLoading,
    error,
    setError,
    filters,
    setFilters,
    resetFilters,
    toasts,
    addToast,
    dismissToast,
    activeDeveloper,
    setActiveDeveloper,
    availableDevelopers,
    fetchTasks,
    fetchStats,
    addTask,
    editTask,
    changeTaskStatus,
    removeTask,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTaskContext = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTaskContext must be used inside a TaskProvider');
  }
  return ctx;
};
