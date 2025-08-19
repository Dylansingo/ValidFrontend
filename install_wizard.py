#!/usr/bin/env python3
"""
VALIS Frontend Install Wizard
Automatically sets up VALIS Frontend and bot integration
"""

import os
import sys
import json
import subprocess
import platform
import shutil
from pathlib import Path

class VALISInstaller:
    def __init__(self):
        self.system = platform.system().lower()
        self.is_windows = self.system == "windows"
        self.is_macos = self.system == "darwin"
        self.is_linux = self.system == "linux"
        
        self.install_dir = Path.home() / "VALIS"
        self.frontend_dir = self.install_dir / "frontend"
        self.bot_dir = self.install_dir / "bot_integration"
        self.user_bots_dir = self.install_dir / "user_bots"
        
        self.required_tools = {
            "node": "Node.js (v16+)",
            "npm": "npm (comes with Node.js)",
            "python": "Python (v3.7+)",
            "pip": "pip (comes with Python)"
        }
        
    def print_banner(self):
        """Print the VALIS installer banner"""
        print("=" * 60)
        print("    🚀 VALIS Frontend Install Wizard")
        print("    Professional Trading Bot Dashboard")
        print("=" * 60)
        print()
        print("This wizard will:")
        print("✅ Install VALIS Frontend (React dashboard)")
        print("✅ Set up bot auto-integration system")
        print("✅ Configure everything automatically")
        print("✅ Create startup scripts for easy use")
        print("✅ Set up directory for your Python bot files")
        print()
        
    def check_requirements(self):
        """Check if required tools are installed"""
        print("🔍 Checking system requirements...")
        print()
        
        missing_tools = []
        
        for tool, description in self.required_tools.items():
            if shutil.which(tool):
                version = self.get_tool_version(tool)
                print(f"✅ {description}: {version}")
            else:
                print(f"❌ {description}: Not found")
                missing_tools.append(tool)
        
        print()
        
        if missing_tools:
            print("❌ Missing required tools:")
            for tool in missing_tools:
                print(f"   - {self.required_tools[tool]}")
            print()
            print("Please install the missing tools and run this wizard again.")
            print()
            
            if self.is_windows:
                print("Windows Installation:")
                print("1. Download Node.js from: https://nodejs.org/")
                print("2. Download Python from: https://python.org/")
                print("3. Make sure to check 'Add to PATH' during installation")
            elif self.is_macos:
                print("macOS Installation:")
                print("1. Install Homebrew: /bin/bash -c \"$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\"")
                print("2. Install Node.js: brew install node")
                print("3. Install Python: brew install python")
            else:
                print("Linux Installation:")
                print("1. Install Node.js: sudo apt install nodejs npm (Ubuntu/Debian)")
                print("2. Install Python: sudo apt install python3 python3-pip (Ubuntu/Debian)")
            
            return False
        
        return True
    
    def get_tool_version(self, tool):
        """Get version of a tool"""
        try:
            if tool == "node":
                result = subprocess.run([tool, "--version"], capture_output=True, text=True)
                return result.stdout.strip()
            elif tool == "python":
                result = subprocess.run([tool, "--version"], capture_output=True, text=True)
                return result.stdout.strip()
            elif tool == "npm":
                result = subprocess.run([tool, "--version"], capture_output=True, text=True)
                return result.stdout.strip()
            else:
                return "Installed"
        except:
            return "Unknown"
    
    def create_directories(self):
        """Create installation directories"""
        print("📁 Creating installation directories...")
        
        try:
            self.install_dir.mkdir(exist_ok=True)
            self.frontend_dir.mkdir(exist_ok=True)
            self.bot_dir.mkdir(exist_ok=True)
            self.user_bots_dir.mkdir(exist_ok=True)
            
            print(f"✅ Created: {self.install_dir}")
            print(f"✅ Created: {self.frontend_dir}")
            print(f"✅ Created: {self.bot_dir}")
            print(f"✅ Created: {self.user_bots_dir}")
            print()
            
        except Exception as e:
            print(f"❌ Error creating directories: {e}")
            return False
        
        return True
    
    def setup_user_bots_directory(self):
        """Set up the user bots directory with helpful files"""
        print("🤖 Setting up user bots directory...")
        
        try:
            # Create a README for the user bots directory
            readme_content = """# Your Python Bots Directory

This directory is where you should place your Python trading bot files.

## 📁 Directory Structure
```
user_bots/
├── my_trading_bot.py      # Your main bot file
├── requirements.txt        # Python dependencies
├── config.json            # Bot configuration
├── strategies/            # Strategy modules
└── data/                  # Data files
```

## 🚀 How to Use

1. **Copy your bot files** into this directory
2. **Run the bot integration** from the VALIS dashboard
3. **Your bot will be automatically detected** and integrated

## 🔧 Integration

VALIS will automatically:
- ✅ Detect your Python bot files
- ✅ Integrate with your existing code
- ✅ Provide real-time monitoring
- ✅ Allow control from the dashboard

## 📝 Example Bot Structure

```python
# my_trading_bot.py
class MyTradingBot:
    def __init__(self):
        self.capital = 100000
        self.status = "running"
    
    def get_capital(self):
        return self.capital
    
    def get_pnl(self):
        return self.pnl
    
    def get_status(self):
        return self.status
```

## 🎯 Next Steps

1. Copy your bot files here
2. Start VALIS Frontend
3. Run bot integration
4. Monitor your bot from the dashboard!

---
*This directory is managed by VALIS Frontend*
"""
            
            readme_file = self.user_bots_dir / "README.md"
            with open(readme_file, 'w') as f:
                f.write(readme_content)
            
            # Create a sample bot template
            sample_bot = self.user_bots_dir / "sample_bot.py"
            sample_content = """#!/usr/bin/env python3
"""
Sample Trading Bot Template
This is a template showing how to structure your bot for VALIS integration
"""

class SampleTradingBot:
    def __init__(self):
        self.capital = 100000.0
        self.pnl = 0.0
        self.status = "stopped"
        self.trades = []
    
    def start(self):
        \"\"\"Start the bot\"\"\"
        self.status = "running"
        print("Bot started")
    
    def stop(self):
        \"\"\"Stop the bot\"\"\"
        self.status = "stopped"
        print("Bot stopped")
    
    def pause(self):
        \"\"\"Pause the bot\"\"\"
        self.status = "paused"
        print("Bot paused")
    
    def get_capital(self):
        \"\"\"Get current capital\"\"\"
        return self.capital
    
    def get_pnl(self):
        \"\"\"Get current P&L\"\"\"
        return self.pnl
    
    def get_status(self):
        \"\"\"Get current status\"\"\"
        return self.status
    
    def simulate_trading(self):
        \"\"\"Simulate some trading activity\"\"\"
        if self.status == "running":
            # Simulate price changes
            import random
            change = random.uniform(-0.01, 0.01)
            self.capital *= (1 + change)
            self.pnl = self.capital - 100000.0

# Example usage
if __name__ == "__main__":
    bot = SampleTradingBot()
    print("Sample bot created. Use this as a template for your own bot!")
"""
            
            with open(sample_bot, 'w') as f:
                f.write(sample_content)
            
            # Create a requirements.txt template
            requirements_file = self.user_bots_dir / "requirements.txt"
            requirements_content = """# Python dependencies for your trading bot
# Add your bot's requirements here

# Example dependencies:
# requests>=2.25.0
# pandas>=1.3.0
# numpy>=1.21.0
# websockets>=11.0.3  # For VALIS integration
"""
            
            with open(requirements_file, 'w') as f:
                f.write(requirements_content)
            
            print("✅ Created user bots directory with helpful files")
            print("✅ Added sample bot template")
            print("✅ Added requirements.txt template")
            print("✅ Added README with instructions")
            print()
            
        except Exception as e:
            print(f"❌ Error setting up user bots directory: {e}")
            return False
        
        return True
    
    def copy_user_bot_files(self):
        """Ask user if they want to copy their bot files"""
        print("📁 Bot Files Setup")
        print("=" * 40)
        print()
        print("VALIS can automatically copy your existing Python bot files")
        print("to the correct directory for easy integration.")
        print()
        
        while True:
            choice = input("Would you like to copy your bot files now? (y/n): ").lower().strip()
            
            if choice in ['y', 'yes']:
                return self.copy_bot_files_interactive()
            elif choice in ['n', 'no']:
                print("✅ Skipping bot file copy. You can add them later.")
                print(f"📁 Your bot files should go in: {self.user_bots_dir}")
                print()
                return True
            else:
                print("Please enter 'y' or 'n'")
    
    def copy_bot_files_interactive(self):
        """Interactive bot file copying"""
        print()
        print("🔍 Bot Files Copy Setup")
        print("=" * 30)
        print()
        
        while True:
            print("Choose an option:")
            print("1. Copy from specific directory")
            print("2. Copy individual files")
            print("3. Skip for now")
            print()
            
            choice = input("Enter your choice (1-3): ").strip()
            
            if choice == "1":
                return self.copy_from_directory()
            elif choice == "2":
                return self.copy_individual_files()
            elif choice == "3":
                print("✅ Skipping bot file copy. You can add them later.")
                return True
            else:
                print("Please enter 1, 2, or 3")
    
    def copy_from_directory(self):
        """Copy bot files from a specific directory"""
        print()
        print("📂 Copy from Directory")
        print("=" * 25)
        print()
        
        while True:
            source_dir = input("Enter the path to your bot directory: ").strip()
            
            if not source_dir:
                print("Please enter a valid path")
                continue
            
            source_path = Path(source_dir)
            if not source_path.exists():
                print(f"❌ Directory not found: {source_dir}")
                continue
            
            if not source_path.is_dir():
                print(f"❌ Not a directory: {source_dir}")
                continue
            
            # Show what files will be copied
            python_files = list(source_path.glob("*.py"))
            other_files = list(source_path.glob("*"))
            
            print()
            print(f"📁 Found {len(python_files)} Python files:")
            for py_file in python_files:
                print(f"   - {py_file.name}")
            
            print()
            print(f"📄 Other files found:")
            for other_file in other_files:
                if other_file.name not in [f.name for f in python_files]:
                    print(f"   - {other_file.name}")
            
            print()
            confirm = input("Copy these files? (y/n): ").lower().strip()
            
            if confirm in ['y', 'yes']:
                return self.perform_copy(source_path)
            else:
                print("Copy cancelled. Trying again...")
    
    def copy_individual_files(self):
        """Copy individual bot files"""
        print()
        print("📄 Copy Individual Files")
        print("=" * 25)
        print()
        
        copied_files = []
        
        while True:
            print("Enter the path to a bot file (or 'done' to finish):")
            file_path = input("File path: ").strip()
            
            if file_path.lower() == 'done':
                break
            
            if not file_path:
                print("Please enter a valid path")
                continue
            
            source_file = Path(file_path)
            if not source_file.exists():
                print(f"❌ File not found: {file_path}")
                continue
            
            if not source_file.is_file():
                print(f"❌ Not a file: {file_path}")
                continue
            
            # Copy the file
            try:
                dest_file = self.user_bots_dir / source_file.name
                shutil.copy2(source_file, dest_file)
                copied_files.append(source_file.name)
                print(f"✅ Copied: {source_file.name}")
            except Exception as e:
                print(f"❌ Error copying {source_file.name}: {e}")
        
        if copied_files:
            print()
            print(f"✅ Successfully copied {len(copied_files)} files:")
            for file_name in copied_files:
                print(f"   - {file_name}")
            print()
            print(f"📁 Files are now in: {self.user_bots_dir}")
        
        return True
    
    def perform_copy(self, source_dir):
        """Perform the actual file copying"""
        try:
            copied_count = 0
            
            # Copy all files from source directory
            for item in source_dir.iterdir():
                if item.is_file():
                    dest_item = self.user_bots_dir / item.name
                    shutil.copy2(item, dest_item)
                    copied_count += 1
                    print(f"✅ Copied: {item.name}")
                elif item.is_dir():
                    # Copy subdirectories
                    dest_subdir = self.user_bots_dir / item.name
                    shutil.copytree(item, dest_subdir, dirs_exist_ok=True)
                    print(f"✅ Copied directory: {item.name}")
            
            print()
            print(f"✅ Successfully copied {copied_count} items")
            print(f"📁 Your bot files are now in: {self.user_bots_dir}")
            print()
            
            return True
            
        except Exception as e:
            print(f"❌ Error during copy: {e}")
            return False
    
    def install_frontend(self):
        """Install VALIS Frontend"""
        print("🌐 Installing VALIS Frontend...")
        print()
        
        try:
            # Check if we're in the right directory
            if not Path("package.json").exists():
                print("❌ package.json not found. Please run this wizard from the VALIS Frontend directory.")
                return False
            
            # Install dependencies
            print("📦 Installing Node.js dependencies...")
            result = subprocess.run(["npm", "install"], capture_output=True, text=True)
            
            if result.returncode != 0:
                print(f"❌ Error installing dependencies: {result.stderr}")
                return False
            
            print("✅ Dependencies installed successfully")
            
            # Build the frontend
            print("🔨 Building frontend for production...")
            result = subprocess.run(["npm", "run", "build"], capture_output=True, text=True)
            
            if result.returncode != 0:
                print(f"❌ Error building frontend: {result.stderr}")
                return False
            
            print("✅ Frontend built successfully")
            
            # Copy build files to frontend directory
            if Path("build").exists():
                if self.is_windows:
                    shutil.copytree("build", self.frontend_dir / "build", dirs_exist_ok=True)
                else:
                    shutil.copytree("build", self.frontend_dir / "build", dirs_exist_ok=True)
                print("✅ Frontend files copied to installation directory")
            
            print()
            return True
            
        except Exception as e:
            print(f"❌ Error installing frontend: {e}")
            return False
    
    def install_bot_integration(self):
        """Install bot integration system"""
        print("🤖 Installing bot integration system...")
        print()
        
        try:
            # Copy bot integration files
            bot_template_dir = Path("python_bot_template")
            if bot_template_dir.exists():
                # Copy auto-integration files
                integration_files = [
                    "auto_integrate.py",
                    "start_integration.bat",
                    "start_integration.sh",
                    "README_AUTO_INTEGRATION.md"
                ]
                
                for file_name in integration_files:
                    src_file = bot_template_dir / file_name
                    dst_file = self.bot_dir / file_name
                    
                    if src_file.exists():
                        shutil.copy2(src_file, dst_file)
                        print(f"✅ Copied: {file_name}")
                
                # Make shell script executable on Unix systems
                if not self.is_windows:
                    sh_script = self.bot_dir / "start_integration.sh"
                    if sh_script.exists():
                        os.chmod(sh_script, 0o755)
                        print("✅ Made start_integration.sh executable")
                
                print("✅ Bot integration system installed")
                print()
                return True
            else:
                print("❌ python_bot_template directory not found")
                return False
                
        except Exception as e:
            print(f"❌ Error installing bot integration: {e}")
            return False
    
    def create_startup_scripts(self):
        """Create startup scripts for easy launching"""
        print("🚀 Creating startup scripts...")
        print()
        
        try:
            if self.is_windows:
                # Create Windows startup script
                startup_script = self.install_dir / "start_valis.bat"
                with open(startup_script, 'w') as f:
                    f.write("@echo off\n")
                    f.write("echo ========================================\n")
                    f.write("echo    🚀 Starting VALIS Frontend\n")
                    f.write("echo ========================================\n")
                    f.write("echo.\n")
                    f.write(f"cd /d \"{self.frontend_dir}\"\n")
                    f.write("echo Opening dashboard in browser...\n")
                    f.write("start http://localhost:3000\n")
                    f.write("echo Starting development server...\n")
                    f.write("npm start\n")
                    f.write("pause\n")
                
                # Create bot integration startup script
                bot_startup = self.install_dir / "start_bot_integration.bat"
                with open(bot_startup, 'w') as f:
                    f.write("@echo off\n")
                    f.write("echo ========================================\n")
                    f.write("echo    🤖 Starting VALIS Bot Integration\n")
                    f.write("echo ========================================\n")
                    f.write("echo.\n")
                    f.write(f"cd /d \"{self.bot_dir}\"\n")
                    f.write("echo Starting auto-integration...\n")
                    f.write("echo Your bot files are in: " + str(self.user_bots_dir).replace('/', '\\') + "\n")
                    f.write("python auto_integrate.py --scan-dir \"" + str(self.user_bots_dir).replace('/', '\\') + "\" --port 5001\n")
                    f.write("pause\n")
                
                print("✅ Created: start_valis.bat")
                print("✅ Created: start_bot_integration.bat")
                
            else:
                # Create Unix startup scripts
                startup_script = self.install_dir / "start_valis.sh"
                with open(startup_script, 'w') as f:
                    f.write("#!/bin/bash\n")
                    f.write("echo '========================================'\n")
                    f.write("echo '    🚀 Starting VALIS Frontend'\n")
                    f.write("echo '========================================'\n")
                    f.write("echo ''\n")
                    f.write(f"cd \"{self.frontend_dir}\"\n")
                    f.write("echo 'Opening dashboard in browser...'\n")
                    f.write("open http://localhost:3000 2>/dev/null || xdg-open http://localhost:3000 2>/dev/null || echo 'Please open http://localhost:3000 in your browser'\n")
                    f.write("echo 'Starting development server...'\n")
                    f.write("npm start\n")
                
                # Create bot integration startup script
                bot_startup = self.install_dir / "start_bot_integration.sh"
                with open(bot_startup, 'w') as f:
                    f.write("#!/bin/bash\n")
                    f.write("echo '========================================'\n")
                    f.write("echo '    🤖 Starting VALIS Bot Integration'\n")
                    f.write("echo '========================================'\n")
                    f.write("echo ''\n")
                    f.write(f"cd \"{self.bot_dir}\"\n")
                    f.write("echo 'Starting auto-integration...'\n")
                    f.write("echo 'Your bot files are in: " + str(self.user_bots_dir) + "'\n")
                    f.write("python3 auto_integrate.py --scan-dir \"" + str(self.user_bots_dir) + "\" --port 5001\n")
                
                # Make scripts executable
                os.chmod(startup_script, 0o755)
                os.chmod(bot_startup, 0o755)
                
                print("✅ Created: start_valis.sh")
                print("✅ Created: start_bot_integration.sh")
            
            print()
            return True
            
        except Exception as e:
            print(f"❌ Error creating startup scripts: {e}")
            return False
    
    def create_config_file(self):
        """Create configuration file"""
        print("⚙️  Creating configuration file...")
        print()
        
        try:
            config = {
                "installation": {
                    "date": str(Path().cwd()),
                    "frontend_dir": str(self.frontend_dir),
                    "bot_dir": str(self.bot_dir),
                    "user_bots_dir": str(self.user_bots_dir),
                    "system": self.system
                },
                "defaults": {
                    "port": 5001,
                    "host": "localhost",
                    "update_interval": 5,
                    "bot_scan_directory": str(self.user_bots_dir)
                }
            }
            
            config_file = self.install_dir / "valis_config.json"
            with open(config_file, 'w') as f:
                json.dump(config, f, indent=2)
            
            print("✅ Created: valis_config.json")
            print()
            return True
            
        except Exception as e:
            print(f"❌ Error creating config file: {e}")
            return False
    
    def create_readme(self):
        """Create installation README"""
        print("📖 Creating installation README...")
        print()
        
        try:
            readme_content = f"""# VALIS Frontend - Installation Complete! 🎉

## 🚀 Quick Start

### 1. Start VALIS Frontend
```bash
# Windows
{self.install_dir}\\start_valis.bat

# macOS/Linux
{self.install_dir}/start_valis.sh
```

### 2. Start Bot Integration
```bash
# Windows
{self.install_dir}\\start_bot_integration.bat

# macOS/Linux
{self.install_dir}/start_bot_integration.sh
```

### 3. Open Dashboard
- Frontend will open at: http://localhost:3000
- Bot integration runs on: ws://localhost:5001

## 📁 Installation Directory
{self.install_dir}

## 🤖 Your Bot Files
**Your Python bot files are located at:**
{self.user_bots_dir}

**To add more bot files:**
1. Copy your .py files to the user_bots directory
2. Restart the bot integration
3. Your bots will be automatically detected!

## 🔧 What Was Installed
- ✅ VALIS Frontend (React dashboard)
- ✅ Bot auto-integration system
- ✅ User bots directory (for your Python files)
- ✅ Startup scripts for easy launching
- ✅ Configuration files

## 🎯 Next Steps
1. **Start the frontend** using the startup script
2. **Run bot integration** - it will automatically scan your bot files
3. **Your bots will appear** in the VALIS dashboard automatically
4. **Monitor and control** your trading bots!

## 📚 Documentation
- Bot Integration: {self.bot_dir}/README_AUTO_INTEGRATION.md
- Main README: {self.install_dir}/README.md
- User Bots: {self.user_bots_dir}/README.md

## 🔍 Bot Detection
VALIS automatically detects Python files in your user_bots directory:
- Looks for trading-related keywords
- Identifies bot classes and functions
- Integrates without code changes
- Provides real-time monitoring

## 🆘 Support
If you encounter issues, check the documentation or create a GitHub issue.

---
**Installation completed successfully!** 🎉

**Your bot files are ready at:** {self.user_bots_dir}
"""
            
            readme_file = self.install_dir / "INSTALLATION_README.md"
            with open(readme_file, 'w') as f:
                f.write(readme_content)
            
            print("✅ Created: INSTALLATION_README.md")
            print()
            return True
            
        except Exception as e:
            print(f"❌ Error creating README: {e}")
            return False
    
    def run_installation(self):
        """Run the complete installation"""
        self.print_banner()
        
        # Check requirements
        if not self.check_requirements():
            input("Press Enter to exit...")
            return False
        
        # Confirm installation
        print("Ready to install VALIS Frontend and bot integration system.")
        print(f"Installation directory: {self.install_dir}")
        print(f"Your bot files will go in: {self.user_bots_dir}")
        print()
        
        confirm = input("Continue with installation? (y/N): ").lower().strip()
        if confirm not in ['y', 'yes']:
            print("Installation cancelled.")
            return False
        
        print()
        print("🚀 Starting installation...")
        print("=" * 60)
        print()
        
        # Run installation steps
        steps = [
            ("Creating directories", self.create_directories),
            ("Setting up user bots directory", self.setup_user_bots_directory),
            ("Installing frontend", self.install_frontend),
            ("Installing bot integration", self.install_bot_integration),
            ("Setting up bot files", self.copy_user_bot_files),
            ("Creating startup scripts", self.create_startup_scripts),
            ("Creating configuration", self.create_config_file),
            ("Creating documentation", self.create_readme)
        ]
        
        for step_name, step_func in steps:
            print(f"🔄 {step_name}...")
            if not step_func():
                print(f"❌ Installation failed at: {step_name}")
                input("Press Enter to exit...")
                return False
            print()
        
        # Installation complete
        print("=" * 60)
        print("🎉 Installation completed successfully!")
        print("=" * 60)
        print()
        print(f"📁 Installation directory: {self.install_dir}")
        print(f"🤖 Your bot files directory: {self.user_bots_dir}")
        print()
        print("🚀 To get started:")
        print()
        
        if self.is_windows:
            print(f"1. Double-click: {self.install_dir}\\start_valis.bat")
            print(f"2. Double-click: {self.install_dir}\\start_bot_integration.bat")
        else:
            print(f"1. Run: {self.install_dir}/start_valis.sh")
            print(f"2. Run: {self.install_dir}/start_bot_integration.sh")
        
        print()
        print("📖 See INSTALLATION_README.md for detailed instructions.")
        print()
        print("🎯 **Key Benefit**: Everything runs from one place!")
        print("   - Your bot files are automatically detected")
        print("   - No need to navigate between directories")
        print("   - Integration happens automatically")
        print()
        
        input("Press Enter to exit...")
        return True

def main():
    """Main function"""
    try:
        installer = VALISInstaller()
        installer.run_installation()
    except KeyboardInterrupt:
        print("\n\nInstallation interrupted by user.")
    except Exception as e:
        print(f"\n\n❌ Unexpected error: {e}")
        input("Press Enter to exit...")

if __name__ == "__main__":
    main() 