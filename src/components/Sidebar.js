import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useBot } from '../contexts/BotContext';
import { 
  LayoutDashboard, 
  Bot, 
  Settings, 
  Wifi,
  WifiOff
} from 'lucide-react';

const Sidebar = () => {
  const { isConnected, theme } = useBot();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Bot Manager', href: '/bots', icon: Bot },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const getSidebarClasses = () => {
    return theme === 'dark' 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-white border-gray-200 shadow-sm';
  };

  const getNavItemClasses = (isActive) => {
    if (isActive) {
      return theme === 'dark'
        ? 'bg-blue-600 text-white'
        : 'bg-blue-100 text-blue-700';
    }
    return theme === 'dark'
      ? 'text-gray-300 hover:bg-gray-700 hover:text-white'
      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900';
  };

  const getTextClasses = () => {
    return theme === 'dark' ? 'text-white' : 'text-gray-900';
  };

  const getSubtextClasses = () => {
    return theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  };

  return (
    <div className={`w-64 border-r ${getSidebarClasses()}`}>
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">V</span>
          </div>
          <div>
            <h1 className={`text-xl font-bold ${getTextClasses()}`}>VALIS</h1>
            <p className={`text-sm ${getSubtextClasses()}`}>Trading Monitor</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-3 pb-4">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            
            return (
              <li key={item.name}>
                <Link
                  to={item.href}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${getNavItemClasses(isActive)}`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Connection Status */}
      <div className="absolute bottom-6 left-6 right-6">
        <div className={`p-3 rounded-lg border ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <Wifi className="w-4 h-4 text-green-500" />
            ) : (
              <WifiOff className="w-4 h-4 text-red-500" />
            )}
            <span className={`text-sm font-medium ${getTextClasses()}`}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <p className={`text-xs mt-1 ${getSubtextClasses()}`}>
            {isConnected ? 'All systems operational' : 'Check your connection'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar; 