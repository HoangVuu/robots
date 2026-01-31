const RobotData = require('../models/RobotData');

/**
 * Get historical data for a specific robot
 * @param {string} robotId - The robot ID
 * @param {number} hours - Number of hours of historical data (default: 6)
 * @returns {Promise<Array>} - Array of robot data points
 */
async function getHistoricalData(robotId, hours = 6) {
  try {
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    const data = await RobotData.find({
      robotId,
      timestamp: { $gte: startTime }
    })
    .sort({ timestamp: 1 })
    .lean();

    return data;
  } catch (error) {
    console.error('Error fetching historical data:', error);
    throw error;
  }
}

/**
 * Get latest data for all robots
 * @returns {Promise<Array>} - Array of latest robot data
 */
async function getLatestRobotData() {
  try {
    // Get distinct robot IDs
    const robotIds = await RobotData.distinct('robotId');
    
    // Get latest data for each robot
    const latestData = await Promise.all(
      robotIds.map(async (robotId) => {
        const data = await RobotData.findOne({ robotId })
          .sort({ timestamp: -1 })
          .lean();
        return data;
      })
    );

    return latestData.filter(Boolean);
  } catch (error) {
    console.error('Error fetching latest robot data:', error);
    throw error;
  }
}

/**
 * Get robot metrics summary
 * @param {string} robotId - The robot ID
 * @param {number} hours - Number of hours to calculate metrics (default: 24)
 * @returns {Promise<Object>} - Robot metrics
 */
async function getRobotMetrics(robotId, hours = 24) {
  try {
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    const metrics = await RobotData.aggregate([
      {
        $match: {
          robotId,
          timestamp: { $gte: startTime }
        }
      },
      {
        $group: {
          _id: '$robotId',
          avgBattery: { $avg: '$batteryPercentage' },
          avgTemperature: { $avg: '$temperature' },
          avgMemoryUsage: { $avg: '$memoryUsage' },
          avgWifiSignal: { $avg: '$wifiSignalStrength' },
          lastSeen: { $max: '$timestamp' },
          totalDataPoints: { $sum: 1 }
        }
      }
    ]);

    return metrics[0] || null;
  } catch (error) {
    console.error('Error fetching robot metrics:', error);
    throw error;
  }
}

module.exports = {
  getHistoricalData,
  getLatestRobotData,
  getRobotMetrics
};
