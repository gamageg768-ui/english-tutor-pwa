import React, { useState } from 'react';
import { getCollocations, getCollocationQuiz, lookupCollocations } from '../services/api';
import { Collocation, CollocationQuizQuestion } from '../types';

interface CollocationsPracticeProps {
  onBack: () => void;
}

const CollocationsPractice: React.FC<CollocationsPracticeProps> = ({ onBack }) => {
  const [mode, setMode] = useState<'browse' | 'quiz' | 'lookup'>('browse');
  const [category, setCategory] = useState('daily life');
  const [level, setLevel] = useState('B1');
  const [collocations, setCollocations] = useState<Collocation[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<CollocationQuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lookupWord, setLookupWord] = useState('');
  const [lookupResults, setLookupResults] = useState<Array<{ collocation: string; meaning: string; example: string }>>([]);
  const [expandedCard, setExpandedCard] = useState<number | null>(null);

  const categories = ['daily life', 'business', 'academic', 'travel', 'emotions', 'health', 'food', 'weather', 'sports', 'technology'];

  const handleBrowse = async () => {
    setLoading(true);
    setError(null);
    setCollocations([]);
    try {
      const data = await getCollocations(category, level);
      setCollocations(data.collocations || []);
    } catch {
      setError('Failed to load collocations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = async () => {
    setLoading(true);
    setError(null);
    setQuizQuestions([]);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setQuizComplete(false);
    try {
      const data = await getCollocationQuiz(category, level, 'fill_blank');
      setQuizQuestions(data.questions || []);
    } catch {
      setError('Failed to load quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async () => {
    if (!lookupWord.trim()) return;
    setLoading(true);
    setError(null);
    setLookupResults([]);
    try {
      const data = await lookupCollocations(lookupWord.trim());
      setLookupResults(data.collocations || []);
    } catch {
      setError('Failed to look up collocations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(answer);
    if (answer === quizQuestions[currentQuestion].correct_answer) {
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

  return (
    <div className="max-w-4xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-4 sm:p-8">
        <div className="mb-6">
          <button onClick={onBack}
            className="flex items-center gap-2 px-5 py-2.5 backdrop-blur-md bg-white/10 hover:bg-white/20 text-white rounded-2xl font-medium transition-all duration-300 border border-white/20 shadow-lg transform hover:scale-105">
            <span className="text-xl">&larr;</span>
            <span>Back</span>
          </button>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 mb-2">
            Collocations Practice
          </h2>
          <p className="text-white/70 text-lg">
            Learn common English word combinations that sound natural together.
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="flex gap-2 mb-6">
          {([['browse', 'Browse'], ['quiz', 'Quiz'], ['lookup', 'Word Lookup']] as const).map(([m, label]) => (
            <button key={m} onClick={() => { setMode(m); setCollocations([]); setQuizQuestions([]); setLookupResults([]); setQuizComplete(false); }}
              className={`flex-1 px-4 py-3 rounded-2xl font-bold text-sm transition-all duration-300 ${
                mode === m
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg'
                  : 'backdrop-blur-md bg-white/10 text-white/80 border border-white/20 hover:bg-white/20'
              }`}>
              {label}
            </button>
          ))}
        </div>

        {/* Browse Mode */}
        {mode === 'browse' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-white/80 mb-3">Category</label>
              <div className="flex gap-2 flex-wrap">
                {categories.map((cat) => (
                  <button key={cat} onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-2xl text-sm font-medium transition-all duration-300 ${
                      category === cat
                        ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg'
                        : 'backdrop-blur-md bg-white/10 text-white/80 border border-white/20 hover:bg-white/20'
                    }`}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <select value={level} onChange={(e) => setLevel(e.target.value)}
                className="px-5 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-sky-400 focus:border-transparent text-white transition-all duration-300">
                <option value="A2" className="bg-slate-800">A2 - Elementary</option>
                <option value="B1" className="bg-slate-800">B1 - Intermediate</option>
                <option value="B2" className="bg-slate-800">B2 - Upper Intermediate</option>
              </select>
              <button onClick={handleBrowse} disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-sky-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
                {loading ? 'Loading...' : 'Explore Collocations'}
              </button>
            </div>

            {collocations.length > 0 && (
              <div className="space-y-3">
                {collocations.map((coll, i) => (
                  <div key={i} className="backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 overflow-hidden transition-all duration-300 hover:bg-white/10">
                    <button onClick={() => setExpandedCard(expandedCard === i ? null : i)}
                      className="w-full text-left p-5 flex justify-between items-center">
                      <div>
                        <h3 className="text-lg font-bold text-white">{coll.collocation}</h3>
                        <p className="text-white/70 text-sm mt-1">{coll.meaning}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-sky-500/20 text-sky-200 text-xs rounded-lg">{coll.word_type}</span>
                        <span className={`text-white/50 transition-transform duration-300 ${expandedCard === i ? 'rotate-180' : ''}`}>&#9660;</span>
                      </div>
                    </button>
                    {expandedCard === i && (
                      <div className="px-5 pb-5 space-y-3 border-t border-white/10 pt-4">
                        <div>
                          <h4 className="text-sm font-semibold text-blue-300 mb-1">Example</h4>
                          <p className="text-white/80 text-sm italic">&ldquo;{coll.example}&rdquo;</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-red-300 mb-1">Common Mistake</h4>
                          <p className="text-white/80 text-sm"><span className="line-through text-red-300">{coll.common_mistake}</span> &rarr; <span className="text-green-300">{coll.collocation}</span></p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quiz Mode */}
        {mode === 'quiz' && !quizComplete && quizQuestions.length === 0 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-white/80 mb-3">Category</label>
              <div className="flex gap-2 flex-wrap">
                {categories.map((cat) => (
                  <button key={cat} onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-2xl text-sm font-medium transition-all duration-300 ${
                      category === cat
                        ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg'
                        : 'backdrop-blur-md bg-white/10 text-white/80 border border-white/20 hover:bg-white/20'
                    }`}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <select value={level} onChange={(e) => setLevel(e.target.value)}
                className="px-5 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-sky-400 focus:border-transparent text-white transition-all duration-300">
                <option value="A2" className="bg-slate-800">A2 - Elementary</option>
                <option value="B1" className="bg-slate-800">B1 - Intermediate</option>
                <option value="B2" className="bg-slate-800">B2 - Upper Intermediate</option>
              </select>
              <button onClick={handleStartQuiz} disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
                {loading ? 'Loading...' : 'Start Quiz'}
              </button>
            </div>
          </div>
        )}

        {mode === 'quiz' && !quizComplete && quizQuestions.length > 0 && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-white/70 text-sm font-medium">
                Question {currentQuestion + 1} of {quizQuestions.length}
              </span>
              <span className="text-white font-bold">Score: {score}/{quizQuestions.length}</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-sky-400 to-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }} />
            </div>

            <div className="backdrop-blur-md bg-white/5 rounded-3xl p-6 border border-white/10">
              <p className="text-sm text-sky-300 font-semibold mb-2">{quizQuestions[currentQuestion].collocation}</p>
              <p className="text-xl text-white font-bold mb-6">{quizQuestions[currentQuestion].sentence}</p>

              <div className="space-y-3">
                {quizQuestions[currentQuestion].options.map((option, i) => {
                  const isSelected = selectedAnswer === option;
                  const isCorrect = option === quizQuestions[currentQuestion].correct_answer;
                  const showResult = selectedAnswer !== null;

                  return (
                    <button key={i} onClick={() => handleAnswer(option)} disabled={selectedAnswer !== null}
                      className={`w-full text-left px-5 py-4 rounded-2xl font-medium transition-all duration-300 border ${
                        showResult && isCorrect ? 'bg-green-500/20 border-green-400/50 text-green-200'
                        : showResult && isSelected && !isCorrect ? 'bg-red-500/20 border-red-400/50 text-red-200'
                        : isSelected ? 'bg-sky-500/30 border-sky-400/50 text-white'
                        : 'bg-white/5 border-white/20 text-white/90 hover:bg-white/10'
                      }`}>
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
              <button onClick={handleNext}
                className="w-full px-6 py-4 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-sky-500/50 transition-all duration-300 transform hover:scale-105">
                {currentQuestion + 1 >= quizQuestions.length ? 'See Results' : 'Next Question'}
              </button>
            )}
          </div>
        )}

        {/* Quiz Complete */}
        {mode === 'quiz' && quizComplete && (
          <div className="text-center space-y-6">
            <div className="inline-block backdrop-blur-md bg-gradient-to-br from-sky-500/30 to-blue-500/30 rounded-full p-6 sm:p-8">
              <span className="text-4xl sm:text-5xl font-bold text-white">{score}/{quizQuestions.length}</span>
            </div>
            <p className="text-white/80 text-lg">
              {score === quizQuestions.length ? 'Perfect! You know your collocations!'
                : score >= quizQuestions.length * 0.7 ? 'Great job! Keep learning more collocations!'
                : 'Good effort! Review the collocations and try again.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={handleStartQuiz}
                className="px-6 py-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105">
                Try Again
              </button>
              <button onClick={() => { setQuizQuestions([]); setQuizComplete(false); }}
                className="px-6 py-4 backdrop-blur-md bg-white/10 text-white rounded-2xl font-bold hover:bg-white/20 border border-white/20 transition-all duration-300">
                Back to Setup
              </button>
            </div>
          </div>
        )}

        {/* Lookup Mode */}
        {mode === 'lookup' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <input type="text" value={lookupWord} onChange={(e) => setLookupWord(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
                placeholder="Type a word (e.g., make, take, get)..."
                className="flex-1 px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-sky-400 focus:border-transparent text-white placeholder-white/50 transition-all duration-300" />
              <button onClick={handleLookup} disabled={loading || !lookupWord.trim()}
                className="px-6 py-3.5 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-sky-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
                {loading ? 'Searching...' : 'Look Up'}
              </button>
            </div>

            {lookupResults.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-white">Collocations with &ldquo;{lookupWord}&rdquo;</h3>
                {lookupResults.map((item, i) => (
                  <div key={i} className="backdrop-blur-md bg-white/5 rounded-3xl p-5 border border-white/10">
                    <h4 className="text-white font-bold">{item.collocation}</h4>
                    <p className="text-white/70 text-sm mt-1">{item.meaning}</p>
                    <p className="text-white/60 text-sm italic mt-1">&ldquo;{item.example}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}

            {!loading && lookupResults.length === 0 && lookupWord && (
              <p className="text-white/50 text-center py-8">Type a word and click "Look Up" to find collocations.</p>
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

export default CollocationsPractice;
