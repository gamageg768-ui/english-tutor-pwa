export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Situation {
  id: number | string;
  title: string;
  domain: string;
  module: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  role: string;
  context?: string;
  description?: string;
  user_role?: string;
  goal?: string;
  system_prompt?: string;
  is_custom?: boolean;
  created_at?: string;
}

export interface SituationProgress {
  situationId: number;
  completed: boolean;
  rating: number | null;
  lastAttempted: Date | null;
  attempts: number;
}

export interface Domain {
  name: string;
  modules: Record<string, number>;
  count: number;
}

export interface Correction {
  wrong: string;
  correct: string;
  reason: string;
}

export interface ChatResponse {
  success: boolean;
  reply: string;
  corrections: Correction[];
  encouragement: string;
  follow_up: string;
  level: string;
  goal_progress: 'in_progress' | 'advancing' | 'complete';
  situation: {
    id: number;
    title: string;
    role: string;
    level: string;
    domain: string;
    module: string;
  };
  error?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'tutor';
  content: string;
  corrections?: Correction[];
  encouragement?: string;
  timestamp: Date;
}

export interface FilterOptions {
  domain?: string;
  module?: string;
  level?: string;
  completed?: boolean;
  minRating?: number;
}

// ==================== WRITING LAB ====================

export interface WritingPrompt {
  title: string;
  prompt: string;
  suggested_word_count: number;
  tips: string[];
  vocabulary_hints: string[];
  level: string;
  topic: string;
}

export interface WritingScores {
  grammar: number;
  vocabulary: number;
  coherence: number;
  style: number;
  task_completion: number;
  overall: number;
}

export interface WritingEvaluation {
  scores: WritingScores;
  corrections: Array<{ original: string; corrected: string; explanation: string }>;
  suggestions: string[];
  strengths: string[];
  improved_version: string;
  summary: string;
}

// ==================== IDIOMS ====================

export interface Idiom {
  idiom: string;
  meaning: string;
  origin: string;
  examples: string[];
  similar: string;
}

export interface IdiomQuizQuestion {
  idiom: string;
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}

// ==================== LISTENING ====================

export interface ListeningExercise {
  title: string;
  passage: string;
  level: string;
  topic: string;
  questions: Array<{
    question: string;
    options: string[];
    correct_answer: string;
    explanation: string;
  }>;
  key_vocabulary: string[];
}

// ==================== PRONUNCIATION ====================

export interface PronunciationExercise {
  type: string;
  text: string;
  ipa: string;
  tips: string;
  common_mistakes: string;
  focus_sound: string;
}

// ==================== DAILY CHALLENGE ====================

export interface DailyChallenge {
  challenge_date: string;
  challenge_type: string;
  title: string;
  description: string;
  completed: boolean;
  score: number;
  streak: number;
}

// ==================== READING COMPREHENSION ====================

export interface ReadingQuestion {
  type: 'mcq' | 'short_answer' | 'true_false';
  question: string;
  options?: string[];
  correct_answer: string;
  explanation: string;
  skill: string;
}

export interface ReadingVocab {
  word: string;
  definition: string;
  context_sentence: string;
}

export interface ReadingExercise {
  title: string;
  passage: string;
  word_count: number;
  level: string;
  topic: string;
  passage_type: string;
  questions: ReadingQuestion[];
  vocabulary: ReadingVocab[];
  summary_prompt: string;
}

export interface ReadingAnswerEvaluation {
  score: number;
  feedback: string;
  model_answer: string;
}

// ==================== DEBATE PRACTICE ====================

export interface DebateTopic {
  topic: string;
  your_position: 'for' | 'against';
  background: string;
  key_points: string[];
  useful_phrases: string[];
}

export interface DebateEvaluation {
  argument_strength: number;
  language_quality: number;
  persuasiveness: number;
  corrections: Array<{ original: string; corrected: string; explanation: string }>;
  suggestions: string[];
}

export interface DebateExchange {
  role: 'user' | 'opponent';
  content: string;
  evaluation?: DebateEvaluation;
}

export interface DebateConclusion {
  overall_score: number;
  argument_score: number;
  language_score: number;
  logic_score: number;
  strengths: string[];
  improvements: string[];
  summary: string;
}

// ==================== ERROR CORRECTION ====================

export interface PlantedError {
  wrong: string;
  correct: string;
  type: string;
  explanation: string;
}

export interface ErrorCorrectionExercise {
  passage_with_errors: string;
  correct_passage: string;
  error_count: number;
  errors: PlantedError[];
  topic: string;
  level: string;
}

export interface ErrorCorrectionResult {
  found: number;
  total: number;
  score: number;
  correct_fixes: PlantedError[];
  missed_errors: PlantedError[];
  false_positives: Array<{ wrong: string; correct: string; feedback: string }>;
  feedback: string;
}

// ==================== SENTENCE BUILDER ====================

export interface SentenceExercise {
  type: 'scramble' | 'fill_blank' | 'transform' | 'combine';
  scrambled_words?: string[];
  sentence_with_blanks?: string;
  original?: string;
  instruction?: string;
  sentences_to_combine?: string[];
  correct_sentence: string;
  hint: string;
  grammar_point: string;
  explanation?: string;
}

export interface SentenceCheckResult {
  correct: boolean;
  score: number;
  feedback: string;
  alternative_accepted: boolean;
}

// ==================== COLLOCATIONS ====================

export interface Collocation {
  collocation: string;
  meaning: string;
  example: string;
  common_mistake: string;
  word_type: string;
}

export interface CollocationQuizQuestion {
  type: string;
  sentence: string;
  options: string[];
  correct_answer: string;
  collocation: string;
  explanation: string;
}
