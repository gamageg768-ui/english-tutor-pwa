import React, { useState } from 'react';
import { getReadingExercise, checkReadingAnswer } from '../services/api';
import { ReadingExercise, ReadingAnswerEvaluation } from '../types';

interface ReadingComprehensionProps {
  onBack: () => void;
}

const ReadingComprehension: React.FC<ReadingComprehensionProps> = ({ onBack }) => {
  const [level, setLevel] = useState('B1');
  const [topic, setTopic] = useState('technology');
  const [passageType, setPassageType] = useState('article');
  const [exercise, setExercise] = useState<ReadingExercise | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [shortAnswers, setShortAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [shortAnswerEvals, setShortAnswerEvals] = useState<Record<number, ReadingAnswerEvaluation>>({});
  const [evaluatingShort, setEvaluatingShort] = useState(false);
  const [vocabTooltip, setVocabTooltip] = useState<number | null>(null);

  const topics = ['technology', 'travel', 'health', 'education', 'environment', 'culture', 'science', 'business', 'sports', 'food'];
  const passageTypes = ['article', 'story', 'email', 'report', 'review'];

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setExercise(null);
    setAnswers({});
    setShortAnswers({});
    setShowResults(false);
    setShortAnswerEvals({});
    try {
      const data = await getReadingExercise(level, topic, passageType);
      setExercise(data);
    } catch {
      setError('Failed to generate reading exercise. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (qi: number, answer: string) => {
    if (showResults) return;
    setAnswers((prev) => ({ ...prev, [qi]: answer }));
  };

  const handleCheckAnswers = async () => {
    if (!exercise) return;
    setShowResults(true);
    setEvaluatingShort(true);

    // Evaluate short answer questions with AI
    const shortQuestions = exercise.questions.filter((q) => q.type === 'short_answer');
    for (const q of shortQuestions) {
      const qi = exercise.questions.indexOf(q);
      if (shortAnswers[qi]) {
        try {
          const evaluation = await checkReadingAnswer(exercise.passage, q.question, shortAnswers[qi], level);
          setShortAnswerEvals((prev) => ({ ...prev, [qi]: evaluation }));
        } catch {
          setShortAnswerEvals((prev) => ({ ...prev, [qi]: { score: 5, feedback: 'Could not evaluate. Compare with model answer.', model_answer: q.correct_answer } }));
        }
      }
    }
    setEvaluatingShort(false);
  };

  const getScore = () => {
    if (!exercise) return 0;
    let correct = 0;
    exercise.questions.forEach((q, i) => {
      if (q.type === 'short_answer') {
        if (shortAnswerEvals[i] && shortAnswerEvals[i].score >= 7) correct++;
      } else if (answers[i] === q.correct_answer) {
        correct++;
      }
    });
    return correct;
  };

  const allAnswered = () => {
    if (!exercise) return false;
    return exercise.questions.every((q, i) => {
      if (q.type === 'short_answer') return !!shortAnswers[i]?.trim();
      return !!answers[i];
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-4 sm:p-8">
        <div className="mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-2.5 backdrop-blur-md bg-white/10 hover:bg-white/20 text-white rounded-2xl font-medium transition-all duration-300 border border-white/20 shadow-lg transform hover:scale-105"
          >
            <span className="text-xl">&larr;</span>
            <span>Back</span>
          </button>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 mb-2">
            Reading Comprehension
          </h2>
          <p className="text-white/70 text-lg">
            Read AI-generated passages and test your understanding with comprehension questions.
          </p>
        </div>

        {!exercise && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Level</label>
                <select value={level} onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-white transition-all duration-300">
                  <option value="A1" className="bg-slate-800">A1 - Beginner</option>
                  <option value="A2" className="bg-slate-800">A2 - Elementary</option>
                  <option value="B1" className="bg-slate-800">B1 - Intermediate</option>
                  <option value="B2" className="bg-slate-800">B2 - Upper Intermediate</option>
                  <option value="C1" className="bg-slate-800">C1 - Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Topic</label>
                <select value={topic} onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-white transition-all duration-300">
                  {topics.map((t) => (
                    <option key={t} value={t} className="bg-slate-800">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Type</label>
                <select value={passageType} onChange={(e) => setPassageType(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-white transition-all duration-300">
                  {passageTypes.map((t) => (
                    <option key={t} value={t} className="bg-slate-800">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            <button onClick={handleGenerate} disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-emerald-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Generating Passage...
                </span>
              ) : 'Generate Reading Exercise'}
            </button>
          </div>
        )}

        {exercise && (
          <div className="space-y-6">
            {/* Passage */}
            <div className="backdrop-blur-md bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-400/30 rounded-3xl p-5 sm:p-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">{exercise.title}</h3>
                <span className="px-3 py-1 bg-emerald-500/30 text-emerald-200 text-xs font-bold rounded-full">{exercise.passage_type}</span>
              </div>
              <p className="text-white/90 leading-relaxed text-base sm:text-lg whitespace-pre-line">{exercise.passage}</p>
              <p className="text-white/50 text-sm mt-3">{exercise.word_count || exercise.passage?.split(/\s+/).length} words</p>
            </div>

            {/* Vocabulary */}
            {exercise.vocabulary && exercise.vocabulary.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                <span className="text-sm text-white/70 py-1">Key vocabulary:</span>
                {exercise.vocabulary.map((v, i) => (
                  <div key={i} className="relative">
                    <button
                      onClick={() => setVocabTooltip(vocabTooltip === i ? null : i)}
                      className="px-3 py-1 bg-emerald-500/20 text-emerald-200 text-sm rounded-lg border border-emerald-400/30 hover:bg-emerald-500/30 transition-all"
                    >
                      {v.word}
                    </button>
                    {vocabTooltip === i && (
                      <div className="absolute z-10 bottom-full mb-2 left-0 w-64 backdrop-blur-md bg-slate-800/95 border border-white/20 rounded-xl p-3 shadow-xl">
                        <p className="text-white font-bold text-sm">{v.word}</p>
                        <p className="text-white/80 text-xs mt-1">{v.definition}</p>
                        <p className="text-white/60 text-xs italic mt-1">"{v.context_sentence}"</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Questions */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">Comprehension Questions</h3>
              {exercise.questions.map((q, qi) => (
                <div key={qi} className="backdrop-blur-md bg-white/5 rounded-3xl p-5 border border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-0.5 bg-white/10 text-white/60 text-xs rounded-full">{q.skill}</span>
                    <span className="px-2 py-0.5 bg-white/10 text-white/60 text-xs rounded-full">{q.type.replace('_', ' ')}</span>
                  </div>
                  <p className="text-white font-medium mb-3">{qi + 1}. {q.question}</p>

                  {q.type === 'short_answer' ? (
                    <div>
                      <textarea
                        value={shortAnswers[qi] || ''}
                        onChange={(e) => setShortAnswers((prev) => ({ ...prev, [qi]: e.target.value }))}
                        disabled={showResults}
                        placeholder="Type your answer here..."
                        rows={3}
                        className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white placeholder-white/50 resize-none transition-all duration-300"
                      />
                      {showResults && shortAnswerEvals[qi] && (
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className={`text-2xl font-bold ${shortAnswerEvals[qi].score >= 7 ? 'text-green-300' : shortAnswerEvals[qi].score >= 5 ? 'text-yellow-300' : 'text-red-300'}`}>
                              {shortAnswerEvals[qi].score}/10
                            </span>
                          </div>
                          <p className="text-white/80 text-sm">{shortAnswerEvals[qi].feedback}</p>
                          <p className="text-sm text-blue-200 bg-blue-500/10 p-3 rounded-xl">Model answer: {shortAnswerEvals[qi].model_answer}</p>
                        </div>
                      )}
                      {showResults && evaluatingShort && !shortAnswerEvals[qi] && (
                        <p className="text-white/50 text-sm mt-2">Evaluating your answer...</p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(q.options || []).map((option, oi) => {
                        const isSelected = answers[qi] === option;
                        const isCorrect = option === q.correct_answer;
                        const showAnswer = showResults;

                        return (
                          <button key={oi} onClick={() => handleAnswer(qi, option)} disabled={showResults}
                            className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-300 border ${
                              showAnswer && isCorrect ? 'bg-green-500/20 border-green-400/50 text-green-200'
                              : showAnswer && isSelected && !isCorrect ? 'bg-red-500/20 border-red-400/50 text-red-200'
                              : isSelected ? 'bg-emerald-500/20 border-emerald-400/50 text-white'
                              : 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10'
                            }`}>
                            <span className="mr-2 text-white/50">{String.fromCharCode(65 + oi)}.</span>
                            {option}
                          </button>
                        );
                      })}
                      {showResults && answers[qi] !== q.correct_answer && (
                        <p className="mt-2 text-sm text-blue-200 bg-blue-500/10 p-3 rounded-xl">{q.explanation}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {!showResults && (
              <button onClick={handleCheckAnswers} disabled={!allAnswered()}
                className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
                Check Answers
              </button>
            )}

            {showResults && (
              <div className="space-y-4">
                <div className="text-center backdrop-blur-md bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-3xl p-6 border border-emerald-400/20">
                  <span className="text-3xl sm:text-4xl font-bold text-white">
                    {getScore()}/{exercise.questions.length}
                  </span>
                  <p className="text-white/70 mt-2">
                    {getScore() === exercise.questions.length ? 'Perfect reading comprehension!'
                      : getScore() >= exercise.questions.length * 0.7 ? 'Great understanding!'
                      : 'Keep practicing your reading skills!'}
                  </p>
                </div>
                <button onClick={() => { setExercise(null); setAnswers({}); setShortAnswers({}); setShowResults(false); setShortAnswerEvals({}); }}
                  className="w-full px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-emerald-500/50 transition-all duration-300 transform hover:scale-105">
                  Try Another Passage
                </button>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 backdrop-blur-md bg-red-500/20 border border-red-400/30 rounded-2xl">
            <p className="text-red-200 text-sm font-medium">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReadingComprehension;
