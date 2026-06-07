import { Subject, Exam, DailyTask, User } from './types';

export const TEMPLATE_USERS: User[] = [
  {
    id: 'user_alex',
    name: 'Alex Johnson',
    email: 'alex.studies@edu.com',
    targetHoursPerDay: 4
  },
  {
    id: 'user_sofia',
    name: 'Sofia Martinez',
    email: 'sofia.martinez@university.edu',
    targetHoursPerDay: 5
  },
  {
    id: 'user_david',
    name: 'David Kim',
    email: 'david.k@college.org',
    targetHoursPerDay: 3
  }
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'sub_java',
    name: 'Java Programming',
    difficulty: 'Hard',
    weakness: 'Weak',
    color: '#EF4444', // Red-500
    chaptersTotal: 10,
    chaptersCompleted: 4
  },
  {
    id: 'sub_dbms',
    name: 'Database Management Systems (DBMS)',
    difficulty: 'Medium',
    weakness: 'Neutral',
    color: '#F59E0B', // Amber-500
    chaptersTotal: 8,
    chaptersCompleted: 5
  },
  {
    id: 'sub_python',
    name: 'Python Scripting',
    difficulty: 'Easy',
    weakness: 'Strong',
    color: '#10B981', // Emerald-500
    chaptersTotal: 12,
    chaptersCompleted: 9
  }
];

export const INITIAL_EXAMS: Exam[] = [
  {
    id: 'exam_dbms',
    subjectId: 'sub_dbms',
    subjectName: 'Database Management Systems (DBMS)',
    examDate: '2026-06-15' // Urgent: 9 days from Jun 6, 2026
  },
  {
    id: 'exam_java',
    subjectId: 'sub_java',
    subjectName: 'Java Programming',
    examDate: '2026-06-25' // 19 days from Jun 6, 2026
  },
  {
    id: 'exam_python',
    subjectId: 'sub_python',
    subjectName: 'Python Scripting',
    examDate: '2026-07-01' // 25 days from Jun 6, 2026
  }
];

export const INITIAL_TASKS: DailyTask[] = [
  {
    id: 'task_001',
    subjectId: 'sub_java',
    subjectName: 'Java Programming',
    title: 'Review Java Polymorphism and Abstract Classes',
    completed: true,
    date: '2026-06-06',
    durationMinutes: 90
  },
  {
    id: 'task_002',
    subjectId: 'sub_dbms',
    subjectName: 'Database Management Systems (DBMS)',
    title: 'Practice SQL Joins & Schema Normalization Queries',
    completed: true,
    date: '2026-06-06',
    durationMinutes: 120
  },
  {
    id: 'task_003',
    subjectId: 'sub_python',
    subjectName: 'Python Scripting',
    title: 'Implement Python Function decorators & map/filter',
    completed: false,
    date: '2026-06-06',
    durationMinutes: 60
  }
];
