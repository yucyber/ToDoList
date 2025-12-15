# Todo List API 后端开发文档

## 一、项目概述

本项目是一个基于 Koa 框架开发的简单 Todo List API 服务，实现了 Todo 任务的增删改查功能，并将所有数据持久化到本地 JSON 文件中。

## 二、技术栈

- 核心框架：Koa
- 路由处理：koa-router
- 请求体解析：koa-bodyparser
- 数据存储：fs (Node.js 内置文件系统模块)

## 三、项目结构

```
todo-list-api/
├── package.json          # 项目依赖和脚本配置
├── index.js              # 应用入口文件
├── src/
│   ├── app.js            # Koa 应用实例配置
│   ├── router.js         # API 路由定义
│   ├── controllers/      # 控制器层
│   │   └── todoController.js   # Todo 相关控制器
│   ├── services/         # 服务层
│   │   └── todoService.js      # Todo 业务逻辑
│   ├── utils/            # 工具函数
│   │   └── storage.js          # 数据存储工具
│   └── middleware/       # 中间件
│       └── errorHandler.js     # 错误处理中间件
└── todos.json            # Todo 数据存储文件
```

## 四、安装与运行

### 1. 初始化项目

```bash
mkdir todo-list-api
cd todo-list-api
npm init -y
```

### 2. 安装依赖

```bash
npm install koa koa-router koa-bodyparser
```

### 3. 创建项目文件结构

按照上述项目结构创建相应的目录和文件。

### 4. 运行项目

```bash
# 启动开发服务器
node index.js

# 或者在 package.json 中添加脚本后使用
npm start
```

## 五、核心代码实现

### 1. 数据存储工具 (src/utils/storage.js)

```javascript
const fs = require('fs');
const path = require('path');

// 数据存储文件路径
const STORAGE_PATH = path.join(__dirname, '../../todos.json');

/**
 * 读取存储文件中的数据
 * @returns {Array} Todo 数组
 */
const readData = () => {
  try {
    const data = fs.readFileSync(STORAGE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // 如果文件不存在，返回空数组
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
};

/**
 * 写入数据到存储文件
 * @param {Array} data Todo 数组
 */
const writeData = (data) => {
  fs.writeFileSync(STORAGE_PATH, JSON.stringify(data, null, 2), 'utf8');
};

module.exports = {
  readData,
  writeData
};
```

### 2. Todo 服务层 (src/services/todoService.js)

```javascript
const { readData, writeData } = require('../utils/storage');

/**
 * 获取所有 Todo
 * @returns {Array} Todo 数组
 */
const getAllTodos = () => {
  return readData();
};

/**
 * 根据 ID 获取单个 Todo
 * @param {string} id Todo ID
 * @returns {Object|null} Todo 对象或 null
 */
const getTodoById = (id) => {
  const todos = readData();
  return todos.find(todo => todo.id === id) || null;
};

/**
 * 创建新的 Todo
 * @param {Object} todoData Todo 数据
 * @returns {Object} 创建的 Todo 对象
 */
const createTodo = (todoData) => {
  const todos = readData();
  const newTodo = {
    id: Date.now().toString(),
    title: todoData.title,
    completed: todoData.completed || false,
    createdAt: new Date().toISOString()
  };
  
  todos.push(newTodo);
  writeData(todos);
  
  return newTodo;
};

/**
 * 更新 Todo
 * @param {string} id Todo ID
 * @param {Object} todoData 更新数据
 * @returns {Object|null} 更新后的 Todo 对象或 null
 */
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

/**
 * 删除 Todo
 * @param {string} id Todo ID
 * @returns {boolean} 删除是否成功
 */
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
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo
};
```

### 3. Todo 控制器 (src/controllers/todoController.js)

```javascript
const todoService = require('../services/todoService');

/**
 * 获取所有 Todo
 * @param {Object} ctx Koa 上下文对象
 */
const getAllTodos = async (ctx) => {
  const todos = todoService.getAllTodos();
  ctx.body = todos;
};

/**
 * 获取单个 Todo
 * @param {Object} ctx Koa 上下文对象
 */
const getTodoById = async (ctx) => {
  const { id } = ctx.params;
  const todo = todoService.getTodoById(id);
  
  if (!todo) {
    ctx.status = 404;
    ctx.body = { message: 'Todo not found' };
    return;
  }
  
  ctx.body = todo;
};

/**
 * 创建 Todo
 * @param {Object} ctx Koa 上下文对象
 */
const createTodo = async (ctx) => {
  const { title, completed } = ctx.request.body;
  
  if (!title || typeof title !== 'string') {
    ctx.status = 400;
    ctx.body = { message: 'Title is required and must be a string' };
    return;
  }
  
  const todo = todoService.createTodo({ title, completed });
  ctx.status = 201;
  ctx.body = todo;
};

/**
 * 更新 Todo
 * @param {Object} ctx Koa 上下文对象
 */
const updateTodo = async (ctx) => {
  const { id } = ctx.params;
  const updateData = ctx.request.body;
  
  // 验证更新数据
  if (updateData.title && typeof updateData.title !== 'string') {
    ctx.status = 400;
    ctx.body = { message: 'Title must be a string' };
    return;
  }
  
  if (updateData.completed !== undefined && typeof updateData.completed !== 'boolean') {
    ctx.status = 400;
    ctx.body = { message: 'Completed must be a boolean' };
    return;
  }
  
  const todo = todoService.updateTodo(id, updateData);
  
  if (!todo) {
    ctx.status = 404;
    ctx.body = { message: 'Todo not found' };
    return;
  }
  
  ctx.body = todo;
};

/**
 * 删除 Todo
 * @param {Object} ctx Koa 上下文对象
 */
const deleteTodo = async (ctx) => {
  const { id } = ctx.params;
  const success = todoService.deleteTodo(id);
  
  if (!success) {
    ctx.status = 404;
    ctx.body = { message: 'Todo not found' };
    return;
  }
  
  ctx.status = 204;
};

module.exports = {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo
};
```

### 4. 错误处理中间件 (src/middleware/errorHandler.js)

```javascript
/**
 * 错误处理中间件
 * @param {Function} ctx Koa 上下文对象
 * @param {Function} next 下一个中间件
 */
const errorHandler = async (ctx, next) => {
  try {
    await next();
  } catch (error) {
    console.error('Error:', error);
    ctx.status = error.status || 500;
    ctx.body = {
      message: error.message || 'Internal Server Error'
    };
  }
};

module.exports = errorHandler;
```

### 5. 路由配置 (src/router.js)

```javascript
const Router = require('koa-router');
const todoController = require('./controllers/todoController');

const router = new Router();

// Todo 相关路由
router.get('/api/todos', todoController.getAllTodos);
router.get('/api/todos/:id', todoController.getTodoById);
router.post('/api/todos', todoController.createTodo);
router.put('/api/todos/:id', todoController.updateTodo);
router.delete('/api/todos/:id', todoController.deleteTodo);

module.exports = router;
```

### 6. 应用实例配置 (src/app.js)

```javascript
const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const router = require('./router');
const errorHandler = require('./middleware/errorHandler');

const app = new Koa();

// 注册中间件
app.use(errorHandler);
app.use(bodyParser());
app.use(router.routes());
app.use(router.allowedMethods());

module.exports = app;
```

### 7. 应用入口 (index.js)

```javascript
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Todo List API server running on port ${PORT}`);
});
```

### 8. package.json 配置

```json
{
  "name": "todo-list-api",
  "version": "1.0.0",
  "description": "Simple Todo List API with Koa",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "node index.js"
  },
  "keywords": ["koa", "todo", "api"],
  "author": "",
  "license": "MIT",
  "dependencies": {
    "koa": "^2.15.0",
    "koa-bodyparser": "^4.4.1",
    "koa-router": "^12.0.1"
  }
}
```

## 六、API 端点说明

### 1. GET /api/todos

- **功能**：获取所有 Todo 任务
- **响应**：
  - 状态码：200 OK
  - 返回数据：包含所有 Todo 对象的 JSON 数组
  - 示例响应：
    ```json
    [
      {
        "id": "1634567890123",
        "title": "Learn Koa",
        "completed": false,
        "createdAt": "2023-10-18T10:00:00.000Z"
      },
      {
        "id": "1634567890456",
        "title": "Build Todo API",
        "completed": true,
        "createdAt": "2023-10-18T11:00:00.000Z",
        "updatedAt": "2023-10-18T12:00:00.000Z"
      }
    ]
    ```

### 2. GET /api/todos/:id

- **功能**：根据 ID 获取单个 Todo 任务
- **URL 参数**：
  - `id`：Todo 任务的唯一标识
- **响应**：
  - 成功：
    - 状态码：200 OK
    - 返回数据：Todo 对象
  - 失败：
    - 状态码：404 Not Found
    - 返回数据：`{ "message": "Todo not found" }`

### 3. POST /api/todos

- **功能**：创建一个新的 Todo 任务
- **请求体**：
  - `title`：任务标题（字符串，必填）
  - `completed`：是否完成（布尔值，可选，默认为 false）
- **响应**：
  - 成功：
    - 状态码：201 Created
    - 返回数据：创建成功的 Todo 对象
  - 失败：
    - 状态码：400 Bad Request
    - 返回数据：`{ "message": "Title is required and must be a string" }`

### 4. PUT /api/todos/:id

- **功能**：根据 ID 更新一个已存在的 Todo 任务
- **URL 参数**：
  - `id`：Todo 任务的唯一标识
- **请求体**：
  - `title`：任务标题（字符串，可选）
  - `completed`：是否完成（布尔值，可选）
- **响应**：
  - 成功：
    - 状态码：200 OK
    - 返回数据：更新后的 Todo 对象
  - 失败：
    - 状态码：404 Not Found 或 400 Bad Request
    - 返回数据：错误信息

### 5. DELETE /api/todos/:id

- **功能**：根据 ID 删除一个 Todo 任务
- **URL 参数**：
  - `id`：Todo 任务的唯一标识
- **响应**：
  - 成功：
    - 状态码：204 No Content
  - 失败：
    - 状态码：404 Not Found
    - 返回数据：`{ "message": "Todo not found" }`

## 七、数据持久化方案

### 1. 数据存储格式

所有 Todo 数据存储在项目根目录下的 `todos.json` 文件中，格式为 JSON 数组，每个 Todo 对象包含以下字段：

```json
{
  "id": "1634567890123",          // 唯一标识，使用时间戳生成
  "title": "Learn Koa",          // 任务标题
  "completed": false,             // 完成状态
  "createdAt": "2023-10-18T10:00:00.000Z",  // 创建时间
  "updatedAt": "2023-10-18T12:00:00.000Z"   // 更新时间（可选）
}
```

### 2. 数据读写机制

- **读取数据**：使用 `fs.readFileSync` 同步读取 `todos.json` 文件，解析为 JavaScript 对象
- **写入数据**：使用 `fs.writeFileSync` 同步写入数据到 `todos.json` 文件，确保数据一致性
- **错误处理**：处理文件不存在等异常情况，确保应用稳定运行

### 3. 数据安全性

- 所有数据存储在本地文件中，建议仅在开发环境或小型应用中使用
- 生产环境建议使用数据库（如 MongoDB、MySQL）进行数据存储
- 定期备份 `todos.json` 文件，防止数据丢失

## 八、运行与测试

### 1. 启动服务

```bash
npm start
```

服务将在 `http://localhost:3000` 上运行。

### 2. 测试 API

可以使用 Postman、curl 或其他 API 测试工具测试各个端点。

#### 示例：使用 curl 测试

- 创建 Todo：
  ```bash
  curl -X POST -H "Content-Type: application/json" -d '{"title": "Learn Koa"}' http://localhost:3000/api/todos
  ```

- 获取所有 Todo：
  ```bash
  curl http://localhost:3000/api/todos
  ```

- 更新 Todo：
  ```bash
  curl -X PUT -H "Content-Type: application/json" -d '{"completed": true}' http://localhost:3000/api/todos/1634567890123
  ```

- 删除 Todo：
  ```bash
  curl -X DELETE http://localhost:3000/api/todos/1634567890123
  ```

## 九、代码优化建议

1. **使用异步文件操作**：考虑使用 `fs.promises` API 进行异步文件读写，提高应用性能
2. **添加日志记录**：引入日志库（如 winston）记录请求和错误信息
3. **添加数据验证**：使用 joi 等库进行更严格的数据验证
4. **添加单元测试**：使用 mocha 和 chai 编写单元测试
5. **实现分页功能**：对 GET /api/todos 接口添加分页支持
6. **添加过滤和排序**：支持根据状态、创建时间等条件过滤和排序 Todo

## 十、总结

本项目实现了一个简单的 Todo List API 服务，具备以下特点：

- 基于 Koa 框架开发，代码结构清晰
- 实现了 Todo 任务的增删改查功能
- 使用本地 JSON 文件进行数据持久化
- 包含错误处理和数据验证
- 提供了完整的 API 文档

该项目适合初学者学习 Koa 框架和 RESTful API 开发，也可以作为小型应用的基础模板。