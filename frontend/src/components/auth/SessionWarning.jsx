import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store';
import { SESSION_CONFIG } from '../../constants/session';
import Button from '../ui/Button';

const SessionWarning = () => {
  const { isAuthenticated, lastActivity, updateActivity } = useAuthStore();
  const [showWarning, setShowWarning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setShowWarning(false);
      return;
    }

    // Check periodically if session is about to expire
    const checkInterval = setInterval(() => {
      if (!lastActivity) return;

      const now = new Date();
      const timeSinceActivity = now.getTime() - lastActivity.getTime();
      const sessionDuration = SESSION_CONFIG.TIMEOUT_MS;
      const warningTime = SESSION_CONFIG.WARNING_MS;

      const timeUntilExpiry = sessionDuration - timeSinceActivity;

      if (timeUntilExpiry <= warningTime && timeUntilExpiry > 0) {
        setShowWarning(true);
        setTimeLeft(Math.ceil(timeUntilExpiry / 1000 / 60)); // minutes
      } else if (timeUntilExpiry <= 0) {
        // Session expired
        setShowWarning(false);
      } else {
        setShowWarning(false);
      }
    }, SESSION_CONFIG.WARNING_CHECK_INTERVAL_MS);

    return () => clearInterval(checkInterval);
  }, [isAuthenticated, lastActivity]);

  const handleExtendSession = () => {
    updateActivity();
    setShowWarning(false);
  };

  const handleLogout = () => {
    useAuthStore.getState().logout();
  };

  if (!showWarning) return null;

  return (
    <div className="fixed top-4 right-4 z-50 bg-yellow-50 border border-yellow-200 rounded-lg shadow-lg p-4 max-w-sm">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.726-1.36 3.491 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-yellow-800">
            Session Expiring Soon
          </h3>
          <div className="mt-1 text-sm text-yellow-700">
            <p>
              Your session will expire in {timeLeft} minute{timeLeft !== 1 ? 's' : ''}. 
              Click "Extend Session" to stay logged in.
            </p>
          </div>
          <div className="mt-3 flex space-x-2">
            <Button
              size="sm"
              onClick={handleExtendSession}
              className="bg-yellow-600 hover:bg-yellow-700 text-white"
            >
              Extend Session
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleLogout}
              className="border-yellow-300 text-yellow-800 hover:bg-yellow-100"
            >
              Logout
            </Button>
          </div>
        </div>
        <div className="ml-4 flex-shrink-0">
          <button
            onClick={() => setShowWarning(false)}
            className="text-yellow-400 hover:text-yellow-600"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionWarning;
