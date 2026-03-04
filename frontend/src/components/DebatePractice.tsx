import React, { useState } from 'react';
import { generateDebateTopic, submitDebateArgument, concludeDebate } from '../services/api';
import { DebateTopic, DebateExchange, DebateConclusion } from '../types';

interface DebatePracticeProps {
  onBack: () => void;
}

const DebatePractice: React.FC<DebatePracticeProps> = ({ onBack }) => {
  const [level, setLevel] = useState('B2');
  const [category, setCategory] = useState('technology');
  const [debate, setDebate] = useState<DebateTopic | null>(null);
  const [exchanges, setExchanges] = useState<DebateExchange[]>([]);
  const [argument, setArgument] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [concluding, setConcluding] = useState(false);
  const [conclusion, setConclusion] = useState<DebateConclusion | null>(null);
  const [error, setError] = useState<string | null>(null);

  const categories = ['technology', 'education', 'environment', 'society', 'health', 'culture', 'economics', 'science'];

  const handleStart = async () => {
    setLoading(true);
    setError(null);
    setExchanges([]);
    setConclusion(null);
    try {
      const data = await generateDebateTopic(level, category);
      setDebate(data);
    } catch {
      setError('Failed to generate debate topic. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitArgument = async () => {
    if (!debate || !argument.trim()) return;
    setSubmitting(true);
    setError(null);

    const userExchange: DebateExchange = { role: 'user', content: argument };
    const newExchanges = [...exchanges, userExchange];
    setExchanges(newExchanges);
    setArgument('');

    try {
      const response = await submitDebateArgument(debate.topic, debate.your_position, argument, newExchanges, level);
      const opponentExchange: DebateExchange = {
        role: 'opponent',
        content: response.counter_argument,
        evaluation: response.evaluation
      };
      setExchanges([...newExchanges, opponentExchange]);
    } catch {
      setError('Failed to get response. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConclude = async () => {
    if (!debate) return;
    setConcluding(true);
    try {
      const data = await concludeDebate(debate.topic, debate.your_position, exchanges, level);
      setConclusion(data);
    } catch {
      setError('Failed to conclude debate. Please try again.');
    } finally {
      setConcluding(false);
    }
  };

  const handleReset = () => {
    setDebate(null);
    setExchanges([]);
    setConclusion(null);
    setArgument('');
  };

  const wordCount = argument.trim().split(/\s+/).filter(Boolean).length;

  const ScoreBar = ({ label, score, max = 10 }: { label: string; score: number; max?: number }) => (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-white/70">{label}</span>
        <span className="text-white font-bold">{score}/{max}</span>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-300"
          style={{ width: `${(score / max) * 100}%` }} />
      </div>
    </div>
  );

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
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 mb-2">
            Debate Practice
          </h2>
          <p className="text-white/70 text-lg">
            Argue your position and sharpen your persuasive writing skills with AI-powered feedback.
          </p>
        </div>

        {!debate && !conclusion && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Level</label>
                <select value={level} onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-amber-400 focus:border-transparent text-white transition-all duration-300">
                  <option value="B1" className="bg-slate-800">B1 - Intermediate</option>
                  <option value="B2" className="bg-slate-800">B2 - Upper Intermediate</option>
                  <option value="C1" className="bg-slate-800">C1 - Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-amber-400 focus:border-transparent text-white transition-all duration-300">
                  {categories.map((c) => (
                    <option key={c} value={c} className="bg-slate-800">{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            <button onClick={handleStart} disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-amber-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Generating Topic...
                </span>
              ) : 'Start Debate'}
            </button>
          </div>
        )}

        {debate && !conclusion && (
          <div className="space-y-6">
            {/* Topic Card */}
            <div className="backdrop-blur-md bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-400/30 rounded-3xl p-5 sm:p-8">
              <h3 className="text-xl font-bold text-white mb-2">{debate.topic}</h3>
              <div className="flex items-center gap-3 mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${debate.your_position === 'for' ? 'bg-green-500/30 text-green-200' : 'bg-red-500/30 text-red-200'
                  }`}>
                  Your position: {debate.your_position.toUpperCase()}
                </span>
              </div>
              <p className="text-white/80 text-sm mb-4">{debate.background}</p>

              {debate.key_points && debate.key_points.length > 0 && (
                <div className="mb-3">
                  <h4 className="text-sm font-semibold text-amber-300 mb-2">Key Points to Consider:</h4>
                  <ul className="space-y-1">
                    {debate.key_points.map((p, i) => (
                      <li key={i} className="text-white/70 text-sm flex items-start gap-2">
                        <span className="text-amber-400 mt-0.5">&#8226;</span> {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {debate.useful_phrases && debate.useful_phrases.length > 0 && (
                <div className="flex gap-2 flex-wrap mt-3">
                  <span className="text-xs text-white/50">Useful phrases:</span>
                  {debate.useful_phrases.map((p, i) => (
                    <span key={i} className="px-2 py-1 bg-white/10 text-amber-200 text-xs rounded-lg border border-white/20">{p}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Exchange History */}
            {exchanges.length > 0 && (
              <div className="space-y-4">
                {exchanges.map((ex, i) => (
                  <div key={i} className={`flex ${ex.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-3xl p-4 sm:p-5 ${ex.role === 'user'
                        ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-400/30'
                        : 'bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-400/30'
                      }`}>
                      <p className="text-xs text-white/50 mb-2 font-semibold">
                        {ex.role === 'user' ? 'You' : 'Opponent'}
                      </p>
                      <p className="text-white/90 text-sm leading-relaxed">{ex.content}</p>

                      {ex.evaluation && (
                        <div className="mt-3 pt-3 border-t border-white/10">
                          <div className="flex gap-3 flex-wrap">
                            <span className="px-2 py-1 bg-white/10 text-xs rounded-lg text-white/70">
                              Argument: <span className="text-amber-300 font-bold">{ex.evaluation.argument_strength}/10</span>
                            </span>
                            <span className="px-2 py-1 bg-white/10 text-xs rounded-lg text-white/70">
                              Language: <span className="text-green-300 font-bold">{ex.evaluation.language_quality}/10</span>
                            </span>
                            <span className="px-2 py-1 bg-white/10 text-xs rounded-lg text-white/70">
                              Persuasion: <span className="text-blue-300 font-bold">{ex.evaluation.persuasiveness}/10</span>
                            </span>
                          </div>
                          {ex.evaluation.corrections && ex.evaluation.corrections.length > 0 && (
                            <div className="mt-2">
                              {ex.evaluation.corrections.map((c, ci) => (
                                <p key={ci} className="text-xs text-red-200 mt-1">
                                  <span className="line-through">{c.original}</span> &rarr; <span className="text-green-200">{c.corrected}</span>
                                </p>
                              ))}
                            </div>
                          )}
                          {ex.evaluation.suggestions && ex.evaluation.suggestions.length > 0 && (
                            <div className="mt-2">
                              {ex.evaluation.suggestions.map((s, si) => (
                                <p key={si} className="text-xs text-blue-200 mt-1">&#128161; {s}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Argument Input */}
            <div>
              <textarea value={argument} onChange={(e) => setArgument(e.target.value)}
                placeholder="Write your argument here (minimum 30 words)..."
                rows={4}
                disabled={submitting}
                className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-amber-400 focus:border-transparent text-white placeholder-white/50 resize-none transition-all duration-300" />
              <p className="text-xs text-white/50 mt-1">{wordCount} words</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={handleSubmitArgument} disabled={submitting || wordCount < 10}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-amber-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105">
                {submitting ? (
                  <span className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Opponent is responding...
                  </span>
                ) : 'Submit Argument'}
              </button>

              {exchanges.length >= 4 && (
                <button onClick={handleConclude} disabled={concluding}
                  className="px-6 py-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 transition-all duration-300 transform hover:scale-105">
                  {concluding ? 'Evaluating...' : 'End Debate'}
                </button>
              )}
            </div>

            <button onClick={handleReset}
              className="w-full px-6 py-3 backdrop-blur-md bg-white/10 text-white/80 rounded-2xl font-medium hover:bg-white/20 border border-white/20 transition-all duration-300">
              Start New Debate
            </button>
          </div>
        )}

        {/* Conclusion */}
        {conclusion && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="inline-block backdrop-blur-md bg-gradient-to-br from-amber-500/30 to-orange-500/30 rounded-full p-6 sm:p-8 mb-4 border border-amber-400/30">
                <span className="text-4xl sm:text-5xl font-bold text-white">{conclusion.overall_score}%</span>
              </div>
              <p className="text-white/80 text-lg">{conclusion.summary}</p>
            </div>

            <div className="backdrop-blur-md bg-white/5 rounded-3xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">Score Breakdown</h3>
              <ScoreBar label="Argument Quality" score={conclusion.argument_score} />
              <ScoreBar label="Language Use" score={conclusion.language_score} />
              <ScoreBar label="Logical Structure" score={conclusion.logic_score} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="backdrop-blur-md bg-green-500/10 rounded-3xl p-5 border border-green-400/20">
                <h4 className="text-sm font-semibold text-green-300 mb-3">Strengths</h4>
                {conclusion.strengths.map((s, i) => (
                  <p key={i} className="text-white/80 text-sm mb-1">&#10003; {s}</p>
                ))}
              </div>
              <div className="backdrop-blur-md bg-orange-500/10 rounded-3xl p-5 border border-orange-400/20">
                <h4 className="text-sm font-semibold text-orange-300 mb-3">Areas to Improve</h4>
                {conclusion.improvements.map((s, i) => (
                  <p key={i} className="text-white/80 text-sm mb-1">&#9888; {s}</p>
                ))}
              </div>
            </div>

            <button onClick={handleReset}
              className="w-full px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-amber-500/50 transition-all duration-300 transform hover:scale-105">
              Start New Debate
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

export default DebatePractice;
