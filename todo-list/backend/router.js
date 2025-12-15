const Router = require('koa-router');
const todoController = require('./controllers/todoController');

const router = new Router();

// Todo 路由
router.get('/api/todos', todoController.getAllTodos);
router.post('/api/todos', todoController.createTodo);
router.put('/api/todos/:id', todoController.updateTodo);
router.delete('/api/todos/:id', todoController.deleteTodo);

module.exports = router;