import { useState } from 'react';
import { 
  BellIcon, 
  CalendarDaysIcon, 
  ChatBubbleLeftRightIcon, 
  UserCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore, useNoticesStore, useDeadlinesStore, useChatStore, useAuthStore } from '../../store';
import { apiUtils } from '../../api';
import clsx from 'clsx';

const Sidebar = ({ isOpen, onClose }) => {
  const { activeTab, setActiveTab } = useUIStore();
  const { notices, loadNotices } = useNoticesStore();
  const { deadlines, loadDeadlines } = useDeadlinesStore();
  const { sessions, loadChatHistory } = useChatStore();
  const { user } = useAuthStore();

  const tabs = [
    { id: 'notices', name: 'Notices', icon: BellIcon, count: notices.length },
    { id: 'deadlines', name: 'Deadlines', icon: CalendarDaysIcon, count: deadlines.length },
    { id: 'history', name: 'History', icon: ChatBubbleLeftRightIcon, count: sessions.length },
    { id: 'profile', name: 'Profile', icon: UserCircleIcon },
  ];

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    
    // Load data when tab is clicked
    switch (tabId) {
      case 'notices':
        loadNotices();
        break;
      case 'deadlines':
        loadDeadlines({ upcoming_only: false });
        break;
      case 'history':
        loadChatHistory();
        break;
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            className="fixed inset-0 bg-black bg-opacity-25 z-20 lg:hidden"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
      </AnimatePresence>
      
      {/* Sidebar */}
      <motion.div 
        className={clsx(
          'fixed right-0 top-0 h-full w-80 xl:w-96 bg-white shadow-hard z-30 flex flex-col lg:relative',
          isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        )}
        initial={{ x: 320 }}
        animate={{ x: isOpen ? 0 : 320 }}
        transition={{ duration: 0.3, ease: [0.4, 0.0, 0.2, 1] }}
      >
        {/* Header */}
        <motion.div 
          className="flex items-center justify-between p-4 lg:p-6 border-b border-gray-200 bg-gray-50/50"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-lg lg:text-xl font-semibold text-gray-900">Dashboard</h2>
          <motion.button
            onClick={onClose}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 touch-target transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <XMarkIcon className="h-5 w-5" />
          </motion.button>
        </motion.div>

        {/* Tabs */}
        <motion.div 
          className="flex border-b border-gray-200 bg-white"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <motion.button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={clsx(
                  'flex-1 flex flex-col items-center py-3 px-2 text-xs font-medium transition-all duration-200 touch-target',
                  isActive
                    ? 'text-primary-600 bg-primary-50 border-b-2 border-primary-600'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                )}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="relative">
                  <Icon className="h-4 w-4 lg:h-5 lg:w-5 mb-1" />
                  {tab.count > 0 && (
                    <motion.span 
                      className="absolute -top-1 -right-1 bg-error-500 text-white text-xs rounded-full h-4 w-4 lg:h-5 lg:w-5 flex items-center justify-center text-xs"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      {tab.count > 99 ? '99+' : tab.count}
                    </motion.span>
                  )}
                </div>
                <span className="truncate">{tab.name}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Content */}
        <motion.div 
          className="flex-1 overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <AnimatePresence mode="wait">
            {activeTab === 'notices' && (
              <motion.div
                key="notices"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <NoticesTab />
              </motion.div>
            )}
            {activeTab === 'deadlines' && (
              <motion.div
                key="deadlines"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <DeadlinesTab />
              </motion.div>
            )}
            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <HistoryTab />
              </motion.div>
            )}
            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ProfileTab />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </>
  );
};

// Notices Tab Component
const NoticesTab = () => {
  const { notices, isLoading } = useNoticesStore();

  if (isLoading) {
    return <div className="p-4 text-center text-gray-500">Loading notices...</div>;
  }

  if (notices.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <BellIcon className="h-8 w-8 mx-auto mb-2 text-gray-400" />
        <p>No notices available</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {notices.map((notice) => (
        <div key={notice.id} className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-medium text-gray-900 text-sm line-clamp-2">
              {notice.title}
            </h3>
            <span className={clsx(
              'text-xs px-2 py-1 rounded-full',
              notice.source_type === 'pdf' 
                ? 'bg-blue-100 text-blue-800'
                : notice.source_type === 'faq'
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            )}>
              {notice.source_type}
            </span>
          </div>
          <p className="text-sm text-gray-600 line-clamp-3 mb-2">
            {notice.content}
          </p>
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>{apiUtils.formatDate(notice.created_at)}</span>
            {notice.tags && notice.tags.length > 0 && (
              <div className="flex gap-1">
                {notice.tags.slice(0, 2).map(tag => (
                  <span key={tag} className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

// Deadlines Tab Component
const DeadlinesTab = () => {
  const { deadlines, isLoading } = useDeadlinesStore();

  if (isLoading) {
    return <div className="p-4 text-center text-gray-500">Loading deadlines...</div>;
  }

  if (deadlines.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <CalendarDaysIcon className="h-8 w-8 mx-auto mb-2 text-gray-400" />
        <p>No upcoming deadlines</p>
      </div>
    );
  }

  const sortedDeadlines = [...deadlines].sort((a, b) => 
    new Date(a.due_date) - new Date(b.due_date)
  );

  return (
    <div className="p-4 space-y-4">
      {sortedDeadlines.map((deadline) => {
        const dueDate = new Date(deadline.due_date);
        const now = new Date();
        const daysUntil = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
        const isUrgent = daysUntil <= 3;
        const isOverdue = daysUntil < 0;

        return (
          <div 
            key={deadline.id} 
            className={clsx(
              'rounded-lg p-3 border-l-4',
              isOverdue 
                ? 'bg-red-50 border-red-500'
                : isUrgent 
                ? 'bg-yellow-50 border-yellow-500'
                : 'bg-gray-50 border-gray-300'
            )}
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-medium text-gray-900 text-sm">
                {deadline.title}
              </h3>
              <span className={clsx(
                'text-xs px-2 py-1 rounded-full',
                deadline.priority === 'high'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-gray-100 text-gray-800'
              )}>
                {deadline.priority}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2">
              {deadline.description}
            </p>
            <div className="flex justify-between items-center text-xs">
              <span className={clsx(
                'font-medium',
                isOverdue 
                  ? 'text-red-600'
                  : isUrgent 
                  ? 'text-yellow-600'
                  : 'text-gray-600'
              )}>
                {isOverdue 
                  ? `Overdue by ${Math.abs(daysUntil)} days`
                  : daysUntil === 0
                  ? 'Due today'
                  : `Due in ${daysUntil} days`
                }
              </span>
              <span className="text-gray-500">
                {apiUtils.formatDate(deadline.due_date)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// History Tab Component
const HistoryTab = () => {
  const { sessions, isLoading, setCurrentSession, loadSession, clearCurrentSession } = useChatStore();

  if (isLoading) {
    return <div className="p-4 text-center text-gray-500">Loading chat history...</div>;
  }

  if (sessions.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <ChatBubbleLeftRightIcon className="h-8 w-8 mx-auto mb-2 text-gray-400" />
        <p>No chat history</p>
      </div>
    );
  }

  const handleSessionClick = async (sessionId) => {
    try {
      await loadSession(sessionId);
      setCurrentSession(sessionId);
    } catch (error) {
      console.error('Failed to load session:', error);
    }
  };

  const handleNewChat = () => {
    clearCurrentSession();
  };

  return (
    <div className="p-4 space-y-3 max-h-full overflow-y-auto">
      {/* New Chat Button */}
      <button
        onClick={handleNewChat}
        className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors mb-4"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        <span>Start New Chat</span>
      </button>
      
      {sessions.map((session) => (
        <button
          key={session.session_id}
          onClick={() => handleSessionClick(session.session_id)}
          className="w-full text-left bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors"
        >
          <div className="flex justify-between items-start mb-2">
            <span className="text-sm font-medium text-gray-900">
              Chat Session
            </span>
            <span className="text-xs text-gray-500">
              {apiUtils.formatDateTime(session.created_at)}
            </span>
          </div>
          {session.messages.length > 0 && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {session.messages[session.messages.length - 1].text}
            </p>
          )}
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-500">
              {session.messages.length} messages
            </span>
            {session.resolved && (
              <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
                Resolved
              </span>
            )}
          </div>
        </button>
      ))}
    </div>
  );
};

// Profile Tab Component
const ProfileTab = () => {
  const { user, updateProfile, logout } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    department: user?.department || '',
    course: user?.course || '',
    semester: user?.semester || '',
    preferred_language: user?.preferred_language || 'en',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      await updateProfile(formData);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      department: user?.department || '',
      course: user?.course || '',
      semester: user?.semester || '',
      preferred_language: user?.preferred_language || 'en',
    });
    setIsEditing(false);
  };

  return (
    <div className="p-4">
      <div className="space-y-4">
        {/* Profile Header */}
        <div className="text-center pb-4 border-b">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-white text-xl font-bold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <h3 className="font-medium text-gray-900">{user?.name}</h3>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <span className={clsx(
            'inline-block px-2 py-1 text-xs rounded-full mt-2',
            user?.role === 'admin' 
              ? 'bg-purple-100 text-purple-800'
              : 'bg-blue-100 text-blue-800'
          )}>
            {user?.role}
          </span>
        </div>

        {/* Profile Form */}
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">Name</label>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-sm text-gray-900 mt-1">{user?.name}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Department</label>
            {isEditing ? (
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-sm text-gray-900 mt-1">{user?.department || 'Not specified'}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Course</label>
            {isEditing ? (
              <input
                type="text"
                name="course"
                value={formData.course}
                onChange={handleInputChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-sm text-gray-900 mt-1">{user?.course || 'Not specified'}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Preferred Language</label>
            {isEditing ? (
              <select
                name="preferred_language"
                value={formData.preferred_language}
                onChange={handleInputChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Object.entries(apiUtils.SUPPORTED_LANGUAGES).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-gray-900 mt-1">
                {apiUtils.getLanguageName(user?.preferred_language)}
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t space-y-3">
          {isEditing ? (
            <div className="flex space-x-2">
              <button
                onClick={handleSave}
                className="flex-1 bg-blue-600 text-white text-sm font-medium py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
              >
                Save
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 bg-gray-200 text-gray-700 text-sm font-medium py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="w-full bg-blue-600 text-white text-sm font-medium py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              Edit Profile
            </button>
          )}
          
          <button
            onClick={logout}
            className="w-full bg-red-600 text-white text-sm font-medium py-2 px-4 rounded-md hover:bg-red-700 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
