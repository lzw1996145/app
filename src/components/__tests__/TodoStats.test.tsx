import { render, screen, fireEvent } from '@testing-library/react';
import { TodoStats } from '../TodoStats';
import { TodoStats as TodoStatsType } from '@/types/todo';
import { describe, it, expect, vi } from 'vitest';

describe('TodoStats', () => {
  const defaultStats: TodoStatsType = {
    total: 0,
    completed: 0,
    active: 0,
    highPriority: 0,
    overdue: 0,
    totalPomodoroMinutes: 0,
  };

  it('should render nothing when todos is empty', () => {
    render(
      <TodoStats
        stats={defaultStats}
        onClearCompleted={vi.fn()}
        onShowStats={vi.fn()}
      />
    );

    expect(screen.queryByText(/总计:/)).not.toBeInTheDocument();
  });

  it('should display stats when there are todos', () => {
    const stats: TodoStatsType = {
      total: 10,
      completed: 6,
      active: 4,
      highPriority: 2,
      overdue: 1,
      totalPomodoroMinutes: 120,
    };

    render(
      <TodoStats
        stats={stats}
        onClearCompleted={vi.fn()}
        onShowStats={vi.fn()}
      />
    );

    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
  });

  it('should show high priority count', () => {
    const stats: TodoStatsType = {
      ...defaultStats,
      total: 5,
      completed: 1,
      active: 4,
      highPriority: 3,
    };

    render(
      <TodoStats
        stats={stats}
        onClearCompleted={vi.fn()}
        onShowStats={vi.fn()}
      />
    );

    expect(screen.getByText('高优先级: 3')).toBeInTheDocument();
  });

  it('should show overdue count', () => {
    const stats: TodoStatsType = {
      ...defaultStats,
      total: 5,
      completed: 1,
      active: 4,
      overdue: 2,
    };

    render(
      <TodoStats
        stats={stats}
        onClearCompleted={vi.fn()}
        onShowStats={vi.fn()}
      />
    );

    expect(screen.getByText('已过期: 2')).toBeInTheDocument();
  });

  it('should show pomodoro total in hours', () => {
    const stats: TodoStatsType = {
      ...defaultStats,
      total: 5,
      completed: 1,
      active: 4,
      totalPomodoroMinutes: 150,
    };

    render(
      <TodoStats
        stats={stats}
        onClearCompleted={vi.fn()}
        onShowStats={vi.fn()}
      />
    );

    expect(screen.getByText((content) => content.includes('🍅'))).toBeInTheDocument();
    expect(screen.getByText((content) => content.includes('3h'))).toBeInTheDocument();
  });

  it('should show clear completed button when there are completed todos', () => {
    const stats: TodoStatsType = {
      ...defaultStats,
      total: 5,
      completed: 2,
      active: 3,
    };

    render(
      <TodoStats
        stats={stats}
        onClearCompleted={vi.fn()}
        onShowStats={vi.fn()}
      />
    );

    expect(screen.getByText('清除已完成')).toBeInTheDocument();
  });

  it('should not show clear completed button when no completed todos', () => {
    const stats: TodoStatsType = {
      ...defaultStats,
      total: 5,
      completed: 0,
      active: 5,
    };

    render(
      <TodoStats
        stats={stats}
        onClearCompleted={vi.fn()}
        onShowStats={vi.fn()}
      />
    );

    expect(screen.queryByText('清除已完成')).not.toBeInTheDocument();
  });

  it('should call onClearCompleted when button is clicked', () => {
    const onClearCompleted = vi.fn();
    const stats: TodoStatsType = {
      ...defaultStats,
      total: 5,
      completed: 2,
      active: 3,
    };

    render(
      <TodoStats
        stats={stats}
        onClearCompleted={onClearCompleted}
        onShowStats={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText('清除已完成'));

    expect(onClearCompleted).toHaveBeenCalled();
  });

  it('should call onShowStats when detail stats button is clicked', () => {
    const onShowStats = vi.fn();
    const stats: TodoStatsType = {
      ...defaultStats,
      total: 5,
      completed: 2,
      active: 3,
    };

    render(
      <TodoStats
        stats={stats}
        onClearCompleted={vi.fn()}
        onShowStats={onShowStats}
      />
    );

    fireEvent.click(screen.getByText('详细统计'));

    expect(onShowStats).toHaveBeenCalled();
  });
});
