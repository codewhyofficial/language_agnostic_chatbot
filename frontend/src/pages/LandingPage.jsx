import { Link } from 'react-router-dom';
import { ChatBubbleLeftRightIcon, GlobeAltIcon, AcademicCapIcon, ClockIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import { useAuthStore } from '../store';

const LandingPage = () => {
  const { isAuthenticated, user } = useAuthStore();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.4, 0.0, 0.2, 1]
      }
    }
  };

  const featureVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.4, 0.0, 0.2, 1]
      }
    }
  };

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
    <motion.div 
      className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <motion.header 
        className="bg-white/80 backdrop-blur-md shadow-soft sticky top-0 z-40"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.4, 0.0, 0.2, 1] }}
      >
        <div className="container-responsive">
          <div className="flex justify-between items-center h-16 lg:h-20">
            <motion.div 
              className="flex items-center space-x-2 lg:space-x-3"
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <motion.div 
                className="bg-gradient-primary p-2 lg:p-3 rounded-lg lg:rounded-xl shadow-glow"
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <ChatBubbleLeftRightIcon className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
              </motion.div>
              <h1 className="text-xl lg:text-2xl xl:text-3xl font-bold text-gray-900">Aarambh</h1>
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {isAuthenticated ? (
                <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
                  <motion.span 
                    className="text-xs sm:text-sm text-gray-600 hidden sm:block"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    Welcome, {user?.name}
                  </motion.span>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link to="/chat">
                      <Button size="sm" className="lg:size-md">
                        <span className="hidden sm:inline">Go to Chat</span>
                        <span className="sm:hidden">Chat</span>
                      </Button>
                    </Link>
                  </motion.div>
                </div>
              ) : (
                <div className="flex space-x-1 sm:space-x-2 lg:space-x-3">
                  <motion.div 
                    className="hidden sm:block"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <Link to="/test">
                      <Button variant="outline" size="sm">🧪 Test</Button>
                    </Link>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link to="/login">
                      <Button variant="outline" size="sm" className="lg:size-md">
                        <span className="hidden sm:inline">Sign In</span>
                        <span className="sm:hidden">Login</span>
                      </Button>
                    </Link>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link to="/register">
                      <Button size="sm" className="lg:size-md">
                        <span className="hidden sm:inline">Get Started</span>
                        <span className="sm:hidden">Sign Up</span>
                      </Button>
                    </Link>
                  </motion.div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <motion.section 
        className="pt-12 sm:pt-16 lg:pt-20 pb-12 sm:pb-16 lg:pb-20"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="container-responsive text-center">
          <div className="max-w-5xl mx-auto">
            <motion.h1 
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-gray-900 mb-4 sm:mb-6 lg:mb-8 leading-tight"
              variants={itemVariants}
            >
              Your Multilingual
              <motion.span 
                className="bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent block sm:inline"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8, duration: 0.6, ease: [0.4, 0.0, 0.2, 1] }}
              >
                {' '}Campus Assistant
              </motion.span>
            </motion.h1>
            
            <motion.p 
              className="text-base sm:text-lg lg:text-xl xl:text-2xl text-gray-600 mb-6 sm:mb-8 lg:mb-12 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              Get instant answers to your campus questions in your preferred language. 
              From fee deadlines to course schedules, Aarambh is here to help 24/7.
            </motion.p>

            <motion.div 
              className="flex flex-col sm:flex-row gap-3 sm:gap-4 lg:gap-6 justify-center items-center mb-8 sm:mb-12 lg:mb-16"
              variants={itemVariants}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Link to={isAuthenticated ? "/chat" : "/register"}>
                  <Button size="lg" className="w-full sm:w-auto text-base sm:text-lg px-6 sm:px-8 lg:px-10 py-3 sm:py-4">
                    {isAuthenticated ? 'Start Chatting' : 'Get Started Free'}
                  </Button>
                </Link>
              </motion.div>
              
              {!isAuthenticated && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Link to="/login">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto text-base sm:text-lg px-6 sm:px-8 lg:px-10 py-3 sm:py-4">
                      Sign In
                    </Button>
                  </Link>
                </motion.div>
              )}
            </motion.div>

            {/* Language Support */}
            <motion.div 
              className="bg-white/60 backdrop-blur-sm rounded-2xl lg:rounded-3xl p-4 sm:p-6 lg:p-8 inline-block max-w-4xl"
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <p className="text-sm sm:text-base font-medium text-gray-700 mb-3 sm:mb-4">Supported Languages:</p>
              <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
                {languages.map((lang, index) => (
                  <motion.span 
                    key={lang.code}
                    className="inline-flex items-center space-x-1 sm:space-x-2 bg-white/80 backdrop-blur-sm px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-medium text-gray-700 shadow-soft hover:shadow-medium transition-all duration-200"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ 
                      delay: 1.2 + index * 0.1, 
                      duration: 0.4,
                      ease: [0.4, 0.0, 0.2, 1]
                    }}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="text-sm sm:text-base">{lang.flag}</span>
                    <span className="hidden xs:inline">{lang.name}</span>
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section 
        className="py-12 sm:py-16 lg:py-20 bg-white/30 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
      >
        <div className="container-responsive">
          <motion.div 
            className="text-center mb-12 sm:mb-16 lg:mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 mb-3 sm:mb-4 lg:mb-6">
              Everything you need for campus life
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Powered by advanced AI and designed for students, by students.
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {features.map((feature, index) => (
              <motion.div 
                key={index}
                className="card card-hover p-4 sm:p-6 lg:p-8 group"
                variants={featureVariants}
                whileHover={{ 
                  y: -8, 
                  scale: 1.02,
                  transition: { type: "spring", stiffness: 300 }
                }}
                whileTap={{ scale: 0.98 }}
              >
                <motion.div 
                  className="text-primary-600 mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-200"
                  whileHover={{ 
                    scale: 1.2, 
                    rotate: 5,
                    transition: { type: "spring", stiffness: 300 }
                  }}
                >
                  {feature.icon}
                </motion.div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section 
        className="py-12 sm:py-16 lg:py-20"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
      >
        <div className="container-responsive text-center">
          <motion.div 
            className="bg-gradient-primary rounded-2xl lg:rounded-3xl p-6 sm:p-8 lg:p-12 xl:p-16 shadow-glow-lg"
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.4, 0.0, 0.2, 1] }}
            whileHover={{ scale: 1.02 }}
          >
            <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-4 sm:mb-6 lg:mb-8">
              Ready to get started?
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-blue-100 mb-6 sm:mb-8 lg:mb-10 max-w-3xl mx-auto leading-relaxed">
              Join thousands of students who are already using Aarambh to stay informed and get help instantly.
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Link to={isAuthenticated ? "/chat" : "/register"}>
                <Button size="lg" className="bg-white text-primary-600 hover:bg-gray-50 text-base sm:text-lg px-6 sm:px-8 lg:px-10 py-3 sm:py-4 shadow-hard hover:shadow-glow transition-all duration-200 text-black hover:text-white">
                  {isAuthenticated ? 'Go to Chat' : 'Start Your Journey'}
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Footer */}
      <motion.footer 
        className="bg-gray-900 text-white py-8 sm:py-12 lg:py-16"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
      >
        <div className="container-responsive">
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-12"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            <motion.div 
              className="text-center sm:text-left"
              variants={itemVariants}
            >
              <div className="flex items-center justify-center sm:justify-start space-x-2 lg:space-x-3 mb-3 sm:mb-4">
                <motion.div 
                  className="bg-gradient-primary p-2 lg:p-3 rounded-lg lg:rounded-xl"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <ChatBubbleLeftRightIcon className="h-4 w-4 lg:h-5 lg:w-5 text-white" />
                </motion.div>
                <h3 className="text-lg lg:text-xl font-bold">Aarambh</h3>
              </div>
              <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
                Your intelligent multilingual campus assistant, powered by AI.
              </p>
            </motion.div>
            
            <motion.div 
              className="text-center sm:text-left"
              variants={itemVariants}
            >
              <h4 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Features</h4>
              <ul className="space-y-2 text-sm sm:text-base text-gray-400">
                <li>Multilingual Chat</li>
                <li>Campus Notices</li>
                <li>Deadline Tracking</li>
                <li>Staff Booking</li>
              </ul>
            </motion.div>
            
            <motion.div 
              className="text-center sm:text-left sm:col-span-2 lg:col-span-1"
              variants={itemVariants}
            >
              <h4 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Support</h4>
              <ul className="space-y-2 text-sm sm:text-base text-gray-400">
                <li>Help Center</li>
                <li>Contact Support</li>
                <li>System Status</li>
                <li>Privacy Policy</li>
              </ul>
            </motion.div>
          </motion.div>
          
          <motion.div 
            className="border-t border-gray-800 mt-6 sm:mt-8 lg:mt-12 pt-6 sm:pt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <p className="text-xs sm:text-sm text-gray-400">
              &copy; 2025 Aarambh. Built for SIH2025. All rights reserved.
            </p>
          </motion.div>
        </div>
      </motion.footer>
    </motion.div>
  );
};

export default LandingPage;
