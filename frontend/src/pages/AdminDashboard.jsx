import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  HomeIcon, 
  BellIcon, 
  CalendarDaysIcon, 
  DocumentTextIcon, 
  ChartBarIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon
} from '@heroicons/react/24/outline';
import { useAuthStore, useNoticesStore, useDeadlinesStore } from '../store';
import { api } from '../api';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const AdminDashboard = () => {
  const location = useLocation();
  const { logout } = useAuthStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: HomeIcon },
    { name: 'Notices', href: '/admin/notices', icon: BellIcon },
    { name: 'Deadlines', href: '/admin/deadlines', icon: CalendarDaysIcon },
    { name: 'Documents', href: '/admin/documents', icon: DocumentTextIcon },
    { name: 'Analytics', href: '/admin/analytics', icon: ChartBarIcon },
    { name: 'Users', href: '/admin/users', icon: UserGroupIcon },
    { name: 'Settings', href: '/admin/settings', icon: Cog6ToothIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={clsx(
        'bg-gray-900 text-white transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center px-6 py-4">
            <div className="bg-blue-600 p-2 rounded-lg">
              <HomeIcon className="h-6 w-6" />
            </div>
            {!sidebarCollapsed && (
              <div className="ml-3">
                <h1 className="text-lg font-semibold">Admin Dashboard</h1>
                <p className="text-sm text-gray-400">CampusBot Management</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href || 
                (item.href === '/admin' && location.pathname === '/admin/');
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={clsx(
                    'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                    isActive
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {!sidebarCollapsed && (
                    <span className="ml-3">{item.name}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-3">
            <button
              onClick={logout}
              className="group flex items-center w-full px-3 py-2 text-sm font-medium text-gray-300 rounded-md hover:bg-gray-700 hover:text-white transition-colors"
            >
              <ArrowLeftOnRectangleIcon className="h-5 w-5 flex-shrink-0" />
              {!sidebarCollapsed && (
                <span className="ml-3">Sign out</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Routes>
          <Route index element={<DashboardOverview />} />
          <Route path="notices" element={<NoticesManagement />} />
          <Route path="deadlines" element={<DeadlinesManagement />} />
          <Route path="documents" element={<DocumentsManagement />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="users" element={<UsersManagement />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
};

// Dashboard Overview Component
const DashboardOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [analytics, usage] = await Promise.all([
          api.admin.getAnalyticsSummary(30),
          api.admin.getUsageStatistics(7)
        ]);
        
        setStats({ analytics, usage });
      } catch (error) {
        console.error('Failed to load dashboard stats:', error);
        toast.error('Failed to load dashboard statistics');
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
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600">Monitor your CampusBot system performance</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={clsx(
                  'text-sm font-medium',
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                )}>
                  {stat.change}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Language Usage</h3>
            {stats?.usage?.language_usage && (
              <div className="space-y-3">
                {Object.entries(stats.usage.language_usage).map(([lang, count]) => (
                  <div key={lang} className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      {lang.toUpperCase()}
                    </span>
                    <span className="text-sm text-gray-600">{count} messages</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">System Health</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Uptime</span>
                <span className="text-sm text-green-600">99.5%</span>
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

  useEffect(() => {
    loadDeadlines({ upcoming_only: false });
  }, [loadDeadlines]);

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Deadlines Management</h1>
          <Button onClick={() => setShowCreateModal(true)}>
            Create Deadline
          </Button>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {deadlines.map((deadline) => (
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

// Documents Management Component
const DocumentsManagement = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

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

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Documents Management</h1>
          <p className="text-gray-600">Upload and manage knowledge base documents</p>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Upload New Document</h3>
          <div className="flex items-center space-x-4">
            <input
              type="file"
              accept=".pdf,.txt,.doc,.docx"
              onChange={handleFileUpload}
              disabled={uploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {uploading && <Spinner size="sm" />}
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Supported formats: PDF, TXT, DOC, DOCX. Files will be automatically processed and indexed.
          </p>
        </div>

        {/* Documents List */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {faqs.map((faq) => (
              <li key={faq.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">
                      {faq.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {faq.content}
                    </p>
                    <div className="flex items-center mt-2 text-sm text-gray-500">
                      <span>Language: {faq.language}</span>
                      <span className="ml-4">Type: {faq.source_type}</span>
                      <span className="ml-4">Created: {new Date(faq.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => api.admin.deleteFAQ(faq.id)}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

// Placeholder components for other pages
const AnalyticsPage = () => (
  <div className="flex-1 flex items-center justify-center">
    <div className="text-center">
      <ChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <h2 className="text-xl font-semibold text-gray-900">Analytics Dashboard</h2>
      <p className="text-gray-600">Advanced analytics and reporting coming soon...</p>
    </div>
  </div>
);

const UsersManagement = () => (
  <div className="flex-1 flex items-center justify-center">
    <div className="text-center">
      <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <h2 className="text-xl font-semibold text-gray-900">Users Management</h2>
      <p className="text-gray-600">User management interface coming soon...</p>
    </div>
  </div>
);

const SettingsPage = () => (
  <div className="flex-1 flex items-center justify-center">
    <div className="text-center">
      <Cog6ToothIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <h2 className="text-xl font-semibold text-gray-900">System Settings</h2>
      <p className="text-gray-600">Configuration settings coming soon...</p>
    </div>
  </div>
);

export default AdminDashboard;
