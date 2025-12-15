import React from 'react';
import { List, Checkbox, Button, Card, Space, Tag } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { Todo } from '../types/todo';

interface TodoItemProps {
  todo: Todo;
  onToggleComplete: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, onToggleComplete, onDelete }) => {
  // 根据优先级获取标签颜色
  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'high':
        return 'red';
      case 'medium':
        return 'orange';
      case 'low':
        return 'green';
      default:
        return 'blue';
    }
  };

  return (
    <Card className="todo-item-card" hoverable style={{ marginBottom: 16, transition: 'all 0.3s ease' }}>
      <Space orientation="vertical" style={{ width: '100%' }}>
        {/* 任务标题和操作区域 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {/* 左侧：复选框和标题 */}
          <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: '200px', marginBottom: '8px' }}>
            <Checkbox
              checked={todo.completed}
              onChange={(e) => onToggleComplete(todo.id, e.target.checked)}
              style={{ marginRight: '12px' }}
            >
              <span 
                style={{ 
                  textDecoration: todo.completed ? 'line-through' : 'none',
                  fontSize: '16px',
                  fontWeight: 500,
                  color: todo.completed ? '#999' : '#333'
                }}
              >
                {todo.title}
              </span>
            </Checkbox>
            
            {/* 优先级标签 */}
            <Tag 
              color={getPriorityColor(todo.priority || 'medium')} 
              style={{ marginLeft: '12px', marginBottom: 0 }}
            >
              {(todo.priority || 'medium').toUpperCase()}
            </Tag>
          </div>
          
          {/* 右侧：删除按钮 */}
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => onDelete(todo.id)}
            size="small"
          >
            Delete
          </Button>
        </div>
        
        {/* 任务元信息：创建时间和截止日期 */}
        <div style={{ fontSize: '12px', color: '#666', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            Created: {new Date(todo.createdAt).toLocaleString()}
          </div>
          {todo.dueDate && (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: '4px' }}>Due:</span>
              <span style={{ 
                color: new Date(todo.dueDate) < new Date() && !todo.completed ? '#EF4444' : '#666',
                fontWeight: new Date(todo.dueDate) < new Date() && !todo.completed ? 'bold' : 'normal'
              }}>
                {new Date(todo.dueDate).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
      </Space>
    </Card>
  );
};

export default TodoItem;