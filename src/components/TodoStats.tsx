'use client';

import { Todo, TodoStats as TodoStatsType } from '@/types/todo';

interface TodoStatsProps {
  stats: TodoStatsType;
  onClearCompleted: () => void;
  onShowStats: () => void;
}

export function TodoStats({ stats, onClearCompleted, onShowStats }: TodoStatsProps) {
  if (stats.total === 0) return null;

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-800 dark:text-gray-200">{stats.total}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">总计</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-500">{stats.completed}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">已完成</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-500">{stats.active}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">进行中</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-500">{completionRate}%</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">完成率</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onShowStats}
          className="text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          详细统计
        </button>

        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          {stats.highPriority > 0 && (
            <span className="text-red-500">高优先级: {stats.highPriority}</span>
          )}
          {stats.overdue > 0 && (
            <span className="text-orange-500">已过期: {stats.overdue}</span>
          )}
          {stats.totalPomodoroMinutes > 0 && (
            <span>🍅 {Math.round(stats.totalPomodoroMinutes / 60)}h</span>
          )}
          {stats.completed > 0 && (
            <button
              onClick={onClearCompleted}
              className="text-red-500 hover:text-red-700"
            >
              清除已完成
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
