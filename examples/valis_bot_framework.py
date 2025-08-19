#!/usr/bin/env python3
"""
VALIS Trading Bot Integration Framework

This framework provides an easy way to integrate existing Python trading bots
with the VALIS Trading Monitor desktop application.

Features:
- WebSocket server for real-time data streaming
- HTTP endpoints for status and commands
- Automatic data formatting and validation
- Heartbeat monitoring
- Easy integration with existing bot code

Usage:
1. Import this framework into your existing bot
2. Create a VALISBot instance
3. Call update_status() with your bot data
4. The desktop app will automatically receive updates

Example:
    from valis_bot_framework import VALISBot
    
    bot = VALISBot(
        name="My Trading Bot",
        strategy="trend-following",
        host="localhost",
        port=5000
    )
    
    # Update bot status
    bot.update_status(
        capital=10000.0,
        pnl=250.0,
        current_price=50000.0,
        status="running"
    )
    
    # Start the server
    bot.start()
"""

import asyncio
import json
import logging
import threading
import time
from datetime import datetime
from typing import Dict, Any, Optional, Callable
from dataclasses import dataclass, asdict
import websockets
from http.server import HTTPServer, BaseHTTPRequestHandler
import socketserver
import json

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class BotStatus:
    """Bot status data structure"""
    bot_id: str
    name: str
    strategy: str
    status: str  # running, paused, stopped
    capital: float
    current_price: float
    pnl: float
    exchange: str
    symbol: str
    risk_level: str
    trades_count: int = 0
    win_rate: float = 0.0
    max_drawdown: float = 0.0
    last_trade: Optional[str] = None
    timestamp: float = None
    
    def __post_init__(self):
        if self.timestamp is None:
            self.timestamp = time.time()

class VALISBot:
    """
    Main class for integrating trading bots with VALIS Trading Monitor
    """
    
    def __init__(
        self,
        name: str,
        strategy: str,
        host: str = "localhost",
        port: int = 5000,
        exchange: str = "unknown",
        symbol: str = "unknown",
        risk_level: str = "medium",
        enable_websocket: bool = True,
        enable_http: bool = True
    ):
        self.name = name
        self.strategy = strategy
        self.host = host
        self.port = port
        self.exchange = exchange
        self.symbol = symbol
        self.risk_level = risk_level
        self.enable_websocket = enable_websocket
        self.enable_http = enable_http
        
        # Generate unique bot ID
        self.bot_id = f"{name.lower().replace(' ', '_')}_{int(time.time())}"
        
        # Current status
        self.status = BotStatus(
            bot_id=self.bot_id,
            name=name,
            strategy=strategy,
            status="stopped",
            capital=0.0,
            current_price=0.0,
            pnl=0.0,
            exchange=exchange,
            symbol=symbol,
            risk_level=risk_level
        )
        
        # WebSocket clients
        self.websocket_clients = set()
        
        # HTTP server
        self.http_server = None
        
        # Running state
        self.running = False
        
        # Custom update callback
        self.on_status_update: Optional[Callable] = None
        
        # Thread for status updates
        self.update_thread = None
        
    def set_status_update_callback(self, callback: Callable[[BotStatus], None]):
        """Set a callback function to be called when status is updated"""
        self.on_status_update = callback
    
    def update_status(
        self,
        capital: Optional[float] = None,
        current_price: Optional[float] = None,
        pnl: Optional[float] = None,
        status: Optional[str] = None,
        trades_count: Optional[int] = None,
        win_rate: Optional[float] = None,
        max_drawdown: Optional[float] = None,
        last_trade: Optional[str] = None
    ):
        """
        Update bot status with new data
        
        Args:
            capital: Current capital
            current_price: Current asset price
            pnl: Profit/Loss
            status: Bot status (running, paused, stopped)
            trades_count: Number of trades executed
            win_rate: Win rate percentage
            max_drawdown: Maximum drawdown percentage
            last_trade: Last trade information
        """
        # Update status fields
        if capital is not None:
            self.status.capital = capital
        if current_price is not None:
            self.status.current_price = current_price
        if pnl is not None:
            self.status.pnl = pnl
        if status is not None:
            self.status.status = status
        if trades_count is not None:
            self.status.trades_count = trades_count
        if win_rate is not None:
            self.status.win_rate = win_rate
        if max_drawdown is not None:
            self.status.max_drawdown = max_drawdown
        if last_trade is not None:
            self.status.last_trade = last_trade
            
        # Update timestamp
        self.status.timestamp = time.time()
        
        # Call custom callback if set
        if self.on_status_update:
            try:
                self.on_status_update(self.status)
            except Exception as e:
                logger.error(f"Error in status update callback: {e}")
        
        # Broadcast to all connected clients
        self.broadcast_status()
        
        logger.info(f"Status updated: {self.status.status} | Capital: ${self.status.capital:,.2f} | P&L: ${self.status.pnl:,.2f}")
    
    def broadcast_status(self):
        """Broadcast current status to all connected WebSocket clients"""
        if not self.websocket_clients:
            return
            
        status_data = asdict(self.status)
        message = json.dumps(status_data)
        
        # Send to all connected clients
        disconnected_clients = set()
        for websocket in self.websocket_clients:
            try:
                asyncio.run(websocket.send(message))
            except Exception as e:
                logger.error(f"Failed to send to client: {e}")
                disconnected_clients.add(websocket)
        
        # Remove disconnected clients
        self.websocket_clients -= disconnected_clients
    
    async def websocket_handler(self, websocket, path):
        """Handle WebSocket connections"""
        try:
            # Add client to set
            self.websocket_clients.add(websocket)
            logger.info(f"WebSocket client connected. Total clients: {len(self.websocket_clients)}")
            
            # Send initial status
            await websocket.send(json.dumps(asdict(self.status)))
            
            # Keep connection alive and handle messages
            async for message in websocket:
                try:
                    data = json.loads(message)
                    await self.handle_command(websocket, data)
                except json.JSONDecodeError:
                    logger.warning("Received invalid JSON message")
                except Exception as e:
                    logger.error(f"Error handling message: {e}")
                    
        except websockets.exceptions.ConnectionClosed:
            pass
        finally:
            # Remove client when disconnected
            self.websocket_clients.discard(websocket)
            logger.info(f"WebSocket client disconnected. Total clients: {len(self.websocket_clients)}")
    
    async def handle_command(self, websocket, command):
        """Handle commands from the desktop application"""
        command_type = command.get('type')
        
        if command_type == 'get_status':
            await websocket.send(json.dumps(asdict(self.status)))
        elif command_type == 'start':
            self.status.status = 'running'
            self.update_status(status='running')
        elif command_type == 'pause':
            self.status.status = 'paused'
            self.update_status(status='paused')
        elif command_type == 'stop':
            self.status.status = 'stopped'
            self.update_status(status='stopped')
        else:
            logger.warning(f"Unknown command: {command_type}")
    
    def start_websocket_server(self):
        """Start WebSocket server"""
        if not self.enable_websocket:
            return
            
        async def run_server():
            server = await websockets.serve(
                self.websocket_handler,
                self.host,
                self.port
            )
            logger.info(f"WebSocket server started on ws://{self.host}:{self.port}")
            await server.wait_closed()
        
        # Run in separate thread
        self.websocket_thread = threading.Thread(target=lambda: asyncio.run(run_server()))
        self.websocket_thread.daemon = True
        self.websocket_thread.start()
    
    def start_http_server(self):
        """Start HTTP server for status and commands"""
        if not self.enable_http:
            return
            
        class BotHTTPHandler(BaseHTTPRequestHandler):
            def __init__(self, *args, **kwargs):
                self.bot = self.server.bot
                super().__init__(*args, **kwargs)
            
            def do_GET(self):
                if self.path == '/status':
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(json.dumps(asdict(self.bot.status)).encode())
                else:
                    self.send_response(404)
                    self.end_headers()
            
            def do_POST(self):
                if self.path == '/command':
                    content_length = int(self.headers['Content-Length'])
                    post_data = self.rfile.read(content_length)
                    
                    try:
                        command = json.loads(post_data.decode('utf-8'))
                        asyncio.run(self.bot.handle_command(None, command))
                        
                        self.send_response(200)
                        self.send_header('Content-Type', 'application/json')
                        self.send_header('Access-Control-Allow-Origin', '*')
                        self.end_headers()
                        self.wfile.write(json.dumps({'status': 'success'}).encode())
                    except Exception as e:
                        self.send_response(400)
                        self.send_header('Content-Type', 'application/json')
                        self.end_headers()
                        self.wfile.write(json.dumps({'error': str(e)}).encode())
                else:
                    self.send_response(404)
                    self.end_headers()
            
            def do_OPTIONS(self):
                self.send_response(200)
                self.send_header('Access-Control-Allow-Origin', '*')
                self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
                self.send_header('Access-Control-Allow-Headers', 'Content-Type')
                self.end_headers()
            
            def log_message(self, format, *args):
                # Suppress HTTP server logs
                pass
        
        # Create server with bot reference
        class BotHTTPServer(HTTPServer):
            def __init__(self, server_address, RequestHandlerClass, bot):
                self.bot = bot
                super().__init__(server_address, RequestHandlerClass)
        
        try:
            self.http_server = BotHTTPServer((self.host, self.port), BotHTTPHandler, self)
            logger.info(f"HTTP server started on http://{self.host}:{self.port}")
            
            # Run in separate thread
            self.http_thread = threading.Thread(target=self.http_server.serve_forever)
            self.http_thread.daemon = True
            self.http_thread.start()
            
        except Exception as e:
            logger.error(f"Failed to start HTTP server: {e}")
    
    def start(self):
        """Start the bot integration server"""
        if self.running:
            logger.warning("Bot integration server is already running")
            return
        
        self.running = True
        logger.info(f"Starting VALIS bot integration for: {self.name}")
        
        # Start servers
        self.start_websocket_server()
        self.start_http_server()
        
        # Start status update thread
        self.update_thread = threading.Thread(target=self._status_update_loop)
        self.update_thread.daemon = True
        self.update_thread.start()
        
        logger.info("VALIS bot integration started successfully")
    
    def stop(self):
        """Stop the bot integration server"""
        if not self.running:
            return
        
        self.running = False
        logger.info("Stopping VALIS bot integration...")
        
        # Stop HTTP server
        if self.http_server:
            self.http_server.shutdown()
        
        # Close WebSocket connections
        for websocket in self.websocket_clients.copy():
            try:
                asyncio.run(websocket.close())
            except:
                pass
        
        logger.info("VALIS bot integration stopped")
    
    def _status_update_loop(self):
        """Background thread for periodic status updates"""
        while self.running:
            try:
                # Broadcast current status every 5 seconds
                self.broadcast_status()
                time.sleep(5)
            except Exception as e:
                logger.error(f"Error in status update loop: {e}")
                time.sleep(5)

# Example usage and integration
if __name__ == "__main__":
    # Create bot instance
    bot = VALISBot(
        name="Example Trading Bot",
        strategy="trend-following",
        host="localhost",
        port=5000,
        exchange="binance",
        symbol="BTC/USDT"
    )
    
    # Set initial status
    bot.update_status(
        capital=10000.0,
        current_price=50000.0,
        pnl=0.0,
        status="running"
    )
    
    # Start the integration server
    bot.start()
    
    try:
        # Simulate trading activity
        while True:
            # Simulate price changes and P&L updates
            import random
            
            price_change = random.uniform(-0.02, 0.02)
            pnl_change = random.uniform(-100, 150)
            
            bot.update_status(
                current_price=bot.status.current_price * (1 + price_change),
                pnl=bot.status.pnl + pnl_change,
                capital=10000.0 + bot.status.pnl
            )
            
            time.sleep(10)  # Update every 10 seconds
            
    except KeyboardInterrupt:
        print("\nShutting down...")
        bot.stop() 