#!/bin/bash
# SmartCart AI - Unified Startup Script

echo "🛒 Starting SmartCart AI Services..."

# 1. Start FastAPI Backend on Port 8000
echo "🚀 Launching FastAPI Backend on http://localhost:8000..."
cd backend
source venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
cd ..

# 2. Start Vite Frontend Dashboard on Port 3000
echo "⚡ Launching React / Tailwind Frontend on http://localhost:3000..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "✅ SmartCart AI is running!"
echo "👉 Open Dashboard: http://localhost:3000"
echo "👉 Backend API Docs: http://localhost:8000/docs"

# Handle graceful shutdown
trap "kill $BACKEND_PID $FRONTEND_PID; exit" SIGINT SIGTERM
wait
