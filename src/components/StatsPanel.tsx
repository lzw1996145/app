'use client';

import { useMemo } from 'react';
import { Todo, DEFAULT_TAGS } from '@/types/todo';

interface StatsPanelProps {
  todos: Todo[];
  onClose: () => void;
}

export function StatsPanel({ todos, onClose }: StatsPanelProps) {
  const stats = useMemo(() => {
    const completed = todos.filter((t) => t.completed);
    const active = todos.filter((t) => !t.completed);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const completedThisWeek = completed.filter(
      (t) => t.completedAt && new Date(t.completedAt) >= weekAgo
    );

    const tagStats: Record<string, { total: number; completed: number }> = {};
    const priorityStats: Record<string, number> = { high: 0, medium: 0, low: 0 };
    const dailyStats: Record<string, number> = {};

    todos.forEach((todo) => {
      // 标签统计
      todo.tags.forEach((tag) => {
        if (!tagStats[tag]) tagStats[tag] = { total: 0, completed: 0 };
        tagStats[tag].total++;
        if (todo.completed) tagStats[tag].completed++;
      });

      // 优先级统计
      if (!todo.completed) {
        priorityStats[todo.priority]++;
      }

      // 每日统计
      if (todo.completedAt) {
        const date = new Date(todo.completedAt).toLocaleDateString();
        dailyStats[date] = (dailyStats[date] || 0) + 1;
      }
    });

    return {
      total: todos.length,
      completed: completed.length,
      active: active.length,
      completedThisWeek: completedThisWeek.length,
      totalPomodoro: todos.reduce((sum, t) => sum + t.pomodoroUsed, 0),
      tagStats,
      priorityStats,
      dailyStats,
      completionRate: todos.length > 0 ? Math.round((completed.length / todos.length) * 100) : 0,
    };
  }, [todos]);

  const sortedTags = Object.entries(stats.tagStats).sort((a, b) => b[1].total - a[1].total);
  const topTags = sortedTags.slice(0, 5);

  const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const today = new Date();
  const weekData = weekDays.map((day, i) => {
    const date = new Date(today);
    const dayOffset = today.getDay() - 1 - i;
    date.setDate(date.getDate() - dayOffset);
    const dateStr = date.toLocaleDateString();
    return { day, count: stats.dailyStats[dateStr] || 0 };
  }).reverse();

  const maxDaily = Math.max(...weekData.map((d) => d.count), 1);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">统计面板</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <div className="text-3xl font-bold text-blue-500">{stats.total}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">总任务</div>
          </div>
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
            <div className="text-3xl font-bold text-green-500">{stats.completed}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">已完成</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
            <div className="text-3xl font-bold text-yellow-500">{stats.active}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">进行中</div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3">本周完成趋势</h3>
          <div className="flex items-end gap-2 h-32">
            {weekData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div className="text-xs text-gray-500 mb-1">{d.count}</div>
                <div
                  className="w-full bg-blue-500 rounded-t"
                  style={{ height: `${(d.count / maxDaily) * 80 + 20}px` }}
                />
                <div className="text-xs text-gray-500 mt-1">{d.day}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3">标签完成情况</h3>
          {topTags.length > 0 ? (
            <div className="space-y-2">
              {topTags.map(([tag, data]) => (
                <div key={tag} className="flex items-center gap-3">
                  <span className="w-16 text-sm text-gray-600 dark:text-gray-400">{tag}</span>
                  <div className="flex-1 h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full"
                      style={{ width: `${data.total > 0 ? (data.completed / data.total) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-500">
                    {data.completed}/{data.total}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">暂无数据</p>
          )}
        </div>

        <div className="mb-6">
          <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3">未完成任务优先级</h3>
          <div className="flex gap-4">
            {(['high', 'medium', 'low'] as const).map((p) => (
              <div key={p} className="flex-1 text-center">
                <div
                  className={`w-full py-2 rounded-lg ${
                    p === 'high'
                      ? 'bg-red-100 text-red-700'
                      : p === 'medium'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  <div className="text-2xl font-bold">{stats.priorityStats[p]}</div>
                  <div className="text-xs">{p === 'high' ? '高' : p === 'medium' ? '中' : '低'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="text-4xl font-bold text-purple-500 mb-2">
            {Math.round(stats.totalPomodoro / 60)}h {stats.totalPomodoro % 60}m
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">总番茄钟时长</div>
        </div>
      </div>
    </div>
  );
}
