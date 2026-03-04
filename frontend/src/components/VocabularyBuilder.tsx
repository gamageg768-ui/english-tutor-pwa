import React, { useState, useEffect, useMemo } from 'react';
import { getVocabulary, deleteVocabulary } from '../services/api';

interface VocabularyBuilderProps {
  onBack: () => void;
}

interface VocabWord {
  id: number;
  word: string;
  pos: string;
  definition: string;
  example: string;
  source_situation?: string;
  saved_at: string;
  review_count: number;
  mastered: boolean;
}

const VocabularyBuilder: React.FC<VocabularyBuilderProps> = ({ onBack }) => {
  const [vocabulary, setVocabulary] = useState<VocabWord[]>([]);
  const [filteredVocab, setFilteredVocab] = useState<VocabWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPos, setFilterPos] = useState<string>('');
  const [filterMastery, setFilterMastery] = useState<'all' | 'mastered' | 'learning'>('all');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [minReviews, setMinReviews] = useState(0);
  const [sortBy, setSortBy] = useState<'recent' | 'alphabetical' | 'most-reviewed'>('recent');
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedWord, setSelectedWord] = useState<VocabWord | null>(null);

  const FAVORITES_KEY = 'vocab_favorites';
  const VIEW_MODE_KEY = 'vocab_view_mode';

  useEffect(() => {
    loadVocabulary();
    const storedFavorites = localStorage.getItem(FAVORITES_KEY);
    if (storedFavorites) {
      try {
        const parsed = JSON.parse(storedFavorites);
        if (Array.isArray(parsed)) {
          setFavorites(new Set(parsed));
        }
      } catch {
        // ignore invalid storage
      }
    }
    const storedView = localStorage.getItem(VIEW_MODE_KEY);
    if (storedView === 'grid' || storedView === 'list') {
      setViewMode(storedView);
    }
  }, []);

  useEffect(() => {
    filterAndSortVocabulary();
  }, [vocabulary, searchTerm, filterPos, sortBy, filterMastery, showOnlyFavorites, minReviews, favorites]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(favorites)));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(VIEW_MODE_KEY, viewMode);
  }, [viewMode]);

  const loadVocabulary = async () => {
    try {
      setLoading(true);
      const words = await getVocabulary();
      setVocabulary(words);
      setError(null);
    } catch (err) {
      setError('Failed to load vocabulary');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortVocabulary = () => {
    let filtered = [...vocabulary];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(word =>
        word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
        word.definition.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by part of speech
    if (filterPos) {
      filtered = filtered.filter(word => word.pos === filterPos);
    }

    if (filterMastery === 'mastered') {
      filtered = filtered.filter(word => word.mastered);
    } else if (filterMastery === 'learning') {
      filtered = filtered.filter(word => !word.mastered);
    }

    if (showOnlyFavorites) {
      filtered = filtered.filter(word => favorites.has(word.id));
    }

    if (minReviews > 0) {
      filtered = filtered.filter(word => word.review_count >= minReviews);
    }

    // Sort
    if (sortBy === 'alphabetical') {
      filtered.sort((a, b) => a.word.localeCompare(b.word));
    } else if (sortBy === 'most-reviewed') {
      filtered.sort((a, b) => b.review_count - a.review_count);
    } else {
      filtered.sort((a, b) => new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime());
    }

    setFilteredVocab(filtered);
  };

  const handleDelete = async (wordId: number) => {
    if (!confirm('Are you sure you want to delete this word?')) return;

    try {
      await deleteVocabulary(wordId);
      setVocabulary(vocab => vocab.filter(w => w.id !== wordId));
      setFavorites(prev => {
        const next = new Set(prev);
        next.delete(wordId);
        return next;
      });
    } catch (err) {
      alert('Failed to delete word');
    }
  };

  const toggleFavorite = (wordId: number) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(wordId)) {
        next.delete(wordId);
      } else {
        next.add(wordId);
      }
      return next;
    });
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      alert('Copy failed. Please try again.');
    }
  };

  const exportCsv = () => {
    const rows = [
      ['word', 'pos', 'definition', 'example', 'review_count', 'mastered', 'source_situation', 'saved_at'],
      ...filteredVocab.map(w => [
        w.word,
        w.pos,
        w.definition,
        w.example,
        String(w.review_count),
        w.mastered ? 'true' : 'false',
        w.source_situation || '',
        w.saved_at
      ])
    ];
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vocabulary.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const uniquePos = Array.from(new Set(vocabulary.map(w => w.pos)));
  const stats = useMemo(() => {
    const total = vocabulary.length;
    const mastered = vocabulary.filter(w => w.mastered).length;
    const avgReviews = total > 0
      ? Math.round(vocabulary.reduce((sum, w) => sum + w.review_count, 0) / total)
      : 0;
    return { total, mastered, avgReviews };
  }, [vocabulary]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
          <p className="mt-4 text-white text-lg">Loading vocabulary...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-1 sm:mb-2">
              Vocabulary Builder
            </h2>
            <p className="text-white/80 text-sm sm:text-lg">
              {vocabulary.length} words saved • Master your vocabulary
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={exportCsv}
              className="w-full sm:w-auto px-4 sm:px-5 py-2.5 sm:py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl text-sm sm:text-base font-medium hover:bg-white/20 border border-white/20 shadow-lg transition-all duration-300"
            >
              Export CSV
            </button>
            <button
              onClick={onBack}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl text-sm sm:text-base font-medium hover:bg-white/20 border border-white/20 shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              <span className="text-xl">←</span>
              <span>Back</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 backdrop-blur-md bg-red-500/20 border border-red-400/30 rounded-2xl p-5">
            <p className="text-red-200 font-medium">{error}</p>
            <button
              onClick={loadVocabulary}
              className="mt-3 px-5 py-2 backdrop-blur-md bg-red-500/30 text-white rounded-xl hover:bg-red-500/40 border border-red-400/30 transition-all duration-300"
            >
              Retry
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4">
            <p className="text-xs text-white/70">Total Words</p>
            <p className="text-2xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4">
            <p className="text-xs text-white/70">Mastered</p>
            <p className="text-2xl font-bold text-white">{stats.mastered}</p>
          </div>
          <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4">
            <p className="text-xs text-white/70">Avg Reviews</p>
            <p className="text-2xl font-bold text-white">{stats.avgReviews}</p>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-5">
          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">Search Words</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search vocabulary..."
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white placeholder-white/50 focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">Filter by Type</label>
            <select
              value={filterPos}
              onChange={(e) => setFilterPos(e.target.value)}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            >
              <option value="" className="bg-slate-800">All Types</option>
              {uniquePos.map(pos => (
                <option key={pos} value={pos} className="bg-slate-800">{pos}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">Mastery</label>
            <select
              value={filterMastery}
              onChange={(e) => setFilterMastery(e.target.value as 'all' | 'mastered' | 'learning')}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            >
              <option value="all" className="bg-slate-800">All</option>
              <option value="learning" className="bg-slate-800">Learning</option>
              <option value="mastered" className="bg-slate-800">Mastered</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'alphabetical' | 'most-reviewed')}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            >
              <option value="recent" className="bg-slate-800">Recently Added</option>
              <option value="alphabetical" className="bg-slate-800">Alphabetical</option>
              <option value="most-reviewed" className="bg-slate-800">Most Reviewed</option>
            </select>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="flex items-center gap-3 backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4">
            <input
              id="favoritesOnly"
              type="checkbox"
              checked={showOnlyFavorites}
              onChange={(e) => setShowOnlyFavorites(e.target.checked)}
              className="h-4 w-4"
            />
            <label htmlFor="favoritesOnly" className="text-sm text-white/90">Show favorites only</label>
          </div>
          <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4">
            <label className="block text-xs text-white/70 mb-2">Minimum reviews</label>
            <input
              type="number"
              min={0}
              value={minReviews}
              onChange={(e) => setMinReviews(Math.max(0, Number(e.target.value)))}
              className="w-full px-4 py-2 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            />
          </div>
          <div className="flex items-center gap-3 justify-between backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4">
            <div>
              <p className="text-xs text-white/70">View</p>
              <p className="text-sm text-white/90">{viewMode === 'grid' ? 'Grid' : 'List'}</p>
            </div>
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="px-4 py-2 backdrop-blur-md bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 border border-white/20 transition-all duration-300"
            >
              Toggle View
            </button>
          </div>
        </div>

        {/* Vocabulary List */}
        {filteredVocab.length === 0 ? (
          <div className="text-center py-16 backdrop-blur-md bg-white/5 rounded-3xl border border-white/10">
            <div className="text-7xl mb-6 filter drop-shadow-lg">📚</div>
            <h3 className="text-2xl font-bold text-white mb-3">
              {vocabulary.length === 0 ? 'No vocabulary saved yet' : 'No words match your search'}
            </h3>
            <p className="text-white/70 text-lg">
              {vocabulary.length === 0
                ? 'Words you save during conversations will appear here'
                : 'Try a different search term or filter'}
            </p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredVocab.map((word) => (
              <div
                key={word.id}
                className="backdrop-blur-xl bg-gradient-to-br from-white/15 to-white/5 border-2 border-white/20 rounded-3xl p-6 hover:shadow-2xl hover:border-white/30 transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3
                      className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-300 to-purple-300 cursor-pointer"
                      onClick={() => setSelectedWord(word)}
                    >
                      {word.word}
                    </h3>
                    <span className="inline-block px-3 py-1 backdrop-blur-md bg-purple-500/30 text-purple-200 text-xs font-bold rounded-xl mt-2 border border-purple-400/30">
                      {word.pos}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleFavorite(word.id)}
                      className="text-white/70 hover:text-white text-sm px-2 py-1 rounded-lg border border-white/20"
                      title="Toggle favorite"
                    >
                      {favorites.has(word.id) ? 'Fav' : 'Add'}
                    </button>
                    <button
                      onClick={() => handleDelete(word.id)}
                      className="text-red-300 hover:text-red-500 text-2xl hover:scale-110 transition-all duration-300"
                      title="Delete word"
                    >
                      ×
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-bold text-blue-300 mb-1">Definition:</p>
                  <p className="text-sm text-white/90 leading-relaxed">{word.definition}</p>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-bold text-blue-300 mb-1">Example:</p>
                  <p className="text-sm italic text-white/80 leading-relaxed">"{word.example}"</p>
                </div>

                {word.source_situation && (
                  <div className="mt-4">
                    <span className="text-xs text-white/60 backdrop-blur-sm bg-white/5 px-2 py-1 rounded-lg">
                      From: {word.source_situation}
                    </span>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between text-xs text-white/60">
                  <span className="backdrop-blur-sm bg-white/5 px-2 py-1 rounded-lg">
                    Reviewed: {word.review_count} times
                  </span>
                  <div className="flex items-center gap-2">
                    {word.mastered && (
                      <span className="px-3 py-1 backdrop-blur-md bg-green-500/30 text-green-200 rounded-xl font-bold border border-green-400/30">
                        ✓ Mastered
                      </span>
                    )}
                    <button
                      onClick={() => copyToClipboard(`${word.word} - ${word.definition}`)}
                      className="px-2 py-1 backdrop-blur-md bg-white/10 text-white rounded-lg border border-white/20"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tips */}
        <div className="mt-8 backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-l-4 border-blue-400 p-6 rounded-3xl shadow-xl">
          <h3 className="font-bold text-blue-200 mb-3 text-lg">💡 Vocabulary Tips:</h3>
          <ul className="space-y-2 text-sm text-white/90">
            <li className="flex items-start gap-2">
              <span className="text-blue-300">•</span>
              <span>Review words regularly to move them from "learning" to "mastered"</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-300">•</span>
              <span>Use new words in your conversations to reinforce learning</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-300">•</span>
              <span>Create flashcards from vocabulary for spaced repetition practice</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-300">•</span>
              <span>Words are automatically extracted from your corrections during practice</span>
            </li>
          </ul>
        </div>
      </div>
      {selectedWord && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="max-w-xl w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6 shadow-2xl">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-2xl font-bold text-white">{selectedWord.word}</h3>
                <p className="text-sm text-white/70">{selectedWord.pos}</p>
              </div>
              <button
                onClick={() => setSelectedWord(null)}
                className="text-white/70 hover:text-white text-xl"
              >
                X
              </button>
            </div>
            <div className="space-y-4 text-white/90">
              <div>
                <p className="text-xs text-white/70">Definition</p>
                <p>{selectedWord.definition}</p>
              </div>
              <div>
                <p className="text-xs text-white/70">Example</p>
                <p className="italic">"{selectedWord.example}"</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => copyToClipboard(selectedWord.word)}
                  className="px-4 py-2 backdrop-blur-md bg-white/10 text-white rounded-xl border border-white/20"
                >
                  Copy Word
                </button>
                <button
                  onClick={() => copyToClipboard(selectedWord.example)}
                  className="px-4 py-2 backdrop-blur-md bg-white/10 text-white rounded-xl border border-white/20"
                >
                  Copy Example
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VocabularyBuilder;



