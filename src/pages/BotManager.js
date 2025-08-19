import React, { useState, useEffect } from 'react';
import { useBot } from '../contexts/BotContext';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  Play,
  Pause,
  Square,
  Trash2,
  Edit,
  Eye,
  Wifi,
  WifiOff,
  RefreshCw,
  Upload
} from 'lucide-react';
import AddBotModal from '../components/AddBotModal';
import BotIntegrationModal from '../components/BotIntegrationModal';
import BotConnectionService from '../services/BotConnectionService';

const BotManager = () => {
  const { bots, removeBot, updateBot, addBot, theme } = useBot();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showIntegrationModal, setShowIntegrationModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBot, setSelectedBot] = useState(null);
  const [quickPort, setQuickPort] = useState('5001');
  const [connections, setConnections] = useState([]);
  const [reservedPorts, setReservedPorts] = useState([]);

  // Load connection information
  useEffect(() => {
    const updateConnectionInfo = () => {
      setConnections(BotConnectionService.getAllConnections());
      setReservedPorts(BotConnectionService.getReservedPorts());
    };

    // Update immediately
    updateConnectionInfo();

    // Update every 5 seconds
    const interval = setInterval(updateConnectionInfo, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredBots = bots.filter(bot => {
    const matchesSearch = bot.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bot.strategy?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || bot.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (botId, newStatus) => {
    updateBot(botId, { status: newStatus });
  };

  const handleDeleteBot = (botId) => {
    if (window.confirm('Are you sure you want to delete this bot?')) {
      removeBot(botId);
    }
  };

  const handleQuickConnect = async () => {
    const portNum = parseInt(quickPort, 10);
    if (Number.isNaN(portNum)) return;
    await addBot({ name: `Local Bot :${portNum}`, strategy: 'unknown', capital: 0, host: 'localhost', port: portNum, protocol: 'ws' });
    setQuickPort('');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'running':
        return 'text-green-500 bg-green-500/10';
      case 'paused':
        return 'text-yellow-500 bg-yellow-500/10';
      case 'stopped':
        return 'text-red-500 bg-red-500/10';
      default:
        return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getCardClasses = () => {
    return theme === 'dark' 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-white border-gray-200 shadow-sm';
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
    return theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className={`text-3xl font-bold ${getTextClasses()}`}>Bot Manager</h1>
          <p className={`mt-2 ${getSubtextClasses()}`}>
            Manage and monitor your trading bots
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {/* Quick connect by port */}
          <div className={`flex items-center space-x-2 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg px-3 py-2 shadow-sm`}>
            <span className={`text-sm ${getSubtextClasses()}`}>localhost:</span>
            <input
              type="number"
              value={quickPort}
              onChange={(e) => setQuickPort(e.target.value)}
              placeholder="5001"
              className={`w-24 bg-transparent outline-none ${getTextClasses()}`}
            />
            <button
              onClick={handleQuickConnect}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm"
            >
              Connect
            </button>
          </div>

          <button
            onClick={() => setShowIntegrationModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Upload className="w-5 h-5" />
            <span>Integrate Bot</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Add Bot</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className={`rounded-lg p-4 border ${getCardClasses()}`}>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${getSubtextClasses()} w-5 h-5`} />
              <input
                type="text"
                placeholder="Search bots..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className={`${getSubtextClasses()} w-5 h-5`} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
            >
              <option value="all">All Status</option>
              <option value="running">Running</option>
              <option value="paused">Paused</option>
              <option value="stopped">Stopped</option>
            </select>
          </div>
        </div>
      </div>

      {/* Connection Management */}
      <div className={`rounded-lg border ${getCardClasses()}`}>
        <div className="px-4 py-3 border-b border-gray-600">
          <div className="flex justify-between items-center">
            <div>
              <h3 className={`text-lg font-medium ${getTextClasses()}`}>Connection Management</h3>
              <p className={`text-sm ${getSubtextClasses()}`}>Monitor active connections and port usage</p>
            </div>
            <button
              onClick={() => {
                setConnections(BotConnectionService.getAllConnections());
                setReservedPorts(BotConnectionService.getReservedPorts());
              }}
              className={`p-2 rounded-lg border transition-colors ${
                theme === 'dark' 
                  ? 'border-gray-600 text-gray-300 hover:text-white hover:border-gray-500' 
                  : 'border-gray-300 text-gray-600 hover:text-gray-800 hover:border-gray-400'
              }`}
              title="Refresh connections"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Active Connections */}
            <div>
              <h4 className={`text-sm font-medium mb-3 ${getTextClasses()}`}>Active Connections</h4>
              <div className="space-y-2">
                {connections.length === 0 ? (
                  <p className={`text-sm ${getSubtextClasses()}`}>No active connections</p>
                ) : (
                  connections.map((conn) => (
                    <div key={conn.id} className={`p-3 rounded-lg border ${
                      conn.status === 'connected' ? 'border-green-500/20 bg-green-500/5' :
                      conn.status === 'reconnecting' ? 'border-orange-500/20 bg-orange-500/5' :
                      'border-red-500/20 bg-red-500/5'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`text-sm font-medium ${getTextClasses()}`}>
                            {conn.botConfig?.name || `Bot ${conn.id}`}
                          </p>
                          <p className={`text-xs ${getSubtextClasses()}`}>
                            {conn.botConfig?.host}:{conn.botConfig?.port} ({conn.type})
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            conn.status === 'connected' ? 'bg-green-500/20 text-green-400' :
                            conn.status === 'reconnecting' ? 'bg-orange-500/20 text-orange-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>
                            {conn.status}
                          </span>
                          {conn.status === 'reconnecting' && (
                            <RefreshCw className="w-4 h-4 text-orange-400 animate-spin" />
                          )}
                        </div>
                      </div>
                      {conn.reconnectAttempts > 0 && (
                        <p className={`text-xs mt-2 ${getSubtextClasses()}`}>
                          Reconnection attempts: {conn.reconnectAttempts}/{BotConnectionService.maxRetries}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Port Usage */}
            <div>
              <h4 className={`text-sm font-medium mb-3 ${getTextClasses()}`}>Port Usage</h4>
              <div className="space-y-2">
                {reservedPorts.length === 0 ? (
                  <p className={`text-sm ${getSubtextClasses()}`}>No ports reserved</p>
                ) : (
                  reservedPorts.map((portKey, index) => (
                    <div key={index} className={`p-3 rounded-lg border border-blue-500/20 bg-blue-500/5`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`text-sm font-medium ${getTextClasses()}`}>
                            Port {portKey.split(':')[1]}
                          </p>
                          <p className={`text-xs ${getSubtextClasses()}`}>
                            Host: {portKey.split(':')[0]}
                          </p>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Wifi className="w-4 h-4 text-blue-400" />
                          <span className="text-xs text-blue-400">Reserved</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bots Table */}
      <div className={`rounded-lg border overflow-hidden ${getCardClasses()}`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bot
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Connection
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Update
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${theme === 'dark' ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {filteredBots.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                    No bots found. {bots.length === 0 && 'Add your first bot to get started.'}
                  </td>
                </tr>
              ) : (
                filteredBots.map((bot) => (
                  <tr key={bot.id} className={`hover:${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} transition-colors`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className={`text-sm font-medium ${getTextClasses()}`}>{bot.name}</div>
                        <div className={`text-xs ${getSubtextClasses()}`}>{bot.host}:{bot.port}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(bot.status)}`}>
                        {bot.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="space-y-1">
                        <span className={`px-2 py-1 rounded-md ${
                          bot.connectionStatus === 'connected' ? 'bg-green-500/10 text-green-400' : 
                          bot.connectionStatus === 'connecting' ? 'bg-yellow-500/10 text-yellow-400' : 
                          bot.connectionStatus === 'reconnecting' ? 'bg-orange-500/10 text-orange-400' :
                          'bg-red-500/10 text-red-400'
                        }`}>
                          {bot.connectionStatus || 'disconnected'}
                        </span>
                        {bot.connectionError && (
                          <div className="text-xs text-red-400 bg-red-500/10 px-2 py-1 rounded">
                            {bot.connectionError}
                          </div>
                        )}
                        {bot.connectionStatus === 'reconnecting' && (
                          <div className="text-xs text-orange-400 bg-orange-500/10 px-2 py-1 rounded">
                            Attempting to reconnect...
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {new Date(bot.lastUpdate).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {bot.status === 'running' ? (
                          <button
                            onClick={() => handleStatusChange(bot.id, 'paused')}
                            className="text-yellow-500 hover:text-yellow-400 p-1 rounded hover:bg-yellow-500/10"
                            title="Pause Bot"
                          >
                            <Pause className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(bot.id, 'running')}
                            className="text-green-500 hover:text-green-400 p-1 rounded hover:bg-green-500/10"
                            title="Start Bot"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleStatusChange(bot.id, 'stopped')}
                          className="text-red-500 hover:text-red-400 p-1 rounded hover:bg-red-500/10"
                          title="Stop Bot"
                        >
                          <Square className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => setSelectedBot(bot)}
                          className="text-blue-500 hover:text-blue-400 p-1 rounded hover:bg-blue-500/10"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDeleteBot(bot.id)}
                          className="text-red-500 hover:text-red-400 p-1 rounded hover:bg-red-500/10"
                          title="Delete Bot"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Bot Modal */}
      <AddBotModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addBot}
      />

      {/* Bot Integration Modal */}
      <BotIntegrationModal
        isOpen={showIntegrationModal}
        onClose={() => setShowIntegrationModal(false)}
        onAdd={addBot}
      />
    </div>
  );
};

export default BotManager; 