import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Clock, Coffee, Check, Award, Zap } from 'lucide-react';
import { Subject } from '../types';

interface PomodoroTimerProps {
  subjects: Subject[];
  onLogStudyTime: (subjectId: string, minutes: number) => void;
}

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

export default function PomodoroTimer({ subjects, onLogStudyTime }: PomodoroTimerProps) {
  const [mode, setMode] = useState<TimerMode>('work');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedSessionsCount, setCompletedSessionsCount] = useState<number>(0);
  
  // Custom durations (minutes)
  const durations: Record<TimerMode, number> = {
    work: 25,
    shortBreak: 5,
    longBreak: 15,
  };

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync selected subject if subjects list changes
  useEffect(() => {
    if (subjects.length > 0 && !selectedSubjectId) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [subjects, selectedSubjectId]);

  // Adjust seconds when mode changes or is reset
  useEffect(() => {
    resetTimer(mode);
  }, [mode]);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, secondsLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);

    if (mode === 'work') {
      const activeSub = subjects.find(s => s.id === selectedSubjectId);
      const focusMinutes = durations.work;
      
      // Log session
      if (selectedSubjectId) {
        onLogStudyTime(selectedSubjectId, focusMinutes);
      }
      setCompletedSessionsCount(prev => prev + 1);
      
      alert(`🎉 Excellent job focusing! Devoted ${focusMinutes} minutes to ${activeSub ? activeSub.name : 'your studies'}. Time for a short break!`);
      setMode('shortBreak');
    } else {
      alert(`💪 Break's over! Ready to dive back to your study goals? Let's go!`);
      setMode('work');
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = (newMode: TimerMode = mode) => {
    setIsRunning(false);
    setSecondsLeft(durations[newMode] * 60);
  };

  const selectMode = (newMode: TimerMode) => {
    setMode(newMode);
    resetTimer(newMode);
  };

  const formatTime = (totalSecs: number): string => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Percent completion calculation for circular visual
  const maxSeconds = durations[mode] * 60;
  const percentage = ((maxSeconds - secondsLeft) / maxSeconds) * 100;

  return (
    <div id="pomodoro-timer-card" className="bg-white border border-slate-250/65 rounded-2xl p-5 shadow-none">
      <div className="flex items-center justify-between mb-4.5">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg">
            <Clock className="h-4 w-4 text-slate-800" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-[14px]">Focus Pomodoro</h3>
            <p className="text-[10px] font-mono text-slate-400">Practice deep focus techniques</p>
          </div>
        </div>
        <div className="flex items-center space-x-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
          <Zap className="h-3 w-3 text-slate-500 fill-slate-300" />
          <span className="text-[10px] font-semibold text-slate-600 font-mono">{completedSessionsCount} Focused</span>
        </div>
      </div>

      {/* Mode selectors */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-50 rounded-xl mb-4.5 border border-slate-200">
        <button
          id="btn-mode-work"
          onClick={() => selectMode('work')}
          className={`py-1.5 text-[11px] font-medium rounded-lg transition flex items-center justify-center space-x-1 cursor-pointer ${
            mode === 'work'
              ? 'bg-slate-950 text-white font-semibold'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Award className="h-3 w-3" />
          <span>Study</span>
        </button>
        <button
          id="btn-mode-short"
          onClick={() => selectMode('shortBreak')}
          className={`py-1.5 text-[11px] font-medium rounded-lg transition flex items-center justify-center space-x-1 cursor-pointer ${
            mode === 'shortBreak'
              ? 'bg-slate-950 text-white font-semibold'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Coffee className="h-3 w-3" />
          <span>Short Break</span>
        </button>
        <button
          id="btn-mode-long"
          onClick={() => selectMode('longBreak')}
          className={`py-1.5 text-[11px] font-medium rounded-lg transition flex items-center justify-center space-x-1 cursor-pointer ${
            mode === 'longBreak'
              ? 'bg-slate-950 text-white font-semibold'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Coffee className="h-3 w-3" />
          <span>Long Break</span>
        </button>
      </div>

      <div className="flex flex-col items-center justify-center py-4">
        {/* Circular Ring styled timer */}
        <div className="relative w-40 h-40 flex items-center justify-center mb-5">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="70"
              className="stroke-slate-100 fill-none"
              strokeWidth="4"
            />
            <circle
              cx="80"
              cy="80"
              r="70"
              className="stroke-slate-950 fill-none transition-all duration-300"
              strokeWidth="5"
              strokeDasharray={2 * Math.PI * 70}
              strokeDashoffset={2 * Math.PI * 70 * (1 - percentage / 100)}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute text-center">
            <span className="text-3xl font-bold tracking-tight text-slate-900 font-mono">
              {formatTime(secondsLeft)}
            </span>
            <p className="text-[8px] uppercase font-bold tracking-widest text-slate-400 mt-0.5 font-mono">
              {mode === 'work' ? 'Focus Session' : 'Recharge'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-3 mb-5">
          <button
            id="btn-timer-reset"
            onClick={() => resetTimer()}
            className="p-2 border border-slate-200 rounded-full hover:bg-slate-50 text-slate-500 transition cursor-pointer"
            title="Reset timer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          
          <button
            id="btn-timer-toggle"
            onClick={toggleTimer}
            className={`px-6 py-2 rounded-full font-bold text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer ${
              isRunning 
                ? 'bg-slate-100 border border-slate-300 text-slate-800 hover:bg-slate-200' 
                : 'bg-slate-950 text-white hover:bg-slate-800'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Start Focus</span>
              </>
            )}
          </button>
        </div>

        {/* Target Study Subject selector */}
        {mode === 'work' && (
          <div className="w-full">
            <label className="block text-[11px] font-medium text-slate-500 mb-1.5 font-mono">
              Link Focus to Curriculum Track:
            </label>
            {subjects.length === 0 ? (
              <p className="text-[10px] text-slate-400 italic font-mono">No subjects added yet.</p>
            ) : (
              <select
                id="timer-subject-select"
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full text-xs font-medium text-slate-700 border border-slate-200 rounded-xl px-2.5 py-2 focus:outline-none bg-white"
              >
                {subjects.map((sub) => (
                   <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
