require('dotenv').config();
const { App } = require('uWebSockets.js');
const qs = require('node:querystring');
const { connectDB } = require('./database/index.js');
const RobotData = require('./models/RobotData.js');
const { validateRobotData } = require('./utils/validator.js');
const { getHistoricalData, getLatestRobotData, getRobotMetrics } = require('./services/robotService.js');
const { getRedisPubSub } = require('./utils/redis.js');

const PORT = process.env.PORT || 8080;
const USE_REDIS = process.env.USE_REDIS === 'true';

// Store dashboard clients for broadcasting
const dashboardClients = new Set();

// Store robot connection status
const robotConnections = new Map();

// Redis Pub/Sub for cluster communication
let redisPubSub = null;

// Initialize Redis if enabled
if (USE_REDIS) {
  redisPubSub = getRedisPubSub();
  redisPubSub.connect().then(() => {
    // Subscribe to robot updates from other workers
    redisPubSub.subscribe('robot_update', (message) => {
      // Broadcast to local dashboard clients
      const broadcastMessage = JSON.stringify(message);
      dashboardClients.forEach(client => {
        if (client.readyState === 1) {
          client.send(broadcastMessage, false);
        }
      });
    });
  }).catch(err => {
    console.error('Failed to initialize Redis:', err);
  });
}

const app = App({
  // Configure for production
  maxCompressedSize: 64 * 1024,
  maxBackpressure: 64 * 1024,
}).ws('/robots', {
  // Robot WebSocket connection handler
  message: async (ws, message) => {
    try {
      const data = JSON.parse(Buffer.from(message).toString());
      
      // Validate incoming robot data
      const validation = validateRobotData(data);
      if (!validation.isValid) {
        console.error(`❌ Invalid data from ${ws.robotId}:`, validation.errors);
        return;
      }

      // Add robotId to the data
      const robotData = {
        robotId: ws.robotId,
        ...data,
        timestamp: new Date(data.timestamp)
      };

      // Store in MongoDB
      try {
        await RobotData.create(robotData);
      } catch (dbError) {
        console.error(`❌ Database error for ${ws.robotId}:`, dbError.message);
      }

      // Update robot connection status
      robotConnections.set(ws.robotId, {
        lastSeen: new Date(),
        status: 'online'
      });

      // Prepare broadcast message
      const broadcastData = {
        type: 'robot_update',
        robotId: ws.robotId,
        data: {
          robotId: ws.robotId,
          ...data,
          status: 'online',
          lastSeen: new Date().toISOString()
        }
      };

      // Broadcast to local dashboard clients
      const broadcastMessage = JSON.stringify(broadcastData);
      dashboardClients.forEach(client => {
        if (client.readyState === 1) { // OPEN state
          client.send(broadcastMessage, false);
        }
      });

      // Publish to Redis for other workers (if enabled)
      if (USE_REDIS && redisPubSub && redisPubSub.isConnected) {
        await redisPubSub.publish('robot_update', broadcastData);
      }

    } catch (error) {
      console.error('Error processing robot message:', error);
    }
  },

  open: (ws) => {
    console.log(`✅ Robot ${ws.robotId} connected`);
    
    // Add to robot connections
    robotConnections.set(ws.robotId, {
      lastSeen: new Date(),
      status: 'online'
    });

    // Notify dashboard clients
    const connectionMessage = JSON.stringify({
      type: 'robot_connected',
      robotId: ws.robotId
    });

    dashboardClients.forEach(client => {
      if (client.readyState === 1) {
        client.send(connectionMessage, false);
      }
    });
  },

  upgrade: (res, req, context) => {
    const upgradeAborted = { aborted: false };
    const secWebSocketKey = req.getHeader('sec-websocket-key');
    const secWebSocketProtocol = req.getHeader('sec-websocket-protocol');
    const secWebSocketExtensions = req.getHeader('sec-websocket-extensions');
    const query = qs.parse(req.getQuery()) || {};

    setTimeout(async () => {
      if (upgradeAborted.aborted) return;
      res.cork(async () => {
        res.upgrade(
          {
            robotId: query.robotId,
          },
          secWebSocketKey,
          secWebSocketProtocol,
          secWebSocketExtensions,
          context
        );
      });
    }, 300);

    res.onAborted(() => {
      upgradeAborted.aborted = true;
    });
  },

  close: (ws) => {
    console.log(`❌ Robot ${ws.robotId} disconnected`);
    
    // Update robot status
    if (robotConnections.has(ws.robotId)) {
      robotConnections.set(ws.robotId, {
        lastSeen: new Date(),
        status: 'offline'
      });
    }

    // Notify dashboard clients
    const disconnectionMessage = JSON.stringify({
      type: 'robot_disconnected',
      robotId: ws.robotId
    });

    dashboardClients.forEach(client => {
      if (client.readyState === 1) {
        client.send(disconnectionMessage, false);
      }
    });
  }
}).ws('/dashboard', {
  upgrade: (res, req, context) => {
    const upgradeAborted = { aborted: false };
    const secWebSocketKey = req.getHeader('sec-websocket-key');
    const secWebSocketProtocol = req.getHeader('sec-websocket-protocol');
    const secWebSocketExtensions = req.getHeader('sec-websocket-extensions');

    setTimeout(() => {
      if (upgradeAborted.aborted) return;
      res.cork(() => {
        res.upgrade(
          {},
          secWebSocketKey,
          secWebSocketProtocol,
          secWebSocketExtensions,
          context
        );
      });
    }, 300);

    res.onAborted(() => {
      upgradeAborted.aborted = true;
    });
  },

  message: (ws, message) => {
    try {
      const data = JSON.parse(Buffer.from(message).toString());
      console.log('Dashboard message:', data);
      
      // Handle dashboard requests
      if (data.type === 'request_robots') {
        // Send list of connected robots
        const robots = Array.from(robotConnections.keys());
        ws.send(JSON.stringify({
          type: 'initial_robots',
          robots
        }), false);
      }
    } catch (error) {
      console.error('Error processing dashboard message:', error);
    }
  },

  open: (ws) => {
    console.log('✅ Dashboard client connected');
    dashboardClients.add(ws);

    // Send initial robot list
    const robots = Array.from(robotConnections.keys());
    ws.send(JSON.stringify({
      type: 'initial_robots',
      robots
    }), false);
  },

  close: (ws, code, message) => {
    console.log('❌ Dashboard client disconnected');
    dashboardClients.delete(ws);
  }

}).get('/api/robots', async (res, req) => {
  res.onAborted(() => {
    res.aborted = true;
  });

  try {
    const robots = await getLatestRobotData();
    
    if (!res.aborted) {
      res.cork(() => {
        res.writeStatus('200 OK')
           .writeHeader('Content-Type', 'application/json')
           .writeHeader('Access-Control-Allow-Origin', '*')
           .end(JSON.stringify({ success: true, data: robots }));
      });
    }
  } catch (error) {
    console.error('Error in GET /api/robots:', error);
    if (!res.aborted) {
      res.cork(() => {
        res.writeStatus('500 Internal Server Error')
           .writeHeader('Content-Type', 'application/json')
           .writeHeader('Access-Control-Allow-Origin', '*')
           .end(JSON.stringify({ success: false, error: 'Failed to fetch robot data' }));
      });
    }
  }
}).get('/api/robots/:robotId/history', async (res, req) => {
  res.onAborted(() => {
    res.aborted = true;
  });

  try {
    const robotId = req.getParameter(0);
    const query = qs.parse(req.getQuery());
    const hours = parseInt(query.hours) || 6;

    const history = await getHistoricalData(robotId, hours);
    
    if (!res.aborted) {
      res.cork(() => {
        res.writeStatus('200 OK')
           .writeHeader('Content-Type', 'application/json')
           .writeHeader('Access-Control-Allow-Origin', '*')
           .end(JSON.stringify({ success: true, data: history }));
      });
    }
  } catch (error) {
    console.error('Error in GET /api/robots/:robotId/history:', error);
    if (!res.aborted) {
      res.cork(() => {
        res.writeStatus('500 Internal Server Error')
           .writeHeader('Content-Type', 'application/json')
           .writeHeader('Access-Control-Allow-Origin', '*')
           .end(JSON.stringify({ success: false, error: 'Failed to fetch historical data' }));
      });
    }
  }
}).get('/api/robots/:robotId/metrics', async (res, req) => {
  res.onAborted(() => {
    res.aborted = true;
  });

  try {
    const robotId = req.getParameter(0);
    const query = qs.parse(req.getQuery());
    const hours = parseInt(query.hours) || 24;

    const metrics = await getRobotMetrics(robotId, hours);
    
    if (!res.aborted) {
      if (!metrics) {
        res.cork(() => {
          res.writeStatus('404 Not Found')
             .writeHeader('Content-Type', 'application/json')
             .writeHeader('Access-Control-Allow-Origin', '*')
             .end(JSON.stringify({ success: false, error: 'Robot not found' }));
        });
      } else {
        res.cork(() => {
          res.writeStatus('200 OK')
             .writeHeader('Content-Type', 'application/json')
             .writeHeader('Access-Control-Allow-Origin', '*')
             .end(JSON.stringify({ success: true, data: metrics }));
        });
      }
    }
  } catch (error) {
    console.error('Error in GET /api/robots/:robotId/metrics:', error);
    if (!res.aborted) {
      res.cork(() => {
        res.writeStatus('500 Internal Server Error')
           .writeHeader('Content-Type', 'application/json')
           .writeHeader('Access-Control-Allow-Origin', '*')
           .end(JSON.stringify({ success: false, error: 'Failed to fetch robot metrics' }));
      });
    }
  }
}).get('/health', (res, req) => {
  res.writeStatus('200 OK')
     .writeHeader('Content-Type', 'application/json')
     .end(JSON.stringify({
       status: 'healthy',
       pid: process.pid,
       uptime: process.uptime(),
       memory: process.memoryUsage(),
       redis: USE_REDIS && redisPubSub ? redisPubSub.isConnected : false
     }));
}).options('/*', (res, req) => {
  res.writeStatus('200 OK')
     .writeHeader('Access-Control-Allow-Origin', '*')
     .writeHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
     .writeHeader('Access-Control-Allow-Headers', 'Content-Type')
     .end();
}).any('/*', (res, req) => {
  res.writeStatus('200 OK').writeHeader('Content-Type', 'application/json').end(JSON.stringify({
    message: 'Robot Fleet Management Server',
    pid: process.pid,
    endpoints: {
      robots: 'ws://localhost:8080/robots?robotId=<ID>',
      dashboard: 'ws://localhost:8080/dashboard',
      api: {
        getAllRobots: 'GET /api/robots',
        getRobotHistory: 'GET /api/robots/:robotId/history?hours=6',
        getRobotMetrics: 'GET /api/robots/:robotId/metrics?hours=24',
        health: 'GET /health'
      }
    }
  }));
}).listen(PORT, (token) => {
  if (token) {
    console.log(`🚀 Robot Fleet Server listening on port ${PORT} (PID: ${process.pid})`);
    console.log(`📡 Robot endpoint: ws://localhost:${PORT}/robots?robotId=<ID>`);
    console.log(`📊 Dashboard endpoint: ws://localhost:${PORT}/dashboard`);
    console.log(`🔌 API endpoint: http://localhost:${PORT}/api/robots`);
    console.log(`🩺 Health check: http://localhost:${PORT}/health`);
    if (USE_REDIS) {
      console.log(`🔴 Redis Pub/Sub: ${redisPubSub && redisPubSub.isConnected ? 'Enabled' : 'Connecting...'}`);
    }
  } else {
    console.log('❌ Failed to listen on port', PORT);
    process.exit(1);
  }
});

// Initialize database connection
connectDB().catch(console.error);

// Cleanup offline robots periodically (every 30 seconds)
setInterval(() => {
  const now = new Date();
  robotConnections.forEach((info, robotId) => {
    const timeSinceLastSeen = now - info.lastSeen;
    if (timeSinceLastSeen > 10000 && info.status === 'online') { // 10 seconds timeout
      info.status = 'offline';
      
      // Notify dashboard clients
      const offlineMessage = JSON.stringify({
        type: 'robot_disconnected',
        robotId
      });

      dashboardClients.forEach(client => {
        if (client.readyState === 1) {
          client.send(offlineMessage, false);
        }
      });
    }
  });
}, 30000);

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n📛 Shutting down server...');
  if (redisPubSub) {
    await redisPubSub.disconnect();
  }
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n📛 Received SIGTERM, shutting down gracefully...');
  if (redisPubSub) {
    await redisPubSub.disconnect();
  }
  process.exit(0);
});

module.exports = app;
