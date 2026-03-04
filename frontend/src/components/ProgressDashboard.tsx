import React, { useState, useEffect } from 'react';
import { getAnalytics, getGoals, getAIRecommendations, getWeeklyReport, suggestLevel } from '../services/api';

interface ProgressDashboardProps {
  onBack: () => void;
}

const ProgressDashboard: React.FC<ProgressDashboardProps> = ({ onBack }) => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [goals, setGoals] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // AI Features State
  const [recommendations, setRecommendations] = useState<any>(null);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [weeklyReport, setWeeklyReport] = useState<any>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [levelSuggestion, setLevelSuggestion] = useState<any>(null);
  const [levelLoading, setLevelLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'insights' | 'report'>('overview');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [analyticsData, goalsData] = await Promise.all([
        getAnalytics(),
        getGoals()
      ]);
      setAnalytics(analyticsData);
      setGoals(goalsData);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadAIRecommendations = async () => {
    if (recommendations) return;
    setRecommendationsLoading(true);
    try {
      const data = await getAIRecommendations();
      setRecommendations(data);
    } catch (err) {
      console.error('Error loading recommendations:', err);
    } finally {
      setRecommendationsLoading(false);
    }
  };

  const loadWeeklyReport = async () => {
    if (weeklyReport) return;
    setReportLoading(true);
    try {
      const data = await getWeeklyReport();
      setWeeklyReport(data);
    } catch (err) {
      console.error('Error loading weekly report:', err);
    } finally {
      setReportLoading(false);
    }
  };

  const loadLevelSuggestion = async () => {
    if (levelSuggestion) return;
    setLevelLoading(true);
    try {
      const data = await suggestLevel({
        corrections_count: analytics?.overview?.total_corrections || 0,
        conversations_count: analytics?.overview?.total_conversations || 1,
        current_level: 'B1',
        sample_text: ''
      });
      setLevelSuggestion(data);
    } catch (err) {
      console.error('Error loading level suggestion:', err);
    } finally {
      setLevelLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
          <p className="mt-4 text-white text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="backdrop-blur-md bg-red-500/20 border border-red-400/30 rounded-2xl p-6">
          <p className="text-red-200 font-medium">{error}</p>
          <button
            onClick={loadData}
            className="mt-4 px-5 py-2 backdrop-blur-md bg-red-500/30 text-white rounded-xl hover:bg-red-500/40 border border-red-400/30 transition-all duration-300"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { overview, corrections_by_category, daily_stats, top_errors, improvement_rate } = analytics || {};

  const conversationsProgress = goals?.today?.conversations
    ? Math.min((goals.today.conversations / goals.conversations_target) * 100, 100)
    : 0;
  const mcqProgress = goals?.today?.mcq_correct
    ? Math.min((goals.today.mcq_correct / goals.mcq_target) * 100, 100)
    : 0;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-1 sm:mb-2">
              Progress Dashboard
            </h2>
            <p className="text-white/70 text-sm sm:text-lg">Track your English learning journey</p>
          </div>
          <button
            onClick={onBack}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl text-sm sm:text-base font-medium hover:bg-white/20 border border-white/20 shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            <span className="text-xl">←</span>
            <span>Back</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 sm:mb-8 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`shrink-0 whitespace-nowrap px-4 sm:px-5 py-2.5 rounded-xl text-sm sm:text-base font-medium transition-all ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                : 'backdrop-blur-md bg-white/10 text-white/70 hover:bg-white/20 border border-white/20'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => {
              setActiveTab('insights');
              loadAIRecommendations();
              loadLevelSuggestion();
            }}
            className={`shrink-0 whitespace-nowrap px-4 sm:px-5 py-2.5 rounded-xl text-sm sm:text-base font-medium transition-all flex items-center gap-2 ${
              activeTab === 'insights'
                ? 'bg-gradient-to-r from-emerald-500 to-blue-500 text-white shadow-lg'
                : 'backdrop-blur-md bg-white/10 text-white/70 hover:bg-white/20 border border-white/20'
            }`}
          >
            <span>🤖</span> AI Insights
          </button>
          <button
            onClick={() => {
              setActiveTab('report');
              loadWeeklyReport();
            }}
            className={`shrink-0 whitespace-nowrap px-4 sm:px-5 py-2.5 rounded-xl text-sm sm:text-base font-medium transition-all flex items-center gap-2 ${
              activeTab === 'report'
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                : 'backdrop-blur-md bg-white/10 text-white/70 hover:bg-white/20 border border-white/20'
            }`}
          >
            <span>📊</span> Weekly Report
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Daily Streak Banner */}
            {goals && goals.streak > 0 && (
              <div className="mb-6 backdrop-blur-md bg-gradient-to-r from-orange-500/20 to-red-500/20 border-2 border-orange-400/30 rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">🔥</span>
                    <div>
                      <h3 className="text-xl font-bold text-white">{goals.streak} Day Streak!</h3>
                      <p className="text-sm text-white/70">Keep learning daily to maintain your streak</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Daily Goals Progress */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              <div className="backdrop-blur-md bg-blue-500/15 rounded-2xl p-5 border border-blue-400/20">
                <h3 className="text-sm font-semibold text-white/70 mb-2">Today's Conversations</h3>
                <div className="flex items-end gap-2 mb-3">
                  <span className="text-3xl font-bold text-blue-300">
                    {goals?.today?.conversations || 0}
                  </span>
                  <span className="text-lg text-white/50">/ {goals?.conversations_target || 3}</span>
                </div>
                <div className="w-full backdrop-blur-sm bg-white/10 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-blue-400 to-blue-500 h-2.5 rounded-full transition-all"
                    style={{ width: `${conversationsProgress}%` }}
                  ></div>
                </div>
              </div>

              <div className="backdrop-blur-md bg-emerald-500/15 rounded-2xl p-5 border border-emerald-400/20">
                <h3 className="text-sm font-semibold text-white/70 mb-2">Today's MCQ Correct</h3>
                <div className="flex items-end gap-2 mb-3">
                  <span className="text-3xl font-bold text-emerald-300">
                    {goals?.today?.mcq_correct || 0}
                  </span>
                  <span className="text-lg text-white/50">/ {goals?.mcq_target || 10}</span>
                </div>
                <div className="w-full backdrop-blur-sm bg-white/10 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-emerald-400 to-emerald-500 h-2.5 rounded-full transition-all"
                    style={{ width: `${mcqProgress}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-6">
              <div className="backdrop-blur-md bg-blue-500/15 border border-blue-400/20 rounded-2xl p-4 text-center">
                <div className="text-3xl font-bold text-blue-300">{overview?.total_conversations || 0}</div>
                <div className="text-sm text-white/60 mt-1">Total Conversations</div>
              </div>

              <div className="backdrop-blur-md bg-purple-500/15 border border-purple-400/20 rounded-2xl p-4 text-center">
                <div className="text-3xl font-bold text-purple-300">{overview?.total_corrections || 0}</div>
                <div className="text-sm text-white/60 mt-1">Corrections Made</div>
              </div>

              <div className="backdrop-blur-md bg-emerald-500/15 border border-emerald-400/20 rounded-2xl p-4 text-center">
                <div className="text-3xl font-bold text-emerald-300">{overview?.vocabulary_learned || 0}</div>
                <div className="text-sm text-white/60 mt-1">Words Learned</div>
              </div>

              <div className="backdrop-blur-md bg-orange-500/15 border border-orange-400/20 rounded-2xl p-4 text-center">
                <div className="text-3xl font-bold text-orange-300">{overview?.flashcards_created || 0}</div>
                <div className="text-sm text-white/60 mt-1">Flashcards Created</div>
              </div>
            </div>

            {/* Improvement Rate */}
            <div className="mb-6 backdrop-blur-md bg-gradient-to-r from-emerald-500/15 to-blue-500/15 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-3">Improvement Score</h3>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="w-full backdrop-blur-sm bg-white/10 rounded-full h-6">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-blue-500 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold transition-all"
                      style={{ width: `${improvement_rate || 0}%` }}
                    >
                      {Math.round(improvement_rate || 0)}%
                    </div>
                  </div>
                </div>
                <div className="text-sm text-white/70">
                  {improvement_rate >= 80 && '🌟 Excellent!'}
                  {improvement_rate >= 60 && improvement_rate < 80 && '👍 Good progress'}
                  {improvement_rate < 60 && '💪 Keep practicing'}
                </div>
              </div>
            </div>

            {/* 7-Day Activity Chart */}
            <div className="mb-6 backdrop-blur-md bg-white/5 rounded-2xl p-5 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">7-Day Activity</h3>
              <div className="flex items-end justify-between gap-2 h-48">
                {daily_stats && Object.entries(daily_stats).map(([date, stats]: [string, any]) => {
                  const total = stats.conversations + stats.corrections;
                  const height = total > 0 ? Math.min((total / 10) * 100, 100) : 5;
                  const dateObj = new Date(date);
                  const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });

                  return (
                    <div key={date} className="flex-1 flex flex-col items-center">
                      <div className="w-full backdrop-blur-sm bg-white/5 rounded-t flex flex-col justify-end" style={{ height: '100%' }}>
                        <div
                          className="w-full bg-gradient-to-t from-blue-500 to-purple-500 rounded-t transition-all hover:from-blue-400 hover:to-purple-400"
                          style={{ height: `${height}%` }}
                          title={`${stats.conversations} conversations, ${stats.corrections} corrections`}
                        ></div>
                      </div>
                      <div className="text-xs text-white/50 mt-2">{dayName}</div>
                      <div className="text-xs font-semibold text-white/80">{total}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Errors */}
            {top_errors && top_errors.length > 0 && (
              <div className="mb-6 backdrop-blur-md bg-red-500/10 rounded-2xl p-5 border border-red-400/20">
                <h3 className="text-lg font-bold text-white mb-3">Top Error Types (Focus Areas)</h3>
                <div className="space-y-3">
                  {top_errors.map((error: any, index: number) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-red-300 w-8">{index + 1}</span>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium text-white">{error.type}</span>
                          <span className="text-sm text-white/50">{error.count} times</span>
                        </div>
                        <div className="w-full backdrop-blur-sm bg-white/10 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-red-400 to-red-500 h-2 rounded-full"
                            style={{ width: `${(error.count / top_errors[0].count) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Corrections by Category */}
            {corrections_by_category && Object.keys(corrections_by_category).length > 0 && (
              <div className="backdrop-blur-md bg-purple-500/10 rounded-2xl p-5 border border-purple-400/20">
                <h3 className="text-lg font-bold text-white mb-3">Corrections by Category</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Object.entries(corrections_by_category).map(([category, count]: [string, any]) => (
                    <div key={category} className="backdrop-blur-md bg-white/5 rounded-2xl p-4 border border-purple-400/20">
                      <div className="text-2xl font-bold text-purple-300">{count}</div>
                      <div className="text-sm text-white/70">{category}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* AI Insights Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            {/* Level Suggestion */}
            <div className="backdrop-blur-md bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>🎯</span> AI Level Assessment
              </h3>
              {levelLoading ? (
                <div className="flex items-center gap-3 text-white/60">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white/60"></div>
                  <span>Analyzing your performance...</span>
                </div>
              ) : levelSuggestion ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                      {levelSuggestion.suggested_level}
                    </div>
                    <div className="text-white/80">
                      <p className="font-medium">Suggested CEFR Level</p>
                      <p className="text-sm text-white/60">{levelSuggestion.reasoning}</p>
                    </div>
                  </div>
                  {levelSuggestion.focus_areas && (
                    <div>
                      <p className="text-white/70 text-sm mb-2">Focus Areas:</p>
                      <div className="flex flex-wrap gap-2">
                        {levelSuggestion.focus_areas.map((area: string, idx: number) => (
                          <span key={idx} className="px-3 py-1 backdrop-blur-md bg-white/10 text-white/90 rounded-full text-sm border border-white/20">
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-white/60">Unable to load level assessment.</p>
              )}
            </div>

            {/* AI Recommendations */}
            <div className="backdrop-blur-md bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>🤖</span> Personalized Recommendations
              </h3>
              {recommendationsLoading ? (
                <div className="flex items-center gap-3 text-white/60">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white/60"></div>
                  <span>Generating recommendations...</span>
                </div>
              ) : recommendations ? (
                <div className="space-y-6">
                  {/* Motivation */}
                  <div className="backdrop-blur-md bg-white/5 rounded-xl p-4 border border-white/10">
                    <p className="text-white/90 italic">"{recommendations.motivation}"</p>
                  </div>

                  {/* Strengths */}
                  {recommendations.strength && (
                    <div className="backdrop-blur-md bg-emerald-500/15 rounded-xl p-4 border border-emerald-400/20">
                      <h4 className="font-semibold text-emerald-300 mb-2 flex items-center gap-2">
                        <span>💪</span> Your Strength
                      </h4>
                      <p className="text-white/80">{recommendations.strength}</p>
                    </div>
                  )}

                  {/* Focus Areas */}
                  {recommendations.focus_areas && (
                    <div>
                      <h4 className="font-semibold text-white mb-3">Areas to Focus On</h4>
                      <div className="flex flex-wrap gap-2">
                        {recommendations.focus_areas.map((area: string, idx: number) => (
                          <span key={idx} className="px-4 py-2 backdrop-blur-md bg-red-500/20 text-red-200 rounded-xl text-sm border border-red-400/20">
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended Activities */}
                  {recommendations.recommended_activities && (
                    <div>
                      <h4 className="font-semibold text-white mb-3">Recommended Activities</h4>
                      <div className="space-y-3">
                        {recommendations.recommended_activities.map((activity: any, idx: number) => (
                          <div key={idx} className="backdrop-blur-md bg-white/5 rounded-xl p-4 border border-white/10 flex items-start gap-3">
                            <span className={`px-2 py-1 text-xs font-bold rounded ${
                              activity.priority === 'high' ? 'bg-red-500/30 text-red-200' :
                              activity.priority === 'medium' ? 'bg-yellow-500/30 text-yellow-200' :
                              'bg-blue-500/30 text-blue-200'
                            }`}>
                              {activity.priority?.toUpperCase()}
                            </span>
                            <div>
                              <p className="font-medium text-white">{activity.activity}</p>
                              <p className="text-sm text-white/60">{activity.reason}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Weekly Goals */}
                  {recommendations.weekly_goals && (
                    <div>
                      <h4 className="font-semibold text-white mb-3">Goals for This Week</h4>
                      <div className="space-y-2">
                        {recommendations.weekly_goals.map((goal: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-3 backdrop-blur-md bg-white/5 rounded-xl p-3 border border-white/10">
                            <span className="text-2xl">🎯</span>
                            <div>
                              <p className="font-medium text-white">{goal.goal}</p>
                              <p className="text-xs text-white/50">{goal.metric}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Next Step */}
                  {recommendations.next_step && (
                    <div className="backdrop-blur-md bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-400/20">
                      <h4 className="font-semibold text-purple-300 mb-2">Next Step</h4>
                      <p className="text-white/90">{recommendations.next_step}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-white/60">Unable to load recommendations.</p>
              )}
            </div>
          </div>
        )}

        {/* Weekly Report Tab */}
        {activeTab === 'report' && (
          <div className="space-y-6">
            {reportLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-purple-400"></div>
                <p className="mt-4 text-white/70">Generating your weekly report...</p>
              </div>
            ) : weeklyReport ? (
              <>
                {/* Report Header */}
                <div className="backdrop-blur-md bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl p-6 border border-white/20 text-center">
                  <div className="text-5xl mb-3">{weeklyReport.progress_emoji || '📊'}</div>
                  <h3 className="text-2xl font-bold text-white mb-2">{weeklyReport.title}</h3>
                  <p className="text-white/80">{weeklyReport.summary}</p>
                </div>

                {/* Stats */}
                {weeklyReport.stats && (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="backdrop-blur-md bg-blue-500/15 rounded-2xl p-4 text-center border border-blue-400/20">
                      <div className="text-3xl font-bold text-blue-300">{weeklyReport.stats.conversations}</div>
                      <div className="text-sm text-white/60">Conversations</div>
                    </div>
                    <div className="backdrop-blur-md bg-purple-500/15 rounded-2xl p-4 text-center border border-purple-400/20">
                      <div className="text-3xl font-bold text-purple-300">{weeklyReport.stats.corrections}</div>
                      <div className="text-sm text-white/60">Corrections</div>
                    </div>
                    <div className="backdrop-blur-md bg-orange-500/15 rounded-2xl p-4 text-center border border-orange-400/20">
                      <div className="text-3xl font-bold text-orange-300">{weeklyReport.stats.streak}</div>
                      <div className="text-sm text-white/60">Day Streak</div>
                    </div>
                  </div>
                )}

                {/* Achievements */}
                {weeklyReport.achievements && weeklyReport.achievements.length > 0 && (
                  <div className="backdrop-blur-md bg-emerald-500/15 rounded-2xl p-5 border border-emerald-400/20">
                    <h4 className="font-bold text-emerald-300 mb-3 flex items-center gap-2">
                      <span>🏆</span> Achievements This Week
                    </h4>
                    <div className="space-y-2">
                      {weeklyReport.achievements.map((achievement: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-white/90">
                          <span className="text-emerald-400">✓</span>
                          <span>{achievement}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Improvements */}
                {weeklyReport.improvements && weeklyReport.improvements.length > 0 && (
                  <div className="backdrop-blur-md bg-blue-500/15 rounded-2xl p-5 border border-blue-400/20">
                    <h4 className="font-bold text-blue-300 mb-3 flex items-center gap-2">
                      <span>📈</span> Areas of Improvement
                    </h4>
                    <div className="space-y-2">
                      {weeklyReport.improvements.map((improvement: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-white/90">
                          <span className="text-blue-400">↑</span>
                          <span>{improvement}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Challenges */}
                {weeklyReport.challenges && weeklyReport.challenges.length > 0 && (
                  <div className="backdrop-blur-md bg-yellow-500/15 rounded-2xl p-5 border border-yellow-400/20">
                    <h4 className="font-bold text-yellow-300 mb-3 flex items-center gap-2">
                      <span>⚡</span> Challenges Faced
                    </h4>
                    <div className="space-y-2">
                      {weeklyReport.challenges.map((challenge: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-white/90">
                          <span className="text-yellow-400">!</span>
                          <span>{challenge}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Next Week Focus */}
                {weeklyReport.next_week_focus && (
                  <div className="backdrop-blur-md bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl p-5 border border-purple-400/20">
                    <h4 className="font-bold text-purple-300 mb-3 flex items-center gap-2">
                      <span>🎯</span> Focus for Next Week
                    </h4>
                    <p className="text-white/90">{weeklyReport.next_week_focus}</p>
                  </div>
                )}

                {/* Encouragement */}
                {weeklyReport.encouragement && (
                  <div className="backdrop-blur-md bg-white/5 rounded-2xl p-6 border border-white/10 text-center">
                    <p className="text-lg text-white/90 italic">"{weeklyReport.encouragement}"</p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-white/60 text-center py-8">Unable to load weekly report.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressDashboard;
