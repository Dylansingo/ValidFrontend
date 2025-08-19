#!/usr/bin/env python3
"""
Simple Test Bot for VALIS Trading Monitor
This bot simulates trading activity and exposes data via WebSocket
"""

import asyncio
import json
import random
import time
from datetime import datetime, timedelta
import websockets
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class TestBot:
    def __init__(self, name="TestBot", port=5001):
        self.name = name
        self.port = port
        self.running = False
        
        # Simulated trading data
        self.capital = 100000.0
        self.pnl = 0.0
        self.trades = []
        self.status = "running"
        self.connection_status = "connected"
        
        # Simulate some initial trades
        self._generate_initial_trades()
    
    def _generate_initial_trades(self):
        """Generate some fake historical trades"""
        base_time = datetime.now() - timedelta(days=7)
        for i in range(20):
            trade_time = base_time + timedelta(hours=i*8)
            trade = {
                "id": f"trade_{i}",
                "symbol": random.choice(["BTC/USDT", "ETH/USDT", "ADA/USDT"]),
                "side": random.choice(["buy", "sell"]),
                "amount": round(random.uniform(0.1, 2.0), 4),
                "price": round(random.uniform(100, 50000), 2),
                "timestamp": trade_time.isoformat(),
                "pnl": round(random.uniform(-500, 800), 2)
            }
            self.trades.append(trade)
    
    def _update_trading_data(self):
        """Simulate trading activity by updating data"""
        # Simulate price movements
        price_change = random.uniform(-0.02, 0.02)  # -2% to +2%
        self.capital *= (1 + price_change)
        
        # Simulate P&L changes
        pnl_change = random.uniform(-1000, 1500)
        self.pnl += pnl_change
        
        # Generate new trade occasionally
        if random.random() < 0.3:  # 30% chance of new trade
            # Create truly unique trade ID using timestamp
            trade_id = f"trade_{int(time.time() * 1000)}_{len(self.trades)}"
            
            trade = {
                "id": trade_id,
                "symbol": random.choice(["BTC/USDT", "ETH/USDT", "ADA/USDT"]),
                "side": random.choice(["buy", "sell"]),
                "amount": round(random.uniform(0.1, 2.0), 4),
                "price": round(random.uniform(100, 50000), 2),
                "timestamp": datetime.now().isoformat(),
                "pnl": round(random.uniform(-500, 800), 2)
            }
            self.trades.append(trade)
            
            # Keep only last 50 trades
            if len(self.trades) > 50:
                self.trades = self.trades[-50:]
        
        # Ensure capital doesn't go negative
        self.capital = max(self.capital, 1000)
        
        logger.info(f"Updated data - Capital: ${self.capital:,.2f}, P&L: ${self.pnl:,.2f}")
    
    def get_status_data(self):
        """Return current bot status data"""
        return {
            "name": self.name,
            "status": self.status,
            "capital": round(self.capital, 2),
            "pnl": round(self.pnl, 2),
            "trades_count": len(self.trades),
            "connection_status": self.connection_status,
            "last_update": datetime.now().isoformat(),
            "host": "localhost",
            "port": self.port,
            "protocol": "ws"
        }
    
    def get_trades_data(self):
        """Return recent trades data"""
        return {
            "trades": self.trades[-10:],  # Last 10 trades
            "total_trades": len(self.trades)
        }
    
    async def websocket_handler(self, websocket, path):
        """Handle WebSocket connections"""
        client_id = f"client_{id(websocket)}"
        logger.info(f"New WebSocket connection: {client_id}")
        
        try:
            # Send initial data
            await websocket.send(json.dumps({
                "type": "status",
                "data": self.get_status_data()
            }))
            
            # Keep connection alive and send updates
            while self.running:
                try:
                    # Wait for client message (ping/pong or commands)
                    try:
                        message = await asyncio.wait_for(websocket.recv(), timeout=1.0)
                        if message:
                            await self.handle_client_message(websocket, message)
                    except asyncio.TimeoutError:
                        pass  # No message received, continue
                    
                    # Send status update
                    await websocket.send(json.dumps({
                        "type": "status",
                        "data": self.get_status_data()
                    }))
                    
                    # Send trades update occasionally
                    if random.random() < 0.2:  # 20% chance
                        await websocket.send(json.dumps({
                            "type": "trades",
                            "data": self.get_trades_data()
                        }))
                    
                    await asyncio.sleep(2)  # Update every 2 seconds
                    
                except websockets.exceptions.ConnectionClosed:
                    break
                    
        except Exception as e:
            logger.error(f"WebSocket error for {client_id}: {e}")
        finally:
            logger.info(f"WebSocket connection closed: {client_id}")
    
    async def handle_client_message(self, websocket, message):
        """Handle messages from client"""
        try:
            data = json.loads(message)
            msg_type = data.get("type")
            
            if msg_type == "ping":
                await websocket.send(json.dumps({"type": "pong"}))
            elif msg_type == "get_status":
                await websocket.send(json.dumps({
                    "type": "status",
                    "data": self.get_status_data()
                }))
            elif msg_type == "get_trades":
                await websocket.send(json.dumps({
                    "type": "trades",
                    "data": self.get_trades_data()
                }))
            elif msg_type == "command":
                command = data.get("command")
                if command == "stop":
                    self.status = "stopped"
                    logger.info("Bot stopped by client command")
                elif command == "start":
                    self.status = "running"
                    logger.info("Bot started by client command")
                elif command == "pause":
                    self.status = "paused"
                    logger.info("Bot paused by client command")
                
                # Send updated status
                await websocket.send(json.dumps({
                    "type": "status",
                    "data": self.get_status_data()
                }))
                
        except json.JSONDecodeError:
            logger.warning(f"Invalid JSON message: {message}")
        except Exception as e:
            logger.error(f"Error handling message: {e}")
    
    async def start_server(self):
        """Start the WebSocket server"""
        self.running = True
        
        # Start data update loop
        asyncio.create_task(self._data_update_loop())
        
        # Start WebSocket server
        server = await websockets.serve(
            self.websocket_handler,
            "localhost",
            self.port
        )
        
        logger.info(f"Test bot '{self.name}' started on ws://localhost:{self.port}")
        logger.info("Press Ctrl+C to stop")
        
        try:
            await server.wait_closed()
        except KeyboardInterrupt:
            logger.info("Shutting down...")
            self.running = False
            server.close()
            await server.wait_closed()
    
    async def _data_update_loop(self):
        """Background loop to update trading data"""
        while self.running:
            if self.status == "running":
                self._update_trading_data()
            await asyncio.sleep(5)  # Update every 5 seconds

async def main():
    """Main function"""
    bot = TestBot(name="TestBot", port=5001)
    await bot.start_server()

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nBot stopped by user")
    except Exception as e:
        logger.error(f"Error starting bot: {e}") 