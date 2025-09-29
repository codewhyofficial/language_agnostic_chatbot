import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { api, apiUtils } from '../api';
import { SESSION_CONFIG } from '../constants/session';
import toast from 'react-hot-toast';

// ==================== AUTH STORE ====================
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      lastActivity: null,
      sessionTimeout: null,

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const response = await api.auth.login(credentials);
          const now = new Date();
          set({
            user: response.user,
            token: response.access_token,
            isAuthenticated: true,
            isLoading: false,
            lastActivity: now,
          });
          
          // Set up session timeout (60 minutes = 3600000 ms)
          get().setupSessionTimeout();
          
          toast.success('Login successful!');
          return response;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const response = await api.auth.register(userData);
          set({ isLoading: false });
          toast.success('Registration successful! Please login.');
          return response;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          await api.auth.logout();
        } finally {
          // Clear session timeout
          get().clearSessionTimeout();
          
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            lastActivity: null,
            sessionTimeout: null,
          });
          apiUtils.clearAuth();
          toast.success('Logged out successfully');
        }
      },

      updateProfile: async (profileData) => {
        try {
          const response = await api.auth.updateProfile(profileData);
          const updatedUser = { ...get().user, ...profileData };
          set({ user: updatedUser });
          localStorage.setItem('user', JSON.stringify(updatedUser));
          toast.success('Profile updated successfully');
          return response;
        } catch (error) {
          throw error;
        }
      },

      // Session management functions
      setupSessionTimeout: () => {
        const { clearSessionTimeout } = get();
        clearSessionTimeout(); // Clear any existing timeout
        
        // Set up new timeout
        const timeout = setTimeout(() => {
          get().handleSessionExpiry();
        }, SESSION_CONFIG.TIMEOUT_MS);
        
        set({ sessionTimeout: timeout });
      },

      clearSessionTimeout: () => {
        const { sessionTimeout } = get();
        if (sessionTimeout) {
          clearTimeout(sessionTimeout);
          set({ sessionTimeout: null });
        }
      },

      updateActivity: () => {
        const now = new Date();
        set({ lastActivity: now });
        
        // Reset session timeout on activity
        get().setupSessionTimeout();
      },

      handleSessionExpiry: () => {
        const { isAuthenticated } = get();
        if (isAuthenticated) {
          toast.error('Your session has expired. Please log in again.');
          get().logout();
        }
      },

      checkTokenExpiry: () => {
        const token = localStorage.getItem('access_token');
        if (!token) return false;
        
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          const now = Math.floor(Date.now() / 1000);
          return payload.exp > now;
        } catch (error) {
          return false;
        }
      },

      // Initialize auth state from localStorage
      initialize: () => {
        const token = localStorage.getItem('access_token');
        const user = apiUtils.getCurrentUser();
        
        if (token && user) {
          // Check if token is still valid
          if (get().checkTokenExpiry()) {
            set({
              user,
              token,
              isAuthenticated: true,
              lastActivity: new Date(),
            });
            
            // Set up session timeout
            get().setupSessionTimeout();
          } else {
            // Token expired, clear auth data
            apiUtils.clearAuth();
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              lastActivity: null,
              sessionTimeout: null,
            });
          }
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        lastActivity: state.lastActivity,
      }),
    }
  )
);

// ==================== CHAT STORE ====================
export const useChatStore = create((set, get) => ({
  currentSession: null,
  messages: [],
  sessions: [],
  filteredSessions: [],
  searchQuery: '',
  isLoading: false,
  isTyping: false,
  selectedLanguage: 'en',

  setCurrentSession: (sessionId) => {
    set({ currentSession: sessionId });
  },

  setSelectedLanguage: (language) => {
    set({ selectedLanguage: language });
  },

  sendMessage: async (text, userContext = {}) => {
    const { currentSession, selectedLanguage } = get();
    
    // Add user message optimistically
    const userMessage = {
      sender: 'user',
      text,
      language: selectedLanguage,
      timestamp: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isLoading: true,
      isTyping: true,
    }));

    try {
      const response = await api.chat.sendMessage({
        session_id: currentSession,
        text,
        language: selectedLanguage,
        user_context: userContext,
      });

      // Add assistant response
      const assistantMessage = {
        sender: 'assistant',
        text: response.assistant_text,
        language: response.language,
        timestamp: new Date().toISOString(),
        confidence: response.confidence,
        sources: response.sources,
        fallback_required: response.fallback_required,
        book_slot_options: response.book_slot_options,
      };

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        currentSession: response.session_id,
        isLoading: false,
        isTyping: false,
      }));

      return response;
    } catch (error) {
      set({ isLoading: false, isTyping: false });
      toast.error('Failed to send message');
      throw error;
    }
  },

  loadSession: async (sessionId) => {
    set({ isLoading: true });
    try {
      const session = await api.chat.getSession(sessionId);
      set({
        currentSession: sessionId,
        messages: session.messages,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      toast.error('Failed to load chat session');
      throw error;
    }
  },

  loadChatHistory: async () => {
    try {
      const response = await api.chat.getChatHistory();
      set({ 
        sessions: response.sessions,
        filteredSessions: response.sessions 
      });
    } catch (error) {
      toast.error('Failed to load chat history');
    }
  },

  searchChatHistory: (query) => {
    const { sessions } = get();
    const searchQuery = query.toLowerCase().trim();
    
    if (!searchQuery) {
      set({ 
        searchQuery: '',
        filteredSessions: sessions 
      });
      return;
    }

    const filtered = sessions.filter(session => {
      // Search in session messages
      return session.messages.some(message => 
        message.text.toLowerCase().includes(searchQuery)
      );
    });

    set({ 
      searchQuery,
      filteredSessions: filtered 
    });
  },

  clearSearch: () => {
    const { sessions } = get();
    set({ 
      searchQuery: '',
      filteredSessions: sessions 
    });
  },

  submitFeedback: async (sessionId, rating, comments) => {
    try {
      await api.chat.submitFeedback({
        session_id: sessionId,
        rating,
        comments,
      });
      toast.success('Thank you for your feedback!');
    } catch (error) {
      toast.error('Failed to submit feedback');
      throw error;
    }
  },

  clearCurrentSession: () => {
    set({
      currentSession: null,
      messages: [],
    });
  },
}));

// ==================== NOTICES STORE ====================
export const useNoticesStore = create((set) => ({
  notices: [],
  isLoading: false,
  filters: {
    language: null,
    tag: null,
    active_only: true,
  },

  setFilters: (filters) => {
    set((state) => ({
      filters: { ...state.filters, ...filters },
    }));
  },

  loadNotices: async (params = {}) => {
    set({ isLoading: true });
    try {
      // Use public API for notices (accessible to all users)
      const response = await api.public.getNotices(params);
      set({
        notices: response.notices || [],
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      toast.error('Failed to load notices');
    }
  },

  createNotice: async (noticeData) => {
    try {
      const response = await api.notices.createNotice(noticeData);
      set((state) => ({
        notices: [response, ...state.notices],
      }));
      toast.success('Notice created successfully');
      return response;
    } catch (error) {
      throw error;
    }
  },

  updateNotice: async (noticeId, noticeData) => {
    try {
      const response = await api.notices.updateNotice(noticeId, noticeData);
      set((state) => ({
        notices: state.notices.map((notice) =>
          notice.id === noticeId ? response : notice
        ),
      }));
      toast.success('Notice updated successfully');
      return response;
    } catch (error) {
      throw error;
    }
  },

  deleteNotice: async (noticeId) => {
    try {
      await api.notices.deleteNotice(noticeId);
      set((state) => ({
        notices: state.notices.filter((notice) => notice.id !== noticeId),
      }));
      toast.success('Notice deleted successfully');
    } catch (error) {
      throw error;
    }
  },
}));

// ==================== DEADLINES STORE ====================
export const useDeadlinesStore = create((set) => ({
  deadlines: [],
  isLoading: false,

  loadDeadlines: async (params = {}) => {
    set({ isLoading: true });
    try {
      const response = await api.public.getDeadlines(params);
      set({
        deadlines: response.deadlines,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      toast.error('Failed to load deadlines');
    }
  },

  createDeadline: async (deadlineData) => {
    try {
      const response = await api.deadlines.createDeadline(deadlineData);
      set((state) => ({
        deadlines: [response, ...state.deadlines],
      }));
      toast.success('Deadline created successfully');
      return response;
    } catch (error) {
      throw error;
    }
  },

  updateDeadline: async (deadlineId, deadlineData) => {
    try {
      const response = await api.deadlines.updateDeadline(deadlineId, deadlineData);
      set((state) => ({
        deadlines: state.deadlines.map((deadline) =>
          deadline.id === deadlineId ? response : deadline
        ),
      }));
      toast.success('Deadline updated successfully');
      return response;
    } catch (error) {
      throw error;
    }
  },

  deleteDeadline: async (deadlineId) => {
    try {
      await api.deadlines.deleteDeadline(deadlineId);
      set((state) => ({
        deadlines: state.deadlines.filter((deadline) => deadline.id !== deadlineId),
      }));
      toast.success('Deadline deleted successfully');
    } catch (error) {
      throw error;
    }
  },
}));

// ==================== SLOTS STORE ====================
export const useSlotsStore = create((set) => ({
  userSlots: [],
  staffSchedule: [],
  isLoading: false,

  loadUserSlots: async () => {
    set({ isLoading: true });
    try {
      const response = await api.slots.getUserSlots();
      set({
        userSlots: response.slots,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      toast.error('Failed to load your slots');
    }
  },

  loadStaffSchedule: async (params = {}) => {
    set({ isLoading: true });
    try {
      const response = await api.slots.getStaffSchedule(params);
      set({
        staffSchedule: response,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      toast.error('Failed to load staff schedule');
    }
  },

  bookSlot: async (slotData) => {
    try {
      const response = await api.slots.bookSlot(slotData);
      set((state) => ({
        userSlots: [response, ...state.userSlots],
      }));
      toast.success('Slot booked successfully');
      return response;
    } catch (error) {
      throw error;
    }
  },

  cancelSlot: async (slotId) => {
    try {
      await api.slots.cancelSlot(slotId);
      set((state) => ({
        userSlots: state.userSlots.map((slot) =>
          slot.id === slotId ? { ...slot, status: 'cancelled' } : slot
        ),
      }));
      toast.success('Slot cancelled successfully');
    } catch (error) {
      throw error;
    }
  },
}));

// ==================== UI STORE ====================
export const useUIStore = create((set) => ({
  sidebarOpen: false,
  activeTab: 'notices',
  theme: 'light',
  modals: {
    slotBooking: false,
    profile: false,
    feedback: false,
  },

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setTheme: (theme) => set({ theme }),

  openModal: (modalName) =>
    set((state) => ({
      modals: { ...state.modals, [modalName]: true },
    })),

  closeModal: (modalName) =>
    set((state) => ({
      modals: { ...state.modals, [modalName]: false },
    })),

  closeAllModals: () =>
    set((state) => ({
      modals: Object.keys(state.modals).reduce(
        (acc, key) => ({ ...acc, [key]: false }),
        {}
      ),
    })),
}));
