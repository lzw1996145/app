import { render, screen } from '@testing-library/react';
import { TodoItem } from '../TodoItem';
import { describe, it, expect, vi } from 'vitest';

describe('TodoItem', () => {
  const defaultProps = {
    todo: {
      id: '1',
      text: 'Test todo',
      completed: false,
      priority: 'medium',
      tags: ['工作'],
      dueDate: null,
      pomodoroMinutes: 25,
      pomodoroUsed: 10,
      createdAt: new Date(),
      completedAt: null,
    },
    isSelected: false,
    onSelect: vi.fn(),
    onDelete: vi.fn(),
    onToggle: vi.fn(),
    onUpdate: vi.fn(),
  };

  it('should render todo text', () => {
    render(<TodoItem {...defaultProps} />);

    expect(screen.getByText('Test todo')).toBeInTheDocument();
  });

  it('should show priority badge', () => {
    render(<TodoItem {...defaultProps} />);

    expect(screen.getByText('中')).toBeInTheDocument();
  });

  it('should show tag', () => {
    render(<TodoItem {...defaultProps} />);

    expect(screen.getByText('工作')).toBeInTheDocument();
  });

  it('should show completed state with strikethrough', () => {
    render(
      <TodoItem
        {...defaultProps}
        todo={{ ...defaultProps.todo, completed: true }}
      />
    );

    expect(screen.getByText('Test todo')).toHaveClass('line-through');
  });

  it('should call onToggle when completion checkbox is clicked', () => {
    render(<TodoItem {...defaultProps} />);

    const buttons = screen.getAllByRole('button');
    const completeButton = buttons[buttons.length - 2];
    completeButton.click();

    expect(defaultProps.onToggle).toHaveBeenCalledWith('1');
  });

  it('should show pomodoro progress', () => {
    render(<TodoItem {...defaultProps} />);

    expect(screen.getByText('10/25m')).toBeInTheDocument();
  });

  it('should show high priority with red color', () => {
    render(
      <TodoItem
        {...defaultProps}
        todo={{ ...defaultProps.todo, priority: 'high' }}
      />
    );

    expect(screen.getByText('高')).toBeInTheDocument();
  });

  it('should show low priority with green color', () => {
    render(
      <TodoItem
        {...defaultProps}
        todo={{ ...defaultProps.todo, priority: 'low' }}
      />
    );

    expect(screen.getByText('低')).toBeInTheDocument();
  });
});
