import React, { useMemo, useState } from 'react';
import { CheckSquare, Flag, Plus, Square, Trash2, X } from 'lucide-react';
import { localizeTask } from '../i18n/seedTranslationsFa';
import { t } from '../i18n/translations';
import type { AppLang, BoardTask } from '../types/mindplace';

interface TasksBoardModalProps {
  lang: AppLang;
  tasks: BoardTask[];
  availableCourses: string[];
  onClose: () => void;
  onAddTask: (payload: { title: string; courseCode: string; priority: 'normal' | 'high' }) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export const TasksBoardModal: React.FC<TasksBoardModalProps> = ({
  lang,
  tasks,
  availableCourses,
  onClose,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const ui = t(lang);
  const [title, setTitle] = useState('');
  const [courseCode, setCourseCode] = useState<string>('FREE');
  const [customTag, setCustomTag] = useState('');
  const [priority, setPriority] = useState<'normal' | 'high'>('normal');
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');

  const displayTasks = useMemo(
    () => tasks.map((tsk) => localizeTask(tsk, lang)),
    [tasks, lang]
  );

  const filtered = useMemo(() => {
    return displayTasks.filter((tsk) => {
      if (filter === 'pending') return !tsk.done;
      if (filter === 'done') return tsk.done;
      return true;
    });
  }, [displayTasks, filter]);

  const doneCount = tasks.filter((tsk) => tsk.done).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const resolvedTag =
      courseCode === '__CUSTOM__'
        ? customTag.trim() || 'FREE'
        : courseCode || 'FREE';
    onAddTask({
      title: title.trim(),
      courseCode: resolvedTag,
      priority,
    });
    setTitle('');
    if (courseCode === '__CUSTOM__') setCustomTag('');
  };

  return (
    <div
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={ui.tasksHeading}
    >
      <div className="flex h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded border border-[#d4a373]/45 bg-[#120e0b] shadow-2xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4a373]/25 bg-[#19130e] px-5 py-3.5">
          <div>
            <div className="font-mono-code text-[11px] font-semibold tracking-widest text-[#e89e43] uppercase">
              {ui.tasksEyebrow}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#fff4e2]">
              {ui.tasksHeading}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#221912] px-2.5 py-1 text-xs text-[#e89e43]">
              {doneCount}/{tasks.length} {ui.tasksCompletedOf}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d4a373]/30 bg-[#1f1712] px-3 py-1.5 text-xs text-[#e8dccb] hover:border-[#e89e43]"
            >
              <X className="h-3.5 w-3.5" />
              {ui.close}
            </button>
          </div>
        </header>

        {/* Quick Add Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-wrap items-center gap-2 border-b border-[#d4a373]/20 bg-[#16110d] p-4"
        >
          <input
            type="text"
            dir="auto"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={ui.addTaskPlaceholder}
            className="min-w-[220px] flex-1 rounded-sm border border-[#d4a373]/30 bg-[#1d1610] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
          />
          <select
            value={courseCode}
            onChange={(e) => setCourseCode(e.target.value)}
            aria-label={ui.courseCodeLabel}
            className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#1d1610] px-2.5 py-2 text-xs text-[#e8d9c5] outline-none"
          >
            <option value="FREE">{ui.freeTaskOption}</option>
            {availableCourses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="__CUSTOM__">{ui.customTagOption}</option>
          </select>
          {courseCode === '__CUSTOM__' && (
            <input
              type="text"
              dir="auto"
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              placeholder={ui.customTagPlaceholder}
              className="w-36 rounded-sm border border-[#e89e43]/45 bg-[#1d1610] px-2.5 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
            />
          )}
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'normal' | 'high')}
            aria-label="Priority"
            className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#1d1610] px-2.5 py-2 text-xs text-[#e8d9c5] outline-none"
          >
            <option value="normal">{ui.priorityNormal}</option>
            <option value="high">{ui.priorityHigh}</option>
          </select>
          <button
            type="submit"
            className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d84545] bg-[#b82b2b] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#cf3737]"
          >
            <Plus className="h-3.5 w-3.5" />
            {ui.addTaskBtn}
          </button>
        </form>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 border-b border-[#d4a373]/15 bg-[#14100c] px-5 py-2.5">
          {(
            [
              ['all', `${ui.filterAll} (${tasks.length})`],
              ['pending', `${ui.filterPending} (${tasks.length - doneCount})`],
              ['done', `${ui.filterDone} (${doneCount})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`font-mono-code rounded-sm border px-2.5 py-1 text-xs ${
                filter === id
                  ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                  : 'border-[#d4a373]/25 bg-[#1c1510] text-[#cfc2b2] hover:border-[#e89e43]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Checklist Items */}
        <div className="mindplace-scroll flex-1 space-y-2 overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <div className="rounded-sm border border-white/10 bg-[#18120e] p-4 text-center text-xs text-[#9b8977]">
              {ui.noTasksHint}
            </div>
          ) : (
            filtered.map((task) => (
              <div
                key={task.id}
                className={`flex items-center justify-between gap-3 rounded-sm border px-3.5 py-2.5 transition ${
                  task.done
                    ? 'border-emerald-500/20 bg-[#131914]'
                    : 'border-[#d4a373]/25 bg-[#1a1410]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-start"
                >
                  {task.done ? (
                    <CheckSquare className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
                  ) : (
                    <Square className="h-4.5 w-4.5 shrink-0 text-[#e89e43]" />
                  )}
                  <span
                    dir="auto"
                    className={`flex-1 text-sm ${
                      task.done ? 'text-[#8e9b90] line-through' : 'font-medium text-[#fff4e2]'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-2">
                  {task.priority === 'high' && !task.done && (
                    <span className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-red-400/40 bg-red-950/50 px-1.5 py-0.5 text-[10px] text-red-200">
                      <Flag className="h-2.5 w-2.5" />
                      {ui.priorityHigh}
                    </span>
                  )}
                  <span
                    className={`font-mono-code rounded-sm border px-2 py-0.5 text-[10.5px] ${
                      task.courseCode === 'FREE'
                        ? 'border-amber-300/25 bg-[#2a2216] text-amber-200'
                        : 'border-[#d4a373]/25 bg-[#221912] text-[#e89e43]'
                    }`}
                  >
                    {task.courseCode === 'FREE' ? ui.freeBadgeLabel : task.courseCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`${ui.delete} ${task.title}`}
                    className="rounded-sm p-1 text-[#9b8977] hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
