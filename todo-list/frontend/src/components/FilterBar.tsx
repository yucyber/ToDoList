import React from 'react';
import { Card, Input, Button, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

interface FilterBarProps {
  filter: 'all' | 'active' | 'completed';
  onFilterChange: (filter: 'all' | 'active' | 'completed') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const FilterBar: React.FC<FilterBarProps> = ({
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange
}) => {
  return (
    <Card className="mb-4">
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space>
          <Button
            type={filter === 'all' ? 'primary' : 'default'}
            onClick={() => onFilterChange('all')}
          >
            All
          </Button>
          <Button
            type={filter === 'active' ? 'primary' : 'default'}
            onClick={() => onFilterChange('active')}
          >
            Active
          </Button>
          <Button
            type={filter === 'completed' ? 'primary' : 'default'}
            onClick={() => onFilterChange('completed')}
          >
            Completed
          </Button>
        </Space>
        <Input
          placeholder="Search todos..."
          prefix={<SearchOutlined />}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </Space>
    </Card>
  );
};

export default FilterBar;