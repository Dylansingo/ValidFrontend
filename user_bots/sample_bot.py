#!/usr/bin/env python3
"""
Sample Trading Bot Template for VALIS Integration
Copy this file and modify it for your own trading bot!
"""

import time
import random
from datetime import datetime

class SampleTradingBot:
    """
    Sample trading bot that demonstrates VALIS integration.
    
    This bot simulates trading activity and provides the methods
    that VALIS needs for automatic integration.
    """
    
    def __init__(self):
        """Initialize the bot with starting values"""
        self.capital = 100000.0  # Starting capital
        self.pnl = 0.0           # Profit/Loss
        self.status = "stopped"  # Bot status
        self.trades = []         # Trade history
        self.last_update = datetime.now()
        
        # Trading parameters
        self.trade_frequency = 5  # seconds between trades
        self.volatility = 0.02    # 2% max price change per trade
        
        print(f"🤖 Sample Trading Bot initialized with ${self.capital:,.2f} capital")
    
    # === REQUIRED METHODS FOR VALIS INTEGRATION ===
    
    def get_capital(self):
        """Return current capital (REQUIRED for VALIS)"""
        return self.capital
    
    def get_pnl(self):
        """Return current profit/loss (REQUIRED for VALIS)"""
        return self.pnl
    
    def get_status(self):
        """Return current bot status (REQUIRED for VALIS)"""
        return self.status
    
    # === OPTIONAL BOT CONTROL METHODS ===
    
    def start(self):
        """Start the bot (optional but recommended)"""
        if self.status != "running":
            self.status = "running"
            print(f"🚀 Bot started at {datetime.now().strftime('%H:%M:%S')}")
            print(f"💰 Current capital: ${self.capital:,.2f}")
        else:
            print("⚠️  Bot is already running")
    
    def stop(self):
        """Stop the bot (optional but recommended)"""
        if self.status != "stopped":
            self.status = "stopped"
            print(f"🛑 Bot stopped at {datetime.now().strftime('%H:%M:%S')}")
            print(f"💰 Final capital: ${self.capital:,.2f}")
            print(f"📊 Final P&L: ${self.pnl:,.2f}")
        else:
            print("⚠️  Bot is already stopped")
    
    def pause(self):
        """Pause the bot (optional but recommended)"""
        if self.status == "running":
            self.status = "paused"
            print(f"⏸️  Bot paused at {datetime.now().strftime('%H:%M:%S')}")
        elif self.status == "paused":
            self.status = "running"
            print(f"▶️  Bot resumed at {datetime.now().strftime('%H:%M:%S')}")
        else:
            print("⚠️  Bot must be running to pause")
    
    def reset(self):
        """Reset bot to initial state (optional)"""
        self.capital = 100000.0
        self.pnl = 0.0
        self.status = "stopped"
        self.trades = []
        print("🔄 Bot reset to initial state")
        print(f"💰 Capital reset to: ${self.capital:,.2f}")
    
    # === TRADING SIMULATION METHODS ===
    
    def simulate_trade(self):
        """Simulate a single trade (for demonstration)"""
        if self.status != "running":
            return
        
        # Simulate price movement
        price_change = random.uniform(-self.volatility, self.volatility)
        old_capital = self.capital
        self.capital *= (1 + price_change)
        self.pnl = self.capital - 100000.0
        
        # Record trade
        trade = {
            'timestamp': datetime.now(),
            'price_change': price_change,
            'old_capital': old_capital,
            'new_capital': self.capital,
            'pnl': self.pnl
        }
        self.trades.append(trade)
        
        # Update timestamp
        self.last_update = datetime.now()
        
        # Print trade info (optional)
        if abs(price_change) > 0.01:  # Only print significant changes
            direction = "📈" if price_change > 0 else "📉"
            print(f"{direction} Trade: {price_change:+.2%} | Capital: ${self.capital:,.2f} | P&L: ${self.pnl:,.2f}")
    
    def run_simulation(self, duration=60):
        """Run trading simulation for specified duration (for testing)"""
        print(f"🎯 Starting simulation for {duration} seconds...")
        self.start()
        
        start_time = time.time()
        while time.time() - start_time < duration and self.status == "running":
            self.simulate_trade()
            time.sleep(self.trade_frequency)
        
        self.stop()
        print("✅ Simulation complete!")
    
    # === ADDITIONAL UTILITY METHODS ===
    
    def get_trade_count(self):
        """Return number of trades executed"""
        return len(self.trades)
    
    def get_performance_summary(self):
        """Return performance summary"""
        return {
            'capital': self.capital,
            'pnl': self.pnl,
            'pnl_percentage': (self.pnl / 100000.0) * 100,
            'trade_count': len(self.trades),
            'status': self.status,
            'last_update': self.last_update.isoformat()
        }
    
    def set_volatility(self, new_volatility):
        """Set trading volatility (0.01 = 1%, 0.05 = 5%)"""
        if 0 < new_volatility < 0.5:
            self.volatility = new_volatility
            print(f"📊 Volatility set to {new_volatility:.1%}")
        else:
            print("❌ Volatility must be between 1% and 50%")

# === EXAMPLE USAGE ===
if __name__ == "__main__":
    print("🚀 VALIS Sample Bot - Testing Mode")
    print("=" * 50)
    
    # Create bot instance
    bot = SampleTradingBot()
    
    # Demonstrate basic functionality
    print("\n🔧 Testing basic methods:")
    print(f"Capital: ${bot.get_capital():,.2f}")
    print(f"Status: {bot.get_status()}")
    print(f"P&L: ${bot.get_pnl():,.2f}")
    
    # Run a quick simulation
    print("\n🎯 Running 30-second simulation...")
    bot.run_simulation(30)
    
    # Show final results
    print("\n📊 Final Results:")
    summary = bot.get_performance_summary()
    for key, value in summary.items():
        if key == 'pnl_percentage':
            print(f"{key.replace('_', ' ').title()}: {value:.2f}%")
        elif key == 'capital' or key == 'pnl':
            print(f"{key.replace('_', ' ').title()}: ${value:,.2f}")
        else:
            print(f"{key.replace('_', ' ').title()}: {value}")
    
    print("\n💡 To use this bot with VALIS:")
    print("1. Copy this file to your user_bots directory")
    print("2. Modify the trading logic for your needs")
    print("3. Start VALIS - your bot will appear automatically!")
    print("\n�� Happy Trading!") 