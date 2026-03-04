import React, { useState } from 'react';
import { getIdioms, getIdiomsQuiz } from '../services/api';
import { Idiom, IdiomQuizQuestion } from '../types';

interface IdiomsExplorerProps {
  onBack: () => void;
}

const IdiomsExplorer: React.FC<IdiomsExplorerProps> = ({ onBack }) => {
  const [category, setCategory] = useState('daily life');
  const [level, setLevel] = useState('B1');
  const [idioms, setIdioms] = useState<Idiom[]>([]);
  const [quizMode, setQuizMode] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<IdiomQuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedIdiom, setExpandedIdiom] = useState<number | null>(null);

  const categories = [
    'daily life', 'business', 'emotions', 'food', 'money',
    'weather', 'animals', 'sports', 'time', 'relationships'
  ];

  const handleExplore = async () => {
    setLoading(true);
    setError(null);
    setQuizMode(false);
    try {
      const data = await getIdioms(category, level);
      setIdioms(data.idioms || []);
    } catch {
      setError('Failed to load idioms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getIdiomsQuiz(category, level);
      setQuizQuestions(data.questions || []);
      setQuizMode(true);
      setCurrentQuestion(0);
      setSelectedAnswer(null);
      setScore(0);
      setQuizComplete(false);
    } catch {
      setError('Failed to load quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(answer);
    const q = quizQuestions[currentQuestion];
    if (answer === q.correct_answer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion + 1 >= quizQuestions.length) {
      setQuizComplete(true);
    } else {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedAnswer(null);
    }
  };

  const handleResetQuiz = () => {
    setQuizMode(false);
    setQuizQuestions([]);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setQuizComplete(false);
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
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-red-400 to-pink-400 mb-2">
            Idioms & Phrases
          </h2>
          <p className="text-white/70 text-lg">
            Master common English idioms and test your knowledge with interactive quizzes.
          </p>
        </div>

        {/* Category & Level Selection */}
        <div className="mb-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-white/80 mb-3">Category</label>
            <div className="flex gap-2 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-2xl text-sm font-medium transition-all duration-300 ${
                    category === cat
                      ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg'
                      : 'backdrop-blur-md bg-white/10 text-white/80 border border-white/20 hover:bg-white/20'
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="px-5 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-orange-400 focus:border-transparent text-white transition-all duration-300"
            >
              <option value="A2" className="bg-slate-800">A2 - Elementary</option>
              <option value="B1" className="bg-slate-800">B1 - Intermediate</option>
              <option value="B2" className="bg-slate-800">B2 - Upper Intermediate</option>
            </select>

            <button
              onClick={handleExplore}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-orange-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {loading && !quizMode ? 'Loading...' : 'Explore Idioms'}
            </button>

            <button
              onClick={handleStartQuiz}
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {loading && quizMode ? 'Loading...' : 'Quiz Mode'}
            </button>
          </div>
        </div>

        {/* Quiz Mode */}
        {quizMode && !quizComplete && quizQuestions.length > 0 && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-white/70 text-sm font-medium">
                Question {currentQuestion + 1} of {quizQuestions.length}
              </span>
              <span className="text-white font-bold">Score: {score}/{quizQuestions.length}</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
              />
            </div>

            <div className="backdrop-blur-md bg-white/5 rounded-3xl p-6 border border-white/10">
              <p className="text-sm text-orange-300 font-semibold mb-2">{quizQuestions[currentQuestion].idiom}</p>
              <p className="text-xl text-white font-bold mb-6">{quizQuestions[currentQuestion].question}</p>

              <div className="space-y-3">
                {quizQuestions[currentQuestion].options.map((option, i) => {
                  const isSelected = selectedAnswer === option;
                  const isCorrect = option === quizQuestions[currentQuestion].correct_answer;
                  const showResult = selectedAnswer !== null;

                  return (
                    <button
                      key={i}
                      onClick={() => handleAnswer(option)}
                      disabled={selectedAnswer !== null}
                      className={`w-full text-left px-5 py-4 rounded-2xl font-medium transition-all duration-300 border ${
                        showResult && isCorrect
                          ? 'bg-green-500/20 border-green-400/50 text-green-200'
                          : showResult && isSelected && !isCorrect
                          ? 'bg-red-500/20 border-red-400/50 text-red-200'
                          : isSelected
                          ? 'bg-purple-500/30 border-purple-400/50 text-white'
                          : 'bg-white/5 border-white/20 text-white/90 hover:bg-white/10'
                      }`}
                    >
                      <span className="mr-3 text-white/50">{String.fromCharCode(65 + i)}.</span>
                      {option}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer && (
                <div className="mt-4 p-4 backdrop-blur-md bg-blue-500/10 border border-blue-400/20 rounded-2xl">
                  <p className="text-blue-200 text-sm">{quizQuestions[currentQuestion].explanation}</p>
                </div>
              )}
            </div>

            {selectedAnswer && (
              <button
                onClick={handleNext}
                className="w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-orange-500/50 transition-all duration-300 transform hover:scale-105"
              >
                {currentQuestion + 1 >= quizQuestions.length ? 'See Results' : 'Next Question'}
              </button>
            )}
          </div>
        )}

        {/* Quiz Complete */}
        {quizComplete && (
          <div className="text-center space-y-6">
            <div className="inline-block backdrop-blur-md bg-gradient-to-br from-orange-500/30 to-red-500/30 rounded-full p-6 sm:p-8">
              <span className="text-4xl sm:text-5xl font-bold text-white">{score}/{quizQuestions.length}</span>
            </div>
            <p className="text-white/80 text-lg">
              {score === quizQuestions.length
                ? 'Perfect score! You really know your idioms!'
                : score >= quizQuestions.length * 0.7
                ? 'Great job! Keep learning more idioms!'
                : 'Good effort! Review the idioms and try again.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleStartQuiz}
                className="px-6 py-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
              >
                Try Again
              </button>
              <button
                onClick={handleResetQuiz}
                className="px-6 py-4 backdrop-blur-md bg-white/10 text-white rounded-2xl font-bold hover:bg-white/20 border border-white/20 transition-all duration-300"
              >
                Back to Explore
              </button>
            </div>
          </div>
        )}

        {/* Idioms List */}
        {!quizMode && idioms.length > 0 && (
          <div className="space-y-4">
            {idioms.map((idiom, i) => (
              <div
                key={i}
                className="backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 overflow-hidden transition-all duration-300 hover:bg-white/10"
              >
                <button
                  onClick={() => setExpandedIdiom(expandedIdiom === i ? null : i)}
                  className="w-full text-left p-5 flex justify-between items-center"
                >
                  <div>
                    <h3 className="text-lg font-bold text-white">&ldquo;{idiom.idiom}&rdquo;</h3>
                    <p className="text-white/70 text-sm mt-1">{idiom.meaning}</p>
                  </div>
                  <span className={`text-white/50 transition-transform duration-300 text-xl ${expandedIdiom === i ? 'rotate-180' : ''}`}>
                    &#9660;
                  </span>
                </button>

                {expandedIdiom === i && (
                  <div className="px-5 pb-5 space-y-3 border-t border-white/10 pt-4">
                    <div>
                      <h4 className="text-sm font-semibold text-orange-300 mb-1">Origin</h4>
                      <p className="text-white/80 text-sm">{idiom.origin}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-blue-300 mb-1">Examples</h4>
                      {idiom.examples.map((ex, j) => (
                        <p key={j} className="text-white/80 text-sm italic mb-1">&ldquo;{ex}&rdquo;</p>
                      ))}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-green-300 mb-1">Similar Expression</h4>
                      <p className="text-white/80 text-sm">{idiom.similar}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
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

export default IdiomsExplorer;
