import { useEffect, useRef } from 'react';
import { useAuthStore } from '../store';
import { SESSION_CONFIG, ACTIVITY_EVENTS } from '../constants/session';

/**
 * Hook to manage user session and activity tracking
 * Automatically logs out user after session expiry
 */
export const useSessionManager = () => {
  const { 
    isAuthenticated, 
    updateActivity, 
    checkTokenExpiry, 
    handleSessionExpiry,
    setupSessionTimeout 
  } = useAuthStore();
  
  const activityTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Set up activity tracking
    const trackActivity = () => {
      updateActivity();
    };

    // Add event listeners with throttling
    let lastActivity = 0;
    const throttledActivity = () => {
      const now = Date.now();
      if (now - lastActivity > SESSION_CONFIG.ACTIVITY_THROTTLE_MS) {
        lastActivity = now;
        trackActivity();
      }
    };

    ACTIVITY_EVENTS.forEach(event => {
      document.addEventListener(event, throttledActivity, true);
    });

    // Set up periodic token check
    const tokenCheckInterval = setInterval(() => {
      if (isAuthenticated && !checkTokenExpiry()) {
        handleSessionExpiry();
      }
    }, SESSION_CONFIG.TOKEN_CHECK_INTERVAL_MS);

    // Set up session timeout on mount
    setupSessionTimeout();

    // Cleanup
    return () => {
      ACTIVITY_EVENTS.forEach(event => {
        document.removeEventListener(event, throttledActivity, true);
      });
      clearInterval(tokenCheckInterval);
      if (activityTimeoutRef.current) {
        clearTimeout(activityTimeoutRef.current);
      }
    };
  }, [isAuthenticated, updateActivity, checkTokenExpiry, handleSessionExpiry, setupSessionTimeout]);

  return {
    isAuthenticated,
    checkTokenExpiry
  };
};
