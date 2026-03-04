import React, { useState } from 'react';
import { generateErrorCorrection, checkErrorCorrections } from '../services/api';
import { ErrorCorrectionExercise, PlantedError, ErrorCorrectionResult } from '../types';

interface ErrorCorrectionPracticeProps {
  onBack: () => void;
}

const ErrorCorrectionPractice: React.FC<ErrorCorrectionPracticeProps> = ({ onBack }) => {
  const [level, setLevel] = useState('B1');
  const [topic, setTopic] = useState('daily life');
  const [errorCount, setErrorCount] = useState(5);
  const [exercise, setExercise] = useState<ErrorCorrectionExercise | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedWords, setSelectedWords] = useState<Set<number>>(new Set());
  const [corrections, setCorrections] = useState<Record<number, string>>({});
  const [result, setResult] = useState<ErrorCorrectionResult | null>(null);
  const [checking, setChecking] = useState(false);

  const topics = ['daily life', 'travel', 'technology', 'food', 'weather', 'school', 'workplace', 'health', 'shopping', 'hobbies'];

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setExercise(null);
    setSelectedWords(new Set());
    setCorrections({});
    setResult(null);
    try {
      const data = await generateErrorCorrection(level, topic, errorCount);
      setExercise(data);
    } catch {
      setError('Failed to generate exercise. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const words = exercise ? exercise.passage_with_errors.split(/(\s+)/) : [];

  const toggleWord = (index: number) => {
    if (result) return;
    const word = words[index].trim();
    if (!word) return;

    const newSelected = new Set(selectedWords);
    if (newSelected.has(index)) {
      newSelected.delete(index);
      const newCorrections = { ...corrections };
      delete newCorrections[index];
      setCorrections(newCorrections);
    } else {
      newSelected.add(index);
    }
    setSelectedWords(newSelected);
  };

  const handleCheck = async () => {
    if (!exercise) return;
    setChecking(true);

    const userCorrections = Array.from(selectedWords).map((idx) => ({
      wrong: words[idx].replace(/[.,!?;:'"]/g, ''),
      correct: corrections[idx] || ''
    })).filter((c) => c.correct);

    try {
      const data = await checkErrorCorrections(userCorrections, exercise.errors);
      setResult(data);
    } catch {
      setError('Failed to check corrections. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const isErrorWord = (word: string): PlantedError | undefined => {
    if (!exercise) return undefined;
    const clean = word.replace(/[.,!?;:'"]/g, '').toLowerCase();
    return exercise.errors.find((e) => e.wrong.toLowerCase() === clean);
  };

  const getWordColor = (index: number) => {
    const word = words[index].trim();
    if (!word) return '';
    if (!result) {
      if (selectedWords.has(index)) return 'bg-amber-500/40 border-amber-400 text-amber-100';
      return 'hover:bg-white/20 cursor-pointer';
    }

    const errorMatch = isErrorWord(word);
    if (errorMatch) {
      const userFixed = Array.from(selectedWords).some((idx) => {
        const w = words[idx].replace(/[.,!?;:'"]/g, '').toLowerCase();
        return w === errorMatch.wrong.toLowerCase() && corrections[idx]?.toLowerCase() === errorMatch.correct.toLowerCase();
      });
      if (userFixed) return 'bg-green-500/40 border-green-400 text-green-100';
      return 'bg-red-500/40 border-red-400 text-red-100';
    }
    if (selectedWords.has(index)) return 'bg-orange-500/40 border-orange-400 text-orange-100';
    return '';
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
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 via-pink-400 to-fuchsia-400 mb-2">
            Error Correction Practice
          </h2>
          <p className="text-white/70 text-lg">
            Find and fix deliberate errors in the text to sharpen your proofreading skills.
          </p>
        </div>

        {!exercise && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Level</label>
                <select value={level} onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-rose-400 focus:border-transparent text-white transition-all duration-300">
                  <option value="A2" className="bg-slate-800">A2 - Elementary</option>
                  <option value="B1" className="bg-slate-800">B1 - Intermediate</option>
                  <option value="B2" className="bg-slate-800">B2 - Upper Intermediate</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Topic</label>
                <select value={topic} onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-rose-400 focus:border-transparent text-white transition-all duration-300">
                  {topics.map((t) => (
                    <option key={t} value={t} className="bg-slate-800">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Errors: {errorCount}</label>
                <input type="range" min={3} max={8} value={errorCount} onChange={(e) => setErrorCount(Number(e.target.value))}
                  className="w-full accent-rose-400" />
                <div className="flex justify-between text-xs text-white/50 mt-1">
                  <span>3 (Easy)</span><span>8 (Hard)</span>
                </div>
              </div>
            </div>

            <button onClick={handleGenerate} disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-rose-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Generating Exercise...
                </span>
              ) : 'Generate Exercise'}
            </button>
          </div>
        )}

        {exercise && (
          <div className="space-y-6">
            <div className="backdrop-blur-md bg-white/5 rounded-3xl p-5 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-rose-300">
                  Find {exercise.error_count} errors in this passage
                </h3>
                <span className="px-3 py-1 bg-rose-500/30 text-rose-200 text-xs font-bold rounded-full">
                  {selectedWords.size} selected
                </span>
              </div>

              <p className="text-sm text-white/50 mb-4">Click on words you think contain errors, then type the correction below.</p>

              {/* Clickable passage */}
              <div className="flex flex-wrap gap-0.5 leading-relaxed text-base sm:text-lg mb-4">
                {words.map((word, i) => {
                  if (!word.trim()) return <span key={i}>{word}</span>;
                  return (
                    <span
                      key={i}
                      onClick={() => toggleWord(i)}
                      className={`px-1 py-0.5 rounded-lg border border-transparent transition-all duration-200 ${getWordColor(i)} ${!result ? 'cursor-pointer' : ''}`}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>

              {/* Correction inputs */}
              {selectedWords.size > 0 && !result && (
                <div className="space-y-3 mt-4 pt-4 border-t border-white/10">
                  <h4 className="text-sm font-semibold text-white/70">Your Corrections:</h4>
                  {Array.from(selectedWords).sort().map((idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <span className="text-rose-300 text-sm font-bold line-through min-w-[80px]">{words[idx]}</span>
                      <span className="text-white/50">&rarr;</span>
                      <input
                        type="text"
                        value={corrections[idx] || ''}
                        onChange={(e) => setCorrections((prev) => ({ ...prev, [idx]: e.target.value }))}
                        placeholder="Correct word..."
                        className="flex-1 px-4 py-2 backdrop-blur-md bg-white/10 border border-white/20 rounded-xl text-white text-sm placeholder-white/40"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!result && (
              <button onClick={handleCheck} disabled={checking || selectedWords.size === 0 || Object.keys(corrections).length === 0}
                className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
                {checking ? 'Checking...' : `Check Corrections (${Object.values(corrections).filter(Boolean).length} fixes)`}
              </button>
            )}

            {result && (
              <div className="space-y-4">
                <div className="text-center backdrop-blur-md bg-gradient-to-br from-rose-500/20 to-pink-500/20 rounded-3xl p-6 border border-rose-400/20">
                  <span className="text-3xl sm:text-4xl font-bold text-white">{result.score}%</span>
                  <p className="text-white/70 mt-2">{result.feedback}</p>
                </div>

                {result.missed_errors.length > 0 && (
                  <div className="backdrop-blur-md bg-red-500/10 rounded-3xl p-5 border border-red-400/20">
                    <h4 className="text-sm font-semibold text-red-300 mb-3">Missed Errors ({result.missed_errors.length})</h4>
                    {result.missed_errors.map((e, i) => (
                      <div key={i} className="mb-2 text-sm">
                        <span className="text-red-300 line-through">{e.wrong}</span>
                        <span className="text-white/50 mx-2">&rarr;</span>
                        <span className="text-green-300">{e.correct}</span>
                        <span className="text-white/60 ml-2">({e.type})</span>
                        <p className="text-white/60 text-xs mt-0.5">{e.explanation}</p>
                      </div>
                    ))}
                  </div>
                )}

                {result.correct_fixes.length > 0 && (
                  <div className="backdrop-blur-md bg-green-500/10 rounded-3xl p-5 border border-green-400/20">
                    <h4 className="text-sm font-semibold text-green-300 mb-3">Correctly Found ({result.correct_fixes.length})</h4>
                    {result.correct_fixes.map((e, i) => (
                      <div key={i} className="mb-2 text-sm">
                        <span className="text-red-300 line-through">{e.wrong}</span>
                        <span className="text-white/50 mx-2">&rarr;</span>
                        <span className="text-green-300">{e.correct}</span>
                        <span className="text-white/60 ml-2">&#10003;</span>
                      </div>
                    ))}
                  </div>
                )}

                <button onClick={() => { setExercise(null); setSelectedWords(new Set()); setCorrections({}); setResult(null); }}
                  className="w-full px-6 py-4 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-rose-500/50 transition-all duration-300 transform hover:scale-105">
                  Try Another Exercise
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

export default ErrorCorrectionPractice;
