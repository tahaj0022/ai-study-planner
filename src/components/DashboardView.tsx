import React, { useState } from 'react';
import { Sparkles, Bell, Calendar, BookOpen, Clock, AlertCircle, Quote, ThumbsUp, Activity } from 'lucide-react';
import { Subject, Exam, DailyTask, TimetableSlot, UserNotification } from '../types';
import { getDaysRemaining } from '../utils/aiScheduler';

interface DashboardViewProps {
  subjects: Subject[];
  exams: Exam[];
  tasks: DailyTask[];
  timetable: TimetableSlot[];
  notifications: UserNotification[];
  currentSystemTime: string;
  onClearNotifications: () => void;
  onNavigateToTab: (tabId: string) => void;
}

const QUOTES = [
  { text: "Consistency is not about perfection; it is about momentum.", author: "James Clear" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
  { text: "Focus is a muscle, and you build it through distraction-free intervals.", author: "Deep Work Guide" },
  { text: "You don't have to visualize the whole staircase, just take the first step.", author: "Martin Luther King Jr." }
];

export default function DashboardView({
  subjects,
  exams,
  tasks,
  timetable,
  notifications,
  currentSystemTime,
  onClearNotifications,
  onNavigateToTab,
}: DashboardViewProps) {
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * QUOTES.length));

  // Find today's day of week
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDate = new Date(currentSystemTime.split('T')[0]);
  const todayDayName = daysOfWeek[todayDate.getDay()]; // e.g. "Saturday" for 2026-06-06

  // Today's scheduled study slots
  const todaySlots = timetable.filter(slot => slot.day === todayDayName);
  const totalScheduledHours = todaySlots.reduce((sum, slot) => sum + slot.hours, 0);

  // Today's tasks state metrics
  const completedTasks = tasks.filter(t => t.completed);
  const completionPercentage = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  // Filter out soon exams (next 10 days)
  const urgentExams = exams
    .map(ex => {
      const days = getDaysRemaining(ex.examDate, currentSystemTime);
      const sub = subjects.find(s => s.id === ex.subjectId);
      return { ...ex, daysRemaining: days, color: sub?.color || '#3B82F6' };
    })
    .filter(ex => ex.daysRemaining <= 14)
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  const rotateQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Visual greeting line */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
        <div>
          <span className="text-[9px] uppercase tracking-wider font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">Console</span>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 mt-1.5">Study Dashboard Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5 font-mono">Continuous schedule analysis active for {todayDayName}.</p>
        </div>
        <div className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-1.5 font-mono">
          Current Date: <span className="text-slate-900 font-semibold">2026-06-06</span>
        </div>
      </div>

      {/* Main Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: Study tracker list and Upcoming exams */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Today's Schedule Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="p-1.5 bg-slate-50 rounded-lg border border-slate-200/50">
                  <Clock className="h-4 w-4 text-slate-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm tracking-tight">Today's Allocation Schedule</h3>
                  <p className="text-[11px] text-slate-400 font-mono">Distributed study hours for {todayDayName}</p>
                </div>
              </div>
              <button
                onClick={() => onNavigateToTab('calendar')}
                className="text-[11px] font-medium text-slate-600 hover:text-slate-900 border border-slate-200 px-2.5 py-1 rounded-lg hover:bg-slate-50 transition"
              >
                View Full Week
              </button>
            </div>

            {todaySlots.length === 0 ? (
              <div className="py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <p className="text-xs text-slate-400 italic">No scheduled reviews for today.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {todaySlots.map((slot) => {
                  const sub = subjects.find(s => s.id === slot.subjectId);
                  return (
                    <div
                      key={slot.id}
                      className="p-4 border border-slate-100 border-l-4 rounded-xl bg-slate-50/50 flex flex-col justify-between hover:border-slate-200 transition"
                      style={{ borderLeftColor: sub?.color || '#cbd5e1' }}
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <h4 className="text-xs font-bold text-slate-800 leading-tight">{slot.subjectName}</h4>
                          <span className="text-[9.5px] font-mono bg-white px-1.5 py-0.5 border border-slate-200 rounded text-slate-600 shrink-0 select-none">
                            {slot.hours}h
                          </span>
                        </div>
                        {slot.topics && slot.topics.length > 0 && (
                          <div className="space-y-1 pt-1.5 border-t border-slate-150">
                            <span className="text-[8.5px] uppercase font-mono text-slate-400 block">Chapters focus:</span>
                            {slot.topics.map((tp, idx) => (
                              <p key={idx} className="text-[10px] text-slate-600 leading-snug">• {tp}</p>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 mt-2 border-t border-slate-150/40 flex justify-between items-center text-[8.5px] font-mono text-slate-400">
                        <span>Prio Score: {slot.priorityScore}</span>
                        <span>Topic Target</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Today's Tasks & Urgent Exams overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Checklist items summary */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">Today's Checkpoints</h4>
                  <span className="text-[9px] bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full font-mono text-slate-600">
                    {completedTasks.length} / {tasks.length} Done
                  </span>
                </div>

                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {tasks.slice(0, 3).map((task) => (
                    <div key={task.id} className="flex items-start space-x-2 p-2 bg-slate-50/50 rounded-lg">
                      <span className={`block h-1.5 w-1.5 rounded-full shrink-0 mt-1.5 ${task.completed ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                      <p className={`text-xs text-slate-700 leading-relaxed ${task.completed ? 'line-through text-slate-400' : 'font-medium'}`}>
                        {task.title}
                      </p>
                    </div>
                  ))}

                  {tasks.length === 0 && (
                    <p className="text-xs text-slate-400 italic text-center py-6">No checkpoints recorded for today.</p>
                  )}
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('progress')}
                className="w-full text-center text-xs font-medium text-slate-700 hover:bg-slate-950 hover:text-white hover:border-slate-950 border border-slate-200 rounded-xl py-2 transition mt-4 cursor-pointer"
              >
                Open Study Tracker
              </button>
            </div>

            {/* Urgent Exams list */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-3">Approaching Exams</h4>
                
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {urgentExams.map((ex) => (
                    <div key={ex.id} className="p-2 rounded-lg bg-slate-50/55 flex items-center justify-between border border-slate-100">
                      <div className="flex items-center space-x-2">
                        <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: ex.color }} />
                        <span className="text-xs font-semibold text-slate-800 line-clamp-1">{ex.subjectName}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[8.5px] font-mono leading-none ${
                        ex.daysRemaining <= 7 ? 'bg-rose-50 text-rose-600 font-bold' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {ex.daysRemaining}d left
                      </span>
                    </div>
                  ))}

                  {urgentExams.length === 0 && (
                    <p className="text-xs text-slate-400 italic text-center py-6">No exams scheduled within 14 days.</p>
                  )}
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('calendar')}
                className="w-full text-center text-xs font-medium text-slate-700 hover:bg-slate-50 border border-slate-200 rounded-xl py-2 transition mt-4 cursor-pointer"
              >
                Set Schedules / Exams
              </button>
            </div>

          </div>
        </div>

        {/* Right column: Interactive system notifications and motivational quotes */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Notifications logs panel */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono">Alarms & Warnings</h4>
              {notifications.length > 0 && (
                <button
                  onClick={onClearNotifications}
                  className="text-[9.5px] text-slate-400 hover:text-slate-600 font-bold"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="p-3 rounded-xl border border-slate-200/60 bg-slate-50 flex items-start space-x-2 text-slate-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-slate-550" />
                  <div>
                    <p className="text-[11px] leading-relaxed font-normal">{notif.message}</p>
                    <span className="text-[8px] text-slate-400 block mt-0.5 font-mono">{notif.timestamp}</span>
                  </div>
                </div>
              ))}

              {notifications.length === 0 && (
                <div className="py-6 text-center bg-slate-50 border border-dashed border-slate-200/60 rounded-xl">
                  <Bell className="h-4 w-4 text-slate-350 mx-auto mb-1 opacity-70" />
                  <p className="text-[10px] text-slate-400 font-mono">All alarms normal.</p>
                </div>
              )}
            </div>
          </div>

          {/* Inspirational quotes card */}
          <div className="bg-slate-950 text-white p-5 rounded-2xl flex flex-col justify-between min-h-40 relative overflow-hidden">
            <div className="absolute right-0 bottom-0 text-slate-800 pointer-events-none translate-x-4 translate-y-4">
              <Quote className="h-16 w-16 opacity-10" />
            </div>

            <div className="space-y-3 relative z-10">
              <p className="text-xs italic leading-relaxed text-slate-200">
                "{QUOTES[quoteIndex].text}"
              </p>
              <h5 className="text-[9px] uppercase font-mono font-bold tracking-widest text-[#94a3b8]">
                — {QUOTES[quoteIndex].author}
              </h5>
            </div>

            <button
              onClick={rotateQuote}
              className="text-[9px] text-slate-400 hover:text-white font-medium flex items-center justify-end space-x-1 mt-4 self-end transition relative z-10 cursor-pointer"
            >
              <span>Next Quote</span>
              <ThumbsUp className="h-3 w-3" />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
