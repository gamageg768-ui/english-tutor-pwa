import React, { useState, useRef } from 'react';
import { getPronunciationExercise } from '../services/api';
import { PronunciationExercise } from '../types';

interface PronunciationPracticeProps {
  onBack: () => void;
}

const PronunciationPractice: React.FC<PronunciationPracticeProps> = ({ onBack }) => {
  const [difficulty, setDifficulty] = useState('medium');
  const [exercises, setExercises] = useState<PronunciationExercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const recognitionRef = useRef<any>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setExercises([]);
    setCurrentIndex(0);
    setSpokenText('');
    setAccuracy(null);
    try {
      const data = await getPronunciationExercise(difficulty);
      setExercises(data.exercises || []);
    } catch {
      setError('Failed to load exercises. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleListen = () => {
    if (!exercises[currentIndex]) return;
    const utterance = new SpeechSynthesisUtterance(exercises[currentIndex].text);
    utterance.rate = 0.8;
    utterance.lang = 'en-US';
    utterance.onend = () => setIsPlaying(false);
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleRecord = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in your browser. Try Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSpokenText(transcript);
      calculateAccuracy(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setError('Could not recognize speech. Try again.');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    setSpokenText('');
    setAccuracy(null);
    recognition.start();
  };

  const calculateAccuracy = (spoken: string) => {
    if (!exercises[currentIndex]) return;
    const target = exercises[currentIndex].text.toLowerCase().replace(/[^a-z\s]/g, '');
    const spokenClean = spoken.toLowerCase().replace(/[^a-z\s]/g, '');

    const targetWords = target.split(/\s+/);
    const spokenWords = spokenClean.split(/\s+/);

    let matches = 0;
    targetWords.forEach((word, i) => {
      if (spokenWords[i] && spokenWords[i] === word) matches++;
    });

    const acc = Math.round((matches / targetWords.length) * 100);
    setAccuracy(acc);
  };

  const currentExercise = exercises[currentIndex];

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'tongue_twister': return 'Tongue Twister';
      case 'minimal_pair': return 'Minimal Pairs';
      case 'phrase': return 'Phrase';
      default: return type;
    }
  };

  const getAccuracyColor = () => {
    if (accuracy === null) return '';
    if (accuracy >= 80) return 'text-green-300';
    if (accuracy >= 50) return 'text-yellow-300';
    return 'text-red-300';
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
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 via-teal-400 to-cyan-400 mb-2">
            Pronunciation Practice
          </h2>
          <p className="text-white/70 text-lg">
            Practice pronunciation with tongue twisters and speech recognition feedback.
          </p>
        </div>

        {exercises.length === 0 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-white/80 mb-3">Difficulty</label>
              <div className="flex gap-3">
                {['easy', 'medium', 'hard'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`flex-1 px-6 py-3 rounded-2xl font-bold transition-all duration-300 ${
                      difficulty === d
                        ? 'bg-gradient-to-r from-green-500 to-teal-600 text-white shadow-lg'
                        : 'backdrop-blur-md bg-white/10 text-white/80 border border-white/20 hover:bg-white/20'
                    }`}
                  >
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Loading Exercises...
                </span>
              ) : (
                'Start Practice'
              )}
            </button>
          </div>
        )}

        {currentExercise && (
          <div className="space-y-6">
            {/* Progress */}
            <div className="flex justify-between items-center">
              <span className="text-white/70 text-sm">
                Exercise {currentIndex + 1} of {exercises.length}
              </span>
              <span className="px-3 py-1.5 bg-gradient-to-r from-green-500 to-teal-600 text-white text-xs font-bold rounded-full">
                {getTypeLabel(currentExercise.type)}
              </span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-teal-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / exercises.length) * 100}%` }}
              />
            </div>

            {/* Exercise Card */}
            <div className="backdrop-blur-md bg-gradient-to-br from-green-500/20 to-teal-500/20 border border-green-400/30 rounded-3xl p-5 sm:p-8 text-center">
              <p className="text-lg sm:text-2xl font-bold text-white leading-relaxed mb-2">
                {currentExercise.text}
              </p>
              <p className="text-green-200/80 text-sm font-mono">{currentExercise.ipa}</p>
              <p className="text-sm text-white/60 mt-2">Focus: {currentExercise.focus_sound}</p>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <button
                onClick={handleListen}
                disabled={isPlaying}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-blue-500/50 disabled:opacity-50 transition-all duration-300 transform hover:scale-105"
              >
                {isPlaying ? 'Playing...' : '&#128266; Listen'}
              </button>

              <button
                onClick={handleRecord}
                className={`px-6 py-3 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-lg hover:shadow-green-500/50'
                }`}
              >
                {isListening ? '&#9724; Stop Recording' : '&#127908; Record Yourself'}
              </button>
            </div>

            {/* Results */}
            {spokenText && (
              <div className="backdrop-blur-md bg-white/5 rounded-3xl p-6 border border-white/10">
                <h4 className="text-sm font-semibold text-white/70 mb-2">You said:</h4>
                <p className="text-white text-lg mb-3">&ldquo;{spokenText}&rdquo;</p>

                {accuracy !== null && (
                  <div className="text-center">
                    <span className={`text-4xl font-bold ${getAccuracyColor()}`}>{accuracy}%</span>
                    <p className="text-white/60 text-sm mt-1">
                      {accuracy >= 80 ? 'Excellent pronunciation!' :
                       accuracy >= 50 ? 'Good effort, keep practicing!' :
                       'Try again, focus on each sound.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tips */}
            <div className="backdrop-blur-md bg-white/5 rounded-3xl p-5 border border-white/10">
              <h4 className="text-sm font-semibold text-green-300 mb-2">Tips</h4>
              <p className="text-white/80 text-sm mb-2">{currentExercise.tips}</p>
              <h4 className="text-sm font-semibold text-red-300 mt-3 mb-2">Common Mistakes</h4>
              <p className="text-white/80 text-sm">{currentExercise.common_mistakes}</p>
            </div>

            {/* Navigation */}
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setCurrentIndex((prev) => Math.max(0, prev - 1));
                  setSpokenText('');
                  setAccuracy(null);
                }}
                disabled={currentIndex === 0}
                className="flex-1 px-6 py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl font-bold hover:bg-white/20 border border-white/20 disabled:opacity-30 transition-all duration-300"
              >
                Previous
              </button>
              <button
                onClick={() => {
                  setCurrentIndex((prev) => Math.min(exercises.length - 1, prev + 1));
                  setSpokenText('');
                  setAccuracy(null);
                }}
                disabled={currentIndex >= exercises.length - 1}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-30 transition-all duration-300 transform hover:scale-105"
              >
                Next
              </button>
            </div>

            <button
              onClick={() => {
                setExercises([]);
                setCurrentIndex(0);
                setSpokenText('');
                setAccuracy(null);
              }}
              className="w-full px-6 py-3 backdrop-blur-md bg-white/10 text-white/80 rounded-2xl font-medium hover:bg-white/20 border border-white/20 transition-all duration-300"
            >
              Change Difficulty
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

export default PronunciationPractice;
