const { readData, writeData } = require('../utils/fileUtil');

// 获取所有 Todo
const getAllTodos = () => {
  return readData();
};

// 创建 Todo
const createTodo = (todoData) => {
  const todos = readData();
  // 使用时间戳作为简单的ID生成方式
  const newTodo = {
    id: Date.now().toString(),
    title: todoData.title,
    completed: todoData.completed || false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  todos.push(newTodo);
  writeData(todos);
  return newTodo;
};

// 更新 Todo
const updateTodo = (id, todoData) => {
  const todos = readData();
  const index = todos.findIndex(todo => todo.id === id);
  if (index === -1) {
    return null;
  }
  
  const updatedTodo = {
    ...todos[index],
    ...todoData,
    updatedAt: new Date().toISOString()
  };
  
  todos[index] = updatedTodo;
  writeData(todos);
  return updatedTodo;
};

// 删除 Todo
const deleteTodo = (id) => {
  const todos = readData();
  const initialLength = todos.length;
  const filteredTodos = todos.filter(todo => todo.id !== id);
  
  if (filteredTodos.length === initialLength) {
    return false;
  }
  
  writeData(filteredTodos);
  return true;
};

module.exports = {
  getAllTodos,
  createTodo,
  updateTodo,
  deleteTodo
};