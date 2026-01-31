/**
 * Validates incoming robot data against the expected schema
 * @param {Object} data - The robot data to validate
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
function validateRobotData(data) {
  const errors = [];

  // Check if data is an object
  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Data must be an object'] };
  }

  // Validate batteryPercentage
  if (typeof data.batteryPercentage !== 'number') {
    errors.push('batteryPercentage must be a number');
  } else if (data.batteryPercentage < 0 || data.batteryPercentage > 100) {
    errors.push('batteryPercentage must be between 0 and 100');
  }

  // Validate wifiSignalStrength
  if (typeof data.wifiSignalStrength !== 'number') {
    errors.push('wifiSignalStrength must be a number');
  } else if (data.wifiSignalStrength < -100 || data.wifiSignalStrength > 0) {
    errors.push('wifiSignalStrength must be between -100 and 0');
  }

  // Validate isCharging
  if (typeof data.isCharging !== 'boolean') {
    errors.push('isCharging must be a boolean');
  }

  // Validate temperature
  if (typeof data.temperature !== 'number') {
    errors.push('temperature must be a number');
  }

  // Validate memoryUsage
  if (typeof data.memoryUsage !== 'number') {
    errors.push('memoryUsage must be a number');
  } else if (data.memoryUsage < 0 || data.memoryUsage > 100) {
    errors.push('memoryUsage must be between 0 and 100');
  }

  // Validate timestamp
  if (!data.timestamp) {
    errors.push('timestamp is required');
  } else {
    const timestamp = new Date(data.timestamp);
    if (isNaN(timestamp.getTime())) {
      errors.push('timestamp must be a valid date string');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = { validateRobotData };
