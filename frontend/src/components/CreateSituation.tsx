import React, { useState } from 'react';
import { generateCustomSituation, saveCustomSituation } from '../services/api';
import { Situation } from '../types';

interface CreateSituationProps {
  onBack: () => void;
  onSituationCreated: (situation: Situation) => void;
}

const CreateSituation: React.FC<CreateSituationProps> = ({ onBack, onSituationCreated }) => {
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState('A2');
  const [loading, setLoading] = useState(false);
  const [generatedSituation, setGeneratedSituation] = useState<Situation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!description.trim()) {
      setError('Please enter a description for your situation');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const situation = await generateCustomSituation(description, level);
      setGeneratedSituation(situation);
    } catch (err) {
      setError('Failed to generate situation. Please try again.');
      console.error('Error generating situation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!generatedSituation) return;

    setLoading(true);
    setError(null);

    try {
      const saved = await saveCustomSituation(generatedSituation);
      onSituationCreated(saved);
    } catch (err) {
      setError('Failed to save situation. Please try again.');
      console.error('Error saving situation:', err);
      setLoading(false);
    }
  };

  const handleReset = () => {
    setGeneratedSituation(null);
    setDescription('');
    setError(null);
  };

  if (generatedSituation) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8">
          <div className="mb-6">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-5 py-2.5 backdrop-blur-md bg-white/10 hover:bg-white/20 text-white rounded-2xl font-medium transition-all duration-300 border border-white/20 shadow-lg transform hover:scale-105"
            >
              <span className="text-xl">&larr;</span>
              <span>Create Another Situation</span>
            </button>
          </div>

          <div className="backdrop-blur-md bg-gradient-to-br from-green-500/20 to-blue-500/20 border-2 border-green-400/30 rounded-3xl p-6 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white">{generatedSituation.title}</h2>
                <div className="flex gap-2 mt-3">
                  <span className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-bold rounded-full shadow-lg">
                    {generatedSituation.level}
                  </span>
                  <span className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-bold rounded-full shadow-lg">
                    Custom
                  </span>
                  <span className="px-3 py-1.5 backdrop-blur-md bg-white/10 text-white/90 text-xs font-bold rounded-full border border-white/20">
                    {generatedSituation.domain}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-white/70 mb-1">Description</h3>
                <p className="text-white/90">{generatedSituation.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="backdrop-blur-md bg-white/5 rounded-2xl p-4 border border-white/10">
                  <h3 className="text-sm font-semibold text-white/70 mb-1">Your Role</h3>
                  <p className="text-white/90">{generatedSituation.user_role}</p>
                </div>
                <div className="backdrop-blur-md bg-white/5 rounded-2xl p-4 border border-white/10">
                  <h3 className="text-sm font-semibold text-white/70 mb-1">AI Role</h3>
                  <p className="text-white/90">{generatedSituation.role}</p>
                </div>
              </div>

              <div className="backdrop-blur-md bg-white/5 rounded-2xl p-4 border border-white/10">
                <h3 className="text-sm font-semibold text-white/70 mb-1">Goal</h3>
                <p className="text-white/90">{generatedSituation.goal}</p>
              </div>

              <div className="backdrop-blur-md bg-white/5 rounded-2xl p-4 border border-white/10">
                <h3 className="text-sm font-semibold text-white/70 mb-1">Module</h3>
                <p className="text-white/90">{generatedSituation.module}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {loading ? 'Saving...' : 'Save & Start Practicing'}
            </button>
            <button
              onClick={handleReset}
              disabled={loading}
              className="px-6 py-4 backdrop-blur-md bg-white/10 text-white rounded-2xl font-bold hover:bg-white/20 border border-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
            >
              Regenerate
            </button>
          </div>

          {error && (
            <div className="mt-4 p-4 backdrop-blur-md bg-red-500/20 border border-red-400/30 rounded-2xl">
              <p className="text-red-200 text-sm font-medium">{error}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8">
        <div className="mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-2.5 backdrop-blur-md bg-white/10 hover:bg-white/20 text-white rounded-2xl font-medium transition-all duration-300 border border-white/20 shadow-lg transform hover:scale-105"
          >
            <span className="text-xl">&larr;</span>
            <span>Back to Situations</span>
          </button>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">Create Custom Situation</h2>
          <p className="text-white/70 text-lg">
            Describe any situation you'd like to practice, and AI will create a custom conversation scenario for you.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-white/80 mb-3">
              Describe Your Situation
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Example: I want to practice ordering food at a French restaurant, or asking for directions to the nearest pharmacy, or having a job interview for a software engineer position..."
              rows={5}
              className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white placeholder-white/50 resize-none transition-all duration-300"
            />
            <p className="text-xs text-white/50 mt-2">
              Be specific! Include details like location, purpose, or any special requirements.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-white/80 mb-3">
              English Level
            </label>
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

          <button
            onClick={handleGenerate}
            disabled={loading || !description.trim()}
            className="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Generating with AI...
              </span>
            ) : (
              '✨ Generate Situation with AI'
            )}
          </button>

          {error && (
            <div className="p-4 backdrop-blur-md bg-red-500/20 border border-red-400/30 rounded-2xl">
              <p className="text-red-200 text-sm font-medium">{error}</p>
            </div>
          )}
        </div>

        <div className="mt-8 backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-l-4 border-blue-400 p-6 rounded-3xl shadow-xl">
          <h3 className="font-bold text-blue-200 mb-3 text-lg">Examples of Great Situations:</h3>
          <ul className="space-y-2 text-sm text-white/90">
            <li className="flex items-start gap-2"><span className="text-blue-300">&bull;</span><span>"Negotiating salary during a job offer at a tech company"</span></li>
            <li className="flex items-start gap-2"><span className="text-blue-300">&bull;</span><span>"Reporting a lost passport at the embassy while traveling"</span></li>
            <li className="flex items-start gap-2"><span className="text-blue-300">&bull;</span><span>"Discussing symptoms with a doctor at a walk-in clinic"</span></li>
            <li className="flex items-start gap-2"><span className="text-blue-300">&bull;</span><span>"Ordering custom furniture at a home decor store"</span></li>
            <li className="flex items-start gap-2"><span className="text-blue-300">&bull;</span><span>"Asking a professor for a letter of recommendation"</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CreateSituation;
