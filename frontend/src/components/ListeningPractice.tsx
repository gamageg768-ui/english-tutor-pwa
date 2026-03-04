import React, { useState, useRef } from 'react';
import { getListeningExercise } from '../services/api';
import { ListeningExercise } from '../types';

interface ListeningPracticeProps {
  onBack: () => void;
}

const ListeningPractice: React.FC<ListeningPracticeProps> = ({ onBack }) => {
  const [level, setLevel] = useState('B1');
  const [topic, setTopic] = useState('daily life');
  const [exercise, setExercise] = useState<ListeningExercise | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [speed, setSpeed] = useState(1);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  const topics = [
    'daily life', 'travel', 'shopping', 'restaurant', 'workplace',
    'school', 'weather', 'hobbies', 'health', 'technology'
  ];

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setExercise(null);
    setAnswers({});
    setShowResults(false);
    setShowTranscript(false);
    try {
      const data = await getListeningExercise(level, topic);
      setExercise(data);
    } catch {
      setError('Failed to generate exercise. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = () => {
    if (!exercise) return;

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(exercise.passage);
    utterance.rate = speed;
    utterance.lang = 'en-US';
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    speechRef.current = utterance;
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleAnswer = (questionIndex: number, answer: string) => {
    if (showResults) return;
    setAnswers((prev) => ({ ...prev, [questionIndex]: answer }));
  };

  const handleCheckAnswers = () => {
    setShowResults(true);
    setShowTranscript(true);
  };

  const getScore = () => {
    if (!exercise) return 0;
    let correct = 0;
    exercise.questions.forEach((q, i) => {
      if (answers[i] === q.correct_answer) correct++;
    });
    return correct;
  };

  const handleReset = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setExercise(null);
    setAnswers({});
    setShowResults(false);
    setShowTranscript(false);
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
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 mb-2">
            Listening Comprehension
          </h2>
          <p className="text-white/70 text-lg">
            Listen to passages and test your understanding with comprehension questions.
          </p>
        </div>

        {!exercise && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-cyan-400 focus:border-transparent text-white transition-all duration-300"
                >
                  <option value="A1" className="bg-slate-800">A1 - Beginner</option>
                  <option value="A2" className="bg-slate-800">A2 - Elementary</option>
                  <option value="B1" className="bg-slate-800">B1 - Intermediate</option>
                  <option value="B2" className="bg-slate-800">B2 - Upper Intermediate</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Topic</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-cyan-400 focus:border-transparent text-white transition-all duration-300"
                >
                  {topics.map((t) => (
                    <option key={t} value={t} className="bg-slate-800">
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Generating Exercise...
                </span>
              ) : (
                'Generate Listening Exercise'
              )}
            </button>
          </div>
        )}

        {exercise && (
          <div className="space-y-6">
            <div className="backdrop-blur-md bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-400/30 rounded-3xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">{exercise.title}</h3>

              {/* Audio Controls */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-4">
                <button
                  onClick={handlePlay}
                  className={`px-6 py-3 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 ${
                    isPlaying
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:shadow-lg hover:shadow-cyan-500/50'
                  }`}
                >
                  {isPlaying ? '&#9724; Stop' : '&#9654; Play Audio'}
                </button>

                <div className="flex items-center gap-2">
                  <span className="text-white/70 text-sm">Speed:</span>
                  {[0.75, 1, 1.25].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSpeed(s)}
                      className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                        speed === s
                          ? 'bg-cyan-500 text-white'
                          : 'bg-white/10 text-white/70 hover:bg-white/20'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="ml-auto px-4 py-2 backdrop-blur-md bg-white/10 text-white/80 rounded-xl text-sm font-medium border border-white/20 hover:bg-white/20 transition-all duration-300"
                >
                  {showTranscript ? 'Hide' : 'Show'} Transcript
                </button>
              </div>

              {showTranscript && (
                <div className="backdrop-blur-md bg-white/5 rounded-2xl p-4 border border-white/10 mb-4">
                  <p className="text-white/90 leading-relaxed">{exercise.passage}</p>
                </div>
              )}

              {exercise.key_vocabulary && exercise.key_vocabulary.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  <span className="text-sm text-white/70">Key words:</span>
                  {exercise.key_vocabulary.map((word, i) => (
                    <span key={i} className="px-2 py-1 bg-white/10 text-cyan-200 text-xs rounded-lg border border-white/20">
                      {word}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Questions */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">Comprehension Questions</h3>
              {exercise.questions.map((q, qi) => (
                <div key={qi} className="backdrop-blur-md bg-white/5 rounded-3xl p-5 border border-white/10">
                  <p className="text-white font-medium mb-3">
                    {qi + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((option, oi) => {
                      const isSelected = answers[qi] === option;
                      const isCorrect = option === q.correct_answer;
                      const showAnswer = showResults;

                      return (
                        <button
                          key={oi}
                          onClick={() => handleAnswer(qi, option)}
                          disabled={showResults}
                          className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-300 border ${
                            showAnswer && isCorrect
                              ? 'bg-green-500/20 border-green-400/50 text-green-200'
                              : showAnswer && isSelected && !isCorrect
                              ? 'bg-red-500/20 border-red-400/50 text-red-200'
                              : isSelected
                              ? 'bg-cyan-500/20 border-cyan-400/50 text-white'
                              : 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10'
                          }`}
                        >
                          <span className="mr-2 text-white/50">{String.fromCharCode(65 + oi)}.</span>
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {showResults && answers[qi] !== q.correct_answer && (
                    <p className="mt-2 text-sm text-blue-200 bg-blue-500/10 p-3 rounded-xl">{q.explanation}</p>
                  )}
                </div>
              ))}
            </div>

            {!showResults && (
              <button
                onClick={handleCheckAnswers}
                disabled={Object.keys(answers).length < exercise.questions.length}
                className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
              >
                Check Answers ({Object.keys(answers).length}/{exercise.questions.length} answered)
              </button>
            )}

            {showResults && (
              <div className="space-y-4">
                <div className="text-center backdrop-blur-md bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-3xl p-6 border border-cyan-400/20">
                  <span className="text-3xl sm:text-4xl font-bold text-white">
                    {getScore()}/{exercise.questions.length}
                  </span>
                  <p className="text-white/70 mt-2">
                    {getScore() === exercise.questions.length
                      ? 'Perfect listening skills!'
                      : getScore() >= exercise.questions.length * 0.7
                      ? 'Great comprehension!'
                      : 'Keep practicing your listening!'}
                  </p>
                </div>
                <button
                  onClick={handleReset}
                  className="w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 transform hover:scale-105"
                >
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

export default ListeningPractice;
