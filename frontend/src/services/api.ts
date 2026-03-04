import axios from 'axios';
import { Situation, ChatResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:7860';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/'; // Redirect to login (or let App handle it via state)
    }
    return Promise.reject(error);
  }
);

// Auth API
export const loginUser = async (email: string, password: string): Promise<{ token: string; user: any }> => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const registerUser = async (username: string, email: string, password: string): Promise<{ message: string }> => {
  const response = await api.post('/auth/register', { username, email, password });
  return response.data;
};

export const getCurrentUser = async (): Promise<any> => {
  const response = await api.get('/auth/me');
  return response.data.user;
};

export const syncData = async (data: any): Promise<any> => {
  const response = await api.post('/sync', data);
  return response.data;
};

export const fetchSituations = async (): Promise<Situation[]> => {
  try {
    const response = await api.get('/api/situations');
    return response.data.situations || response.data;
  } catch (error) {
    console.error('Error fetching situations:', error);
    throw error;
  }
};

export const sendMessage = async (
  situationId: number | string,
  message: string,
  conversationHistory: Array<{ role: string; content: string }>
): Promise<ChatResponse> => {
  try {
    const response = await api.post('/api/chat', {
      situation_id: situationId,
      message,
      history: conversationHistory,
    });
    return response.data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

export const resetConversation = async (situationId: number | string): Promise<void> => {
  try {
    await api.post('/api/conversations/reset', { situation_id: situationId });
  } catch (error) {
    console.error('Error resetting conversation:', error);
    throw error;
  }
};

export const saveConversation = async (conversation: {
  situation_id: number | string;
  situation_title: string;
  messages: Array<{ role: string; content: string; corrections?: any[] }>;
  corrections: any[];
  timestamp: string;
  completed: boolean;
}): Promise<number | string> => {
  try {
    const response = await api.post('/api/conversations/save', conversation);
    return response.data.conversation_id;
  } catch (error) {
    console.error('Error saving conversation:', error);
    throw error;
  }
};

export const getConversations = async (): Promise<any[]> => {
  try {
    const response = await api.get('/api/conversations');
    return response.data.conversations || [];
  } catch (error) {
    console.error('Error fetching conversations:', error);
    throw error;
  }
};

export const getConversation = async (id: number): Promise<any> => {
  try {
    const response = await api.get(`/api/conversations/${id}`);
    return response.data.conversation;
  } catch (error) {
    console.error('Error fetching conversation:', error);
    throw error;
  }
};

export const getAllCorrections = async (): Promise<any[]> => {
  try {
    const response = await api.get('/api/corrections');
    return response.data.corrections || [];
  } catch (error) {
    console.error('Error fetching corrections:', error);
    throw error;
  }
};

export const getStats = async (): Promise<any> => {
  try {
    const response = await api.get('/api/stats');
    return response.data.stats;
  } catch (error) {
    console.error('Error fetching stats:', error);
    throw error;
  }
};

export const generateCustomSituation = async (
  description: string,
  level: string
): Promise<Situation> => {
  try {
    const response = await api.post('/api/situations/generate', {
      description,
      level,
      timestamp: new Date().toISOString(),
    });
    return response.data.situation;
  } catch (error) {
    console.error('Error generating custom situation:', error);
    throw error;
  }
};

export const saveCustomSituation = async (situation: Situation): Promise<Situation> => {
  try {
    const response = await api.post('/api/situations/custom', {
      situation,
    });
    return response.data.situation;
  } catch (error) {
    console.error('Error saving custom situation:', error);
    throw error;
  }
};

export const getCustomSituations = async (): Promise<Situation[]> => {
  try {
    const response = await api.get('/api/situations/custom');
    return response.data.situations || [];
  } catch (error) {
    console.error('Error fetching custom situations:', error);
    throw error;
  }
};

export const generateMCQExplanation = async (
  question: string,
  wrongAnswer: string,
  correctAnswer: string,
  topic: string
): Promise<string> => {
  try {
    const response = await api.post('/api/mcq/explain', {
      question,
      wrong_answer: wrongAnswer,
      correct_answer: correctAnswer,
      topic,
    });
    return response.data.explanation;
  } catch (error) {
    console.error('Error generating MCQ explanation:', error);
    throw error;
  }
};

// ==================== VOCABULARY BUILDER ====================

export const extractVocabulary = async (text: string, level: string): Promise<any[]> => {
  try {
    const response = await api.post('/api/vocabulary/extract', { text, level });
    return response.data.words || [];
  } catch (error) {
    console.error('Error extracting vocabulary:', error);
    throw error;
  }
};

export const saveVocabulary = async (wordData: any): Promise<any> => {
  try {
    const response = await api.post('/api/vocabulary/save', wordData);
    return response.data.word;
  } catch (error) {
    console.error('Error saving vocabulary:', error);
    throw error;
  }
};

export const getVocabulary = async (): Promise<any[]> => {
  try {
    const response = await api.get('/api/vocabulary');
    return response.data.words || [];
  } catch (error) {
    console.error('Error fetching vocabulary:', error);
    throw error;
  }
};

export const deleteVocabulary = async (wordId: number): Promise<void> => {
  try {
    await api.delete(`/api/vocabulary/${wordId}`);
  } catch (error) {
    console.error('Error deleting vocabulary:', error);
    throw error;
  }
};

// ==================== DAILY GOALS ====================

export const getGoals = async (): Promise<any> => {
  try {
    const response = await api.get('/api/goals');
    return response.data.goals;
  } catch (error) {
    console.error('Error fetching goals:', error);
    throw error;
  }
};

export const updateGoals = async (progress: { conversations?: number; mcq_correct?: number }): Promise<any> => {
  try {
    const response = await api.post('/api/goals/update', progress);
    return response.data.goals;
  } catch (error) {
    console.error('Error updating goals:', error);
    throw error;
  }
};

// ==================== FLASHCARDS ====================

export const createFlashcard = async (flashcardData: any): Promise<any> => {
  try {
    const response = await api.post('/api/flashcards/create', flashcardData);
    return response.data.flashcard;
  } catch (error) {
    console.error('Error creating flashcard:', error);
    throw error;
  }
};

export const getFlashcards = async (dueOnly: boolean = false): Promise<any[]> => {
  try {
    const response = await api.get('/api/flashcards', { params: { due_only: dueOnly } });
    return response.data.flashcards || [];
  } catch (error) {
    console.error('Error fetching flashcards:', error);
    throw error;
  }
};



export const reviewFlashcard = async (cardId: number, quality: number): Promise<any> => {
  try {
    const response = await api.post('/api/flashcards/review', { card_id: cardId, quality });
    return response.data.flashcard;
  } catch (error) {
    console.error('Error reviewing flashcard:', error);
    throw error;
  }
};

// ==================== ANALYTICS ====================

export const getAnalytics = async (): Promise<any> => {
  try {
    const response = await api.get('/api/progress/analytics');
    return response.data.analytics;
  } catch (error) {
    console.error('Error fetching analytics:', error);
    throw error;
  }
};

// ==================== LEVEL SUGGESTION ====================

export const suggestLevel = async (performanceData: any): Promise<any> => {
  try {
    const response = await api.post('/api/level/suggest', performanceData);
    return response.data.suggestion;
  } catch (error) {
    console.error('Error suggesting level:', error);
    throw error;
  }
};

// ==================== AI DICTIONARY ====================

export const lookupWord = async (word: string): Promise<any> => {
  try {
    const response = await api.post('/api/dictionary/lookup', { word });
    return response.data.word_info;
  } catch (error) {
    console.error('Error looking up word:', error);
    throw error;
  }
};

// ==================== AI GRAMMAR PRACTICE ====================

export const generateGrammarPractice = async (topic: string, level: string, type: string = 'fill_blank'): Promise<any> => {
  try {
    const response = await api.post('/api/grammar/practice', { topic, level, type });
    return response.data.practice;
  } catch (error) {
    console.error('Error generating grammar practice:', error);
    throw error;
  }
};

export const checkWriting = async (text: string, topic?: string): Promise<any> => {
  try {
    const response = await api.post('/api/grammar/check', { text, topic });
    return response.data.feedback;
  } catch (error) {
    console.error('Error checking writing:', error);
    throw error;
  }
};

// ==================== AI MCQ FEATURES ====================

export const getMCQHint = async (question: string, options: string[], topic: string): Promise<any> => {
  try {
    const response = await api.post('/api/mcq/hint', { question, options, topic });
    return response.data.hint_data;
  } catch (error) {
    console.error('Error getting MCQ hint:', error);
    throw error;
  }
};

export const generateMCQ = async (topic: string, level: string, count: number = 5): Promise<any> => {
  try {
    const response = await api.post('/api/mcq/generate', { topic, level, count });
    return response.data.mcq_data;
  } catch (error) {
    console.error('Error generating MCQ:', error);
    throw error;
  }
};

// ==================== AI INSIGHTS & RECOMMENDATIONS ====================

export const getAIRecommendations = async (): Promise<any> => {
  try {
    const response = await api.get('/api/insights/recommendations');
    return response.data.recommendations;
  } catch (error) {
    console.error('Error getting recommendations:', error);
    throw error;
  }
};

export const getWeeklyReport = async (): Promise<any> => {
  try {
    const response = await api.get('/api/insights/weekly-report');
    return response.data.report;
  } catch (error) {
    console.error('Error getting weekly report:', error);
    throw error;
  }
};

// ==================== ENHANCED DICTIONARY FEATURES ====================

export const getWordOfDay = async (): Promise<any> => {
  try {
    const response = await api.get('/api/dictionary/word-of-day');
    return response.data.word_of_day;
  } catch (error) {
    console.error('Error getting word of day:', error);
    throw error;
  }
};

export const getPracticeSentences = async (word: string, level: string = 'B1'): Promise<any> => {
  try {
    const response = await api.post('/api/dictionary/practice-sentence', { word, level });
    return response.data.exercises;
  } catch (error) {
    console.error('Error getting practice sentences:', error);
    throw error;
  }
};

export const getRelatedWords = async (word: string): Promise<any> => {
  try {
    const response = await api.post('/api/dictionary/related-words', { word });
    return response.data.related_words;
  } catch (error) {
    console.error('Error getting related words:', error);
    throw error;
  }
};

// ==================== CONVERSATION ANALYSIS ====================

export const analyzeConversation = async (messages: any[], corrections: any[]): Promise<any> => {
  try {
    const response = await api.post('/api/conversations/analyze', { messages, corrections });
    return response.data.analysis;
  } catch (error) {
    console.error('Error analyzing conversation:', error);
    throw error;
  }
};

export const summarizeConversations = async (conversationIds?: number[]): Promise<any> => {
  try {
    const response = await api.post('/api/conversations/summary', { conversation_ids: conversationIds });
    return response.data.summary;
  } catch (error) {
    console.error('Error summarizing conversations:', error);
    throw error;
  }
};

// ==================== WRITING LAB ====================

export const getWritingPrompt = async (level: string, topic: string): Promise<any> => {
  try {
    const response = await api.post('/api/writing/prompt', { level, topic });
    return response.data.prompt;
  } catch (error) {
    console.error('Error getting writing prompt:', error);
    throw error;
  }
};

export const evaluateWriting = async (text: string, prompt: string, level: string): Promise<any> => {
  try {
    const response = await api.post('/api/writing/evaluate', { text, prompt, level });
    return response.data.evaluation;
  } catch (error) {
    console.error('Error evaluating writing:', error);
    throw error;
  }
};

// ==================== IDIOMS & PHRASES ====================

export const getIdioms = async (category: string, level: string = 'B1'): Promise<any> => {
  try {
    const response = await api.post('/api/idioms/generate', { category, level });
    return response.data.data;
  } catch (error) {
    console.error('Error getting idioms:', error);
    throw error;
  }
};

export const getIdiomsQuiz = async (category: string, level: string = 'B1'): Promise<any> => {
  try {
    const response = await api.post('/api/idioms/quiz', { category, level });
    return response.data.quiz;
  } catch (error) {
    console.error('Error getting idioms quiz:', error);
    throw error;
  }
};

// ==================== LISTENING COMPREHENSION ====================

export const getListeningExercise = async (level: string, topic: string): Promise<any> => {
  try {
    const response = await api.post('/api/listening/generate', { level, topic });
    return response.data.exercise;
  } catch (error) {
    console.error('Error getting listening exercise:', error);
    throw error;
  }
};

// ==================== PRONUNCIATION ====================

export const getPronunciationExercise = async (difficulty: string): Promise<any> => {
  try {
    const response = await api.post('/api/pronunciation/generate', { difficulty });
    return response.data.exercises;
  } catch (error) {
    console.error('Error getting pronunciation exercise:', error);
    throw error;
  }
};

// ==================== DAILY CHALLENGE ====================

export const getDailyChallenge = async (): Promise<any> => {
  try {
    const response = await api.get('/api/daily-challenge');
    return response.data;
  } catch (error) {
    console.error('Error getting daily challenge:', error);
    throw error;
  }
};

export const completeDailyChallenge = async (challengeType: string, score: number): Promise<any> => {
  try {
    const response = await api.post('/api/daily-challenge/complete', { challenge_type: challengeType, score });
    return response.data;
  } catch (error) {
    console.error('Error completing daily challenge:', error);
    throw error;
  }
};

// ==================== READING COMPREHENSION ====================

export const getReadingExercise = async (level: string, topic: string, passageType: string): Promise<any> => {
  try {
    const response = await api.post('/api/reading/generate', { level, topic, passage_type: passageType });
    return response.data.exercise;
  } catch (error) {
    console.error('Error getting reading exercise:', error);
    throw error;
  }
};

export const checkReadingAnswer = async (passage: string, question: string, userAnswer: string, level: string): Promise<any> => {
  try {
    const response = await api.post('/api/reading/check-answers', { passage, question, user_answer: userAnswer, level });
    return response.data.evaluation;
  } catch (error) {
    console.error('Error checking reading answer:', error);
    throw error;
  }
};

// ==================== DEBATE PRACTICE ====================

export const generateDebateTopic = async (level: string, category: string): Promise<any> => {
  try {
    const response = await api.post('/api/debate/generate', { level, category });
    return response.data.debate;
  } catch (error) {
    console.error('Error generating debate topic:', error);
    throw error;
  }
};

export const submitDebateArgument = async (topic: string, position: string, argument: string, history: any[], level: string): Promise<any> => {
  try {
    const response = await api.post('/api/debate/respond', { topic, position, argument, history, level });
    return response.data.response;
  } catch (error) {
    console.error('Error submitting debate argument:', error);
    throw error;
  }
};

export const concludeDebate = async (topic: string, position: string, exchanges: any[], level: string): Promise<any> => {
  try {
    const response = await api.post('/api/debate/conclude', { topic, position, exchanges, level });
    return response.data.conclusion;
  } catch (error) {
    console.error('Error concluding debate:', error);
    throw error;
  }
};

// ==================== ERROR CORRECTION ====================

export const generateErrorCorrection = async (level: string, topic: string, errorCount: number): Promise<any> => {
  try {
    const response = await api.post('/api/error-correction/generate', { level, topic, error_count: errorCount });
    return response.data.exercise;
  } catch (error) {
    console.error('Error generating error correction:', error);
    throw error;
  }
};

export const checkErrorCorrections = async (userCorrections: any[], expectedErrors: any[]): Promise<any> => {
  try {
    const response = await api.post('/api/error-correction/check', { user_corrections: userCorrections, expected_errors: expectedErrors });
    return response.data.result;
  } catch (error) {
    console.error('Error checking corrections:', error);
    throw error;
  }
};

// ==================== SENTENCE BUILDER ====================

export const generateSentenceExercises = async (level: string, exerciseType: string, grammarFocus: string, count: number): Promise<any> => {
  try {
    const response = await api.post('/api/sentence-builder/generate', { level, exercise_type: exerciseType, grammar_focus: grammarFocus, count });
    return response.data.data;
  } catch (error) {
    console.error('Error generating sentence exercises:', error);
    throw error;
  }
};

export const checkSentence = async (userSentence: string, correctSentence: string, exerciseType: string, level: string): Promise<any> => {
  try {
    const response = await api.post('/api/sentence-builder/check', { user_sentence: userSentence, correct_sentence: correctSentence, exercise_type: exerciseType, level });
    return response.data.result;
  } catch (error) {
    console.error('Error checking sentence:', error);
    throw error;
  }
};

// ==================== COLLOCATIONS ====================

export const getCollocations = async (category: string, level: string): Promise<any> => {
  try {
    const response = await api.post('/api/collocations/generate', { category, level });
    return response.data.data;
  } catch (error) {
    console.error('Error getting collocations:', error);
    throw error;
  }
};

export const getCollocationQuiz = async (category: string, level: string, quizType: string): Promise<any> => {
  try {
    const response = await api.post('/api/collocations/quiz', { category, level, quiz_type: quizType });
    return response.data.quiz;
  } catch (error) {
    console.error('Error getting collocation quiz:', error);
    throw error;
  }
};

export const lookupCollocations = async (word: string): Promise<any> => {
  try {
    const response = await api.post('/api/collocations/lookup', { word });
    return response.data.data;
  } catch (error) {
    console.error('Error looking up collocations:', error);
    throw error;
  }
};

export default api;
