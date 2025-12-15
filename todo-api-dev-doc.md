# Todo List API 服务开发文档

## 1. 项目概述

本项目旨在开发一个简单的 Todo List API 服务，提供基本的 CRUD（创建、读取、更新、删除）操作，用于管理待办事项。数据将持久化存储在本地 JSON 文件中，便于开发和测试使用。

## 2. 技术栈

| 技术/依赖 | 版本 | 用途 |
|---------|------|------|
| Node.js | >=16.x | 运行环境 |
| Koa | ^2.15.0 | Web 框架 |
| koa-router | ^12.0.0 | 路由管理 |
| koa-bodyparser | ^4.4.1 | 请求体解析 |
| fs (Node.js 内置) | - | 文件系统操作 |
| nodemon (可选) | ^3.0.0 | 开发时自动重启 |

## 3. API 设计

### 3.1 基础路径

所有 API 端点均以 `/api` 开头。

### 3.2 资源定义

#### Todo 项

| 字段名 | 类型 | 必填 | 描述 |
|-------|------|------|------|
| id | string | 否 (自动生成) | 唯一标识符 |
| title | string | 是 | 待办事项标题 |
| completed | boolean | 否 (默认 false) | 完成状态 |
| createdAt | string | 否 (自动生成) | 创建时间 |
| updatedAt | string | 否 (自动更新) | 更新时间 |

### 3.3 API 端点列表

| 方法 | 端点 | 描述 | 请求体 (JSON) | 成功响应 (200 OK) |
|------|------|------|---------------|------------------|
| GET | /api/todos | 获取所有待办事项 | - | `[{ id: "1", title: "任务1", completed: false, ... }]` |
| POST | /api/todos | 创建新待办事项 | `{ title: "新任务", completed: false }` | `{ id: "2", title: "新任务", completed: false, ... }` |
| PUT | /api/todos/:id | 更新待办事项 | `{ title: "更新任务", completed: true }` | `{ id: "1", title: "更新任务", completed: true, ... }` |
| DELETE | /api/todos/:id | 删除待办事项 | - | `{ message: "Todo deleted successfully" }` |

### 3.4 错误响应

| 状态码 | 描述 | 响应体 (JSON) |
|--------|------|---------------|
| 400 | 无效请求 | `{ error: "Invalid request data" }` |
| 404 | 资源未找到 | `{ error: "Todo not found" }` |
| 500 | 服务器错误 | `{ error: "Internal server error" }` |

## 4. 代码结构

```
├── package.json          # 项目配置和依赖
├── package-lock.json     # 依赖版本锁定
├── app.js                # 应用入口文件
├── router.js             # 路由配置
├── controllers/          # 控制器目录
│   └── todoController.js # Todo 相关控制器
├── services/             # 服务层目录
│   └── todoService.js    # Todo 业务逻辑
├── utils/                # 工具函数目录
│   └── fileUtil.js       # 文件操作工具
└── data/                 # 数据存储目录
    └── todos.json        # Todo 数据持久化文件
```

## 5. 实现步骤

### 5.1 初始化项目

1. 创建项目目录并初始化 npm
   ```bash
   mkdir todo-api
   cd todo-api
   npm init -y
   ```

2. 安装依赖
   ```bash
   npm install koa koa-router koa-bodyparser
   npm install --save-dev nodemon
   ```

3. 创建必要的目录结构
   ```bash
   mkdir -p controllers services utils data
   ```

### 5.2 实现文件操作工具

创建 `utils/fileUtil.js`，用于处理 JSON 文件的读写操作：

```javascript
const fs = require('fs');
const path = require('path');

// 数据文件路径
const DATA_FILE = path.join(__dirname, '../data/todos.json');

// 确保数据文件存在
const ensureFileExists = () => {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
};

// 读取数据
const readData = () => {
  ensureFileExists();
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(data);
};

// 写入数据
const writeData = (data) => {
  ensureFileExists();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

module.exports = {
  readData,
  writeData
};
```

### 5.3 实现 Todo 服务

创建 `services/todoService.js`，实现业务逻辑：

```javascript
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
```

### 5.4 实现 Todo 控制器

创建 `controllers/todoController.js`，处理请求和响应：

```javascript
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
```

### 5.5 配置路由

创建 `router.js`，配置 API 路由：

```javascript
const Router = require('koa-router');
const todoController = require('./controllers/todoController');

const router = new Router();

// Todo 路由
router.get('/api/todos', todoController.getAllTodos);
router.post('/api/todos', todoController.createTodo);
router.put('/api/todos/:id', todoController.updateTodo);
router.delete('/api/todos/:id', todoController.deleteTodo);

module.exports = router;
```

### 5.6 实现应用入口

创建 `app.js`，初始化 Koa 应用：

```javascript
const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const router = require('./router');

const app = new Koa();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(bodyParser());
app.use(router.routes());
app.use(router.allowedMethods());

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```

### 5.7 配置 package.json

更新 `package.json`，添加启动脚本：

```json
{
  "name": "todo-api",
  "version": "1.0.0",
  "description": "Todo List API Service",
  "main": "app.js",
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js"
  },
  "keywords": ["todo", "api", "koa"],
  "author": "",
  "license": "MIT",
  "dependencies": {
    "koa": "^2.15.0",
    "koa-router": "^12.0.0",
    "koa-bodyparser": "^4.4.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

## 6. 测试说明

### 6.1 手动测试

可以使用 Postman 或 curl 等工具进行 API 测试：

1. 启动服务器
   ```bash
   npm run dev
   ```

2. 测试 GET /api/todos
   ```bash
   curl http://localhost:3000/api/todos
   ```

3. 测试 POST /api/todos
   ```bash
   curl -X POST -H "Content-Type: application/json" -d '{"title":"测试任务"}' http://localhost:3000/api/todos
   ```

4. 测试 PUT /api/todos/:id
   ```bash
   curl -X PUT -H "Content-Type: application/json" -d '{"title":"更新任务","completed":true}' http://localhost:3000/api/todos/{id}  # 替换 {id} 为实际 ID
   ```

5. 测试 DELETE /api/todos/:id
   ```bash
   curl -X DELETE http://localhost:3000/api/todos/{id}  # 替换 {id} 为实际 ID
   ```

### 6.2 自动测试

可以使用 Jest 和 Supertest 等工具编写自动化测试。这里提供一个简单的测试示例：

1. 安装测试依赖
   ```bash
   npm install --save-dev jest supertest
   ```

2. 创建测试文件 `tests/todo.test.js`
   ```javascript
   const request = require('supertest');
   const app = require('../app');
   
   describe('Todo API', () => {
     let todoId;
     
     // 创建测试任务
     it('should create a new todo', async () => {
       const res = await request(app.callback())
         .post('/api/todos')
         .send({ title: 'Test Todo' });
       
       expect(res.status).toBe(201);
       expect(res.body.title).toBe('Test Todo');
       todoId = res.body.id;
     });
     
     // 获取所有任务
     it('should get all todos', async () => {
       const res = await request(app.callback()).get('/api/todos');
       expect(res.status).toBe(200);
       expect(Array.isArray(res.body)).toBe(true);
     });
     
     // 获取单个任务
     it('should get a single todo', async () => {
       const res = await request(app.callback()).get(`/api/todos/${todoId}`);
       expect(res.status).toBe(200);
       expect(res.body.id).toBe(todoId);
     });
     
     // 更新任务
     it('should update a todo', async () => {
       const res = await request(app.callback())
         .put(`/api/todos/${todoId}`)
         .send({ completed: true });
       
       expect(res.status).toBe(200);
       expect(res.body.completed).toBe(true);
     });
     
     // 删除任务
     it('should delete a todo', async () => {
       const res = await request(app.callback()).delete(`/api/todos/${todoId}`);
       expect(res.status).toBe(200);
       
       // 验证任务已删除
       const getRes = await request(app.callback()).get(`/api/todos/${todoId}`);
       expect(getRes.status).toBe(404);
     });
   });
   ```

3. 添加测试脚本到 `package.json`
   ```json
   "scripts": {
     "test": "jest"
   }
   ```

4. 运行测试
   ```bash
   npm test
   ```

## 7. 部署指南

### 7.1 本地部署

1. 确保已安装 Node.js (>=16.x)
2. 克隆或下载项目代码
3. 安装依赖：`npm install`
4. 启动服务器：`npm start`
5. 服务器将在 http://localhost:3000 运行

### 7.2 生产部署

可以使用 PM2 等进程管理工具进行生产部署：

1. 全局安装 PM2
   ```bash
   npm install -g pm2
   ```

2. 启动应用
   ```bash
   pm2 start app.js --name todo-api
   ```

3. 查看应用状态
   ```bash
   pm2 status
   ```

4. 设置开机自启
   ```bash
   pm2 startup
   pm2 save
   ```

5. 查看日志
   ```bash
   pm2 logs todo-api
   ```

### 7.3 Docker 部署

1. 创建 Dockerfile
   ```dockerfile
   FROM node:16-alpine
   
   WORKDIR /app
   
   COPY package*.json ./
   RUN npm install --production
   
   COPY . .
   
   EXPOSE 3000
   
   CMD ["node", "app.js"]
   ```

2. 创建 .dockerignore 文件
   ```
   node_modules
   npm-debug.log
   .git
   .gitignore
   ```

3. 构建 Docker 镜像
   ```bash
   docker build -t todo-api .
   ```

4. 运行 Docker 容器
   ```bash
   docker run -p 3000:3000 --name todo-api-container -d todo-api
   ```

### 7.4 环境变量配置

可以通过环境变量配置服务器端口：

```bash
PORT=8080 npm start
```

## 8. 扩展建议

1. 添加用户认证和授权
2. 实现分页和筛选功能
3. 添加数据验证和 sanitization
4. 实现 WebSocket 实时更新
5. 迁移到数据库存储（如 MongoDB 或 PostgreSQL）
6. 添加 API 文档生成（如 Swagger）
7. 实现更完善的错误处理和日志记录

## 9. 常见问题

1. **问题**：数据不持久化
   **解决方案**：确保 `data` 目录存在且有写入权限

2. **问题**：端口被占用
   **解决方案**：使用环境变量 `PORT` 指定其他端口

3. **问题**：CORS 跨域问题
   **解决方案**：安装并配置 `koa-cors` 中间件
   ```bash
   npm install koa-cors
   ```
   ```javascript
   const cors = require('koa-cors');
   app.use(cors());
   ```

4. **问题**：JSON 解析错误
   **解决方案**：确保请求头设置正确的 `Content-Type: application/json`，并且请求体是有效的 JSON 格式

## 10. 许可证

MIT License
