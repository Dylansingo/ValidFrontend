class BotIntegrationService {
  constructor() {
    this.supportedFileTypes = ['.py', '.txt', '.json', '.yaml', '.yml', '.env'];
    this.pythonKeywords = [
      'import', 'from', 'class', 'def', 'async', 'await', 'websocket', 'socket',
      'http', 'requests', 'flask', 'fastapi', 'django', 'trading', 'bot', 'strategy'
    ];
  }

  // Analyze uploaded files to understand the bot structure
  async analyzeBotFiles(files) {
    const analysis = {
      hasPythonFiles: false,
      hasRequirements: false,
      hasWebSocket: false,
      hasHTTP: false,
      hasTradingLogic: false,
      suggestedIntegration: 'websocket',
      integrationCode: '',
      requirements: [],
      mainFile: null,
      dependencies: []
    };

    for (const file of files) {
      if (file.name.endsWith('.py')) {
        analysis.hasPythonFiles = true;
        const content = await this.readFileContent(file);
        const fileAnalysis = this.analyzePythonFile(content, file.name);
        
        if (fileAnalysis.hasWebSocket) analysis.hasWebSocket = true;
        if (fileAnalysis.hasHTTP) analysis.hasHTTP = true;
        if (fileAnalysis.hasTradingLogic) analysis.hasTradingLogic = true;
        
        if (!analysis.mainFile || file.name.toLowerCase().includes('main')) {
          analysis.mainFile = file.name;
        }
      }
      
      if (file.name === 'requirements.txt') {
        analysis.hasRequirements = true;
        const content = await this.readFileContent(file);
        analysis.requirements = this.parseRequirements(content);
      }
    }

    // Determine suggested integration method
    if (analysis.hasWebSocket) {
      analysis.suggestedIntegration = 'websocket';
    } else if (analysis.hasHTTP) {
      analysis.suggestedIntegration = 'http';
    } else {
      analysis.suggestedIntegration = 'websocket'; // Default
    }

    // Generate integration code
    analysis.integrationCode = this.generateIntegrationCode(analysis);
    
    return analysis;
  }

  // Read file content
  async readFileContent(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsText(file);
    });
  }

  // Analyze Python file content
  analyzePythonFile(content, filename) {
    const lines = content.toLowerCase().split('\n');
    const analysis = {
      hasWebSocket: false,
      hasHTTP: false,
      hasTradingLogic: false,
      imports: [],
      classes: [],
      functions: []
    };

    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Check for imports
      if (trimmedLine.startsWith('import ') || trimmedLine.startsWith('from ')) {
        analysis.imports.push(trimmedLine);
        
        if (trimmedLine.includes('websocket') || trimmedLine.includes('socket')) {
          analysis.hasWebSocket = true;
        }
        
        if (trimmedLine.includes('flask') || trimmedLine.includes('fastapi') || 
            trimmedLine.includes('django') || trimmedLine.includes('requests')) {
          analysis.hasHTTP = true;
        }
      }
      
      // Check for trading-related keywords
      if (trimmedLine.includes('trading') || trimmedLine.includes('strategy') || 
          trimmedLine.includes('capital') || trimmedLine.includes('pnl') ||
          trimmedLine.includes('buy') || trimmedLine.includes('sell')) {
        analysis.hasTradingLogic = true;
      }
      
      // Check for class definitions
      if (trimmedLine.startsWith('class ')) {
        const className = trimmedLine.split('class ')[1].split('(')[0].trim();
        analysis.classes.push(className);
      }
      
      // Check for function definitions
      if (trimmedLine.startsWith('def ')) {
        const funcName = trimmedLine.split('def ')[1].split('(')[0].trim();
        analysis.functions.push(funcName);
      }
    }

    return analysis;
  }

  // Parse requirements.txt
  parseRequirements(content) {
    const lines = content.split('\n');
    const requirements = [];
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        requirements.push(trimmed);
      }
    }
    
    return requirements;
  }

  // Generate integration code based on analysis
  generateIntegrationCode(analysis) {
    if (analysis.suggestedIntegration === 'websocket') {
      return this.generateWebSocketIntegration(analysis);
    } else {
      return this.generateHTTPIntegration(analysis);
    }
  }

  // Generate WebSocket integration code
  generateWebSocketIntegration(analysis) {
    const code = `# VALIS Integration Code for ${analysis.mainFile || 'your bot'}
# Add this code to your existing Python bot

import asyncio
import json
import websockets
from datetime import datetime
from typing import Dict, Any

class VALISIntegration:
    def __init__(self, host: str = "localhost", port: int = 5001):
        self.host = host
        self.port = port
        self.clients = set()
        self.running = False
        
    async def start_server(self):
        """Start the WebSocket server for VALIS frontend"""
        try:
            server = await websockets.serve(
                self.handle_client, 
                self.host, 
                self.port
            )
            print(f"VALIS Integration started on ws://{self.host}:{self.port}")
            self.running = True
            
            # Start the integration loop
            await self.integration_loop()
            
        except Exception as e:
            print(f"Failed to start VALIS integration: {e}")
            raise
    
    async def handle_client(self, websocket, path):
        """Handle VALIS frontend connections"""
        self.clients.add(websocket)
        print("VALIS frontend connected")
        
        try:
            async for message in websocket:
                try:
                    data = json.loads(message)
                    await self.handle_message(websocket, data)
                except json.JSONDecodeError:
                    print(f"Invalid JSON message: {message}")
                    
        except websockets.exceptions.ConnectionClosed:
            print("VALIS frontend disconnected")
        finally:
            self.clients.remove(websocket)
    
    async def handle_message(self, websocket, data):
        """Handle messages from VALIS frontend"""
        message_type = data.get('type')
        
        if message_type == 'ping':
            await self.send_message(websocket, {
                'type': 'pong',
                'timestamp': datetime.now().isoformat()
            })
            
        elif message_type == 'command':
            command = data.get('command')
            await self.execute_command(websocket, command)
            
        elif message_type == 'get_status':
            await self.send_status(websocket)
    
    async def execute_command(self, websocket, command):
        """Execute commands from VALIS frontend"""
        if command == 'start':
            # Add your bot start logic here
            print("Starting bot from VALIS frontend")
            await self.send_status(websocket)
            
        elif command == 'stop':
            # Add your bot stop logic here
            print("Stopping bot from VALIS frontend")
            await self.send_status(websocket)
            
        elif command == 'pause':
            # Add your bot pause logic here
            print("Pausing bot from VALIS frontend")
            await self.send_status(websocket)
    
    async def send_message(self, websocket, message: Dict[str, Any]):
        """Send a message to VALIS frontend"""
        try:
            await websocket.send(json.dumps(message))
        except Exception as e:
            print(f"Failed to send message: {e}")
    
    async def broadcast_status(self, status_data: Dict[str, Any]):
        """Broadcast status to all connected VALIS frontends"""
        if not self.clients:
            return
            
        message = {
            'type': 'status',
            'data': status_data
        }
        
        disconnected_clients = set()
        for client in self.clients:
            try:
                await client.send(json.dumps(message))
            except Exception as e:
                print(f"Failed to send to client: {e}")
                disconnected_clients.add(client)
        
        # Remove disconnected clients
        self.clients -= disconnected_clients
    
    async def send_status(self, websocket):
        """Send current bot status to VALIS frontend"""
        # TODO: Replace these with your actual bot data
        status_data = {
            'capital': 100000.0,  # Your bot's current capital
            'pnl': 0.0,           # Your bot's current P&L
            'status': 'running',   # Your bot's current status
            'last_update': datetime.now().isoformat(),
            'name': 'Your Bot Name',
            'host': self.host,
            'port': self.port
        }
        
        await self.send_message(websocket, {
            'type': 'status',
            'data': status_data
        })
    
    async def integration_loop(self):
        """Main integration loop - runs alongside your bot"""
        while self.running:
            try:
                # TODO: Get your bot's current status here
                # Example:
                # capital = your_bot.get_capital()
                # pnl = your_bot.get_pnl()
                # status = your_bot.get_status()
                
                # Broadcast status to VALIS frontend
                if self.clients:
                    await self.broadcast_status({
                        'capital': 100000.0,  # Replace with actual data
                        'pnl': 0.0,           # Replace with actual data
                        'status': 'running',   # Replace with actual data
                        'last_update': datetime.now().isoformat()
                    })
                
                # Wait before next update
                await asyncio.sleep(5)
                
            except Exception as e:
                print(f"Error in integration loop: {e}")
                await asyncio.sleep(1)
    
    def stop(self):
        """Stop the VALIS integration"""
        self.running = False
        print("VALIS integration stopped")

# Integration setup
async def setup_valis_integration(host="localhost", port=5001):
    """Setup VALIS integration for your bot"""
    integration = VALISIntegration(host=host, port=port)
    
    # Start the integration server
    await integration.start_server()
    
    return integration

# Usage example:
# if __name__ == "__main__":
#     # Start your existing bot logic here
#     # Then start VALIS integration
#     asyncio.run(setup_valis_integration(host="localhost", port=5001))

# Alternative: Run integration in background
# import threading
# def start_valis_integration():
#     asyncio.run(setup_valis_integration())
# 
# integration_thread = threading.Thread(target=start_valis_integration)
# integration_thread.daemon = True
# integration_thread.start()
`;

    return code;
  }

  // Generate HTTP integration code
  generateHTTPIntegration(analysis) {
    const code = `# VALIS HTTP Integration Code for ${analysis.mainFile || 'your bot'}
# Add this code to your existing Python bot

from flask import Flask, jsonify, request
from datetime import datetime
import threading
import time

app = Flask(__name__)

class VALISIntegration:
    def __init__(self, host: str = "localhost", port: int = 5001):
        self.host = host
        self.port = port
        self.app = app
        self.running = False
        
        # Setup routes
        self.setup_routes()
    
    def setup_routes(self):
        """Setup HTTP endpoints for VALIS frontend"""
        
        @self.app.route('/status')
        def get_status():
            """Get current bot status"""
            # TODO: Replace these with your actual bot data
            status_data = {
                'capital': 100000.0,  # Your bot's current capital
                'pnl': 0.0,           # Your bot's current P&L
                'status': 'running',   # Your bot's current status
                'last_update': datetime.now().isoformat(),
                'name': 'Your Bot Name',
                'host': self.host,
                'port': self.port
            }
            return jsonify(status_data)
        
        @self.app.route('/command', methods=['POST'])
        def execute_command():
            """Execute commands from VALIS frontend"""
            data = request.get_json()
            command = data.get('command')
            
            if command == 'start':
                # Add your bot start logic here
                print("Starting bot from VALIS frontend")
                return jsonify({'status': 'success', 'message': 'Bot started'})
                
            elif command == 'stop':
                # Add your bot stop logic here
                print("Stopping bot from VALIS frontend")
                return jsonify({'status': 'success', 'message': 'Bot stopped'})
                
            elif command == 'pause':
                # Add your bot pause logic here
                print("Pausing bot from VALIS frontend")
                return jsonify({'status': 'success', 'message': 'Bot paused'})
            
            return jsonify({'status': 'error', 'message': 'Unknown command'})
    
    def start_server(self):
        """Start the HTTP server for VALIS frontend"""
        try:
            print(f"VALIS HTTP Integration started on http://{self.host}:{self.port}")
            self.running = True
            
            # Run Flask app
            self.app.run(host=self.host, port=self.port, debug=False)
            
        except Exception as e:
            print(f"Failed to start VALIS integration: {e}")
            raise
    
    def stop(self):
        """Stop the VALIS integration"""
        self.running = False
        print("VALIS integration stopped")

# Integration setup
def setup_valis_integration(host="localhost", port=5001):
    """Setup VALIS integration for your bot"""
    integration = VALISIntegration(host=host, port=port)
    
    # Start the integration server in a separate thread
    integration_thread = threading.Thread(target=integration.start_server)
    integration_thread.daemon = True
    integration_thread.start()
    
    return integration

# Usage example:
# if __name__ == "__main__":
#     # Start your existing bot logic here
#     # Then start VALIS integration
#     integration = setup_valis_integration(host="localhost", port=5001)
#     
#     # Your main bot loop
#     try:
#         while True:
#             # Your bot logic here
#             time.sleep(1)
#     except KeyboardInterrupt:
#         integration.stop()
`;

    return code;
  }

  // Generate requirements.txt additions
  generateRequirementsAdditions(analysis) {
    const baseRequirements = [
      '# VALIS Integration Requirements',
      '# Add these to your existing requirements.txt'
    ];

    if (analysis.suggestedIntegration === 'websocket') {
      baseRequirements.push('websockets>=11.0.3');
    } else {
      baseRequirements.push('flask>=2.0.0');
    }

    baseRequirements.push('asyncio');
    baseRequirements.push('');

    return baseRequirements.join('\n');
  }

  // Generate integration instructions
  generateIntegrationInstructions(analysis) {
    const instructions = [
      '# VALIS Integration Instructions',
      '',
      '## Step 1: Install Dependencies',
      'Add the following to your requirements.txt:',
      analysis.suggestedIntegration === 'websocket' ? 'websockets>=11.0.3' : 'flask>=2.0.0',
      '',
      '## Step 2: Copy Integration Code',
      `Copy the generated ${analysis.suggestedIntegration.toUpperCase()} integration code to your bot.`,
      '',
      '## Step 3: Modify Your Bot',
      '1. Import the integration code',
      '2. Call setup_valis_integration() in your main function',
      '3. Update the status data with your actual bot information',
      '',
      '## Step 4: Start Your Bot',
      'Run your bot as usual. The VALIS integration will start automatically.',
      '',
      '## Step 5: Connect from Frontend',
      '1. Open the VALIS frontend',
      '2. Add a new bot with the connection details you configured',
      '3. Your bot should now appear in the dashboard!'
    ];

    return instructions.join('\n');
  }
}

export default new BotIntegrationService(); 