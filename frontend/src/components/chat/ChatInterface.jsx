import { useState, useRef, useEffect } from 'react';
import { 
  PaperAirplaneIcon, 
  MicrophoneIcon, 
  PaperClipIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  ExclamationTriangleIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { HandThumbUpIcon as HandThumbUpSolidIcon, HandThumbDownIcon as HandThumbDownSolidIcon } from '@heroicons/react/24/solid';
import ReactMarkdown from 'react-markdown';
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
    submitFeedback 
  } = useChatStore();
  
  const { user } = useAuthStore();
  const { openModal } = useUIStore();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  
  const [inputMessage, setInputMessage] = useState('');
  const [feedbackModal, setFeedbackModal] = useState({ isOpen: false, messageIndex: null });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Focus input on component mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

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
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleLanguageChange = (e) => {
    setSelectedLanguage(e.target.value);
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
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">CampusBot Chat</h1>
            <p className="text-sm text-gray-500">
              Ask me anything about campus life in your preferred language
            </p>
          </div>
          
          {/* Language Selector */}
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-gray-700">Language:</label>
            <select
              value={selectedLanguage}
              onChange={handleLanguageChange}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {Object.entries(apiUtils.SUPPORTED_LANGUAGES).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-4">
        {messages.length === 0 ? (
          <WelcomeMessage language={selectedLanguage} />
        ) : (
          <div className="space-y-6">
            {messages.map((message, index) => (
              <MessageBubble
                key={index}
                message={message}
                messageIndex={index}
                onFeedback={handleFeedback}
              />
            ))}
          </div>
        )}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-start space-x-3 mt-6">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">🤖</span>
            </div>
            <div className="bg-white rounded-2xl px-4 py-3 shadow-sm max-w-xs">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <form onSubmit={handleSendMessage} className="flex items-end space-x-3">
          <div className="flex-1">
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
              className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows="1"
              style={{ minHeight: '44px', maxHeight: '120px' }}
              disabled={isLoading}
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              type="button"
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isLoading}
            >
              <PaperClipIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isLoading}
            >
              <MicrophoneIcon className="h-5 w-5" />
            </button>
            <Button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              loading={isLoading}
              className="px-4 py-2"
            >
              <PaperAirplaneIcon className="h-5 w-5" />
            </Button>
          </div>
        </form>
      </div>

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={feedbackModal.isOpen}
        onClose={() => setFeedbackModal({ isOpen: false, messageIndex: null })}
        onSubmit={handleFeedbackSubmit}
      />
    </div>
  );
};

// Welcome Message Component
const WelcomeMessage = ({ language }) => {
  const welcomeMessages = {
    en: {
      greeting: "👋 Welcome to CampusBot!",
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
    <div className="max-w-2xl mx-auto text-center py-12">
      <div className="bg-white rounded-2xl shadow-sm p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{message.greeting}</h2>
        <p className="text-gray-600 mb-6">{message.description}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {message.features.map((feature, index) => (
            <div key={index} className="text-left p-3 bg-blue-50 rounded-lg">
              <span className="text-sm text-gray-700">{feature}</span>
            </div>
          ))}
        </div>
        
        <p className="text-lg font-medium text-blue-600">{message.prompt}</p>
      </div>
    </div>
  );
};

// Message Bubble Component
const MessageBubble = ({ message, messageIndex, onFeedback }) => {
  const isUser = message.sender === 'user';
  const isAssistant = message.sender === 'assistant';

  return (
    <div className={clsx(
      'flex items-start space-x-3',
      isUser ? 'justify-end' : 'justify-start'
    )}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
          <span className="text-white text-sm font-medium">🤖</span>
        </div>
      )}
      
      <div className={clsx(
        'max-w-3xl rounded-2xl px-4 py-3 shadow-sm',
        isUser 
          ? 'bg-blue-600 text-white' 
          : 'bg-white text-gray-900'
      )}>
        <div className="prose prose-sm max-w-none">
          <ReactMarkdown>{message.text}</ReactMarkdown>
        </div>
        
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
          <div className="flex items-center justify-end space-x-2 mt-3">
            <button
              onClick={() => onFeedback(messageIndex, 'thumbs-up')}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <HandThumbUpIcon className="h-4 w-4 text-gray-400 hover:text-green-600" />
            </button>
            <button
              onClick={() => onFeedback(messageIndex, 'thumbs-down')}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <HandThumbDownIcon className="h-4 w-4 text-gray-400 hover:text-red-600" />
            </button>
          </div>
        )}
      </div>
      
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
          <span className="text-gray-700 text-sm font-medium">
            {message.user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </span>
        </div>
      )}
    </div>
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
