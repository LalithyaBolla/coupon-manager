#!/usr/bin/env python3
"""
Startup script for Enhanced AI Chatbot Backend
Provides easy way to start the Flask NLP server with proper configuration
"""

import os
import sys
import subprocess
import time
import requests
from pathlib import Path

def check_dependencies():
    """Check if required Python packages are installed"""
    required_packages = ['flask', 'flask_cors']
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print("❌ Missing required packages:")
        for package in missing_packages:
            print(f"   - {package}")
        print("\n📦 Install missing packages with:")
        print("   pip install -r requirements.txt")
        return False
    
    return True

def check_port_availability(port=5000):
    """Check if the specified port is available"""
    try:
        response = requests.get(f'http://localhost:{port}/api/health', timeout=2)
        if response.status_code == 200:
            print(f"⚠️  Port {port} is already in use by another Flask server")
            data = response.json()
            service = data.get('service', 'Unknown Service')
            version = data.get('version', 'Unknown Version')
            print(f"   Running: {service} {version}")
            return False
    except requests.exceptions.RequestException:
        # Port is available
        pass
    
    return True

def start_flask_server():
    """Start the Flask server"""
    print("🚀 Starting Enhanced AI Chatbot Backend...")
    print("📡 Server will be available at http://localhost:5000")
    print("🧠 Advanced NLP features enabled")
    print("✨ Ready to understand complex coupon queries!")
    print("\n" + "="*50)
    
    # Set environment variables for Flask
    env = os.environ.copy()
    env['FLASK_APP'] = 'app.py'
    env['FLASK_ENV'] = 'development'
    env['FLASK_DEBUG'] = '1'
    
    try:
        # Start Flask server
        subprocess.run([sys.executable, 'app.py'], env=env, check=True)
    except KeyboardInterrupt:
        print("\n\n🛑 Server stopped by user")
    except subprocess.CalledProcessError as e:
        print(f"\n❌ Server failed to start: {e}")
        return False
    except FileNotFoundError:
        print("❌ app.py not found in current directory")
        return False
    
    return True

def show_usage_info():
    """Show usage information"""
    print("\n📚 Usage Information:")
    print("="*30)
    print("1. Frontend Integration:")
    print("   - Open dashboard.html in your browser")
    print("   - Click the chatbot button (🤖) in bottom right")
    print("   - The chatbot will automatically use the backend if available")
    print()
    print("2. Test the Backend:")
    print("   - Run: python test_ai_chatbot.py")
    print("   - Or test specific query: python test_ai_chatbot.py --query 'Best Swiggy coupon'")
    print()
    print("3. API Endpoints:")
    print("   - POST /api/chat - Process chat queries")
    print("   - GET /api/health - Health check")
    print("   - GET / - API documentation")
    print()
    print("4. Sample Queries to Test:")
    print("   - 'Best coupon for Swiggy'")
    print("   - 'Any coupons expiring soon?'")
    print("   - 'How can I save more on Amazon?'")
    print("   - 'Show me all food coupons'")

def main():
    """Main startup function"""
    print("Enhanced AI Chatbot Backend Startup")
    print("="*40)
    
    # Check if we're in the right directory
    if not Path('app.py').exists():
        print("❌ app.py not found. Please run this script from the project directory.")
        return False
    
    # Check dependencies
    print("🔍 Checking dependencies...")
    if not check_dependencies():
        return False
    print("✅ All dependencies available")
    
    # Check port availability
    print("🔍 Checking port availability...")
    if not check_port_availability():
        response = input("\nDo you want to continue anyway? (y/N): ")
        if response.lower() != 'y':
            return False
    print("✅ Port 5000 is available")
    
    # Show usage info
    show_usage_info()
    
    # Ask user if they want to start
    print("\n" + "="*50)
    response = input("Start the Enhanced AI Chatbot Backend? (Y/n): ")
    if response.lower() in ['', 'y', 'yes']:
        return start_flask_server()
    else:
        print("👋 Startup cancelled by user")
        return True

if __name__ == '__main__':
    try:
        success = main()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\n👋 Goodbye!")
        sys.exit(0)