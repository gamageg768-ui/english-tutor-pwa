import React, { useState, useEffect, useRef } from 'react';
import { Situation, Message, Correction } from '../types';
import { sendMessage, resetConversation, saveConversation } from '../services/api';
import { storage } from '../services/storage';

interface ChatInterfaceProps {
  situation: Situation;
  onBack: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ situation, onBack }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [goalProgress, setGoalProgress] = useState<'in_progress' | 'advancing' | 'complete'>('in_progress');
  const [allCorrections, setAllCorrections] = useState<Correction[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(0.9);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    addSystemMessage();
    initializeVoiceRecognition();
    initializeTextToSpeech();
  }, [situation]);

  useEffect(() => {
    // Cleanup speech synthesis on unmount
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeVoiceRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      setVoiceSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'no-speech') {
          alert('No speech detected. Please try again.');
        } else if (event.error === 'not-allowed') {
          alert('Microphone access denied. Please enable microphone permissions.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  };

  const toggleVoiceInput = () => {
    if (!voiceSupported) {
      alert('Voice input is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error('Error starting speech recognition:', err);
      }
    }
  };

  const initializeTextToSpeech = () => {
    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
  };

  const speakText = (text: string) => {
    if (!synthRef.current || !voiceOutputEnabled) return;

    synthRef.current.cancel();

    const cleanText = text
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/\n+/g, '. ')
      .replace(/[#_`]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = speechRate;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voices = synthRef.current.getVoices();
    const englishVoice = voices.find(voice =>
      voice.lang.startsWith('en-') && !voice.name.includes('Google')
    ) || voices.find(voice => voice.lang.startsWith('en-'));

    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  const toggleVoiceOutput = () => {
    setVoiceOutputEnabled(!voiceOutputEnabled);
    if (voiceOutputEnabled) {
      stopSpeaking();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addSystemMessage = () => {
    const contextText = situation.context || situation.description || '';
    const systemMsg: Message = {
      id: `system-${Date.now()}`,
      role: 'tutor',
      content: `**Situation: ${situation.title}**\n\n${contextText}\n\nYou are speaking with: **${situation.role}**\n\nLevel: **${situation.level}**\n\nStart the conversation!`,
      timestamp: new Date(),
    };
    setMessages([systemMsg]);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const conversationHistory = messages
        .filter(m => m.role === 'user' || m.role === 'tutor')
        .map(m => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content,
        }));

      conversationHistory.push({ role: 'user', content: inputMessage });

      const response = await sendMessage(
        situation.id,
        inputMessage,
        conversationHistory
      );

      const tutorMsg: Message = {
        id: `tutor-${Date.now()}`,
        role: 'tutor',
        content: response.reply,
        corrections: response.corrections,
        encouragement: response.encouragement,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, tutorMsg]);
      setGoalProgress(response.goal_progress);

      if (voiceOutputEnabled && response.reply) {
        setTimeout(() => speakText(response.reply), 100);
      }

      if (response.corrections && response.corrections.length > 0) {
        setAllCorrections(prev => [...prev, ...response.corrections]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg: Message = {
        id: `error-${Date.now()}`,
        role: 'tutor',
        content: 'Sorry, there was an error processing your message. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const saveCurrentConversation = async () => {
    if (messages.length <= 1) return;

    try {
      await saveConversation({
        situation_id: situation.id,
        situation_title: situation.title,
        messages: messages.map(m => ({
          role: m.role,
          content: m.content,
          corrections: m.corrections,
        })),
        corrections: allCorrections,
        timestamp: new Date().toISOString(),
        completed: goalProgress === 'complete' || messages.length >= 6,
      });

      storage.addCompletedSituation(situation.id);
    } catch (error) {
      console.error('Error saving conversation:', error);
    }
  };

  const handleReset = async () => {
    await saveCurrentConversation();

    try {
      await resetConversation(situation.id);
      addSystemMessage();
      setGoalProgress('in_progress');
      setAllCorrections([]);
    } catch (error) {
      console.error('Error resetting conversation:', error);
    }
  };

  const handleBackWithSave = async () => {
    await saveCurrentConversation();
    onBack();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const renderCorrections = (corrections?: Correction[]) => {
    if (!corrections || corrections.length === 0) return null;

    return (
      <div className="mt-3 p-3 backdrop-blur-md bg-yellow-500/20 border border-yellow-400/30 rounded-xl">
        <h4 className="text-sm font-semibold text-yellow-200 mb-2">Corrections:</h4>
        {corrections.map((correction, idx) => (
          <div key={idx} className="text-sm mb-2">
            <div className="text-red-300">
              <span className="line-through">{correction.wrong}</span>
            </div>
            <div className="text-green-300">
              &rarr; {correction.correct}
            </div>
            <div className="text-white/60 text-xs mt-1">
              {correction.reason}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const getProgressColor = () => {
    switch (goalProgress) {
      case 'complete':
        return 'from-green-400 to-emerald-500';
      case 'advancing':
        return 'from-yellow-400 to-orange-500';
      default:
        return 'from-blue-400 to-purple-500';
    }
  };

  return (
    <div className="max-w-4xl mx-auto backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
      {/* Header */}
      <div className="backdrop-blur-md bg-gradient-to-r from-indigo-500/30 to-purple-500/30 text-white p-4 sm:p-5 border-b border-white/20">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <button
              onClick={handleBackWithSave}
              className="flex items-center gap-2 backdrop-blur-md bg-white/20 hover:bg-white/30 px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl font-bold text-sm sm:text-base transition-all duration-300 shadow-lg border border-white/30 transform hover:scale-105"
            >
              <span className="text-xl">&larr;</span>
              <span>Back</span>
            </button>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white">{situation.title}</h2>
              <p className="text-xs sm:text-sm text-white/70">
                {situation.domain} &bull; {situation.module} &bull; Level {situation.level}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Voice Output Toggle */}
            <div className="flex items-center gap-2 backdrop-blur-md bg-white/10 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-white/20">
              <button
                onClick={toggleVoiceOutput}
                className={`px-3 py-1 rounded-lg transition-colors text-sm font-medium ${
                  voiceOutputEnabled
                    ? 'bg-green-500/40 text-green-200 border border-green-400/30'
                    : 'bg-white/10 text-white/80 hover:bg-white/20 border border-white/20'
                }`}
                title={voiceOutputEnabled ? "Voice output ON" : "Voice output OFF"}
              >
                {voiceOutputEnabled ? '🔊 ON' : '🔇 OFF'}
              </button>
              {voiceOutputEnabled && (
                <>
                  {isSpeaking && (
                    <button
                      onClick={stopSpeaking}
                      className="px-2 py-1 bg-red-500/40 text-red-200 rounded-lg hover:bg-red-500/50 text-xs animate-pulse border border-red-400/30"
                      title="Stop speaking"
                    >
                      ⏹
                    </button>
                  )}
                  <div className="flex items-center gap-1" title="Speech speed">
                    <span className="text-xs text-white/70">🐢</span>
                    <input
                      type="range"
                      min="0.5"
                      max="1.5"
                      step="0.1"
                      value={speechRate}
                      onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                      className="w-16 h-1 accent-purple-400"
                    />
                    <span className="text-xs text-white/70">🐰</span>
                  </div>
                </>
              )}
            </div>
            <button
              onClick={handleReset}
              className="px-3 sm:px-4 py-1.5 sm:py-2 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-300 text-xs sm:text-sm font-medium border border-white/20"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3 h-2.5 backdrop-blur-sm bg-white/10 rounded-full overflow-hidden border border-white/10">
          <div
            className={`h-full bg-gradient-to-r ${getProgressColor()} transition-all duration-500 rounded-full`}
            style={{
              width: goalProgress === 'complete' ? '100%' : goalProgress === 'advancing' ? '66%' : '33%'
            }}
          />
        </div>
      </div>

      {/* Messages */}
      <div className="h-[55vh] sm:h-96 overflow-y-auto p-4 sm:p-5 space-y-4 backdrop-blur-sm bg-white/5">
        {messages.map(message => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3 sm:p-4 text-sm sm:text-base backdrop-blur-md transition-all duration-300 ${
                message.role === 'user'
                  ? 'bg-purple-500/30 text-white border border-purple-400/30'
                  : 'bg-white/15 text-white border border-white/20'
              }`}
            >
              <div className="flex items-start gap-2">
                <div className="flex-1 whitespace-pre-wrap leading-relaxed">{message.content}</div>
                {message.role === 'tutor' && 'speechSynthesis' in window && (
                  <button
                    onClick={() => speakText(message.content)}
                    disabled={isSpeaking}
                    className="flex-shrink-0 p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                    title="Play audio"
                  >
                    {isSpeaking ? '🔊' : '▶️'}
                  </button>
                )}
              </div>

              {message.role === 'tutor' && renderCorrections(message.corrections)}

              {message.encouragement && (
                <div className="mt-3 p-3 backdrop-blur-md bg-green-500/20 border border-green-400/30 rounded-xl">
                  <p className="text-sm text-green-200">
                    💡 {message.encouragement}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="backdrop-blur-md bg-white/15 rounded-2xl p-4 border border-white/20">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/20 p-3 sm:p-4 backdrop-blur-md bg-white/5">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isListening ? "Listening..." : "Type your message or use voice input..."}
            disabled={isLoading || isListening}
            className="w-full sm:flex-1 px-4 sm:px-5 py-3 backdrop-blur-md bg-white/10 border-2 border-white/20 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-transparent text-white placeholder-white/50 disabled:opacity-50 transition-all duration-300"
          />
          {voiceSupported && (
            <button
              onClick={toggleVoiceInput}
              disabled={isLoading}
              className={`w-full sm:w-auto px-4 py-3 rounded-2xl transition-all duration-300 font-medium ${
                isListening
                  ? 'bg-red-500/40 text-red-200 border-2 border-red-400/40 animate-pulse'
                  : 'backdrop-blur-md bg-green-500/20 text-green-200 hover:bg-green-500/30 border-2 border-green-400/30'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
              title={isListening ? "Stop recording" : "Start voice input"}
            >
              {isListening ? '⏹' : '🎤'}
            </button>
          )}
          <button
            onClick={handleSendMessage}
            disabled={isLoading || !inputMessage.trim()}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            Send
          </button>
        </div>
        <p className="text-xs text-white/50 mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
