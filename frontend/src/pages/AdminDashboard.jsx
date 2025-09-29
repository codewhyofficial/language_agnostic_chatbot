import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  HomeIcon, 
  CalendarDaysIcon, 
  DocumentTextIcon, 
  ChartBarIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowLeftOnRectangleIcon,
  UserPlusIcon
} from '@heroicons/react/24/outline';
import { useAuthStore, useNoticesStore, useDeadlinesStore } from '../store';
import { api } from '../api';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import toast from 'react-hot-toast';
import clsx from 'clsx';

// Utility function for formatting dates
const formatDateTime = (dateString) => {
  if (!dateString) return 'Unknown';
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return 'Invalid Date';
  }
};

const AdminDashboard = () => {
  const location = useLocation();
  const { logout } = useAuthStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: HomeIcon },
    { name: 'Notices', href: '/admin/notices', icon: DocumentTextIcon },
    { name: 'Deadlines', href: '/admin/deadlines', icon: CalendarDaysIcon },
    { name: 'Analytics', href: '/admin/analytics', icon: ChartBarIcon },
    { name: 'Users', href: '/admin/users', icon: UserGroupIcon },
    { name: 'Settings', href: '/admin/settings', icon: Cog6ToothIcon },
  ];

  const getPageTitle = () => {
    const currentPath = location.pathname;
    const currentNav = navigation.find(nav => nav.href === currentPath);
    return currentNav ? currentNav.name : 'Admin Dashboard';
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Fixed on desktop, overlay on mobile */}
      <div className={clsx(
        'bg-gray-900 text-white transition-all duration-300 flex-shrink-0',
        'fixed lg:fixed left-0 top-0 z-30 h-screen',
        sidebarCollapsed ? 'w-16' : 'w-64 lg:w-72',
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between px-4 lg:px-6 py-4">
            <div className="flex items-center min-w-0 flex-1">
              <div className="bg-gradient-primary p-2 rounded-lg shadow-soft">
                <HomeIcon className="h-5 w-5 lg:h-6 lg:w-6" />
              </div>
              {!sidebarCollapsed && (
                <div className="ml-3 min-w-0 flex-1">
                  <h1 className="text-lg font-semibold truncate">Admin Dashboard</h1>
                  <p className="text-sm text-gray-400 truncate">Aarambh Management</p>
                </div>
              )}
            </div>
            
            {/* Desktop Toggle Button */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:block p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 touch-target"
            >
              <Bars3Icon className="h-5 w-5" />
            </button>
            
            {/* Mobile Close Button */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 touch-target"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 lg:px-3 py-4 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href || 
                (item.href === '/admin' && location.pathname === '/admin/');
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={clsx(
                    'group flex items-center px-2 lg:px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 touch-target',
                    isActive
                      ? 'bg-primary-600 text-white shadow-soft'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4 lg:h-5 lg:w-5 flex-shrink-0" />
                  {!sidebarCollapsed && (
                    <span className="ml-2 lg:ml-3 truncate">{item.name}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-2 lg:p-3">
            <button
              onClick={logout}
              className="group flex items-center w-full px-2 lg:px-3 py-2 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 hover:text-white transition-all duration-200 touch-target"
            >
              <ArrowLeftOnRectangleIcon className="h-4 w-4 lg:h-5 lg:w-5 flex-shrink-0" />
              {!sidebarCollapsed && (
                <span className="ml-2 lg:ml-3 truncate">Sign out</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={clsx(
        'flex-1 flex flex-col overflow-hidden min-w-0 transition-all duration-300',
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64 lg:ml-72'
      )}>
        {/* Mobile Header */}
        <header className="lg:hidden bg-white/95 backdrop-blur-sm shadow-soft border-b border-gray-200 flex-shrink-0">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 touch-target"
              >
                <Bars3Icon className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-semibold text-gray-900 truncate">
                  {getPageTitle()}
                </h1>
                <p className="text-sm text-gray-500 truncate">Admin Panel</p>
              </div>
            </div>
          </div>
        </header>

        {/* Desktop Header */}
        <header className="hidden lg:block bg-white/95 backdrop-blur-sm shadow-soft border-b border-gray-200 flex-shrink-0">
          <div className="px-6 py-4">
            <h2 className="text-xl font-semibold text-gray-900 truncate">
              {getPageTitle()}
            </h2>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route index element={<DashboardOverview />} />
            <Route path="notices" element={<DocumentsManagement />} />
            <Route path="deadlines" element={<DeadlinesManagement />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="users" element={<UsersManagement />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

// Dashboard Overview Component
const DashboardOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      try {
        // Add a shorter timeout for dashboard stats
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
        
        const [analytics, usage] = await Promise.all([
          api.admin.getAnalyticsSummary(30).catch(err => {
            console.warn('Analytics API unavailable:', err.message);
            setIsOffline(true);
            return { total_chats: 0, total_users: 0, avg_confidence: 0, fallback_rate: 0 };
          }),
          api.admin.getUsageStatistics(7).catch(err => {
            console.warn('Usage stats API unavailable:', err.message);
            setIsOffline(true);
            return { language_usage: {}, daily_activity: [] };
          })
        ]);
        
        clearTimeout(timeoutId);
        setStats({ analytics, usage });
      } catch (error) {
        console.error('Failed to load dashboard stats:', error);
        setIsOffline(true);
        // Use default values when backend is not available
        setStats({ 
          analytics: { total_chats: 0, total_users: 0, avg_confidence: 0, fallback_rate: 0 },
          usage: { language_usage: {}, daily_activity: [] }
        });
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Chats',
      value: stats?.analytics?.total_chats || 0,
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'Active Users',
      value: stats?.analytics?.total_users || 0,
      change: '+5%',
      changeType: 'positive'
    },
    {
      title: 'Avg Confidence',
      value: `${Math.round((stats?.analytics?.avg_confidence || 0) * 100)}%`,
      change: '+3%',
      changeType: 'positive'
    },
    {
      title: 'Fallback Rate',
      value: `${Math.round((stats?.analytics?.fallback_rate || 0) * 100)}%`,
      change: '-2%',
      changeType: 'negative'
    }
  ];

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Dashboard Overview</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">Monitor your Aarambh system performance</p>
            </div>
            {isOffline && (
              <div className="flex items-center space-x-3 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                <span className="text-sm text-yellow-700 font-medium">Offline Mode</span>
                <button
                  onClick={() => {
                    setIsOffline(false);
                    setLoading(true);
                    // Retry loading stats
                    const loadStats = async () => {
                      try {
                        const [analytics, usage] = await Promise.all([
                          api.admin.getAnalyticsSummary(30),
                          api.admin.getUsageStatistics(7)
                        ]);
                        setStats({ analytics, usage });
                        setIsOffline(false);
                      } catch (error) {
                        console.error('Retry failed:', error);
                        setIsOffline(true);
                      } finally {
                        setLoading(false);
                      }
                    };
                    loadStats();
                  }}
                  className="text-xs text-yellow-600 hover:text-yellow-800 underline"
                >
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {statCards.map((stat, index) => (
            <div key={index} className="card p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">{stat.title}</p>
                  <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={clsx(
                  'text-xs sm:text-sm font-medium flex-shrink-0 ml-2',
                  stat.changeType === 'positive' ? 'text-success-600' : 'text-error-600'
                )}>
                  {stat.change}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="card p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Language Usage</h3>
            {stats?.usage?.language_usage && (
              <div className="space-y-2 sm:space-y-3">
                {Object.entries(stats.usage.language_usage).map(([lang, count]) => (
                  <div key={lang} className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700 truncate">
                      {lang.toUpperCase()}
                    </span>
                    <span className="text-sm text-gray-600 flex-shrink-0 ml-2">{count} messages</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">System Health</h3>
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Uptime</span>
                <span className="badge badge-success">99.5%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Avg Response Time</span>
                <span className="text-sm text-gray-600">1.2s</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Error Rate</span>
                <span className="text-sm text-gray-600">0.02%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Notices Management Component
const NoticesManagement = () => {
  const { notices, loadNotices, createNotice, updateNotice, deleteNotice } = useNoticesStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);

  useEffect(() => {
    loadNotices({ per_page: 50 });
  }, [loadNotices]);

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Notices Management</h1>
          <Button onClick={() => setShowCreateModal(true)}>
            Create Notice
          </Button>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {notices.map((notice) => (
              <li key={notice.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium text-gray-900">
                        {notice.title}
                      </h3>
                      <span className={clsx(
                        'px-2 py-1 text-xs font-medium rounded-full',
                        notice.priority === 'high' 
                          ? 'bg-red-100 text-red-800'
                          : notice.priority === 'normal'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      )}>
                        {notice.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {notice.body}
                    </p>
                    <div className="flex items-center mt-2 text-sm text-gray-500">
                      <span>Published: {new Date(notice.published_at).toLocaleDateString()}</span>
                      {notice.expires_at && (
                        <span className="ml-4">
                          Expires: {new Date(notice.expires_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingNotice(notice)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => deleteNotice(notice.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Create/Edit Notice Modal */}
        <NoticeModal
          isOpen={showCreateModal || editingNotice}
          onClose={() => {
            setShowCreateModal(false);
            setEditingNotice(null);
          }}
          notice={editingNotice}
          onSave={async (noticeData) => {
            if (editingNotice) {
              await updateNotice(editingNotice.id, noticeData);
              setEditingNotice(null);
            } else {
              await createNotice(noticeData);
              setShowCreateModal(false);
            }
          }}
        />
      </div>
    </div>
  );
};

// Notice Modal Component
const NoticeModal = ({ isOpen, onClose, notice, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    body: '',
    priority: 'normal',
    expires_at: '',
    languages: ['en'],
    tags: [],
  });

  useEffect(() => {
    if (notice) {
      setFormData({
        title: notice.title,
        body: notice.body,
        priority: notice.priority,
        expires_at: notice.expires_at ? new Date(notice.expires_at).toISOString().split('T')[0] : '',
        languages: notice.languages || ['en'],
        tags: notice.tags || [],
      });
    } else {
      setFormData({
        title: '',
        body: '',
        priority: 'normal',
        expires_at: '',
        languages: ['en'],
        tags: [],
      });
    }
  }, [notice]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      expires_at: formData.expires_at ? new Date(formData.expires_at).toISOString() : null,
    };
    await onSave(submitData);
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={notice ? 'Edit Notice' : 'Create Notice'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          required
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Content
          </label>
          <textarea
            required
            value={formData.body}
            onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="6"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>

          <Input
            label="Expires At"
            type="date"
            value={formData.expires_at}
            onChange={(e) => setFormData(prev => ({ ...prev, expires_at: e.target.value }))}
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {notice ? 'Update' : 'Create'} Notice
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// Deadlines Management Component
const DeadlinesManagement = () => {
  const { deadlines, loadDeadlines, createDeadline, deleteDeadline } = useDeadlinesStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  useEffect(() => {
    loadDeadlines({ upcoming_only: false });
  }, [loadDeadlines]);

  // Filter deadlines based on search query and priority
  const filteredDeadlines = deadlines.filter(deadline => {
    const matchesSearch = !searchQuery || 
      deadline.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deadline.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = !priorityFilter || deadline.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Deadlines Management</h1>
          <Button onClick={() => setShowCreateModal(true)}>
            Create Deadline
          </Button>
        </div>

        {/* Search and Filter Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Deadlines
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title or description..."
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="sm:w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Priorities</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredDeadlines.map((deadline) => (
              <li key={deadline.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">
                      {deadline.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {deadline.description}
                    </p>
                    <div className="flex items-center mt-2 text-sm text-gray-500">
                      <span>Due: {new Date(deadline.due_date).toLocaleDateString()}</span>
                      <span className="ml-4">Priority: {deadline.priority}</span>
                    </div>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => deleteDeadline(deadline.id)}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          {filteredDeadlines.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No deadlines found matching your criteria.</p>
            </div>
          )}
        </div>

        {/* Create Deadline Modal */}
        <DeadlineModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSave={async (deadlineData) => {
            await createDeadline(deadlineData);
            setShowCreateModal(false);
          }}
        />
      </div>
    </div>
  );
};

// Deadline Modal Component
const DeadlineModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: '',
    priority: 'normal',
    visible_to: ['all'],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      due_date: new Date(formData.due_date).toISOString(),
    };
    await onSave(submitData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Deadline">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          required
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="4"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Due Date"
            type="datetime-local"
            required
            value={formData.due_date}
            onChange={(e) => setFormData(prev => ({ ...prev, due_date: e.target.value }))}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create Deadline</Button>
        </div>
      </form>
    </Modal>
  );
};

// Notices Management Component (formerly Documents)
const DocumentsManagement = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);

  useEffect(() => {
    const loadFAQs = async () => {
      try {
        const response = await api.admin.getFAQs({ per_page: 50 });
        setFaqs(response.faqs);
      } catch (error) {
        console.error('Failed to load FAQs:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFAQs();
  }, []);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', file.name);
      formData.append('language', 'en');
      formData.append('source_type', 'pdf');
      formData.append('tags', 'uploaded');

      await api.admin.ingestDocument(formData);
      toast.success('Document uploaded and processed successfully');
      
      // Reload FAQs
      const response = await api.admin.getFAQs({ per_page: 50 });
      setFaqs(response.faqs);
    } catch (error) {
      console.error('Failed to upload document:', error);
      toast.error('Failed to upload document');
    } finally {
      setUploading(false);
      event.target.value = ''; // Reset file input
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  // Filter FAQs based on search query and category
  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = !searchQuery || 
      faq.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || 
      faq.tags?.includes(selectedCategory) || 
      faq.source_type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Notices Management</h1>
          <p className="text-gray-600">Upload and manage campus notices and documents</p>
        </div>

        {/* Search and Filter Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Notices
              </label>
            <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title or content..."
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
          </div>
            <div className="sm:w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                <option value="academic">Academic</option>
                <option value="administrative">Administrative</option>
                <option value="events">Events</option>
                <option value="deadlines">Deadlines</option>
                <option value="general">General</option>
              </select>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Upload New Notice</h3>
            <Button onClick={() => setShowUploadModal(true)}>
              Upload Notice
            </Button>
          </div>
          <p className="text-sm text-gray-500">
            Upload documents or create notices with expiry dates and categories. Documents will be automatically processed and indexed.
          </p>
        </div>

        {/* Notices List */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredFaqs.map((faq) => (
              <li key={faq.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">
                      {faq.title}
                    </h3>
                      <div className="flex items-center space-x-2">
                        {faq.tags && faq.tags.length > 0 && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {faq.tags[0]}
                          </span>
                        )}
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {faq.source_type}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {faq.content}
                    </p>
                    <div className="flex items-center mt-2 text-sm text-gray-500">
                      <span>Language: {faq.language}</span>
                      <span className="ml-4">Created: {new Date(faq.created_at).toLocaleDateString()}</span>
                      {faq.source_url && (
                        <a 
                          href={faq.source_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="ml-4 text-blue-600 hover:text-blue-800"
                        >
                          View Link
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingNotice(faq)}
                    >
                      Edit
                    </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => api.admin.deleteFAQ(faq.id)}
                  >
                    Delete
                  </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {filteredFaqs.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No notices found matching your criteria.</p>
        </div>
          )}
        </div>

        {/* Upload Modal */}
        <UploadModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onUpload={async (uploadData, setProgress, setStage) => {
            try {
              setStage('Preparing upload...');
              setProgress(10);
              
              const formData = new FormData();
              
              // Handle file upload - only add file if one is provided
              if (uploadData.file) {
                formData.append('file', uploadData.file);
                setStage('Uploading file...');
                setProgress(20);
              }
              
              formData.append('title', uploadData.title);
              formData.append('language', uploadData.language);
              formData.append('source_type', uploadData.source_type);
              formData.append('tags', uploadData.category);
              
              // Add source_url if provided (for link-only notices)
              if (uploadData.link) {
                formData.append('source_url', uploadData.link);
              }
              
              if (uploadData.expiryDate) {
                formData.append('expires_at', uploadData.expiryDate);
              }

              setStage('Processing document...');
              setProgress(40);

              const response = await api.admin.ingestDocument(formData);
              
              setStage('Creating vector embeddings...');
              setProgress(70);
              
              // Simulate vector processing time
              await new Promise(resolve => setTimeout(resolve, 1000));
              
              setStage('Finalizing...');
              setProgress(90);
              
              toast.success('Notice uploaded and processed successfully');
              
              // Reload FAQs
              const faqResponse = await api.admin.getFAQs({ per_page: 50 });
              setFaqs(faqResponse.faqs);
              setShowUploadModal(false);
              
              setProgress(100);
              setStage('Complete!');
              
            } catch (error) {
              console.error('Failed to upload notice:', error);
              toast.error(`Failed to upload notice: ${error.response?.data?.detail || error.message}`);
              throw error;
            }
          }}
        />

        {/* Edit Modal */}
        <EditNoticeModal
          isOpen={!!editingNotice}
          onClose={() => setEditingNotice(null)}
          notice={editingNotice}
          onSave={async (noticeData) => {
            try {
              await api.admin.updateFAQ(editingNotice.id, noticeData);
              toast.success('Notice updated successfully');
              setEditingNotice(null);
              
              // Reload FAQs
              const response = await api.admin.getFAQs({ per_page: 50 });
              setFaqs(response.faqs);
            } catch (error) {
              console.error('Failed to update notice:', error);
              toast.error('Failed to update notice');
            }
          }}
        />
      </div>
    </div>
  );
};

// Upload Modal Component
const UploadModal = ({ isOpen, onClose, onUpload }) => {
  const [formData, setFormData] = useState({
    title: '',
    file: null,
    language: 'en',
    source_type: 'pdf',
    category: '',
    link: '',
    expiryDate: ''
  });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!formData.file && !formData.link.trim()) {
      toast.error('Either upload a file or provide a link');
      return;
    }
    
    setUploading(true);
    setUploadProgress(0);
    setUploadStage('Preparing upload...');
    
    try {
      await onUpload(formData, setUploadProgress, setUploadStage);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setUploadStage('');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ 
        ...prev, 
        file,
        title: prev.title || file.name.split('.')[0]
      }));
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      file: null,
      language: 'en',
      source_type: 'pdf',
      category: '',
      link: '',
      expiryDate: ''
    });
    setUploading(false);
    setUploadProgress(0);
    setUploadStage('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Upload Notice" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          required
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload File (Optional)
          </label>
          <input
            type="file"
            accept=".pdf,.txt,.doc,.docx"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <p className="text-xs text-gray-500 mt-1">
            Supported formats: PDF, TXT, DOC, DOCX
          </p>
        </div>

        <Input
          label="Link (Optional)"
          type="url"
          value={formData.link}
          onChange={(e) => setFormData(prev => ({ ...prev, link: e.target.value }))}
          placeholder="https://example.com/notice"
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language
            </label>
            <select
              value={formData.language}
              onChange={(e) => setFormData(prev => ({ ...prev, language: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="mrw">Marwari</option>
              <option value="mew">Mewari</option>
              <option value="shk">Shekhawati</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Category</option>
              <option value="academic">Academic</option>
              <option value="administrative">Administrative</option>
              <option value="events">Events</option>
              <option value="deadlines">Deadlines</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Source Type
            </label>
            <select
              value={formData.source_type}
              onChange={(e) => setFormData(prev => ({ ...prev, source_type: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="pdf">PDF Document</option>
              <option value="faq">FAQ</option>
              <option value="circular">Circular</option>
            </select>
          </div>

          <Input
            label="Expiry Date (Optional)"
            type="date"
            value={formData.expiryDate}
            onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
          />
        </div>

        {/* Upload Progress */}
        {uploading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-sm font-medium text-blue-800">{uploadStage}</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="text-xs text-blue-600 mt-1">
              {uploadProgress < 30 ? 'Uploading file...' : 
               uploadProgress < 70 ? 'Processing document...' : 
               uploadProgress < 90 ? 'Creating vector embeddings...' : 
               'Finalizing...'}
            </p>
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={uploading}>
            Cancel
          </Button>
          <Button type="submit" disabled={uploading}>
            {uploading ? 'Uploading...' : 'Upload Notice'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// Edit Notice Modal Component
const EditNoticeModal = ({ isOpen, onClose, notice, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    language: 'en',
    source_type: 'pdf',
    category: '',
    link: '',
    expiryDate: ''
  });

  useEffect(() => {
    if (notice) {
      setFormData({
        title: notice.title || '',
        content: notice.content || '',
        language: notice.language || 'en',
        source_type: notice.source_type || 'pdf',
        category: notice.tags?.[0] || '',
        link: notice.source_url || '',
        expiryDate: notice.expires_at ? new Date(notice.expires_at).toISOString().split('T')[0] : ''
      });
    }
  }, [notice]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }
    await onSave(formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Notice" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          required
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Content
          </label>
          <textarea
            required
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="6"
          />
        </div>

        <Input
          label="Link (Optional)"
          type="url"
          value={formData.link}
          onChange={(e) => setFormData(prev => ({ ...prev, link: e.target.value }))}
          placeholder="https://example.com/notice"
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language
            </label>
            <select
              value={formData.language}
              onChange={(e) => setFormData(prev => ({ ...prev, language: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="mrw">Marwari</option>
              <option value="mew">Mewari</option>
              <option value="shk">Shekhawati</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Category</option>
              <option value="academic">Academic</option>
              <option value="administrative">Administrative</option>
              <option value="events">Events</option>
              <option value="deadlines">Deadlines</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Source Type
            </label>
            <select
              value={formData.source_type}
              onChange={(e) => setFormData(prev => ({ ...prev, source_type: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="pdf">PDF Document</option>
              <option value="faq">FAQ</option>
              <option value="circular">Circular</option>
            </select>
          </div>

          <Input
            label="Expiry Date (Optional)"
            type="date"
            value={formData.expiryDate}
            onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            Update Notice
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// Analytics Page Component
const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30'); // days
  const [selectedMetric, setSelectedMetric] = useState('overview');

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const [overview, usage] = await Promise.all([
          api.admin.getAnalyticsSummary(parseInt(timeRange)),
          api.admin.getUsageStatistics(parseInt(timeRange))
        ]);
        
        // Mock data for missing analytics endpoints
        const languageStats = {
          en: Math.floor(Math.random() * 100) + 50,
          hi: Math.floor(Math.random() * 80) + 30,
          mrw: Math.floor(Math.random() * 40) + 10,
          mew: Math.floor(Math.random() * 30) + 5,
          shk: Math.floor(Math.random() * 20) + 5
        };
        
        const confidenceStats = {
          '0.8-1.0': Math.floor(Math.random() * 50) + 30,
          '0.6-0.8': Math.floor(Math.random() * 30) + 20,
          '0.4-0.6': Math.floor(Math.random() * 20) + 10,
          '0.2-0.4': Math.floor(Math.random() * 15) + 5,
          '0.0-0.2': Math.floor(Math.random() * 10) + 2
        };
        
        // Add mock daily activity if not present
        const dailyActivity = usage.daily_activity || [
          { date: '2024-01-01', chats: Math.floor(Math.random() * 50) + 20 },
          { date: '2024-01-02', chats: Math.floor(Math.random() * 50) + 20 },
          { date: '2024-01-03', chats: Math.floor(Math.random() * 50) + 20 },
          { date: '2024-01-04', chats: Math.floor(Math.random() * 50) + 20 },
          { date: '2024-01-05', chats: Math.floor(Math.random() * 50) + 20 },
          { date: '2024-01-06', chats: Math.floor(Math.random() * 50) + 20 },
          { date: '2024-01-07', chats: Math.floor(Math.random() * 50) + 20 }
        ];
        
        setAnalytics({
          overview,
          usage: { ...usage, daily_activity: dailyActivity },
          languageStats,
          confidenceStats
        });
      } catch (error) {
        console.error('Failed to load analytics:', error);
        toast.error('Failed to load analytics data');
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [timeRange]);

  if (loading) {
    return (
  <div className="flex-1 flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  const overviewCards = [
    {
      title: 'Total Chats',
      value: analytics?.overview?.total_chats || 0,
      change: '+12%',
      changeType: 'positive',
      icon: '💬'
    },
    {
      title: 'Active Users',
      value: analytics?.overview?.total_users || 0,
      change: '+5%',
      changeType: 'positive',
      icon: '👥'
    },
    {
      title: 'Avg Confidence',
      value: `${Math.round((analytics?.overview?.avg_confidence || 0) * 100)}%`,
      change: '+3%',
      changeType: 'positive',
      icon: '🎯'
    },
    {
      title: 'Fallback Rate',
      value: `${Math.round((analytics?.overview?.fallback_rate || 0) * 100)}%`,
      change: '-2%',
      changeType: 'negative',
      icon: '⚠️'
    }
  ];

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600">Monitor system performance and user engagement</p>
        </div>

        {/* Time Range Selector */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Time Range</h3>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {overviewCards.map((card, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                </div>
                <div className="text-2xl">{card.icon}</div>
              </div>
              <div className={clsx(
                'text-sm font-medium mt-2',
                card.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
              )}>
                {card.change}
              </div>
            </div>
          ))}
        </div>

        {/* Charts and Detailed Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Language Usage Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Language Usage</h3>
            {analytics?.languageStats && (
              <div className="space-y-3">
                {Object.entries(analytics.languageStats).map(([lang, count]) => (
                  <div key={lang} className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      {lang.toUpperCase()}
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(count / Math.max(...Object.values(analytics.languageStats))) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Confidence Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Response Confidence</h3>
            {analytics?.confidenceStats && (
              <div className="space-y-3">
                {Object.entries(analytics.confidenceStats).map(([range, count]) => (
                  <div key={range} className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      {range}
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${(count / Math.max(...Object.values(analytics.confidenceStats))) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Usage Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Activity */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Daily Activity</h3>
              {analytics?.usage?.daily_activity && analytics.usage.daily_activity.length > 0 ? (
                <div className="space-y-2">
                  {analytics.usage.daily_activity.slice(-7).map((day, index) => {
                    const maxChats = Math.max(...analytics.usage.daily_activity.map(d => d.chats));
                    return (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{day.date}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-purple-600 h-2 rounded-full" 
                              style={{ width: `${maxChats > 0 ? (day.chats / maxChats) * 100 : 0}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600 w-8 text-right">{day.chats}</span>
    </div>
  </div>
);
                  })}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No activity data available
                </div>
              )}
            </div>

          {/* System Health */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">System Health</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Uptime</span>
                <span className="text-sm text-green-600 font-medium">99.5%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Avg Response Time</span>
                <span className="text-sm text-gray-600">1.2s</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Error Rate</span>
                <span className="text-sm text-gray-600">0.02%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Active Sessions</span>
                <span className="text-sm text-blue-600 font-medium">
                  {analytics?.overview?.active_sessions || 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Users Management Component
const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await api.admin.getUsers({ per_page: 100 });
      setUsers(response.users || []);
    } catch (error) {
      console.error('Failed to load users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  // Filter users based on search and filters
  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchQuery || 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.department?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = !roleFilter || user.role === roleFilter;
    const matchesStatus = !statusFilter || 
      (statusFilter === 'active' && user.is_active) ||
      (statusFilter === 'inactive' && !user.is_active);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.admin.deleteUser(userId);
        toast.success('User deleted successfully');
        loadUsers();
      } catch (error) {
        console.error('Failed to delete user:', error);
        toast.error('Failed to delete user');
      }
    }
  };

  const handleToggleStatus = async (userId, isActive) => {
    try {
      await api.admin.toggleUserStatus(userId, !isActive);
      toast.success(`User ${!isActive ? 'activated' : 'deactivated'} successfully`);
      loadUsers();
    } catch (error) {
      console.error('Failed to toggle user status:', error);
      toast.error('Failed to update user status');
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) {
      toast.error('Please select users first');
      return;
    }

    try {
      if (action === 'delete') {
        if (window.confirm(`Are you sure you want to delete ${selectedUsers.length} users?`)) {
          await Promise.all(selectedUsers.map(userId => api.admin.deleteUser(userId)));
          toast.success(`${selectedUsers.length} users deleted successfully`);
          setSelectedUsers([]);
          loadUsers();
        }
      } else if (action === 'activate') {
        await Promise.all(selectedUsers.map(userId => api.admin.toggleUserStatus(userId, true)));
        toast.success(`${selectedUsers.length} users activated successfully`);
        setSelectedUsers([]);
        loadUsers();
      } else if (action === 'deactivate') {
        await Promise.all(selectedUsers.map(userId => api.admin.toggleUserStatus(userId, false)));
        toast.success(`${selectedUsers.length} users deactivated successfully`);
        setSelectedUsers([]);
        loadUsers();
      }
    } catch (error) {
      console.error('Bulk action failed:', error);
      toast.error('Bulk action failed');
    }
  };

  if (loading) {
    return (
  <div className="flex-1 flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Users Management</h1>
          <p className="text-gray-600">Manage user accounts, roles, and permissions</p>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Users</label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, email, or department..."
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Roles</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button onClick={() => setShowCreateModal(true)} className="w-full">
                <UserPlusIcon className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedUsers.length > 0 && (
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">
                {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction('activate')}
                >
                  Activate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction('deactivate')}
                >
                  Deactivate
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleBulkAction('delete')}
                >
                  Delete
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers(filteredUsers.map(user => user.id));
                        } else {
                          setSelectedUsers([]);
                        }
                      }}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Active
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                      <UserGroupIcon className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                      <p className="text-lg font-medium">No users found</p>
                      <p className="text-sm">Try adjusting your search or filters</p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedUsers([...selectedUsers, user.id]);
                            } else {
                              setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                            }
                          }}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center">
                              <span className="text-sm font-medium text-white">
                                {user.name?.charAt(0)?.toUpperCase() || 'U'}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={clsx(
                          'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-blue-100 text-blue-800'
                        )}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.department || 'Not specified'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={clsx(
                          'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                          user.is_active 
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        )}>
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.last_login ? formatDateTime(user.last_login) : 'Never'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingUser(user)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant={user.is_active ? "secondary" : "primary"}
                            size="sm"
                            onClick={() => handleToggleStatus(user.id, user.is_active)}
                          >
                            {user.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create User Modal */}
        <CreateUserModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSave={async (userData) => {
            try {
              await api.admin.createUser(userData);
              toast.success('User created successfully');
              setShowCreateModal(false);
              loadUsers();
            } catch (error) {
              console.error('Failed to create user:', error);
              toast.error('Failed to create user');
            }
          }}
        />

        {/* Edit User Modal */}
        <EditUserModal
          isOpen={!!editingUser}
          onClose={() => setEditingUser(null)}
          user={editingUser}
          onSave={async (userData) => {
            try {
              await api.admin.updateUser(editingUser.id, userData);
              toast.success('User updated successfully');
              setEditingUser(null);
              loadUsers();
            } catch (error) {
              console.error('Failed to update user:', error);
              toast.error('Failed to update user');
            }
          }}
        />
    </div>
  </div>
);
};

// Create User Modal Component
const CreateUserModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    department: '',
    course: '',
    semester: '',
    phone: '',
    preferred_language: 'en'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim()) {
      toast.error('Name, email, and password are required');
      return;
    }

    setLoading(true);
    try {
      await onSave(formData);
    } catch (error) {
      console.error('Failed to create user:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user',
      department: '',
      course: '',
      semester: '',
      phone: '',
      preferred_language: 'en'
    });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create New User" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Full Name"
            required
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          />
          <Input
            label="Email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Password"
            type="password"
            required
            value={formData.password}
            onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="user">User</option>
              <option value="admin">Admin (Use with caution)</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Only assign admin role to trusted users
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Department"
            value={formData.department}
            onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
          />
          <Input
            label="Course"
            value={formData.course}
            onChange={(e) => setFormData(prev => ({ ...prev, course: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Semester"
            value={formData.semester}
            onChange={(e) => setFormData(prev => ({ ...prev, semester: e.target.value }))}
          />
          <Input
            label="Phone"
            value={formData.phone}
            onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Language</label>
          <select
            value={formData.preferred_language}
            onChange={(e) => setFormData(prev => ({ ...prev, preferred_language: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="mrw">Marwari</option>
            <option value="mew">Mewari</option>
            <option value="shk">Shekhawati</option>
          </select>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create User'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// Edit User Modal Component
const EditUserModal = ({ isOpen, onClose, user, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'user',
    department: '',
    course: '',
    semester: '',
    phone: '',
    preferred_language: 'en',
    is_active: true
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        role: user.role || 'user',
        department: user.department || '',
        course: user.course || '',
        semester: user.semester || '',
        phone: user.phone || '',
        preferred_language: user.preferred_language || 'en',
        is_active: user.is_active !== undefined ? user.is_active : true
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error('Name and email are required');
      return;
    }

    setLoading(true);
    try {
      await onSave(formData);
    } catch (error) {
      console.error('Failed to update user:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit User" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Full Name"
            required
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          />
          <Input
            label="Email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="is_active" className="ml-2 block text-sm text-gray-700">
              Active User
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Department"
            value={formData.department}
            onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
          />
          <Input
            label="Course"
            value={formData.course}
            onChange={(e) => setFormData(prev => ({ ...prev, course: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Semester"
            value={formData.semester}
            onChange={(e) => setFormData(prev => ({ ...prev, semester: e.target.value }))}
          />
          <Input
            label="Phone"
            value={formData.phone}
            onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Language</label>
          <select
            value={formData.preferred_language}
            onChange={(e) => setFormData(prev => ({ ...prev, preferred_language: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="mrw">Marwari</option>
            <option value="mew">Mewari</option>
            <option value="shk">Shekhawati</option>
          </select>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Update User'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// Settings Page Component
const SettingsPage = () => {
  const [settings, setSettings] = useState({
    systemName: 'Aarambh',
    systemDescription: 'Campus Assistant for College Notices and Information',
    defaultLanguage: 'en',
    maxChatHistory: 100,
    autoDeleteExpired: true,
    notificationEnabled: true,
    maintenanceMode: false,
    apiRateLimit: 1000,
    chunkSize: 500,
    chunkOverlap: 50
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  const tabs = [
    { id: 'general', name: 'General', icon: '⚙️' },
    { id: 'language', name: 'Language', icon: '🌐' },
    { id: 'performance', name: 'Performance', icon: '⚡' },
    { id: 'security', name: 'Security', icon: '🔒' },
    { id: 'maintenance', name: 'Maintenance', icon: '🔧' }
  ];

  const handleSave = async () => {
    setLoading(true);
    try {
      // TODO: Implement API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    // Reset to default values
    setSettings({
      systemName: 'Aarambh',
      systemDescription: 'Campus Assistant for College Notices and Information',
      defaultLanguage: 'en',
      maxChatHistory: 100,
      autoDeleteExpired: true,
      notificationEnabled: true,
      maintenanceMode: false,
      apiRateLimit: 1000,
      chunkSize: 500,
      chunkOverlap: 50
    });
    toast.success('Settings reset to defaults');
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600">Configure system behavior and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={clsx(
                    'w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  )}
                >
                  <span className="mr-3">{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            <div className="bg-white shadow rounded-lg">
              {/* General Settings */}
              {activeTab === 'general' && (
                <div className="p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-6">General Settings</h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        System Name
                      </label>
                      <input
                        type="text"
                        value={settings.systemName}
                        onChange={(e) => setSettings(prev => ({ ...prev, systemName: e.target.value }))}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        System Description
                      </label>
                      <textarea
                        value={settings.systemDescription}
                        onChange={(e) => setSettings(prev => ({ ...prev, systemDescription: e.target.value }))}
                        rows="3"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Max Chat History
                      </label>
                      <input
                        type="number"
                        value={settings.maxChatHistory}
                        onChange={(e) => setSettings(prev => ({ ...prev, maxChatHistory: parseInt(e.target.value) }))}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Language Settings */}
              {activeTab === 'language' && (
                <div className="p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-6">Language Settings</h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Default Language
                      </label>
                      <select
                        value={settings.defaultLanguage}
                        onChange={(e) => setSettings(prev => ({ ...prev, defaultLanguage: e.target.value }))}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="en">English</option>
                        <option value="hi">Hindi</option>
                        <option value="mrw">Marwari</option>
                        <option value="mew">Marathi</option>
                        <option value="shk">Shekhawati</option>
                      </select>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="autoDeleteExpired"
                        checked={settings.autoDeleteExpired}
                        onChange={(e) => setSettings(prev => ({ ...prev, autoDeleteExpired: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="autoDeleteExpired" className="ml-2 block text-sm text-gray-700">
                        Auto-delete expired documents
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Performance Settings */}
              {activeTab === 'performance' && (
                <div className="p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-6">Performance Settings</h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        API Rate Limit (requests per hour)
                      </label>
                      <input
                        type="number"
                        value={settings.apiRateLimit}
                        onChange={(e) => setSettings(prev => ({ ...prev, apiRateLimit: parseInt(e.target.value) }))}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Chunk Size (tokens)
                      </label>
                      <input
                        type="number"
                        value={settings.chunkSize}
                        onChange={(e) => setSettings(prev => ({ ...prev, chunkSize: parseInt(e.target.value) }))}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Chunk Overlap (tokens)
                      </label>
                      <input
                        type="number"
                        value={settings.chunkOverlap}
                        onChange={(e) => setSettings(prev => ({ ...prev, chunkOverlap: parseInt(e.target.value) }))}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <div className="p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-6">Security Settings</h3>
                  <div className="space-y-6">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="notificationEnabled"
                        checked={settings.notificationEnabled}
                        onChange={(e) => setSettings(prev => ({ ...prev, notificationEnabled: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="notificationEnabled" className="ml-2 block text-sm text-gray-700">
                        Enable security notifications
                      </label>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-yellow-800">
                            Security Notice
                          </h3>
                          <div className="mt-2 text-sm text-yellow-700">
                            <p>Make sure to regularly update your system and review access logs for any suspicious activity.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Maintenance Settings */}
              {activeTab === 'maintenance' && (
                <div className="p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-6">Maintenance Settings</h3>
                  <div className="space-y-6">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="maintenanceMode"
                        checked={settings.maintenanceMode}
                        onChange={(e) => setSettings(prev => ({ ...prev, maintenanceMode: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="maintenanceMode" className="ml-2 block text-sm text-gray-700">
                        Enable maintenance mode
                      </label>
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-md p-4">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-red-800">
                            Maintenance Mode Warning
                          </h3>
                          <div className="mt-2 text-sm text-red-700">
                            <p>Enabling maintenance mode will make the system unavailable to users. Use this only during scheduled maintenance.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-3">
                <Button
                  variant="secondary"
                  onClick={handleReset}
                  disabled={loading}
                >
                  Reset to Defaults
                </Button>
                <Button
                  onClick={handleSave}
                  loading={loading}
                >
                  Save Settings
                </Button>
              </div>
            </div>
          </div>
        </div>
    </div>
  </div>
);
};

export default AdminDashboard;
