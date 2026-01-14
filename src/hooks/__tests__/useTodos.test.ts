import { renderHook, act } from '@testing-library/react';
import { useTodos } from '../useTodos';
import { vi, describe, it, expect, beforeEach } from 'vitest';

describe('useTodos', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should have empty todos after initial render', () => {
    const { result } = renderHook(() => useTodos());

    expect(result.current.todos).toEqual([]);
  });

  it('should add todo with all fields', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'New todo',
        completed: false,
        priority: 'high',
        tags: ['工作'],
        dueDate: new Date('2024-01-20'),
        pomodoroMinutes: 25,
        pomodoroUsed: 0,
      });
    });

    expect(result.current.todos).toHaveLength(1);
    expect(result.current.todos[0].text).toBe('New todo');
    expect(result.current.todos[0].priority).toBe('high');
    expect(result.current.todos[0].tags).toEqual(['工作']);
    expect(result.current.todos[0].completed).toBe(false);
  });

  it('should delete todo correctly', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'Todo to delete',
        completed: false,
        priority: 'medium',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
    });

    const todoId = result.current.todos[0].id;

    act(() => {
      result.current.deleteTodo(todoId);
    });

    expect(result.current.todos).toHaveLength(0);
  });

  it('should toggle todo completion', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'Toggle test',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
    });

    const todoId = result.current.todos[0].id;

    act(() => {
      result.current.toggleTodo(todoId);
    });

    expect(result.current.todos[0].completed).toBe(true);
    expect(result.current.todos[0].completedAt).not.toBeNull();

    act(() => {
      result.current.toggleTodo(todoId);
    });

    expect(result.current.todos[0].completed).toBe(false);
    expect(result.current.todos[0].completedAt).toBeNull();
  });

  it('should update todo with partial data', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'Original',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
    });

    const todoId = result.current.todos[0].id;

    act(() => {
      result.current.updateTodo(todoId, { priority: 'high', tags: ['学习'] });
    });

    expect(result.current.todos[0].priority).toBe('high');
    expect(result.current.todos[0].tags).toEqual(['学习']);
  });

  it('should reorder todos', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'First',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
      result.current.addTodo({
        text: 'Second',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
    });

    const [first, second] = result.current.todos;

    act(() => {
      result.current.reorderTodos([second, first]);
    });

    expect(result.current.todos[0].text).toBe('Second');
    expect(result.current.todos[1].text).toBe('First');
  });

  it('should clear completed todos', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'Active',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
      result.current.addTodo({
        text: 'Completed',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
    });

    const [active, completed] = result.current.todos;

    act(() => {
      result.current.toggleTodo(completed.id);
    });

    act(() => {
      result.current.clearCompleted();
    });

    expect(result.current.todos).toHaveLength(1);
    expect(result.current.todos[0].text).toBe('Active');
  });

  it('should batch toggle todos', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'Todo 1',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
      result.current.addTodo({
        text: 'Todo 2',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
    });

    const ids = result.current.todos.map((t) => t.id);

    act(() => {
      result.current.batchToggle(ids);
    });

    expect(result.current.todos.every((t) => t.completed)).toBe(true);
  });

  it('should batch delete todos', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'Keep',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
      result.current.addTodo({
        text: 'Delete',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
    });

    const deleteId = result.current.todos[1].id;

    act(() => {
      result.current.batchDelete([deleteId]);
    });

    expect(result.current.todos).toHaveLength(1);
    expect(result.current.todos[0].text).toBe('Keep');
  });

  it('should update pomodoro time', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'Pomodoro test',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 25,
        pomodoroUsed: 0,
      });
    });

    const todoId = result.current.todos[0].id;

    act(() => {
      result.current.updatePomodoro(todoId, 10);
    });

    expect(result.current.todos[0].pomodoroUsed).toBe(10);
  });

  it('should get correct stats', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'Active 1',
        completed: false,
        priority: 'high',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
      result.current.addTodo({
        text: 'Active 2',
        completed: false,
        priority: 'medium',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
      result.current.addTodo({
        text: 'Completed',
        completed: true,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 30,
        pomodoroUsed: 25,
      });
    });

    const stats = result.current.getStats();

    expect(stats.total).toBe(3);
    expect(stats.completed).toBe(1);
    expect(stats.active).toBe(2);
    expect(stats.highPriority).toBe(1);
    expect(stats.totalPomodoroMinutes).toBe(25);
  });

  it('should persist to localStorage', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        text: 'Persist test',
        completed: false,
        priority: 'low',
        tags: [],
        dueDate: null,
        pomodoroMinutes: 0,
        pomodoroUsed: 0,
      });
    });

    expect(localStorage.setItem).toHaveBeenCalledWith(
      'todo-app-todos',
      expect.any(String)
    );
  });
});
