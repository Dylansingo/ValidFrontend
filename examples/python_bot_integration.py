#!/usr/bin/env python3
"""
VALIS Trading Monitor - Python Bot Integration Example

This example demonstrates how to connect a Python trading bot to the VALIS Trading Monitor
desktop application. The bot sends real-time data including capital, P&L, and status updates.

Requirements:
- Python 3.7+
- No external dependencies required (uses standard library only)

Usage:
    python python_bot_integration.py
"""

import socket
import json
import time
import threading
import random
from datetime import datetime
from typing import Dict, Any


class TradingBotMonitor:
    """
    A simple trading bot monitor that connects to the VALIS Trading Monitor application.
    
    This class simulates a trading bot and sends data to the desktop application
    for monitoring and visualization.
    """
    
    def __init__(self, host: str = 'localhost', port: int = 5000):
        """
        Initialize the trading bot monitor.
        
        Args:
            host: Host address to connect to (default: localhost)
            port: Port number to connect to (default: 5000)
        """
        self.host = host
        self.port = port
        self.socket = None
        self.running = False
        self.bot_data = {
            "bot_id": "example_bot_001",
            "name": "Example Trading Bot",
            "strategy": "trend-following",
            "status": "running",
            "capital": 10000.0,
            "current_price": 50000.0,
            "pnl": 0.0,
            "exchange": "binance",
            "symbol": "BTC/USDT",
            "risk_level": "medium",
            "trades_count": 0,
            "win_rate": 0.0,
            "max_drawdown": 0.0,
            "timestamp": time.time()
        }
        
    def start(self) -> bool:
        """
        Start the trading bot monitor and connect to the application.
        
        Returns:
            bool: True if connection successful, False otherwise
        """
        try:
            print(f"Connecting to VALIS Trading Monitor at {self.host}:{self.port}...")
            self.socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            self.socket.connect((self.host, self.port))
            self.running = True
            
            # Start the monitoring loop in a separate thread
            monitor_thread = threading.Thread(target=self._monitor_loop, daemon=True)
            monitor_thread.start()
            
            print("✅ Successfully connected to VALIS Trading Monitor!")
            print(f"Bot ID: {self.bot_data['bot_id']}")
            print(f"Strategy: {self.bot_data['strategy']}")
            print(f"Initial Capital: ${self.bot_data['capital']:,.2f}")
            print("\nPress Ctrl+C to stop the bot...")
            
            return True
            
        except ConnectionRefusedError:
            print("❌ Connection refused. Make sure the VALIS Trading Monitor is running.")
            return False
        except Exception as e:
            print(f"❌ Failed to connect: {e}")
            return False
    
    def _monitor_loop(self):
        """
        Main monitoring loop that sends bot data to the application.
        """
        while self.running:
            try:
                # Update bot data with simulated trading activity
                self._update_bot_data()
                
                # Send data to the application
                data_json = json.dumps(self.bot_data)
                self.socket.send(data_json.encode('utf-8'))
                
                # Wait before next update
                time.sleep(5)
                
            except Exception as e:
                print(f"❌ Error sending data: {e}")
                break
        
        self._cleanup()
    
    def _update_bot_data(self):
        """
        Update bot data with simulated trading activity.
        """
        # Simulate price movements
        price_change = random.uniform(-0.02, 0.02)  # ±2% price change
        self.bot_data['current_price'] *= (1 + price_change)
        
        # Simulate P&L changes
        pnl_change = random.uniform(-100, 150)  # Random P&L change
        self.bot_data['pnl'] += pnl_change
        
        # Update capital (capital + P&L)
        self.bot_data['capital'] = 10000.0 + self.bot_data['pnl']
        
        # Simulate trade execution
        if random.random() < 0.3:  # 30% chance of trade
            self.bot_data['trades_count'] += 1
            
            # Update win rate
            if pnl_change > 0:
                self.bot_data['win_rate'] = min(100.0, self.bot_data['win_rate'] + 0.5)
            else:
                self.bot_data['win_rate'] = max(0.0, self.bot_data['win_rate'] - 0.3)
        
        # Simulate status changes
        if random.random() < 0.05:  # 5% chance of status change
            statuses = ['running', 'paused', 'running']
            self.bot_data['status'] = random.choice(statuses)
        
        # Update timestamp
        self.bot_data['timestamp'] = time.time()
        
        # Calculate max drawdown
        if self.bot_data['pnl'] < 0:
            drawdown = abs(self.bot_data['pnl']) / 10000.0 * 100
            self.bot_data['max_drawdown'] = max(self.bot_data['max_drawdown'], drawdown)
    
    def _cleanup(self):
        """
        Clean up resources when stopping the bot.
        """
        if self.socket:
            try:
                self.socket.close()
            except:
                pass
        print("\n🛑 Bot monitor stopped.")
    
    def stop(self):
        """
        Stop the trading bot monitor.
        """
        self.running = False
        self._cleanup()


def main():
    """
    Main function to run the trading bot monitor.
    """
    print("🚀 VALIS Trading Monitor - Python Bot Integration")
    print("=" * 50)
    
    # Create and start the bot monitor
    bot = TradingBotMonitor()
    
    if bot.start():
        try:
            # Keep the main thread alive
            while bot.running:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n\n🛑 Received stop signal...")
        finally:
            bot.stop()
    else:
        print("\n💡 Troubleshooting tips:")
        print("1. Make sure the VALIS Trading Monitor desktop app is running")
        print("2. Check if the connection port (5000) is available")
        print("3. Verify your firewall settings")
        print("4. Try running the app as administrator if on Windows")


if __name__ == "__main__":
    main() 