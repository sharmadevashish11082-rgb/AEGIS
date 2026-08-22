#!/bin/bash
set -e

echo "=========================================="
echo "  AEGIS - Disaster Intelligence Platform"
echo "=========================================="

# Setup backend
echo ""
echo "[1/4] Setting up backend..."
cd aegis-backend
pip install -r requirements.txt -q 2>/dev/null || pip install -r requirements.txt

# Copy env if not exists
if [ ! -f .env ]; then
  cp ../.env.example .env
  echo "  Created .env from .env.example"
fi

# Setup frontend
echo ""
echo "[2/4] Setting up frontend..."
cd ../aegis-ui
npm install --quiet 2>/dev/null || npm install

# Build frontend
echo ""
echo "[3/4] Building frontend..."
npm run build

# Start backend
echo ""
echo "[4/4] Starting AEGIS backend on port 5000..."
cd ../aegis-backend
python app.py &
BACKEND_PID=$!

echo ""
echo "=========================================="
echo "  AEGIS is running!"
echo "  Backend:  http://localhost:5000"
echo "  Frontend: http://localhost:5000 (served by Flask)"
echo "=========================================="
echo ""
echo "  Demo mode: ON (no external API keys required)"
echo "  Press Ctrl+C to stop"
echo ""

wait $BACKEND_PID
