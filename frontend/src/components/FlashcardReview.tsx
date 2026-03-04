import React, { useState, useEffect } from 'react';
import { getFlashcards, reviewFlashcard } from '../services/api';

interface FlashcardReviewProps {
  onBack: () => void;
}

interface Flashcard {
  id: number;
  front: string;
  back: string;
  category: string;
  next_review: string;
  review_count: number;
  ease_factor: number;
  interval: number;
}

const FlashcardReview: React.FC<FlashcardReviewProps> = ({ onBack }) => {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [dueCards, setDueCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reviewMode, setReviewMode] = useState<'due' | 'all'>('due');
  const [showResults, setShowResults] = useState(false);
  const [sessionStats, setSessionStats] = useState({ reviewed: 0, correct: 0 });
  const [shuffleEnabled, setShuffleEnabled] = useState<boolean>(() => {
    const stored = localStorage.getItem('flashcards_shuffle');
    return stored ? stored === 'true' : true;
  });
  const [autoFlipSeconds, setAutoFlipSeconds] = useState<number>(() => {
    const stored = localStorage.getItem('flashcards_autoflip');
    return stored ? Number(stored) : 0;
  });
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [skipped, setSkipped] = useState(0);

  useEffect(() => {
    loadFlashcards();
  }, [reviewMode]);

  useEffect(() => {
    localStorage.setItem('flashcards_shuffle', String(shuffleEnabled));
  }, [shuffleEnabled]);

  useEffect(() => {
    localStorage.setItem('flashcards_autoflip', String(autoFlipSeconds));
  }, [autoFlipSeconds]);

  useEffect(() => {
    if (showResults) return;
    const timer = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [showResults]);

  useEffect(() => {
    if (showResults) return;
    if (!autoFlipSeconds || isFlipped) return;
    const timeout = setTimeout(() => {
      setIsFlipped(true);
    }, autoFlipSeconds * 1000);
    return () => clearTimeout(timeout);
  }, [autoFlipSeconds, currentIndex, isFlipped, showResults]);

  useEffect(() => {
    if (showResults) return;
    const handler = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (event.key === ' ') {
        event.preventDefault();
        setIsFlipped(prev => !prev);
      }
      if (!isFlipped) return;
      if (event.key === '1') handleRating(0);
      if (event.key === '2') handleRating(2);
      if (event.key === '3') handleRating(3);
      if (event.key === '4') handleRating(5);
      if (event.key.toLowerCase() === 's') handleSkip();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isFlipped, showResults, currentIndex, flashcards]);

  const shuffleArray = (items: Flashcard[]) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const loadFlashcards = async () => {
    try {
      setLoading(true);
      const cards = await getFlashcards(reviewMode === 'due');
      const ordered = shuffleEnabled ? shuffleArray(cards) : cards;
      setFlashcards(ordered);
      if (reviewMode === 'due') {
        setDueCards(cards);
      }
      setCurrentIndex(0);
      setIsFlipped(false);
      setShowResults(false);
      setElapsedSeconds(0);
      setSkipped(0);
      setSessionStats({ reviewed: 0, correct: 0 });
    } catch (err) {
      console.error('Error loading flashcards:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRating = async (quality: number) => {
    const currentCard = flashcards[currentIndex];
    if (!currentCard) return;

    try {
      await reviewFlashcard(currentCard.id, quality);

      // Update session stats
      setSessionStats(prev => ({
        reviewed: prev.reviewed + 1,
        correct: prev.correct + (quality >= 3 ? 1 : 0)
      }));

      // Move to next card
      if (currentIndex < flashcards.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setIsFlipped(false);
      } else {
        setShowResults(true);
      }
    } catch (err) {
      console.error('Error reviewing flashcard:', err);
      alert('Failed to save review');
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleSkip = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
      setSkipped(prev => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const handleRestart = () => {
    loadFlashcards();
    setSessionStats({ reviewed: 0, correct: 0 });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
          <p className="mt-4 text-white text-lg">Loading flashcards...</p>
        </div>
      </div>
    );
  }

  if (showResults) {
    const accuracy = sessionStats.reviewed > 0
      ? Math.round((sessionStats.correct / sessionStats.reviewed) * 100)
      : 0;

    return (
      <div className="max-w-4xl mx-auto">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-10 text-center">
          <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 mb-6">
            Review Complete!
          </h2>
          <div className="mb-8">
            <div className="text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 mb-3">
              {accuracy}%
            </div>
            <p className="text-2xl text-white/90">
              {sessionStats.correct} correct out of {sessionStats.reviewed}
            </p>
            <p className="text-sm text-white/70 mt-2">
              Skipped: {skipped} â€¢ Time: {formatTime(elapsedSeconds)}
            </p>
          </div>

          <div className="space-y-5 mb-10">
            {accuracy >= 90 && (
              <div className="backdrop-blur-md bg-green-500/20 border-2 border-green-400/40 rounded-2xl p-5">
                <p className="text-green-200 font-bold text-xl">
                  🌟 Excellent! You're mastering these concepts!
                </p>
              </div>
            )}
            {accuracy >= 70 && accuracy < 90 && (
              <div className="backdrop-blur-md bg-blue-500/20 border-2 border-blue-400/40 rounded-2xl p-5">
                <p className="text-blue-200 font-bold text-xl">
                  👍 Good job! Keep reviewing to improve further.
                </p>
              </div>
            )}
            {accuracy < 70 && (
              <div className="backdrop-blur-md bg-yellow-500/20 border-2 border-yellow-400/40 rounded-2xl p-5">
                <p className="text-yellow-200 font-bold text-xl">
                  💪 Keep practicing! These will become easier with more review.
                </p>
              </div>
            )}
          </div>

          <div className="flex gap-5 justify-center">
            <button
              onClick={handleRestart}
              className="px-8 py-4 backdrop-blur-md bg-purple-500/30 text-white rounded-2xl font-bold hover:bg-purple-500/40 border border-purple-400/30 shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Review Again
            </button>
            <button
              onClick={onBack}
              className="px-8 py-4 backdrop-blur-md bg-white/10 text-white rounded-2xl font-bold hover:bg-white/20 border border-white/20 shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Back to Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (flashcards.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-10 text-center">
          <div className="text-7xl mb-6 filter drop-shadow-lg">🃏</div>
          <h2 className="text-3xl font-bold text-white mb-4">
            {reviewMode === 'due' ? 'No Cards Due for Review' : 'No Flashcards Created Yet'}
          </h2>
          <p className="text-white/80 text-lg mb-8">
            {reviewMode === 'due'
              ? 'Great job! You\'ve reviewed all due flashcards. Check back later or review all cards.'
              : 'Flashcards are automatically created from your corrections during practice.'}
          </p>
          <div className="flex gap-5 justify-center">
            {reviewMode === 'due' && (
              <button
                onClick={() => setReviewMode('all')}
                className="px-8 py-4 backdrop-blur-md bg-purple-500/30 text-white rounded-2xl font-bold hover:bg-purple-500/40 border border-purple-400/30 shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                Review All Cards
              </button>
            )}
            <button
              onClick={onBack}
              className="px-8 py-4 backdrop-blur-md bg-white/10 text-white rounded-2xl font-bold hover:bg-white/20 border border-white/20 shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentCard = flashcards[currentIndex];
  const progress = ((currentIndex + 1) / flashcards.length) * 100;
  const nextCards = flashcards.slice(currentIndex + 1, currentIndex + 4);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-6 py-3 backdrop-blur-md bg-white/10 hover:bg-white/20 text-white rounded-2xl font-medium transition-all duration-300 border border-white/20 shadow-lg transform hover:scale-105"
            >
              <span className="text-xl">←</span>
              <span>Back</span>
            </button>
            <div className="flex gap-3">
              <button
                onClick={() => setReviewMode('due')}
                className={`px-5 py-3 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 ${
                  reviewMode === 'due'
                    ? 'backdrop-blur-md bg-purple-500/40 text-white border-2 border-purple-400/50 shadow-xl'
                    : 'backdrop-blur-md bg-white/10 text-white/80 hover:bg-white/20 border border-white/20'
                }`}
              >
                Due Only ({dueCards.length})
              </button>
              <button
                onClick={() => setReviewMode('all')}
                className={`px-5 py-3 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 ${
                  reviewMode === 'all'
                    ? 'backdrop-blur-md bg-purple-500/40 text-white border-2 border-purple-400/50 shadow-xl'
                    : 'backdrop-blur-md bg-white/10 text-white/80 hover:bg-white/20 border border-white/20'
                }`}
              >
                All Cards
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center mb-3">
            <h2 className="text-2xl font-bold text-white">Flashcard Review</h2>
            <span className="text-sm text-white/80 backdrop-blur-sm bg-white/10 px-4 py-2 rounded-xl">
              Card {currentIndex + 1} of {flashcards.length}
            </span>
          </div>
          <div className="w-full backdrop-blur-md bg-white/20 rounded-full h-3 border border-white/30">
            <div
              className="bg-gradient-to-r from-purple-400 to-pink-400 h-3 rounded-full transition-all duration-300 shadow-lg"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="flex items-center justify-between backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl px-5 py-4">
            <div>
              <p className="text-xs text-white/70 font-semibold">Shuffle</p>
              <p className="text-sm text-white font-bold">{shuffleEnabled ? 'On' : 'Off'}</p>
            </div>
            <button
              onClick={() => setShuffleEnabled(prev => !prev)}
              className="px-4 py-2 backdrop-blur-md bg-white/10 border border-white/20 rounded-xl text-sm text-white hover:bg-white/20 transition-all duration-300"
            >
              Toggle
            </button>
          </div>
          <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl px-5 py-4">
            <label className="block text-xs text-white/70 font-semibold mb-2">Auto flip (seconds)</label>
            <select
              value={autoFlipSeconds}
              onChange={(e) => setAutoFlipSeconds(Number(e.target.value))}
              className="w-full px-4 py-2 border border-white/30 rounded-xl text-sm text-white backdrop-blur-md bg-white/10 focus:ring-2 focus:ring-purple-400 transition-all duration-300"
            >
              <option value={0} className="bg-slate-800">Off</option>
              <option value={3} className="bg-slate-800">3</option>
              <option value={5} className="bg-slate-800">5</option>
              <option value={8} className="bg-slate-800">8</option>
            </select>
          </div>
          <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl px-5 py-4">
            <p className="text-xs text-white/70 font-semibold mb-1">Shortcuts</p>
            <p className="text-sm text-white">Space: flip â€¢ 1-4: rate â€¢ S: skip</p>
          </div>
        </div>

        {/* Flashcard */}
        <div className="mb-8">
          <div
            onClick={handleFlip}
            className="relative backdrop-blur-xl bg-gradient-to-br from-purple-500/30 to-blue-500/30 border-4 border-purple-400/50 rounded-3xl p-10 min-h-80 flex items-center justify-center cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-300"
            style={{ perspective: '1000px' }}
          >
            <div className="text-center">
              {!isFlipped ? (
                <div>
                  <div className="text-sm font-bold text-purple-300 mb-4 uppercase tracking-wider">Question</div>
                  <div className="text-3xl font-bold text-white mb-8 leading-relaxed">
                    {currentCard.front}
                  </div>
                  <div className="text-sm text-white/70 backdrop-blur-sm bg-white/10 px-4 py-2 rounded-xl inline-block">
                    Click to reveal answer
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-sm font-bold text-green-300 mb-4 uppercase tracking-wider">Answer</div>
                  <div className="text-xl text-white mb-8 whitespace-pre-wrap leading-relaxed">
                    {currentCard.back}
                  </div>
                  <div className="text-sm text-white/70 backdrop-blur-sm bg-white/10 px-4 py-2 rounded-xl inline-block">
                    Rate your knowledge below
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between text-xs text-white/70 gap-2">
            <span className="backdrop-blur-sm bg-white/10 px-3 py-1 rounded-lg">Category: {currentCard.category}</span>
            <span className="backdrop-blur-sm bg-white/10 px-3 py-1 rounded-lg">Reviewed: {currentCard.review_count} times</span>
            <span className="backdrop-blur-sm bg-white/10 px-3 py-1 rounded-lg">Next review: {currentCard.next_review}</span>
          </div>
        </div>

        {nextCards.length > 0 && (
          <div className="mb-8 backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-5">
            <div className="text-xs text-white/70 font-bold mb-3 uppercase tracking-wider">Up next</div>
            <ul className="space-y-2 text-sm text-white">
              {nextCards.map((card) => (
                <li key={card.id} className="truncate backdrop-blur-sm bg-white/5 px-3 py-2 rounded-xl">{card.front}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Rating Buttons (shown only when flipped) */}
        {isFlipped && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button
                onClick={() => handleRating(0)}
                className="px-5 py-4 backdrop-blur-md bg-red-500/30 text-red-200 rounded-2xl font-bold hover:bg-red-500/40 transition-all duration-300 border-2 border-red-400/40 shadow-xl transform hover:scale-105"
              >
                ❌ Wrong
                <div className="text-xs mt-1 font-normal">Review tomorrow</div>
              </button>
              <button
                onClick={() => handleRating(2)}
                className="px-5 py-4 backdrop-blur-md bg-yellow-500/30 text-yellow-200 rounded-2xl font-bold hover:bg-yellow-500/40 transition-all duration-300 border-2 border-yellow-400/40 shadow-xl transform hover:scale-105"
              >
                😐 Hard
                <div className="text-xs mt-1 font-normal">Review in 3 days</div>
              </button>
              <button
                onClick={() => handleRating(3)}
                className="px-5 py-4 backdrop-blur-md bg-blue-500/30 text-blue-200 rounded-2xl font-bold hover:bg-blue-500/40 transition-all duration-300 border-2 border-blue-400/40 shadow-xl transform hover:scale-105"
              >
                👍 Good
                <div className="text-xs mt-1 font-normal">Review in 1 week</div>
              </button>
              <button
                onClick={() => handleRating(5)}
                className="px-5 py-4 backdrop-blur-md bg-green-500/30 text-green-200 rounded-2xl font-bold hover:bg-green-500/40 transition-all duration-300 border-2 border-green-400/40 shadow-xl transform hover:scale-105"
              >
                ✅ Easy
                <div className="text-xs mt-1 font-normal">Review in 2 weeks</div>
              </button>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                onClick={handleSkip}
                className="px-6 py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl hover:bg-white/20 border border-white/20 transition-all duration-300 font-medium"
              >
                Skip
              </button>
            </div>
          </div>
        )}

        {/* Info */}
        <div className="mt-8 backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-l-4 border-blue-400 p-6 rounded-3xl shadow-xl">
          <h3 className="font-bold text-blue-200 mb-3 text-lg">How Spaced Repetition Works:</h3>
          <ul className="space-y-2 text-sm text-white/90">
            <li className="flex items-start gap-2">
              <span className="text-blue-300">•</span>
              <span>Cards you know well appear less frequently</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-300">•</span>
              <span>Difficult cards come back sooner for more practice</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-300">•</span>
              <span>This optimizes your learning and long-term retention</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-300">•</span>
              <span>Be honest with your ratings for best results!</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FlashcardReview;


