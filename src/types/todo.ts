export type Priority = 'high' | 'medium' | 'low';

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; icon: string }> = {
  high: { label: '高', color: 'bg-red-100 text-red-700 border-red-200', icon: '!!!' },
  medium: { label: '中', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: '!!' },
  low: { label: '低', color: 'bg-green-100 text-green-700 border-green-200', icon: '!' },
};

export const DEFAULT_TAGS = ['工作', '学习', '生活', '健康', '娱乐'];

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  tags: string[];
  dueDate: Date | null;
  pomodoroMinutes: number;
  pomodoroUsed: number;
  createdAt: Date;
  completedAt: Date | null;
}

export type FilterType = 'all' | 'active' | 'completed';

export interface TodoHistoryEntry {
  id: string;
  completedAt: Date;
  pomodoroUsed: number;
}

export type TodoInput = Omit<Todo, 'id' | 'createdAt' | 'completedAt'>;

export interface TodoStats {
  total: number;
  completed: number;
  active: number;
  highPriority: number;
  overdue: number;
  totalPomodoroMinutes: number;
}
