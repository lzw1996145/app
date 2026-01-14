import { render, screen, fireEvent } from '@testing-library/react';
import { TodoSearch } from '../TodoSearch';
import { describe, it, expect, vi } from 'vitest';

describe('TodoSearch', () => {
  it('should render search input', () => {
    render(<TodoSearch value="" onChange={vi.fn()} />);

    expect(screen.getByPlaceholderText('搜索任务...')).toBeInTheDocument();
  });

  it('should display current value', () => {
    render(<TodoSearch value="test query" onChange={vi.fn()} />);

    expect(screen.getByPlaceholderText('搜索任务...')).toHaveValue('test query');
  });

  it('should call onChange when typing', () => {
    const onChange = vi.fn();
    render(<TodoSearch value="" onChange={onChange} />);

    const input = screen.getByPlaceholderText('搜索任务...');
    fireEvent.change(input, { target: { value: 'new query' } });

    expect(onChange).toHaveBeenCalledWith('new query');
  });

  it('should show clear button when has value', () => {
    render(<TodoSearch value="test" onChange={vi.fn()} />);

    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('should call onChange with empty string when clearing', () => {
    const onChange = vi.fn();
    render(<TodoSearch value="test" onChange={onChange} />);

    const clearButton = screen.getByRole('button');
    fireEvent.click(clearButton);

    expect(onChange).toHaveBeenCalledWith('');
  });

  it('should not show clear button when empty', () => {
    render(<TodoSearch value="" onChange={vi.fn()} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
