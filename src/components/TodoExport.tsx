'use client';

import { useState } from 'react';
import { Todo } from '@/types/todo';

interface TodoExportProps {
  todos: Todo[];
}

export function TodoExport({ todos }: TodoExportProps) {
  const [showMenu, setShowMenu] = useState(false);

  const exportJSON = () => {
    const data = JSON.stringify(todos, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todos-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  };

  const exportCSV = () => {
    const headers = ['任务', '状态', '优先级', '标签', '截止日期', '番茄钟(分钟)', '创建时间'];
    const rows = todos.map((todo) => [
      todo.text,
      todo.completed ? '已完成' : '进行中',
      todo.priority,
      todo.tags.join('; '),
      todo.dueDate ? new Date(todo.dueDate).toLocaleDateString() : '',
      `${todo.pomodoroUsed}/${todo.pomodoroMinutes}`,
      new Date(todo.createdAt).toLocaleDateString(),
    ]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todos-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        导出
      </button>

      {showMenu && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
            <button
              onClick={exportJSON}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              导出为 JSON
            </button>
            <button
              onClick={exportCSV}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              导出为 CSV
            </button>
          </div>
        </>
      )}
    </div>
  );
}
