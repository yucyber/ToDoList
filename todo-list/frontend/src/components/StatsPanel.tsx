import React from 'react';
import { Card, Statistic, Progress, Row, Col } from 'antd';
import { 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  ExclamationCircleOutlined,
  AppstoreOutlined
} from '@ant-design/icons';
import { useTodoStore, useFilteredTodos } from '../store/todoStore';

const StatsPanel: React.FC = () => {
  const filteredTodos = useFilteredTodos();
  const { todos } = useTodoStore();

  // 计算任务统计数据
  const totalTasks = todos.length;
  const completedTasks = todos.filter(todo => todo.completed).length;
  const activeTasks = todos.filter(todo => !todo.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // 计算优先级分布
  const highPriorityTasks = todos.filter(todo => todo.priority === 'high').length;
  const mediumPriorityTasks = todos.filter(todo => todo.priority === 'medium').length;
  const lowPriorityTasks = todos.filter(todo => todo.priority === 'low').length;

  return (
    <div className="stats-panel" style={{ padding: '16px' }}>
      <Card title="任务概览" style={{ marginBottom: '16px' }}>
        <Row gutter={16}>
          <Col span={12}>
            <Statistic
              title="总任务数"
              value={totalTasks}
              prefix={<AppstoreOutlined />}
            />
          </Col>
          <Col span={12}>
            <Statistic
              title="待办任务"
              value={activeTasks}
              prefix={<ClockCircleOutlined />}
            />
          </Col>
          <Col span={12}>
            <Statistic
              title="已完成"
              value={completedTasks}
              prefix={<CheckCircleOutlined />}
            />
          </Col>
          <Col span={12}>
            <Statistic
              title="完成率"
              value={completionRate}
              suffix="%"
            />
          </Col>
        </Row>
      </Card>

      <Card title="完成进度" style={{ marginBottom: '16px' }}>
        <Progress percent={completionRate} status="active" strokeColor="#4F46E5" />
      </Card>

      <Card title="优先级分布">
        <Row gutter={16}>
          <Col span={24}>
            <div style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <ExclamationCircleOutlined style={{ color: '#EF4444', marginRight: '4px' }} />
                  高优先级
                </span>
                <span>{highPriorityTasks} 项</span>
              </div>
              <Progress 
                percent={highPriorityTasks > 0 ? Math.round((highPriorityTasks / totalTasks) * 100) : 0} 
                strokeColor="#EF4444" 
                size="small"
              />
            </div>
          </Col>
          <Col span={24}>
            <div style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <ExclamationCircleOutlined style={{ color: '#F59E0B', marginRight: '4px' }} />
                  中优先级
                </span>
                <span>{mediumPriorityTasks} 项</span>
              </div>
              <Progress 
                percent={mediumPriorityTasks > 0 ? Math.round((mediumPriorityTasks / totalTasks) * 100) : 0} 
                strokeColor="#F59E0B" 
                size="small"
              />
            </div>
          </Col>
          <Col span={24}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <CheckCircleOutlined style={{ color: '#10B981', marginRight: '4px' }} />
                  低优先级
                </span>
                <span>{lowPriorityTasks} 项</span>
              </div>
              <Progress 
                percent={lowPriorityTasks > 0 ? Math.round((lowPriorityTasks / totalTasks) * 100) : 0} 
                strokeColor="#10B981" 
                size="small"
              />
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default StatsPanel;