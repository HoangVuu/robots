# Robot Fleet Management Dashboard

A real-time robot fleet management system built with **Node.js**, **Next.js**, **MongoDB**, and **uWebSockets.js**. This application demonstrates live robot monitoring, intelligent alert systems, historical data visualization, and horizontal scaling capabilities.

## 🎥 Video Demonstration

[Link to video demonstration will be added here]

## 📋 Table of Contents

- [Features](#features)
- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Documentation](#api-documentation)
- [WebSocket Protocol](#websocket-protocol)
- [Alert System](#alert-system)
- [Scaling & Clustering](#scaling--clustering)
- [Docker Deployment](#docker-deployment)
- [Testing](#testing)
- [Technical Considerations](#technical-considerations)

## ✨ Features

### Q1: Backend WebSocket Handler & Database Storage
- ✅ Real-time WebSocket connections for robots and dashboard clients
- ✅ Data validation for incoming robot telemetry
- ✅ MongoDB storage with proper indexing for optimal query performance
- ✅ Broadcast system for live updates to all connected dashboards
- ✅ RESTful API endpoints for historical data retrieval

### Q2: Frontend Dashboard with Live Updates & Alerts
- ✅ Real-time robot fleet monitoring with auto-refresh
- ✅ Statistics overview (total robots, online/offline, charging, battery levels)
- ✅ Robot cards displaying key metrics (battery, WiFi, temperature, memory)
- ✅ **Low Battery Alert**: Triggers when battery < 20% and not charging
- ✅ **Critical Battery Alert**: Triggers after 5 minutes of low battery without charging
- ✅ Alert acknowledgment system with visual indicators

### Q3: Robot Detail Page with Historical Charts
- ✅ Detailed view for individual robots
- ✅ 6-hour historical data visualization using Recharts
- ✅ Real-time chart updates as new data arrives
- ✅ Multiple chart types: Area charts (battery, memory), Line charts (WiFi, temperature)
- ✅ Current status display with color-coded metrics

### Q4: Scaling & Docker
- ✅ **Cluster.js**: Multi-worker process management using Node.js cluster module
- ✅ **Redis Pub/Sub**: Inter-process communication for clustered deployments
- ✅ **Docker Compose**: Full-stack containerization (backend, frontend, MongoDB, Redis)
- ✅ Health checks and automatic restart policies
- ✅ Environment-based configuration

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Docker Compose Stack                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐           │
│  │   Frontend   │    │   Backend    │    │   MongoDB    │           │
│  │  (Next.js)   │◄──►│ (uWS + Node) │◄──►│              │           │
│  │  Port 3000   │    │  Port 8080   │    │  Port 27017  │           │
│  └──────────────┘    └──────┬───────┘    └──────────────┘           │
│                              │                                      │
│                              ▼                                      │
│                       ┌──────────────┐                              │
│                       │    Redis     │                              │
│                       │  (Pub/Sub)   │                              │
│                       │  Port 6379   │                              │
│                       └──────────────┘                              │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                      Cluster Architecture                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                    Master Process (cluster.js)               │   │
│  │                                                              │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │ │
│  │  │ Worker 1 │  │ Worker 2 │  │ Worker 3 │  │ Worker N │    │ │
│  │  │ (PID:X1) │  │ (PID:X2) │  │ (PID:X3) │  │ (PID:XN) │    │ │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │ │
│  └───────┼─────────────┼─────────────┼─────────────┼──────────┘ │
│          │             │             │             │               │
│          └─────────────┼─────────────┼─────────────┘               │
│                        ▼             ▼                              │
│                   ┌─────────────────────┐                          │
│                   │   Redis Pub/Sub     │                          │
│                   │  (Broadcast sync)   │                          │
│                   └─────────────────────┘                          │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘

Data Flow:
1. Robot sends telemetry → Backend Worker
2. Worker validates & stores in MongoDB
3. Worker publishes to Redis (if clustered)
4. All workers receive via Redis subscription
5. Workers broadcast to their connected dashboards
```

## 🛠️ Tech Stack

### Backend
- **uWebSockets.js** - High-performance WebSocket server
- **Node.js** - Runtime environment with clustering support
- **MongoDB** - Document database for robot telemetry storage
- **Mongoose** - MongoDB ODM with schema validation
- **Redis** - Pub/Sub for inter-process communication
- **ioredis** - Redis client library

### Frontend
- **Next.js 15** - React framework with server-side rendering
- **React 18** - UI library
- **TypeScript** - Type-safe development
- **Ant Design** - UI component library
- **Recharts** - Data visualization library
- **WebSocket API** - Real-time communication

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.x
- **MongoDB** >= 7.0 (or use Docker)
- **Redis** >= 7.0 (optional, for clustering)
- **Docker** & **Docker Compose** (for containerized deployment)

### Local Development Setup

#### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

#### 2. Environment Configuration

Create `.env` files in both backend and frontend directories:

**Backend `.env`:**
```env
PORT=8080
MONGODB_URI=mongodb://localhost:27017/robot-fleet
REDIS_HOST=localhost
REDIS_PORT=6379
USE_REDIS=false
WORKERS=4
NODE_ENV=development
```

**Frontend `.env.local`:**
```env
NEXT_PUBLIC_WS_URL=ws://localhost:8080
NEXT_PUBLIC_API_URL=http://localhost:8080
```

#### 3. Start MongoDB

```bash
# Using Docker (recommended)
docker run -d -p 27017:27017 --name mongodb mongo:7.0

# Or use local MongoDB installation
mongod --dbpath /path/to/data
```

#### 4. Start Backend Server

```bash
cd backend

# Single process mode
npm start

# Development mode with auto-reload
npm run dev

# Cluster mode (multiple workers)
npm run cluster
```

#### 5. Start Robot Simulator

```bash
cd backend
npm run simulator
```

This will start 5 simulated robots that send telemetry data every second.

#### 6. Start Frontend

```bash
cd frontend
npm run dev
```

Access the dashboard at `http://localhost:3000`

## 📁 Project Structure

```
robot-fleet-management/
├── backend/
│   ├── app.js                    # Main application with uWebSockets
│   ├── cluster.js                # Cluster management for horizontal scaling
│   ├── database/
│   │   └── index.js             # MongoDB connection
│   ├── models/
│   │   └── RobotData.js         # Mongoose schema for robot telemetry
│   ├── routes/
│   │   └── api.js               # REST API routes (deprecated, integrated in app.js)
│   ├── services/
│   │   └── robotService.js      # Business logic for robot data
│   ├── utils/
│   │   ├── validator.js         # Data validation functions
│   │   └── redis.js             # Redis Pub/Sub implementation
│   ├── simulator/
│   │   └── robot-simulator.js   # Robot fleet simulator
│   ├── Dockerfile               # Backend container definition
│   ├── .dockerignore
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                    # Main dashboard page
│   │   │   ├── robot/[robotId]/page.tsx   # Robot detail page
│   │   │   ├── layout.tsx                  # Root layout
│   │   │   └── globals.css                 # Global styles
│   │   ├── components/
│   │   │   ├── RobotCard.tsx              # Robot status card
│   │   │   ├── AlertPanel.tsx             # Alert notification panel
│   │   │   └── StatisticsOverview.tsx     # Fleet statistics
│   │   ├── hooks/
│   │   │   ├── useWebSocket.ts            # WebSocket hook (basic)
│   │   │   └── useRobotDashboard.ts       # Dashboard data management hook
│   │   └── types/
│   │       └── robot.ts                    # TypeScript interfaces
│   ├── Dockerfile               # Frontend container definition
│   ├── .dockerignore
│   ├── .env.example
│   ├── next.config.js
│   └── package.json
│
├── docker-compose.yml           # Full-stack orchestration
├── README.md                    # This file
└── INSTRUCTIONS.md             # Original assignment instructions
```

## 🗄️ Database Schema

### RobotData Collection

```javascript
{
  robotId: String,              // Robot identifier (indexed)
  batteryPercentage: Number,    // 0-100%
  wifiSignalStrength: Number,   // -100 to 0 dBm
  isCharging: Boolean,          // Charging status
  temperature: Number,          // CPU temperature in Celsius
  memoryUsage: Number,          // 0-100%
  timestamp: Date,              // Data timestamp (indexed)
  createdAt: Date,             // Auto-generated by Mongoose
  updatedAt: Date              // Auto-generated by Mongoose
}
```

### Indexes

1. **Single Index on `robotId`**: Fast queries for specific robot data
2. **Single Index on `timestamp`**: Time-based queries and sorting
3. **Compound Index on `(robotId, timestamp)`**: Optimized for historical data retrieval
4. **TTL Index on `timestamp`**: Automatically delete data older than 7 days

### Data Validation Rules

- `batteryPercentage`: Number, 0-100, required
- `wifiSignalStrength`: Number, -100 to 0, required
- `isCharging`: Boolean, required
- `temperature`: Number, required
- `memoryUsage`: Number, 0-100, required
- `timestamp`: Valid ISO date string, required

## 📡 API Documentation

### WebSocket Endpoints

#### 1. Robot Connection: `ws://localhost:8080/robots?robotId=<ID>`

**Purpose**: Robots connect here to send telemetry data

**Query Parameters:**
- `robotId` (required): Unique robot identifier

**Client → Server Messages:**
```json
{
  "batteryPercentage": 85.5,
  "wifiSignalStrength": -45,
  "isCharging": false,
  "temperature": 42.3,
  "memoryUsage": 67,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Server → Client**: Acknowledgments or commands (future feature)

#### 2. Dashboard Connection: `ws://localhost:8080/dashboard`

**Purpose**: Dashboard clients connect to receive real-time updates

**Server → Client Messages:**

```json
// Robot Update
{
  "type": "robot_update",
  "robotId": "00001",
  "data": {
    "robotId": "00001",
    "batteryPercentage": 85.5,
    "wifiSignalStrength": -45,
    "isCharging": false,
    "temperature": 42.3,
    "memoryUsage": 67,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "status": "online",
    "lastSeen": "2024-01-15T10:30:00.000Z"
  }
}

// Robot Connected
{
  "type": "robot_connected",
  "robotId": "00001"
}

// Robot Disconnected
{
  "type": "robot_disconnected",
  "robotId": "00001"
}

// Initial Robot List
{
  "type": "initial_robots",
  "robots": ["00001", "00002", "00003"]
}
```

**Client → Server Messages:**

```json
// Request robot list
{
  "type": "request_robots"
}
```

### REST API Endpoints

#### 1. Get All Robots
```
GET /api/robots
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "robotId": "00001",
      "batteryPercentage": 85.5,
      "wifiSignalStrength": -45,
      "isCharging": false,
      "temperature": 42.3,
      "memoryUsage": 67,
      "timestamp": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### 2. Get Robot Historical Data
```
GET /api/robots/:robotId/history?hours=6
```

**Parameters:**
- `robotId` (path): Robot identifier
- `hours` (query, optional): Number of hours of history (default: 6)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "robotId": "00001",
      "batteryPercentage": 85.5,
      "wifiSignalStrength": -45,
      "isCharging": false,
      "temperature": 42.3,
      "memoryUsage": 67,
      "timestamp": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### 3. Get Robot Metrics
```
GET /api/robots/:robotId/metrics?hours=24
```

**Parameters:**
- `robotId` (path): Robot identifier
- `hours` (query, optional): Time window for metrics (default: 24)

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "00001",
    "avgBattery": 75.5,
    "avgTemperature": 45.2,
    "avgMemoryUsage": 62.3,
    "avgWifiSignal": -55.8,
    "lastSeen": "2024-01-15T10:30:00.000Z",
    "totalDataPoints": 86400
  }
}
```

#### 4. Health Check
```
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "pid": 12345,
  "uptime": 3600,
  "memory": {
    "rss": 52428800,
    "heapTotal": 20971520,
    "heapUsed": 15728640,
    "external": 1048576
  },
  "redis": true
}
```

## 🚨 Alert System

### Low Battery Alert
- **Trigger Condition**: `batteryPercentage < 20 AND !isCharging`
- **Message**: "Robot {ID} is low battery!"
- **Type**: Warning
- **Behavior**: 
  - Triggers immediately when condition is met
  - Only alerts once per low battery episode
  - Resets when `batteryPercentage >= 20 OR isCharging === true`

### Critical Battery Alert
- **Trigger Condition**: Low battery state continues for 5+ consecutive minutes
- **Message**: "Robot {ID} will be shut down soon!"
- **Type**: Error
- **Behavior**:
  - Triggers 5 minutes after low battery alert
  - Only alerts once per critical episode
  - Resets when `batteryPercentage >= 20 OR isCharging === true`

### Alert State Management
```typescript
// Alert tracking per robot
lowBatteryTimers: Map<robotId, {
  startTime: number,     // When low battery started
  alerted: boolean       // Whether critical alert was sent
}>

alertedRobots: Set<robotId>  // Tracks which robots have low battery alert
```

## ⚡ Scaling & Clustering

### Cluster Mode

The application supports horizontal scaling using Node.js cluster module:

```bash
# Start with 4 workers (default)
npm run cluster

# Start with custom worker count
WORKERS=8 npm run cluster

# Workers are auto-scaled to CPU count if WORKERS not set
```

**Features:**
- Master process manages worker processes
- Automatic worker restart on failure
- Load balancing across workers (OS-level)
- Shared port binding (all workers listen on same port)

### Redis Pub/Sub for Inter-Worker Communication

When running in cluster mode with Redis enabled:

1. Robot connects to Worker 1
2. Worker 1 receives telemetry data
3. Worker 1 stores in MongoDB
4. Worker 1 publishes to Redis channel `robot_update`
5. All workers (including Worker 1) receive the message
6. Each worker broadcasts to its connected dashboard clients

**Enable Redis:**
```bash
# Set environment variable
USE_REDIS=true npm run cluster

# Or in Docker Compose (already configured)
docker compose up -d
```

### Architecture Benefits

- **High Availability**: Worker failure doesn't affect other workers
- **Load Distribution**: WebSocket connections distributed across workers
- **Scalability**: Add more workers to handle more connections
- **Data Consistency**: All workers have access to the same MongoDB data
- **Real-time Sync**: Redis ensures all dashboards get updates regardless of which worker handles the robot

## 🐳 Docker Deployment

### Build and Run with Docker Compose

```bash
# Build and start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop all services
docker compose down

# Remove volumes (clean slate)
docker compose down -v
```

### Services

1. **MongoDB** (`mongodb:27017`)
   - Data persistence with named volume
   - Health checks enabled
   - Auto-restart policy

2. **Redis** (`redis:6379`)
   - In-memory Pub/Sub
   - Health checks enabled
   - Auto-restart policy

3. **Backend** (`localhost:8080`)
   - 4 worker processes
   - Redis enabled by default
   - Health endpoint monitoring
   - Automatic restart on failure

4. **Frontend** (`localhost:3000`)
   - Production build
   - Connected to backend via WebSocket
   - Standalone output mode

### Access the Application

- **Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **Backend Health**: http://localhost:8080/health
- **WebSocket**: ws://localhost:8080/dashboard
- **MongoDB**: mongodb://localhost:27017
- **Redis**: redis://localhost:6379

### Environment Variables in Docker

All environment variables are configured in `docker-compose.yml`:
- Backend uses MongoDB and Redis container hostnames
- Frontend uses localhost URLs (for browser access)
- Production mode enabled
- 4 workers by default

## 🧪 Testing

### Manual Testing

1. **Start the stack:**
   ```bash
   docker compose up -d
   ```

2. **Start robot simulator:**
   ```bash
   cd backend
   npm run simulator
   ```

3. **Access dashboard:**
   - Open http://localhost:3000
   - You should see 5 robots with live updates

4. **Test alerts:**
   - Wait for a robot's battery to drop below 20%
   - Verify "Low Battery" alert appears
   - Wait 5 minutes for "Critical Battery" alert

5. **Test detail view:**
   - Click on any robot card
   - Verify historical charts load
   - Verify real-time updates on charts

6. **Test clustering:**
   ```bash
   # Check worker processes
   curl http://localhost:8080/health
   
   # Check different workers handle requests
   curl http://localhost:8080/ | jq .pid
   curl http://localhost:8080/ | jq .pid  # May show different PID
   ```

### Load Testing

Test with multiple robots:

```javascript
// In backend/simulator/robot-simulator.js
// Change line 186:
const robots = createRobotFleet(50); // Create 50 robots
```

### Health Monitoring

```bash
# Backend health
curl http://localhost:8080/health

# MongoDB health
docker exec robot-fleet-mongodb mongosh --eval "db.adminCommand('ping')"

# Redis health
docker exec robot-fleet-redis redis-cli ping
```

## 🎯 Technical Considerations

### Performance Optimizations

1. **Database Indexing**
   - Compound index on `(robotId, timestamp)` for fast historical queries
   - TTL index for automatic data cleanup
   - Lean queries for better memory efficiency

2. **WebSocket Efficiency**
   - uWebSockets.js for high-performance connections
   - Binary frame parsing
   - Backpressure handling

3. **Frontend Optimizations**
   - Chart data sampling for large datasets
   - React memo for expensive components
   - WebSocket reconnection with exponential backoff

### Scalability Considerations

1. **Horizontal Scaling**
   - Stateless backend workers
   - Redis Pub/Sub for cross-worker communication
   - MongoDB replica sets (production)

2. **Vertical Scaling**
   - Worker count configurable via environment
   - MongoDB connection pooling
   - Memory-efficient data structures

### Security Considerations

1. **Input Validation**
   - All robot data validated before storage
   - Type checking and range validation
   - SQL/NoSQL injection prevention via Mongoose

2. **Production Enhancements** (Future)
   - WebSocket authentication tokens
   - Rate limiting
   - HTTPS/WSS encryption
   - CORS configuration
   - Environment-based secrets management

### Monitoring & Observability

1. **Logging**
   - Structured console logging
   - Connection/disconnection events
   - Error tracking

2. **Health Checks**
   - `/health` endpoint for load balancers
   - Docker health checks
   - Redis connection monitoring

3. **Metrics** (Future Enhancement)
   - Prometheus integration
   - Grafana dashboards
   - Alert aggregation

### Data Management

1. **Data Retention**
   - TTL index removes data > 7 days old
   - Configurable retention period
   - Archive strategy for long-term storage

2. **Data Consistency**
   - MongoDB atomic operations
   - Mongoose schema validation
   - Transaction support (if needed)

## 📝 Future Enhancements

- [ ] Robot command interface (start/stop/configure)
- [ ] User authentication and authorization
- [ ] Role-based access control (RBAC)
- [ ] Email/SMS notifications for critical alerts
- [ ] Advanced analytics and ML predictions
- [ ] Kubernetes deployment manifests
- [ ] Automated testing suite (Jest, Playwright)
- [ ] Performance monitoring dashboard
- [ ] Multi-tenancy support
- [ ] Data export functionality (CSV, JSON)
- [ ] Mobile app (React Native)

## 👥 Contributors

Developed as part of a technical assessment for robot fleet management.

## 📄 License

MIT License - Feel free to use this project for learning and development.

---

**Built with ❤️ using Node.js, Next.js, MongoDB, and uWebSockets.js**
