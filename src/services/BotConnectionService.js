class BotConnectionService {
  constructor() {
    this.connections = new Map();
    this.onBotDataCallback = null;
    this.onBotStatusCallback = null;
    this.onConnectionStatusCallback = null;
    this.usedPorts = new Set(); // Track used ports
    this.connectionAttempts = new Map(); // Track connection attempts
    this.maxRetries = 3;
    this.retryDelay = 5000; // 5 seconds
  }

  // Set callbacks for bot data updates
  setCallbacks(onBotData, onBotStatus, onConnectionStatus) {
    this.onBotDataCallback = onBotData;
    this.onBotStatusCallback = onBotStatus;
    this.onConnectionStatusCallback = onConnectionStatus;
  }

  // Check if port is available (more intelligent approach)
  async isPortAvailable(host, port) {
    // If we've already reserved this port, it's not available
    if (this.isPortReserved(host, port)) {
      return false;
    }

    // For now, assume ports are available unless we know they're not
    // This prevents the aggressive connection attempts that were causing issues
    return true;
  }

  // Check if port is actually in use by attempting a connection (use sparingly)
  async checkPortInUse(host, port) {
    try {
      const testUrl = `ws://${host}:${port}`;
      return new Promise((resolve) => {
        const testWs = new WebSocket(testUrl);
        const timeout = setTimeout(() => {
          testWs.close();
          resolve(false); // Port is likely available if connection times out
        }, 500); // Shorter timeout

        testWs.onopen = () => {
          clearTimeout(timeout);
          testWs.close();
          resolve(true); // Port is in use by another service
        };

        testWs.onerror = () => {
          clearTimeout(timeout);
          resolve(false); // Port is available
        };
      });
    } catch (error) {
      return false; // Assume available if we can't test
    }
  }

  // Reserve a port
  reservePort(host, port) {
    const portKey = `${host}:${port}`;
    if (this.usedPorts.has(portKey)) {
      return false; // Port already reserved
    }
    this.usedPorts.add(portKey);
    return true;
  }

  // Release a port
  releasePort(host, port) {
    const portKey = `${host}:${port}`;
    this.usedPorts.delete(portKey);
  }

  // Connect to a Python bot via WebSocket
  async connectToBot(botConfig) {
    const { id, name, host, port, protocol = 'ws' } = botConfig;
    
    try {
      // Validate required fields
      if (!host || !port) {
        throw new Error('Host and port are required');
      }

      // Check if port is already reserved by another bot
      if (this.isPortReserved(host, port)) {
        throw new Error(`Port ${port} is already reserved by another bot`);
      }

      // Reserve the port before attempting connection
      if (!this.reservePort(host, port)) {
        throw new Error(`Port ${port} is already reserved by another bot`);
      }

      let connection;
      
      if (protocol === 'ws' || protocol === 'wss') {
        connection = await this.connectWebSocket(botConfig);
      } else if (protocol === 'http' || protocol === 'https') {
        connection = await this.connectHTTP(botConfig);
      } else {
        throw new Error(`Unsupported protocol: ${protocol}`);
      }

      this.connections.set(id, {
        ...connection,
        botConfig,
        status: 'connected',
        lastHeartbeat: Date.now(),
        reconnectAttempts: 0,
        lastReconnectAttempt: 0
      });

      this.onConnectionStatusCallback?.(id, 'connected');
      
      // Start heartbeat monitoring
      this.startHeartbeat(id);
      
      return { success: true, connectionId: id };
      
    } catch (error) {
      console.error(`Failed to connect to bot ${name}:`, error);
      this.onConnectionStatusCallback?.(id, 'failed', error.message);
      
      // Release the port if connection failed
      this.releasePort(host, port);
      
      return { success: false, error: error.message };
    }
  }

  // Connect via WebSocket with automatic reconnection
  async connectWebSocket(botConfig) {
    const { id, host, port, protocol } = botConfig;
    const url = `${protocol}://${host}:${port}`;
    
    return new Promise((resolve, reject) => {
      try {
        const ws = new WebSocket(url);
        
        ws.onopen = () => {
          console.log(`WebSocket connected to ${url}`);
          resolve({ ws, url, type: 'websocket' });
        };
        
        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            this.handleBotData(id, message);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };
        
        ws.onclose = (event) => {
          console.log(`WebSocket connection closed for ${url}`, event.code, event.reason);
          this.handleConnectionClosed(id, event.code, event.reason);
        };
        
        ws.onerror = (error) => {
          console.error(`WebSocket error for ${url}:`, error);
          reject(error);
        };
        
      } catch (error) {
        reject(error);
      }
    });
  }

  // Connect via HTTP (polling)
  async connectHTTP(botConfig) {
    const { host, port, protocol = 'http', pollInterval = 5000 } = botConfig;
    const url = `${protocol}://${host}:${port}/status`;
    
    // Start polling
    const poll = async () => {
      try {
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          this.handleBotData(botConfig.id, data);
        }
      } catch (error) {
        console.error(`HTTP polling error for bot ${botConfig.id}:`, error);
      }
    };

    // Initial poll
    await poll();
    
    // Set up interval
    const intervalId = setInterval(poll, pollInterval);
    
    return { 
      type: 'http', 
      intervalId,
      stop: () => clearInterval(intervalId)
    };
  }

  // Handle incoming bot data
  handleBotData(botId, message) {
    if (!message || !message.type) return;
    
    const bot = this.connections.get(botId);
    if (!bot) return;
    
    switch (message.type) {
      case 'status':
        // Update bot status data
        if (message.data) {
          const botData = {
            capital: message.data.capital || 0,
            pnl: message.data.pnl || 0,
            status: message.data.status || 'unknown',
            lastUpdate: message.data.last_update || new Date().toISOString()
          };
          
          // Update the bot's data in the connection
          bot.data = { ...bot.data, ...botData };
          
          // Notify the UI about the data update
          this.onBotDataCallback?.(botId, botData);
        }
        break;
        
      case 'trades':
        // Update bot trades data
        if (message.data && message.data.trades) {
          const tradesData = {
            trades: message.data.trades || [],
            totalTrades: message.data.total_trades || 0
          };
          
          // Update the bot's trades in the connection
          bot.trades = tradesData.trades;
          
          // Notify the UI about the trades update
          this.onBotDataCallback?.(botId, { trades: tradesData.trades });
        }
        break;
        
      case 'pong':
        // Handle ping/pong for connection health
        bot.lastHeartbeat = Date.now();
        break;
        
      default:
        console.log(`Unknown message type from bot ${botId}:`, message.type);
    }
  }

  // Handle connection closed with reconnection logic
  handleConnectionClosed(botId, code, reason) {
    const connection = this.connections.get(botId);
    if (!connection) return;

    if (connection.type === 'http') {
      connection.stop();
    }

    connection.status = 'disconnected';
    this.onConnectionStatusCallback?.(botId, 'disconnected');

    // Attempt reconnection if not manually disconnected
    if (code !== 1000) { // 1000 = normal closure
      this.attemptReconnection(botId);
    }
  }

  // Attempt to reconnect to a bot
  async attemptReconnection(botId) {
    const connection = this.connections.get(botId);
    if (!connection) return;

    const now = Date.now();
    const timeSinceLastAttempt = now - connection.lastReconnectAttempt;

    // Don't attempt reconnection too frequently
    if (timeSinceLastAttempt < this.retryDelay) {
      return;
    }

    // Check if we've exceeded max retries
    if (connection.reconnectAttempts >= this.maxRetries) {
      console.log(`Max reconnection attempts reached for bot ${botId}`);
      this.onConnectionStatusCallback?.(botId, 'failed', 'Max reconnection attempts reached');
      return;
    }

    connection.reconnectAttempts++;
    connection.lastReconnectAttempt = now;
    connection.status = 'reconnecting';

    console.log(`Attempting to reconnect to bot ${botId} (attempt ${connection.reconnectAttempts})`);
    this.onConnectionStatusCallback?.(botId, 'reconnecting');

    try {
      // Wait before attempting reconnection
      await new Promise(resolve => setTimeout(resolve, this.retryDelay));
      
      const result = await this.connectToBot(connection.botConfig);
      if (result.success) {
        connection.reconnectAttempts = 0; // Reset retry counter on successful reconnection
        console.log(`Successfully reconnected to bot ${botId}`);
      }
    } catch (error) {
      console.error(`Reconnection attempt failed for bot ${botId}:`, error);
      // Schedule next reconnection attempt
      setTimeout(() => this.attemptReconnection(botId), this.retryDelay);
    }
  }

  // Start heartbeat monitoring
  startHeartbeat(botId) {
    setInterval(() => {
      const connection = this.connections.get(botId);
      if (connection) {
        const now = Date.now();
        const timeSinceHeartbeat = now - connection.lastHeartbeat;
        
        // If no heartbeat for 30 seconds, mark as disconnected
        if (timeSinceHeartbeat > 30000) {
          connection.status = 'disconnected';
          this.onConnectionStatusCallback?.(botId, 'disconnected');
        }
      }
    }, 10000); // Check every 10 seconds
  }

  // Disconnect from a bot
  disconnectFromBot(botId) {
    const connection = this.connections.get(botId);
    if (connection) {
      if (connection.type === 'websocket') {
        connection.ws.close(); // Use connection.ws for WebSocket
      } else if (connection.type === 'http') {
        connection.stop();
      }
      
      this.connections.delete(botId);
      this.onConnectionStatusCallback?.(botId, 'disconnected');
    }
  }

  // Check if a specific port is available for bot connection
  async isPortAvailableForBot(host, port) {
    // First check if it's already reserved
    if (this.isPortReserved(host, port)) {
      return { available: false, reason: 'Port is reserved by another bot' };
    }

    // Check if it's actually in use by another service
    try {
      const isInUse = await this.checkPortInUse(host, port);
      if (isInUse) {
        return { available: false, reason: 'Port is in use by another service' };
      }
      
      return { available: true, reason: 'Port is available' };
    } catch (error) {
      // If we can't check, assume it's available but warn the user
      return { available: true, reason: 'Port appears available (could not verify)', warning: true };
    }
  }

  // Get available ports in a range (more efficient)
  async getAvailablePorts(host, startPort = 5000, endPort = 5010) {
    const availablePorts = [];
    
    // Only check a few ports at a time to avoid overwhelming the system
    const portsToCheck = [];
    for (let port = startPort; port <= endPort; port++) {
      if (!this.isPortReserved(host, port)) {
        portsToCheck.push(port);
      }
    }
    
    // Limit the number of simultaneous checks
    const maxSimultaneousChecks = 3;
    for (let i = 0; i < portsToCheck.length; i += maxSimultaneousChecks) {
      const batch = portsToCheck.slice(i, i + maxSimultaneousChecks);
      const results = await Promise.all(
        batch.map(async (port) => {
          const isInUse = await this.checkPortInUse(host, port);
          return isInUse ? null : port;
        })
      );
      
      availablePorts.push(...results.filter(port => port !== null));
      
      // Small delay between batches to avoid overwhelming the system
      if (i + maxSimultaneousChecks < portsToCheck.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    return availablePorts;
  }

  // Check if a specific port is reserved
  isPortReserved(host, port) {
    return this.usedPorts.has(`${host}:${port}`);
  }

  // Get all reserved ports
  getReservedPorts() {
    return Array.from(this.usedPorts);
  }

  // Get connection status for a specific bot
  getConnectionStatus(botId) {
    const connection = this.connections.get(botId);
    return connection ? connection.status : 'disconnected';
  }

  // Get all connections with detailed status
  getAllConnections() {
    return Array.from(this.connections.entries()).map(([id, conn]) => ({
      id,
      status: conn.status,
      type: conn.type,
      botConfig: conn.botConfig,
      lastHeartbeat: conn.lastHeartbeat,
      reconnectAttempts: conn.reconnectAttempts,
      lastReconnectAttempt: conn.lastReconnectAttempt
    }));
  }

  // Force disconnect and cleanup
  forceDisconnect(botId) {
    const connection = this.connections.get(botId);
    if (connection) {
      if (connection.type === 'websocket') {
        connection.ws.close(1000, 'Force disconnect'); // Normal closure
      } else if (connection.type === 'http') {
        connection.stop();
      }
      
      // Release the port
      this.releasePort(connection.botConfig.host, connection.botConfig.port);
      
      this.connections.delete(botId);
      this.onConnectionStatusCallback?.(botId, 'disconnected');
    }
  }

  // Cleanup all connections
  cleanup() {
    for (const [botId, connection] of this.connections) {
      this.forceDisconnect(botId);
    }
    this.usedPorts.clear();
    this.connectionAttempts.clear();
  }

  // Send command to bot
  async sendCommand(botId, command) {
    const connection = this.connections.get(botId);
    if (!connection) {
      throw new Error('Bot not connected');
    }

    if (connection.type === 'websocket') {
      connection.ws.send(JSON.stringify(command)); // Use connection.ws for WebSocket
    } else if (connection.type === 'http') {
      const { host, port, protocol = 'http' } = connection.botConfig;
      const url = `${protocol}://${host}:${port}/command`;
      
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(command)
      });
    }
  }
}

export default new BotConnectionService(); 