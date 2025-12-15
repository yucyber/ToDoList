import React from 'react';
import { Form, Input, Button, Card, Select, DatePicker, Row, Col } from 'antd';
import { TodoFormData } from '../types/todo';

const { Option } = Select;

interface TodoFormProps {
  onSubmit: (todoData: TodoFormData) => void;
}

const TodoForm: React.FC<TodoFormProps> = ({ onSubmit }) => {
  const [form] = Form.useForm<TodoFormData>();

  const handleSubmit = (values: TodoFormData) => {
    // 设置默认优先级为medium
    const todoData = {
      ...values,
      priority: values.priority || 'medium',
      dueDate: values.dueDate ? values.dueDate.format('YYYY-MM-DD') : undefined
    };
    onSubmit(todoData);
    form.resetFields();
  };

  return (
    <Card title="Add New Todo" className="mb-4">
      <Form
        form={form}
        layout="horizontal"
        onFinish={handleSubmit}
        initialValues={{ 
          completed: false,
          priority: 'medium'
        }}
      >
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Form.Item
              name="title"
              rules={[{ required: true, message: 'Please enter a title' }]}
            >
              <Input placeholder="What needs to be done?" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="priority">
              <Select placeholder="Select priority">
                <Option value="high">High</Option>
                <Option value="medium">Medium</Option>
                <Option value="low">Low</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="dueDate">
              <DatePicker placeholder="Select due date" style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={24} style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Add Todo
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
};

export default TodoForm;