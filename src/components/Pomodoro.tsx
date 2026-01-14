'use client';

import { useState, useEffect, useCallback } from 'react';

interface PomodoroProps {
  taskId: string;
  taskName: string;
  targetMinutes: number;
  usedMinutes: number;
  onComplete: (taskId: string, minutes: number) => void;
  onClose: () => void;
}

export function Pomodoro({
  taskId,
  taskName,
  targetMinutes,
  usedMinutes,
  onComplete,
  onClose,
}: PomodoroProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [mode, setMode] = useState<'work' | 'shortBreak' | 'longBreak'>('work');

  const totalSeconds = mode === 'work' ? 25 * 60 : mode === 'shortBreak' ? 5 * 60 : 15 * 60;
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;

  useEffect(() => {
    setTimeLeft(totalSeconds);
  }, [mode, totalSeconds]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleComplete = useCallback(() => {
    onComplete(taskId, usedMinutes + Math.floor((totalSeconds - timeLeft) / 60));
    setIsRunning(false);
  }, [taskId, usedMinutes, totalSeconds, timeLeft, onComplete]);

  const handleSkip = useCallback(() => {
    setIsRunning(false);
    onClose();
  }, [onClose]);

  const reset = () => {
    setIsRunning(false);
    setTimeLeft(totalSeconds);
  };

  const switchMode = (newMode: 'work' | 'shortBreak' | 'longBreak') => {
    setMode(newMode);
    setIsRunning(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md mx-4">
        <div className="text-center mb-6">
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-1">{taskName}</h3>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            目标: {targetMinutes}m | 已用: {usedMinutes}m
          </div>
        </div>

        <div className="relative mb-6">
          <svg className="w-48 h-48 mx-auto" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="5"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={mode === 'work' ? '#ef4444' : '#22c55e'}
              strokeWidth="5"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
              transform="rotate(-90 50 50)"
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl font-bold text-gray-800 dark:text-gray-200">
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        <div className="flex justify-center gap-2 mb-6">
          <button
            onClick={() => switchMode('work')}
            className={`px-3 py-1 text-sm rounded ${
              mode === 'work' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            工作
          </button>
          <button
            onClick={() => switchMode('shortBreak')}
            className={`px-3 py-1 text-sm rounded ${
              mode === 'shortBreak' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            短休息
          </button>
          <button
            onClick={() => switchMode('longBreak')}
            className={`px-3 py-1 text-sm rounded ${
              mode === 'longBreak' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            长休息
          </button>
        </div>

        <div className="flex justify-center gap-3">
          {!isRunning ? (
            <button
              onClick={() => setIsRunning(true)}
              className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              {timeLeft === totalSeconds ? '开始' : '继续'}
            </button>
          ) : (
            <button
              onClick={() => setIsRunning(false)}
              className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
            >
              暂停
            </button>
          )}

          <button
            onClick={reset}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            重置
          </button>

          <button
            onClick={handleSkip}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            跳过
          </button>
        </div>

        {mode === 'work' && (
          <button
            onClick={handleComplete}
            className="w-full mt-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            完成任务 ({Math.floor((totalSeconds - timeLeft) / 60)} 分钟)
          </button>
        )}
      </div>
    </div>
  );
}
