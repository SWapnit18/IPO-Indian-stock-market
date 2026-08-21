#!/bin/bash

echo "╔════════════════════════════════════════════════════════╗"
echo "║        IPO Hacker - Setup & Launch Script              ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js version: $(node -v)"
echo ""

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found!"
    echo "Please run this script from the project root directory."
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found!"
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo ""
    echo "⚠️  Please edit .env file and add your Upstox credentials:"
    echo "   - UPSTOX_CLIENT_ID"
    echo "   - UPSTOX_CLIENT_SECRET"
    echo ""
    echo "Get credentials from: https://upstox.com/developer/"
    echo ""
    read -p "Press Enter to continue after updating .env file..."
fi

# Create public directory if it doesn't exist
if [ ! -d "public" ]; then
    echo "📁 Creating public directory..."
    mkdir -p public
fi

# Copy HTML file to public directory
if [ -f "ipo-hacker-upstox.html" ]; then
    echo "📄 Copying frontend files..."
    cp ipo-hacker-upstox.html public/index.html
fi

echo ""
echo "🚀 Starting IPO Hacker server..."
echo ""
echo "╔════════════════════════════════════════════════════════╗"
echo "║  Server will start at: http://localhost:3000          ║"
echo "║                                                        ║"
echo "║  Press Ctrl+C to stop the server                      ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Start the server
npm start
