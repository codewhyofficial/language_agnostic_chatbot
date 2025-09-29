// Session management constants
export const SESSION_CONFIG = {
  // Session timeout in milliseconds (60 minutes)
  TIMEOUT_MS: 60 * 60 * 1000,
  
  // Warning time before expiry in milliseconds (5 minutes)
  WARNING_MS: 5 * 60 * 1000,
  
  // Activity tracking throttle in milliseconds (30 seconds)
  ACTIVITY_THROTTLE_MS: 30 * 1000,
  
  // Token check interval in milliseconds (1 minute)
  TOKEN_CHECK_INTERVAL_MS: 60 * 1000,
  
  // Session warning check interval in milliseconds (30 seconds)
  WARNING_CHECK_INTERVAL_MS: 30 * 1000,
};

// Events to track for user activity
export const ACTIVITY_EVENTS = [
  'mousedown',
  'mousemove', 
  'keypress',
  'scroll',
  'touchstart',
  'click',
  'keydown',
  'focus',
  'blur'
];
