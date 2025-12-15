const todoService = require('../services/todoService');

// 获取所有 Todo
const getAllTodos = async (ctx) => {
  try {
    const todos = todoService.getAllTodos();
    ctx.body = todos;
    ctx.status = 200;
  } catch (error) {
    ctx.body = { error: 'Internal server error' };
    ctx.status = 500;
  }
};

// 创建 Todo
const createTodo = async (ctx) => {
  try {
    const todoData = ctx.request.body;
    
    if (!todoData.title) {
      ctx.body = { error: 'Invalid request data' };
      ctx.status = 400;
      return;
    }
    
    const newTodo = todoService.createTodo(todoData);
    ctx.body = newTodo;
    ctx.status = 201;
  } catch (error) {
    ctx.body = { error: 'Internal server error' };
    ctx.status = 500;
  }
};

// 更新 Todo
const updateTodo = async (ctx) => {
  try {
    const { id } = ctx.params;
    const todoData = ctx.request.body;
    
    const updatedTodo = todoService.updateTodo(id, todoData);
    
    if (updatedTodo) {
      ctx.body = updatedTodo;
      ctx.status = 200;
    } else {
      ctx.body = { error: 'Todo not found' };
      ctx.status = 404;
    }
  } catch (error) {
    ctx.body = { error: 'Internal server error' };
    ctx.status = 500;
  }
};

// 删除 Todo
const deleteTodo = async (ctx) => {
  try {
    const { id } = ctx.params;
    const success = todoService.deleteTodo(id);
    
    if (success) {
      ctx.body = { message: 'Todo deleted successfully' };
      ctx.status = 200;
    } else {
      ctx.body = { error: 'Todo not found' };
      ctx.status = 404;
    }
  } catch (error) {
    ctx.body = { error: 'Internal server error' };
    ctx.status = 500;
  }
};

module.exports = {
  getAllTodos,
  createTodo,
  updateTodo,
  deleteTodo
};