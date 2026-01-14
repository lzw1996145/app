import { render, screen, fireEvent } from '@testing-library/react';
import { TodoFilter } from '../TodoFilter';
import { describe, it, expect, vi } from 'vitest';

describe('TodoFilter', () => {
  it('should render filter buttons', () => {
    render(
      <TodoFilter
        filter="all"
        tagFilter=""
        onFilterChange={vi.fn()}
        onTagFilterChange={vi.fn()}
      />
    );

    expect(screen.getByText('全部')).toBeInTheDocument();
    expect(screen.getByText('进行中')).toBeInTheDocument();
    expect(screen.getByText('已完成')).toBeInTheDocument();
  });

  it('should show active state for current filter', () => {
    render(
      <TodoFilter
        filter="active"
        tagFilter=""
        onFilterChange={vi.fn()}
        onTagFilterChange={vi.fn()}
      />
    );

    const activeButton = screen.getByText('进行中');
    expect(activeButton).toHaveClass('bg-blue-500');
    expect(activeButton).toHaveClass('text-white');
  });

  it('should call onFilterChange when clicking filter button', () => {
    const onFilterChange = vi.fn();
    render(
      <TodoFilter
        filter="all"
        tagFilter=""
        onFilterChange={onFilterChange}
        onTagFilterChange={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText('已完成'));
    expect(onFilterChange).toHaveBeenCalledWith('completed');
  });

  it('should render tag select', () => {
    render(
      <TodoFilter
        filter="all"
        tagFilter=""
        onFilterChange={vi.fn()}
        onTagFilterChange={vi.fn()}
      />
    );

    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByText('所有标签')).toBeInTheDocument();
    expect(screen.getByText('工作')).toBeInTheDocument();
    expect(screen.getByText('学习')).toBeInTheDocument();
  });

  it('should call onTagFilterChange when selecting tag', () => {
    const onTagFilterChange = vi.fn();
    render(
      <TodoFilter
        filter="all"
        tagFilter=""
        onFilterChange={vi.fn()}
        onTagFilterChange={onTagFilterChange}
      />
    );

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '工作' } });

    expect(onTagFilterChange).toHaveBeenCalledWith('工作');
  });
});
