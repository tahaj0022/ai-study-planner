import React, { useState } from 'react';
import { Calendar, Brain, Trash2, Clock, Info, HelpCircle, ChevronRight, CheckCircle, Sparkles, Filter } from 'lucide-react';
import { Subject, Exam, TimetableSlot } from '../types';
import { getDaysRemaining, generateAITimetable } from '../utils/aiScheduler';

interface TimetableGeneratorProps {
  subjects: Subject[];
  exams: Exam[];
  timetable: TimetableSlot[];
  targetHoursPerDay: number;
  currentSystemTime: string;
  onAddExam: (exam: { subjectId: string; examDate: string }) => void;
  onDeleteExam: (examId: string) => void;
  onChangeTargetHours: (hours: number) => void;
  onRegenerateTimetable: () => void;
}

export default function TimetableGenerator({
  subjects,
  exams,
  timetable,
  targetHoursPerDay,
  currentSystemTime,
  onAddExam,
  onDeleteExam,
  onChangeTargetHours,
  onRegenerateTimetable,
}: TimetableGeneratorProps) {
  // Exam input states
  const [selectedSubId, setSelectedSubId] = useState('');
  const [examDate, setExamDate] = useState('2026-06-20');
  const [showFormulaInfo, setShowFormulaInfo] = useState(true);
  const [selectedDayFilter, setSelectedDayFilter] = useState<string>('All');

  // Days list for scheduling
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleAddExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubId || !examDate) return;

    onAddExam({
      subjectId: selectedSubId,
      examDate,
    });

    // Reset Form
    setSelectedSubId('');
  };

  // Group slots by day
  const slotsByDay = daysOfWeek.reduce((acc, day) => {
    acc[day] = timetable.filter((slot) => slot.day === day);
    return acc;
  }, {} as Record<string, TimetableSlot[]>);

  return (
    <div className="space-y-8">
      {/* Upper Grid: Setup Exams and Scheduler Knobs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Card: Exam Setup Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200/70 p-5 rounded-2xl">
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-1 px-1.5 bg-slate-50 border border-slate-200 rounded-lg">
              <Calendar className="h-4 w-4 text-slate-800" />
            </div>
            <div>
              <h3 className="font-bold text-slate-950 text-[14px]">Exam Deadlines</h3>
              <p className="text-[10px] font-mono text-slate-400">Record upcoming exam schedules</p>
            </div>
          </div>

          <form id="add-exam-form" onSubmit={handleAddExamSubmit} className="space-y-4 mb-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Select Subject</label>
                <select
                  id="select-exam-subject"
                  value={selectedSubId}
                  onChange={(e) => setSelectedSubId(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2 bg-white"
                  required
                >
                  <option value="">-- Choose Subject --</option>
                  {subjects.map((sub) => {
                    const hasExam = exams.some((ex) => ex.subjectId === sub.id);
                    return (
                      <option key={sub.id} value={sub.id} disabled={hasExam}>
                        {sub.name} {hasExam ? '(Exam set)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Exam Date</label>
                <input
                  id="input-exam-date"
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full text-xs font-mono border border-slate-200 rounded-xl p-2 focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              id="submit-add-exam"
              type="submit"
              disabled={!selectedSubId}
              className="w-full bg-slate-950 text-white hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 font-semibold text-xs py-2 rounded-xl transition cursor-pointer"
            >
              Add Exam Deadline
            </button>
          </form>

          {/* Current Exams list */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-1 font-mono">Upcoming Exam Deadlines</span>
            
            {exams.map((ex) => {
              const sub = subjects.find((s) => s.id === ex.subjectId);
              const daysRemaining = getDaysRemaining(ex.examDate, currentSystemTime);
              const isUrgent = daysRemaining <= 7;

              return (
                <div
                  key={ex.id}
                  className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/50 rounded-xl"
                >
                  <div className="flex items-center space-x-2.5">
                    <div
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: sub?.color || '#cbd5e1' }}
                    />
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800 line-clamp-1">{ex.subjectName}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">Date: {ex.examDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-0.5 text-[9.5px] font-mono rounded ${
                      isUrgent ? 'bg-red-50 text-red-650' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {daysRemaining === 0.5 ? 'Today' : `${daysRemaining}d left`}
                    </span>
                    <button
                      onClick={() => onDeleteExam(ex.id)}
                      className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition cursor-pointer"
                      title="Remove exam schedule"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {exams.length === 0 && (
              <p className="text-[10px] text-slate-400 font-mono text-center py-4">No exams registered yet.</p>
            )}
          </div>
        </div>

        {/* Right Card: AI Timetable Engine Variables */}
        <div className="lg:col-span-7 bg-white border border-slate-200/70 p-5 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1 px-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <Brain className="h-4 w-4 text-slate-800" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-950 text-[14px]">AI Scheduler Controller</h3>
                  <p className="text-[10px] font-mono text-slate-400">Tune allocations & re-run model parameters</p>
                </div>
              </div>
              <button
                id="btn-toggle-formula-info"
                onClick={() => setShowFormulaInfo(!showFormulaInfo)}
                className="p-1 text-slate-405 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
            </div>

            {/* Formula explanation block */}
            {showFormulaInfo && (
              <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl">
                <h4 className="text-[10.5px] font-bold text-slate-800 flex items-center space-x-1 uppercase tracking-wider font-mono">
                  <span>🧠 Priority Score Formula</span>
                </h4>
                <p className="text-[11px] text-slate-500 leading-normal mt-1 font-mono">
                  Calculates index using curriculum difficulty, weakness profile, and time left to exam.
                </p>
                <div className="my-2 p-1.5 px-4 bg-white rounded-lg border border-slate-200 text-center font-mono text-[11px] text-slate-900 font-bold">
                  Priority = (Difficulty Score × Weakness Score) / Days Remaining
                </div>
                <div className="text-[9.5px] text-slate-400 space-y-0.5 font-mono">
                  <p>• Difficulty: Hard = 3, Medium = 2, Easy = 1</p>
                  <p>• Weakness: Weak = 1.5, Neutral = 1.0, Strong = 0.5</p>
                </div>
              </div>
            )}

            {/* Allocation Knobs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] font-medium text-slate-700">Target Study Hours</span>
                  <span className="text-[10px] font-bold text-slate-900 font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded">{targetHoursPerDay} hrs</span>
                </div>
                <input
                  id="target-hours-slider"
                  type="range"
                  min="2"
                  max="10"
                  step="1"
                  value={targetHoursPerDay}
                  onChange={(e) => onChangeTargetHours(parseInt(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
                <span className="text-[9px] text-slate-400 font-mono block mt-1">Saturdays +25% | Sundays -25%</span>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-medium text-slate-700 block">Total Weekly Target</span>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">Adjust schedules dynamically</p>
                </div>
                <span className="text-xs font-bold text-slate-900 font-mono">{targetHoursPerDay * 7} total hours / week</span>
              </div>
            </div>
          </div>

          <button
            id="btn-re-run-ai-schedule"
            onClick={onRegenerateTimetable}
            className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center space-x-2 mt-4 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>Generate Optimized AI Timetable</span>
          </button>
        </div>
      </div>

      {/* RENDER MASTER TIMETABLE */}
      <div>
        {/* Timetable Header + Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4.5">
          <div>
            <h3 className="text-base font-bold text-slate-905 font-mono">My Curriculum Schedule</h3>
            <p className="text-[11px] text-slate-400 mt-0.5 font-mono">Allocated study blocks based on prioritize equations.</p>
          </div>

          {/* Day Selector Ribbon */}
          <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto pb-1 shrink-0">
            <Filter className="h-3.5 w-3.5 text-slate-405 shrink-0" />
            <button
              onClick={() => setSelectedDayFilter('All')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg shrink-0 transition cursor-pointer ${
                selectedDayFilter === 'All' ? 'bg-slate-950 text-white font-semibold' : 'bg-slate-100 border border-slate-200/30 text-slate-650 hover:bg-slate-200'
              }`}
            >
              All Days
            </button>
            {daysOfWeek.map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDayFilter(day)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg shrink-0 transition cursor-pointer ${
                  selectedDayFilter === day ? 'bg-slate-950 text-white font-semibold' : 'bg-slate-100 border border-slate-200/30 text-slate-650 hover:bg-slate-200'
                }`}
              >
                {day.substring(0, 3)}
              </button>
            ))}
          </div>
        </div>

        {/* Timetable grid layout */}
        {timetable.length === 0 ? (
          <div className="border border-dashed border-slate-205 rounded-xl p-12 text-center bg-slate-50/40">
            <Brain className="h-7 w-7 text-slate-350 mx-auto mb-2 opacity-80" />
            <span className="block font-bold text-slate-800 text-xs font-mono">No timetables mapped</span>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Please add at least one subject to let the AI scheduler calculate weights and distribute hours.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {daysOfWeek
              .filter((day) => selectedDayFilter === 'All' || selectedDayFilter === day)
              .map((day) => {
                const daySlots = slotsByDay[day] || [];
                const totalDayHours = daySlots.reduce((sum, s) => sum + s.hours, 0);

                return (
                  <div
                    key={day}
                    className="bg-white border border-slate-200/60 rounded-xl p-4 hover:border-slate-400 transition flex flex-col justify-between"
                  >
                    <div>
                      {/* Day Header */}
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-3">
                        <span className="font-bold text-slate-950 text-[13px] font-mono">{day}</span>
                        <div className="flex items-center space-x-1 font-mono text-[10px] font-semibold text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-slate-405" />
                          <span>{totalDayHours} hrs</span>
                        </div>
                      </div>

                      {/* Day's Slots */}
                      <div className="space-y-2.5">
                        {daySlots.map((slot) => {
                          const subColor = subjects.find((s) => s.id === slot.subjectId)?.color || '#3B82F6';
                          
                          return (
                            <div
                              key={slot.id}
                              className="p-3 border-l-2 rounded-lg space-y-1.5 bg-slate-50 relative group transition hover:bg-slate-100/70"
                              style={{ borderLeftColor: subColor }}
                            >
                              <div className="flex justify-between items-start">
                                <h4 className="text-[11.5px] font-bold text-slate-800 line-clamp-1">{slot.subjectName}</h4>
                                <span className="text-[9px] font-bold font-mono px-1 py-0.2 bg-white border border-slate-200 rounded text-slate-500 shrink-0">
                                  {slot.hours} hr{slot.hours > 1 && 's'}
                                </span>
                              </div>

                              {/* Priority Info Indicator */}
                              <div className="flex items-center justify-between">
                                <span className="text-[8px] font-mono font-bold text-slate-400 uppercase">
                                  Weight score
                                </span>
                                <span className="text-[8.5px] font-mono font-medium text-slate-500">
                                  {slot.priorityScore} pt
                                </span>
                              </div>

                              {/* Target Topics to cover */}
                              {slot.topics && slot.topics.length > 0 && (
                                <div className="pt-1.5 border-t border-slate-200/50">
                                  <span className="text-[8px] uppercase font-bold tracking-widest text-slate-400 block mb-1 font-mono">Recommended Topics:</span>
                                    {slot.topics.slice(0, 3).map((tp, idx) => (
                                      <div key={idx} className="text-[9.5px] text-slate-500 leading-tight font-sans flex items-start space-x-1 mt-0.5">
                                        <ChevronRight className="h-2.5 w-2.5 text-slate-400 mt-0.5 shrink-0" />
                                        <span className="line-clamp-1">{tp}</span>
                                      </div>
                                    ))}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {daySlots.length === 0 && (
                          <div className="py-6 text-center bg-slate-50/50 rounded-lg border border-dashed border-slate-205">
                            <p className="text-[10px] text-slate-400 font-mono">Rest Day 🌟</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 text-[9px] text-slate-400 italic font-mono uppercase tracking-wider">
                      {totalDayHours >= 4 ? 'High intensity' : 'Balanced load'}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
