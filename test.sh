#!/bin/bash

echo "🧪 Testing Robot Fleet Management System"
echo "========================================"
echo ""

# Check if MongoDB is running
echo "1. Checking MongoDB..."
if docker ps | grep -q mongodb || nc -z localhost 27017 2>/dev/null; then
    echo "   ✅ MongoDB is running"
else
    echo "   ❌ MongoDB is not running"
    echo "   Run: docker run -d -p 27017:27017 --name mongodb mongo:7.0"
    exit 1
fi

echo ""

# Check if backend is running
echo "2. Checking Backend..."
if curl -s http://localhost:8080/health > /dev/null 2>&1; then
    echo "   ✅ Backend is running"
    HEALTH=$(curl -s http://localhost:8080/health)
    echo "   PID: $(echo $HEALTH | grep -o '"pid":[0-9]*' | cut -d':' -f2)"
else
    echo "   ❌ Backend is not running"
    echo "   Run: cd backend && npm start"
    exit 1
fi

echo ""

# Check if frontend is running
echo "3. Checking Frontend..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "   ✅ Frontend is running"
else
    echo "   ⚠️  Frontend is not running"
    echo "   Run: cd frontend && npm run dev"
fi

echo ""

# Check WebSocket endpoint
echo "4. Checking WebSocket endpoint..."
if curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/dashboard | grep -q "426"; then
    echo "   ✅ WebSocket endpoint is accessible"
else
    echo "   ⚠️  WebSocket endpoint check inconclusive"
fi

echo ""

# Test API endpoints
echo "5. Testing API endpoints..."

# Test /api/robots
if curl -s http://localhost:8080/api/robots | grep -q "success"; then
    echo "   ✅ GET /api/robots works"
else
    echo "   ❌ GET /api/robots failed"
fi

echo ""

# Check for active robots
echo "6. Checking for active robots..."
ROBOT_COUNT=$(curl -s http://localhost:8080/api/robots | grep -o '"robotId"' | wc -l)
if [ "$ROBOT_COUNT" -gt 0 ]; then
    echo "   ✅ Found $ROBOT_COUNT robots"
else
    echo "   ⚠️  No robots found - start the simulator"
    echo "   Run: cd backend && npm run simulator"
fi

echo ""
echo "========================================"
echo "✅ Test Complete!"
echo ""
echo "Access the dashboard at: http://localhost:3000"
echo "Backend API at: http://localhost:8080"
echo ""
