'use client';

import { useState, useMemo } from 'react';
import { useTodos } from '@/hooks/useTodos';
import { useTheme } from '@/hooks/useTheme';
import { usePWA } from '@/hooks/usePWA';
import { FilterType, Todo } from '@/types/todo';
import { TodoInput } from '@/components/TodoInput';
import { TodoList } from '@/components/TodoList';
import { TodoFilter } from '@/components/TodoFilter';
import { TodoSearch } from '@/components/TodoSearch';
import { TodoStats } from '@/components/TodoStats';
import { TodoExport } from '@/components/TodoExport';
import { StatsPanel } from '@/components/StatsPanel';
import { Pomodoro } from '@/components/Pomodoro';

export default function Home() {
  const {
    todos,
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
    history,
  } = useTodos();

  const { theme, toggleTheme, isLoaded: themeLoaded } = useTheme();
  usePWA();

  const [filter, setFilter] = useState<FilterType>('all');
  const [tagFilter, setTagFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showStats, setShowStats] = useState(false);
  const [pomodoroTask, setPomodoroTask] = useState<{
    id: string;
    name: string;
    targetMinutes: number;
    usedMinutes: number;
  } | null>(null);

  const stats = getStats();

  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      // 筛选状态
      if (filter === 'active' && todo.completed) return false;
      if (filter === 'completed' && !todo.completed) return false;

      // 筛选标签
      if (tagFilter && !todo.tags.includes(tagFilter)) return false;

      // 搜索
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchText = todo.text.toLowerCase().includes(query);
        const matchTags = todo.tags.some((tag) => tag.toLowerCase().includes(query));
        if (!matchText && !matchTags) return false;
      }

      return true;
    });
  }, [todos, filter, tagFilter, searchQuery]);

  const handleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredTodos.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTodos.map((t) => t.id)));
    }
  };

  const handleBatchComplete = () => {
    const ids = Array.from(selectedIds);
    const allCompleted = ids.every((id) => {
      const todo = todos.find((t) => t.id === id);
      return todo?.completed;
    });
    batchToggle(ids);
    setSelectedIds(new Set());
  };

  const handleBatchDelete = () => {
    const ids = Array.from(selectedIds);
    batchDelete(ids);
    setSelectedIds(new Set());
  };

  const handlePomodoroComplete = (taskId: string, minutes: number) => {
    updatePomodoro(taskId, minutes);
    setPomodoroTask(null);
  };

  if (!themeLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 transition-colors">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100">Todo App</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={undo}
              disabled={history.length === 0}
              className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              title="撤销"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
            </button>
            <button
              onClick={() => setShowStats(true)}
              className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              title="统计"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </button>
            <TodoExport todos={todos} />
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              title={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
            >
              {theme === 'light' ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <TodoInput onAdd={addTodo} />
          <TodoSearch value={searchQuery} onChange={setSearchQuery} />
          <TodoFilter
            filter={filter}
            tagFilter={tagFilter}
            onFilterChange={setFilter}
            onTagFilterChange={setTagFilter}
          />

          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 mb-4 p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
              <button
                onClick={handleSelectAll}
                className="text-sm text-blue-600 dark:text-blue-400"
              >
                {selectedIds.size === filteredTodos.length ? '取消全选' : '全选'}
              </button>
              <span className="text-sm text-gray-500">
                已选择 {selectedIds.size} 项
              </span>
              <button
                onClick={handleBatchComplete}
                className="ml-auto px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600"
              >
                标记完成
              </button>
              <button
                onClick={handleBatchDelete}
                className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
              >
                删除
              </button>
              <button
                onClick={() => setSelectedIds(new Set())}
                className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700"
              >
                取消
              </button>
            </div>
          )}

          <TodoList
            todos={filteredTodos}
            selectedIds={selectedIds}
            onSelect={handleSelect}
            onDelete={deleteTodo}
            onToggle={toggleTodo}
            onUpdate={updateTodo}
            onReorder={reorderTodos}
          />

          <TodoStats
            stats={stats}
            onClearCompleted={clearCompleted}
            onShowStats={() => setShowStats(true)}
          />
        </div>

        <p className="text-center text-gray-500 text-sm mt-6">
          提示：拖拽左侧 ☰ 图标排序 | 点击文本编辑 | 选择多项可批量操作 | 番茄钟图标启动计时
        </p>
      </div>

      {showStats && (
        <StatsPanel todos={todos} onClose={() => setShowStats(false)} />
      )}

      {pomodoroTask && (
        <Pomodoro
          taskId={pomodoroTask.id}
          taskName={pomodoroTask.name}
          targetMinutes={pomodoroTask.targetMinutes}
          usedMinutes={pomodoroTask.usedMinutes}
          onComplete={handlePomodoroComplete}
          onClose={() => setPomodoroTask(null)}
        />
      )}
    </div>
  );
}
