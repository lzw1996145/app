'use client';

import { useState, useEffect, useCallback } from 'react';
import { Todo, TodoInput, TodoHistoryEntry, Priority } from '@/types/todo';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'todo-app-todos';
const MAX_HISTORY = 50;

interface HistoryEntry {
  type: 'add' | 'delete' | 'update' | 'toggle' | 'reorder' | 'batch';
  previousState: Todo[];
  timestamp: Date;
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const saveToHistory = useCallback((type: HistoryEntry['type'], prevState: Todo[]) => {
    setHistory((prev) => {
      const newHistory = [...prev, { type, previousState: prevState, timestamp: new Date() }];
      return newHistory.slice(-MAX_HISTORY);
    });
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTodos(parsed.map((todo: Todo) => ({
          ...todo,
          createdAt: new Date(todo.createdAt),
          dueDate: todo.dueDate ? new Date(todo.dueDate) : null,
          completedAt: todo.completedAt ? new Date(todo.completedAt) : null,
        })));
      } catch (e) {
        console.error('Failed to parse todos:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }
  }, [todos, isLoaded]);

  const addTodo = useCallback((input: TodoInput) => {
    setTodos((prev) => {
      const newState = [...prev, {
        ...input,
        id: uuidv4(),
        createdAt: new Date(),
        completedAt: null,
      }];
      saveToHistory('add', prev);
      return newState;
    });
  }, [saveToHistory]);

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => {
      const todo = prev.find((t) => t.id === id);
      if (!todo) return prev;
      const newState = prev.filter((t) => t.id !== id);
      saveToHistory('delete', prev);
      return newState;
    });
  }, [saveToHistory]);

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) => {
      const newState = prev.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              completed: !todo.completed,
              completedAt: !todo.completed ? new Date() : null,
            }
          : todo
      );
      saveToHistory('toggle', prev);
      return newState;
    });
  }, [saveToHistory]);

  const updateTodo = useCallback((id: string, updates: Partial<TodoInput>) => {
    setTodos((prev) => {
      const newState = prev.map((todo) =>
        todo.id === id ? { ...todo, ...updates } : todo
      );
      saveToHistory('update', prev);
      return newState;
    });
  }, [saveToHistory]);

  const reorderTodos = useCallback((newOrder: Todo[]) => {
    setTodos((prev) => {
      saveToHistory('reorder', prev);
      return newOrder;
    });
  }, [saveToHistory]);

  const clearCompleted = useCallback(() => {
    setTodos((prev) => {
      const newState = prev.filter((todo) => !todo.completed);
      saveToHistory('batch', prev);
      return newState;
    });
  }, [saveToHistory]);

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const lastEntry = history[history.length - 1];
    setTodos(lastEntry.previousState);
    setHistory((prev) => prev.slice(0, -1));
  }, [history]);

  const batchToggle = useCallback((ids: string[]) => {
    setTodos((prev) => {
      const newState = prev.map((todo) =>
        ids.includes(todo.id)
          ? { ...todo, completed: !todo.completed, completedAt: !todo.completed ? new Date() : null }
          : todo
      );
      saveToHistory('batch', prev);
      return newState;
    });
  }, [saveToHistory]);

  const batchDelete = useCallback((ids: string[]) => {
    setTodos((prev) => {
      const newState = prev.filter((todo) => !ids.includes(todo.id));
      saveToHistory('batch', prev);
      return newState;
    });
  }, [saveToHistory]);

  const updatePomodoro = useCallback((id: string, minutes: number) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, pomodoroUsed: minutes } : todo
      )
    );
  }, []);

  const getStats = useCallback(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayTodos = todos.filter((todo) => {
      if (!todo.completedAt) return false;
      const completedDate = new Date(todo.completedAt);
      return completedDate >= today;
    });

    return {
      total: todos.length,
      completed: todos.filter((t) => t.completed).length,
      active: todos.filter((t) => !t.completed).length,
      highPriority: todos.filter((t) => t.priority === 'high' && !t.completed).length,
      overdue: todos.filter((t) => t.dueDate && !t.completed && new Date(t.dueDate) < now).length,
      todayCompleted: todayTodos.length,
      totalPomodoroMinutes: todos.reduce((sum, t) => sum + t.pomodoroUsed, 0),
    };
  }, [todos]);

  return {
    todos,
    setTodos,
    isLoaded,
    history,
    addTodo,
    deleteTodo,
    toggleTodo,
    updateTodo,
    reorderTodos,
    clearCompleted,
    undo,
    batchToggle,
    batchDelete,
    updatePomodoro,
    getStats,
  };
}
