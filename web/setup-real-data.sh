#!/bin/bash

echo "🏈 Fantasy Football Assistant - Real Data Setup"
echo "=============================================="

# Check if we're in the web directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the web/ directory"
    exit 1
fi

echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "🚀 Starting development server..."
echo ""
echo "The app will now:"
echo "  1. Load real NFL player data from ESPN and Sleeper APIs"
echo "  2. Display current 2024 season information"
echo "  3. Provide live draft recommendations"
echo ""
echo "🔗 URLs to test:"
echo "  • Main App: http://localhost:3000"
echo "  • Player Database: http://localhost:3000/players"
echo "  • Draft Assistant: http://localhost:3000/draft"
echo "  • Real Data Test: http://localhost:3000/test-real-data"
echo ""
echo "📊 What's different now:"
echo "  ✅ Real NFL player data (not mock data)"
echo "  ✅ Current injury reports"
echo "  ✅ Live team rosters"
echo "  ✅ 2024 season projections"
echo "  ✅ Real ADP data from live drafts"
echo ""
echo "⚠️  Note: First load may take 10-30 seconds to fetch all data"
echo ""

# Start the development server
npm run dev
