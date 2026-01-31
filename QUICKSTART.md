# Robot Fleet Management - Quick Start Guide

## 🚀 Quick Start (3 minutes)

### Option 1: Docker (Recommended - Easiest)

```bash
# 1. Start everything with one command
docker compose up -d

# 2. Wait 30 seconds for services to start

# 3. Start robot simulator (in a new terminal)
cd backend
npm install  # First time only
npm run simulator

# 4. Open your browser
# Visit: http://localhost:3000
```

That's it! You should see the dashboard with 5 robots sending live data.

### Option 2: Local Development

```bash
# 1. Start MongoDB (if not installed, use Docker)
docker run -d -p 27017:27017 --name mongodb mongo:7.0

# 2. Install & Start Backend
cd backend
npm install
npm start

# 3. Start Robot Simulator (new terminal)
cd backend
npm run simulator

# 4. Install & Start Frontend (new terminal)
cd frontend
npm install
npm run dev

# 5. Open browser at http://localhost:3000
```

## 📊 What to Expect

1. **Dashboard Page** - You'll see:
   - Statistics cards showing total robots, online/offline status
   - Robot cards with real-time battery, WiFi, temperature, memory
   - Low battery alerts (when battery < 20%)
   - Critical battery alerts (after 5 minutes low battery)

2. **Robot Detail Page** - Click any robot card to see:
   - Current status with color-coded metrics
   - 6-hour historical charts (battery, WiFi, temperature, memory)
   - Real-time chart updates every second

## 🧪 Testing Features

### Test Alerts
Wait for any robot's battery to drop below 20% (happens naturally with simulator):
- Low Battery alert will appear immediately
- Critical Battery alert appears after 5 minutes

### Test Clustering
```bash
# Start backend with multiple workers
cd backend
WORKERS=4 npm run cluster

# Check health endpoint to see different PIDs
curl http://localhost:8080/health | jq .pid
```

### Test with More Robots
Edit `backend/simulator/robot-simulator.js` line 186:
```javascript
const robots = createRobotFleet(20); // Change from 5 to 20
```

## 🐛 Troubleshooting

**Can't see robots on dashboard?**
- Make sure backend is running on port 8080
- Make sure robot simulator is running
- Check browser console for WebSocket connection
- Check backend terminal for robot connections

**Docker issues?**
```bash
# View logs
docker compose logs -f backend

# Restart services
docker compose restart

# Clean restart
docker compose down -v
docker compose up -d
```

**Port already in use?**
```bash
# Change ports in docker-compose.yml or .env files
# Backend: PORT=8081
# Frontend: Change to port 3001 in package.json
```

## 📝 Key Endpoints

- Dashboard: http://localhost:3000
- Backend API: http://localhost:8080
- Health Check: http://localhost:8080/health
- WebSocket: ws://localhost:8080/dashboard

## 📚 Full Documentation

See [README.md](./README.md) for complete documentation including:
- Architecture overview
- API documentation
- Database schema
- Scaling & clustering details
- Technical considerations
