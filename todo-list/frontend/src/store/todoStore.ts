import { create } from 'zustand';
import { Todo, TodoFormData } from '../types/todo';
import { todoApi } from '../services/todoApi';

interface TodoState {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  filter: 'all' | 'active' | 'completed';
  searchQuery: string;

  // Actions
  fetchTodos: () => Promise<void>;
  createTodo: (todoData: TodoFormData) => Promise<void>;
  updateTodo: (id: string, todoData: Partial<TodoFormData>) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  setFilter: (filter: 'all' | 'active' | 'completed') => void;
  setSearchQuery: (query: string) => void;
}

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  loading: false,
  error: null,
  filter: 'all',
  searchQuery: '',

  // 获取所有Todo
  fetchTodos: async () => {
    try {
      set({ loading: true, error: null });
      const todos = await todoApi.getAllTodos();
      set({ todos, loading: false });
    } catch (error) {
      set({ error: 'Failed to fetch todos', loading: false });
      console.error('Error fetching todos:', error);
    }
  },

  // 创建Todo
  createTodo: async (todoData) => {
    try {
      set({ loading: true, error: null });
      const newTodo = await todoApi.createTodo(todoData);
      set((state) => ({
        todos: [...state.todos, newTodo],
        loading: false
      }));
    } catch (error) {
      set({ error: 'Failed to create todo', loading: false });
      console.error('Error creating todo:', error);
    }
  },

  // 更新Todo
  updateTodo: async (id, todoData) => {
    try {
      set({ loading: true, error: null });
      const updatedTodo = await todoApi.updateTodo(id, todoData);
      set((state) => ({
        todos: state.todos.map((todo) =>
          todo.id === id ? updatedTodo : todo
        ),
        loading: false
      }));
    } catch (error) {
      set({ error: 'Failed to update todo', loading: false });
      console.error('Error updating todo:', error);
    }
  },

  // 删除Todo
  deleteTodo: async (id) => {
    try {
      set({ loading: true, error: null });
      await todoApi.deleteTodo(id);
      set((state) => ({
        todos: state.todos.filter((todo) => todo.id !== id),
        loading: false
      }));
    } catch (error) {
      set({ error: 'Failed to delete todo', loading: false });
      console.error('Error deleting todo:', error);
    }
  },

  // 设置筛选条件
  setFilter: (filter) => {
    set({ filter });
  },

  // 设置搜索查询
  setSearchQuery: (searchQuery) => {
    set({ searchQuery });
  }
}));

// 选择器：获取筛选后的Todos
export const useFilteredTodos = () => {
  const { todos, filter, searchQuery } = useTodoStore();

  return todos.filter((todo) => {
    // 筛选状态
    const matchesFilter = 
      filter === 'all' || 
      (filter === 'active' && !todo.completed) || 
      (filter === 'completed' && todo.completed);

    // 搜索查询
    const matchesSearch = 
      !searchQuery || 
      todo.title.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });
};