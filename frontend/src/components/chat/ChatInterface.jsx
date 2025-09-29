import { useState, useRef, useEffect } from 'react';
import { 
  PaperAirplaneIcon, 
  HandThumbUpIcon,
  HandThumbDownIcon,
  ExclamationTriangleIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { HandThumbUpIcon as HandThumbUpSolidIcon, HandThumbDownIcon as HandThumbDownSolidIcon } from '@heroicons/react/24/solid';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore, useAuthStore, useUIStore, useSlotsStore } from '../../store';
import { apiUtils } from '../../api';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import clsx from 'clsx';

const ChatInterface = () => {
  const { 
    messages, 
    isLoading, 
    isTyping, 
    selectedLanguage, 
    setSelectedLanguage, 
    sendMessage, 
    submitFeedback,
    clearCurrentSession,
    sessions,
    filteredSessions,
    searchQuery,
    searchChatHistory,
    clearSearch,
    loadChatHistory
  } = useChatStore();
  
  const { user } = useAuthStore();
  const { openModal } = useUIStore();
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  
  const [inputMessage, setInputMessage] = useState('');
  const [feedbackModal, setFeedbackModal] = useState({ isOpen: false, messageIndex: null });
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historySearchQuery, setHistorySearchQuery] = useState('');

  // Animation variants
  const messageVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.3,
        ease: [0.4, 0.0, 0.2, 1]
      }
    },
    exit: {
      opacity: 0,
      y: -20,
      scale: 0.95,
      transition: {
        duration: 0.2
      }
    }
  };

  const typingVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.2,
        ease: [0.4, 0.0, 0.2, 1]
      }
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (!isUserScrolling) {
      // Use setTimeout to ensure DOM has updated
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    }
  }, [messages, isTyping, isUserScrolling]);

  // Detect if user is manually scrolling
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50; // 50px threshold
      
      if (isAtBottom) {
        setIsUserScrolling(false);
        setShowScrollButton(false);
      } else {
        setIsUserScrolling(true);
        setShowScrollButton(true);
      }
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  // Focus input on component mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Load chat history on component mount
  useEffect(() => {
    loadChatHistory();
  }, [loadChatHistory]);

  // Handle history search
  useEffect(() => {
    if (historySearchQuery.trim()) {
      searchChatHistory(historySearchQuery);
    } else {
      clearSearch();
    }
  }, [historySearchQuery, searchChatHistory, clearSearch]);

  const scrollToBottom = (smooth = false) => {
    const container = messagesContainerRef.current;
    if (container) {
      if (smooth) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth'
        });
      } else {
        container.scrollTop = container.scrollHeight;
      }
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const messageText = inputMessage.trim();
    setInputMessage('');

    const userContext = {
      department: user?.department,
      course: user?.course,
      semester: user?.semester,
      ...user?.profile_context
    };

    try {
      await sendMessage(messageText, userContext);
      // Force scroll to bottom after sending message
      setIsUserScrolling(false);
      scrollToBottom();
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleLanguageChange = (e) => {
    setSelectedLanguage(e.target.value);
  };

  const handleNewChat = () => {
    clearCurrentSession();
    setIsUserScrolling(false);
    setShowScrollButton(false);
  };

  const handleFeedback = (messageIndex, rating) => {
    const message = messages[messageIndex];
    if (message.sender === 'assistant') {
      if (rating === 'thumbs-up') {
        submitFeedback(message.session_id, 5, 'Helpful response');
      } else if (rating === 'thumbs-down') {
        setFeedbackModal({ isOpen: true, messageIndex });
      }
    }
  };

  const handleFeedbackSubmit = async (rating, comments) => {
    const message = messages[feedbackModal.messageIndex];
    try {
      await submitFeedback(message.session_id, rating, comments);
      setFeedbackModal({ isOpen: false, messageIndex: null });
    } catch (error) {
      console.error('Failed to submit feedback:', error);
    }
  };

  return (
    <div className="flex h-full max-h-screen">
      {/* History Panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div 
            className="w-80 xl:w-96 bg-white border-r border-gray-200 flex flex-col"
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0.0, 0.2, 1] }}
          >
            <div className="p-4 lg:p-6 border-b border-gray-200 bg-gray-50/50">
              <h3 className="text-lg lg:text-xl font-semibold text-gray-900 mb-3 lg:mb-4">Chat History</h3>
              <div className="relative">
                <input
                  type="text"
                  value={historySearchQuery}
                  onChange={(e) => setHistorySearchQuery(e.target.value)}
                  placeholder="Search chat history..."
                  className="input-base w-full pl-10"
                />
                <svg className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          
            <div className="flex-1 overflow-y-auto scrollbar-thin">
              {filteredSessions.length === 0 ? (
                <div className="p-4 lg:p-6 text-center text-gray-500">
                  <div className="text-sm lg:text-base">
                    {searchQuery ? 'No matching chats found' : 'No chat history yet'}
                  </div>
                </div>
              ) : (
                <div className="p-2 lg:p-4 space-y-2">
                  {filteredSessions.map((session, index) => (
                    <motion.div
                      key={session.session_id}
                      onClick={() => {
                        // Load session
                        setShowHistory(false);
                        // TODO: Implement session loading
                      }}
                      className="card card-interactive p-3 lg:p-4"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="text-sm lg:text-base font-medium text-gray-900 line-clamp-2">
                        {session.messages[0]?.text || 'Empty session'}
                      </div>
                      <div className="text-xs lg:text-sm text-gray-500 mt-1">
                        {apiUtils.formatDateTime(session.created_at)}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {session.messages.length} messages
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <motion.div 
          className="flex-shrink-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-3 sm:py-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-3 lg:space-y-0">
            <motion.div 
              className="min-w-0 flex-1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h1 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900">Aarambh Chat</h1>
              <p className="text-sm sm:text-base text-gray-500 truncate">
                Ask me anything about campus life in your preferred language
              </p>
            </motion.div>
            
            {/* Controls */}
            <motion.div 
              className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 lg:space-x-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              {/* Mobile Controls Row */}
              <div className="flex space-x-2">
                {/* History Button */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowHistory(!showHistory)}
                    className="flex-1 sm:flex-none"
                  >
                    <svg className="w-4 h-4 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="hidden sm:inline">History</span>
                  </Button>
                </motion.div>

                {/* New Chat Button */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    size="sm"
                    onClick={handleNewChat}
                    className="flex-1 sm:flex-none"
                  >
                    <svg className="w-4 h-4 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="hidden sm:inline">New Chat</span>
                  </Button>
                </motion.div>
              </div>
              
              {/* Language Selector */}
              <motion.div 
                className="flex items-center space-x-2 min-w-0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <label className="text-xs sm:text-sm font-medium text-gray-700 whitespace-nowrap">Language:</label>
                <select
                  value={selectedLanguage}
                  onChange={handleLanguageChange}
                  className="input-base text-xs sm:text-sm min-w-0 flex-1"
                >
                  {Object.entries(apiUtils.SUPPORTED_LANGUAGES).map(([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </select>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Messages */}
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto bg-gray-50 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 min-h-0 scrollbar-thin">
          {messages.length === 0 ? (
            <WelcomeMessage language={selectedLanguage} />
          ) : (
            <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
              <AnimatePresence>
                {messages.map((message, index) => (
                  <motion.div
                    key={`${message.timestamp}-${index}`}
                    variants={messageVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    layout
                  >
                    <MessageBubble
                      message={message}
                      messageIndex={index}
                      onFeedback={handleFeedback}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
          
          {/* Typing Indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div 
                className="flex items-start space-x-3 mt-4 sm:mt-6 max-w-4xl mx-auto"
                variants={typingVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center shadow-soft">
                  <span className="text-white text-sm font-medium">🤖</span>
                </div>
                <div className="bg-white rounded-2xl px-4 py-3 shadow-soft max-w-xs">
                  <div className="flex space-x-1">
                    <motion.div 
                      className="w-2 h-2 bg-gray-400 rounded-full"
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                    ></motion.div>
                    <motion.div 
                      className="w-2 h-2 bg-gray-400 rounded-full"
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                    ></motion.div>
                    <motion.div 
                      className="w-2 h-2 bg-gray-400 rounded-full"
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                    ></motion.div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div ref={messagesEndRef} />
          
          {/* Scroll to Bottom Button */}
          <AnimatePresence>
            {showScrollButton && (
              <motion.button
                onClick={() => {
                  setIsUserScrolling(false);
                  scrollToBottom(true);
                }}
                className="fixed bottom-20 sm:bottom-24 right-4 sm:right-8 bg-primary-600 hover:bg-primary-700 text-white rounded-full p-3 shadow-hard hover:shadow-glow transition-all duration-200 z-10 touch-target"
                title="Scroll to bottom"
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 20 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Input Area */}
        <motion.div 
          className="flex-shrink-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 px-4 sm:px-6 lg:px-8 py-3 sm:py-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <form onSubmit={handleSendMessage} className="flex items-end space-x-2 sm:space-x-3 max-w-4xl mx-auto">
            <motion.div 
              className="flex-1 min-w-0"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                placeholder={`Type your message in ${apiUtils.getLanguageName(selectedLanguage)}...`}
                className="input-base w-full resize-none"
                rows="1"
                style={{ minHeight: '44px', maxHeight: '120px' }}
                disabled={isLoading}
              />
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  type="submit"
                  disabled={!inputMessage.trim() || isLoading}
                  loading={isLoading}
                  size="lg"
                  className="touch-target"
                >
                  <PaperAirplaneIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </motion.div>
            </motion.div>
          </form>
        </motion.div>

        {/* Feedback Modal */}
        <FeedbackModal
          isOpen={feedbackModal.isOpen}
          onClose={() => setFeedbackModal({ isOpen: false, messageIndex: null })}
          onSubmit={handleFeedbackSubmit}
        />
      </div>
    </div>
  );
};

// Welcome Message Component
const WelcomeMessage = ({ language }) => {
  const welcomeMessages = {
    en: {
      greeting: "👋 Welcome to Aarambh!",
      description: "I'm your multilingual campus assistant. I can help you with:",
      features: [
        "📚 Course information and schedules",
        "📢 Campus notices and announcements", 
        "⏰ Important deadlines and dates",
        "💰 Fee information and payment details",
        "🏠 Hostel and accommodation queries",
        "📞 Contact information for departments"
      ],
      prompt: "What would you like to know about campus life?"
    },
    hi: {
      greeting: "👋 कैंपसबॉट में आपका स्वागत है!",
      description: "मैं आपका बहुभाषी कैंपस सहायक हूँ। मैं आपकी इनमें मदद कर सकता हूँ:",
      features: [
        "📚 कोर्स जानकारी और शेड्यूल",
        "📢 कैंपस नोटिस और घोषणाएं",
        "⏰ महत्वपूर्ण डेडलाइन और तारीखें", 
        "💰 फीस जानकारी और भुगतान विवरण",
        "🏠 हॉस्टल और आवास संबंधी प्रश्न",
        "📞 विभागों की संपर्क जानकारी"
      ],
      prompt: "कैंपस जीवन के बारे में आप क्या जानना चाहते हैं?"
    }
  };

  const message = welcomeMessages[language] || welcomeMessages.en;

  return (
    <motion.div 
      className="max-w-2xl mx-auto text-center py-12"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.4, 0.0, 0.2, 1] }}
    >
      <motion.div 
        className="bg-white rounded-2xl shadow-sm p-8"
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <motion.h2 
          className="text-2xl font-bold text-gray-900 mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {message.greeting}
        </motion.h2>
        <motion.p 
          className="text-gray-600 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {message.description}
        </motion.p>
        
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {message.features.map((feature, index) => (
            <motion.div 
              key={index} 
              className="text-left p-3 bg-blue-50 rounded-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -2 }}
            >
              <span className="text-sm text-gray-700">{feature}</span>
            </motion.div>
          ))}
        </motion.div>
        
        <motion.p 
          className="text-lg font-medium text-blue-600"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          {message.prompt}
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

// Message Bubble Component
const MessageBubble = ({ message, messageIndex, onFeedback }) => {
  const isUser = message.sender === 'user';
  const isAssistant = message.sender === 'assistant';

  return (
    <motion.div 
      className={clsx(
        'flex items-start space-x-2 sm:space-x-3',
        isUser ? 'justify-end' : 'justify-start'
      )}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.3, 
        ease: [0.4, 0.0, 0.2, 1],
        delay: messageIndex * 0.1
      }}
      whileHover={{ scale: 1.01 }}
    >
      {!isUser && (
        <motion.div 
          className="flex-shrink-0 w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center shadow-soft"
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <span className="text-white text-sm font-medium">🤖</span>
        </motion.div>
      )}
      
      <motion.div 
        className={clsx(
          'max-w-xs sm:max-w-md lg:max-w-2xl xl:max-w-3xl rounded-2xl px-3 sm:px-4 py-2 sm:py-3 shadow-soft',
          isUser 
            ? 'bg-primary-600 text-white' 
            : 'bg-white text-gray-900'
        )}
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <motion.div 
          className="prose prose-sm max-w-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <ReactMarkdown>{message.text}</ReactMarkdown>
        </motion.div>
        
        {/* Message metadata */}
        <div className={clsx(
          'flex items-center justify-between mt-3 pt-2 border-t text-xs',
          isUser ? 'border-blue-500' : 'border-gray-200'
        )}>
          <span className={clsx(
            isUser ? 'text-blue-100' : 'text-gray-500'
          )}>
            {apiUtils.formatDateTime(message.timestamp)}
          </span>
          
          {isAssistant && message.confidence !== undefined && (
            <span className={clsx(
              'font-medium',
              message.confidence >= 0.8 ? 'text-green-600' :
              message.confidence >= 0.6 ? 'text-yellow-600' : 'text-red-600'
            )}>
              {Math.round(message.confidence * 100)}% confident
            </span>
          )}
        </div>
        
        {/* Sources */}
        {isAssistant && message.sources && message.sources.length > 0 && (
          <div className="mt-3 pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-500 mb-2">Sources:</p>
            <div className="flex flex-wrap gap-2">
              {message.sources.map((source, index) => (
                <button
                  key={index}
                  className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 rounded-full transition-colors"
                  onClick={() => source.url && window.open(source.url, '_blank')}
                >
                  📄 {source.title}
                  {source.page && ` (p.${source.page})`}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Fallback/Slot booking */}
        {isAssistant && message.fallback_required && message.book_slot_options && (
          <div className="mt-3 pt-2 border-t border-gray-200">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-center mb-2">
                <ExclamationTriangleIcon className="h-4 w-4 text-yellow-600 mr-2" />
                <span className="text-sm font-medium text-yellow-800">
                  Need more help?
                </span>
              </div>
              <p className="text-sm text-yellow-700 mb-3">
                I'm not fully confident in this answer. Would you like to book a slot with our staff?
              </p>
              <SlotBookingSection options={message.book_slot_options} />
            </div>
          </div>
        )}
        
        {/* Feedback buttons for assistant messages */}
        {isAssistant && (
          <motion.div 
            className="flex items-center justify-end space-x-2 mt-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <motion.button
              onClick={() => onFeedback(messageIndex, 'thumbs-up')}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.2, rotate: 5 }}
              whileTap={{ scale: 0.9 }}
            >
              <HandThumbUpIcon className="h-4 w-4 text-gray-400 hover:text-green-600" />
            </motion.button>
            <motion.button
              onClick={() => onFeedback(messageIndex, 'thumbs-down')}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.2, rotate: -5 }}
              whileTap={{ scale: 0.9 }}
            >
              <HandThumbDownIcon className="h-4 w-4 text-gray-400 hover:text-red-600" />
            </motion.button>
          </motion.div>
        )}
      </motion.div>
      
      {isUser && (
        <motion.div 
          className="flex-shrink-0 w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center"
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <span className="text-gray-700 text-sm font-medium">
            {message.user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
};

// Slot Booking Section
const SlotBookingSection = ({ options }) => {
  const { bookSlot } = useSlotsStore();
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');

  const handleBookSlot = async () => {
    if (!selectedSlot || !reason.trim()) return;

    try {
      await bookSlot({
        staff_id: selectedSlot.staff_id,
        start: selectedSlot.start,
        end: selectedSlot.end,
        reason: reason.trim(),
      });
      setSelectedSlot(null);
      setReason('');
    } catch (error) {
      console.error('Failed to book slot:', error);
    }
  };

  return (
    <div className="space-y-3">
      {options.map((staffOption) => (
        <div key={staffOption.staff_id} className="bg-white rounded-md p-3">
          <h4 className="font-medium text-gray-900 mb-2">{staffOption.staff_name}</h4>
          <div className="grid grid-cols-2 gap-2">
            {staffOption.available_slots.slice(0, 4).map((slot, index) => (
              <button
                key={index}
                onClick={() => setSelectedSlot({
                  staff_id: staffOption.staff_id,
                  start: slot,
                  end: new Date(new Date(slot).getTime() + 30 * 60000).toISOString(), // 30 min later
                })}
                className={clsx(
                  'text-xs px-3 py-2 rounded-md border transition-colors',
                  selectedSlot && 
                  selectedSlot.staff_id === staffOption.staff_id && 
                  selectedSlot.start === slot
                    ? 'bg-blue-100 border-blue-300 text-blue-800'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                )}
              >
                {apiUtils.formatDateTime(slot)}
              </button>
            ))}
          </div>
        </div>
      ))}
      
      {selectedSlot && (
        <div className="space-y-2">
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Brief reason for the meeting..."
            className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="2"
          />
          <Button
            size="sm"
            onClick={handleBookSlot}
            disabled={!reason.trim()}
            className="w-full"
          >
            <CalendarIcon className="h-4 w-4 mr-2" />
            Book Slot
          </Button>
        </div>
      )}
    </div>
  );
};

// Feedback Modal Component
const FeedbackModal = ({ isOpen, onClose, onSubmit }) => {
  const [rating, setRating] = useState(1);
  const [comments, setComments] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(rating, comments);
    setRating(1);
    setComments('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Provide Feedback">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            How would you rate this response?
          </label>
          <div className="flex space-x-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                className={clsx(
                  'w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-medium',
                  rating >= value
                    ? 'bg-yellow-400 border-yellow-400 text-white'
                    : 'border-gray-300 text-gray-400 hover:border-yellow-400'
                )}
              >
                ⭐
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional comments (optional)
          </label>
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="What could be improved?"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="3"
          />
        </div>
        
        <div className="flex space-x-3 pt-4">
          <Button type="submit" className="flex-1">
            Submit Feedback
          </Button>
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ChatInterface;
