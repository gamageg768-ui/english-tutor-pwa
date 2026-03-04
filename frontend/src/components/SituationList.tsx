import React, { useState, useMemo } from 'react';
import { Situation } from '../types';

interface SituationListProps {
  situations: Situation[];
  onSelectSituation: (situation: Situation) => void;
  onCreateCustom: () => void;
}

const SituationList: React.FC<SituationListProps> = ({ situations, onSelectSituation, onCreateCustom }) => {
  const [selectedDomain, setSelectedDomain] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  const domains = useMemo(() => {
    const domainMap = new Map<string, number>();
    situations.forEach(s => {
      domainMap.set(s.domain, (domainMap.get(s.domain) || 0) + 1);
    });
    return Array.from(domainMap.entries()).sort();
  }, [situations]);

  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  const filteredSituations = useMemo(() => {
    return situations.filter(s => {
      const matchesDomain = !selectedDomain || s.domain === selectedDomain;
      const matchesLevel = !selectedLevel || s.level === selectedLevel;
      const matchesSearch = !searchTerm ||
        s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.context && s.context.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (s.description && s.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        s.module.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesDomain && matchesLevel && matchesSearch;
    });
  }, [situations, selectedDomain, selectedLevel, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Create Custom Button */}
      <div className="mb-6 sm:mb-8 text-center">
        <button
          onClick={onCreateCustom}
          className="px-6 sm:px-10 py-4 sm:py-5 bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-600 text-white rounded-3xl font-bold text-base sm:text-lg shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
        >
          ✨ Create Custom Situation with AI
        </button>
        <p className="text-xs sm:text-sm text-white/70 mt-2 sm:mt-3 font-medium">
          Describe any scenario you want to practice and AI will create it for you!
        </p>
      </div>

      {/* Filters */}
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">Find Your Perfect Practice</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div>
            <label className="block text-sm font-semibold text-white/80 mb-2 sm:mb-3">
              Search
            </label>
            <input
              type="text"
              placeholder="Search situations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 sm:px-5 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white placeholder-white/50 transition-all duration-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-white/80 mb-2 sm:mb-3">
              Domain
            </label>
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="w-full px-4 sm:px-5 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white transition-all duration-300"
            >
              <option value="">All Domains</option>
              {domains.map(([domain, count]) => (
                <option key={domain} value={domain}>
                  {domain} ({count})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-white/80 mb-2 sm:mb-3">
              Level
            </label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full px-4 sm:px-5 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white transition-all duration-300"
            >
              <option value="">All Levels</option>
              {levels.map(level => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 sm:mt-6 text-sm text-white/70 font-medium">
          Showing <span className="text-white font-bold">{filteredSituations.length}</span> of <span className="text-white font-bold">{situations.length}</span> situations
        </div>
      </div>

      {/* Situation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filteredSituations.map(situation => (
          <div
            key={situation.id}
            onClick={() => onSelectSituation(situation)}
            className={`backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-5 sm:p-6 cursor-pointer hover:bg-white/20 transition-all duration-300 transform hover:scale-105 hover:shadow-purple-500/20 border-2 ${
              situation.is_custom ? 'border-emerald-400/50' : 'border-white/20'
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex gap-2">
                <span className="text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-lg">
                  {situation.level}
                </span>
                {situation.is_custom && (
                  <span className="text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-full shadow-lg">
                    Custom
                  </span>
                )}
              </div>
              <span className="text-[11px] sm:text-xs text-white/50 font-semibold">#{situation.id}</span>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-white mb-2 sm:mb-3">
              {situation.title}
            </h3>

            <p className="text-sm text-white/70 mb-3 sm:mb-4 line-clamp-2">
              {situation.context || situation.description}
            </p>

            <div className="flex flex-wrap gap-2 mb-3 sm:mb-4">
              <span className="text-[11px] sm:text-xs px-2.5 sm:px-3 py-1.5 backdrop-blur-md bg-white/10 text-white/90 rounded-full border border-white/20 font-medium">
                {situation.domain}
              </span>
              <span className="text-[11px] sm:text-xs px-2.5 sm:px-3 py-1.5 backdrop-blur-md bg-white/10 text-white/90 rounded-full border border-white/20 font-medium">
                {situation.module}
              </span>
            </div>

            <div className="text-sm text-white/60">
              Role: <span className="font-semibold text-white/90">{situation.role}</span>
            </div>
          </div>
        ))}
      </div>

      {filteredSituations.length === 0 && (
        <div className="text-center py-16 backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-white/80 text-lg mb-6">No situations found matching your filters.</p>
          <button
            onClick={() => {
              setSelectedDomain('');
              setSelectedLevel('');
              setSearchTerm('');
            }}
            className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default SituationList;
