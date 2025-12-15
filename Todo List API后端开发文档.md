# Todo List API 后端开发文档

## 1. 项目概述

### 1.1 项目目标
开发一个功能完整、性能优良的Todo List API后端系统，支持用户认证和Todo项的CRUD操作，提供RESTful API接口供前端调用。

### 1.2 技术栈选择
- **框架**：Koa.js 2.x
- **数据库**：MongoDB 5.x
- **ODM**：Mongoose 7.x
- **认证**：JWT (JSON Web Tokens)
- **日志**：winston
- **验证**：joi
- **测试**：jest + supertest
- **部署**：Docker + Docker Compose

## 2. 项目结构设计

```
todo-list-api/
├── src/
│   ├── config/           # 配置文件
│   │   ├── config.js     # 主配置文件
│   │   └── database.js   # 数据库配置
│   ├── controllers/      # 控制器层
│   │   ├── authController.js    # 认证相关控制器
│   │   └── todoController.js    # Todo相关控制器
│   ├── middlewares/      # 中间件
│   │   ├── authMiddleware.js    # 认证中间件
│   │   ├── errorMiddleware.js   # 错误处理中间件
│   │   └── loggerMiddleware.js  # 日志中间件
│   ├── models/           # 数据模型
│   │   ├── User.js       # 用户模型
│   │   └── Todo.js       # Todo模型
│   ├── routes/           # 路由配置
│   │   ├── authRoutes.js     # 认证路由
│   │   ├── todoRoutes.js     # Todo路由
│   │   └── index.js          # 路由入口
│   ├── services/         # 服务层
│   │   ├── authService.js    # 认证服务
│   │   └── todoService.js    # Todo服务
│   ├── utils/            # 工具函数
│   │   ├── jwt.js        # JWT工具
│   │   └── validator.js  # 数据验证工具
│   └── app.js            # 应用入口
├── tests/                # 测试文件
│   ├── auth.test.js      # 认证测试
│   └── todo.test.js      # Todo测试
├── .env.example          # 环境变量示例
├── .gitignore            # Git忽略文件
├── Dockerfile            # Docker配置
├── docker-compose.yml    # Docker Compose配置
├── package.json          # 项目依赖
└── README.md             # 项目说明
```

## 3. 数据模型设计

### 3.1 用户模型 (User)

```javascript
// src/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 密码加密中间件
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// 密码验证方法
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
```

### 3.2 Todo模型 (Todo)

```javascript
// src/models/Todo.js
const mongoose = require('mongoose');

const TodoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  completed: {
    type: Boolean,
    default: false
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  dueDate: {
    type: Date
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Todo', TodoSchema);
```

## 4. API端点设计

### 4.1 认证相关端点

| 方法 | 路径 | 描述 | 认证要求 |
|------|------|------|----------|
| POST | /api/auth/register | 用户注册 | 否 |
| POST | /api/auth/login | 用户登录 | 否 |
| GET | /api/auth/me | 获取当前用户信息 | 是 |

### 4.2 Todo相关端点

| 方法 | 路径 | 描述 | 认证要求 |
|------|------|------|----------|
| GET | /api/todos | 获取用户所有Todo | 是 |
| GET | /api/todos/:id | 获取单个Todo详情 | 是 |
| POST | /api/todos | 创建新Todo | 是 |
| PUT | /api/todos/:id | 更新Todo | 是 |
| DELETE | /api/todos/:id | 删除Todo | 是 |
| PATCH | /api/todos/:id/complete | 标记Todo为完成/未完成 | 是 |

## 5. 核心代码实现

### 5.1 应用入口 (app.js)

```javascript
// src/app.js
const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const cors = require('@koa/cors');
const logger = require('koa-logger');
const helmet = require('koa-helmet');

const routes = require('./routes');
const errorMiddleware = require('./middlewares/errorMiddleware');
const { connectDB } = require('./config/database');

const app = new Koa();

// 连接数据库
connectDB();

// 中间件
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(logger());
app.use(bodyParser());
app.use(errorMiddleware);

// 路由
app.use(routes.routes()).use(routes.allowedMethods());

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
```

### 5.2 数据库配置

```javascript
// src/config/database.js
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/todo-list';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

module.exports = { connectDB };
```

### 5.3 认证中间件

```javascript
// src/middlewares/authMiddleware.js
const jwt = require('../utils/jwt');

const authMiddleware = async (ctx, next) => {
  try {
    const token = ctx.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      ctx.status = 401;
      ctx.body = { message: '认证失败：缺少令牌' };
      return;
    }
    
    const decoded = jwt.verifyToken(token);
    ctx.state.user = decoded;
    await next();
  } catch (error) {
    ctx.status = 401;
    ctx.body = { message: '认证失败：无效令牌' };
  }
};

module.exports = authMiddleware;
```

### 5.4 Todo控制器

```javascript
// src/controllers/todoController.js
const todoService = require('../services/todoService');

const todoController = {
  // 获取所有Todo
  getAllTodos: async (ctx) => {
    try {
      const todos = await todoService.getAllTodos(ctx.state.user.id);
      ctx.status = 200;
      ctx.body = todos;
    } catch (error) {
      ctx.throw(500, '获取Todo失败');
    }
  },
  
  // 获取单个Todo
  getTodoById: async (ctx) => {
    try {
      const todo = await todoService.getTodoById(ctx.params.id, ctx.state.user.id);
      if (!todo) {
        ctx.status = 404;
        ctx.body = { message: 'Todo不存在' };
        return;
      }
      ctx.status = 200;
      ctx.body = todo;
    } catch (error) {
      ctx.throw(500, '获取Todo失败');
    }
  },
  
  // 创建Todo
  createTodo: async (ctx) => {
    try {
      const todo = await todoService.createTodo(ctx.request.body, ctx.state.user.id);
      ctx.status = 201;
      ctx.body = todo;
    } catch (error) {
      ctx.throw(400, error.message || '创建Todo失败');
    }
  },
  
  // 更新Todo
  updateTodo: async (ctx) => {
    try {
      const todo = await todoService.updateTodo(ctx.params.id, ctx.request.body, ctx.state.user.id);
      if (!todo) {
        ctx.status = 404;
        ctx.body = { message: 'Todo不存在' };
        return;
      }
      ctx.status = 200;
      ctx.body = todo;
    } catch (error) {
      ctx.throw(400, error.message || '更新Todo失败');
    }
  },
  
  // 删除Todo
  deleteTodo: async (ctx) => {
    try {
      const todo = await todoService.deleteTodo(ctx.params.id, ctx.state.user.id);
      if (!todo) {
        ctx.status = 404;
        ctx.body = { message: 'Todo不存在' };
        return;
      }
      ctx.status = 200;
      ctx.body = { message: 'Todo删除成功' };
    } catch (error) {
      ctx.throw(500, '删除Todo失败');
    }
  },
  
  // 标记Todo完成/未完成
  toggleComplete: async (ctx) => {
    try {
      const todo = await todoService.toggleComplete(ctx.params.id, ctx.state.user.id);
      if (!todo) {
        ctx.status = 404;
        ctx.body = { message: 'Todo不存在' };
        return;
      }
      ctx.status = 200;
      ctx.body = todo;
    } catch (error) {
      ctx.throw(500, '更新Todo状态失败');
    }
  }
};

module.exports = todoController;
```

### 5.5 Todo服务

```javascript
// src/services/todoService.js
const Todo = require('../models/Todo');
const validator = require('../utils/validator');

const todoService = {
  // 获取所有Todo
  getAllTodos: async (userId) => {
    return await Todo.find({ userId }).sort({ createdAt: -1 });
  },
  
  // 获取单个Todo
  getTodoById: async (id, userId) => {
    return await Todo.findOne({ _id: id, userId });
  },
  
  // 创建Todo
  createTodo: async (todoData, userId) => {
    // 验证数据
    validator.validateTodo(todoData);
    
    const todo = new Todo({
      ...todoData,
      userId
    });
    
    return await todo.save();
  },
  
  // 更新Todo
  updateTodo: async (id, todoData, userId) => {
    // 验证数据
    if (Object.keys(todoData).length > 0) {
      validator.validateTodo(todoData, true);
    }
    
    return await Todo.findOneAndUpdate(
      { _id: id, userId },
      { $set: { ...todoData, updatedAt: Date.now() } },
      { new: true }
    );
  },
  
  // 删除Todo
  deleteTodo: async (id, userId) => {
    return await Todo.findOneAndDelete({ _id: id, userId });
  },
  
  // 标记Todo完成/未完成
  toggleComplete: async (id, userId) => {
    const todo = await Todo.findOne({ _id: id, userId });
    if (!todo) return null;
    
    todo.completed = !todo.completed;
    todo.updatedAt = Date.now();
    
    return await todo.save();
  }
};

module.exports = todoService;
```

## 6. 数据验证工具

```javascript
// src/utils/validator.js
const Joi = require('joi');

const validator = {
  // Todo验证
  validateTodo: (data, isUpdate = false) => {
    const schema = Joi.object({
      title: isUpdate ? Joi.string().trim().max(200) : Joi.string().trim().max(200).required(),
      description: Joi.string().trim().max(1000),
      completed: Joi.boolean(),
      priority: Joi.string().valid('low', 'medium', 'high'),
      dueDate: Joi.date().iso()
    });
    
    const { error } = schema.validate(data);
    if (error) {
      throw new Error(error.details[0].message);
    }
  },
  
  // 用户注册验证
  validateRegister: (data) => {
    const schema = Joi.object({
      username: Joi.string().trim().min(3).max(30).required(),
      email: Joi.string().trim().email().required(),
      password: Joi.string().min(6).required()
    });
    
    const { error } = schema.validate(data);
    if (error) {
      throw new Error(error.details[0].message);
    }
  },
  
  // 用户登录验证
  validateLogin: (data) => {
    const schema = Joi.object({
      email: Joi.string().trim().email().required(),
      password: Joi.string().required()
    });
    
    const { error } = schema.validate(data);
    if (error) {
      throw new Error(error.details[0].message);
    }
  }
};

module.exports = validator;
```

## 7. API请求与响应示例

### 7.1 用户注册

**请求**:
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

**响应**:
```
HTTP/1.1 201 Created
Content-Type: application/json

{
  "_id": "60d5ec49f1e7f4001c8e4b56",
  "username": "testuser",
  "email": "test@example.com",
  "createdAt": "2023-06-25T10:30:01.000Z",
  "updatedAt": "2023-06-25T10:30:01.000Z"
}
```

### 7.2 创建Todo

**请求**:
```
POST /api/todos
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "完成API文档",
  "description": "编写Todo List API后端开发文档",
  "priority": "high",
  "dueDate": "2023-06-30T23:59:59.000Z"
}
```

**响应**:
```
HTTP/1.1 201 Created
Content-Type: application/json

{
  "_id": "60d5ec49f1e7f4001c8e4b57",
  "title": "完成API文档",
  "description": "编写Todo List API后端开发文档",
  "completed": false,
  "priority": "high",
  "dueDate": "2023-06-30T23:59:59.000Z",
  "userId": "60d5ec49f1e7f4001c8e4b56",
  "createdAt": "2023-06-25T10:35:01.000Z",
  "updatedAt": "2023-06-25T10:35:01.000Z"
}
```

## 8. 数据持久化方案

### 8.1 数据库选择
- **MongoDB**：文档型数据库，适合存储Todo这类半结构化数据
- **优势**：
  - 灵活的数据模型，便于后续扩展
  - 良好的性能和可扩展性
  - 支持丰富的查询操作
  - 与Node.js生态系统兼容性好

### 8.2 数据备份与恢复
- **定期备份**：使用MongoDB的`mongodump`工具定期备份数据库
- **增量备份**：对于生产环境，可配置MongoDB副本集实现数据冗余和自动故障转移
- **恢复策略**：使用`mongorestore`工具从备份中恢复数据

### 8.3 索引优化
为提高查询性能，建议在以下字段上创建索引：
- `userId`：用于按用户查询Todo
- `completed`：用于按状态筛选Todo
- `priority`：用于按优先级筛选Todo
- `dueDate`：用于按截止日期排序

## 9. 部署方案

### 9.1 Docker部署

**Dockerfile**:
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY src/ src/

EXPOSE 3000

CMD ["node", "src/app.js"]
```

**docker-compose.yml**:
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGO_URI=mongodb://mongo:27017/todo-list
      - JWT_SECRET=your_jwt_secret
      - CORS_ORIGIN=*
    depends_on:
      - mongo
    restart: unless-stopped
  
  mongo:
    image: mongo:5
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

volumes:
  mongo-data:
```

### 9.2 环境变量配置

创建`.env`文件，根据`.env.example`配置环境变量：

```
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://localhost:27017/todo-list
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=*
```

## 10. 测试策略

### 10.1 单元测试
- 使用Jest测试框架
- 测试服务层和工具函数
- 覆盖率目标：≥80%

### 10.2 集成测试
- 使用Supertest测试API端点
- 测试完整的请求响应流程
- 包括认证和Todo的所有CRUD操作

### 10.3 测试命令

```bash
# 运行所有测试
npm test

# 运行单元测试
npm run test:unit

# 运行集成测试
npm run test:integration

# 生成测试覆盖率报告
npm run test:coverage
```

## 11. 监控与维护

### 11.1 日志管理
- 使用winston记录应用日志
- 日志级别：debug、info、warn、error
- 日志格式：JSON格式，便于日志分析工具处理
- 日志存储：本地文件 + 可选的日志管理服务（如ELK Stack）

### 11.2 错误处理
- 统一的错误处理中间件
- 详细的错误日志记录
- 友好的错误信息返回给客户端
- 定期检查错误日志，优化系统

### 11.3 性能监控
- 监控API响应时间
- 监控数据库查询性能
- 监控系统资源使用情况
- 定期进行性能测试和优化

## 12. 安全性考虑

### 12.1 认证与授权
- 使用JWT进行用户认证
- 密码使用bcrypt加密存储
- 实现基于角色的访问控制（RBAC）
- 定期更新JWT密钥

### 12.2 输入验证
- 所有API输入都经过Joi验证
- 防止SQL注入和XSS攻击
- 限制请求体大小

### 12.3 安全头部
- 使用helmet中间件设置安全相关的HTTP头部
- 配置CORS策略，限制允许的源
- 设置合适的缓存策略

## 13. 扩展性设计

### 13.1 模块化架构
- 清晰的分层设计，便于扩展和维护
- 松耦合的组件设计，便于替换和升级

### 13.2 功能扩展
- 支持批量操作Todo
- 支持Todo分类和标签
- 支持Todo提醒功能
- 支持多设备同步

### 13.3 性能扩展
- 实现API缓存
- 数据库读写分离
- 水平扩展应用服务器
- 使用CDN加速静态资源

## 14. 开发规范

### 14.1 代码风格
- 使用ESLint和Prettier确保代码风格一致
- 遵循JavaScript Standard Style
- 代码注释清晰，便于理解

### 14.2 Git工作流
- 遵循Git Flow工作流
- 每个功能开发都在独立的分支上进行
- 代码合并前必须通过所有测试
- 提交信息清晰，描述具体变更

### 14.3 文档规范
- 保持API文档与代码同步
- 代码注释清晰，解释复杂逻辑
- 定期更新项目文档

## 15. 总结

本Todo List API后端系统设计了完整的用户认证和Todo管理功能，采用了现代化的技术栈和架构设计。系统具有良好的扩展性、安全性和可维护性，适合作为Todo List应用的后端服务。

通过本文档的指导，可以快速搭建和部署一个功能完整的Todo List API后端系统，并根据实际需求进行扩展和优化。