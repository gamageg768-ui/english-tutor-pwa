import React, { useState } from 'react';
import { generateSentenceExercises, checkSentence } from '../services/api';
import { SentenceExercise } from '../types';

interface SentenceBuilderProps {
  onBack: () => void;
}

const SentenceBuilder: React.FC<SentenceBuilderProps> = ({ onBack }) => {
  const [level, setLevel] = useState('B1');
  const [exerciseType, setExerciseType] = useState('scramble');
  const [grammarFocus, setGrammarFocus] = useState('mixed');
  const [exercises, setExercises] = useState<SentenceExercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Scramble state
  const [selectedWords, setSelectedWords] = useState<number[]>([]);
  // Fill-blank / transform / combine state
  const [userAnswer, setUserAnswer] = useState('');
  // Results
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [checking, setChecking] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const exerciseTypes = [
    { value: 'scramble', label: 'Word Scramble' },
    { value: 'fill_blank', label: 'Fill in the Blank' },
    { value: 'transform', label: 'Sentence Transform' },
    { value: 'combine', label: 'Combine Sentences' }
  ];

  const grammarOptions = ['mixed', 'past simple', 'present perfect', 'passive voice', 'reported speech', 'conditionals', 'modal verbs', 'comparatives', 'relative clauses', 'conjunctions'];

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setExercises([]);
    setCurrentIndex(0);
    setScore(0);
    setCompleted(false);
    resetExerciseState();
    try {
      const data = await generateSentenceExercises(level, exerciseType, grammarFocus, 5);
      setExercises(data.exercises || []);
    } catch {
      setError('Failed to generate exercises. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetExerciseState = () => {
    setSelectedWords([]);
    setUserAnswer('');
    setShowFeedback(false);
    setIsCorrect(false);
    setFeedback('');
  };

  const currentExercise = exercises[currentIndex];

  // Scramble: click to add/remove words
  const handleWordClick = (wordIndex: number) => {
    if (showFeedback) return;
    if (selectedWords.includes(wordIndex)) {
      setSelectedWords(selectedWords.filter((i) => i !== wordIndex));
    } else {
      setSelectedWords([...selectedWords, wordIndex]);
    }
  };

  const removeFromAnswer = (position: number) => {
    if (showFeedback) return;
    setSelectedWords(selectedWords.filter((_, i) => i !== position));
  };

  const getBuiltSentence = () => {
    if (!currentExercise?.scrambled_words) return '';
    return selectedWords.map((i) => currentExercise.scrambled_words![i]).join(' ');
  };

  const handleCheck = async () => {
    if (!currentExercise) return;
    setChecking(true);

    let userSentence = '';
    if (exerciseType === 'scramble') {
      userSentence = getBuiltSentence();
    } else {
      userSentence = userAnswer;
    }

    try {
      const result = await checkSentence(userSentence, currentExercise.correct_sentence, exerciseType, level);
      setIsCorrect(result.correct);
      setFeedback(result.feedback);
      if (result.correct || result.alternative_accepted) {
        setScore((prev) => prev + 1);
      }
    } catch {
      // Fallback: simple string comparison
      const clean = (s: string) => s.trim().toLowerCase().replace(/[.!?]+$/, '');
      const correct = clean(userSentence) === clean(currentExercise.correct_sentence);
      setIsCorrect(correct);
      setFeedback(correct ? 'Correct!' : `Expected: "${currentExercise.correct_sentence}"`);
      if (correct) setScore((prev) => prev + 1);
    } finally {
      setChecking(false);
      setShowFeedback(true);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= exercises.length) {
      setCompleted(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      resetExerciseState();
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
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 mb-2">
            Sentence Builder
          </h2>
          <p className="text-white/70 text-lg">
            Build sentences by scrambling words, filling blanks, transforming, or combining sentences.
          </p>
        </div>

        {exercises.length === 0 && !completed && (
          <div className="space-y-6">
            {/* Exercise Type Tabs */}
            <div>
              <label className="block text-sm font-semibold text-white/80 mb-3">Exercise Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {exerciseTypes.map((t) => (
                  <button key={t.value} onClick={() => setExerciseType(t.value)}
                    className={`px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-300 ${
                      exerciseType === t.value
                        ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg'
                        : 'backdrop-blur-md bg-white/10 text-white/80 border border-white/20 hover:bg-white/20'
                    }`}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Level</label>
                <select value={level} onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-violet-400 focus:border-transparent text-white transition-all duration-300">
                  <option value="A2" className="bg-slate-800">A2 - Elementary</option>
                  <option value="B1" className="bg-slate-800">B1 - Intermediate</option>
                  <option value="B2" className="bg-slate-800">B2 - Upper Intermediate</option>
                  <option value="C1" className="bg-slate-800">C1 - Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Grammar Focus</label>
                <select value={grammarFocus} onChange={(e) => setGrammarFocus(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-violet-400 focus:border-transparent text-white transition-all duration-300">
                  {grammarOptions.map((g) => (
                    <option key={g} value={g} className="bg-slate-800">{g.charAt(0).toUpperCase() + g.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            <button onClick={handleGenerate} disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-violet-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Generating Exercises...
                </span>
              ) : 'Start Practice'}
            </button>
          </div>
        )}

        {currentExercise && !completed && (
          <div className="space-y-6">
            {/* Progress */}
            <div className="flex justify-between items-center">
              <span className="text-white/70 text-sm">Exercise {currentIndex + 1} of {exercises.length}</span>
              <span className="text-white font-bold">Score: {score}/{exercises.length}</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-violet-400 to-purple-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / exercises.length) * 100}%` }} />
            </div>

            {/* Grammar point badge */}
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-violet-500/30 text-violet-200 text-xs font-bold rounded-full">{currentExercise.grammar_point}</span>
              {currentExercise.hint && (
                <span className="text-white/50 text-sm">Hint: {currentExercise.hint}</span>
              )}
            </div>

            {/* Scramble Mode */}
            {exerciseType === 'scramble' && currentExercise.scrambled_words && (
              <div className="space-y-4">
                <div className="backdrop-blur-md bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-400/30 rounded-3xl p-5 sm:p-8">
                  <h4 className="text-sm text-white/60 mb-4">Tap words to build the sentence:</h4>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {currentExercise.scrambled_words.map((word, i) => (
                      <button key={i} onClick={() => handleWordClick(i)} disabled={showFeedback}
                        className={`px-4 py-2.5 rounded-2xl font-bold text-sm transition-all duration-300 ${
                          selectedWords.includes(i)
                            ? 'bg-violet-500/30 text-violet-300 border border-violet-400/50 opacity-40'
                            : 'bg-white/15 text-white border border-white/30 hover:bg-white/25 hover:scale-105'
                        }`}>
                        {word}
                      </button>
                    ))}
                  </div>

                  {/* Built sentence */}
                  <div className="min-h-[60px] backdrop-blur-md bg-white/5 border-2 border-dashed border-white/20 rounded-2xl p-4 flex flex-wrap gap-2 items-center">
                    {selectedWords.length === 0 ? (
                      <span className="text-white/30 text-sm">Your sentence will appear here...</span>
                    ) : (
                      selectedWords.map((wordIdx, pos) => (
                        <button key={pos} onClick={() => removeFromAnswer(pos)} disabled={showFeedback}
                          className="px-3 py-2 bg-violet-500/30 text-white rounded-xl text-sm font-medium border border-violet-400/30 hover:bg-red-500/30 transition-all">
                          {currentExercise.scrambled_words![wordIdx]}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Fill Blank Mode */}
            {exerciseType === 'fill_blank' && currentExercise.sentence_with_blanks && (
              <div className="backdrop-blur-md bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-400/30 rounded-3xl p-5 sm:p-8">
                <p className="text-lg text-white font-medium mb-4">{currentExercise.sentence_with_blanks}</p>
                <input type="text" value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={showFeedback}
                  placeholder="Type the missing word(s)..."
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white placeholder-white/50 transition-all duration-300" />
              </div>
            )}

            {/* Transform Mode */}
            {exerciseType === 'transform' && currentExercise.original && (
              <div className="backdrop-blur-md bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-400/30 rounded-3xl p-5 sm:p-8">
                <p className="text-white/60 text-sm mb-2">Original sentence:</p>
                <p className="text-lg text-white font-medium mb-3">{currentExercise.original}</p>
                <p className="text-violet-300 text-sm font-semibold mb-4">&#9998; {currentExercise.instruction}</p>
                <textarea value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={showFeedback}
                  placeholder="Write the transformed sentence..."
                  rows={2}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white placeholder-white/50 resize-none transition-all duration-300" />
              </div>
            )}

            {/* Combine Mode */}
            {exerciseType === 'combine' && currentExercise.sentences_to_combine && (
              <div className="backdrop-blur-md bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-400/30 rounded-3xl p-5 sm:p-8">
                <p className="text-white/60 text-sm mb-3">Combine these sentences into one:</p>
                {currentExercise.sentences_to_combine.map((s, i) => (
                  <p key={i} className="text-lg text-white font-medium mb-2">{i + 1}. {s}</p>
                ))}
                <textarea value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={showFeedback}
                  placeholder="Write the combined sentence..."
                  rows={2}
                  className="w-full mt-3 px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white placeholder-white/50 resize-none transition-all duration-300" />
              </div>
            )}

            {/* Feedback */}
            {showFeedback && (
              <div className={`backdrop-blur-md ${isCorrect ? 'bg-green-500/10 border-green-400/20' : 'bg-red-500/10 border-red-400/20'} rounded-3xl p-5 border`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-2xl ${isCorrect ? 'text-green-300' : 'text-red-300'}`}>
                    {isCorrect ? '&#10003;' : '&#10007;'}
                  </span>
                  <span className={`font-bold ${isCorrect ? 'text-green-300' : 'text-red-300'}`}>
                    {isCorrect ? 'Correct!' : 'Not quite'}
                  </span>
                </div>
                <p className="text-white/80 text-sm">{feedback}</p>
                {!isCorrect && (
                  <p className="text-sm text-blue-200 mt-2">Correct answer: <span className="font-bold">{currentExercise.correct_sentence}</span></p>
                )}
                {currentExercise.explanation && (
                  <p className="text-white/60 text-xs mt-2">{currentExercise.explanation}</p>
                )}
              </div>
            )}

            {/* Actions */}
            {!showFeedback ? (
              <button onClick={handleCheck} disabled={checking || (exerciseType === 'scramble' ? selectedWords.length === 0 : !userAnswer.trim())}
                className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
                {checking ? 'Checking...' : 'Check Answer'}
              </button>
            ) : (
              <button onClick={handleNext}
                className="w-full px-6 py-4 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-violet-500/50 transition-all duration-300 transform hover:scale-105">
                {currentIndex + 1 >= exercises.length ? 'See Results' : 'Next Exercise'}
              </button>
            )}
          </div>
        )}

        {/* Completed */}
        {completed && (
          <div className="text-center space-y-6">
            <div className="inline-block backdrop-blur-md bg-gradient-to-br from-violet-500/30 to-purple-500/30 rounded-full p-6 sm:p-8">
              <span className="text-4xl sm:text-5xl font-bold text-white">{score}/{exercises.length}</span>
            </div>
            <p className="text-white/80 text-lg">
              {score === exercises.length ? 'Perfect! You nailed every sentence!'
                : score >= exercises.length * 0.7 ? 'Great work on your sentence construction!'
                : 'Keep practicing to improve your sentence skills!'}
            </p>
            <button onClick={() => { setExercises([]); setCompleted(false); setScore(0); resetExerciseState(); }}
              className="px-8 py-4 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-violet-500/50 transition-all duration-300 transform hover:scale-105">
              Practice Again
            </button>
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

export default SentenceBuilder;
