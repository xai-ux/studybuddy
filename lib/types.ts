export type ExamCategory = "board" | "entrance" | "government" | "coding";
export type Difficulty = "easy" | "medium" | "hard";
export type StrengthBand = "Weak" | "Average" | "Strong";
export type TaskType = "learn" | "video" | "practice" | "quiz" | "revision" | "mock";
export type TaskStatus = "pending" | "completed" | "rescheduled" | "skipped";
export type SyllabusStatus = "board-exam" | "formative-only" | "project-map-only" | "board-and-project";

export interface ExamOption {
  id: string;
  name: string;
  shortName: string;
  category: ExamCategory;
  description: string;
  subjects: string[];
  hasSeededDiagnostic: boolean;
  classLevels?: string[];
}

export interface StudyTopic {
  id: string;
  examId: string;
  subjectId: string;
  subjectName: string;
  name: string;
  description: string;
  syllabusStatus?: SyllabusStatus;
  sortOrder: number;
}

export interface Question {
  id: string;
  topicId: string;
  prompt: string;
  options: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: Difficulty;
  source: "seed" | "llm" | "teacher";
}

export interface TopicAttempt {
  topicId: string;
  questionsAttempted: number;
  correctCount: number;
  secondsSpent: number;
}

export interface TopicScore {
  topicId: string;
  examId: string;
  subjectId: string;
  topicName: string;
  subjectName: string;
  score: number;
  band: StrengthBand;
  questionsAttempted: number;
  correctCount: number;
  accuracy: number;
  averageTimeSeconds: number;
  updatedAt: string;
}

export interface StudentProfile {
  id: string;
  displayName: string;
  examId: string;
  classLevel: string;
  targetDate: string;
  dailyMinutes: number;
  timezone: string;
  subjectIds?: string[];
  subjectConfidence?: Record<string, number>;
  balanceByStrength?: boolean;
  onboarded: boolean;
}

export interface StudyResource {
  id: string;
  type: "youtube_video" | "youtube_playlist" | "telegram" | "article" | "worksheet";
  title: string;
  url: string;
  channelName?: string;
  views?: number;
  duration?: string;
  topicId?: string;
  subjectId?: string;
  examId?: string;
  trusted: boolean;
  verified: boolean;
  isPublic: boolean;
  source: "curated" | "youtube_api" | "student_submission";
}

export interface StudyTask {
  id: string;
  dayId: string;
  date: string;
  examId: string;
  topicId?: string;
  topicName?: string;
  subjectName?: string;
  title: string;
  type: TaskType;
  estimatedMinutes: number;
  questionCount?: number;
  status: TaskStatus;
  rescheduledFrom?: string;
  resourceIds: string[];
}

export interface RoadmapDay {
  id: string;
  date: string;
  title: string;
  tasks: StudyTask[];
  isRevision: boolean;
  isMockTest: boolean;
}

export interface TestSeriesItem {
  id: string;
  examId: string;
  subjectId?: string;
  title: string;
  provider: string;
  url: string;
  resourceType: "official_papers" | "free_mock" | "practice_bank" | "previous_year_papers";
  description: string;
  isOfficial: boolean;
  isFree: true;
  verifiedAt: string;
  verifiedSourceUrl: string;
}

export interface MockAttempt {
  id: string;
  examId: string;
  subjectId?: string;
  name: string;
  source: "built_in" | "manual" | "external";
  questionCount: number;
  correctCount: number;
  score: number;
  accuracy: number;
  durationSeconds: number;
  averageTimePerQuestion: number;
  takenAt: string;
}

export interface DemoState {
  profile: StudentProfile;
  topicScores: TopicScore[];
  tasks: StudyTask[];
  attempts: MockAttempt[];
  completedTaskIds: string[];
  selectedExamId: string;
  selectedSubjectId: string;
  reminderPreference?: { enabled: boolean; localTime: string; weekdays: number[] };
  updatedAt: string;
}
