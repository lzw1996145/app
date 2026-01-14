'use client';

import { FilterType, DEFAULT_TAGS } from '@/types/todo';

interface TodoFilterProps {
  filter: FilterType;
  tagFilter: string;
  onFilterChange: (filter: FilterType) => void;
  onTagFilterChange: (tag: string) => void;
}

export function TodoFilter({
  filter,
  tagFilter,
  onFilterChange,
  onTagFilterChange,
}: TodoFilterProps) {
  const filters: FilterType[] = ['all', 'active', 'completed'];

  return (
    <div className="flex items-center gap-2 flex-wrap mb-4">
      <div className="flex items-center bg-white dark:bg-gray-800 rounded-lg p-1 shadow-sm">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => onFilterChange(f)}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
              filter === f
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
            }`}
          >
            {f === 'all' ? '全部' : f === 'active' ? '进行中' : '已完成'}
          </button>
        ))}
      </div>

      <select
        value={tagFilter}
        onChange={(e) => onTagFilterChange(e.target.value)}
        className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white dark:bg-gray-800"
      >
        <option value="">所有标签</option>
        {DEFAULT_TAGS.map((tag) => (
          <option key={tag} value={tag}>
            {tag}
          </option>
        ))}
      </select>
    </div>
  );
}
