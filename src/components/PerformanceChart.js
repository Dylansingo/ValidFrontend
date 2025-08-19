import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Scatter } from 'recharts';

const PerformanceChart = ({ botId, bots, selectedBot }) => {
  const [chartData, setChartData] = useState([]);
  const [maxDataPoints, setMaxDataPoints] = useState(100); // Keep last 100 data points

  // Generate chart data from real bot data
  const generateChartData = () => {
    if (!bots || bots.length === 0) {
      return [];
    }

    const data = [];
    
    // Collect all bot data points with timestamps
    bots.forEach(bot => {
      if (bot.data && bot.data.capital !== undefined && bot.lastUpdate) {
        const timestamp = new Date(bot.lastUpdate);
        const timeStr = timestamp.toLocaleTimeString('en-US', { 
          hour12: false, 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit' 
        });
        
        data.push({
          timestamp: timestamp.getTime(),
          time: timeStr,
          botId: bot.id,
          botName: bot.name,
          capital: bot.data.capital || 0,
          pnl: bot.data.pnl || 0,
          totalCapital: bot.data.capital || 0,
          totalPnL: bot.data.pnl || 0
        });
      }
    });

    // Sort by timestamp and keep only the latest data points
    data.sort((a, b) => a.timestamp - b.timestamp);
    
    // Group by time intervals (every 5 seconds) to avoid too many points
    const groupedData = [];
    const timeInterval = 5000; // 5 seconds
    
    data.forEach(point => {
      const roundedTime = Math.floor(point.timestamp / timeInterval) * timeInterval;
      const existingGroup = groupedData.find(group => group.timestamp === roundedTime);
      
      if (existingGroup) {
        // Add to existing group
        existingGroup.bots.push({
          botId: point.botId,
          botName: point.botName,
          capital: point.capital,
          pnl: point.pnl
        });
        existingGroup.totalCapital += point.capital;
        existingGroup.totalPnL += point.pnl;
      } else {
        // Create new group
        groupedData.push({
          timestamp: roundedTime,
          time: new Date(roundedTime).toLocaleTimeString('en-US', { 
            hour12: false, 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit' 
          }),
          bots: [{
            botId: point.botId,
            botName: point.botName,
            capital: point.capital,
            pnl: point.pnl
          }],
          totalCapital: point.capital,
          totalPnL: point.pnl
        });
      }
    });

    // Keep only the latest data points
    return groupedData.slice(-maxDataPoints);
  };

  // Generate individual bot data if a specific bot is selected
  const generateIndividualBotData = () => {
    if (!selectedBot || !selectedBot.data) {
      return [];
    }

    const data = [];
    
    if (selectedBot.lastUpdate) {
      const timestamp = new Date(selectedBot.lastUpdate);
      const timeStr = timestamp.toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
      });
      
      data.push({
        timestamp: timestamp.getTime(),
        time: timeStr,
        capital: selectedBot.data.capital || 0,
        pnl: selectedBot.data.pnl || 0
      });
    }

    return data;
  };

  // Update chart data when bots change
  useEffect(() => {
    const isIndividualBot = botId && botId !== 'all';
    const newData = isIndividualBot ? generateIndividualBotData() : generateChartData();
    setChartData(newData);
  }, [bots, selectedBot, botId]);

  const isIndividualBot = botId && botId !== 'all';

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg">
          <p className="text-white font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-gray-300" style={{ color: entry.color }}>
              {entry.name}: ${entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // If no bots connected, show empty state
  if (!bots || bots.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-lg">No bots connected</p>
          <p className="text-gray-500 text-sm">Connect a bot to see performance data</p>
        </div>
      </div>
    );
  }

  // If individual bot selected but no data, show message
  if (isIndividualBot && (!selectedBot || !selectedBot.data)) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-lg">No data available</p>
          <p className="text-gray-500 text-sm">This bot hasn't sent any data yet</p>
        </div>
      </div>
    );
  }

  // If no chart data, show message
  if (chartData.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-lg">Waiting for data...</p>
          <p className="text-gray-500 text-sm">Bot data will appear here once received</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="time" 
            stroke="#9CA3AF"
            fontSize={12}
            interval="preserveStartEnd"
          />
          <YAxis 
            stroke="#9CA3AF"
            fontSize={12}
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          
          {isIndividualBot ? (
            <>
              {/* Individual bot capital line */}
              <Line
                type="monotone"
                dataKey="capital"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={{ fill: '#3B82F6', r: 4 }}
                name="Bot Capital"
                connectNulls={false}
              />
              {/* Individual bot P&L line */}
              <Line
                type="monotone"
                dataKey="pnl"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ fill: '#10B981', r: 4 }}
                name="Bot P&L"
                connectNulls={false}
              />
            </>
          ) : (
            <>
              {/* Collective capital line */}
              <Line
                type="monotone"
                dataKey="totalCapital"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={{ fill: '#3B82F6', r: 3 }}
                name="Total Capital"
                connectNulls={false}
              />
              {/* Collective P&L line */}
              <Line
                type="monotone"
                dataKey="totalPnL"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ fill: '#10B981', r: 3 }}
                name="Total P&L"
                connectNulls={false}
              />
              
              {/* Individual bot lines */}
              {bots.map((bot, index) => {
                if (!bot.data || bot.data.capital === undefined) return null;
                
                const colors = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];
                const color = colors[index % colors.length];
                
                // Create individual bot data series
                const botData = chartData.map(entry => {
                  const botPoint = entry.bots.find(p => p.botId === bot.id);
                  return {
                    ...entry,
                    capital: botPoint ? botPoint.capital : null,
                    pnl: botPoint ? botPoint.pnl : null
                  };
                }).filter(point => point.capital !== null);
                
                if (botData.length === 0) return null;
                
                return (
                  <Line
                    key={`${bot.id}-capital`}
                    type="monotone"
                    dataKey="capital"
                    stroke={color}
                    strokeWidth={1}
                    strokeDasharray="3 3"
                    dot={{ fill: color, r: 2 }}
                    name={`${bot.name} Capital`}
                    connectNulls={false}
                    data={botData}
                  />
                );
              })}
            </>
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PerformanceChart; 