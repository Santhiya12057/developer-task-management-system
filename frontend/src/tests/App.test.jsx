import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { authService } from '../services/authService';
import { taskService } from '../services/taskService';
import { dashboardService } from '../services/dashboardService';
import { TOKEN_STORAGE_KEY } from '../services/api';

vi.mock('../services/authService', () => ({
  authService: {
    register: vi.fn(),
    login: vi.fn(),
    getMe: vi.fn(),
  },
}));

vi.mock('../services/taskService', () => ({
  taskService: {
    getTasks: vi.fn(),
    getTaskById: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    updateTaskStatus: vi.fn(),
    deleteTask: vi.fn(),
  },
}));

vi.mock('../services/dashboardService', () => ({
  dashboardService: {
    getStats: vi.fn(),
  },
}));

const sampleUser = {
  _id: 'user-1',
  name: 'Aarav Sharma',
  email: 'aarav@devtrack.dev',
  role: 'Developer',
};

const sampleTasks = [
  {
    _id: '675f1a2b3c4d5e6f7a8b9c01',
    title: 'Implement REST API Endpoints',
    description: 'Create Express CRUD controllers for tasks',
    assignedTo: 'Aarav Sharma',
    project: 'Backend',
    priority: 'High',
    status: 'In Progress',
    startDate: '2026-12-01T00:00:00.000Z',
    dueDate: '2026-12-20T00:00:00.000Z',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-02T10:00:00.000Z',
  },
  {
    _id: '675f1a2b3c4d5e6f7a8b9c02',
    title: 'Design Dashboard UI',
    description: 'Build responsive Tailwind SaaS layout',
    assignedTo: 'Priya Nair',
    project: 'Frontend',
    priority: 'Medium',
    status: 'To Do',
    startDate: '2026-12-02T00:00:00.000Z',
    dueDate: '2026-12-22T00:00:00.000Z',
    createdAt: '2026-12-02T10:00:00.000Z',
    updatedAt: '2026-12-02T10:00:00.000Z',
  },
];

const sampleStats = {
  totalTasks: 2,
  pendingTasks: 1,
  inProgressTasks: 1,
  reviewTasks: 0,
  completedTasks: 0,
  overdueTasks: 0,
  completionPercentage: 0,
  statusDistribution: {
    'To Do': 1,
    'In Progress': 1,
    Review: 0,
    Completed: 0,
  },
  priorityDistribution: {
    Low: 0,
    Medium: 1,
    High: 1,
    Critical: 0,
  },
  recentTasks: sampleTasks,
  upcomingDeadlines: sampleTasks,
  developers: ['Aarav Sharma', 'Priya Nair'],
};

describe('DevTrack Frontend Application', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.pushState({}, '', '/');
    localStorage.clear();
    localStorage.setItem(TOKEN_STORAGE_KEY, 'valid-jwt-token');
    authService.getMe.mockResolvedValue({ success: true, data: sampleUser });
    dashboardService.getStats.mockResolvedValue({ success: true, data: sampleStats });
    taskService.getTasks.mockResolvedValue({ success: true, count: 2, data: sampleTasks });
  });

  it('redirects unauthenticated users to Login and signs in via API', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    authService.login.mockResolvedValueOnce({
      success: true,
      data: { user: sampleUser, token: 'new-jwt-token' },
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Sign in to DevTrack/i })).toBeInTheDocument();
    });

    // Validation when empty
    await user.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Email address is required.');

    await user.type(screen.getByLabelText(/Email Address/i), 'aarav@devtrack.dev');
    await user.type(screen.getByLabelText(/Password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: 'aarav@devtrack.dev',
        password: 'password123',
      });
    });

    await waitFor(() => {
      expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    });
  });

  it('allows registering a new account from Register page and logging out', async () => {
    localStorage.clear();
    window.history.pushState({}, '', '/register');
    const user = userEvent.setup();
    authService.register.mockResolvedValueOnce({
      success: true,
      data: { user: sampleUser, token: 'reg-jwt-token' },
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Create your DevTrack account/i })).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/Full Name/i), 'Aarav Sharma');
    await user.type(screen.getByLabelText(/Email Address/i), 'aarav@devtrack.dev');
    await user.type(screen.getByLabelText(/Password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Logout/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Sign in to DevTrack/i })).toBeInTheDocument();
    });
  });

  it('renders loading state and then Dashboard statistics from backend API', async () => {
    let resolveStats;
    dashboardService.getStats.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveStats = resolve;
        })
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Loading dashboard statistics/i);
    });

    resolveStats({ success: true, data: sampleStats });

    await waitFor(() => {
      expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    });

    expect(screen.getByText('Overall Completion Progress')).toBeInTheDocument();
    expect(screen.getByText('Task Status Distribution')).toBeInTheDocument();
    expect(screen.getByText('Priority Distribution')).toBeInTheDocument();
  });

  it('displays error message when Dashboard API fails', async () => {
    dashboardService.getStats.mockRejectedValueOnce(new Error('Database connection failed'));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Database connection failed');
    });
  });

  it('displays empty state when no tasks exist', async () => {
    dashboardService.getStats.mockResolvedValueOnce({
      success: true,
      data: {
        ...sampleStats,
        totalTasks: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
        recentTasks: [],
        upcomingDeadlines: [],
      },
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('No development tasks yet')).toBeInTheDocument();
    });
  });

  it('validates and creates a new task via TaskForm', async () => {
    const user = userEvent.setup();
    const createdTask = {
      ...sampleTasks[0],
      _id: '675f1a2b3c4d5e6f7a8b9c03',
      title: 'Write Integration Tests',
      assignedTo: 'Rohan Verma',
    };
    taskService.createTask.mockResolvedValueOnce({
      success: true,
      message: 'Task created successfully',
      data: createdTask,
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /New Task/i }));

    const dialog = screen.getByRole('dialog');
    await user.clear(within(dialog).getByLabelText(/Assigned Developer/i));
    await user.click(within(dialog).getByRole('button', { name: /Create Task/i }));
    expect(within(dialog).getByText('Task title is required.')).toBeInTheDocument();
    expect(within(dialog).getByText('Assigned developer is required.')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText(/Task Title/i), 'Write Integration Tests');
    await user.type(within(dialog).getByLabelText(/Assigned Developer/i), 'Rohan Verma');
    await user.click(within(dialog).getByRole('button', { name: /Create Task/i }));

    await waitFor(() => {
      expect(taskService.createTask).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Write Integration Tests',
          assignedTo: 'Rohan Verma',
        })
      );
    });
  });

  it('supports search/filtering, editing, and deleting tasks on All Tasks page', async () => {
    const user = userEvent.setup();
    taskService.updateTask.mockResolvedValueOnce({
      success: true,
      message: 'Task updated successfully',
      data: { ...sampleTasks[0], title: 'Updated REST API Endpoints' },
    });
    taskService.deleteTask.mockResolvedValueOnce({
      success: true,
      message: 'Task deleted successfully',
      data: sampleTasks[1],
    });

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /All Tasks/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('link', { name: /All Tasks/i }));

    await waitFor(() => {
      expect(screen.getByText('Implement REST API Endpoints')).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText('Search by task title');
    await user.type(searchInput, 'REST');
    await waitFor(() => {
      expect(taskService.getTasks).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'REST' })
      );
    });

    await user.click(screen.getByLabelText('Edit Implement REST API Endpoints'));
    const editDialog = screen.getByRole('dialog');
    const titleInput = within(editDialog).getByLabelText(/Task Title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated REST API Endpoints');
    await user.click(within(editDialog).getByRole('button', { name: /Save Changes/i }));

    await waitFor(() => {
      expect(taskService.updateTask).toHaveBeenCalledWith(
        sampleTasks[0]._id,
        expect.objectContaining({ title: 'Updated REST API Endpoints' })
      );
    });

    await user.click(screen.getByLabelText('Delete Design Dashboard UI'));
    const confirmDialog = screen.getByRole('dialog');
    await user.click(within(confirmDialog).getByRole('button', { name: /^Delete$/i }));

    await waitFor(() => {
      expect(taskService.deleteTask).toHaveBeenCalledWith(sampleTasks[1]._id);
    });
  });

  it('updates task status on Kanban Board without drag-and-drop', async () => {
    const user = userEvent.setup();
    taskService.updateTaskStatus.mockResolvedValueOnce({
      success: true,
      data: { ...sampleTasks[1], status: 'Completed' },
    });

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Kanban Board/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('link', { name: /Kanban Board/i }));

    await waitFor(() => {
      expect(screen.getByText('Design Dashboard UI')).toBeInTheDocument();
    });

    const statusSelect = screen.getByLabelText('Move Design Dashboard UI status');
    await user.selectOptions(statusSelect, 'Completed');

    await waitFor(() => {
      expect(taskService.updateTaskStatus).toHaveBeenCalledWith(sampleTasks[1]._id, 'Completed');
    });
  });
});
