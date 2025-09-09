import { Link } from 'react-router-dom';
import { ChatBubbleLeftRightIcon, GlobeAltIcon, AcademicCapIcon, ClockIcon } from '@heroicons/react/24/outline';
import Button from '../components/ui/Button';
import { useAuthStore } from '../store';

const LandingPage = () => {
  const { isAuthenticated, user } = useAuthStore();

  const features = [
    {
      icon: <ChatBubbleLeftRightIcon className="h-8 w-8" />,
      title: 'AI-Powered Chat',
      description: 'Get instant answers to your questions using advanced AI technology with Gemini LLM integration.'
    },
    {
      icon: <GlobeAltIcon className="h-8 w-8" />,
      title: 'Multilingual Support',
      description: 'Chat in your preferred language: English, Hindi, Marwari, Mewari, or Shekhawati.'
    },
    {
      icon: <AcademicCapIcon className="h-8 w-8" />,
      title: 'Campus Information',
      description: 'Access notices, deadlines, fee information, and academic schedules in one place.'
    },
    {
      icon: <ClockIcon className="h-8 w-8" />,
      title: '24/7 Availability',
      description: 'Get help anytime, anywhere. Book slots with staff when you need human assistance.'
    }
  ];

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
    { code: 'mrw', name: 'मारवाड़ी', flag: '🕌' },
    { code: 'mew', name: 'मेवाड़ी', flag: '🏰' },
    { code: 'shk', name: 'शेखावटी', flag: '🎨' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <ChatBubbleLeftRightIcon className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">CampusBot</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600">
                    Welcome, {user?.name}
                  </span>
                  <Link to="/chat">
                    <Button>Go to Chat</Button>
                  </Link>
                </div>
              ) : (
                <div className="flex space-x-3">
                  <Link to="/test">
                    <Button variant="outline" size="sm">🧪 Test</Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="outline">Sign In</Button>
                  </Link>
                  <Link to="/register">
                    <Button>Get Started</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Your Multilingual
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {' '}Campus Assistant
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Get instant answers to your campus questions in your preferred language. 
              From fee deadlines to course schedules, CampusBot is here to help 24/7.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Link to={isAuthenticated ? "/chat" : "/register"}>
                <Button size="xl" className="text-lg px-8">
                  {isAuthenticated ? 'Start Chatting' : 'Get Started Free'}
                </Button>
              </Link>
              
              {!isAuthenticated && (
                <Link to="/login">
                  <Button variant="outline" size="xl" className="text-lg px-8">
                    Sign In
                  </Button>
                </Link>
              )}
            </div>

            {/* Language Support */}
            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 inline-block">
              <p className="text-sm font-medium text-gray-700 mb-3">Supported Languages:</p>
              <div className="flex flex-wrap gap-3 justify-center">
                {languages.map((lang) => (
                  <span 
                    key={lang.code}
                    className="inline-flex items-center space-x-2 bg-white px-3 py-1.5 rounded-full text-sm font-medium text-gray-700 shadow-sm"
                  >
                    <span className="text-lg">{lang.flag}</span>
                    <span>{lang.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything you need for campus life
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powered by advanced AI and designed for students, by students.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="text-blue-600 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to get started?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of students who are already using CampusBot to stay informed and get help instantly.
            </p>
            <Link to={isAuthenticated ? "/chat" : "/register"}>
              <Button size="xl" className="bg-white text-blue-600 hover:bg-gray-50 text-lg px-8">
                {isAuthenticated ? 'Go to Chat' : 'Start Your Journey'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                  <ChatBubbleLeftRightIcon className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-xl font-bold">CampusBot</h3>
              </div>
              <p className="text-gray-400">
                Your intelligent multilingual campus assistant, powered by AI.
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Multilingual Chat</li>
                <li>Campus Notices</li>
                <li>Deadline Tracking</li>
                <li>Staff Booking</li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Help Center</li>
                <li>Contact Support</li>
                <li>System Status</li>
                <li>Privacy Policy</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 CampusBot. Built for SIH2025. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
