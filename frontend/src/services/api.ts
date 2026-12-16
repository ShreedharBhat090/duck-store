import axios from 'axios';
import type { Duck, CreateDuckDto, UpdateDuckDto } from '../types/duck';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const duckApi = {
  getAll: async (): Promise<Duck[]> => {
    const response = await api.get('/warehouse/ducks');
    return response.data;
  },

  getById: async (id: string): Promise<Duck> => {
    const response = await api.get(`/warehouse/ducks/${id}`);
    return response.data;
  },

  create: async (data: CreateDuckDto): Promise<Duck> => {
    const response = await api.post('/warehouse/ducks', data);
    return response.data;
  },

  update: async (id: string, data: UpdateDuckDto): Promise<Duck> => {
    const response = await api.put(`/warehouse/ducks/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/warehouse/ducks/${id}`);
  },
};

export default api;
