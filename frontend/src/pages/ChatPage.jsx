import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Bars3Icon } from '@heroicons/react/24/outline';
import ChatInterface from '../components/chat/ChatInterface';
import Sidebar from '../components/layout/Sidebar';
import { useChatStore, useNoticesStore, useDeadlinesStore, useAuthStore } from '../store';
import Button from '../components/ui/Button';

const ChatPage = () => {
  const { sessionId } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const { loadSession, setCurrentSession, initialize: initializeChat } = useChatStore();
  const { loadNotices } = useNoticesStore();
  const { loadDeadlines } = useDeadlinesStore();
  const { user } = useAuthStore();

  // Initialize data on page load
  useEffect(() => {
    const initializeData = async () => {
      // Load initial data
      await Promise.all([
        loadNotices({ active_only: true, per_page: 20 }),
        loadDeadlines({ upcoming_only: true, days_ahead: 30 }),
      ]);

      // Load specific session if sessionId is provided
      if (sessionId) {
        try {
          await loadSession(sessionId);
        } catch (error) {
          console.error('Failed to load session:', error);
          // If session loading fails, just continue with new session
          setCurrentSession(null);
        }
      }
    };

    initializeData();
  }, [sessionId, loadSession, setCurrentSession, loadNotices, loadDeadlines]);

  // Set user's preferred language as default
  useEffect(() => {
    if (user?.preferred_language) {
      const { setSelectedLanguage } = useChatStore.getState();
      setSelectedLanguage(user.preferred_language);
    }
  }, [user?.preferred_language]);

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">🤖</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">CampusBot</h1>
              <p className="text-sm text-gray-500">Multilingual Assistant</p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSidebarToggle}
            className="p-2"
          >
            <Bars3Icon className="h-6 w-6" />
          </Button>
        </div>

        {/* Chat Interface */}
        <div className="flex-1 flex flex-col">
          <ChatInterface />
        </div>
      </div>

      {/* Sidebar */}
      <div className="hidden lg:block w-80 border-l border-gray-200">
        <Sidebar isOpen={true} onClose={() => {}} />
      </div>

      {/* Mobile Sidebar */}
      <div className="lg:hidden">
        <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />
      </div>
    </div>
  );
};

export default ChatPage;
