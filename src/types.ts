export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';
export type WeaknessLevel = 'Strong' | 'Neutral' | 'Weak';

export interface User {
  id: string;
  name: string;
  email: string;
  targetHoursPerDay: number;
}

export interface Subject {
  id: string;
  name: string;
  difficulty: DifficultyLevel; // Hard = 3, Medium = 2, Easy = 1
  weakness: WeaknessLevel;     // Weak = 1.5, Neutral = 1.0, Strong = 0.5
  color: string;
  chaptersTotal: number;
  chaptersCompleted: number;
}

export interface Exam {
  id: string;
  subjectId: string;
  subjectName: string;
  examDate: string; // ISO date string (YYYY-MM-DD)
}

export interface DailyTask {
  id: string;
  subjectId: string;
  subjectName: string;
  title: string;
  completed: boolean;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
}

export interface TimetableSlot {
  id: string;
  day: string; // 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
  subjectId: string;
  subjectName: string;
  hours: number;
  priorityScore: number;
  topics: string[];
}

export interface StudySessionLog {
  id: string;
  date: string; // YYYY-MM-DD
  subjectId: string;
  subjectName: string;
  minutesStudied: number;
}

export interface UserNotification {
  id: string;
  type: 'alert' | 'success' | 'reminder';
  message: string;
  timestamp: string;
  read: boolean;
}
