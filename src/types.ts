export type ViewMode = "student" | "teacher";

export type ActivityMode =
  | "korean"   // 국어 (AI 글쓰기 클리닉)
  | "math"     // 수학 (AI 맞춤 형성평가)
  | "activity" // 창체 (교실 놀이 추천기)
  | "jukebox"  // 쉬는 시간 (희망 신청곡 Jukebox)
  | "persona"  // 사회·도덕 (역사 인물 인터뷰 & 고민상담)
  | "science"  // 과학 (AI 과학 탐구 클리닉)
  | "english"; // 영어 (AI 번역 & 발음/음성 피드백)

export interface GasSettings {
  webAppUrl: string;
  className: string;
  teacherName: string;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

// Korean Writing
export interface WritingFeedback {
  praise: string;
  grammarCorrections: { original: string; corrected: string; reason: string }[];
  expressionTips: string[];
  improvedFullText: string;
}

// Math Quiz
export interface MathQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // 0-indexed
  explanation: string;
}

export interface MathQuizResult {
  studentName: string;
  unit: string;
  score: number;
  totalQuestions: number;
  date: string;
}

// Jukebox
export interface SongRequest {
  id: string;
  studentName: string;
  songTitle: string;
  singer: string;
  reason: string;
  isApproved?: boolean;
  aiSafetyNote?: string;
  likes: number;
  createdAt: string;
}

// History Persona & Counselor
export interface PersonaMessage {
  id: string;
  sender: "student" | "persona";
  text: string;
  timestamp: string;
}

export interface HistoricalFigure {
  id: string;
  name: string;
  era: string;
  description: string;
  avatar: string;
  greeting: string;
  sampleQuestions: string[];
}

// English
export interface EnglishSpeechFeedback {
  transcript: string;
  score: number; // 0-100
  praise: string;
  pronunciationTips: string[];
  grammarCorrections: string;
  betterExpressions: string[];
}
