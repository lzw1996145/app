import { describe, it, expect } from 'vitest';
import { Todo, PRIORITY_CONFIG, DEFAULT_TAGS, Priority, FilterType } from '../todo';

describe('Todo Types', () => {
  it('should have correct priority config', () => {
    expect(PRIORITY_CONFIG.high.color).toBe('bg-red-100 text-red-700 border-red-200');
    expect(PRIORITY_CONFIG.medium.color).toBe('bg-yellow-100 text-yellow-700 border-yellow-200');
    expect(PRIORITY_CONFIG.low.color).toBe('bg-green-100 text-green-700 border-green-200');
  });

  it('should have default tags', () => {
    expect(DEFAULT_TAGS).toContain('工作');
    expect(DEFAULT_TAGS).toContain('学习');
    expect(DEFAULT_TAGS).toContain('生活');
  });

  it('should create todo with correct structure', () => {
    const todo: Todo = {
      id: '1',
      text: 'Test todo',
      completed: false,
      priority: 'high',
      tags: ['工作'],
      dueDate: new Date('2024-01-20'),
      pomodoroMinutes: 25,
      pomodoroUsed: 10,
      createdAt: new Date(),
      completedAt: null,
    };

    expect(todo.id).toBe('1');
    expect(todo.text).toBe('Test todo');
    expect(todo.completed).toBe(false);
    expect(todo.priority).toBe('high');
    expect(todo.tags).toEqual(['工作']);
    expect(todo.pomodoroMinutes).toBe(25);
    expect(todo.pomodoroUsed).toBe(10);
  });

  it('should allow all priority types', () => {
    const priorities: Priority[] = ['high', 'medium', 'low'];
    priorities.forEach((p) => {
      expect(PRIORITY_CONFIG[p]).toBeDefined();
    });
  });

  it('should have valid filter types', () => {
    const filters: FilterType[] = ['all', 'active', 'completed'];
    expect(filters).toContain('all');
    expect(filters).toContain('active');
    expect(filters).toContain('completed');
  });
});
