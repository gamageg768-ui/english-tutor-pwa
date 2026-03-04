import { useState, useEffect, useRef, useCallback } from 'react';
import { Situation } from './types';
import SituationList from './components/SituationList';
import ChatInterface from './components/ChatInterface';
import ConversationHistory from './components/ConversationHistory';
import CorrectionsReview from './components/CorrectionsReview';
import GrammarLessons from './components/GrammarLessons';
import CreateSituation from './components/CreateSituation';
import MCQPractice from './components/MCQPractice';
import ProgressDashboard from './components/ProgressDashboard';
import VocabularyBuilder from './components/VocabularyBuilder';
import FlashcardReview from './components/FlashcardReview';
import DictionaryLookup from './components/DictionaryLookup';
import WritingLab from './components/WritingLab';
import IdiomsExplorer from './components/IdiomsExplorer';
import ListeningPractice from './components/ListeningPractice';
import PronunciationPractice from './components/PronunciationPractice';
import DailyChallenge from './components/DailyChallenge';
import ReadingComprehension from './components/ReadingComprehension';
import DebatePractice from './components/DebatePractice';
import ErrorCorrectionPractice from './components/ErrorCorrectionPractice';
import SentenceBuilder from './components/SentenceBuilder';
import CollocationsPractice from './components/CollocationsPractice';
import { fetchSituations, getStats, syncData } from './services/api';
import { storage } from './services/storage';
import { useAuth } from './context/AuthContext';
import LoginPage from './components/auth/LoginPage';
import SignupPage from './components/auth/SignupPage';

type View = 'situations' | 'history' | 'corrections' | 'grammar' | 'mcq' | 'create' | 'chat' | 'dashboard' | 'vocabulary' | 'flashcards' | 'dictionary' | 'writing' | 'idioms' | 'listening' | 'pronunciation' | 'daily-challenge' | 'reading' | 'debate' | 'error-correction' | 'sentence-builder' | 'collocations';

type NavCategory = 'practice' | 'skills' | 'review' | 'tools';

const NAV_CATEGORIES: { key: NavCategory; label: string; icon: string }[] = [
  { key: 'practice', label: 'Practice', icon: '🎯' },
  { key: 'skills', label: 'Skills', icon: '📝' },
  { key: 'review', label: 'Review', icon: '📊' },
  { key: 'tools', label: 'Tools', icon: '🛠' },
];

const NAV_ITEMS: Record<NavCategory, { view: View; label: string; icon: string }[]> = {
  practice: [
    { view: 'situations', label: 'Situations', icon: '💬' },
    { view: 'daily-challenge', label: 'Daily Challenge', icon: '🏆' },
    { view: 'mcq', label: 'MCQ Quiz', icon: '✅' },
    { view: 'debate', label: 'Debate', icon: '⚔️' },
    { view: 'error-correction', label: 'Error Hunt', icon: '🔍' },
  ],
  skills: [
    { view: 'reading', label: 'Reading', icon: '📖' },
    { view: 'writing', label: 'Writing Lab', icon: '✍️' },
    { view: 'listening', label: 'Listening', icon: '🎧' },
    { view: 'pronunciation', label: 'Speaking', icon: '🗣️' },
    { view: 'sentence-builder', label: 'Sentences', icon: '🧱' },
  ],
  review: [
    { view: 'dashboard', label: 'Dashboard', icon: '📊' },
    { view: 'history', label: 'History', icon: '📋' },
    { view: 'corrections', label: 'Corrections', icon: '✏️' },
    { view: 'grammar', label: 'Grammar', icon: '📚' },
  ],
  tools: [
    { view: 'vocabulary', label: 'Vocabulary', icon: '📖' },
    { view: 'flashcards', label: 'Flashcards', icon: '🃏' },
    { view: 'dictionary', label: 'Dictionary', icon: '🔤' },
    { view: 'idioms', label: 'Idioms', icon: '💡' },
    { view: 'collocations', label: 'Collocations', icon: '🔗' },
  ],
};

function getViewCategory(view: View): NavCategory {
  for (const [cat, items] of Object.entries(NAV_ITEMS)) {
    if (items.some((i) => i.view === view)) return cat as NavCategory;
  }
  return 'practice';
}

function App() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [authView, setAuthView] = useState<'login' | 'signup'>('login');
  const [situations, setSituations] = useState<Situation[]>([]);
  const [selectedSituation, setSelectedSituation] = useState<Situation | null>(null);
  const [currentView, setCurrentView] = useState<View>('situations');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [activeCategory, setActiveCategory] = useState<NavCategory>('practice');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const navScrollRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    if (isAuthenticated) {
      const initApp = async () => {
        try {
          // Sync local data with server
          const customSituations = storage.getCustomSituations();
          if (customSituations.length > 0) {
            try {
              await syncData({ custom_situations: customSituations });
            } catch (err) {
              console.warn('Sync failed, using local/server data independently', err);
            }
          }

          await loadSituations();
          await loadStats();
        } catch (err) {
          console.error('Failed to initialize data', err);
        }
        checkInstallPrompt();
      };

      initApp();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('light-theme', theme === 'light');
  }, [theme]);

  // Check scroll position for fade indicators
  const checkScroll = useCallback(() => {
    const el = navScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  }, []);

  useEffect(() => {
    const el = navScrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    return () => {
      el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [activeCategory, checkScroll]);

  const loadSituations = async () => {
    try {
      setLoading(true);
      const data = await fetchSituations();
      const customSituations = storage.getCustomSituations();
      const allSituations = [...data, ...customSituations];
      setSituations(allSituations);
      setError(null);
    } catch (err) {
      setError('Failed to load situations. Please make sure the backend is running.');
      console.error('Error loading situations:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const checkInstallPrompt = () => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setShowInstallPrompt(false);
    } else {
      setShowInstallPrompt(true);
    }
  };

  const handleSelectSituation = (situation: Situation) => {
    setSelectedSituation(situation);
    setCurrentView('chat');
    if (typeof situation.id === 'number') {
      storage.setLastSituation(situation.id);
    }
  };

  const handleBack = () => {
    setSelectedSituation(null);
    setCurrentView('situations');
    loadStats();
  };

  const handleViewChange = (view: View) => {
    setCurrentView(view);
    setSelectedSituation(null);
    setActiveCategory(getViewCategory(view));
    if (view === 'situations' || view === 'history' || view === 'corrections' || view === 'grammar') {
      loadStats();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSituationCreated = async (situation: Situation) => {
    storage.addCustomSituation(situation);
    await loadSituations();
    await loadStats();
    setSelectedSituation(situation);
    setCurrentView('chat');
  };

  const installPWA = () => {
    alert('To install this app:\n\n1. Click the menu (\u22EE) in your browser\n2. Select "Install English Tutor"\n3. Follow the prompts\n\nOr look for the install icon in your address bar!');
  };

  const showNav = currentView !== 'chat' && currentView !== 'create';

  if (authLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-[#f2f2f7]' : 'bg-slate-900'}`}>
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return authView === 'login'
      ? <LoginPage onSwitchToSignup={() => setAuthView('signup')} />
      : <SignupPage onSwitchToLogin={() => setAuthView('login')} />;
  }

  return (
    <div className={`min-h-screen relative overflow-hidden transition-all duration-500 ${theme === 'light'
      ? 'bg-[#f2f2f7]'
      : 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900'
      }`}>
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-32 -right-32 w-72 h-72 rounded-full mix-blend-multiply filter blur-2xl ${theme === 'light' ? 'bg-sky-100/60' : 'bg-purple-500 opacity-20'}`}></div>
        <div className={`absolute -bottom-32 -left-32 w-72 h-72 rounded-full mix-blend-multiply filter blur-2xl ${theme === 'light' ? 'bg-indigo-100/60' : 'bg-blue-500 opacity-20'}`}></div>
        <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full mix-blend-multiply filter blur-2xl ${theme === 'light' ? 'bg-pink-100/60' : 'bg-pink-500 opacity-20'}`}></div>
      </div>

      {/* Theme Toggle Button */}
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className={`fixed top-3 right-3 sm:top-4 sm:right-4 z-50 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 ${theme === 'light'
          ? 'bg-slate-900 text-amber-200 hover:bg-slate-800'
          : 'bg-white/20 text-white hover:bg-white/30'
          }`}
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        <span className="text-lg">{theme === 'dark' ? '\u2600\uFE0F' : '\uD83C\uDF19'}</span>
      </button>

      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 relative z-10">
        {/* Compact Header */}
        <header className="text-center mb-4 sm:mb-8">
          <div className={`backdrop-blur-xl rounded-3xl p-4 sm:p-8 shadow-2xl border transition-all duration-500 ${theme === 'light'
            ? 'bg-white/70 border-gray-200'
            : 'bg-white/10 border-white/20'
            }`}>
            <h1 className="text-2xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-1 sm:mb-3 tracking-tight leading-tight">
              English Tutor
            </h1>
            <p className={`text-sm sm:text-xl font-medium ${theme === 'light' ? 'text-gray-500' : 'text-white/70'}`}>
              Master English with AI-powered practice
            </p>

            {/* Stats Bar */}
            {stats && currentView === 'situations' && (
              <div className="mt-4 sm:mt-6 flex justify-center gap-2 sm:gap-4 flex-wrap">
                {[
                  { label: 'Chats', value: stats.total_conversations },
                  { label: 'Fixes', value: stats.total_corrections },
                  { label: 'Progress', value: `${stats.unique_situations}/${stats.total_situations}` },
                ].map((s) => (
                  <div key={s.label} className={`backdrop-blur-md px-3 sm:px-6 py-2 sm:py-3 rounded-2xl shadow-lg border transition-all duration-300 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/10 border-white/20'
                    }`}>
                    <span className={`text-[10px] sm:text-sm font-semibold uppercase tracking-wider ${theme === 'light' ? 'text-gray-400' : 'text-white/50'}`}>{s.label}</span>
                    <div className={`font-extrabold text-lg sm:text-2xl ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>{s.value}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Navigation with Categories */}
        {showNav && (
          <nav className="mb-6 sm:mb-10" aria-label="Main navigation">
            {/* Category Tabs */}
            <div className="flex justify-center gap-1 sm:gap-2 mb-3 sm:mb-4">
              {NAV_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`nav-category-tab flex items-center gap-1.5 px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 ${activeCategory === cat.key
                    ? 'active bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-purple-500/30'
                    : theme === 'light'
                      ? 'text-gray-700 bg-gray-100 hover:text-gray-900 hover:bg-gray-200'
                      : 'text-white/50 hover:text-white/80 hover:bg-white/10'
                    }`}
                  aria-current={activeCategory === cat.key ? 'true' : undefined}
                >
                  <span className="text-sm sm:text-base">{cat.icon}</span>
                  <span className="hidden sm:inline">{cat.label}</span>
                </button>
              ))}
            </div>

            {/* Scrollable Nav Items with Fade Edges */}
            <div className="relative">
              {canScrollLeft && (
                <div className="nav-fade-left rounded-l-2xl" />
              )}
              {canScrollRight && (
                <div className="nav-fade-right rounded-r-2xl" />
              )}
              <div
                ref={navScrollRef}
                className="nav-slider flex gap-2 sm:gap-3 overflow-x-auto lg:overflow-x-visible no-scrollbar py-1 px-1 lg:justify-center lg:flex-wrap"
              >
                {NAV_ITEMS[activeCategory].map((item) => (
                  <button
                    key={item.view}
                    onClick={() => handleViewChange(item.view)}
                    className={`shrink-0 flex items-center gap-2 whitespace-nowrap px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl font-semibold text-sm sm:text-base transition-all duration-300 ${currentView === item.view
                      ? theme === 'light'
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/30 scale-[1.02]'
                        : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-purple-500/40 scale-[1.02]'
                      : theme === 'light'
                        ? 'bg-white text-gray-700 shadow-[0_1px_3px_rgba(0,0,0,0.1)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.12)] hover:text-gray-900 border border-gray-200/80'
                        : 'backdrop-blur-md bg-white/10 text-white/80 border border-white/20 hover:bg-white/20 hover:text-white'
                      }`}
                    aria-current={currentView === item.view ? 'page' : undefined}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}

                {activeCategory === 'tools' && showInstallPrompt && (
                  <button
                    onClick={installPWA}
                    className="shrink-0 flex items-center gap-2 whitespace-nowrap px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl font-semibold text-sm sm:text-base bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/40 transition-all duration-300"
                  >
                    <span>📱</span>
                    <span>Install App</span>
                  </button>
                )}
              </div>
            </div>
          </nav>
        )}

        {/* Page Content with Transition */}
        <main className="page-enter">
          {loading && (
            <div className="text-center py-20">
              <div className="inline-block">
                <div className={`w-14 h-14 sm:w-16 sm:h-16 border-4 rounded-full animate-spin ${theme === 'light' ? 'border-gray-200 border-t-purple-600' : 'border-white/20 border-t-white'
                  }`}></div>
              </div>
              <p className={`mt-6 text-base sm:text-lg font-medium ${theme === 'light' ? 'text-gray-600' : 'text-white/80'}`}>Loading your learning journey...</p>
            </div>
          )}

          {error && (
            <div className={`max-w-2xl mx-auto backdrop-blur-xl border-2 rounded-3xl p-5 sm:p-8 mb-6 shadow-2xl ${theme === 'light' ? 'bg-red-50 border-red-200' : 'bg-red-500/10 border-red-500/30'
              }`}>
              <h3 className={`font-bold text-lg sm:text-xl mb-2 sm:mb-3 ${theme === 'light' ? 'text-red-700' : 'text-red-300'}`}>Connection Error</h3>
              <p className={`mb-4 sm:mb-6 text-sm sm:text-base ${theme === 'light' ? 'text-gray-700' : 'text-white/80'}`}>{error}</p>
              <button
                onClick={loadSituations}
                className="px-5 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-2xl font-semibold hover:shadow-lg hover:shadow-red-500/50 transition-all duration-300"
              >
                Retry Connection
              </button>
            </div>
          )}

          {!loading && !error && currentView === 'situations' && (
            <SituationList
              situations={situations}
              onSelectSituation={handleSelectSituation}
              onCreateCustom={() => handleViewChange('create')}
            />
          )}

          {!loading && !error && currentView === 'create' && (
            <CreateSituation
              onBack={() => handleViewChange('situations')}
              onSituationCreated={handleSituationCreated}
            />
          )}

          {!loading && !error && currentView === 'history' && (
            <ConversationHistory onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'corrections' && (
            <CorrectionsReview onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'grammar' && (
            <GrammarLessons onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'mcq' && (
            <MCQPractice onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'dashboard' && (
            <ProgressDashboard onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'vocabulary' && (
            <VocabularyBuilder onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'flashcards' && (
            <FlashcardReview onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'dictionary' && (
            <DictionaryLookup onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'writing' && (
            <WritingLab onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'idioms' && (
            <IdiomsExplorer onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'listening' && (
            <ListeningPractice onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'pronunciation' && (
            <PronunciationPractice onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'reading' && (
            <ReadingComprehension onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'debate' && (
            <DebatePractice onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'error-correction' && (
            <ErrorCorrectionPractice onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'sentence-builder' && (
            <SentenceBuilder onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'collocations' && (
            <CollocationsPractice onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'daily-challenge' && (
            <DailyChallenge onBack={() => handleViewChange('situations')} />
          )}

          {!loading && !error && currentView === 'chat' && selectedSituation && (
            <ChatInterface
              situation={selectedSituation}
              onBack={handleBack}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
