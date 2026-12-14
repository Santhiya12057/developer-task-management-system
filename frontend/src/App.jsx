import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { TaskProvider, useTaskContext } from './context/TaskContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import TaskForm from './components/TaskForm';
import ToastContainer from './components/ToastContainer';
import Dashboard from './pages/Dashboard';
import AllTasks from './pages/AllTasks';
import MyTasks from './pages/MyTasks';
import KanbanBoard from './pages/KanbanBoard';
import CompletedTasks from './pages/CompletedTasks';
import TaskDetails from './pages/TaskDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

const AppShell = () => {
  const { addTask, editTask, fetchTasks, fetchStats } = useTaskContext();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openCreateModal = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const closeFormModal = () => {
    setFormOpen(false);
    setEditingTask(null);
  };

  const handleFormSubmit = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingTask) {
        await editTask(editingTask._id, payload);
      } else {
        await addTask(payload);
      }
      await Promise.all([fetchTasks(), fetchStats()]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setSidebarOpen(true)} onNewTaskClick={openCreateModal} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard onNewTask={openCreateModal} />} />
            <Route
              path="/tasks"
              element={<AllTasks onNewTask={openCreateModal} onEditTask={openEditModal} />}
            />
            <Route
              path="/my-tasks"
              element={<MyTasks onNewTask={openCreateModal} onEditTask={openEditModal} />}
            />
            <Route path="/kanban" element={<KanbanBoard onNewTask={openCreateModal} />} />
            <Route path="/completed" element={<CompletedTasks onEditTask={openEditModal} />} />
            <Route path="/tasks/:id" element={<TaskDetails />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>

      <TaskForm
        isOpen={formOpen}
        initialTask={editingTask}
        isSubmitting={isSubmitting}
        onSubmit={handleFormSubmit}
        onClose={closeFormModal}
      />

      <ToastContainer />
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TaskProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            />
          </Routes>
        </TaskProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
