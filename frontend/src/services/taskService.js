import api from './api';

export const taskService = {
  async getTasks(params = {}) {
    const cleanedParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== 'All' && value !== undefined)
    );
    const { data } = await api.get('/tasks', { params: cleanedParams });
    return data;
  },

  async getTaskById(id) {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },

  async createTask(payload) {
    const { data } = await api.post('/tasks', payload);
    return data;
  },

  async updateTask(id, payload) {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data;
  },

  async updateTaskStatus(id, status) {
    const { data } = await api.patch(`/tasks/${id}/status`, { status });
    return data;
  },

  async deleteTask(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },
};
