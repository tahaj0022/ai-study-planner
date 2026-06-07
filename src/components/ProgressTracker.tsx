import React, { useState } from 'react';
import { CheckSquare, Square, Plus, Sparkles, Trophy, PlusCircle, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { Subject, DailyTask } from '../types';

interface ProgressTrackerProps {
  subjects: Subject[];
  tasks: DailyTask[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: Omit<DailyTask, 'id' | 'completed' | 'date'>) => void;
  onDeleteTask: (taskId: string) => void;
}

export default function ProgressTracker({
  subjects,
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
}: ProgressTrackerProps) {
  const [showAddTask, setShowAddTask] = useState(false);
  
  // New task form state
  const [title, setTitle] = useState('');
  const [selectedSubId, setSelectedSubId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !selectedSubId) return;

    const sub = subjects.find((s) => s.id === selectedSubId);
    if (!sub) return;

    onAddTask({
      title: title.trim(),
      subjectId: selectedSubId,
      subjectName: sub.name,
      durationMinutes,
    });

    setTitle('');
    setSelectedSubId('');
    setDurationMinutes(60);
    setShowAddTask(false);
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 105) : 0;
  // Cap at 100
  const displayPercentage = Math.min(100, completionPercentage);

  return (
    <div id="progress-tracker-panel" className="space-y-6">
      {/* Upper overview section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left: Overall Daily Performance Metrics */}
        <div className="bg-slate-950 text-white rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between min-h-56">
          <div className="absolute right-0 top-0 opacity-5 pointer-events-none">
            <Trophy className="h-48 w-48 translate-x-8 -translate-y-8" />
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#94a3b8] font-mono">Activity Metrics</span>
            <h3 className="font-bold text-lg tracking-tight">Today's Study Progress</h3>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">Marking tasks completed status updates metrics and schedules automatically.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 py-3 border-t border-b border-slate-800">
            <div>
              <span className="text-[11px] text-slate-450 block font-mono">Tasks Resolved</span>
              <span className="text-2xl font-bold font-mono tracking-tight text-white mt-1 block">
                {completedCount} <span className="text-xs font-normal text-slate-500">/ {totalCount}</span>
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-450 block font-mono">Completion</span>
              <span className="text-2xl font-bold font-mono tracking-tight text-white mt-1 block">
                {displayPercentage}%
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 mt-2">
            <Sparkles className="h-3.5 w-3.5 text-slate-400" />
            <p className="text-[10.5px] text-slate-300 font-mono">
              {displayPercentage === 100 && totalCount > 0 ? (
                <span>Brilliant! Daily curriculum objectives reached.</span>
              ) : displayPercentage > 60 ? (
                <span>Almost there. Finish remaining sessions.</span>
              ) : totalCount > 0 ? (
                <span>Consistency is absolute. Keep up the rhythm.</span>
              ) : (
                <span>Board empty. Register tasks to begin.</span>
              )}
            </p>
          </div>
        </div>

        {/* Right: Add Task Form Panel */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="mb-3">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono">Quick Task Logger</span>
              <p className="text-[11px] text-slate-400 mt-0.5">Append today's study checklist targets</p>
            </div>

            <form id="add-task-form" onSubmit={handleAddTaskSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Task Name</label>
                <input
                  id="task-title-input"
                  type="text"
                  placeholder="e.g. Practice DBMS SQL Join queries"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs font-mono border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Subject</label>
                  <select
                    id="task-subject-select"
                    value={selectedSubId}
                    onChange={(e) => setSelectedSubId(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-2 py-2 bg-white"
                    required
                  >
                    <option value="">-- Choose --</option>
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Duration</label>
                  <select
                    id="task-duration-select"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(parseInt(e.target.value))}
                    className="w-full text-xs border border-slate-200 rounded-xl px-2 py-2 bg-white"
                  >
                    <option value={30}>30 Minutes</option>
                    <option value={60}>1 Hour</option>
                    <option value={90}>1.5 Hours</option>
                    <option value={120}>2 Hours</option>
                    <option value={180}>3 Hours</option>
                  </select>
                </div>
              </div>

              <button
                id="btn-add-task-submit"
                type="submit"
                disabled={!title.trim() || !selectedSubId}
                className="w-full bg-slate-950 text-white disabled:bg-slate-100 disabled:text-slate-400 hover:bg-slate-800 font-bold text-xs py-2 rounded-xl transition cursor-pointer"
              >
                Log New Study Task
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Checklist items list */}
      <div className="bg-white border border-slate-250/50 rounded-2xl p-5">
        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-3 font-mono">Focus Tasks Checklist</span>

        <div className="space-y-2.5">
          {tasks.map((task) => {
            const sub = subjects.find((s) => s.id === task.subjectId);
            const bulletColor = sub?.color || '#cbd5e1';

            return (
              <div
                key={task.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-150 ${
                  task.completed
                    ? 'bg-slate-50 border-slate-150 opacity-60'
                    : 'bg-white border-slate-200/70 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center space-x-3.5 max-w-[80%]">
                  <button
                    id={`toggle-task-${task.id}`}
                    onClick={() => onToggleTask(task.id)}
                    className="text-slate-400 hover:text-slate-900 shrink-0 transition cursor-pointer"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-slate-900 fill-slate-50" />
                    ) : (
                      <div className="h-5 w-5 border border-slate-300 rounded-full hover:border-slate-900" />
                    )}
                  </button>

                  <div>
                    <h4 className={`text-xs font-semibold text-slate-800 ${task.completed ? 'line-through text-slate-400' : ''}`}>
                      {task.title}
                    </h4>
                    
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center space-x-1.5">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: bulletColor }}
                        />
                        <span className="text-[10px] font-medium text-slate-500">{task.subjectName}</span>
                      </span>
                      <span className="text-[9px] text-slate-300">•</span>
                      <span className="text-[9px] font-mono text-slate-400">{task.durationMinutes}m allocation</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                  title="Remove task metric"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}

          {tasks.length === 0 && (
            <div className="py-10 border border-dashed border-slate-200 rounded-xl text-center bg-slate-50/40">
              <CheckSquare className="h-6 w-6 text-slate-300 mx-auto mb-1.5" />
              <p className="text-[10px] text-slate-400 font-mono">Checklist empty. Add some tasks from logger above.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
