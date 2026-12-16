export type VideoType = 'youtube' | 'mp4' | 'meet';

export type CompletionStatus = '미수강' | '진행중' | '퀴즈대기' | '서명대기' | '이수완료';

export interface Employee {
  empId: string;
  name: string;
  position: string;
  department: string;
  nationality?: string;
  status?: string;
  maskedCode?: string;
}

export interface TrainingRecord {
  recordId: string;
  courseId: string;
  courseTitle: string;
  empId: string;
  name: string;
  department: string;
  position: string;
  firstAccessAt: string;
  lastAccessAt: string;
  watchedSeconds: number;
  maxReachedSeconds: number;
  durationSeconds: number;
  progressPercent: number;
  videoCompleted: boolean;
  quizScore: number;
  quizTotal: number;
  quizPassed: boolean;
  status: CompletionStatus;
  completedAt: string;
  signatureCompleted?: boolean;
  signatureDataUrl?: string;
  quizAttempts?: number;
}

export interface QuizTranslation {
  question: string;
  options: string[];
}

export interface QuizQuestion {
  courseId: string;
  questionNo: number;
  question: string;
  options: string[];
  translations?: {
    ko?: QuizTranslation;
    zh?: QuizTranslation;
    bn?: QuizTranslation;
  };
  answerIndex?: number; // 1-based, 관리자 화면에서만 존재
  explanation?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  videoType: VideoType;
  videoUrl: string;
  durationSeconds: number;
  minWatchRatio: number;
  passScorePercent: number;
  dueDate: string;
  category: string;
  active?: boolean;
  createdAt?: string;
  quizCount?: number;
  quizzes?: QuizQuestion[];
  record?: TrainingRecord | null;
}

export interface QuizItemResult {
  questionNo: number;
  selected: number;
  correctAnswer: number;
  isCorrect: boolean;
  explanation: string;
  explanations?: {
    ko?: string;
    zh?: string;
    bn?: string;
  };
}

export interface QuizSubmitResult {
  correctCount: number;
  total: number;
  scorePercent: number;
  passScorePercent: number;
  passed: boolean;
  attemptsUsed?: number;
  maxAttempts?: number;
  remainingAttempts?: number;
  requireRewatch?: boolean;
  results: QuizItemResult[];
}

export type CertApprovalStatus = '검토대기' | '승인완료' | '보완요청';

export interface KoshaCertificate {
  id: string;
  submittedAt: string;
  empId: string;
  name: string;
  department: string;
  position: string;
  nationality?: string;
  trainingType: string;
  courseName: string;
  hours: number;
  completedDate: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  approvalStatus: CertApprovalStatus;
  adminMemo: string;
}

export interface HealthResponse {
  ok: boolean;
  service?: string;
  spreadsheetTitle?: string;
  employeeSyncReady?: boolean;
  activeEmployeeCount?: number;
  message?: string;
  serverTime?: string;
  error?: string;
}

export interface KoshaLinks {
  production: string;
  office: string;
  supervisor: string;
}

export interface AdminDashboardData {
  spreadsheetUrl: string;
  employeeSyncReady: boolean;
  employees: Employee[];
  courses: Course[];
  records: TrainingRecord[];
  certificates?: KoshaCertificate[];
  koshaLinks?: KoshaLinks;
}
