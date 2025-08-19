import React, { useState } from 'react';
import { useBot } from '../contexts/BotContext';
import { X, Filter, Search, TrendingUp, TrendingDown } from 'lucide-react';

const TradesWindow = ({ isOpen, onClose }) => {
  const { bots, theme } = useBot();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBot, setSelectedBot] = useState('all');
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortOrder, setSortOrder] = useState('desc');

  const connectedBots = bots.filter(bot => bot.connectionStatus === 'connected');
  
  // Collect all trades from connected bots
  const allTrades = connectedBots.flatMap(bot => 
    (bot.trades || []).map(trade => ({
      ...trade,
      botName: bot.name,
      botId: bot.id,
      host: bot.host,
      port: bot.port
    }))
  );

  // Filter trades
  const filteredTrades = allTrades.filter(trade => {
    const matchesSearch = 
      trade.symbol?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trade.botName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trade.side?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesBot = selectedBot === 'all' || trade.botId === selectedBot;
    
    return matchesSearch && matchesBot;
  });

  // Sort trades
  const sortedTrades = [...filteredTrades].sort((a, b) => {
    let aVal, bVal;
    
    switch (sortBy) {
      case 'timestamp':
        aVal = new Date(a.timestamp || 0);
        bVal = new Date(b.timestamp || 0);
        break;
      case 'pnl':
        aVal = a.pnl || 0;
        bVal = b.pnl || 0;
        break;
      case 'amount':
        aVal = a.amount || 0;
        bVal = b.amount || 0;
        break;
      case 'price':
        aVal = a.price || 0;
        bVal = b.price || 0;
        break;
      default:
        aVal = a[sortBy] || '';
        bVal = b[sortBy] || '';
    }
    
    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const getCardClasses = () => {
    return theme === 'dark' 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-white border-gray-200 shadow-sm';
  };

  const getTextClasses = () => {
    return theme === 'dark' ? 'text-white' : 'text-gray-900';
  };

  const getSubtextClasses = () => {
    return theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  };

  const getInputClasses = () => {
    return theme === 'dark'
      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500';
  };

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown';
    return new Date(timestamp).toLocaleString();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`rounded-lg w-full max-w-6xl mx-4 max-h-[90vh] overflow-hidden ${getCardClasses()}`}>
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-600">
          <div>
            <h2 className={`text-2xl font-bold ${getTextClasses()}`}>Bot Trades</h2>
            <p className={`mt-1 ${getSubtextClasses()}`}>
              {sortedTrades.length} trades from {connectedBots.length} connected bot{connectedBots.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className={`text-gray-400 hover:text-gray-600 transition-colors ${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-800'}`}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-gray-600">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${getSubtextClasses()} w-5 h-5`} />
                <input
                  type="text"
                  placeholder="Search trades by symbol, bot, or side..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className={`${getSubtextClasses()} w-5 h-5`} />
              <select
                value={selectedBot}
                onChange={(e) => setSelectedBot(e.target.value)}
                className={`px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
              >
                <option value="all">All Bots</option>
                {connectedBots.map((bot) => (
                  <option key={bot.id} value={bot.id}>
                    {bot.name} ({bot.host}:{bot.port})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Trades Table */}
        <div className="overflow-x-auto max-h-[60vh]">
          <table className="w-full">
            <thead className={`sticky top-0 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <tr>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('timestamp')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Time</span>
                    {sortBy === 'timestamp' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('botName')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Bot</span>
                    {sortBy === 'botName' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('symbol')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Symbol</span>
                    {sortBy === 'symbol' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('side')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Side</span>
                    {sortBy === 'side' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('amount')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Amount</span>
                    {sortBy === 'amount' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('price')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Price</span>
                    {sortBy === 'price' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('pnl')}
                >
                  <div className="flex items-center space-x-1">
                    <span>P&L</span>
                    {sortBy === 'pnl' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${theme === 'dark' ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {sortedTrades.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-400">
                    {connectedBots.length === 0 
                      ? 'No bots connected. Connect a bot to see trades.' 
                      : 'No trades found matching your criteria.'}
                  </td>
                </tr>
              ) : (
                sortedTrades.map((trade, index) => {
                  // Create a unique key that's stable across renders
                  const uniqueKey = `${trade.botId}-${trade.id || 'unknown'}-${trade.timestamp || index}-${trade.amount || 0}-${trade.price || 0}`;
                  
                  return (
                    <tr key={uniqueKey} className={`hover:${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} transition-colors`}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {formatDate(trade.timestamp)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className={`text-sm font-medium ${getTextClasses()}`}>{trade.botName}</div>
                          <div className={`text-xs ${getSubtextClasses()}`}>{trade.host}:{trade.port}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                        {trade.symbol || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          trade.side === 'buy' 
                            ? 'bg-green-500/10 text-green-400' 
                            : 'bg-red-500/10 text-red-400'
                        }`}>
                          {trade.side?.toUpperCase() || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {trade.amount || '0'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {formatCurrency(trade.price)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          {trade.pnl >= 0 ? (
                            <TrendingUp className="w-4 h-4 text-green-500" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-red-500" />
                          )}
                          <span className={`text-sm font-medium ${trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(trade.pnl)}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TradesWindow; 