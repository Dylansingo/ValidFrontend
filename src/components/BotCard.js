import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Play, 
  Pause, 
  Square,
  Activity,
  DollarSign,
  Clock
} from 'lucide-react';

const BotCard = ({ bot }) => {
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'running':
        return <Activity className="w-4 h-4" />;
      case 'paused':
        return <Pause className="w-4 h-4" />;
      case 'stopped':
        return <Stop className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="bg-gray-700 rounded-lg p-6 border border-gray-600 hover:border-gray-500 transition-colors">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{bot.name}</h3>
          <p className="text-sm text-gray-400">{bot.strategy}</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(bot.status)}`}>
          {getStatusIcon(bot.status)}
          <span className="capitalize">{bot.status}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-3 mb-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-400 text-sm">Capital</span>
          <span className="text-white font-medium">{formatCurrency(bot.capital)}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-gray-400 text-sm">Current Price</span>
          <span className="text-white font-medium">{formatCurrency(bot.currentPrice)}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-gray-400 text-sm">P&L</span>
          <div className="flex items-center space-x-1">
            {bot.pnl >= 0 ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span className={`font-medium ${bot.pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {formatCurrency(bot.pnl)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center pt-4 border-t border-gray-600">
        <div className="flex items-center space-x-1 text-xs text-gray-400">
          <Clock className="w-3 h-3" />
          <span>{formatDate(bot.lastUpdate)}</span>
        </div>
        
        <div className="flex space-x-2">
          {bot.status === 'running' ? (
            <button className="p-2 text-yellow-500 hover:bg-yellow-500/10 rounded transition-colors">
              <Pause className="w-4 h-4" />
            </button>
          ) : (
            <button className="p-2 text-green-500 hover:bg-green-500/10 rounded transition-colors">
              <Play className="w-4 h-4" />
            </button>
          )}
          <button className="p-2 text-red-500 hover:bg-red-500/10 rounded transition-colors">
            <Square className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BotCard; 