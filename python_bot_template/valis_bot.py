#!/usr/bin/env python3
"""
VALIS Trading Bot Template
A simple template for creating trading bots that can connect to the VALIS Frontend
"""

import asyncio
import json
import logging
import random
import time
from datetime import datetime
from typing import Dict, Any, Optional

# WebSocket server for frontend communication
try:
    import websockets
except ImportError:
    print("websockets not found. Install with: pip install websockets")
    exit(1)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class VALISBot:
    def __init__(self, host: str = "localhost", port: int = 5001, name: str = "VALIS Bot"):
        self.host = host
        self.port = port
        self.name = name
        self.clients = set()
        self.running = False
        
        # Bot state
        self.capital = 100000.0  # Starting capital
        self.pnl = 0.0
        self.status = "running"
        self.trades = []
        
        # Trading simulation
        self.last_update = datetime.now()
        self.update_interval = 5  # Update every 5 seconds
        
    async def start_server(self):
        """Start the WebSocket server"""
        try:
            server = await websockets.serve(
                self.handle_client, 
                self.host, 
                self.port
            )
            logger.info(f"VALIS Bot '{self.name}' started on ws://{self.host}:{self.port}")
            logger.info(f"Connect your VALIS Frontend to this bot")
            
            self.running = True
            
            # Start the main bot loop
            await self.bot_loop()
            
        except Exception as e:
            logger.error(f"Failed to start server: {e}")
            raise
    
    async def handle_client(self, websocket, path):
        """Handle incoming WebSocket connections"""
        client_id = id(websocket)
        self.clients.add(websocket)
        logger.info(f"New WebSocket connection: client_{client_id}")
        
        try:
            async for message in websocket:
                try:
                    data = json.loads(message)
                    await self.handle_message(websocket, data)
                except json.JSONDecodeError:
                    logger.error(f"Invalid JSON message: {message}")
                    
        except websockets.exceptions.ConnectionClosed:
            logger.info(f"WebSocket connection closed: client_{client_id}")
        except Exception as e:
            logger.error(f"Error handling client {client_id}: {e}")
        finally:
            self.clients.remove(websocket)
            logger.info(f"Client {client_id} disconnected")
    
    async def handle_message(self, websocket, data: Dict[str, Any]):
        """Handle incoming messages from the frontend"""
        message_type = data.get('type')
        
        if message_type == 'ping':
            # Respond to ping with pong
            await self.send_message(websocket, {
                'type': 'pong',
                'timestamp': time.time()
            })
            
        elif message_type == 'command':
            # Handle commands from frontend
            command = data.get('command')
            await self.execute_command(websocket, command)
            
        elif message_type == 'get_status':
            # Send current bot status
            await self.send_status(websocket)
            
        else:
            logger.info(f"Unknown message type: {message_type}")
    
    async def execute_command(self, websocket, command: str):
        """Execute commands from the frontend"""
        if command == 'start':
            self.status = "running"
            await self.send_status(websocket)
            logger.info("Bot started")
            
        elif command == 'stop':
            self.status = "stopped"
            await self.send_status(websocket)
            logger.info("Bot stopped")
            
        elif command == 'pause':
            self.status = "paused"
            await self.send_status(websocket)
            logger.info("Bot paused")
            
        elif command == 'reset':
            self.capital = 100000.0
            self.pnl = 0.0
            self.trades = []
            await self.send_status(websocket)
            logger.info("Bot reset")
            
        else:
            logger.warning(f"Unknown command: {command}")
    
    async def send_message(self, websocket, message: Dict[str, Any]):
        """Send a message to a specific client"""
        try:
            await websocket.send(json.dumps(message))
        except Exception as e:
            logger.error(f"Failed to send message: {e}")
    
    async def broadcast_message(self, message: Dict[str, Any]):
        """Broadcast a message to all connected clients"""
        if not self.clients:
            return
            
        disconnected_clients = set()
        for client in self.clients:
            try:
                await client.send(json.dumps(message))
            except Exception as e:
                logger.error(f"Failed to send to client: {e}")
                disconnected_clients.add(client)
        
        # Remove disconnected clients
        self.clients -= disconnected_clients
    
    async def send_status(self, websocket):
        """Send current bot status to a client"""
        status_message = {
            'type': 'status',
            'data': {
                'capital': round(self.capital, 2),
                'pnl': round(self.pnl, 2),
                'status': self.status,
                'last_update': self.last_update.isoformat(),
                'name': self.name,
                'host': self.host,
                'port': self.port
            }
        }
        await self.send_message(websocket, status_message)
    
    async def send_trades(self, websocket):
        """Send trade history to a client"""
        trades_message = {
            'type': 'trades',
            'data': {
                'trades': self.trades[-50:],  # Last 50 trades
                'total_trades': len(self.trades)
            }
        }
        await self.send_message(websocket, trades_message)
    
    def simulate_trading(self):
        """Simulate trading activity"""
        if self.status != "running":
            return
            
        # Simulate market movements
        price_change = random.uniform(-0.02, 0.02)  # -2% to +2%
        self.capital *= (1 + price_change)
        
        # Update P&L
        self.pnl = self.capital - 100000.0
        
        # Simulate occasional trades
        if random.random() < 0.1:  # 10% chance of trade
            trade = {
                'id': len(self.trades) + 1,
                'timestamp': datetime.now().isoformat(),
                'type': 'buy' if random.random() < 0.5 else 'sell',
                'amount': random.uniform(100, 1000),
                'price': random.uniform(90, 110)
            }
            self.trades.append(trade)
        
        self.last_update = datetime.now()
    
    async def bot_loop(self):
        """Main bot loop"""
        while self.running:
            try:
                # Simulate trading
                self.simulate_trading()
                
                # Broadcast status to all clients
                if self.clients:
                    await self.broadcast_message({
                        'type': 'status',
                        'data': {
                            'capital': round(self.capital, 2),
                            'pnl': round(self.pnl, 2),
                            'status': self.status,
                            'last_update': self.last_update.isoformat()
                        }
                    })
                    
                    # Occasionally send trades
                    if self.trades and random.random() < 0.2:
                        await self.broadcast_message({
                            'type': 'trades',
                            'data': {
                                'trades': self.trades[-10:],
                                'total_trades': len(self.trades)
                            }
                        })
                
                # Wait for next update
                await asyncio.sleep(self.update_interval)
                
            except Exception as e:
                logger.error(f"Error in bot loop: {e}")
                await asyncio.sleep(1)
    
    def stop(self):
        """Stop the bot"""
        self.running = False
        logger.info("Bot stopped")

async def main():
    """Main function"""
    import argparse
    
    parser = argparse.ArgumentParser(description='VALIS Trading Bot')
    parser.add_argument('--host', default='localhost', help='Host to bind to (default: localhost)')
    parser.add_argument('--port', type=int, default=5001, help='Port to bind to (default: 5001)')
    parser.add_argument('--name', default='VALIS Bot', help='Bot name (default: VALIS Bot)')
    
    args = parser.parse_args()
    
    # Create and start the bot
    bot = VALISBot(host=args.host, port=args.port, name=args.name)
    
    try:
        await bot.start_server()
    except KeyboardInterrupt:
        logger.info("Shutting down...")
        bot.stop()
    except Exception as e:
        logger.error(f"Fatal error: {e}")
        bot.stop()

if __name__ == "__main__":
    asyncio.run(main()) 