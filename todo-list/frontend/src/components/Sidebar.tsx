import React from 'react';
import { Menu, Typography, Button, Divider } from 'antd';
import { 
  AppstoreOutlined, 
  InboxOutlined, 
  ClockCircleOutlined, 
  CheckCircleOutlined, 
  PlusOutlined, 
  DeleteOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  CheckOutlined
} from '@ant-design/icons';
import { useTodoStore } from '../store/todoStore';

const { Title } = Typography;

const Sidebar: React.FC = () => {
  const { 
    setFilter, 
    filter, 
    deleteCompletedTodos,
    fetchTodos
  } = useTodoStore();

  // 处理筛选切换
  const handleFilterChange = (filterValue: string) => {
    setFilter(filterValue);
  };

  // 处理清空已完成任务
  const handleClearCompleted = () => {
    deleteCompletedTodos();
    fetchTodos();
  };

  return (
    <div className="sidebar">
      {/* 应用标题 */}
      <div style={{ padding: '16px' }}>
        <Title level={4} style={{ margin: 0 }}>
          任务分类
        </Title>
      </div>

      {/* 任务分类菜单 */}
      <Menu
        mode="inline"
        selectedKeys={[filter]}
        style={{ borderRight: 0 }}
        items={[
          {
            key: 'all',
            icon: <AppstoreOutlined />,
            label: '所有任务',
            onClick: () => handleFilterChange('all')
          },
          {
            key: 'active',
            icon: <InboxOutlined />,
            label: '待办任务',
            onClick: () => handleFilterChange('active')
          },
          {
            key: 'completed',
            icon: <CheckCircleOutlined />,
            label: '已完成任务',
            onClick: () => handleFilterChange('completed')
          }
        ]}
      />

      <Divider style={{ margin: '16px 0' }} />

      {/* 优先级筛选 */}
      <div style={{ padding: '0 16px 16px' }}>
        <Title level={5} style={{ margin: '0 0 12px 0' }}>
          优先级筛选
        </Title>
        <Menu
          mode="inline"
          style={{ borderRight: 0 }}
          items={[
            {
              key: 'high',
              icon: <ExclamationCircleOutlined style={{ color: '#EF4444' }} />,
              label: '高优先级',
              onClick: () => handleFilterChange('high')
            },
            {
              key: 'medium',
              icon: <InfoCircleOutlined style={{ color: '#F59E0B' }} />,
              label: '中优先级',
              onClick: () => handleFilterChange('medium')
            },
            {
              key: 'low',
              icon: <CheckOutlined style={{ color: '#10B981' }} />,
              label: '低优先级',
              onClick: () => handleFilterChange('low')
            }
          ]}
        />
      </div>

      <Divider style={{ margin: '16px 0' }} />

      {/* 快捷操作 */}
      <div style={{ padding: '0 16px 16px' }}>
        <Title level={5} style={{ margin: '0 0 12px 0' }}>
          快捷操作
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          block
          style={{ marginBottom: '8px' }}
          onClick={() => {
            // 这里可以添加创建任务的逻辑，比如打开模态框
            console.log('创建任务');
          }}
        >
          创建任务
        </Button>
        <Button
          danger
          icon={<DeleteOutlined />}
          block
          onClick={handleClearCompleted}
        >
          清空已完成
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;