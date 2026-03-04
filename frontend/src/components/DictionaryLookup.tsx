import React, { useState, useEffect } from 'react';
import { lookupWord, saveVocabulary, getWordOfDay, getPracticeSentences, getRelatedWords } from '../services/api';

interface DictionaryLookupProps {
  onBack: () => void;
}

interface WordInfo {
  word: string;
  pronunciation: string;
  pos: string;
  definition: string;
  etymology: string;
  examples: string[];
  synonyms: string[];
  antonyms: string[];
  collocations: string[];
  usage_notes: string;
}

const DictionaryLookup: React.FC<DictionaryLookupProps> = ({ onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [wordInfo, setWordInfo] = useState<WordInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // AI Features State
  const [wordOfDay, setWordOfDay] = useState<any>(null);
  const [wodLoading, setWodLoading] = useState(false);
  const [relatedWords, setRelatedWords] = useState<any>(null);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [practiceSentences, setPracticeSentences] = useState<any>(null);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'wod' | 'practice'>('search');
  const [practiceAnswers, setPracticeAnswers] = useState<string[]>([]);
  const [showPracticeResults, setShowPracticeResults] = useState(false);

  useEffect(() => {
    loadWordOfDay();
  }, []);

  const loadWordOfDay = async () => {
    setWodLoading(true);
    try {
      const data = await getWordOfDay();
      setWordOfDay(data);
    } catch (err) {
      console.error('Error loading word of day:', err);
    } finally {
      setWodLoading(false);
    }
  };

  const handleSearch = async (word?: string) => {
    const lookupWord_ = word || searchTerm.trim();
    if (!lookupWord_) return;

    try {
      setLoading(true);
      setError(null);
      setSaveSuccess(false);
      setRelatedWords(null);
      setPracticeSentences(null);
      const info = await lookupWord(lookupWord_);
      setWordInfo(info);

      setSearchHistory(prev => {
        const updated = [lookupWord_, ...prev.filter(w => w !== lookupWord_)];
        return updated.slice(0, 10);
      });
    } catch (err) {
      setError('Failed to look up word. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToVocabulary = async () => {
    if (!wordInfo) return;

    try {
      await saveVocabulary({
        word: wordInfo.word,
        pos: wordInfo.pos,
        definition: wordInfo.definition,
        example: wordInfo.examples[0] || '',
        source_situation: 'Dictionary Lookup'
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert('Failed to save to vocabulary');
    }
  };

  const handleGetRelatedWords = async () => {
    if (!wordInfo) return;
    setRelatedLoading(true);
    try {
      const data = await getRelatedWords(wordInfo.word);
      setRelatedWords(data);
    } catch (err) {
      console.error('Error getting related words:', err);
    } finally {
      setRelatedLoading(false);
    }
  };

  const handleGetPracticeSentences = async () => {
    if (!wordInfo) return;
    setPracticeLoading(true);
    setShowPracticeResults(false);
    setPracticeAnswers([]);
    try {
      const data = await getPracticeSentences(wordInfo.word, 'B1');
      setPracticeSentences(data);
      if (data?.exercises) {
        setPracticeAnswers(new Array(data.exercises.length).fill(''));
      }
    } catch (err) {
      console.error('Error getting practice sentences:', err);
    } finally {
      setPracticeLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">
              AI Dictionary
            </h2>
            <p className="text-white/70 text-lg">
              Comprehensive word definitions powered by AI
            </p>
          </div>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-6 py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl font-medium hover:bg-white/20 border border-white/20 shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            <span className="text-xl">←</span>
            <span>Back</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setActiveTab('search')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all ${
              activeTab === 'search'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                : 'backdrop-blur-md bg-white/10 text-white/70 hover:bg-white/20 border border-white/20'
            }`}
          >
            Search
          </button>
          <button
            onClick={() => setActiveTab('wod')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 ${
              activeTab === 'wod'
                ? 'bg-gradient-to-r from-emerald-500 to-blue-500 text-white shadow-lg'
                : 'backdrop-blur-md bg-white/10 text-white/70 hover:bg-white/20 border border-white/20'
            }`}
          >
            <span>🌟</span> Word of the Day
          </button>
          {wordInfo && (
            <button
              onClick={() => setActiveTab('practice')}
              className={`px-5 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 ${
                activeTab === 'practice'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                  : 'backdrop-blur-md bg-white/10 text-white/70 hover:bg-white/20 border border-white/20'
              }`}
            >
              <span>🎯</span> Practice
            </button>
          )}
        </div>

        {/* Word of the Day Tab */}
        {activeTab === 'wod' && (
          <div className="space-y-6">
            {wodLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-purple-400"></div>
                <p className="mt-4 text-white/70">Loading Word of the Day...</p>
              </div>
            ) : wordOfDay ? (
              <>
                <div className="backdrop-blur-md bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl p-6 border border-yellow-400/30">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-4xl">🌟</span>
                    <div>
                      <p className="text-white/60 text-sm">Word of the Day • {wordOfDay.date}</p>
                      <h3 className="text-3xl font-bold text-white">{wordOfDay.word}</h3>
                    </div>
                  </div>
                  <p className="text-white/60 font-mono mb-2">{wordOfDay.pronunciation}</p>
                  <span className="inline-block px-3 py-1 bg-yellow-500/30 text-yellow-200 rounded-full text-sm font-medium">
                    {wordOfDay.pos}
                  </span>
                  <p className="text-lg text-white/90 mt-4">{wordOfDay.definition}</p>
                </div>

                {wordOfDay.etymology && (
                  <div className="backdrop-blur-md bg-white/5 rounded-2xl p-5 border border-white/10">
                    <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                      <span>📜</span> Etymology
                    </h4>
                    <p className="text-white/80">{wordOfDay.etymology}</p>
                  </div>
                )}

                {wordOfDay.examples && (
                  <div className="backdrop-blur-md bg-blue-500/15 rounded-2xl p-5 border border-blue-400/20">
                    <h4 className="font-semibold text-blue-300 mb-3 flex items-center gap-2">
                      <span>💬</span> Examples
                    </h4>
                    <div className="space-y-2">
                      {wordOfDay.examples.map((ex: string, idx: number) => (
                        <p key={idx} className="text-white/80 italic">"{ex}"</p>
                      ))}
                    </div>
                  </div>
                )}

                {wordOfDay.memory_trick && (
                  <div className="backdrop-blur-md bg-purple-500/15 rounded-2xl p-5 border border-purple-400/20">
                    <h4 className="font-semibold text-purple-300 mb-2 flex items-center gap-2">
                      <span>🧠</span> Memory Trick
                    </h4>
                    <p className="text-white/80">{wordOfDay.memory_trick}</p>
                  </div>
                )}

                {wordOfDay.fun_fact && (
                  <div className="backdrop-blur-md bg-emerald-500/15 rounded-2xl p-5 border border-emerald-400/20">
                    <h4 className="font-semibold text-emerald-300 mb-2 flex items-center gap-2">
                      <span>✨</span> Fun Fact
                    </h4>
                    <p className="text-white/80">{wordOfDay.fun_fact}</p>
                  </div>
                )}

                <button
                  onClick={() => {
                    setSearchTerm(wordOfDay.word);
                    handleSearch(wordOfDay.word);
                    setActiveTab('search');
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium hover:shadow-lg transition-all"
                >
                  Learn More About This Word
                </button>
              </>
            ) : (
              <p className="text-white/60 text-center py-8">Unable to load Word of the Day.</p>
            )}
          </div>
        )}

        {/* Search Tab */}
        {activeTab === 'search' && (
          <>
            {/* Search Bar */}
            <div className="mb-6">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter a word to look up..."
                  className="flex-1 px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white text-lg placeholder-white/50 transition-all duration-300"
                  disabled={loading}
                />
                <button
                  onClick={() => handleSearch()}
                  disabled={loading || !searchTerm.trim()}
                  className="px-8 py-3.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                >
                  {loading ? 'Searching...' : 'Search'}
                </button>
              </div>
            </div>

            {/* Search History */}
            {searchHistory.length > 0 && !wordInfo && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-white/70 mb-3">Recent Searches:</h3>
                <div className="flex flex-wrap gap-2">
                  {searchHistory.map((word, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSearchTerm(word);
                        handleSearch(word);
                      }}
                      className="px-4 py-1.5 backdrop-blur-md bg-white/10 hover:bg-white/20 text-white/80 rounded-full text-sm font-medium border border-white/20 transition-all duration-300"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 backdrop-blur-md bg-red-500/20 border border-red-400/30 rounded-2xl p-5">
                <p className="text-red-200 font-medium">{error}</p>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
                <p className="mt-4 text-white text-lg">Looking up word...</p>
              </div>
            )}

            {/* Word Information */}
            {!loading && wordInfo && (
              <div className="space-y-6">
                {/* Main Word Card */}
                <div className="backdrop-blur-md bg-gradient-to-br from-blue-500/20 to-purple-500/20 border-2 border-white/20 rounded-3xl p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-4xl font-bold text-white mb-2">{wordInfo.word}</h3>
                      <p className="text-lg text-white/60 font-mono">{wordInfo.pronunciation}</p>
                      <span className="inline-block px-4 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-bold rounded-full mt-2 shadow-lg">
                        {wordInfo.pos}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSaveToVocabulary}
                        className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-2xl font-medium hover:shadow-lg hover:shadow-emerald-500/30 transition-all duration-300 transform hover:scale-105"
                      >
                        {saveSuccess ? '✓ Saved!' : 'Save'}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h4 className="font-semibold text-white/90 mb-2">Definition:</h4>
                    <p className="text-lg text-white/80">{wordInfo.definition}</p>
                  </div>
                </div>

                {/* AI Action Buttons */}
                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={handleGetRelatedWords}
                    disabled={relatedLoading}
                    className="px-5 py-2.5 backdrop-blur-md bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 rounded-xl font-medium border border-blue-400/30 transition-all flex items-center gap-2"
                  >
                    {relatedLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-300"></div>
                    ) : (
                      <span>🔗</span>
                    )}
                    <span>Get Related Words</span>
                  </button>
                  <button
                    onClick={handleGetPracticeSentences}
                    disabled={practiceLoading}
                    className="px-5 py-2.5 backdrop-blur-md bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 rounded-xl font-medium border border-purple-400/30 transition-all flex items-center gap-2"
                  >
                    {practiceLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-300"></div>
                    ) : (
                      <span>🎯</span>
                    )}
                    <span>Practice Sentences</span>
                  </button>
                </div>

                {/* Related Words Section */}
                {relatedWords && (
                  <div className="backdrop-blur-md bg-blue-500/10 rounded-2xl p-5 border border-blue-400/20">
                    <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                      <span>🔗</span> Related Words
                    </h4>

                    {/* Word Family */}
                    {relatedWords.word_family && relatedWords.word_family.length > 0 && (
                      <div className="mb-4">
                        <h5 className="text-sm font-semibold text-white/70 mb-2">Word Family</h5>
                        <div className="space-y-2">
                          {relatedWords.word_family.map((w: any, idx: number) => (
                            <div key={idx} className="backdrop-blur-md bg-white/5 rounded-xl p-3">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    setSearchTerm(w.word);
                                    handleSearch(w.word);
                                  }}
                                  className="font-medium text-white hover:text-blue-300 transition-colors"
                                >
                                  {w.word}
                                </button>
                                <span className="text-xs px-2 py-0.5 bg-white/10 rounded text-white/60">{w.pos}</span>
                              </div>
                              <p className="text-sm text-white/60 mt-1">{w.example}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Commonly Confused */}
                    {relatedWords.commonly_confused && relatedWords.commonly_confused.length > 0 && (
                      <div className="mt-4">
                        <h5 className="text-sm font-semibold text-yellow-300 mb-2">Commonly Confused With</h5>
                        <div className="space-y-2">
                          {relatedWords.commonly_confused.map((w: any, idx: number) => (
                            <div key={idx} className="backdrop-blur-md bg-yellow-500/10 rounded-xl p-3 border border-yellow-400/20">
                              <p className="font-medium text-white">{w.word}</p>
                              <p className="text-sm text-white/60">{w.difference}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Collocations */}
                    {relatedWords.collocations && relatedWords.collocations.length > 0 && (
                      <div className="mt-4">
                        <h5 className="text-sm font-semibold text-white/70 mb-2">Common Collocations</h5>
                        <div className="space-y-2">
                          {relatedWords.collocations.map((c: any, idx: number) => (
                            <div key={idx} className="backdrop-blur-md bg-white/5 rounded-xl p-3">
                              <p className="font-medium text-white">{c.phrase}</p>
                              <p className="text-sm text-white/60 italic">"{c.example}"</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Practice Sentences Section */}
                {practiceSentences && practiceSentences.exercises && (
                  <div className="backdrop-blur-md bg-purple-500/10 rounded-2xl p-5 border border-purple-400/20">
                    <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                      <span>🎯</span> Fill in the Blank Practice
                    </h4>
                    <div className="space-y-4">
                      {practiceSentences.exercises.map((ex: any, idx: number) => (
                        <div key={idx} className="backdrop-blur-md bg-white/5 rounded-xl p-4 border border-white/10">
                          <p className="text-white mb-3">{ex.sentence_with_blank}</p>
                          <input
                            type="text"
                            value={practiceAnswers[idx] || ''}
                            onChange={(e) => {
                              const newAnswers = [...practiceAnswers];
                              newAnswers[idx] = e.target.value;
                              setPracticeAnswers(newAnswers);
                            }}
                            placeholder="Your answer..."
                            className="w-full px-4 py-2 backdrop-blur-md bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                          />
                          {showPracticeResults && (
                            <div className={`mt-2 p-3 rounded-xl ${
                              practiceAnswers[idx]?.toLowerCase().includes(wordInfo.word.toLowerCase())
                                ? 'bg-emerald-500/20 text-emerald-200'
                                : 'bg-red-500/20 text-red-200'
                            }`}>
                              <p className="text-sm"><strong>Answer:</strong> {ex.answer}</p>
                              <p className="text-xs text-white/60 mt-1">Hint: {ex.hint}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => setShowPracticeResults(true)}
                      className="mt-4 px-6 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                    >
                      Check Answers
                    </button>
                  </div>
                )}

                {/* Etymology */}
                <div className="backdrop-blur-md bg-white/5 border-2 border-white/10 rounded-2xl p-5">
                  <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                    <span className="text-xl">📜</span>
                    Etymology
                  </h4>
                  <p className="text-white/80">{wordInfo.etymology}</p>
                </div>

                {/* Examples */}
                <div className="backdrop-blur-md bg-white/5 border-2 border-white/10 rounded-2xl p-5">
                  <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <span className="text-xl">💬</span>
                    Example Sentences
                  </h4>
                  <div className="space-y-2">
                    {wordInfo.examples.map((example, idx) => (
                      <div key={idx} className="flex gap-2">
                        <span className="text-blue-300 font-bold">{idx + 1}.</span>
                        <p className="text-white/80 italic">"{example}"</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Synonyms and Antonyms */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="backdrop-blur-md bg-emerald-500/10 border-2 border-emerald-400/20 rounded-2xl p-5">
                    <h4 className="font-semibold text-emerald-300 mb-3 flex items-center gap-2">
                      <span className="text-xl">🔄</span>
                      Synonyms
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {wordInfo.synonyms.map((syn, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setSearchTerm(syn);
                            handleSearch(syn);
                          }}
                          className="px-4 py-1.5 backdrop-blur-md bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 rounded-full text-sm font-medium border border-emerald-400/30 transition-all duration-300 cursor-pointer"
                        >
                          {syn}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="backdrop-blur-md bg-red-500/10 border-2 border-red-400/20 rounded-2xl p-5">
                    <h4 className="font-semibold text-red-300 mb-3 flex items-center gap-2">
                      <span className="text-xl">↔️</span>
                      Antonyms
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {wordInfo.antonyms.map((ant, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setSearchTerm(ant);
                            handleSearch(ant);
                          }}
                          className="px-4 py-1.5 backdrop-blur-md bg-red-500/20 hover:bg-red-500/30 text-red-200 rounded-full text-sm font-medium border border-red-400/30 transition-all duration-300 cursor-pointer"
                        >
                          {ant}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Collocations */}
                <div className="backdrop-blur-md bg-white/5 border-2 border-white/10 rounded-2xl p-5">
                  <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <span className="text-xl">🔗</span>
                    Common Collocations
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {wordInfo.collocations.map((col, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-1.5 backdrop-blur-md bg-blue-500/20 text-blue-200 rounded-full text-sm font-medium border border-blue-400/30"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Usage Notes */}
                <div className="backdrop-blur-md bg-yellow-500/10 border-2 border-yellow-400/20 rounded-2xl p-5">
                  <h4 className="font-semibold text-yellow-300 mb-3 flex items-center gap-2">
                    <span className="text-xl">💡</span>
                    Usage Notes
                  </h4>
                  <p className="text-white/80">{wordInfo.usage_notes}</p>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!loading && !wordInfo && !error && (
              <div className="text-center py-16 backdrop-blur-md bg-white/5 rounded-3xl border border-white/10">
                <div className="text-7xl mb-6 filter drop-shadow-lg">📖</div>
                <h3 className="text-2xl font-bold text-white mb-3">
                  Search for any English word
                </h3>
                <p className="text-white/70 text-lg">
                  Get comprehensive definitions, examples, synonyms, and more powered by AI
                </p>
              </div>
            )}
          </>
        )}

        {/* Practice Tab */}
        {activeTab === 'practice' && wordInfo && (
          <div className="space-y-6">
            <div className="backdrop-blur-md bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl p-6 border border-white/20 text-center">
              <h3 className="text-2xl font-bold text-white mb-2">Practice: {wordInfo.word}</h3>
              <p className="text-white/70">Complete exercises to reinforce your learning</p>
            </div>

            {practiceLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-400 mx-auto"></div>
                <p className="mt-4 text-white/70">Generating practice exercises...</p>
              </div>
            ) : practiceSentences?.exercises ? (
              <div className="space-y-4">
                {practiceSentences.exercises.map((ex: any, idx: number) => (
                  <div key={idx} className="backdrop-blur-md bg-white/5 rounded-2xl p-5 border border-white/10">
                    <p className="text-lg text-white mb-4">{ex.sentence_with_blank}</p>
                    <input
                      type="text"
                      value={practiceAnswers[idx] || ''}
                      onChange={(e) => {
                        const newAnswers = [...practiceAnswers];
                        newAnswers[idx] = e.target.value;
                        setPracticeAnswers(newAnswers);
                      }}
                      placeholder="Fill in the blank..."
                      className="w-full px-5 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-white/50"
                    />
                    {showPracticeResults && (
                      <div className={`mt-3 p-4 rounded-xl ${
                        practiceAnswers[idx]?.toLowerCase().includes(wordInfo.word.toLowerCase())
                          ? 'bg-emerald-500/20 border border-emerald-400/30'
                          : 'bg-red-500/20 border border-red-400/30'
                      }`}>
                        <p className="text-white"><strong>Correct:</strong> {ex.answer}</p>
                        <p className="text-sm text-white/60 mt-1">{ex.hint}</p>
                      </div>
                    )}
                  </div>
                ))}
                <div className="flex gap-4">
                  <button
                    onClick={() => setShowPracticeResults(true)}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                  >
                    Check Answers
                  </button>
                  <button
                    onClick={handleGetPracticeSentences}
                    className="px-6 py-3 backdrop-blur-md bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 border border-white/20 transition-all"
                  >
                    New Exercises
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <button
                  onClick={handleGetPracticeSentences}
                  className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl font-medium hover:shadow-lg transition-all text-lg"
                >
                  Generate Practice Exercises
                </button>
              </div>
            )}
          </div>
        )}

        {/* Info */}
        <div className="mt-8 backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-l-4 border-blue-400 p-6 rounded-3xl shadow-xl">
          <h3 className="font-bold text-blue-200 mb-3 text-lg">🤖 AI Dictionary Features:</h3>
          <ul className="space-y-2 text-sm text-white/90">
            <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>Daily Word of the Day with memory tricks and fun facts</span></li>
            <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>AI-generated related words and word families</span></li>
            <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>Practice sentences with fill-in-the-blank exercises</span></li>
            <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>Commonly confused words with explanations</span></li>
            <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>Click synonyms/antonyms to explore more words</span></li>
            <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>Save words to your Vocabulary Builder</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DictionaryLookup;
