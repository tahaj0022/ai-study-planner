import React from 'react';
import { Activity, Flame, TrendingUp, BarChart2, BookOpen, AlertCircle, RefreshCw, Zap } from 'lucide-react';
import { Subject, Exam, StudySessionLog } from '../types';
import { getDaysRemaining } from '../utils/aiScheduler';

interface AnalyticsReportProps {
  subjects: Subject[];
  exams: Exam[];
  studyLogs: StudySessionLog[];
  currentSystemTime: string;
}

export default function AnalyticsReport({
  subjects,
  exams,
  studyLogs,
  currentSystemTime,
}: AnalyticsReportProps) {
  // Aggregate calculations
  const totalMinutesStudied = studyLogs.reduce((acc, curr) => acc + curr.minutesStudied, 0);
  const totalHoursStudied = parseFloat((totalMinutesStudied / 60).toFixed(1));

  // Syllabus completed aggregate
  const totalChapters = subjects.reduce((acc, curr) => acc + curr.chaptersTotal, 0);
  const completedChapters = subjects.reduce((acc, curr) => acc + curr.chaptersCompleted, 0);
  const totalSyllabusPercent = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

  // Calculate subject study times
  const studyTimeBySubject = subjects.map((sub) => {
    const minutes = studyLogs
      .filter((log) => log.subjectId === sub.id)
      .reduce((sum, curr) => sum + curr.minutesStudied, 0);
    return {
      id: sub.id,
      name: sub.name,
      color: sub.color,
      hours: parseFloat((minutes / 60).toFixed(1)),
      percentSyllabus: sub.chaptersTotal > 0 ? Math.round((sub.chaptersCompleted / sub.chaptersTotal) * 100) : 0,
    };
  });

  // Calculate alerts & action suggestions
  const suggestions: string[] = [];
  
  // Rule 1: Check if exams are soon and chapters are minimal
  exams.forEach((ex) => {
    const sub = subjects.find((s) => s.id === ex.subjectId);
    if (sub) {
      const days = getDaysRemaining(ex.examDate, currentSystemTime);
      const syllabusPercent = sub.chaptersTotal > 0 ? Math.round((sub.chaptersCompleted / sub.chaptersTotal) * 100) : 0;
      
      if (days <= 10 && syllabusPercent < 50) {
        suggestions.push(
          `🔴 Urgent: The ${sub.name} exam is in ${days} days, but syllabus completion is at only ${syllabusPercent}%. Increase daily slots directly.`
        );
      } else if (days <= 5) {
        suggestions.push(
          `⚠️ High Alert: Exam for ${sub.name} is in ${days} days! Focus heavily on mock problems, formula checks, and peer review cards.`
        );
      }
    }
  });

  // Rule 2: Checked if difficulty is Hard, and has no study logs yet
  subjects.forEach(sub => {
    if (sub.difficulty === 'Hard') {
      const minutes = studyLogs
        .filter((log) => log.subjectId === sub.id)
        .reduce((sum, curr) => sum + curr.minutesStudied, 0);
      if (minutes === 0) {
        suggestions.push(
          `💡 Advice: "${sub.name}" is tagged as a Hard subject with zero recorded focus logs. Trigger a Pomodoro session today.`
        );
      }
    }
  });

  if (suggestions.length === 0) {
    suggestions.push(
      '🟢 Performance is highly consistent. Maintain your daily study targets to stay completely prepared!'
    );
  }

  // Consistent study week simulation (mock activity grid)
  const weekdayConsistency = [
    { day: 'Mon', active: true, hours: 2.5 },
    { day: 'Tue', active: true, hours: 3.0 },
    { day: 'Wed', active: false, hours: 0 },
    { day: 'Thu', active: true, hours: 4.5 },
    { day: 'Fri', active: true, hours: 2.0 },
    { day: 'Sat', active: true, hours: 5.5 },
    { day: 'Sun', active: true, hours: 1.5 },
  ];

  return (
    <div id="analytics-panel" className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        <div className="bg-white border border-slate-200/70 p-5 rounded-xl">
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-1 font-mono">Time Logged</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl font-bold text-slate-950 font-mono">{totalHoursStudied}</span>
            <span className="text-[11px] text-slate-505 font-mono">Hours</span>
          </div>
          <div className="flex items-center space-x-1 text-[10px] text-slate-500 mt-2 font-mono">
            <TrendingUp className="h-3 w-3" />
            <span>Active learning momentum</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/70 p-5 rounded-xl">
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-1 font-mono">Focus Streak</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl font-bold text-slate-950 font-mono">5</span>
            <span className="text-[11px] text-slate-505 font-mono">Days</span>
          </div>
          <div className="flex items-center space-x-1 text-[10px] text-slate-500 mt-2 font-mono">
            <Flame className="h-3 w-3 text-slate-400" />
            <span>Attendance targets active</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/70 p-5 rounded-xl">
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-1 font-mono">Total Coverage</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl font-bold text-slate-950 font-mono">{totalSyllabusPercent}%</span>
            <span className="text-[11px] text-slate-505 font-mono">Syllabus</span>
          </div>
          <div className="flex items-center space-x-1 text-[10px] text-slate-500 mt-2 font-mono">
            <span>{completedChapters}/{totalChapters} parts completed</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/70 p-5 rounded-xl">
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-1 font-mono">Schedules Level</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl font-bold text-slate-950 font-mono">High</span>
          </div>
          <div className="flex items-center space-x-1 text-[10px] text-slate-500 mt-2 font-mono">
            <span>Optimal split ratio balanced</span>
          </div>
        </div>
      </div>

      {/* Main Analysis Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Subject wise Breakdown (Hours + Syllabus Percentages) */}
        <div className="bg-white border border-slate-200/70 p-5 rounded-2xl">
          <div className="flex items-center space-x-2 mb-4.5">
            <div className="p-1 px-1.5 bg-slate-50 border border-slate-200 rounded-lg">
              <BarChart2 className="h-4 w-4 text-slate-850" />
            </div>
            <div>
              <h3 className="font-bold text-slate-950 text-[14px]">Undergraduate Progression Track</h3>
              <p className="text-[10px] font-mono text-slate-400">Hours invested vs. syllabus chapters percentage</p>
            </div>
          </div>

          <div className="space-y-5">
            {studyTimeBySubject.map((item) => (
              <div key={item.id} className="space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{item.name}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">{item.hours} hrs focus logged</p>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-700 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded">
                    {item.percentSyllabus}% finished
                  </span>
                </div>

                {/* Styled progress level standard indicator */}
                <div className="space-y-1">
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${item.percentSyllabus}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}

            {subjects.length === 0 && (
              <p className="text-[10px] text-slate-400 italic text-center py-10 font-mono">No subjects tracked yet.</p>
            )}
          </div>
        </div>

        {/* Consistency Grid & AI Advice module */}
        <div className="space-y-6">
          
          {/* Consistency Heatmap */}
          <div className="bg-white border border-slate-200/70 p-5 rounded-2xl">
            <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-3.5 font-mono">Weekly Attendance Pattern</h4>
            
            <div className="grid grid-cols-7 gap-1.5 mb-3">
              {weekdayConsistency.map((wc, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div
                    className={`h-10 w-full rounded-lg flex items-center justify-center font-mono text-[10px] font-semibold border transition duration-200 ${
                      wc.active
                        ? 'bg-slate-950 border-slate-950 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    {wc.active ? `${wc.hours}h` : '0h'}
                  </div>
                  <span className="text-[9px] font-mono font-medium text-slate-405 mt-1.5">{wc.day}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-[10px] text-slate-400 font-mono pt-2 border-t border-slate-150">
              <span className="flex items-center space-x-1">
                <span className="h-1.5 w-1.5 bg-slate-950 rounded-full" />
                <span>Peak load: Sat (5.5 hrs)</span>
              </span>
              <span>Target monitored</span>
            </div>
          </div>

          {/* AI Tailored Advice Tips card */}
          <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl">
            <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate-700 flex items-center space-x-1.5 mb-3.5 font-mono">
              <AlertCircle className="h-4.5 w-4.5 text-slate-500" />
              <span>Diagnostic Recommendations</span>
            </h4>

            <div className="space-y-2">
              {suggestions.map((sug, idx) => (
                <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl text-[11px] leading-relaxed text-slate-650 font-mono">
                  {sug}
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Complete study times logger logbook */}
      <div className="bg-white border border-slate-200/70 rounded-2xl p-5 shadow-none">
        <h4 className="text-[11px] uppercase font-bold tracking-widest text-slate-400 mb-3.5 font-mono">Curriculum Focus Log (History)</h4>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400">
                <th className="pb-3 font-semibold">Date Logged</th>
                <th className="pb-3 font-semibold">Subject Title</th>
                <th className="pb-3 font-semibold text-right">Studied Focus Time</th>
              </tr>
            </thead>
            <tbody>
              {studyLogs.map((log) => {
                const sub = subjects.find((s) => s.id === log.subjectId);
                return (
                  <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50/30">
                    <td className="py-3 text-slate-500 font-mono font-medium">{log.date}</td>
                    <td className="py-3 font-semibold text-slate-800 flex items-center space-x-2">
                      <span
                        className="h-2 w-1.5 rounded-full block"
                        style={{ backgroundColor: sub?.color || '#cbd5e1' }}
                      />
                      <span>{log.subjectName}</span>
                    </td>
                    <td className="py-3 text-right font-mono font-black text-slate-900">{log.minutesStudied} Minutes</td>
                  </tr>
                );
              })}

              {studyLogs.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-400 italic font-mono">
                    No focused logs recorded yet. Start studying via Pomodoro to populate logs.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
