import React, { useState, useMemo } from 'react';
import { grammarCategories, grammarLessons, GrammarLesson } from '../data/grammarLessons';
import { generateGrammarPractice, checkWriting } from '../services/api';

interface GrammarLessonsProps {
  onBack: () => void;
}

const GrammarLessons: React.FC<GrammarLessonsProps> = ({ onBack }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedLesson, setSelectedLesson] = useState<GrammarLesson | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // AI Practice State
  const [showPractice, setShowPractice] = useState(false);
  const [practiceData, setPracticeData] = useState<any>(null);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);

  // AI Writing Assistant State
  const [showWritingAssistant, setShowWritingAssistant] = useState(false);
  const [writingText, setWritingText] = useState('');
  const [writingFeedback, setWritingFeedback] = useState<any>(null);
  const [writingLoading, setWritingLoading] = useState(false);

  const filteredLessons = useMemo(() => {
    let lessons = grammarLessons;

    if (selectedCategory) {
      lessons = lessons.filter((l) => l.category === selectedCategory);
    }

    if (searchTerm) {
      lessons = lessons.filter(
        (l) =>
          l.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          l.whenToUse?.some((use) => use.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    return lessons;
  }, [selectedCategory, searchTerm]);

  const handleLessonSelect = (lesson: GrammarLesson) => {
    setSelectedLesson(lesson);
    setShowPractice(false);
    setPracticeData(null);
    setShowWritingAssistant(false);
    setWritingFeedback(null);
  };

  const handleBackToList = () => {
    setSelectedLesson(null);
    setShowPractice(false);
    setPracticeData(null);
    setShowWritingAssistant(false);
    setWritingFeedback(null);
  };

  const handleGeneratePractice = async () => {
    if (!selectedLesson) return;

    setPracticeLoading(true);
    setShowPractice(true);
    setShowResults(false);
    setUserAnswers([]);

    try {
      const practice = await generateGrammarPractice(selectedLesson.title, 'B1', 'fill_blank');
      setPracticeData(practice);
      setUserAnswers(new Array(practice?.exercises?.length || 0).fill(''));
    } catch (error) {
      console.error('Error generating practice:', error);
    } finally {
      setPracticeLoading(false);
    }
  };

  const handleCheckWriting = async () => {
    if (!writingText.trim()) return;

    setWritingLoading(true);

    try {
      const feedback = await checkWriting(writingText, selectedLesson?.title);
      setWritingFeedback(feedback);
    } catch (error) {
      console.error('Error checking writing:', error);
    } finally {
      setWritingLoading(false);
    }
  };

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[index] = value;
    setUserAnswers(newAnswers);
  };

  // If a lesson is selected, show lesson detail view
  if (selectedLesson) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500/30 to-purple-500/30 backdrop-blur-md p-6 border-b border-white/20">
            <button
              onClick={handleBackToList}
              className="flex items-center gap-2 mb-4 px-5 py-2.5 backdrop-blur-md bg-white/10 hover:bg-white/20 text-white rounded-2xl font-medium transition-all duration-300 border border-white/20 shadow-lg"
            >
              <span className="text-xl">←</span>
              <span>Back to Lessons</span>
            </button>
            <h2 className="text-2xl font-bold text-white">{selectedLesson.title}</h2>
            <p className="text-white/60 text-sm mt-1">
              Category: {grammarCategories.find((c) => c.id === selectedLesson.category)?.name}
            </p>
          </div>

          {/* AI Action Buttons */}
          <div className="p-4 border-b border-white/10 flex gap-3 flex-wrap">
            <button
              onClick={handleGeneratePractice}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/30 transition-all duration-300 flex items-center gap-2"
            >
              <span>🎯</span>
              <span>AI Practice Exercises</span>
            </button>
            <button
              onClick={() => {
                setShowWritingAssistant(!showWritingAssistant);
                setShowPractice(false);
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 flex items-center gap-2"
            >
              <span>✍️</span>
              <span>Writing Assistant</span>
            </button>
          </div>

          {/* AI Writing Assistant */}
          {showWritingAssistant && (
            <div className="p-6 border-b border-white/10 backdrop-blur-md bg-blue-500/10">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>✍️</span> AI Writing Assistant
              </h3>
              <p className="text-white/70 text-sm mb-4">
                Practice using "{selectedLesson.title}" by writing sentences. The AI will check your grammar and provide feedback.
              </p>
              <textarea
                value={writingText}
                onChange={(e) => setWritingText(e.target.value)}
                placeholder={`Write 2-3 sentences practicing ${selectedLesson.title}...`}
                className="w-full h-32 px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl text-white placeholder-white/50 resize-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
              />
              <div className="flex justify-end mt-3">
                <button
                  onClick={handleCheckWriting}
                  disabled={writingLoading || !writingText.trim()}
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg disabled:opacity-50 transition-all duration-300"
                >
                  {writingLoading ? 'Analyzing...' : 'Check My Writing'}
                </button>
              </div>

              {/* Writing Feedback */}
              {writingFeedback && (
                <div className="mt-6 space-y-4">
                  {/* Score */}
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                      {writingFeedback.score}/10
                    </div>
                    <p className="text-white/80">{writingFeedback.summary}</p>
                  </div>

                  {/* Errors */}
                  {writingFeedback.errors && writingFeedback.errors.length > 0 && (
                    <div className="backdrop-blur-md bg-red-500/15 rounded-2xl p-4 border border-red-400/20">
                      <h4 className="font-semibold text-red-300 mb-2">Corrections</h4>
                      <div className="space-y-2">
                        {writingFeedback.errors.map((error: any, idx: number) => (
                          <div key={idx} className="text-sm">
                            <span className="text-red-300 line-through">{error.original}</span>
                            <span className="text-white/50 mx-2">→</span>
                            <span className="text-emerald-300">{error.corrected}</span>
                            <p className="text-white/60 text-xs mt-1">{error.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Strengths */}
                  {writingFeedback.strengths && writingFeedback.strengths.length > 0 && (
                    <div className="backdrop-blur-md bg-emerald-500/15 rounded-2xl p-4 border border-emerald-400/20">
                      <h4 className="font-semibold text-emerald-300 mb-2">Strengths</h4>
                      <ul className="space-y-1">
                        {writingFeedback.strengths.map((s: string, idx: number) => (
                          <li key={idx} className="text-white/80 text-sm flex items-center gap-2">
                            <span className="text-emerald-400">✓</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Improved Version */}
                  {writingFeedback.improved_version && (
                    <div className="backdrop-blur-md bg-purple-500/15 rounded-2xl p-4 border border-purple-400/20">
                      <h4 className="font-semibold text-purple-300 mb-2">Improved Version</h4>
                      <p className="text-white/90 italic">"{writingFeedback.improved_version}"</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* AI Practice Section */}
          {showPractice && (
            <div className="p-6 border-b border-white/10 backdrop-blur-md bg-emerald-500/10">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>🎯</span> Practice: {selectedLesson.title}
              </h3>

              {practiceLoading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                  <p className="mt-3 text-white/70">Generating exercises...</p>
                </div>
              ) : practiceData ? (
                <div className="space-y-4">
                  {practiceData.exercises?.map((exercise: any, idx: number) => (
                    <div key={idx} className="backdrop-blur-md bg-white/5 rounded-2xl p-4 border border-white/10">
                      <p className="text-white mb-3 font-medium">{idx + 1}. {exercise.question}</p>
                      <input
                        type="text"
                        value={userAnswers[idx] || ''}
                        onChange={(e) => handleAnswerChange(idx, e.target.value)}
                        placeholder="Your answer..."
                        className="w-full px-4 py-2 backdrop-blur-md bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                      />
                      {showResults && (
                        <div className={`mt-2 p-3 rounded-xl ${userAnswers[idx]?.toLowerCase().trim() === exercise.answer?.toLowerCase().trim() ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
                          <p className="text-sm">
                            <span className="font-semibold text-white">Correct Answer:</span>{' '}
                            <span className="text-emerald-300">{exercise.answer}</span>
                          </p>
                          <p className="text-white/70 text-sm mt-1">{exercise.explanation}</p>
                        </div>
                      )}
                    </div>
                  ))}

                  {practiceData.tip && (
                    <div className="backdrop-blur-md bg-yellow-500/15 rounded-2xl p-4 border border-yellow-400/20">
                      <p className="text-yellow-200 text-sm flex items-center gap-2">
                        <span>💡</span> <strong>Tip:</strong> {practiceData.tip}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => setShowResults(true)}
                      className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                    >
                      Check Answers
                    </button>
                    <button
                      onClick={handleGeneratePractice}
                      className="px-5 py-2 backdrop-blur-md bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 border border-white/20 transition-all"
                    >
                      New Exercises
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Lesson Content */}
          <div className="p-6 space-y-6">
            {/* Formula */}
            {selectedLesson.formula && (
              <div className="backdrop-blur-md bg-blue-500/15 border-l-4 border-blue-400 p-5 rounded-2xl border-r border-t border-b border-white/10">
                <h3 className="font-semibold text-blue-300 mb-2">Formula</h3>
                <p className="text-blue-200 font-mono">{selectedLesson.formula}</p>
              </div>
            )}

            {/* When to Use */}
            {selectedLesson.whenToUse && selectedLesson.whenToUse.length > 0 && (
              <div className="backdrop-blur-md bg-emerald-500/15 border-l-4 border-emerald-400 p-5 rounded-2xl border-r border-t border-b border-white/10">
                <h3 className="font-semibold text-emerald-300 mb-3">When to Use</h3>
                <ul className="space-y-2">
                  {selectedLesson.whenToUse.map((use, idx) => (
                    <li key={idx} className="text-emerald-200/90 flex">
                      <span className="mr-2">✓</span>
                      <span>{use}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* When NOT to Use */}
            {selectedLesson.whenNotToUse && selectedLesson.whenNotToUse.length > 0 && (
              <div className="backdrop-blur-md bg-red-500/15 border-l-4 border-red-400 p-5 rounded-2xl border-r border-t border-b border-white/10">
                <h3 className="font-semibold text-red-300 mb-3">When NOT to Use</h3>
                <ul className="space-y-2">
                  {selectedLesson.whenNotToUse.map((notUse, idx) => (
                    <li key={idx} className="text-red-200/90 flex">
                      <span className="mr-2">✗</span>
                      <span>{notUse}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Common Errors */}
            {selectedLesson.commonErrors && selectedLesson.commonErrors.length > 0 && (
              <div className="backdrop-blur-md bg-yellow-500/15 border-l-4 border-yellow-400 p-5 rounded-2xl border-r border-t border-b border-white/10">
                <h3 className="font-semibold text-yellow-300 mb-3">Common Errors</h3>
                <div className="space-y-3">
                  {selectedLesson.commonErrors.map((error, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="text-red-300 flex items-center">
                        <span className="mr-2">❌</span>
                        <span className="line-through">{error.wrong}</span>
                      </div>
                      <div className="text-emerald-300 flex items-center">
                        <span className="mr-2">✅</span>
                        <span className="font-medium">{error.correct}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Examples */}
            {selectedLesson.examples && selectedLesson.examples.length > 0 && (
              <div className="backdrop-blur-md bg-purple-500/15 border-l-4 border-purple-400 p-5 rounded-2xl border-r border-t border-b border-white/10">
                <h3 className="font-semibold text-purple-300 mb-3">Examples</h3>
                <ul className="space-y-2">
                  {selectedLesson.examples.map((example, idx) => (
                    <li key={idx} className="text-purple-200/90 flex">
                      <span className="mr-2">•</span>
                      <span>{example}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Special Rules */}
            {selectedLesson.specialRules && selectedLesson.specialRules.length > 0 && (
              <div className="backdrop-blur-md bg-orange-500/15 border-l-4 border-orange-400 p-5 rounded-2xl border-r border-t border-b border-white/10">
                <h3 className="font-semibold text-orange-300 mb-3">Special Rules</h3>
                <ul className="space-y-2">
                  {selectedLesson.specialRules.map((rule, idx) => (
                    <li key={idx} className="text-orange-200/90 flex">
                      <span className="mr-2">⚠️</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Variations */}
            {selectedLesson.variations && selectedLesson.variations.length > 0 && (
              <div className="backdrop-blur-md bg-white/10 border-l-4 border-white/40 p-5 rounded-2xl border-r border-t border-b border-white/10">
                <h3 className="font-semibold text-white/90 mb-3">Variations</h3>
                <ul className="space-y-2">
                  {selectedLesson.variations.map((variation, idx) => (
                    <li key={idx} className="text-white/80 flex">
                      <span className="mr-2">→</span>
                      <span>{variation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Lesson list view
  return (
    <div className="max-w-6xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-1 sm:mb-2">
              Grammar Lessons
            </h2>
            <p className="text-white/70 text-sm sm:text-lg">
              Learn essential English grammar rules and patterns
            </p>
          </div>
          <button
            onClick={onBack}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl text-sm sm:text-base font-medium hover:bg-white/20 border border-white/20 shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            <span className="text-xl">←</span>
            <span>Back to Situations</span>
          </button>
        </div>

        {/* AI Features Banner */}
        <div className="mb-8 backdrop-blur-md bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-2xl p-5 border border-white/20">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">🤖</span>
            <h3 className="text-lg font-bold text-white">AI-Powered Learning</h3>
          </div>
          <p className="text-white/70 text-sm">
            Each lesson includes AI practice exercises and a writing assistant to help you master grammar concepts.
          </p>
        </div>

        {/* Search and Filter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-semibold text-white/80 mb-3">
              Search Lessons
            </label>
            <input
              type="text"
              placeholder="Search by title or usage..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white placeholder-white/50 transition-all duration-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-white/80 mb-3">
              Filter by Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-5 py-3.5 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white transition-all duration-300"
            >
              <option value="" className="bg-slate-800">All Categories</option>
              {grammarCategories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-slate-800">
                  {cat.icon} {cat.name} ({cat.count})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Cards */}
        {!selectedCategory && !searchTerm && (
          <div className="mb-8">
            <h3 className="text-lg font-bold text-white mb-4">Browse by Category</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {grammarCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className="backdrop-blur-xl bg-gradient-to-br from-white/15 to-white/5 border-2 border-white/20 rounded-3xl p-6 hover:shadow-2xl hover:shadow-purple-500/20 hover:border-white/30 transition-all duration-300 text-left transform hover:scale-105"
                >
                  <div className="text-4xl mb-3">{category.icon}</div>
                  <h4 className="font-bold text-white mb-1">{category.name}</h4>
                  <p className="text-sm text-white/60">{category.count} lessons</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Lessons List */}
        <div>
          <h3 className="text-lg font-bold text-white mb-4">
            {selectedCategory
              ? `${grammarCategories.find((c) => c.id === selectedCategory)?.name} Lessons`
              : searchTerm
                ? 'Search Results'
                : 'All Lessons'}
            <span className="text-sm font-normal text-white/60 ml-2">
              ({filteredLessons.length} lessons)
            </span>
          </h3>

          {filteredLessons.length === 0 ? (
            <div className="text-center py-16 backdrop-blur-md bg-white/5 rounded-3xl border border-white/10">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-white/70 text-lg mb-4">No lessons found matching your criteria.</p>
              <button
                onClick={() => {
                  setSelectedCategory('');
                  setSearchTerm('');
                }}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredLessons.map((lesson) => (
                <button
                  key={lesson.id}
                  onClick={() => handleLessonSelect(lesson)}
                  className="backdrop-blur-xl bg-gradient-to-br from-white/15 to-white/5 border-2 border-white/20 rounded-3xl p-5 hover:shadow-2xl hover:shadow-purple-500/20 hover:border-white/30 transition-all duration-300 text-left transform hover:scale-105"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-bold text-white flex-1">{lesson.title}</h4>
                    <span className="text-2xl ml-2">
                      {grammarCategories.find((c) => c.id === lesson.category)?.icon}
                    </span>
                  </div>
                  {lesson.formula && (
                    <p className="text-xs text-blue-300 font-mono backdrop-blur-sm bg-white/5 p-2 rounded-xl mb-3 border border-white/10">
                      {lesson.formula}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/50 font-medium">
                      {grammarCategories.find((c) => c.id === lesson.category)?.name}
                    </span>
                    <span className="text-xs px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded-full">
                      🤖 AI Practice
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GrammarLessons;
