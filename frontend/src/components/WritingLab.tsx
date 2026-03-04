import React, { useState } from 'react';
import { getWritingPrompt, evaluateWriting } from '../services/api';
import { WritingPrompt, WritingEvaluation } from '../types';

interface WritingLabProps {
  onBack: () => void;
}

const WritingLab: React.FC<WritingLabProps> = ({ onBack }) => {
  const [level, setLevel] = useState('B1');
  const [topic, setTopic] = useState('general');
  const [prompt, setPrompt] = useState<WritingPrompt | null>(null);
  const [text, setText] = useState('');
  const [evaluation, setEvaluation] = useState<WritingEvaluation | null>(null);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const topics = [
    { value: 'general', label: 'General' },
    { value: 'daily life', label: 'Daily Life' },
    { value: 'travel', label: 'Travel' },
    { value: 'technology', label: 'Technology' },
    { value: 'education', label: 'Education' },
    { value: 'environment', label: 'Environment' },
    { value: 'health', label: 'Health' },
    { value: 'business', label: 'Business' },
    { value: 'culture', label: 'Culture' },
    { value: 'food', label: 'Food & Cooking' },
  ];

  const handleGetPrompt = async () => {
    setLoading(true);
    setError(null);
    setEvaluation(null);
    setText('');
    try {
      const data = await getWritingPrompt(level, topic);
      setPrompt(data);
    } catch {
      setError('Failed to generate writing prompt. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!text.trim() || !prompt) return;
    setEvaluating(true);
    setError(null);
    try {
      const data = await evaluateWriting(text, prompt.prompt, level);
      setEvaluation(data);
    } catch {
      setError('Failed to evaluate writing. Please try again.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleReset = () => {
    setPrompt(null);
    setText('');
    setEvaluation(null);
    setError(null);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const ScoreBar = ({ label, score }: { label: string; score: number }) => (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-white/80 font-medium">{label}</span>
        <span className="text-white font-bold">{score}/10</span>
      </div>
      <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            score >= 8 ? 'bg-gradient-to-r from-green-400 to-emerald-500' :
            score >= 6 ? 'bg-gradient-to-r from-blue-400 to-cyan-500' :
            score >= 4 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
            'bg-gradient-to-r from-red-400 to-pink-500'
          }`}
          style={{ width: `${score * 10}%` }}
        />
      </div>
    </div>
  );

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
          <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">
            Writing Lab
          </h2>
          <p className="text-white/70 text-lg">
            Practice your writing skills and get AI-powered feedback on grammar, vocabulary, coherence, and style.
          </p>
        </div>

        {!prompt && !evaluation && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-3">English Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white transition-all duration-300"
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
                  className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white transition-all duration-300"
                >
                  {topics.map((t) => (
                    <option key={t.value} value={t.value} className="bg-slate-800">{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleGetPrompt}
              disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Generating Prompt...
                </span>
              ) : (
                'Get Writing Prompt'
              )}
            </button>
          </div>
        )}

        {prompt && !evaluation && (
          <div className="space-y-6">
            <div className="backdrop-blur-md bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-3xl p-6">
              <h3 className="text-xl font-bold text-white mb-2">{prompt.title}</h3>
              <p className="text-white/90 mb-4">{prompt.prompt}</p>
              <div className="flex gap-3 flex-wrap">
                <span className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-bold rounded-full">
                  {prompt.level}
                </span>
                <span className="px-3 py-1.5 backdrop-blur-md bg-white/10 text-white/90 text-xs font-bold rounded-full border border-white/20">
                  ~{prompt.suggested_word_count} words
                </span>
              </div>
              {prompt.tips && prompt.tips.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-white/70 mb-2">Tips:</h4>
                  <ul className="space-y-1">
                    {prompt.tips.map((tip, i) => (
                      <li key={i} className="text-sm text-white/80 flex items-start gap-2">
                        <span className="text-blue-300">&#8226;</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {prompt.vocabulary_hints && prompt.vocabulary_hints.length > 0 && (
                <div className="mt-4 flex gap-2 flex-wrap">
                  <span className="text-sm text-white/70">Useful words:</span>
                  {prompt.vocabulary_hints.map((word, i) => (
                    <span key={i} className="px-2 py-1 bg-white/10 text-white/90 text-xs rounded-lg border border-white/20">
                      {word}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="text-sm font-semibold text-white/80">Your Writing</label>
                <span className={`text-sm font-medium ${
                  wordCount >= (prompt.suggested_word_count || 100) ? 'text-green-300' : 'text-white/50'
                }`}>
                  {wordCount} / {prompt.suggested_word_count || 100} words
                </span>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Start writing here..."
                rows={10}
                className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white placeholder-white/50 resize-none transition-all duration-300"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleSubmit}
                disabled={evaluating || !text.trim()}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
              >
                {evaluating ? (
                  <span className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Evaluating...
                  </span>
                ) : (
                  'Submit for Evaluation'
                )}
              </button>
              <button
                onClick={handleReset}
                className="px-6 py-4 backdrop-blur-md bg-white/10 text-white rounded-2xl font-bold hover:bg-white/20 border border-white/20 transition-all duration-300"
              >
                New Prompt
              </button>
            </div>
          </div>
        )}

        {evaluation && (
          <div className="space-y-6">
            <div className="text-center mb-4">
              <div className="inline-block backdrop-blur-md bg-gradient-to-br from-purple-500/30 to-blue-500/30 rounded-full p-6 sm:p-8 mb-4">
                <span className="text-4xl sm:text-5xl font-bold text-white">{evaluation.scores.overall}/10</span>
              </div>
              <p className="text-white/80 text-lg">{evaluation.summary}</p>
            </div>

            <div className="backdrop-blur-md bg-white/5 rounded-3xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">Score Breakdown</h3>
              <ScoreBar label="Grammar" score={evaluation.scores.grammar} />
              <ScoreBar label="Vocabulary" score={evaluation.scores.vocabulary} />
              <ScoreBar label="Coherence" score={evaluation.scores.coherence} />
              <ScoreBar label="Style" score={evaluation.scores.style} />
              <ScoreBar label="Task Completion" score={evaluation.scores.task_completion} />
            </div>

            {evaluation.strengths && evaluation.strengths.length > 0 && (
              <div className="backdrop-blur-md bg-green-500/10 rounded-3xl p-6 border border-green-400/20">
                <h3 className="text-lg font-bold text-green-300 mb-3">Strengths</h3>
                <ul className="space-y-2">
                  {evaluation.strengths.map((s, i) => (
                    <li key={i} className="text-white/90 flex items-start gap-2">
                      <span className="text-green-400">&#10003;</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {evaluation.corrections && evaluation.corrections.length > 0 && (
              <div className="backdrop-blur-md bg-red-500/10 rounded-3xl p-6 border border-red-400/20">
                <h3 className="text-lg font-bold text-red-300 mb-3">Corrections</h3>
                <div className="space-y-3">
                  {evaluation.corrections.map((c, i) => (
                    <div key={i} className="backdrop-blur-md bg-white/5 rounded-2xl p-4 border border-white/10">
                      <div className="flex gap-3 items-center mb-2">
                        <span className="line-through text-red-300">{c.original}</span>
                        <span className="text-white/50">&rarr;</span>
                        <span className="text-green-300 font-medium">{c.corrected}</span>
                      </div>
                      <p className="text-white/60 text-sm">{c.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {evaluation.suggestions && evaluation.suggestions.length > 0 && (
              <div className="backdrop-blur-md bg-blue-500/10 rounded-3xl p-6 border border-blue-400/20">
                <h3 className="text-lg font-bold text-blue-300 mb-3">Suggestions</h3>
                <ul className="space-y-2">
                  {evaluation.suggestions.map((s, i) => (
                    <li key={i} className="text-white/90 flex items-start gap-2">
                      <span className="text-blue-400">&#8226;</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {evaluation.improved_version && (
              <div className="backdrop-blur-md bg-purple-500/10 rounded-3xl p-6 border border-purple-400/20">
                <h3 className="text-lg font-bold text-purple-300 mb-3">Improved Version</h3>
                <p className="text-white/90 leading-relaxed">{evaluation.improved_version}</p>
              </div>
            )}

            <button
              onClick={handleReset}
              className="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
            >
              Try Another Writing Prompt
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

export default WritingLab;
