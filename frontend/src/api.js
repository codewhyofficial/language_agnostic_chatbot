import axios from 'axios';
import toast from 'react-hot-toast';

// API configuration
const API_BASE_URL = 'http://localhost:8000/api/v1';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Request interceptor to add auth token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await apiClient.post('/auth/refresh', {
            refresh_token: refreshToken,
          });
          
          const { access_token } = response.data;
          localStorage.setItem('access_token', access_token);
          
          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear auth and redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        
        // Show session expired message
        toast.error('Your session has expired. Please log in again.');
        
        // Redirect to login after a short delay
        setTimeout(() => {
          window.location.href = '/login';
        }, 1000);
        
        return Promise.reject(error);
      }
    }

    // Handle token expiry specifically
    if (error.response?.status === 401) {
      // Check if it's a token expiry issue
      const message = error.response?.data?.detail || '';
      if (message.includes('expired') || message.includes('invalid')) {
        toast.error('Your session has expired. Please log in again.');
        
        // Clear auth data
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        
        // Redirect to login
        setTimeout(() => {
          window.location.href = '/login';
        }, 1000);
        
        return Promise.reject(error);
      }
    }

    // Show error message for other errors
    const message = error.response?.data?.detail || error.message || 'An error occurred';
    toast.error(message);

    return Promise.reject(error);
  }
);

// API service object with all endpoints
export const api = {
  // ==================== AUTHENTICATION ====================
  auth: {
    async register(userData) {
      const response = await apiClient.post('/auth/register', userData);
      return response.data;
    },

    async login(credentials) {
      const response = await apiClient.post('/auth/login', credentials);
      const { access_token, user } = response.data;
      
      // Store tokens and user data
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return response.data;
    },

    async logout() {
      try {
        await apiClient.post('/auth/logout');
      } finally {
        // Clear local storage regardless of API response
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
      }
    },

    async getProfile() {
      const response = await apiClient.get('/auth/me');
      return response.data;
    },

    async updateProfile(profileData) {
      const response = await apiClient.put('/auth/me', profileData);
      return response.data;
    },
  },

  // ==================== CHAT ====================
  chat: {
    async sendMessage(messageData) {
      const response = await apiClient.post('/chat/send', messageData);
      return response.data;
    },

    async getSession(sessionId) {
      const response = await apiClient.get(`/chat/session/${sessionId}`);
      return response.data;
    },

    async getChatHistory(page = 1, perPage = 20) {
      const response = await apiClient.get('/chat/history', {
        params: { page, per_page: perPage },
      });
      return response.data;
    },

    async submitFeedback(feedbackData) {
      const response = await apiClient.post('/chat/feedback', feedbackData);
      return response.data;
    },
  },

  // ==================== NOTICES ====================
  notices: {
    async getNotices(params = {}) {
      const response = await apiClient.get('/notices', { params });
      return response.data;
    },

    async getNotice(noticeId) {
      const response = await apiClient.get(`/notices/${noticeId}`);
      return response.data;
    },

    // Admin functions
    async createNotice(noticeData) {
      const response = await apiClient.post('/admin/notices', noticeData);
      return response.data;
    },

    async updateNotice(noticeId, noticeData) {
      const response = await apiClient.put(`/admin/notices/${noticeId}`, noticeData);
      return response.data;
    },

    async deleteNotice(noticeId) {
      const response = await apiClient.delete(`/admin/notices/${noticeId}`);
      return response.data;
    },
  },

  // ==================== DEADLINES ====================
  deadlines: {
    async getDeadlines(params = {}) {
      const response = await apiClient.get('/deadlines', { params });
      return response.data;
    },

    async getDeadline(deadlineId) {
      const response = await apiClient.get(`/deadlines/${deadlineId}`);
      return response.data;
    },

    // Admin functions
    async createDeadline(deadlineData) {
      const response = await apiClient.post('/admin/deadlines', deadlineData);
      return response.data;
    },

    async updateDeadline(deadlineId, deadlineData) {
      const response = await apiClient.put(`/admin/deadlines/${deadlineId}`, deadlineData);
      return response.data;
    },

    async deleteDeadline(deadlineId) {
      const response = await apiClient.delete(`/admin/deadlines/${deadlineId}`);
      return response.data;
    },
  },

  // ==================== SLOT BOOKING ====================
  slots: {
    async bookSlot(slotData) {
      const response = await apiClient.post('/slots/book', slotData);
      return response.data;
    },

    async getUserSlots(params = {}) {
      const response = await apiClient.get('/slots/user', { params });
      return response.data;
    },

    async getStaffSchedule(params = {}) {
      const response = await apiClient.get('/slots/staff', { params });
      return response.data;
    },

    async cancelSlot(slotId) {
      const response = await apiClient.put(`/slots/cancel/${slotId}`);
      return response.data;
    },

    // Admin functions
    async getAllSlots(params = {}) {
      const response = await apiClient.get('/slots/admin/all', { params });
      return response.data;
    },

    async completeSlot(slotId) {
      const response = await apiClient.put(`/slots/admin/complete/${slotId}`);
      return response.data;
    },
  },

  // ==================== ADMIN - FAQs/INGESTION ====================
  admin: {
    async ingestDocument(formData) {
      const response = await apiClient.post('/admin/faqs/ingest', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },

    async getFAQs(params = {}) {
      const response = await apiClient.get('/admin/faqs', { params });
      return response.data;
    },

    async updateFAQ(faqId, faqData) {
      const response = await apiClient.put(`/admin/faqs/${faqId}`, faqData);
      return response.data;
    },

    async deleteFAQ(faqId) {
      const response = await apiClient.delete(`/admin/faqs/${faqId}`);
      return response.data;
    },

    // Analytics
    async getAnalyticsSummary(days = 30) {
      const response = await apiClient.get('/admin/analytics/summary', {
        params: { days },
      });
      return response.data;
    },

    async getChatLogs(params = {}) {
      const response = await apiClient.get('/admin/analytics/chats', { params });
      return response.data;
    },

    async resolveChat(chatId) {
      const response = await apiClient.post(`/admin/analytics/chats/${chatId}/resolve`);
      return response.data;
    },

    async getUsageStatistics(days = 7) {
      const response = await apiClient.get('/admin/analytics/usage', {
        params: { days },
      });
      return response.data;
    },

    async getChatHistory(params = {}) {
      const response = await apiClient.get('/admin/analytics/chats', { params });
      return response.data;
    },

    // User Management
    async getUsers(params = {}) {
      const response = await apiClient.get('/admin/users', { params });
      return response.data;
    },

    async getUser(userId) {
      const response = await apiClient.get(`/admin/users/${userId}`);
      return response.data;
    },

    async updateUser(userId, userData) {
      const response = await apiClient.put(`/admin/users/${userId}`, userData);
      return response.data;
    },

    async deleteUser(userId) {
      const response = await apiClient.delete(`/admin/users/${userId}`);
      return response.data;
    },

    async createUser(userData) {
      const response = await apiClient.post('/admin/users', userData);
      return response.data;
    },

    async toggleUserStatus(userId, isActive) {
      const response = await apiClient.patch(`/admin/users/${userId}/status`, { is_active: isActive });
      return response.data;
    },
  },

  // ==================== PUBLIC ====================
  public: {
    async getNotices(params = {}) {
      const response = await apiClient.get('/notices', { params });
      return response.data;
    },

    async getDeadlines(params = {}) {
      const response = await apiClient.get('/deadlines', { params });
      return response.data;
    },
  },

  // ==================== SYSTEM ====================
  system: {
    async healthCheck() {
      const response = await axios.get('http://localhost:8000/health');
      return response.data;
    },

    async getApiInfo() {
      const response = await axios.get(`${API_BASE_URL}/info`);
      return response.data;
    },
  },
};

// Utility functions
export const apiUtils = {
  // Check if user is authenticated
  isAuthenticated() {
    return !!localStorage.getItem('access_token');
  },

  // Get current user from localStorage
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Clear authentication data
  clearAuth() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },

  // Language utilities
  SUPPORTED_LANGUAGES: {
    en: 'English',
    hi: 'हिन्दी',
    mrw: 'मारवाड़ी',
    mew: 'मेवाड़ी',
    shk: 'शेखावटी',
  },

  getLanguageName(code) {
    return this.SUPPORTED_LANGUAGES[code] || code;
  },

  // Format date utilities
  formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  },

  formatDateTime(dateString) {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },
};

export default api;
