import axios from 'axios';
import { Todo, TodoFormData } from '../types/todo';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: false
});

export const todoApi = {
  // 获取所有Todo
  getAllTodos: async (): Promise<Todo[]> => {
    const response = await api.get('/todos');
    return response.data;
  },

  // 创建Todo
  createTodo: async (todoData: TodoFormData): Promise<Todo> => {
    const response = await api.post('/todos', todoData);
    return response.data;
  },

  // 更新Todo
  updateTodo: async (id: string, todoData: Partial<TodoFormData>): Promise<Todo> => {
    const response = await api.put(`/todos/${id}`, todoData);
    return response.data;
  },

  // 删除Todo
  deleteTodo: async (id: string): Promise<void> => {
    await api.delete(`/todos/${id}`);
  }
};