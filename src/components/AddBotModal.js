import React, { useState, useEffect } from 'react';
import { X, RefreshCw } from 'lucide-react';
import { useBot } from '../contexts/BotContext';
import BotConnectionService from '../services/BotConnectionService';

const AddBotModal = ({ isOpen, onClose, onAdd }) => {
  const { theme } = useBot();
  const [formData, setFormData] = useState({
    name: '',
    host: 'localhost',
    port: '5001',
    protocol: 'ws'
  });
  const [availablePorts, setAvailablePorts] = useState([]);
  const [isCheckingPorts, setIsCheckingPorts] = useState(false);
  const [portError, setPortError] = useState('');

  // Check for available ports when host changes
  useEffect(() => {
    // Don't automatically check ports on host change - this was causing too many connection attempts
    // Only check when user explicitly requests it
  }, [formData.host]);

  // Check if the current port is available
  useEffect(() => {
    // Only check port availability when the port field changes and has a value
    if (formData.host && formData.port && formData.port.trim()) {
      // Debounce the port check to avoid excessive checking
      const timeoutId = setTimeout(() => {
        checkPortAvailability();
      }, 500);
      
      return () => clearTimeout(timeoutId);
    }
  }, [formData.host, formData.port]);

  const checkAvailablePorts = async () => {
    setIsCheckingPorts(true);
    try {
      const ports = await BotConnectionService.getAvailablePorts(formData.host, 5000, 5010);
      setAvailablePorts(ports);
    } catch (error) {
      console.error('Error checking available ports:', error);
      setAvailablePorts([]); // Set empty array on error
    } finally {
      setIsCheckingPorts(false);
    }
  };

  const checkPortAvailability = async () => {
    try {
      const portCheck = await BotConnectionService.isPortAvailableForBot(formData.host, parseInt(formData.port));
      
      if (portCheck.available) {
        if (portCheck.warning) {
          setPortError(`⚠️ ${portCheck.reason}`);
        } else {
          setPortError(''); // Port is available
        }
      } else {
        setPortError(portCheck.reason);
      }
    } catch (error) {
      setPortError('Unable to check port availability');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear port error when host or port changes
    if (name === 'host' || name === 'port') {
      setPortError('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate port availability before submitting
    if (portError && !portError.includes('⚠️')) {
      alert('Please fix port issues before adding the bot');
      return;
    }
    
    if (formData.name.trim() && formData.port.trim()) {
      onAdd({
        ...formData,
        port: parseInt(formData.port, 10)
      });
      setFormData({
        name: '',
        host: 'localhost',
        port: '5000',
        protocol: 'ws'
      });
      setPortError('');
      setAvailablePorts([]);
      onClose();
    }
  };

  // Cleanup when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPortError('');
      setAvailablePorts([]);
      setIsCheckingPorts(false);
    }
  }, [isOpen]);

  const suggestPort = () => {
    if (availablePorts.length > 0) {
      setFormData(prev => ({
        ...prev,
        port: availablePorts[0].toString()
      }));
    }
  };

  if (!isOpen) return null;

  const getModalClasses = () => {
    return theme === 'dark' 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-white border-gray-200 shadow-lg';
  };

  const getInputClasses = () => {
    return theme === 'dark'
      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500';
  };

  const getTextClasses = () => {
    return theme === 'dark' ? 'text-white' : 'text-gray-900';
  };

  const getSubtextClasses = () => {
    return theme === 'dark' ? 'text-gray-300' : 'text-gray-600';
  };

  const getBorderClasses = () => {
    return theme === 'dark' ? 'border-gray-600' : 'border-gray-300';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`rounded-lg p-6 w-full max-w-md mx-4 border ${getModalClasses()}`}>
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-xl font-semibold ${getTextClasses()}`}>Add Bot Monitor</h2>
          <button
            onClick={onClose}
            className={`text-gray-400 hover:text-gray-600 transition-colors ${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-800'}`}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${getSubtextClasses()}`}>
              Bot Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
              placeholder="My Trading Bot"
              required
            />
          </div>

          {/* Connection Settings */}
          <div className={`border-t pt-4 ${getBorderClasses()}`}>
            <h4 className={`text-sm font-medium mb-3 ${getSubtextClasses()}`}>Connection Settings</h4>
            
            {/* Bot Setup Information */}
            <div className={`mb-4 p-3 rounded-lg border ${theme === 'dark' ? 'bg-blue-900/20 border-blue-700/30' : 'bg-blue-50 border-blue-200'}`}>
              <div className="flex items-start space-x-2">
                <div className={`text-blue-500 mt-0.5 ${theme === 'dark' ? 'text-blue-400' : ''}`}>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="text-sm">
                  <p className={`font-medium ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
                    Need a Python Bot?
                  </p>
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                    Download the Python bot template from the repository and run it locally. 
                    The default port is 5001, but you can use any available port.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${getSubtextClasses()}`}>Protocol</label>
                <select
                  name="protocol"
                  value={formData.protocol}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
                >
                  <option value="ws">WebSocket</option>
                  <option value="wss">WebSocket (SSL)</option>
                  <option value="http">HTTP</option>
                  <option value="https">HTTP (SSL)</option>
                </select>
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${getSubtextClasses()}`}>Host</label>
                <input
                  type="text"
                  name="host"
                  value={formData.host}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
                  placeholder="localhost"
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${getSubtextClasses()}`}>Port</label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    name="port"
                    value={formData.port}
                    onChange={handleInputChange}
                    className={`flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      portError ? 'border-red-500' : getInputClasses()
                    }`}
                    placeholder="5000"
                    min="1"
                    max="65535"
                    required
                  />
                  <button
                    type="button"
                    onClick={checkAvailablePorts}
                    disabled={isCheckingPorts}
                    className={`px-3 py-2 border rounded-lg transition-colors ${
                      theme === 'dark' 
                        ? 'border-gray-600 text-gray-300 hover:text-white hover:border-gray-500' 
                        : 'border-gray-300 text-gray-600 hover:text-gray-800 hover:border-gray-400'
                    }`}
                    title="Check available ports"
                  >
                    <RefreshCw className={`w-4 h-4 ${isCheckingPorts ? 'animate-spin' : ''}`} />
                  </button>
                </div>
                {portError && (
                  <p className="text-red-500 text-sm mt-1">{portError}</p>
                )}
                {availablePorts.length > 0 && (
                  <div className="mt-2">
                    <p className={`text-xs ${getSubtextClasses()}`}>
                      Available ports: {availablePorts.join(', ')}
                    </p>
                    <button
                      type="button"
                      onClick={suggestPort}
                      className="text-xs text-blue-500 hover:text-blue-600 mt-1"
                    >
                      Use first available port
                    </button>
                  </div>
                )}
                <p className={`text-xs mt-1 ${getSubtextClasses()}`}>
                  💡 Click the refresh button to check for available ports
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 transition-colors ${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Add Monitor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBotModal; 