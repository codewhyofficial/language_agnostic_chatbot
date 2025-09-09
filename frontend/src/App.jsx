import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import ItemManager from './ItemManager'

function App() {
  const [count, setCount] = useState(0)
  const [currentView, setCurrentView] = useState('demo')

  const renderContent = () => {
    if (currentView === 'demo') {
      return (
        <div className="text-center p-8 max-w-md w-full mx-auto">
          <div className="flex justify-center space-x-8 mb-8">
            <a href="https://vite.dev" target="_blank" className="hover:opacity-75 transition-opacity">
              <img src={viteLogo} className="h-16 w-16" alt="Vite logo" />
            </a>
            <a href="https://react.dev" target="_blank" className="hover:opacity-75 transition-opacity">
              <img src={reactLogo} className="h-16 w-16 animate-spin slow" alt="React logo" />
            </a>
          </div>
          
          <h1 className="text-4xl font-bold text-gray-800 mb-8">
            Vite + React + Tailwind
          </h1>
          
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <button 
              onClick={() => setCount((count) => count + 1)}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
            >
              Count is {count}
            </button>
            <p className="text-gray-600 mt-4">
              Edit <code className="bg-gray-100 px-2 py-1 rounded text-sm">src/App.jsx</code> and save to test HMR
            </p>
          </div>
          
          <p className="text-gray-500 text-sm mb-6">
            Click on the Vite and React logos to learn more
          </p>
        </div>
      )
    }
    
    return <ItemManager />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-gray-800">SIH2025 Project</h1>
            <div className="flex space-x-4">
              <button
                onClick={() => setCurrentView('demo')}
                className={`px-4 py-2 rounded-md transition-colors ${
                  currentView === 'demo' 
                    ? 'bg-blue-500 text-white' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Demo
              </button>
              <button
                onClick={() => setCurrentView('api')}
                className={`px-4 py-2 rounded-md transition-colors ${
                  currentView === 'api' 
                    ? 'bg-blue-500 text-white' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Full-Stack Demo
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="py-8">
        {renderContent()}
      </main>
    </div>
  )
}

export default App
