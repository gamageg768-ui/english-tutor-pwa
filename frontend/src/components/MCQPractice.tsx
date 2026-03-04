import React, { useState, useEffect } from 'react';
import { getSectionNames, getQuestionsBySection, MCQQuestion } from '../data/mcqQuestions';
import { generateMCQExplanation, getMCQHint, generateMCQ } from '../services/api';

interface MCQPracticeProps {
  onBack: () => void;
}

const MCQPractice: React.FC<MCQPracticeProps> = ({ onBack }) => {
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [explanation, setExplanation] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [showResults, setShowResults] = useState(false);

  // AI Features State
  const [showHint, setShowHint] = useState(false);
  const [hintData, setHintData] = useState<any>(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);

  // AI Generated Questions
  const [showAIQuiz, setShowAIQuiz] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiLevel, setAiLevel] = useState('B1');
  const [aiQuestions, setAiQuestions] = useState<any[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiQuestionIndex, setAiQuestionIndex] = useState(0);
  const [aiScore, setAiScore] = useState({ correct: 0, total: 0 });
  const [aiAnswered, setAiAnswered] = useState(false);
  const [aiSelectedAnswer, setAiSelectedAnswer] = useState<string | null>(null);
  const [aiIsCorrect, setAiIsCorrect] = useState<boolean | null>(null);

  const sections = getSectionNames();

  useEffect(() => {
    if (selectedSection) {
      const sectionQuestions = getQuestionsBySection(selectedSection);
      setQuestions(sectionQuestions);
      setCurrentQuestionIndex(0);
      setScore({ correct: 0, total: 0 });
      setShowResults(false);
      setHintsUsed(0);
    }
  }, [selectedSection]);

  const currentQuestion = questions[currentQuestionIndex];

  const handleSectionSelect = (section: string) => {
    setSelectedSection(section);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setIsCorrect(null);
    setExplanation('');
    setShowHint(false);
    setHintData(null);
  };

  const handleGetHint = async () => {
    if (!currentQuestion || hintLoading) return;

    setHintLoading(true);
    setShowHint(true);

    try {
      const hint = await getMCQHint(
        currentQuestion.question,
        currentQuestion.options,
        currentQuestion.topic
      );
      setHintData(hint);
      setHintsUsed(hintsUsed + 1);
    } catch (error) {
      console.error('Error getting hint:', error);
      setHintData({ hint: 'Think about the grammar rule carefully.', grammar_rule: 'Review the lesson for this topic.' });
    } finally {
      setHintLoading(false);
    }
  };

  const handleAnswerSelect = async (answer: string) => {
    if (isAnswered) return;

    setSelectedAnswer(answer);
    setIsAnswered(true);
    const correct = answer === currentQuestion.correctAnswer;
    setIsCorrect(correct);

    const newScore = {
      correct: score.correct + (correct ? 1 : 0),
      total: score.total + 1
    };
    setScore(newScore);

    if (!correct) {
      setLoading(true);
      try {
        const aiExplanation = await generateMCQExplanation(
          currentQuestion.question,
          answer,
          currentQuestion.correctAnswer,
          currentQuestion.topic
        );
        setExplanation(aiExplanation);
      } catch (error) {
        setExplanation('Unable to generate explanation. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setIsCorrect(null);
      setExplanation('');
      setShowHint(false);
      setHintData(null);
    } else {
      setShowResults(true);
    }
  };

  const handleRetry = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setIsCorrect(null);
    setExplanation('');
    setScore({ correct: 0, total: 0 });
    setShowResults(false);
    setHintsUsed(0);
    setShowHint(false);
    setHintData(null);
  };

  const handleBackToSections = () => {
    setSelectedSection('');
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setIsCorrect(null);
    setExplanation('');
    setScore({ correct: 0, total: 0 });
    setShowResults(false);
    setShowAIQuiz(false);
    setAiQuestions([]);
    setHintsUsed(0);
  };

  // AI Quiz Generation
  const handleGenerateAIQuiz = async () => {
    if (!aiTopic.trim()) return;

    setAiLoading(true);
    try {
      const data = await generateMCQ(aiTopic, aiLevel, 5);
      if (data?.questions) {
        setAiQuestions(data.questions);
        setAiQuestionIndex(0);
        setAiScore({ correct: 0, total: 0 });
        setShowAIQuiz(true);
        setAiAnswered(false);
        setAiSelectedAnswer(null);
        setAiIsCorrect(null);
      }
    } catch (error) {
      console.error('Error generating AI quiz:', error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAIAnswerSelect = (answer: string) => {
    if (aiAnswered) return;

    setAiSelectedAnswer(answer);
    setAiAnswered(true);
    const correct = answer === aiQuestions[aiQuestionIndex].correctAnswer;
    setAiIsCorrect(correct);
    setAiScore({
      correct: aiScore.correct + (correct ? 1 : 0),
      total: aiScore.total + 1
    });
  };

  const handleAINext = () => {
    if (aiQuestionIndex < aiQuestions.length - 1) {
      setAiQuestionIndex(aiQuestionIndex + 1);
      setAiAnswered(false);
      setAiSelectedAnswer(null);
      setAiIsCorrect(null);
    }
  };

  // AI Quiz Results
  if (showAIQuiz && aiQuestionIndex >= aiQuestions.length - 1 && aiAnswered) {
    const percentage = Math.round((aiScore.correct / aiScore.total) * 100);
    return (
      <div className="max-w-4xl mx-auto">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8 text-center">
          <div className="text-4xl mb-4">🤖</div>
          <h2 className="text-3xl font-bold text-white mb-4">AI Quiz Complete!</h2>
          <p className="text-white/60 mb-6">Topic: {aiTopic}</p>
          <div className="mb-6">
            <div className="text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">{percentage}%</div>
            <p className="text-xl text-white/80">
              You scored {aiScore.correct} out of {aiScore.total}
            </p>
          </div>

          <div className="flex gap-4 justify-center flex-wrap">
            <button
              onClick={() => {
                setAiQuestionIndex(0);
                setAiScore({ correct: 0, total: 0 });
                setAiAnswered(false);
                setAiSelectedAnswer(null);
                setAiIsCorrect(null);
              }}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium hover:shadow-lg transition-all"
            >
              Try Again
            </button>
            <button
              onClick={() => {
                setShowAIQuiz(false);
                setAiQuestions([]);
                setAiTopic('');
              }}
              className="px-6 py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl font-medium hover:bg-white/20 border border-white/20 transition-all"
            >
              New Topic
            </button>
            <button
              onClick={handleBackToSections}
              className="px-6 py-3 backdrop-blur-md bg-white/5 text-white/70 rounded-2xl font-medium hover:bg-white/10 border border-white/10 transition-all"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // AI Quiz in progress
  if (showAIQuiz && aiQuestions.length > 0) {
    const currentAIQuestion = aiQuestions[aiQuestionIndex];
    return (
      <div className="max-w-4xl mx-auto">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8">
          <div className="mb-6 pb-4 border-b border-white/10">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🤖</span>
                <h2 className="text-xl font-bold text-white">AI Generated Quiz</h2>
              </div>
              <div className="text-sm font-medium text-white/70 backdrop-blur-md bg-white/10 px-4 py-2 rounded-xl border border-white/20">
                Score: {aiScore.correct}/{aiScore.total}
              </div>
            </div>
            <p className="text-white/60 text-sm">Topic: {aiTopic} | Level: {aiLevel}</p>
            <div className="w-full backdrop-blur-sm bg-white/10 rounded-full h-2.5 mt-3">
              <div
                className="bg-gradient-to-r from-emerald-500 to-blue-500 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${((aiQuestionIndex + 1) / aiQuestions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-medium text-white mb-5">{currentAIQuestion?.question}</h3>
            <div className="space-y-3">
              {currentAIQuestion?.options?.map((option: string, index: number) => {
                const isSelected = aiSelectedAnswer === option;
                const isCorrectOption = option === currentAIQuestion.correctAnswer;
                const showCorrect = aiAnswered && isCorrectOption;
                const showWrong = aiAnswered && isSelected && !isCorrectOption;

                return (
                  <button
                    key={index}
                    onClick={() => handleAIAnswerSelect(option)}
                    disabled={aiAnswered}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-300 ${
                      showCorrect ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : showWrong ? 'bg-red-500/20 border-red-400/50 text-red-200'
                        : isSelected ? 'bg-purple-500/20 border-purple-400/50 text-white'
                        : 'backdrop-blur-md bg-white/5 border-white/20 hover:border-purple-400/40 hover:bg-white/10 text-white/90'
                    } ${aiAnswered ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{option}</span>
                      {showCorrect && <span className="text-emerald-300 font-bold">✓ Correct</span>}
                      {showWrong && <span className="text-red-300 font-bold">✗ Wrong</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {aiAnswered && currentAIQuestion?.explanation && (
            <div className={`mb-6 backdrop-blur-md ${aiIsCorrect ? 'bg-emerald-500/20' : 'bg-yellow-500/20'} rounded-2xl p-5 border ${aiIsCorrect ? 'border-emerald-400/30' : 'border-yellow-400/30'}`}>
              <p className="text-white/90 text-sm">{currentAIQuestion.explanation}</p>
            </div>
          )}

          {aiAnswered && (
            <div className="flex justify-end">
              <button
                onClick={handleAINext}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium hover:shadow-lg transition-all"
              >
                {aiQuestionIndex < aiQuestions.length - 1 ? 'Next Question →' : 'See Results'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (showResults) {
    const percentage = Math.round((score.correct / score.total) * 100);
    return (
      <div className="max-w-4xl mx-auto">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Quiz Complete!</h2>
          <div className="mb-6">
            <div className="text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">{percentage}%</div>
            <p className="text-xl text-white/80">
              You scored {score.correct} out of {score.total}
            </p>
            {hintsUsed > 0 && (
              <p className="text-sm text-white/50 mt-2">Hints used: {hintsUsed}</p>
            )}
          </div>

          <div className="space-y-4 mb-8">
            {percentage >= 90 && (
              <div className="backdrop-blur-md bg-emerald-500/20 border-2 border-emerald-400/30 rounded-2xl p-4">
                <p className="text-emerald-200 font-semibold text-lg">
                  Excellent! You've mastered this section!
                </p>
              </div>
            )}
            {percentage >= 70 && percentage < 90 && (
              <div className="backdrop-blur-md bg-blue-500/20 border-2 border-blue-400/30 rounded-2xl p-4">
                <p className="text-blue-200 font-semibold text-lg">
                  Good job! Keep practicing to improve further.
                </p>
              </div>
            )}
            {percentage < 70 && (
              <div className="backdrop-blur-md bg-yellow-500/20 border-2 border-yellow-400/30 rounded-2xl p-4">
                <p className="text-yellow-200 font-semibold text-lg">
                  Keep practicing! Review the grammar lessons and try again.
                </p>
              </div>
            )}
          </div>

          <div className="flex gap-4 justify-center flex-wrap">
            <button
              onClick={handleRetry}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
            >
              Try Again
            </button>
            <button
              onClick={handleBackToSections}
              className="px-6 py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl font-medium hover:bg-white/20 border border-white/20 shadow-lg transition-all duration-300"
            >
              Choose Another Section
            </button>
            <button
              onClick={onBack}
              className="px-6 py-3 backdrop-blur-md bg-white/5 text-white/70 rounded-2xl font-medium hover:bg-white/10 border border-white/10 transition-all duration-300"
            >
              Back to Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!selectedSection) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8 mb-6">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">
                MCQ Practice
              </h2>
              <p className="text-white/70 text-lg">Test your English grammar knowledge with multiple-choice questions</p>
            </div>
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-6 py-3 backdrop-blur-md bg-white/10 text-white rounded-2xl font-medium hover:bg-white/20 border border-white/20 shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              <span className="text-xl">←</span>
              <span>Back to Situations</span>
            </button>
          </div>

          {/* AI Quiz Generator */}
          <div className="mb-8 backdrop-blur-md bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-2xl p-6 border border-white/20">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🤖</span>
              <h3 className="text-xl font-bold text-white">AI Quiz Generator</h3>
            </div>
            <p className="text-white/70 text-sm mb-4">
              Generate custom quizzes on any grammar topic using AI
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Enter a topic (e.g., Past Tense, Articles)"
                className="md:col-span-2 px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-white/50"
              />
              <select
                value={aiLevel}
                onChange={(e) => setAiLevel(e.target.value)}
                className="px-4 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-xl text-white"
              >
                <option value="A1" className="bg-slate-800">A1 - Beginner</option>
                <option value="A2" className="bg-slate-800">A2 - Elementary</option>
                <option value="B1" className="bg-slate-800">B1 - Intermediate</option>
                <option value="B2" className="bg-slate-800">B2 - Upper Intermediate</option>
                <option value="C1" className="bg-slate-800">C1 - Advanced</option>
              </select>
            </div>
            <button
              onClick={handleGenerateAIQuiz}
              disabled={aiLoading || !aiTopic.trim()}
              className="mt-4 px-6 py-3 bg-gradient-to-r from-emerald-500 to-blue-500 text-white rounded-xl font-medium hover:shadow-lg disabled:opacity-50 transition-all flex items-center gap-2"
            >
              {aiLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <span>🎯</span>
                  <span>Generate AI Quiz</span>
                </>
              )}
            </button>
          </div>

          <h3 className="text-lg font-bold text-white mb-4">Or Choose a Section</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {sections.map((section) => {
              const sectionQuestions = getQuestionsBySection(section);
              return (
                <div
                  key={section}
                  onClick={() => handleSectionSelect(section)}
                  className="backdrop-blur-xl bg-gradient-to-br from-white/15 to-white/5 border-2 border-white/20 rounded-3xl p-6 cursor-pointer hover:shadow-2xl hover:shadow-purple-500/20 hover:border-white/30 transition-all duration-300 transform hover:scale-105"
                >
                  <h3 className="text-lg font-bold text-white mb-2">{section}</h3>
                  <p className="text-sm text-white/60">{sectionQuestions.length} questions</p>
                  <div className="mt-4 text-right">
                    <span className="inline-block px-4 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-bold rounded-full shadow-lg">
                      Start Quiz →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-l-4 border-blue-400 p-6 rounded-3xl shadow-xl">
            <h3 className="font-bold text-blue-200 mb-3 text-lg">How it works:</h3>
            <ul className="space-y-2 text-sm text-white/90">
              <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>Choose a grammar section or generate AI questions on any topic</span></li>
              <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>Use AI hints when you're stuck (without revealing the answer)</span></li>
              <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>Get instant feedback and AI-powered explanations</span></li>
              <li className="flex items-start gap-2"><span className="text-blue-300">•</span><span>Track your score and improve your English grammar!</span></li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8 text-center">
          <p className="text-white/70 text-lg">No questions available for this section.</p>
          <button
            onClick={handleBackToSections}
            className="mt-4 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300"
          >
            Back to Sections
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8">
        {/* Header */}
        <div className="mb-6 pb-4 border-b border-white/10">
          <div className="flex justify-between items-center mb-3">
            <button
              onClick={handleBackToSections}
              className="flex items-center gap-2 px-5 py-2.5 backdrop-blur-md bg-white/10 hover:bg-white/20 text-white rounded-2xl font-medium transition-all duration-300 border border-white/20 shadow-lg"
            >
              <span className="text-xl">←</span>
              <span>Back to Sections</span>
            </button>
            <div className="text-sm font-medium text-white/70 backdrop-blur-md bg-white/10 px-4 py-2 rounded-xl border border-white/20">
              Score: {score.correct}/{score.total}
            </div>
          </div>
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white">{selectedSection}</h2>
            <span className="text-sm text-white/50">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
          </div>
          <div className="w-full backdrop-blur-sm bg-white/10 rounded-full h-2.5 mt-3">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* AI Hint Button */}
        {!isAnswered && (
          <div className="mb-4">
            <button
              onClick={handleGetHint}
              disabled={hintLoading || showHint}
              className="px-4 py-2 backdrop-blur-md bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-200 rounded-xl text-sm font-medium border border-yellow-400/30 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {hintLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-300"></div>
                  <span>Getting hint...</span>
                </>
              ) : (
                <>
                  <span>💡</span>
                  <span>Get AI Hint</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Hint Display */}
        {showHint && hintData && (
          <div className="mb-6 backdrop-blur-md bg-yellow-500/15 rounded-2xl p-5 border border-yellow-400/20">
            <h4 className="font-semibold text-yellow-300 mb-2 flex items-center gap-2">
              <span>💡</span> AI Hint
            </h4>
            <p className="text-white/90 text-sm mb-3">{hintData.hint}</p>
            {hintData.grammar_rule && (
              <p className="text-yellow-200/80 text-xs">
                <strong>Grammar Rule:</strong> {hintData.grammar_rule}
              </p>
            )}
            {hintData.think_about && (
              <p className="text-yellow-200/70 text-xs mt-1">
                <strong>Think about:</strong> {hintData.think_about}
              </p>
            )}
          </div>
        )}

        {/* Question */}
        <div className="mb-6">
          <h3 className="text-lg font-medium text-white mb-5">{currentQuestion.question}</h3>

          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswer === option;
              const isCorrectOption = option === currentQuestion.correctAnswer;
              const showCorrect = isAnswered && isCorrectOption;
              const showWrong = isAnswered && isSelected && !isCorrectOption;

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={isAnswered}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-300 ${
                    showCorrect
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : showWrong
                      ? 'bg-red-500/20 border-red-400/50 text-red-200'
                      : isSelected
                      ? 'bg-purple-500/20 border-purple-400/50 text-white'
                      : 'backdrop-blur-md bg-white/5 border-white/20 hover:border-purple-400/40 hover:bg-white/10 text-white/90'
                  } ${isAnswered ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center justify-between">
                    <span>{option}</span>
                    {showCorrect && (
                      <span className="text-emerald-300 font-bold">✓ Correct</span>
                    )}
                    {showWrong && (
                      <span className="text-red-300 font-bold">✗ Wrong</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback */}
        {isAnswered && (
          <div className="mb-6">
            {isCorrect ? (
              <div className="backdrop-blur-md bg-emerald-500/20 border-2 border-emerald-400/30 rounded-2xl p-5">
                <p className="text-emerald-200 font-semibold text-lg">
                  ✓ Correct! Well done!
                </p>
              </div>
            ) : (
              <div className="backdrop-blur-md bg-red-500/20 border-2 border-red-400/30 rounded-2xl p-5">
                <p className="text-red-200 font-semibold text-lg mb-2">
                  ✗ Wrong!
                </p>
                {loading ? (
                  <div className="flex items-center gap-2 text-white/60">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white/60"></div>
                    <span>Generating explanation...</span>
                  </div>
                ) : (
                  <div className="text-red-200/80 text-sm">
                    <p className="font-medium mb-1">Explanation:</p>
                    <p>{explanation}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Next Button */}
        {isAnswered && (
          <div className="flex justify-end">
            <button
              onClick={handleNext}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
            >
              {currentQuestionIndex < questions.length - 1 ? 'Next Question →' : 'See Results'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MCQPractice;
