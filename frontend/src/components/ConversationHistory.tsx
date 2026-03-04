import React, { useState, useEffect, useMemo } from 'react';
import { getConversations, getConversation, analyzeConversation, summarizeConversations } from '../services/api';

interface ConversationHistoryProps {
  onBack: () => void;
}

const ConversationHistory: React.FC<ConversationHistoryProps> = ({ onBack }) => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSituation, setFilterSituation] = useState('');
  const [filterCompleted, setFilterCompleted] = useState<'all' | 'completed' | 'incomplete'>('all');
  const [dateRange, setDateRange] = useState<'all' | '7' | '30'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'oldest'>('recent');
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set());

  // AI Analysis states
  const [analysisTab, setAnalysisTab] = useState<'messages' | 'analysis'>('messages');
  const [conversationAnalysis, setConversationAnalysis] = useState<any | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // AI Summary states
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [summaryData, setSummaryData] = useState<any | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [selectedForSummary, setSelectedForSummary] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('conversation_bookmarks');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setBookmarkedIds(new Set(parsed));
        }
      } catch {
        // ignore invalid storage
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('conversation_bookmarks', JSON.stringify(Array.from(bookmarkedIds)));
  }, [bookmarkedIds]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const data = await getConversations();
      setConversations(data.reverse()); // Show most recent first
      setError(null);
    } catch (err) {
      setError('Failed to load conversation history');
      console.error('Error loading conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  const viewConversation = async (id: number) => {
    try {
      const conversation = await getConversation(id);
      setSelectedConversation(conversation);
      setConversationAnalysis(null);
      setAnalysisTab('messages');
    } catch (err) {
      console.error('Error loading conversation:', err);
    }
  };

  const analyzeSelectedConversation = async () => {
    if (!selectedConversation) return;

    try {
      setAnalysisLoading(true);
      const analysis = await analyzeConversation(
        selectedConversation.messages,
        selectedConversation.corrections || []
      );
      setConversationAnalysis(analysis);
      setAnalysisTab('analysis');
    } catch (err) {
      console.error('Error analyzing conversation:', err);
    } finally {
      setAnalysisLoading(false);
    }
  };

  const generateSummary = async () => {
    try {
      setSummaryLoading(true);
      const ids = selectedForSummary.size > 0 ? Array.from(selectedForSummary) : undefined;
      const summary = await summarizeConversations(ids);
      setSummaryData(summary);
    } catch (err) {
      console.error('Error generating summary:', err);
    } finally {
      setSummaryLoading(false);
    }
  };

  const toggleSummarySelection = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedForSummary(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleBookmark = (id: number) => {
    setBookmarkedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const formatDateShort = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };

  const getConversationText = (conversation: any) => {
    const lines = [
      `Title: ${conversation.situation_title}`,
      `Date: ${formatDate(conversation.timestamp)}`,
      '',
      ...conversation.messages.map((m: any) => `${m.role.toUpperCase()}: ${m.content}`)
    ];
    return lines.join('\n');
  };

  const downloadText = (filename: string, text: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      alert('Copy failed. Please try again.');
    }
  };

  const uniqueSituations = useMemo(() => {
    return Array.from(new Set(conversations.map((c) => c.situation_title))).sort();
  }, [conversations]);

  const filteredConversations = useMemo(() => {
    let filtered = [...conversations];
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter((c) =>
        c.situation_title.toLowerCase().includes(term) ||
        c.messages.some((m: any) => m.content.toLowerCase().includes(term))
      );
    }
    if (filterSituation) {
      filtered = filtered.filter((c) => c.situation_title === filterSituation);
    }
    if (filterCompleted === 'completed') {
      filtered = filtered.filter((c) => c.completed);
    } else if (filterCompleted === 'incomplete') {
      filtered = filtered.filter((c) => !c.completed);
    }
    if (dateRange !== 'all') {
      const days = Number(dateRange);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      filtered = filtered.filter((c) => new Date(c.timestamp) >= cutoff);
    }
    if (showBookmarkedOnly) {
      filtered = filtered.filter((c) => bookmarkedIds.has(c.id));
    }
    filtered.sort((a, b) => {
      const diff = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      return sortBy === 'recent' ? -diff : diff;
    });
    return filtered;
  }, [conversations, searchTerm, filterSituation, filterCompleted, dateRange, sortBy, showBookmarkedOnly, bookmarkedIds]);

  const stats = useMemo(() => {
    const total = filteredConversations.length;
    const totalMessages = filteredConversations.reduce((sum, c) => sum + c.messages.length, 0);
    const totalCorrections = filteredConversations.reduce((sum, c) => sum + (c.corrections?.length || 0), 0);
    return { total, totalMessages, totalCorrections };
  }, [filteredConversations]);

  // AI Summary Modal
  const SummaryModal = () => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 max-w-3xl w-full max-h-[80vh] overflow-hidden">
        <div className="backdrop-blur-md bg-gradient-to-r from-indigo-500/30 to-purple-500/30 text-white p-6 border-b border-white/20">
          <div className="flex justify-between items-center">
            <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-purple-200">
              AI Conversation Summary
            </h3>
            <button
              onClick={() => {
                setShowSummaryModal(false);
                setSummaryData(null);
              }}
              className="text-white/80 hover:text-white text-2xl font-bold"
            >
              ×
            </button>
          </div>
          <p className="text-white/70 text-sm mt-2">
            {selectedForSummary.size > 0
              ? `Analyzing ${selectedForSummary.size} selected conversations`
              : 'Analyzing all conversations'}
          </p>
        </div>

        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {summaryLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
              <p className="mt-4 text-white text-lg">AI is analyzing your conversations...</p>
              <p className="text-white/60 text-sm mt-2">Finding patterns and insights</p>
            </div>
          ) : summaryData ? (
            <div className="space-y-6">
              {/* Overview */}
              <div className="backdrop-blur-md bg-white/10 rounded-2xl p-5 border border-white/20">
                <h4 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <span className="text-2xl">📊</span> Overview
                </h4>
                <p className="text-white/90 leading-relaxed">{summaryData.overview || 'No overview available'}</p>
              </div>

              {/* Common Patterns */}
              {summaryData.patterns && summaryData.patterns.length > 0 && (
                <div className="backdrop-blur-md bg-blue-500/20 rounded-2xl p-5 border border-blue-400/30">
                  <h4 className="text-lg font-bold text-blue-200 mb-3 flex items-center gap-2">
                    <span className="text-2xl">🔄</span> Common Patterns
                  </h4>
                  <ul className="space-y-2">
                    {summaryData.patterns.map((pattern: string, idx: number) => (
                      <li key={idx} className="text-white/90 flex items-start gap-2">
                        <span className="text-blue-300 mt-1">•</span>
                        <span>{pattern}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Strengths */}
              {summaryData.strengths && summaryData.strengths.length > 0 && (
                <div className="backdrop-blur-md bg-green-500/20 rounded-2xl p-5 border border-green-400/30">
                  <h4 className="text-lg font-bold text-green-200 mb-3 flex items-center gap-2">
                    <span className="text-2xl">💪</span> Your Strengths
                  </h4>
                  <ul className="space-y-2">
                    {summaryData.strengths.map((strength: string, idx: number) => (
                      <li key={idx} className="text-white/90 flex items-start gap-2">
                        <span className="text-green-300 mt-1">✓</span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Areas to Improve */}
              {summaryData.areas_to_improve && summaryData.areas_to_improve.length > 0 && (
                <div className="backdrop-blur-md bg-yellow-500/20 rounded-2xl p-5 border border-yellow-400/30">
                  <h4 className="text-lg font-bold text-yellow-200 mb-3 flex items-center gap-2">
                    <span className="text-2xl">🎯</span> Areas to Improve
                  </h4>
                  <ul className="space-y-2">
                    {summaryData.areas_to_improve.map((area: string, idx: number) => (
                      <li key={idx} className="text-white/90 flex items-start gap-2">
                        <span className="text-yellow-300 mt-1">→</span>
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {summaryData.recommendations && summaryData.recommendations.length > 0 && (
                <div className="backdrop-blur-md bg-purple-500/20 rounded-2xl p-5 border border-purple-400/30">
                  <h4 className="text-lg font-bold text-purple-200 mb-3 flex items-center gap-2">
                    <span className="text-2xl">💡</span> AI Recommendations
                  </h4>
                  <ul className="space-y-2">
                    {summaryData.recommendations.map((rec: string, idx: number) => (
                      <li key={idx} className="text-white/90 flex items-start gap-2">
                        <span className="text-purple-300 mt-1">★</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Progress Score */}
              {summaryData.progress_score !== undefined && (
                <div className="backdrop-blur-md bg-gradient-to-r from-pink-500/20 to-orange-500/20 rounded-2xl p-5 border border-pink-400/30">
                  <h4 className="text-lg font-bold text-pink-200 mb-3 flex items-center gap-2">
                    <span className="text-2xl">📈</span> Progress Score
                  </h4>
                  <div className="flex items-center gap-4">
                    <div className="text-5xl font-bold text-white">{summaryData.progress_score}%</div>
                    <div className="flex-1">
                      <div className="h-4 bg-white/20 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-pink-400 to-orange-400 rounded-full transition-all duration-500"
                          style={{ width: `${summaryData.progress_score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <button
                onClick={generateSummary}
                className="px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-2xl font-bold hover:from-indigo-600 hover:to-purple-600 transition-all duration-300 shadow-lg transform hover:scale-105"
              >
                Generate AI Summary
              </button>
              <p className="text-white/60 text-sm mt-4">
                Click to analyze {selectedForSummary.size > 0 ? 'selected' : 'all'} conversations
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (selectedConversation) {
    return (
      <div className="max-w-4xl mx-auto backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
        <div className="backdrop-blur-md bg-gradient-to-r from-purple-500/30 to-blue-500/30 text-white p-6 border-b border-white/20">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSelectedConversation(null)}
                className="flex items-center gap-2 backdrop-blur-md bg-white/20 hover:bg-white/30 px-5 py-3 rounded-2xl font-bold transition-all duration-300 shadow-lg border border-white/30 transform hover:scale-105"
              >
                <span className="text-xl">←</span>
                <span>Back to List</span>
              </button>
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-purple-200">
                {selectedConversation.situation_title}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleBookmark(selectedConversation.id)}
                className="px-4 py-2 backdrop-blur-md bg-white/20 hover:bg-white/30 rounded-xl text-sm font-medium border border-white/30 transition-all duration-300"
              >
                {bookmarkedIds.has(selectedConversation.id) ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button
                onClick={() => copyToClipboard(getConversationText(selectedConversation))}
                className="px-4 py-2 backdrop-blur-md bg-white/20 hover:bg-white/30 rounded-xl text-sm font-medium border border-white/30 transition-all duration-300"
              >
                Copy
              </button>
              <button
                onClick={() => downloadText(`conversation-${selectedConversation.id}.txt`, getConversationText(selectedConversation))}
                className="px-4 py-2 backdrop-blur-md bg-white/20 hover:bg-white/30 rounded-xl text-sm font-medium border border-white/30 transition-all duration-300"
              >
                Download
              </button>
              <span className="text-sm text-white/80 backdrop-blur-sm bg-white/10 px-3 py-2 rounded-xl">
                {formatDate(selectedConversation.timestamp)}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/20">
          <button
            onClick={() => setAnalysisTab('messages')}
            className={`flex-1 py-4 text-center font-semibold transition-all duration-300 ${
              analysisTab === 'messages'
                ? 'bg-white/20 text-white border-b-2 border-purple-400'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            Messages
          </button>
          <button
            onClick={() => {
              setAnalysisTab('analysis');
              if (!conversationAnalysis && !analysisLoading) {
                analyzeSelectedConversation();
              }
            }}
            className={`flex-1 py-4 text-center font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
              analysisTab === 'analysis'
                ? 'bg-white/20 text-white border-b-2 border-purple-400'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <span className="text-lg">🤖</span> AI Analysis
          </button>
        </div>

        {analysisTab === 'messages' ? (
          <div className="p-8 space-y-5 max-h-96 overflow-y-auto">
            {selectedConversation.messages.map((message: any, idx: number) => (
              <div
                key={idx}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl p-5 backdrop-blur-md transition-all duration-300 ${
                    message.role === 'user'
                      ? 'bg-purple-500/30 text-white border border-purple-400/30'
                      : 'bg-white/20 text-white border border-white/30'
                  }`}
                >
                  <div className="whitespace-pre-wrap leading-relaxed">{message.content}</div>

                  {message.corrections && message.corrections.length > 0 && (
                    <div className="mt-4 p-4 backdrop-blur-md bg-yellow-500/20 border border-yellow-400/30 rounded-xl">
                      <h4 className="text-sm font-bold text-yellow-200 mb-3 uppercase tracking-wider">Corrections:</h4>
                      {message.corrections.map((correction: any, cidx: number) => (
                        <div key={cidx} className="text-sm mb-3">
                          <div className="text-red-300 line-through">{correction.wrong}</div>
                          <div className="text-green-300 font-medium">→ {correction.correct}</div>
                          <div className="text-white/70 text-xs mt-1">{correction.reason}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 max-h-96 overflow-y-auto">
            {analysisLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
                <p className="mt-4 text-white text-lg">AI is analyzing this conversation...</p>
                <p className="text-white/60 text-sm mt-2">Finding strengths, weaknesses, and suggestions</p>
              </div>
            ) : conversationAnalysis ? (
              <div className="space-y-5">
                {/* Overall Score */}
                {conversationAnalysis.score !== undefined && (
                  <div className="backdrop-blur-md bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl p-5 border border-indigo-400/30">
                    <h4 className="text-lg font-bold text-indigo-200 mb-3 flex items-center gap-2">
                      <span className="text-2xl">⭐</span> Performance Score
                    </h4>
                    <div className="flex items-center gap-4">
                      <div className="text-5xl font-bold text-white">{conversationAnalysis.score}/100</div>
                      <div className="flex-1">
                        <div className="h-4 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full"
                            style={{ width: `${conversationAnalysis.score}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Summary */}
                {conversationAnalysis.summary && (
                  <div className="backdrop-blur-md bg-white/10 rounded-2xl p-5 border border-white/20">
                    <h4 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                      <span className="text-2xl">📝</span> Summary
                    </h4>
                    <p className="text-white/90 leading-relaxed">{conversationAnalysis.summary}</p>
                  </div>
                )}

                {/* Strengths */}
                {conversationAnalysis.strengths && conversationAnalysis.strengths.length > 0 && (
                  <div className="backdrop-blur-md bg-green-500/20 rounded-2xl p-5 border border-green-400/30">
                    <h4 className="text-lg font-bold text-green-200 mb-3 flex items-center gap-2">
                      <span className="text-2xl">💪</span> What You Did Well
                    </h4>
                    <ul className="space-y-2">
                      {conversationAnalysis.strengths.map((strength: string, idx: number) => (
                        <li key={idx} className="text-white/90 flex items-start gap-2">
                          <span className="text-green-300 mt-1">✓</span>
                          <span>{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Weaknesses */}
                {conversationAnalysis.weaknesses && conversationAnalysis.weaknesses.length > 0 && (
                  <div className="backdrop-blur-md bg-red-500/20 rounded-2xl p-5 border border-red-400/30">
                    <h4 className="text-lg font-bold text-red-200 mb-3 flex items-center gap-2">
                      <span className="text-2xl">🔧</span> Areas for Improvement
                    </h4>
                    <ul className="space-y-2">
                      {conversationAnalysis.weaknesses.map((weakness: string, idx: number) => (
                        <li key={idx} className="text-white/90 flex items-start gap-2">
                          <span className="text-red-300 mt-1">→</span>
                          <span>{weakness}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Suggestions */}
                {conversationAnalysis.suggestions && conversationAnalysis.suggestions.length > 0 && (
                  <div className="backdrop-blur-md bg-blue-500/20 rounded-2xl p-5 border border-blue-400/30">
                    <h4 className="text-lg font-bold text-blue-200 mb-3 flex items-center gap-2">
                      <span className="text-2xl">💡</span> AI Suggestions
                    </h4>
                    <ul className="space-y-2">
                      {conversationAnalysis.suggestions.map((suggestion: string, idx: number) => (
                        <li key={idx} className="text-white/90 flex items-start gap-2">
                          <span className="text-blue-300 mt-1">★</span>
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Grammar Patterns */}
                {conversationAnalysis.grammar_patterns && conversationAnalysis.grammar_patterns.length > 0 && (
                  <div className="backdrop-blur-md bg-yellow-500/20 rounded-2xl p-5 border border-yellow-400/30">
                    <h4 className="text-lg font-bold text-yellow-200 mb-3 flex items-center gap-2">
                      <span className="text-2xl">📚</span> Grammar Patterns Detected
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {conversationAnalysis.grammar_patterns.map((pattern: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-yellow-500/30 text-yellow-100 rounded-full text-sm"
                        >
                          {pattern}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Vocabulary Level */}
                {conversationAnalysis.vocabulary_level && (
                  <div className="backdrop-blur-md bg-purple-500/20 rounded-2xl p-5 border border-purple-400/30">
                    <h4 className="text-lg font-bold text-purple-200 mb-3 flex items-center gap-2">
                      <span className="text-2xl">📖</span> Vocabulary Assessment
                    </h4>
                    <p className="text-white/90">
                      Your vocabulary level in this conversation: <span className="font-bold text-purple-300">{conversationAnalysis.vocabulary_level}</span>
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <button
                  onClick={analyzeSelectedConversation}
                  className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl font-bold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg transform hover:scale-105"
                >
                  Analyze This Conversation
                </button>
                <p className="text-white/60 text-sm mt-4">
                  Get AI-powered insights about your performance
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {showSummaryModal && <SummaryModal />}

      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
            Conversation History
          </h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={() => setShowSummaryModal(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-2xl text-sm sm:text-base font-medium hover:from-indigo-600 hover:to-purple-600 shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              <span className="text-xl">🤖</span>
              <span>AI Summary</span>
              {selectedForSummary.size > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-white/20 rounded-full text-xs">
                  {selectedForSummary.size}
                </span>
              )}
            </button>
            <button
              onClick={onBack}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl text-sm sm:text-base font-medium hover:bg-white/20 shadow-lg transition-all duration-300 border border-white/20 transform hover:scale-105"
            >
              <span className="text-xl">←</span>
              <span>Back to Situations</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="backdrop-blur-md bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-2xl p-5">
            <p className="text-xs text-purple-200 font-semibold uppercase tracking-wider">Total Conversations</p>
            <p className="text-3xl font-bold text-white mt-2">{stats.total}</p>
          </div>
          <div className="backdrop-blur-md bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-400/30 rounded-2xl p-5">
            <p className="text-xs text-green-200 font-semibold uppercase tracking-wider">Total Messages</p>
            <p className="text-3xl font-bold text-white mt-2">{stats.totalMessages}</p>
          </div>
          <div className="backdrop-blur-md bg-gradient-to-br from-pink-500/20 to-purple-500/20 border border-pink-400/30 rounded-2xl p-5">
            <p className="text-xs text-pink-200 font-semibold uppercase tracking-wider">Total Corrections</p>
            <p className="text-3xl font-bold text-white mt-2">{stats.totalCorrections}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">Search</label>
            <input
              type="text"
              placeholder="Search titles or messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white placeholder-white/50 focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">Situation</label>
            <select
              value={filterSituation}
              onChange={(e) => setFilterSituation(e.target.value)}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            >
              <option value="" className="bg-slate-800">All</option>
              {uniqueSituations.map((situation) => (
                <option key={situation} value={situation} className="bg-slate-800">
                  {situation}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">Completion</label>
            <select
              value={filterCompleted}
              onChange={(e) => setFilterCompleted(e.target.value as 'all' | 'completed' | 'incomplete')}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            >
              <option value="all" className="bg-slate-800">All</option>
              <option value="completed" className="bg-slate-800">Completed</option>
              <option value="incomplete" className="bg-slate-800">Incomplete</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as 'all' | '7' | '30')}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            >
              <option value="all" className="bg-slate-800">All time</option>
              <option value="7" className="bg-slate-800">Last 7 days</option>
              <option value="30" className="bg-slate-800">Last 30 days</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-white/90 mb-2">Sort</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'oldest')}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            >
              <option value="recent" className="bg-slate-800">Most recent</option>
              <option value="oldest" className="bg-slate-800">Oldest</option>
            </select>
          </div>
          <div className="flex items-center gap-3 mt-6 md:mt-0 backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl px-5 py-4">
            <input
              id="bookmarksOnly"
              type="checkbox"
              checked={showBookmarkedOnly}
              onChange={(e) => setShowBookmarkedOnly(e.target.checked)}
              className="h-4 w-4"
            />
            <label htmlFor="bookmarksOnly" className="text-sm text-white/90 font-medium">Bookmarks only</label>
          </div>
        </div>

        {/* AI Summary Selection Helper */}
        {selectedForSummary.size > 0 && (
          <div className="mb-6 backdrop-blur-md bg-indigo-500/20 border border-indigo-400/30 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🤖</span>
              <span className="text-white">
                <strong>{selectedForSummary.size}</strong> conversations selected for AI summary
              </span>
            </div>
            <button
              onClick={() => setSelectedForSummary(new Set())}
              className="px-4 py-2 bg-white/20 text-white rounded-xl text-sm hover:bg-white/30 transition-all duration-300"
            >
              Clear Selection
            </button>
          </div>
        )}

        {loading && (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
            <p className="mt-4 text-white text-lg">Loading conversations...</p>
          </div>
        )}

        {error && (
          <div className="backdrop-blur-md bg-red-500/20 border border-red-400/30 rounded-2xl p-5">
            <p className="text-red-200 font-medium">{error}</p>
          </div>
        )}

        {!loading && !error && conversations.length === 0 && (
          <div className="text-center py-16 backdrop-blur-md bg-white/5 rounded-3xl border border-white/10">
            <div className="text-7xl mb-4 filter drop-shadow-lg">💬</div>
            <p className="text-white/80 text-lg">No conversations yet. Start practicing to see your history here!</p>
          </div>
        )}

        {!loading && !error && conversations.length > 0 && filteredConversations.length === 0 && (
          <div className="text-center py-16 backdrop-blur-md bg-white/5 rounded-3xl border border-white/10">
            <div className="text-7xl mb-4 filter drop-shadow-lg">🔍</div>
            <p className="text-white/80 text-lg">No conversations match your filters. Try adjusting search or filters.</p>
          </div>
        )}

        {!loading && !error && filteredConversations.length > 0 && (
          <div className="space-y-5">
            <p className="text-sm text-white/70 mb-5 backdrop-blur-sm bg-white/5 px-4 py-2 rounded-xl inline-block">
              Showing {filteredConversations.length} of {conversations.length} conversations
              {filteredConversations.length > 0 && ' • Click checkbox to select for AI summary'}
            </p>

            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => viewConversation(conversation.id)}
                className={`backdrop-blur-xl bg-white/10 border-2 rounded-3xl p-6 hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:scale-102 ${
                  selectedForSummary.has(conversation.id)
                    ? 'border-indigo-400/60 bg-indigo-500/20'
                    : 'border-white/20 hover:border-white/30'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-start gap-4">
                    <div
                      onClick={(e) => toggleSummarySelection(conversation.id, e)}
                      className={`mt-1 w-6 h-6 rounded-lg border-2 flex items-center justify-center cursor-pointer transition-all duration-300 ${
                        selectedForSummary.has(conversation.id)
                          ? 'bg-indigo-500 border-indigo-400 text-white'
                          : 'border-white/40 hover:border-indigo-400'
                      }`}
                    >
                      {selectedForSummary.has(conversation.id) && (
                        <span className="text-sm">✓</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-3">
                        {conversation.situation_title}
                      </h3>
                      <p className="text-sm text-white/80 mb-3 backdrop-blur-sm bg-white/5 inline-block px-3 py-1 rounded-lg">
                        {conversation.messages.length} messages
                        {conversation.corrections.length > 0 &&
                          ` • ${conversation.corrections.length} corrections`}
                      </p>
                      <p className="text-xs text-white/60">
                        {formatDateShort(conversation.timestamp)}
                      </p>
                    </div>
                  </div>
                  <div className="ml-4 flex flex-col items-end gap-3">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleBookmark(conversation.id); }}
                      className="px-4 py-2 backdrop-blur-md bg-white/10 text-white text-xs rounded-xl hover:bg-white/20 border border-white/20 transition-all duration-300 font-medium"
                    >
                      {bookmarkedIds.has(conversation.id) ? 'Bookmarked' : 'Bookmark'}
                    </button>
                    {conversation.completed && (
                      <span className="px-4 py-2 backdrop-blur-md bg-green-500/30 text-green-200 text-xs rounded-xl font-bold border border-green-400/30">
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConversationHistory;
