export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TodoFormData {
  title: string;
  completed?: boolean;
  priority?: 'high' | 'medium' | 'low';
  dueDate?: string;
}