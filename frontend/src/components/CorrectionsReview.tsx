import React, { useState, useEffect, useMemo } from 'react';
import { getAllCorrections } from '../services/api';

interface CorrectionsReviewProps {
  onBack: () => void;
}

const CorrectionsReview: React.FC<CorrectionsReviewProps> = ({ onBack }) => {
  const [corrections, setCorrections] = useState<any[]>([]);
  const [filteredCorrections, setFilteredCorrections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSituation, setSelectedSituation] = useState<string>('');


  useEffect(() => {
    loadCorrections();
  }, []);

  useEffect(() => {
    filterCorrections();
  }, [corrections, searchTerm, selectedSituation]);

  const loadCorrections = async () => {
    try {
      setLoading(true);
      const data = await getAllCorrections();
      setCorrections(data.reverse()); // Show most recent first
      setError(null);
    } catch (err) {
      setError('Failed to load corrections');
      console.error('Error loading corrections:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterCorrections = () => {
    let filtered = [...corrections];

    if (searchTerm) {
      filtered = filtered.filter(
        (c) =>
          c.wrong.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.correct.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.reason.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedSituation) {
      filtered = filtered.filter((c) => c.situation_title === selectedSituation);
    }



    setFilteredCorrections(filtered);
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };





  const uniqueSituations = useMemo(() => {
    return Array.from(new Set(corrections.map((c) => c.situation_title))).sort();
  }, [corrections]);



  // Group corrections by type
  const correctionTypes = useMemo(() => {
    return filteredCorrections.reduce((acc: any, correction) => {
      const key = correction.reason || 'Other';
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(correction);
      return acc;
    }, {});
  }, [filteredCorrections]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-400 via-orange-400 to-yellow-400">
            All Corrections
          </h2>
          <button
            onClick={onBack}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl text-sm sm:text-base font-medium hover:bg-white/20 shadow-lg transition-all duration-300 border border-white/20 transform hover:scale-105"
          >
            <span className="text-xl">←</span>
            <span>Back to Situations</span>
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">
              Search
            </label>
            <input
              type="text"
              placeholder="Search corrections..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white placeholder-white/50 focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">
              Filter by Situation
            </label>
            <select
              value={selectedSituation}
              onChange={(e) => setSelectedSituation(e.target.value)}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            >
              <option value="" className="bg-slate-800">All Situations</option>
              {uniqueSituations.map((situation) => (
                <option key={situation} value={situation} className="bg-slate-800">
                  {situation}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
            <p className="mt-4 text-white text-lg">Loading corrections...</p>
          </div>
        )}

        {error && (
          <div className="backdrop-blur-md bg-red-500/20 border border-red-400/30 rounded-2xl p-5">
            <p className="text-red-200 font-medium">{error}</p>
          </div>
        )}

        {!loading && !error && corrections.length === 0 && (
          <div className="text-center py-16 backdrop-blur-md bg-white/5 rounded-3xl border border-white/10">
            <div className="text-7xl mb-4 filter drop-shadow-lg">✏️</div>
            <p className="text-white/80 text-lg">
              No corrections yet. Keep practicing and you'll see your grammar improvements here!
            </p>
          </div>
        )}

        {!loading && !error && corrections.length > 0 && (
          <div>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              <div className="backdrop-blur-md bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-2xl p-5">
                <p className="text-xs text-blue-200 font-semibold uppercase tracking-wider">Total Corrections</p>
                <p className="text-3xl font-bold text-white mt-2">{corrections.length}</p>
              </div>
              <div className="backdrop-blur-md bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-400/30 rounded-2xl p-5">
                <p className="text-xs text-green-200 font-semibold uppercase tracking-wider">Filtered</p>
                <p className="text-3xl font-bold text-white mt-2">{filteredCorrections.length}</p>
              </div>
              <div className="backdrop-blur-md bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-400/30 rounded-2xl p-5">
                <p className="text-xs text-purple-200 font-semibold uppercase tracking-wider">Situations</p>
                <p className="text-3xl font-bold text-white mt-2">{uniqueSituations.length}</p>
              </div>
            </div>

            {/* Corrections List */}
            {filteredCorrections.length === 0 ? (
              <div className="text-center py-16 backdrop-blur-md bg-white/5 rounded-3xl border border-white/10">
                <div className="text-7xl mb-4 filter drop-shadow-lg">🔍</div>
                <p className="text-white/80 text-lg">No corrections match your filters.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(correctionTypes).map(([type, typeCorrections]: [string, any]) => (
                  <div key={type} className="backdrop-blur-xl bg-white/10 border-2 border-white/20 rounded-3xl overflow-hidden">
                    <div className="backdrop-blur-md bg-gradient-to-r from-orange-500/30 to-red-500/30 px-6 py-4 border-b border-white/20">
                      <h3 className="font-bold text-white text-lg">
                        {type} ({typeCorrections.length})
                      </h3>
                    </div>
                    <div className="p-6 space-y-4">
                      {typeCorrections.map((correction: any, idx: number) => (
                        <div key={idx} className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-5 hover:shadow-xl transition-all duration-300 transform hover:scale-102">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <p className="text-xs text-white/60 mb-3 backdrop-blur-sm bg-white/10 inline-block px-3 py-1 rounded-lg">
                                {correction.situation_title}
                              </p>
                              <div className="space-y-3">
                                <div>
                                  <span className="text-xs font-bold text-red-300 uppercase tracking-wider">Wrong:</span>
                                  <p className="text-red-300 line-through text-lg mt-1">{correction.wrong}</p>
                                </div>
                                <div>
                                  <span className="text-xs font-bold text-green-300 uppercase tracking-wider">Correct:</span>
                                  <p className="text-green-300 font-medium text-lg mt-1">{correction.correct}</p>
                                </div>
                                <div>
                                  <span className="text-xs font-bold text-blue-300 uppercase tracking-wider">Reason:</span>
                                  <p className="text-white/90 text-sm mt-1 leading-relaxed">{correction.reason}</p>
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-white/60 ml-4 backdrop-blur-sm bg-white/10 px-3 py-1 rounded-lg">
                              {formatDate(correction.timestamp)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CorrectionsReview;
