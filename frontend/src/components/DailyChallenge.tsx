import React, { useState, useEffect } from 'react';
import { getDailyChallenge, completeDailyChallenge } from '../services/api';

interface DailyChallengeProps {
  onBack: () => void;
}

const DailyChallenge: React.FC<DailyChallengeProps> = ({ onBack }) => {
  const [challenge, setChallenge] = useState<any>(null);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userInput, setUserInput] = useState('');
  const [completed, setCompleted] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    loadChallenge();
  }, []);

  const loadChallenge = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDailyChallenge();
      setChallenge(data.challenge);
      setAlreadyCompleted(data.already_completed);
      setStreak(data.challenge?.streak || 0);
      if (data.already_completed) {
        setCompleted(true);
      }
    } catch {
      setError('Failed to load daily challenge. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!challenge) return;
    setCompleting(true);
    try {
      const data = await completeDailyChallenge(challenge.challenge_type, 100);
      setCompleted(true);
      setStreak(data.streak || streak + 1);
    } catch {
      setError('Failed to complete challenge. Please try again.');
    } finally {
      setCompleting(false);
    }
  };

  const getChallengeIcon = (type: string) => {
    switch (type) {
      case 'writing': return '&#9997;';
      case 'idiom': return '&#128172;';
      case 'listening': return '&#127911;';
      case 'grammar': return '&#128218;';
      case 'vocabulary': return '&#128214;';
      default: return '&#11088;';
    }
  };

  const getChallengeGradient = (type: string) => {
    switch (type) {
      case 'writing': return 'from-blue-500/20 to-purple-500/20';
      case 'idiom': return 'from-orange-500/20 to-red-500/20';
      case 'listening': return 'from-cyan-500/20 to-blue-500/20';
      case 'grammar': return 'from-green-500/20 to-teal-500/20';
      case 'vocabulary': return 'from-pink-500/20 to-rose-500/20';
      default: return 'from-purple-500/20 to-indigo-500/20';
    }
  };

  const getChallengeColor = (type: string) => {
    switch (type) {
      case 'writing': return 'border-purple-400/30';
      case 'idiom': return 'border-orange-400/30';
      case 'listening': return 'border-cyan-400/30';
      case 'grammar': return 'border-green-400/30';
      case 'vocabulary': return 'border-pink-400/30';
      default: return 'border-white/20';
    }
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
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 mb-2">
            Daily Challenge
          </h2>
          <p className="text-white/70 text-lg">
            Complete a new challenge every day to build your streak and improve your English!
          </p>
        </div>

        {/* Streak Display */}
        <div className="flex justify-center mb-8">
          <div className="backdrop-blur-md bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-400/30 rounded-3xl px-6 sm:px-8 py-4 sm:py-5 text-center">
            <div className="text-3xl sm:text-4xl font-bold text-white mb-1">{streak}</div>
            <div className="text-sm text-yellow-200/80 font-medium">Day Streak</div>
            <div className="flex justify-center gap-1 mt-2">
              {[...Array(Math.min(streak, 7))].map((_, i) => (
                <span key={i} className="text-lg" dangerouslySetInnerHTML={{ __html: '&#128293;' }} />
              ))}
              {streak === 0 && <span className="text-white/50 text-sm">Start your streak today!</span>}
            </div>
          </div>
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block">
              <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
            </div>
            <p className="mt-4 text-white/70">Loading today's challenge...</p>
          </div>
        )}

        {!loading && challenge && !completed && (
          <div className="space-y-6">
            {/* Challenge Card */}
            <div className={`backdrop-blur-md bg-gradient-to-br ${getChallengeGradient(challenge.challenge_type)} border ${getChallengeColor(challenge.challenge_type)} rounded-3xl p-5 sm:p-8`}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl" dangerouslySetInnerHTML={{ __html: getChallengeIcon(challenge.challenge_type) }} />
                <div>
                  <h3 className="text-xl font-bold text-white">{challenge.title}</h3>
                  <span className="text-sm text-white/60">{challenge.challenge_date}</span>
                </div>
              </div>

              <p className="text-white/90 text-lg leading-relaxed mb-6">{challenge.description}</p>

              {/* Input Area */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-white/80 mb-3">Your Response</label>
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Write your response here..."
                  rows={6}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-yellow-400 focus:border-transparent text-white placeholder-white/50 resize-none transition-all duration-300"
                />
                <p className="text-xs text-white/50 mt-2">
                  {userInput.trim().split(/\s+/).filter(Boolean).length} words written
                </p>
              </div>
            </div>

            <button
              onClick={handleComplete}
              disabled={completing || !userInput.trim()}
              className="w-full px-6 py-4 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-yellow-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {completing ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Completing...
                </span>
              ) : (
                'Complete Challenge'
              )}
            </button>
          </div>
        )}

        {/* Completion Screen */}
        {!loading && completed && (
          <div className="text-center space-y-6 py-8">
            <div className="inline-block backdrop-blur-md bg-gradient-to-br from-yellow-500/30 to-orange-500/30 rounded-full p-8 sm:p-10 border border-yellow-400/30">
              <span className="text-5xl sm:text-6xl">&#127942;</span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                {alreadyCompleted ? "Already Completed!" : "Challenge Complete!"}
              </h3>
              <p className="text-white/70 text-lg">
                {alreadyCompleted
                  ? "You've already completed today's challenge. Come back tomorrow!"
                  : `Great job! Your streak is now ${streak} day${streak !== 1 ? 's' : ''}!`}
              </p>
            </div>

            <div className="backdrop-blur-md bg-white/5 rounded-3xl p-6 border border-white/10 max-w-md mx-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-yellow-300">{streak}</div>
                  <div className="text-sm text-white/60">Day Streak</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-green-300">100</div>
                  <div className="text-sm text-white/60">Points Earned</div>
                </div>
              </div>
            </div>

            <div className="backdrop-blur-md bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-3xl p-6 border border-blue-400/20 max-w-md mx-auto">
              <p className="text-white/80 text-sm">
                {streak >= 7
                  ? "Incredible! A whole week of daily practice! You're making amazing progress!"
                  : streak >= 3
                  ? "Fantastic consistency! Keep up this daily habit for even better results!"
                  : "Great start! Try to come back tomorrow to build your streak!"}
              </p>
            </div>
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

export default DailyChallenge;
