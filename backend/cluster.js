const cluster = require('cluster');
const os = require('os');

const WORKERS = parseInt(process.env.WORKERS) || os.cpus().length;

if (cluster.isMaster) {
  console.log(`🚀 Master process ${process.pid} is running`);
  console.log(`📦 Spawning ${WORKERS} worker processes...`);

  // Fork workers
  for (let i = 0; i < WORKERS; i++) {
    cluster.fork();
  }

  cluster.on('exit', (worker, code, signal) => {
    console.log(`❌ Worker ${worker.process.pid} died (${signal || code}). Restarting...`);
    cluster.fork();
  });

  cluster.on('online', (worker) => {
    console.log(`✅ Worker ${worker.process.pid} is online`);
  });

} else {
  // Worker processes can share the same TCP connection
  // Load the main app in each worker
  require('./app.js');
  
  console.log(`👷 Worker ${process.pid} started`);
}
