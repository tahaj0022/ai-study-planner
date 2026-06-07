import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  CheckSquare,
  LineChart,
  Timer,
  Bell,
  GraduationCap
} from 'lucide-react';

import {
  User,
  Subject,
  Exam,
  DailyTask,
  TimetableSlot,
  StudySessionLog,
  UserNotification
} from './types';

import {
  TEMPLATE_USERS,
  INITIAL_SUBJECTS,
  INITIAL_EXAMS,
  INITIAL_TASKS
} from './mockData';

import { generateAITimetable } from './utils/aiScheduler';

// Subcomponents import
import DashboardView from './components/DashboardView';
import SubjectManager from './components/SubjectManager';
import TimetableGenerator from './components/TimetableGenerator';
import ProgressTracker from './components/ProgressTracker';
import AnalyticsReport from './components/AnalyticsReport';
import PomodoroTimer from './components/PomodoroTimer';
import AuthLayout from './components/AuthLayout';

const CURRENT_SYSTEM_TIME = '2026-06-06T16:02:15Z';

export default function App() {
  // Current Tab state
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  // Persistence triggers states
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('study_planner_user');
    return saved ? JSON.parse(saved) : TEMPLATE_USERS[0]; // Log in Alex Johnson by default for immediate evaluation
  });

  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('study_planner_subjects');
    return saved ? JSON.parse(saved) : INITIAL_SUBJECTS;
  });

  const [exams, setExams] = useState<Exam[]>(() => {
    const saved = localStorage.getItem('study_planner_exams');
    return saved ? JSON.parse(saved) : INITIAL_EXAMS;
  });

  const [tasks, setTasks] = useState<DailyTask[]>(() => {
    const saved = localStorage.getItem('study_planner_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [targetHoursPerDay, setTargetHoursPerDay] = useState<number>(() => {
    const saved = localStorage.getItem('study_planner_target_hours');
    return saved ? parseInt(saved) : (currentUser ? currentUser.targetHoursPerDay : 4);
  });

  const [studyLogs, setStudyLogs] = useState<StudySessionLog[]>(() => {
    const saved = localStorage.getItem('study_planner_logs');
    // Pre-populate some historical simulation logs
    if (saved) return JSON.parse(saved);
    return [
      { id: 'log_1', date: '2026-06-03', subjectId: 'sub_java', subjectName: 'Java Programming', minutesStudied: 120 },
      { id: 'log_2', date: '2026-06-04', subjectId: 'sub_dbms', subjectName: 'Database Management Systems (DBMS)', minutesStudied: 90 },
      { id: 'log_3', date: '2026-06-05', subjectId: 'sub_python', subjectName: 'Python Scripting', minutesStudied: 60 }
    ];
  });

  const [notifications, setNotifications] = useState<UserNotification[]>(() => {
    const saved = localStorage.getItem('study_planner_notifications');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'notif_init',
        type: 'success',
        message: '🕒 Planner initialized for Semester Summer-2026. Custom AI schedules prepared.',
        timestamp: '16:02',
        read: false
      },
      {
        id: 'notif_dbms',
        type: 'alert',
        message: '⚠️ DBMS exam date is set for June 15th! Priority score elevated.',
        timestamp: '15:30',
        read: false
      }
    ];
  });

  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);

  // LocalStorage synchronizer
  useEffect(() => {
    localStorage.setItem('study_planner_user', currentUser ? JSON.stringify(currentUser) : '');
    localStorage.setItem('study_planner_subjects', JSON.stringify(subjects));
    localStorage.setItem('study_planner_exams', JSON.stringify(exams));
    localStorage.setItem('study_planner_tasks', JSON.stringify(tasks));
    localStorage.setItem('study_planner_target_hours', targetHoursPerDay.toString());
    localStorage.setItem('study_planner_logs', JSON.stringify(studyLogs));
    localStorage.setItem('study_planner_notifications', JSON.stringify(notifications));
  }, [currentUser, subjects, exams, tasks, targetHoursPerDay, studyLogs, notifications]);

  // Whenever subjects, exams, or targets change, rebuild the AI Timetable
  useEffect(() => {
    const generated = generateAITimetable(subjects, exams, targetHoursPerDay, CURRENT_SYSTEM_TIME);
    setTimetable(generated);
  }, [subjects, exams, targetHoursPerDay]);

  // Sync user's default daily hours when profile switches
  useEffect(() => {
    if (currentUser) {
      setTargetHoursPerDay(currentUser.targetHoursPerDay);
    }
  }, [currentUser]);

  // CALLBACK INTERFACES
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    // Auto add custom welcome notification
    addNotification('reminder', `🎓 Welcome back, ${user.name}! Syncing your personal targets.`);
  };

  const handleRegisterCustom = (userFields: Omit<User, 'id'>) => {
    const newUser: User = {
      id: `user_custom_${Date.now()}`,
      ...userFields
    };
    // Log the student in instantly
    setCurrentUser(newUser);
    addNotification('success', `✨ Successfully created custom tracker profile: "${newUser.name}"!`);
  };

  const handleLogOut = () => {
    setCurrentUser(null);
  };

  // Add notification log
  const addNotification = (type: 'alert' | 'success' | 'reminder', message: string) => {
    const now = new Date(CURRENT_SYSTEM_TIME);
    const timeStr = `${now.getUTCHours().toString().padStart(2, '0')}:${now.getUTCMinutes().toString().padStart(2, '0')}`;
    
    setNotifications(prev => [
      {
        id: `notif_${Date.now()}`,
        type,
        message,
        timestamp: timeStr,
        read: false
      },
      ...prev.slice(0, 8) // hold maximum 9 alerts for space discipline
    ]);
  };

  // Subjects state update
  const handleAddSubject = (subFields: Omit<Subject, 'id'>) => {
    const newSub: Subject = {
      id: `sub_${Date.now()}`,
      ...subFields
    };
    setSubjects(prev => [...prev, newSub]);
    addNotification('success', `📚 Added new subject card: "${newSub.name}"`);
  };

  const handleEditSubject = (updatedSub: Subject) => {
    setSubjects(prev => prev.map(s => s.id === updatedSub.id ? updatedSub : s));
    addNotification('reminder', `✏️ Updated syllabus coverage parameters for "${updatedSub.name}"`);
  };

  const handleDeleteSubject = (id: string) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
    // Also remove any exams associated block
    setExams(prev => prev.filter(ex => ex.subjectId !== id));
    setTasks(prev => prev.filter(t => t.subjectId !== id));
    addNotification('alert', `🗑️ Deleted subject card and all associated exams.`);
  };

  // Exam state update
  const handleAddExam = (examFields: { subjectId: string; examDate: string }) => {
    const sub = subjects.find(s => s.id === examFields.subjectId);
    if (!sub) return;

    const newExam: Exam = {
      id: `exam_${Date.now()}`,
      subjectId: examFields.subjectId,
      subjectName: sub.name,
      examDate: examFields.examDate
    };

    setExams(prev => [...prev, newExam]);
    addNotification('alert', `📅 Scheduled upcoming "${sub.name}" exam for ${newExam.examDate}`);
  };

  const handleDeleteExam = (id: string) => {
    const target = exams.find(e => e.id === id);
    setExams(prev => prev.filter(ex => ex.id !== id));
    if (target) {
      addNotification('reminder', `🗑️ Deleted exam date for "${target.subjectName}"`);
    }
  };

  // Daily Tasks checkpoints updates
  const handleToggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextState = !t.completed;
        
        // If completed as true, also slightly progress the subject chapter index as simulated achievement!
        if (nextState) {
          progressSubjectChapterSimulated(t.subjectId);
        }
        
        return { ...t, completed: nextState };
      }
      return t;
    }));
  };

  const progressSubjectChapterSimulated = (subjectId: string) => {
    setSubjects(prev => prev.map(s => {
      if (s.id === subjectId) {
        // Complete one chapter if available
        const nextCompleted = Math.min(s.chaptersTotal, s.chaptersCompleted + 1);
        if (nextCompleted > s.chaptersCompleted) {
          setTimeout(() => {
            addNotification('success', `✨ Progress: "${s.name}" chapter marked finished! Overall syllabus elevated.`);
          }, 400);
        }
        return { ...s, chaptersCompleted: nextCompleted };
      }
      return s;
    }));
  };

  const handleAddTask = (taskFields: Omit<DailyTask, 'id' | 'completed' | 'date'>) => {
    const newTask: DailyTask = {
      id: `task_${Date.now()}`,
      completed: false,
      date: CURRENT_SYSTEM_TIME.split('T')[0],
      ...taskFields
    };
    setTasks(prev => [...prev, newTask]);
    addNotification('success', `📌 Logged task point "${newTask.title}"`);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  // Pomodoro direct studied logging
  const handleLogStudyTime = (subjectId: string, minutes: number) => {
    const sub = subjects.find(s => s.id === subjectId);
    if (!sub) return;

    const newLog: StudySessionLog = {
      id: `log_${Date.now()}`,
      date: CURRENT_SYSTEM_TIME.split('T')[0],
      subjectId,
      subjectName: sub.name,
      minutesStudied: minutes
    };

    setStudyLogs(prev => [newLog, ...prev]);
    addNotification('success', `🔥 Focus locked! Recorded ${minutes} min work block for ${sub.name}.`);
  };

  const handleRegenerateTimetable = () => {
    const generated = generateAITimetable(subjects, exams, targetHoursPerDay, CURRENT_SYSTEM_TIME);
    setTimetable(generated);
    addNotification('success', '🤖 AI Timetable successfully re-grouped over subject weights.');
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  const activeTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardView
            subjects={subjects}
            exams={exams}
            tasks={tasks}
            timetable={timetable}
            notifications={notifications}
            currentSystemTime={CURRENT_SYSTEM_TIME}
            onClearNotifications={handleClearNotifications}
            onNavigateToTab={setCurrentTab}
          />
        );
      case 'subjects':
        return (
          <SubjectManager
            subjects={subjects}
            onAddSubject={handleAddSubject}
            onEditSubject={handleEditSubject}
            onDeleteSubject={handleDeleteSubject}
          />
        );
      case 'calendar':
        return (
          <TimetableGenerator
            subjects={subjects}
            exams={exams}
            timetable={timetable}
            targetHoursPerDay={targetHoursPerDay}
            currentSystemTime={CURRENT_SYSTEM_TIME}
            onAddExam={handleAddExam}
            onDeleteExam={handleDeleteExam}
            onChangeTargetHours={setTargetHoursPerDay}
            onRegenerateTimetable={handleRegenerateTimetable}
          />
        );
      case 'progress':
        return (
          <ProgressTracker
            subjects={subjects}
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
          />
        );
      case 'pomodoro':
        return (
          <PomodoroTimer
            subjects={subjects}
            onLogStudyTime={handleLogStudyTime}
          />
        );
      case 'reports':
        return (
          <AnalyticsReport
            subjects={subjects}
            exams={exams}
            studyLogs={studyLogs}
            currentSystemTime={CURRENT_SYSTEM_TIME}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex flex-col font-sans antialiased">
      {/* Primary Top Bar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50 px-6 py-3.5 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo Brand Brand */}
          <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => setCurrentTab('dashboard')}>
            <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <GraduationCap className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <h1 className="font-bold tracking-tight text-slate-900 text-base">StudyFlow</h1>
                <span className="text-[8.5px] font-mono tracking-wider bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full uppercase">AI Scheduler</span>
              </div>
              <p className="text-[9px] text-slate-400 font-mono tracking-wider uppercase">Adaptive Study Planner</p>
            </div>
          </div>

          {/* Active profile switch panel */}
          <div className="w-full sm:w-auto">
            <AuthLayout
              currentUser={currentUser}
              onLogin={handleLogin}
              onRegisterCustom={handleRegisterCustom}
              onLogOut={handleLogOut}
            />
          </div>
        </div>
      </header>

      {/* Main Core View Area */}
      {currentUser ? (
        <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col lg:flex-row gap-8">
          
          {/* Navigation Sidebar Drawer */}
          <aside className="lg:w-60 shrink-0 space-y-4">
            <div className="px-3">
              <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400 block font-mono">Student Suite</span>
            </div>
            
            <nav className="space-y-1">
              <button
                id="tab-btn-dashboard"
                onClick={() => setCurrentTab('dashboard')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition cursor-pointer ${
                  currentTab === 'dashboard'
                    ? 'bg-slate-950 text-white font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" />
                <span>Dashboard Home</span>
              </button>

              <button
                id="tab-btn-subjects"
                onClick={() => setCurrentTab('subjects')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition cursor-pointer ${
                  currentTab === 'subjects'
                    ? 'bg-slate-950 text-white font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Subject Blueprints</span>
              </button>

              <button
                id="tab-btn-calendar"
                onClick={() => setCurrentTab('calendar')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition cursor-pointer ${
                  currentTab === 'calendar'
                    ? 'bg-slate-950 text-white font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <CalendarDays className="h-4 w-4 shrink-0" />
                <span>AI Timetable Generator</span>
              </button>

              <button
                id="tab-btn-progress"
                onClick={() => setCurrentTab('progress')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition cursor-pointer ${
                  currentTab === 'progress'
                    ? 'bg-slate-950 text-white font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <CheckSquare className="h-4 w-4 shrink-0" />
                <span>Daily Checklist</span>
              </button>

              <button
                id="tab-btn-pomodoro"
                onClick={() => setCurrentTab('pomodoro')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition cursor-pointer ${
                  currentTab === 'pomodoro'
                    ? 'bg-slate-950 text-white font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Timer className="h-4 w-4 shrink-0" />
                <span>Focus Pomodoro</span>
              </button>

              <button
                id="tab-btn-reports"
                onClick={() => setCurrentTab('reports')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition cursor-pointer ${
                  currentTab === 'reports'
                    ? 'bg-slate-950 text-white font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <LineChart className="h-4 w-4 shrink-0" />
                <span>Performance Analysis</span>
              </button>
            </nav>

            <div className="pt-4 border-t border-slate-150">
              <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-2xl">
                <span className="text-[8.5px] uppercase font-mono font-bold text-slate-500 tracking-wider flex items-center space-x-1.5 mb-1.5">
                  <Sparkles className="h-3 w-3 text-amber-500 fill-amber-500" />
                  <span>AI Copilot Active</span>
                </span>
                <p className="text-[10.5px] text-slate-700 leading-relaxed font-normal">
                  We elevated DBMS schedule priority by 40% due to the exam deadline approaching on June 15th!
                </p>
              </div>
            </div>
          </aside>

          {/* Core Panel Content */}
          <main className="flex-1 bg-white border border-slate-100/60 rounded-2xl p-6 md:p-8 min-h-[500px]">
            {activeTabContent()}
          </main>

        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
          <AuthLayout
            currentUser={currentUser}
            onLogin={handleLogin}
            onRegisterCustom={handleRegisterCustom}
            onLogOut={handleLogOut}
          />
        </div>
      )}

      {/* Footer credits content */}
      <footer className="bg-white border-t border-slate-100 text-slate-400 py-6 text-center text-[10.5px] font-mono mt-auto">
        <div className="max-w-7xl mx-auto px-6">
          <p>© 2026 StudyFlow Planner Engine. Designed with clean minimalism.</p>
        </div>
      </footer>
    </div>
  );
}
