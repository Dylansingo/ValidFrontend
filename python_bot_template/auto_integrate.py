#!/usr/bin/env python3
"""
VALIS Auto-Integration Script
Automatically integrates your existing Python bot with VALIS frontend
"""

import os
import sys
import json
import asyncio
import websockets
import threading
import time
from datetime import datetime
from typing import Dict, Any, Optional
import importlib.util
import inspect
from pathlib import Path

class VALISAutoIntegrator:
    def __init__(self, host: str = "localhost", port: int = 5001):
        self.host = host
        self.port = port
        self.clients = set()
        self.running = False
        self.bot_instance = None
        self.user_bots_dir = None
        self.integration_data = {
            'capital': 100000.0,
            'pnl': 0.0,
            'status': 'running',
            'last_update': datetime.now().isoformat(),
            'name': 'Auto-Integrated Bot',
            'host': host,
            'port': port
        }
        
    def scan_for_bot_files(self, directory: str = ".") -> Dict[str, Any]:
        """Scan directory for Python bot files and analyze them"""
        bot_info = {
            'python_files': [],
            'main_file': None,
            'has_trading_logic': False,
            'suggested_integration': 'websocket',
            'dependencies': []
        }
        
        for root, dirs, files in os.walk(directory):
            for file in files:
                if file.endswith('.py'):
                    file_path = os.path.join(root, file)
                    bot_info['python_files'].append(file_path)
                    
                    # Check if this looks like a main bot file
                    if self._is_main_bot_file(file_path):
                        bot_info['main_file'] = file_path
                        bot_info['has_trading_logic'] = True
                        
        return bot_info
    
    def _is_main_bot_file(self, file_path: str) -> bool:
        """Check if a Python file looks like a main bot file"""
        try:
            with open(file_path, 'r') as f:
                content = f.read().lower()
                
            # Look for trading-related keywords
            trading_keywords = [
                'trading', 'strategy', 'capital', 'pnl', 'profit', 'loss',
                'buy', 'sell', 'position', 'order', 'market', 'price'
            ]
            
            keyword_count = sum(1 for keyword in trading_keywords if keyword in content)
            return keyword_count >= 3  # At least 3 trading-related keywords
        except:
            return False
    
    def auto_integrate(self, bot_file_path: str) -> bool:
        """Automatically integrate with an existing bot file"""
        try:
            # Load the bot module
            spec = importlib.util.spec_from_file_location("bot_module", bot_file_path)
            bot_module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(bot_module)
            
            # Look for bot classes or functions
            bot_classes = []
            bot_functions = []
            
            for name, obj in inspect.getmembers(bot_module):
                if inspect.isclass(obj):
                    bot_classes.append((name, obj))
                elif inspect.isfunction(obj) and not name.startswith('_'):
                    bot_functions.append((name, obj))
            
            # Try to find and instantiate a bot class
            for class_name, bot_class in bot_classes:
                try:
                    # Try to create an instance
                    if hasattr(bot_class, '__init__'):
                        sig = inspect.signature(bot_class.__init__)
                        if len(sig.parameters) <= 1:  # Constructor takes no args or just self
                            self.bot_instance = bot_class()
                            print(f"✅ Successfully integrated with bot class: {class_name}")
                            return True
                except Exception as e:
                    print(f"⚠️  Could not instantiate {class_name}: {e}")
                    continue
            
            # If no class found, try to wrap the module
            if bot_functions:
                print(f"✅ Found {len(bot_functions)} functions, wrapping module for integration")
                self.bot_instance = bot_module
                return True
                
        except Exception as e:
            print(f"❌ Error integrating with {bot_file_path}: {e}")
            
        return False
    
    async def start_server(self):
        """Start the WebSocket server for VALIS frontend"""
        try:
            server = await websockets.serve(
                self.handle_client, 
                self.host, 
                self.port
            )
            print(f"🚀 VALIS Auto-Integration started on ws://{self.host}:{self.port}")
            print(f"📡 Your bot is now accessible from the VALIS frontend!")
            self.running = True
            
            # Start the integration loop
            await self.integration_loop()
            
        except Exception as e:
            print(f"❌ Failed to start VALIS integration: {e}")
            raise
    
    async def handle_client(self, websocket, path):
        """Handle VALIS frontend connections"""
        client_id = id(websocket)
        self.clients.add(websocket)
        print(f"🔌 VALIS frontend connected: client_{client_id}")
        
        try:
            async for message in websocket:
                try:
                    data = json.loads(message)
                    await self.handle_message(websocket, data)
                except json.JSONDecodeError:
                    print(f"⚠️  Invalid JSON message: {message}")
                    
        except websockets.exceptions.ConnectionClosed:
            print(f"🔌 VALIS frontend disconnected: client_{client_id}")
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
        try:
            if command == 'start':
                if hasattr(self.bot_instance, 'start'):
                    self.bot_instance.start()
                self.integration_data['status'] = 'running'
                print("▶️  Bot started from VALIS frontend")
                
            elif command == 'stop':
                if hasattr(self.bot_instance, 'stop'):
                    self.bot_instance.stop()
                self.integration_data['status'] = 'stopped'
                print("⏹️  Bot stopped from VALIS frontend")
                
            elif command == 'pause':
                if hasattr(self.bot_instance, 'pause'):
                    self.bot_instance.pause()
                self.integration_data['status'] = 'paused'
                print("⏸️  Bot paused from VALIS frontend")
                
            elif command == 'reset':
                if hasattr(self.bot_instance, 'reset'):
                    self.bot_instance.reset()
                self.integration_data['capital'] = 100000.0
                self.integration_data['pnl'] = 0.0
                print("🔄 Bot reset from VALIS frontend")
                
            await self.send_status(websocket)
            
        except Exception as e:
            print(f"⚠️  Error executing command '{command}': {e}")
    
    async def send_message(self, websocket, message: Dict[str, Any]):
        """Send a message to VALIS frontend"""
        try:
            await websocket.send(json.dumps(message))
        except Exception as e:
            print(f"❌ Failed to send message: {e}")
    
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
                print(f"❌ Failed to send to client: {e}")
                disconnected_clients.add(client)
        
        # Remove disconnected clients
        self.clients -= disconnected_clients
    
    async def send_status(self, websocket):
        """Send current bot status to VALIS frontend"""
        await self.send_message(websocket, {
            'type': 'status',
            'data': self.integration_data
        })
    
    def update_bot_data(self, capital: float = None, pnl: float = None, status: str = None):
        """Update bot data from external source"""
        if capital is not None:
            self.integration_data['capital'] = capital
        if pnl is not None:
            self.integration_data['pnl'] = pnl
        if status is not None:
            self.integration_data['status'] = status
            
        self.integration_data['last_update'] = datetime.now().isoformat()
    
    async def integration_loop(self):
        """Main integration loop - runs alongside your bot"""
        while self.running:
            try:
                # Try to get data from bot instance if available
                if self.bot_instance:
                    try:
                        if hasattr(self.bot_instance, 'get_capital'):
                            self.integration_data['capital'] = self.bot_instance.get_capital()
                        if hasattr(self.bot_instance, 'get_pnl'):
                            self.integration_data['pnl'] = self.bot_instance.get_pnl()
                        if hasattr(self.bot_instance, 'get_status'):
                            self.integration_data['status'] = self.bot_instance.get_status()
                    except Exception as e:
                        # Bot doesn't have these methods, use default values
                        pass
                
                # Broadcast status to VALIS frontend
                if self.clients:
                    await self.broadcast_status(self.integration_data)
                
                # Wait before next update
                await asyncio.sleep(5)
                
            except Exception as e:
                print(f"❌ Error in integration loop: {e}")
                await asyncio.sleep(1)
    
    def stop(self):
        """Stop the VALIS integration"""
        self.running = False
        print("🛑 VALIS integration stopped")

def main():
    """Main function to run the auto-integrator"""
    import argparse
    
    parser = argparse.ArgumentParser(description='VALIS Auto-Integration for Existing Bots')
    parser.add_argument('--host', default='localhost', help='Host to bind to (default: localhost)')
    parser.add_argument('--port', type=int, default=5001, help='Port to bind to (default: 5001)')
    parser.add_argument('--bot-file', help='Path to your existing bot file (optional)')
    parser.add_argument('--scan-dir', default='.', help='Directory to scan for bot files (default: current)')
    parser.add_argument('--valis-install', help='Path to VALIS installation directory (auto-detected if not specified)')
    
    args = parser.parse_args()
    
    print("🔍 VALIS Auto-Integration Starting...")
    print("=" * 50)
    
    # Create integrator
    integrator = VALISAutoIntegrator(host=args.host, port=args.port)
    
    # Auto-detect VALIS installation directory
    if not args.valis_install:
        # Try to find VALIS installation in common locations
        possible_paths = [
            Path.home() / "VALIS",
            Path.cwd().parent / "VALIS",
            Path.cwd().parent.parent / "VALIS"
        ]
        
        for path in possible_paths:
            if path.exists() and (path / "user_bots").exists():
                args.valis_install = str(path)
                print(f"🎯 Auto-detected VALIS installation: {path}")
                break
    
    # Set user bots directory
    if args.valis_install:
        valis_path = Path(args.valis_install)
        user_bots_path = valis_path / "user_bots"
        if user_bots_path.exists():
            integrator.user_bots_dir = user_bots_path
            print(f"📁 Using user bots directory: {user_bots_path}")
            
            # If no specific scan directory specified, use user_bots
            if args.scan_dir == '.':
                args.scan_dir = str(user_bots_path)
                print(f"🔍 Auto-scanning: {user_bots_path}")
        else:
            print(f"⚠️  User bots directory not found at: {user_bots_path}")
    
    # Try to integrate with existing bot
    if args.bot_file:
        print(f"🎯 Attempting to integrate with: {args.bot_file}")
        if integrator.auto_integrate(args.bot_file):
            print("✅ Auto-integration successful!")
        else:
            print("⚠️  Auto-integration failed, running in standalone mode")
    else:
        print(f"🔍 Scanning directory: {args.scan_dir}")
        bot_info = integrator.scan_for_bot_files(args.scan_dir)
        
        if bot_info['main_file']:
            print(f"🎯 Found potential bot file: {bot_info['main_file']}")
            if integrator.auto_integrate(bot_info['main_file']):
                print("✅ Auto-integration successful!")
            else:
                print("⚠️  Auto-integration failed, running in standalone mode")
        else:
            print("ℹ️  No bot files found, running in standalone mode")
            
            # If we have a user_bots directory, show helpful info
            if integrator.user_bots_dir:
                print()
                print("💡 To add your bot files:")
                print(f"   1. Copy your Python bot files to: {integrator.user_bots_dir}")
                print("   2. Restart this integration script")
                print("   3. Your bots will be automatically detected!")
                print()
                print("📁 Current user_bots directory contents:")
                try:
                    for item in integrator.user_bots_dir.iterdir():
                        if item.is_file():
                            print(f"   📄 {item.name}")
                        elif item.is_dir():
                            print(f"   📁 {item.name}/")
                except Exception as e:
                    print(f"   ❌ Error reading directory: {e}")
    
    print("=" * 50)
    print("🚀 Starting VALIS integration server...")
    print(f"📡 Connect your VALIS frontend to: ws://{args.host}:{args.port}")
    print("💡 Use Ctrl+C to stop")
    
    try:
        # Start the integration server
        asyncio.run(integrator.start_server())
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
        integrator.stop()
    except Exception as e:
        print(f"❌ Fatal error: {e}")
        integrator.stop()

if __name__ == "__main__":
    main() 