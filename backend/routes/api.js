const express = require('express');
const { getHistoricalData, getLatestRobotData, getRobotMetrics } = require('../services/robotService');

const router = express.Router();

/**
 * GET /api/robots
 * Get latest data for all robots
 */
router.get('/robots', async (req, res) => {
  try {
    const robots = await getLatestRobotData();
    res.json({ success: true, data: robots });
  } catch (error) {
    console.error('Error in GET /api/robots:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch robot data' });
  }
});

/**
 * GET /api/robots/:robotId/history
 * Get historical data for a specific robot
 * Query params:
 *  - hours: number of hours of history (default: 6)
 */
router.get('/robots/:robotId/history', async (req, res) => {
  try {
    const { robotId } = req.params;
    const hours = parseInt(req.query.hours) || 6;

    const history = await getHistoricalData(robotId, hours);
    res.json({ success: true, data: history });
  } catch (error) {
    console.error('Error in GET /api/robots/:robotId/history:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch historical data' });
  }
});

/**
 * GET /api/robots/:robotId/metrics
 * Get metrics summary for a specific robot
 * Query params:
 *  - hours: number of hours to calculate metrics (default: 24)
 */
router.get('/robots/:robotId/metrics', async (req, res) => {
  try {
    const { robotId } = req.params;
    const hours = parseInt(req.query.hours) || 24;

    const metrics = await getRobotMetrics(robotId, hours);
    if (!metrics) {
      return res.status(404).json({ success: false, error: 'Robot not found' });
    }

    res.json({ success: true, data: metrics });
  } catch (error) {
    console.error('Error in GET /api/robots/:robotId/metrics:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch robot metrics' });
  }
});

module.exports = router;
