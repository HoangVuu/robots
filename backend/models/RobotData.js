const mongoose = require('mongoose');

const robotDataSchema = new mongoose.Schema({
  robotId: {
    type: String,
    required: true,
    index: true
  },
  batteryPercentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  wifiSignalStrength: {
    type: Number,
    required: true,
    min: -100,
    max: 0
  },
  isCharging: {
    type: Boolean,
    required: true
  },
  temperature: {
    type: Number,
    required: true
  },
  memoryUsage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  }
}, {
  timestamps: true
});

// Compound index for efficient queries by robotId and timestamp
robotDataSchema.index({ robotId: 1, timestamp: -1 });

// Index for time-based queries (useful for historical data)
robotDataSchema.index({ timestamp: -1 });

// TTL index to automatically delete data older than 7 days (optional)
robotDataSchema.index({ timestamp: 1 }, { expireAfterSeconds: 604800 });

const RobotData = mongoose.model('RobotData', robotDataSchema);

module.exports = RobotData;
