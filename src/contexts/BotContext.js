import React, { createContext, useContext, useReducer, useEffect } from 'react';
import BotConnectionService from '../services/BotConnectionService';

const BotContext = createContext();

const initialState = {
  bots: [],
  selectedBot: null,
  isConnected: false,
  totalCapital: 0,
  totalPnL: 0,
  isLoading: false,
  error: null,
  theme: 'dark',
  settings: {
    autoConnect: true,
    connectionTimeout: 30,
    retryAttempts: 3,
    refreshInterval: 5,
    showNotifications: true
  }
};

const botReducer = (state, action) => {
  switch (action.type) {
    case 'SET_BOTS':
      return { ...state, bots: action.payload };
    case 'ADD_BOT':
      return { ...state, bots: [...state.bots, action.payload] };
    case 'UPDATE_BOT':
      return {
        ...state,
        bots: state.bots.map(bot =>
          bot.id === action.payload.id ? { ...bot, ...action.payload } : bot
        )
      };
    case 'REMOVE_BOT':
      return {
        ...state,
        bots: state.bots.filter(bot => bot.id !== action.payload)
      };
    case 'SET_SELECTED_BOT':
      return { ...state, selectedBot: action.payload };
    case 'SET_CONNECTION_STATUS':
      return { ...state, isConnected: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'UPDATE_BOT_DATA':
      return {
        ...state,
        bots: state.bots.map(bot =>
          bot.id === action.payload.botId
            ? { 
                ...bot, 
                data: { 
                  ...bot.data, 
                  ...action.payload.data,
                  timestamp: new Date().toISOString()
                },
                lastUpdate: new Date().toISOString(),
                dataHistory: [
                  ...(bot.dataHistory || []),
                  {
                    timestamp: new Date().toISOString(),
                    capital: action.payload.data.capital || bot.data?.capital || 0,
                    pnl: action.payload.data.pnl || bot.data?.pnl || 0
                  }
                ].slice(-100) // Keep last 100 data points
              }
            : bot
        )
      };
    case 'UPDATE_BOT_TRADES':
      return {
        ...state,
        bots: state.bots.map(bot =>
          bot.id === action.payload.botId
            ? { 
                ...bot, 
                trades: action.payload.trades || [],
                lastUpdate: new Date().toISOString()
              }
            : bot
        )
      };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case 'UPDATE_BOT_CONNECTION':
      return {
        ...state,
        bots: state.bots.map(bot =>
          bot.id === action.payload.botId
            ? { 
                ...bot, 
                connectionStatus: action.payload.status,
                connectionError: action.payload.error || null,
                lastConnectionUpdate: new Date().toISOString()
              }
            : bot
        )
      };
    default:
      return state;
  }
};

export const BotProvider = ({ children }) => {
  const [state, dispatch] = useReducer(botReducer, initialState);

  // Load saved bots from localStorage on mount
  useEffect(() => {
    const savedBots = localStorage.getItem('valis-bots');
    if (savedBots) {
      try {
        const bots = JSON.parse(savedBots);
        dispatch({ type: 'SET_BOTS', payload: bots });
        
        // Auto-connect to saved bots if autoConnect is enabled
        if (state.settings.autoConnect) {
          bots.forEach(bot => {
            if (bot.host && bot.port) {
              BotConnectionService.connectToBot({
                id: bot.id,
                host: bot.host,
                port: bot.port,
                protocol: bot.protocol || 'ws'
              });
            }
          });
        }
      } catch (error) {
        console.error('Error loading saved bots:', error);
      }
    }
  }, []);

  // Save bots to localStorage whenever bots change
  useEffect(() => {
    localStorage.setItem('valis-bots', JSON.stringify(state.bots));
  }, [state.bots]);

  // Wire service callbacks once
  useEffect(() => {
    BotConnectionService.setCallbacks(
      (botId, data) => {
        // Update bot data (capital, P&L, trades, etc.)
        if (data.trades) {
          dispatch({ 
            type: 'UPDATE_BOT_TRADES', 
            payload: { botId, trades: data.trades } 
          });
        } else {
          dispatch({ 
            type: 'UPDATE_BOT_DATA', 
            payload: { botId, data } 
          });
        }
      },
      (botId, status, error) => {
        // Update bot connection status
        dispatch({ 
          type: 'UPDATE_BOT_CONNECTION', 
          payload: { botId, status, error } 
        });
      },
      (botId, status, error) => {
        // Update bot connection status (duplicate for compatibility)
        dispatch({ 
          type: 'UPDATE_BOT_CONNECTION', 
          payload: { botId, status, error } 
        });
      }
    );

    // Cleanup function to disconnect all bots when component unmounts
    return () => {
      BotConnectionService.cleanup();
    };
  }, []);

  // Auto-connect to saved bots if autoConnect is enabled
  useEffect(() => {
    if (state.settings.autoConnect && state.bots.length > 0) {
      const connectToSavedBots = async () => {
        for (const bot of state.bots) {
          if (bot.host && bot.port && bot.connectionStatus !== 'connected') {
            try {
              await BotConnectionService.connectToBot({
                id: bot.id,
                host: bot.host,
                port: bot.port,
                protocol: bot.protocol || 'ws'
              });
            } catch (error) {
              console.error(`Failed to auto-connect to bot ${bot.name}:`, error);
            }
          }
        }
      };
      
      // Delay auto-connection to ensure the service is properly initialized
      const timer = setTimeout(connectToSavedBots, 1000);
      return () => clearTimeout(timer);
    }
  }, [state.settings.autoConnect, state.bots]);

  const addBot = async (botData) => {
    const newBot = {
      id: Date.now().toString(),
      name: botData.name || `Bot ${botData.port || ''}`.trim(),
      status: 'connecting',
      host: botData.host || 'localhost',
      port: typeof botData.port === 'string' ? parseInt(botData.port, 10) : botData.port,
      protocol: botData.protocol || 'ws',
      connectionStatus: 'connecting',
      lastUpdate: new Date().toISOString(),
      // Data fields that will be populated by the bot
      data: {},
      trades: [],
      ...botData
    };
    dispatch({ type: 'ADD_BOT', payload: newBot });

    // Auto-connect if host/port provided
    if (newBot.port && newBot.host) {
      const result = await BotConnectionService.connectToBot({
        id: newBot.id,
        host: newBot.host,
        port: newBot.port,
        protocol: newBot.protocol
      });
      dispatch({
        type: 'UPDATE_BOT_CONNECTION',
        payload: { botId: newBot.id, status: result.success ? 'connected' : 'failed' }
      });
    }
  };

  const removeBot = (botId) => {
    BotConnectionService.disconnectFromBot(botId);
    dispatch({ type: 'REMOVE_BOT', payload: botId });
  };

  const updateBot = (botId, updates) => {
    dispatch({ type: 'UPDATE_BOT', payload: { id: botId, ...updates } });
  };

  const selectBot = (bot) => {
    dispatch({ type: 'SET_SELECTED_BOT', payload: bot });
  };

  const setTheme = (theme) => {
    dispatch({ type: 'SET_THEME', payload: theme });
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    localStorage.setItem('theme', theme);
  };

  const updateSettings = (settings) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
  };

  const connectToBot = async (botId) => {
    const bot = state.bots.find(b => b.id === botId);
    if (!bot) return;
    await BotConnectionService.connectToBot({ id: bot.id, host: bot.host, port: bot.port, protocol: bot.protocol });
  };

  const sendCommandToBot = async (botId, command) => {
    await BotConnectionService.sendCommand(botId, command);
  };

  const value = {
    ...state,
    addBot,
    removeBot,
    updateBot,
    selectBot,
    setTheme,
    updateSettings,
    connectToBot,
    sendCommandToBot,
    dispatch
  };

  return (
    <BotContext.Provider value={value}>
      {children}
    </BotContext.Provider>
  );
};

export const useBot = () => {
  const context = useContext(BotContext);
  if (!context) {
    throw new Error('useBot must be used within a BotProvider');
  }
  return context;
}; 