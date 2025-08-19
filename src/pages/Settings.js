import React, { useState } from 'react';
import { useBot } from '../contexts/BotContext';
import { 
  Save, 
  Monitor, 
  Database, 
  Bell, 
  Shield,
  Sun,
  Moon
} from 'lucide-react';

const Settings = () => {
  const { theme, setTheme, settings, updateSettings } = useBot();
  const [activeTab, setActiveTab] = useState('display');
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    updateSettings(localSettings);
    // Show success message
    alert('Settings saved successfully!');
  };

  const handleInputChange = (key, value) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const tabs = [
    { id: 'display', label: 'Display', icon: Monitor },
    { id: 'connection', label: 'Connection', icon: Database },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-gray-400 mt-2">
            Configure your trading monitor preferences
          </p>
        </div>
        <button
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Save className="w-5 h-5" />
          <span>Save Settings</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-700">
        <nav className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-500'
                    : 'border-transparent text-gray-400 hover:text-gray-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        {activeTab === 'display' && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-white">Display Preferences</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Theme
                </label>
                <div className="flex space-x-4">
                  <button
                    onClick={() => setTheme('light')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                      theme === 'light'
                        ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                        : 'border-gray-600 text-gray-400 hover:border-gray-500'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    <span>Light</span>
                  </button>
                  <button
                    onClick={() => setTheme('dark')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                        : 'border-gray-600 text-gray-400 hover:border-gray-500'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Refresh Interval (seconds)
                </label>
                <input
                  type="number"
                  value={localSettings.refreshInterval}
                  onChange={(e) => handleInputChange('refreshInterval', parseInt(e.target.value))}
                  className="w-32 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  min="1"
                  max="60"
                />
                <p className="text-sm text-gray-400 mt-1">
                  How often to refresh bot data
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'connection' && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-white">Connection Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Connection Timeout (seconds)
                </label>
                <input
                  type="number"
                  value={localSettings.connectionTimeout}
                  onChange={(e) => handleInputChange('connectionTimeout', parseInt(e.target.value))}
                  className="w-32 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  min="5"
                  max="120"
                />
                <p className="text-sm text-gray-400 mt-1">
                  Maximum time to wait for bot connection
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Retry Attempts
                </label>
                <input
                  type="number"
                  value={localSettings.retryAttempts}
                  onChange={(e) => handleInputChange('retryAttempts', parseInt(e.target.value))}
                  className="w-32 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  min="1"
                  max="10"
                />
                <p className="text-sm text-gray-400 mt-1">
                  Number of times to retry failed connections
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Auto-Connect
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="autoConnect"
                    checked={localSettings.autoConnect}
                    onChange={(e) => handleInputChange('autoConnect', e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
                  />
                  <label htmlFor="autoConnect" className="text-sm text-gray-300">
                    Automatically connect to bots when added
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-white">Notification Preferences</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Show Notifications
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="showNotifications"
                    checked={localSettings.showNotifications}
                    onChange={(e) => handleInputChange('showNotifications', e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
                  />
                  <label htmlFor="showNotifications" className="text-sm text-gray-300">
                    Enable desktop notifications for bot events
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-white">Security Settings</h3>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-400">
                  Security settings will be available in future updates.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings; 