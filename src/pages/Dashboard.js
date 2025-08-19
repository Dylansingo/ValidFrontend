import React, { useState } from 'react';
import { useBot } from '../contexts/BotContext';
import { TrendingUp, TrendingDown, DollarSign, Activity, Bot, Eye, BarChart3 } from 'lucide-react';
import PerformanceChart from '../components/PerformanceChart';
import TradesWindow from '../components/TradesWindow';

const Dashboard = () => {
  const { bots, theme } = useBot();
  const [selectedBotId, setSelectedBotId] = useState('all');
  const [showTrades, setShowTrades] = useState(false);

  const selectedBot = selectedBotId === 'all' ? null : bots.find(bot => bot.id === selectedBotId);
  
  // Real bot data - only from connected bots
  const connectedBots = bots.filter(bot => bot.connectionStatus === 'connected');
  
  // Collective totals (only from connected bots)
  const totalCapital = connectedBots.reduce((sum, bot) => sum + (bot.data?.capital || 0), 0);
  const totalPnL = connectedBots.reduce((sum, bot) => sum + (bot.data?.pnl || 0), 0);
  const activeBots = connectedBots.filter(bot => bot.status === 'running').length;
  const totalTrades = connectedBots.reduce((sum, bot) => sum + (bot.trades?.length || 0), 0);

  // Individual bot data
  const botCapital = selectedBot?.data?.capital || 0;
  const botPnL = selectedBot?.data?.pnl || 0;
  const botTrades = selectedBot?.trades?.length || 0;
  const botStatus = selectedBot?.status || 'unknown';

  const getMetricCardClasses = () => {
    return theme === 'dark' 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-white border-gray-200 shadow-sm';
  };

  const getMetricValueClasses = () => {
    return theme === 'dark' ? 'text-white' : 'text-gray-900';
  };

  const getMetricLabelClasses = () => {
    return theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  };

  const getMetricIconClasses = () => {
    return theme === 'dark' ? 'text-blue-400' : 'text-blue-600';
  };

  const getSelectClasses = () => {
    return theme === 'dark'
      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header with Bot Selector and Trades Button */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Dashboard
          </h1>
          <p className={`mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {selectedBot ? `Monitoring ${selectedBot.name}` : `Monitor ${connectedBots.length} connected bot${connectedBots.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Trades Button */}
          <button
            onClick={() => setShowTrades(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <BarChart3 className="w-5 h-5" />
            <span>View Trades</span>
          </button>

          <label className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Select Bot:
          </label>
          <select
            value={selectedBotId}
            onChange={(e) => setSelectedBotId(e.target.value)}
            className={`px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getSelectClasses()}`}
          >
            <option value="all">All Bots (Collective)</option>
            {connectedBots.map((bot) => (
              <option key={bot.id} value={bot.id}>
                {bot.name} ({bot.host}:{bot.port})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Capital */}
        <div className={`p-6 rounded-lg border ${getMetricCardClasses()}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium ${getMetricLabelClasses()}`}>
                {selectedBot ? 'Bot Capital' : 'Total Capital'}
              </p>
              <p className={`text-2xl font-bold ${getMetricValueClasses()}`}>
                ${(selectedBot ? botCapital : totalCapital).toLocaleString()}
              </p>
            </div>
            <div className={`p-3 rounded-full ${theme === 'dark' ? 'bg-blue-500/10' : 'bg-blue-100'}`}>
              <DollarSign className={`w-6 h-6 ${getMetricIconClasses()}`} />
            </div>
          </div>
        </div>

        {/* P&L */}
        <div className={`p-6 rounded-lg border ${getMetricCardClasses()}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium ${getMetricLabelClasses()}`}>
                {selectedBot ? 'Bot P&L' : 'Total P&L'}
              </p>
              <p className={`text-2xl font-bold ${(selectedBot ? botPnL : totalPnL) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${(selectedBot ? botPnL : totalPnL).toLocaleString()}
              </p>
            </div>
            <div className={`p-3 rounded-full ${(selectedBot ? botPnL : totalPnL) >= 0 ? (theme === 'dark' ? 'bg-green-500/10' : 'bg-green-100') : (theme === 'dark' ? 'bg-red-500/10' : 'bg-red-100')}`}>
              {(selectedBot ? botPnL : totalPnL) >= 0 ? (
                <TrendingUp className="w-6 h-6 text-green-600" />
              ) : (
                <TrendingDown className="w-6 h-6 text-red-600" />
              )}
            </div>
          </div>
        </div>

        {/* Status/Active Bots */}
        <div className={`p-6 rounded-lg border ${getMetricCardClasses()}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium ${getMetricLabelClasses()}`}>
                {selectedBot ? 'Bot Status' : 'Active Bots'}
              </p>
              <p className={`text-2xl font-bold ${getMetricValueClasses()}`}>
                {selectedBot ? botStatus : activeBots}
              </p>
            </div>
            <div className={`p-3 rounded-full ${theme === 'dark' ? 'bg-green-500/10' : 'bg-green-100'}`}>
              {selectedBot ? (
                <Bot className="w-6 h-6 text-green-600" />
              ) : (
                <Activity className="w-6 h-6 text-green-600" />
              )}
            </div>
          </div>
        </div>

        {/* Trades */}
        <div className={`p-6 rounded-lg border ${getMetricCardClasses()}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium ${getMetricLabelClasses()}`}>
                {selectedBot ? 'Bot Trades' : 'Total Trades'}
              </p>
              <p className={`text-2xl font-bold ${getMetricValueClasses()}`}>
                {selectedBot ? botTrades : totalTrades}
              </p>
            </div>
            <div className={`p-3 rounded-full ${theme === 'dark' ? 'bg-purple-500/10' : 'bg-purple-100'}`}>
              <Activity className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Performance Chart */}
      <div className={`p-6 rounded-lg border ${getMetricCardClasses()}`}>
        <h3 className={`text-lg font-medium mb-4 ${getMetricValueClasses()}`}>
          {selectedBot ? `${selectedBot.name} Performance` : 'Performance Overview'}
        </h3>
        <PerformanceChart 
          botId={selectedBotId} 
          bots={connectedBots}
          selectedBot={selectedBot}
        />
      </div>

      {/* Bot Details or Recent Activity */}
      {selectedBot ? (
        <div className={`p-6 rounded-lg border ${getMetricCardClasses()}`}>
          <h3 className={`text-lg font-medium mb-4 ${getMetricValueClasses()}`}>Bot Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className={`font-medium mb-2 ${getMetricLabelClasses()}`}>Connection Info</h4>
              <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <p className={`text-sm ${getMetricValueClasses()}`}>
                  <span className={getMetricLabelClasses()}>Host:</span> {selectedBot.host}
                </p>
                <p className={`text-sm ${getMetricValueClasses()}`}>
                  <span className={getMetricLabelClasses()}>Port:</span> {selectedBot.port}
                </p>
                <p className={`text-sm ${getMetricValueClasses()}`}>
                  <span className={getMetricLabelClasses()}>Protocol:</span> {selectedBot.protocol}
                </p>
                <p className={`text-sm ${getMetricValueClasses()}`}>
                  <span className={getMetricLabelClasses()}>Status:</span> 
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs ${selectedBot.connectionStatus === 'connected' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {selectedBot.connectionStatus || 'disconnected'}
                  </span>
                </p>
              </div>
            </div>
            <div>
              <h4 className={`font-medium mb-2 ${getMetricLabelClasses()}`}>Recent Activity</h4>
              <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <p className={`text-sm ${getMetricValueClasses()}`}>
                  <span className={getMetricLabelClasses()}>Last Update:</span> {new Date(selectedBot.lastUpdate).toLocaleString()}
                </p>
                <p className={`text-sm ${getMetricValueClasses()}`}>
                  <span className={getMetricLabelClasses()}>Trades Today:</span> {botTrades}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className={`p-6 rounded-lg border ${getMetricCardClasses()}`}>
          <h3 className={`text-lg font-medium mb-4 ${getMetricValueClasses()}`}>Recent Activity</h3>
          <div className="space-y-3">
            {connectedBots.length === 0 ? (
              <p className={`text-center py-8 ${getMetricLabelClasses()}`}>
                No bots connected yet. Add a bot to see activity.
              </p>
            ) : (
              connectedBots.slice(0, 5).map((bot) => (
                <div key={bot.id} className={`flex items-center justify-between p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${bot.status === 'running' ? 'bg-green-500' : 'bg-gray-500'}`} />
                    <span className={`font-medium ${getMetricValueClasses()}`}>{bot.name}</span>
                  </div>
                  <span className={`text-sm ${getMetricLabelClasses()}`}>
                    {bot.lastUpdate ? new Date(bot.lastUpdate).toLocaleString() : 'Never'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Trades Window */}
      <TradesWindow 
        isOpen={showTrades} 
        onClose={() => setShowTrades(false)} 
      />
    </div>
  );
};

export default Dashboard; 