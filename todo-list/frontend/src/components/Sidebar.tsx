import React from 'react';
import { Menu, Tag, Statistic, Typography } from 'antd';
import {
  InboxOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  StarOutlined,
  CalendarOutlined,
  FilterOutlined
} from '@ant-design/icons';
import { useTodoStore } from '../store/todoStore';

const { Title, Text } = Typography;

const Sidebar: React.FC = () => {
  const { todos, filter, setFilter } = useTodoStore();

  // 计算各分类的任务数量
  const totalTasks = todos.length;
  const activeTasks = todos.filter(todo => !todo.completed).length;
  const completedTasks = todos.filter(todo => todo.completed).length;
  const importantTasks = todos.filter(todo => todo.priority === 'high').length;

  // 处理分类点击
  const handleMenuClick = (menuItem: { key: string }) => {
    setFilter(menuItem.key as 'all' | 'active' | 'completed');
  };

  return (
    <div className="sidebar-container" style={{ height: '100%', padding: '24px', display: 'flex', flexDirection: 'column' }}>
      {/* 侧边栏标题 */}
      <Title level={4} style={{ margin: 0, marginBottom: '24px' }}>
        <FilterOutlined style={{ marginRight: '8px' }} />
        任务分类
      </Title>

      {/* 任务统计概览 */}
      <div style={{ marginBottom: '24px', padding: '16px', backgroundColor: '#f5f7fa', borderRadius: '8px' }}>
        <Statistic
          title="总任务数"
          value={totalTasks}
          valueStyle={{ color: '#4F46E5' }}
          suffix={<Tag color="blue">全部</Tag>}
          style={{ marginBottom: '16px' }}
        />
        <Statistic
          title="未完成"
          value={activeTasks}
          valueStyle={{ color: '#f59e0b' }}
          suffix={<Tag color="orange">活跃</Tag>}
          style={{ marginBottom: '16px' }}
        />
        <Statistic
          title="已完成"
          value={completedTasks}
          valueStyle={{ color: '#10b981' }}
          suffix={<Tag color="green">完成</Tag>}
        />
      </div>

      {/* 分类导航菜单 */}
      <Menu
        mode="inline"
        selectedKeys={[filter]}
        onClick={handleMenuClick}
        style={{ flex: 1, borderRight: 0 }}
        items={[
          {
            key: 'all',
            icon: <InboxOutlined />,
            label: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>全部任务</span>
                <Tag>{totalTasks}</Tag>
              </div>
            )
          },
          {
            key: 'active',
            icon: <ClockCircleOutlined />,
            label: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>未完成</span>
                <Tag color="orange">{activeTasks}</Tag>
              </div>
            )
          },
          {
            key: 'completed',
            icon: <CheckCircleOutlined />,
            label: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>已完成</span>
                <Tag color="green">{completedTasks}</Tag>
              </div>
            )
          },
          {
            type: 'divider'
          },
          {
            key: 'important',
            icon: <StarOutlined />,
            label: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>重要任务</span>
                <Tag color="red">{importantTasks}</Tag>
              </div>
            )
          },
          {
            key: 'today',
            icon: <CalendarOutlined />,
            label: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>今天</span>
                <Tag color="blue">0</Tag>
              </div>
            )
          },
          {
            key: 'tomorrow',
            icon: <CalendarOutlined />,
            label: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>明天</span>
                <Tag color="blue">0</Tag>
              </div>
            )
          }
        ]}
      />

      {/* 快捷操作提示 */}
      <div style={{ marginTop: '24px', padding: '16px', backgroundColor: '#f0f9ff', borderRadius: '8px', border: '1px solid #e0f2fe' }}>
        <Text strong style={{ display: 'block', marginBottom: '8px' }}>快捷操作</Text>
        <Text type="secondary" style={{ fontSize: '12px' }}>
          • 点击分类快速筛选任务
          <br />
          • 查看任务统计概览
          <br />
          • 使用搜索框查找任务
        </Text>
      </div>
    </div>
  );
};

export default Sidebar;