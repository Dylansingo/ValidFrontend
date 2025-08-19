import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import BotManager from './pages/BotManager';
import Settings from './pages/Settings';
import { BotProvider, useBot } from './contexts/BotContext';
import './App.css';

function AppContent() {
  const { theme, setTheme } = useBot();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Initialize connection status
    setIsConnected(true);

    // Load theme from localStorage once on mount
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
  }, []); // Dependency array changed to empty to prevent infinite re-render

  return (
    <Router>
      <div className={`flex h-screen ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/bots" element={<BotManager />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <BotProvider>
      <AppContent />
    </BotProvider>
  );
}

export default App; 