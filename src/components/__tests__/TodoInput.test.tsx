import { render, screen, fireEvent } from '@testing-library/react';
import { TodoInput } from '../TodoInput';
import { describe, it, expect, vi } from 'vitest';

describe('TodoInput', () => {
  it('should render input field and add button', () => {
    render(<TodoInput onAdd={vi.fn()} />);

    expect(screen.getByPlaceholderText('添加新任务...')).toBeInTheDocument();
    expect(screen.getByText('添加')).toBeInTheDocument();
  });

  it('should call onAdd with complete todo input when submitted', () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);

    const input = screen.getByPlaceholderText('添加新任务...');
    const button = screen.getByText('添加');

    fireEvent.change(input, { target: { value: 'New todo' } });
    fireEvent.click(button);

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        text: 'New todo',
        completed: false,
        priority: 'medium',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 25,
        pomodoroUsed: 0,
      })
    );
  });

  it('should clear form after submission', () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);

    const input = screen.getByPlaceholderText('添加新任务...');
    const button = screen.getByText('添加');

    fireEvent.change(input, { target: { value: 'New todo' } });
    fireEvent.click(button);

    expect(input).toHaveValue('');
  });

  it('should submit on Enter key', () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);

    const input = screen.getByPlaceholderText('添加新任务...');

    fireEvent.change(input, { target: { value: 'Enter todo' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        text: 'Enter todo',
      })
    );
  });

  it('should not call onAdd when input is empty', () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);

    const button = screen.getByText('添加');
    fireEvent.click(button);

    expect(onAdd).not.toHaveBeenCalled();
  });

  it('should disable button when input is empty', () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);

    const button = screen.getByText('添加');
    expect(button).toBeDisabled();
  });

  it('should enable button when input has text', () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);

    const input = screen.getByPlaceholderText('添加新任务...');
    const button = screen.getByText('添加');

    fireEvent.change(input, { target: { value: 'text' } });

    expect(button).not.toBeDisabled();
  });

  it('should show priority options by default', () => {
    render(<TodoInput onAdd={vi.fn()} />);

    expect(screen.getByText('优先级:')).toBeInTheDocument();
    expect(screen.getByText('高')).toBeInTheDocument();
    expect(screen.getByText('中')).toBeInTheDocument();
    expect(screen.getByText('低')).toBeInTheDocument();
  });
});
