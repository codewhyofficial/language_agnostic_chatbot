import React, { useState, useEffect } from 'react';
import { api } from './api';

const TestConnection = () => {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const addResult = (test, status, message = '') => {
    setResults(prev => [...prev, { test, status, message, timestamp: new Date().toISOString() }]);
  };

  const runTests = async () => {
    setIsLoading(true);
    setResults([]);

    // Test 1: Health Check
    try {
      await api.system.healthCheck();
      addResult('Health Check', 'success', 'Backend server is running');
    } catch (error) {
      addResult('Health Check', 'error', `Backend not accessible: ${error.message}`);
    }

    // Test 2: API Info
    try {
      const info = await api.system.getApiInfo();
      addResult('API Info', 'success', `API version: ${info.version}`);
    } catch (error) {
      addResult('API Info', 'error', `API info failed: ${error.message}`);
    }

    // Test 3: Public Notices
    try {
      const notices = await api.notices.getAll();
      addResult('Public Notices', 'success', `Found ${notices.length} notices`);
    } catch (error) {
      addResult('Public Notices', 'error', `Notices failed: ${error.message}`);
    }

    // Test 4: Public Deadlines
    try {
      const deadlines = await api.deadlines.getAll();
      addResult('Public Deadlines', 'success', `Found ${deadlines.length} deadlines`);
    } catch (error) {
      addResult('Public Deadlines', 'error', `Deadlines failed: ${error.message}`);
    }

    // Test 5: Login Test
    try {
      const response = await api.auth.login({
        email: 'student@demo.com',
        password: 'password'
      });
      addResult('Login Test', 'success', `Logged in as: ${response.user.name}`);
      
      // Test 6: Protected Route
      try {
        const profile = await api.auth.getProfile();
        addResult('Protected Route', 'success', `Profile: ${profile.name} (${profile.role})`);
      } catch (protectedError) {
        addResult('Protected Route', 'error', `Protected route failed: ${protectedError.message}`);
      }
      
    } catch (error) {
      addResult('Login Test', 'error', `Login failed: ${error.message}`);
    }

    setIsLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-50';
      case 'error': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      default: return '⏳';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            🧪 Frontend-Backend Connection Test
          </h1>
          
          <div className="mb-6">
            <button
              onClick={runTests}
              disabled={isLoading}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  Running Tests...
                </>
              ) : (
                'Run Connection Tests'
              )}
            </button>
          </div>

          <div className="space-y-4">
            {results.map((result, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${getStatusColor(result.status)}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{getStatusIcon(result.status)}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold">{result.test}</h3>
                    {result.message && (
                      <p className="text-sm mt-1">{result.message}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(result.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {results.length > 0 && (
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">📋 Next Steps:</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• If all tests pass ✅ - Your system is ready!</li>
                <li>• Try registering a new user or logging in</li>
                <li>• Test the chat functionality</li>
                <li>• Check admin features (if you're an admin)</li>
              </ul>
            </div>
          )}

          {results.some(r => r.status === 'error') && (
            <div className="mt-4 p-4 bg-red-50 rounded-lg">
              <h3 className="font-semibold text-red-800 mb-2">🔧 Troubleshooting:</h3>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• Make sure backend is running: <code>python main.py</code></li>
                <li>• Check backend URL: <code>http://localhost:8000</code></li>
                <li>• Verify .env file has correct settings</li>
                <li>• Check browser console for CORS errors</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestConnection;
