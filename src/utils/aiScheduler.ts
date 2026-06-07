import { Subject, Exam, TimetableSlot, DifficultyLevel, WeaknessLevel } from '../types';

// Numerical conversion helpers for priority calculations
export function getDifficultyScore(difficulty: DifficultyLevel): number {
  switch (difficulty) {
    case 'Hard': return 3.0;
    case 'Medium': return 2.0;
    case 'Easy': return 1.0;
  }
}

export function getWeaknessFactor(weakness: WeaknessLevel): number {
  switch (weakness) {
    case 'Weak': return 1.5;
    case 'Neutral': return 1.0;
    case 'Strong': return 0.5;
  }
}

// Calculates days remaining between today and the exam date
export function getDaysRemaining(examDateStr: string, currentSystemTime: string): number {
  const today = new Date(currentSystemTime.split('T')[0]);
  const examDate = new Date(examDateStr);
  
  // Calculate difference in milliseconds
  const diffTime = examDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // Guard against division by zero or negative days
  return diffDays <= 0 ? 0.5 : diffDays;
}

// Generate standard study topic guides per subject category
const STUDY_TOPICS: Record<string, string[]> = {
  'java': [
    'Variables & Primitive Types',
    'Conditional Structures & Loops',
    'Object-Oriented Concepts (Classes & Interfaces)',
    'Inheritance & Polymorphism',
    'Exception Handling & Debugging',
    'Java Collections Framework (ArrayList, HashMaps)',
    'File I/O and Streams',
    'Multi-threading & Thread Safety'
  ],
  'dbms': [
    'Introduction to Relational Algebra',
    'Database Schemas & ER Modeling',
    'DDL & DML SQL Commands',
    'Subqueries, Nested Queries & Joins',
    'Functional Dependencies & Normalization (1NF, 2NF, 3NF, BCNF)',
    'Indices & Query Optimization',
    'ACID Properties & Transaction States',
    'Concurrency Control & File Locking'
  ],
  'python': [
    'Syntax, Variables, & Control Flow',
    'Lists, Tuples, Dictionaries, and Sets',
    'Function Parameters & Scope Resolution',
    'Object-Oriented Programming in Python',
    'File Operations & JSON parsing',
    'List Comprehensions & Lambdas',
    'Data Science Basics (NumPy & Pandas overview)',
    'API requests & web scraping basics'
  ],
  'default': [
    'Core Fundamentals & Vocabulary review',
    'Chapter reading & summarization',
    'Mock problems & practical application practice',
    'Formulas, Laws & Theorem flashcard memory',
    'Previous year exam questions session',
    'Doubt clearing and online material lookup',
    'Forming summary notes & key formulas list',
    'Peer group review questions & final revision'
  ]
};

export function getTopicsForSubject(subjectName: string, slotIndex: number): string[] {
  const norm = subjectName.toLowerCase();
  let list = STUDY_TOPICS['default'];
  if (norm.includes('java')) list = STUDY_TOPICS['java'];
  else if (norm.includes('dbms') || norm.includes('database') || norm.includes('sql')) list = STUDY_TOPICS['dbms'];
  else if (norm.includes('python')) list = STUDY_TOPICS['python'];

  // Return 2 topics based on slot index modulo size
  const idx1 = slotIndex % list.length;
  const idx2 = (slotIndex + 1) % list.length;
  return [list[idx1], list[idx2]];
}

/**
 * AI Timetable Generation Engine
 * 
 * Logic flow:
 * 1. Gather all subjects.
 * 2. Join subjects with their upcoming exams to find "Days Remaining".
 * 3. Calculate a priority score for each subject:
 *    Priority = (Difficulty Score [1-3] * Weakness Factor [0.5 - 1.5]) / Days Remaining
 *    If no exam is scheduled, we assign a fallback Days Remaining of 21 (3 weeks) to keep it in rotation.
 * 4. Filter out any subjects that have exam dates in the past (to avoid clutter).
 * 5. Aggregate overall priorities, and for each day, distribute target hours proportionally.
 * 6. Format slots nicely to be at least 1 hour increments, sorting by highest priority first.
 */
export function generateAITimetable(
  subjects: Subject[],
  exams: Exam[],
  targetHoursPerDay: number,
  currentSystemTime: string
): TimetableSlot[] {
  if (subjects.length === 0) return [];

  // Match exams to subjects
  const subjectExams = new Map<string, Exam>();
  exams.forEach(ex => {
    subjectExams.set(ex.subjectId, ex);
  });

  // Calculate base priority scores for each subject
  const subjectPriorities = subjects.map((sub, index) => {
    const exam = subjectExams.get(sub.id);
    let daysRemaining = 21.0; // fallback 3 weeks if no exam
    let isUrgent = false;

    if (exam) {
      daysRemaining = getDaysRemaining(exam.examDate, currentSystemTime);
      isUrgent = daysRemaining <= 5;
    }

    const diffScore = getDifficultyScore(sub.difficulty);
    const weakFactor = getWeaknessFactor(sub.weakness);

    // AI formula: Priority = (Difficulty Score * Weakness Score) / Days Remaining
    // We keep daysRemaining from dropping strictly below 0.5 to prevent division by infinity
    const calculatedPriority = (diffScore * weakFactor) / Math.max(0.2, daysRemaining);

    return {
      subjectId: sub.id,
      subjectName: sub.name,
      priority: calculatedPriority,
      daysRemaining,
      isUrgent
    };
  });

  // Sort subjects by priority score descending
  const sortedPriorities = [...subjectPriorities].sort((a, b) => b.priority - a.priority);

  // Eliminate priority elements with expired exams (past exams are not scheduled)
  // Let's filter elements whose exam has passed (daysRemaining <= 0.5 only if they are past yesterday)
  const activePriorities = sortedPriorities.filter(item => {
    const exam = subjectExams.get(item.subjectId);
    if (!exam) return true;
    
    // If today is past the exam date, skip scheduling
    const todayStr = currentSystemTime.split('T')[0];
    return exam.examDate >= todayStr;
  });

  if (activePriorities.length === 0) {
    return [];
  }

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timetableSlots: TimetableSlot[] = [];

  // Sum of priorities to divide proportionally
  const totalPriSum = activePriorities.reduce((acc, curr) => acc + curr.priority, 0);

  daysOfWeek.forEach((day, dayIndex) => {
    // Dynamic available hours adjustments (e.g. weekends have slightly more/less target)
    let dailyHours = targetHoursPerDay;
    if (day === 'Saturday' || day === 'Sunday') {
      // Give students slightly lighter load on Sunday, full load on Saturday
      dailyHours = day === 'Sunday' ? Math.max(2, Math.round(targetHoursPerDay * 0.75)) : Math.round(targetHoursPerDay * 1.25);
    }

    // Distribute hours proportionally based on subject priorities
    let allocatedHoursCount = 0;
    
    activePriorities.forEach((item, prioIdx) => {
      if (allocatedHoursCount >= dailyHours) return;

      // Proportional calculation
      const propShare = (item.priority / totalPriSum) * dailyHours;
      
      // Round to closest 0.5 or 1.0 hour. Let's make sure it's at least 1 hour, up to remaining available hours.
      let hoursAllocated = Math.round(propShare);
      if (hoursAllocated < 1 && propShare > 0.3) {
        hoursAllocated = 1; // Always allocate at least 1 hour if there is notable priority
      }

      // Restrict to what is remaining
      const spotsLeft = dailyHours - allocatedHoursCount;
      if (hoursAllocated > spotsLeft) {
        hoursAllocated = spotsLeft;
      }

      if (hoursAllocated > 0) {
        allocatedHoursCount += hoursAllocated;

        timetableSlots.push({
          id: `${day.toLowerCase()}-${item.subjectId}-${prioIdx}`,
          day,
          subjectId: item.subjectId,
          subjectName: item.subjectName,
          hours: hoursAllocated,
          priorityScore: parseFloat(item.priority.toFixed(2)),
          topics: getTopicsForSubject(item.subjectName, dayIndex + prioIdx)
        });
      }
    });

    // If total allocation didn't reach dailyHours because of rounding, give the remaining hours to the highest priority subject
    if (allocatedHoursCount < dailyHours && activePriorities.length > 0) {
      const topSubject = activePriorities[0];
      const remainingHours = dailyHours - allocatedHoursCount;

      // Find if we already allocated a slot for this subject in the day
      const existingSlot = timetableSlots.find(slot => slot.day === day && slot.subjectId === topSubject.subjectId);
      if (existingSlot) {
        existingSlot.hours += remainingHours;
      } else {
        timetableSlots.push({
          id: `${day.toLowerCase()}-${topSubject.subjectId}-top-up`,
          day,
          subjectId: topSubject.subjectId,
          subjectName: topSubject.subjectName,
          hours: remainingHours,
          priorityScore: parseFloat(topSubject.priority.toFixed(2)),
          topics: getTopicsForSubject(topSubject.subjectName, dayIndex)
        });
      }
    }
  });

  return timetableSlots;
}
