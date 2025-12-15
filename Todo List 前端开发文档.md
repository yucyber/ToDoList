# Todo List 前端开发文档

## 1. 项目概述

### 1.1 项目背景
随着人们工作和生活节奏的加快，高效的任务管理变得越来越重要。Todo List 应用作为一种简单易用的任务管理工具，可以帮助用户记录、组织和追踪日常任务，提高工作效率。本项目旨在开发一个功能完整、用户友好的 Todo List 前端应用，与后端 API 服务进行交互，提供完整的任务管理功能。

### 1.2 项目目标
- 实现完整的 Todo List 功能，包括任务的创建、查询、更新和删除
- 提供良好的用户体验，包括直观的界面设计和流畅的交互体验
- 确保应用的性能和稳定性
- 实现响应式设计，支持多种设备访问
- 遵循现代前端开发最佳实践，确保代码的可维护性和可扩展性

### 1.3 功能需求

#### 1.3.1 核心功能
- **任务管理**：创建、查询、更新和删除任务
- **任务分类**：支持按状态（待办、进行中、已完成）分类
- **任务搜索**：支持按关键词搜索任务
- **任务排序**：支持按创建时间、优先级等排序
- **任务优先级**：支持设置任务优先级（高、中、低）

#### 1.3.2 扩展功能
- **用户认证**：支持用户注册、登录和退出
- **数据同步**：支持多设备数据同步
- **任务提醒**：支持设置任务提醒时间
- **主题切换**：支持浅色/深色主题切换

### 1.4 非功能需求
- **性能**：页面加载时间 < 2s，操作响应时间 < 500ms
- **可用性**：系统可用性 > 99.9%
- **安全性**：数据传输加密，用户信息安全存储
- **兼容性**：支持主流浏览器（Chrome、Firefox、Safari、Edge）
- **可维护性**：代码结构清晰，文档完整，便于后续维护和扩展

## 2. 技术栈

| 类别 | 技术/工具 | 版本 | 用途 |
| --- | --- | --- | --- |
| 前端框架 | React | 18.x | 构建用户界面 |
| 状态管理 | Zustand | 4.x | 管理应用状态 |
| UI 组件库 | Ant Design | 5.x | 提供基础 UI 组件 |
| 路由管理 | React Router | 6.x | 管理应用路由 |
| HTTP 客户端 | Axios | 1.x | 与后端 API 交互 |
| 构建工具 | Vite | 5.x | 项目构建和开发服务器 |
| 代码规范 | ESLint | 8.x | 代码质量检查 |
|  | Prettier | 3.x | 代码格式化 |
| 类型检查 | TypeScript | 5.x | 静态类型检查 |
| 测试工具 | Vitest | 1.x | 单元测试和集成测试 |
|  | React Testing Library | 14.x | React 组件测试 |
|  | Playwright | 1.40.x | E2E 测试 |

## 3. API 设计文档

### 3.1 基础 URL
```
https://api.todolist.com/v1
```

### 3.2 认证方式
- 使用 JWT（JSON Web Token）进行认证
- 登录成功后，服务器返回 JWT token，前端将 token 存储在 localStorage 中
- 每次请求时，在请求头中携带 token：`Authorization: Bearer {token}`

### 3.3 API 端点列表

#### 3.3.1 用户管理

| 方法 | 端点 | 描述 | 请求体 | 响应体 |
| --- | --- | --- | --- | --- |
| POST | /users/register | 用户注册 | `{ "username": string, "email": string, "password": string }` | `{ "id": string, "username": string, "email": string, "token": string }` |
| POST | /users/login | 用户登录 | `{ "email": string, "password": string }` | `{ "id": string, "username": string, "email": string, "token": string }` |
| GET | /users/me | 获取当前用户信息 | N/A | `{ "id": string, "username": string, "email": string }` |

#### 3.3.2 任务管理

| 方法 | 端点 | 描述 | 请求体 | 响应体 |
| --- | --- | --- | --- | --- |
| GET | /todos | 获取任务列表 | N/A | `{ "data": [{ "id": string, "title": string, "description": string, "status": string, "priority": string, "createdAt": string, "updatedAt": string }], "total": number }` |
| GET | /todos/:id | 获取单个任务 | N/A | `{ "id": string, "title": string, "description": string, "status": string, "priority": string, "createdAt": string, "updatedAt": string }` |
| POST | /todos | 创建任务 | `{ "title": string, "description": string, "status": string, "priority": string }` | `{ "id": string, "title": string, "description": string, "status": string, "priority": string, "createdAt": string, "updatedAt": string }` |
| PUT | /todos/:id | 更新任务 | `{ "title": string, "description": string, "status": string, "priority": string }` | `{ "id": string, "title": string, "description": string, "status": string, "priority": string, "createdAt": string, "updatedAt": string }` |
| DELETE | /todos/:id | 删除任务 | N/A | `{ "message": string }` |

### 3.4 请求/响应格式

#### 3.4.1 请求格式
- 使用 JSON 格式发送请求体
- 请求头包含：`Content-Type: application/json`

#### 3.4.2 响应格式
- 成功响应：
  ```json
  {
    "success": true,
    "data": { /* 响应数据 */ },
    "message": "操作成功"
  }
  ```

- 错误响应：
  ```json
  {
    "success": false,
    "error": {
      "code": 400,
      "message": "请求参数错误"
    }
  }
  ```

### 3.5 错误处理

| 错误码 | 描述 |
| --- | --- |
| 400 | 请求参数错误 |
| 401 | 未授权，需要登录 |
| 403 | 禁止访问，没有权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

## 4. 代码结构

### 4.1 目录结构

```
src/
├── assets/              # 静态资源（图片、样式等）
├── components/          # 通用组件
│   ├── common/          # 基础通用组件
│   ├── layout/          # 布局组件
│   └── todo/            # Todo 相关组件
├── hooks/               # 自定义 Hooks
├── pages/               # 页面组件
│   ├── Home/            # 首页
│   ├── Login/           # 登录页
│   ├── Register/        # 注册页
│   └── TodoDetail/      # 任务详情页
├── services/            # API 服务
│   ├── api.ts           # Axios 实例配置
│   ├── auth.ts          # 认证相关 API
│   └── todo.ts          # Todo 相关 API
├── store/               # 状态管理
│   ├── auth.ts          # 认证状态
│   └── todo.ts          # Todo 状态
├── types/               # TypeScript 类型定义
│   ├── auth.ts          # 认证相关类型
│   └── todo.ts          # Todo 相关类型
├── utils/               # 工具函数
├── App.tsx              # 应用根组件
├── main.tsx             # 应用入口
├── routes.tsx           # 路由配置
└── vite-env.d.ts        # Vite 环境类型声明
```

### 4.2 组件结构

```
组件设计遵循原子化设计原则：
- 原子组件（Atoms）：基础 UI 元素，如按钮、输入框等
- 分子组件（Molecules）：由多个原子组件组成，如表单、卡片等
- 组织组件（Organisms）：由多个分子组件组成，如任务列表、任务详情等
- 模板组件（Templates）：页面布局模板
- 页面组件（Pages）：完整的页面
```

### 4.3 状态管理结构

```
store/
├── auth.ts          # 管理用户认证状态
│   ├── state: { user: User | null, token: string | null, loading: boolean, error: string | null }
│   ├── actions: login, logout, register, getCurrentUser
│   └── selectors: isAuthenticated, currentUser
└── todo.ts          # 管理 Todo 状态
    ├── state: { todos: Todo[], loading: boolean, error: string | null, filters: Filters, pagination: Pagination }
    ├── actions: fetchTodos, createTodo, updateTodo, deleteTodo, setFilters, setPagination
    └── selectors: filteredTodos, totalTodos
```

### 4.4 API 服务结构

```
services/
├── api.ts          # Axios 实例配置，包含拦截器
├── auth.ts         # 认证相关 API 调用
│   ├── register
│   ├── login
│   └── getCurrentUser
└── todo.ts         # Todo 相关 API 调用
    ├── fetchTodos
    ├── fetchTodoById
    ├── createTodo
    ├── updateTodo
    └── deleteTodo
```

## 5. 实现步骤

### 5.1 项目初始化

1. 使用 Vite 创建 React + TypeScript 项目
   ```bash
   npm create vite@latest todo-list -- --template react-ts
   ```

2. 安装依赖
   ```bash
   cd todo-list
   npm install
   ```

3. 安装核心依赖
   ```bash
   npm install antd @ant-design/icons react-router-dom axios zustand
   ```

4. 安装开发依赖
   ```bash
   npm install -D @types/react-router-dom eslint prettier vitest @vitest/ui react-testing-library @testing-library/jest-dom playwright
   ```

### 5.2 基础架构搭建

1. 配置 ESLint 和 Prettier
2. 设置 Vite 配置文件
3. 创建目录结构
4. 配置 Axios 实例和拦截器
5. 设置路由配置
6. 创建基础布局组件

### 5.3 组件开发

1. 开发通用组件（按钮、输入框、卡片等）
2. 开发布局组件（Header、Sidebar、Footer 等）
3. 开发 Todo 相关组件（TodoList、TodoItem、TodoForm 等）
4. 开发页面组件（Home、Login、Register、TodoDetail 等）

### 5.4 状态管理实现

1. 创建认证状态管理（auth store）
2. 创建 Todo 状态管理（todo store）
3. 实现状态更新逻辑
4. 开发自定义 Hooks 用于访问状态和操作

### 5.5 API 集成

1. 实现认证相关 API 调用
2. 实现 Todo 相关 API 调用
3. 处理 API 错误和异常
4. 实现加载状态和错误提示

### 5.6 测试

1. 编写单元测试（组件、hooks、工具函数）
2. 编写集成测试（API 调用、状态管理）
3. 编写 E2E 测试（核心用户流程）
4. 运行测试并修复问题

### 5.7 部署

1. 构建生产版本
   ```bash
   npm run build
   ```

2. 部署到服务器或 CDN
3. 配置域名和 HTTPS
4. 设置监控和日志

## 6. 测试说明

### 6.1 测试策略

- **单元测试**：测试单个组件、函数或 Hook 的功能
- **集成测试**：测试多个组件或模块之间的交互
- **E2E 测试**：测试完整的用户流程，模拟真实用户操作

### 6.2 测试工具

- **Vitest**：用于单元测试和集成测试
- **React Testing Library**：用于 React 组件测试
- **Playwright**：用于 E2E 测试

### 6.3 测试覆盖率目标

- 单元测试覆盖率：> 80%
- 集成测试覆盖率：> 60%
- E2E 测试：覆盖核心用户流程

### 6.4 测试执行

1. 运行单元测试和集成测试
   ```bash
   npm test
   ```

2. 运行 E2E 测试
   ```bash
   npx playwright test
   ```

3. 查看测试覆盖率报告
   ```bash
   npm run coverage
   ```

## 7. 部署指南

### 7.1 构建流程

1. 确保所有依赖已安装
   ```bash
   npm install
   ```

2. 运行构建命令
   ```bash
   npm run build
   ```

3. 构建产物将生成在 `dist` 目录中

### 7.2 部署方式

#### 7.2.1 静态部署

- **Netlify**：
  1. 登录 Netlify 控制台
  2. 选择 "New site from Git"
  3. 连接 GitHub 仓库
  4. 配置构建命令：`npm run build`
  5. 配置发布目录：`dist`
  6. 点击 "Deploy site"

- **Vercel**：
  1. 登录 Vercel 控制台
  2. 选择 "New Project"
  3. 连接 GitHub 仓库
  4. 配置构建命令：`npm run build`
  5. 配置输出目录：`dist`
  6. 点击 "Deploy"

- **GitHub Pages**：
  1. 安装 `gh-pages` 依赖
     ```bash
     npm install -D gh-pages
     ```
  2. 在 `package.json` 中添加脚本：
     ```json
     "scripts": {
       "deploy": "gh-pages -d dist"
     }
     ```
  3. 运行部署命令：
     ```bash
     npm run deploy
     ```

#### 7.2.2 服务器部署

1. 将构建产物上传到服务器
2. 配置 Nginx 或 Apache 服务器
3. 配置域名和 HTTPS
4. 设置反向代理（如果需要）

### 7.3 环境配置

| 环境变量 | 描述 | 默认值 |
| --- | --- | --- |
| VITE_API_BASE_URL | API 基础 URL | https://api.todolist.com/v1 |
| VITE_APP_ENV | 应用环境 | development |
| VITE_APP_TITLE | 应用标题 | Todo List |

### 7.4 监控与维护

- **错误监控**：集成 Sentry 或其他错误监控工具
- **性能监控**：使用 Lighthouse 或 Web Vitals 监控性能
- **日志管理**：配置服务器日志，定期检查和分析
- **定期更新**：及时更新依赖和修复安全漏洞

## 8. 总结

本开发文档详细描述了 Todo List 前端应用的开发计划，包括项目概述、技术栈、API 设计、代码结构、实现步骤、测试说明和部署指南。通过遵循本文档的指导，可以开发出一个功能完整、性能优良、用户友好的 Todo List 应用。

在开发过程中，应严格遵循现代前端开发最佳实践，确保代码的可维护性和可扩展性。同时，应注重用户体验，不断优化界面设计和交互逻辑，提高应用的易用性和吸引力。

最后，应定期进行测试和部署，确保应用的稳定性和可靠性，为用户提供优质的服务。