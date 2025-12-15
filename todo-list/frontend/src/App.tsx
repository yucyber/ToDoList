import React, { useEffect, useState } from 'react';
import { Layout, Typography, ConfigProvider, Button } from 'antd';
import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import './App.css';
import TodoForm from './components/TodoForm';
import FilterBar from './components/FilterBar';
import TodoList from './components/TodoList';
import Sidebar from './components/Sidebar';
import StatsPanel from './components/StatsPanel';
import { useTodoStore, useFilteredTodos } from './store/todoStore';
import { TodoFormData } from './types/todo';

const { Header, Content, Sider } = Layout;
const { Title } = Typography;

// 深色主题配置
const darkTheme = {
  token: {
    colorPrimary: '#6366f1',
    colorBgContainer: '#1f2937',
    colorBgLayout: '#111827',
    colorText: '#f9fafb',
    colorTextSecondary: '#9ca3af',
    colorBorder: '#374151',
  },
};

// 浅色主题配置
const lightTheme = {
  token: {
    colorPrimary: '#4f46e5',
    colorBgContainer: '#ffffff',
    colorBgLayout: '#f0f2f5',
    colorText: '#111827',
    colorTextSecondary: '#6b7280',
    colorBorder: '#e5e7eb',
  },
};

function App() {
  const { 
    fetchTodos, 
    createTodo, 
    updateTodo, 
    deleteTodo, 
    filter, 
    searchQuery, 
    setFilter, 
    setSearchQuery,
    loading,
    error
  } = useTodoStore();

  const filteredTodos = useFilteredTodos();

  // 主题状态管理
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // 从localStorage读取主题偏好
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark' || 
      (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // 初始加载数据
  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  // 处理创建Todo
  const handleCreateTodo = (todoData: TodoFormData) => {
    createTodo(todoData);
  };

  // 处理切换完成状态
  const handleToggleComplete = (id: string, completed: boolean) => {
    updateTodo(id, { completed });
  };

  // 处理删除Todo
  const handleDeleteTodo = (id: string) => {
    deleteTodo(id);
  };

  // 处理主题切换
  const handleThemeToggle = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  return (
    <ConfigProvider
      theme={isDarkMode ? darkTheme : lightTheme}
    >
      <Layout className={`app-layout ${isDarkMode ? 'dark-theme' : 'light-theme'}`}>
        <Header className="app-header">
          <Title level={2} style={{ color: 'white', margin: 0, flex: 1 }}>
            Todo List
          </Title>
          <Button
            type="text"
            icon={isDarkMode ? <SunOutlined /> : <MoonOutlined />}
            onClick={handleThemeToggle}
            style={{ color: 'white', fontSize: '18px' }}
          >
            {isDarkMode ? 'Light' : 'Dark'}
          </Button>
        </Header>
        <Layout>
          <Sider className="app-sider" width={240}>
            <Sidebar />
          </Sider>
          <Content className="app-content">
            <div className="container">
              <TodoForm onSubmit={handleCreateTodo} />
              <FilterBar
                filter={filter}
                searchQuery={searchQuery}
                onFilterChange={setFilter}
                onSearchChange={setSearchQuery}
              />
              <TodoList
                todos={filteredTodos}
                loading={loading}
                error={error}
                onToggleComplete={handleToggleComplete}
                onDelete={handleDeleteTodo}
              />
            </div>
          </Content>
          <Sider className="app-sider-right" width={300}>
            <StatsPanel />
          </Sider>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}

export default App;