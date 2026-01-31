#!/usr/bin/env node
/**
 * Seed script to insert sample robot records into MongoDB
 * Run with: node scripts/seed-robots.js
 * Or: npm run seed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const RobotData = require('../models/RobotData');

// Must match backend/database/index.js - both use robot-fleet database
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/robot-fleet';

const ROBOT_IDS = ['00001', '00002', '00003', '00004', '00005'];

// Generate random value within range
function randomInRange(min, max, decimals = 1) {
  const value = Math.random() * (max - min) + min;
  return decimals === 0 ? Math.round(value) : Math.round(value * 10) / 10;
}

// Generate sample records for a robot
function generateRobotRecords(robotId, count = 100) {
  const records = [];
  const now = Date.now();
  
  let battery = randomInRange(30, 95);
  let wifi = randomInRange(-80, -45, 0);
  let temp = randomInRange(42, 65);
  let memory = randomInRange(25, 75, 0);
  
  for (let i = 0; i < count; i++) {
    // Simulate gradual changes
    battery += (Math.random() - 0.5) * 2;
    battery = Math.max(5, Math.min(100, battery));
    
    wifi += (Math.random() - 0.5) * 5;
    wifi = Math.max(-100, Math.min(-40, wifi));
    
    temp += (Math.random() - 0.5) * 1;
    temp = Math.max(40, Math.min(70, temp));
    
    memory += (Math.random() - 0.5) * 3;
    memory = Math.max(15, Math.min(85, memory));
    
    // Go back in time (6 hours = 21600 seconds)
    const timestamp = new Date(now - (count - i) * 60 * 1000); // 1 record per minute
    
    records.push({
      robotId,
      batteryPercentage: Math.round(battery * 10) / 10,
      wifiSignalStrength: Math.round(wifi),
      isCharging: battery < 25 ? Math.random() > 0.3 : Math.random() > 0.95,
      temperature: Math.round(temp * 10) / 10,
      memoryUsage: Math.round(memory),
      timestamp
    });
  }
  
  return records;
}

async function seed() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // Clear existing data (optional - comment out to append)
    const deleteResult = await RobotData.deleteMany({});
    console.log(`🗑️  Cleared ${deleteResult.deletedCount} existing records`);
    
    const allRecords = [];
    
    for (const robotId of ROBOT_IDS) {
      const records = generateRobotRecords(robotId, 360); // 6 hours of data (1 per minute)
      allRecords.push(...records);
    }
    
    console.log(`📝 Inserting ${allRecords.length} records for ${ROBOT_IDS.length} robots...`);
    
    await RobotData.insertMany(allRecords);
    
    console.log('✅ Successfully inserted robot records!');
    console.log(`   - Robots: ${ROBOT_IDS.join(', ')}`);
    console.log(`   - Records per robot: 360 (6 hours, 1 per minute)`);
    console.log(`   - Total records: ${allRecords.length}`);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
    process.exit(0);
  }
}

seed();
