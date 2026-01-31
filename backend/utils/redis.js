const Redis = require('ioredis');

// Redis configuration
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = process.env.REDIS_PORT || 6379;

class RedisPubSub {
  constructor() {
    this.publisher = null;
    this.subscriber = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      // Create separate connections for pub and sub
      this.publisher = new Redis({
        host: REDIS_HOST,
        port: REDIS_PORT,
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        }
      });

      this.subscriber = new Redis({
        host: REDIS_HOST,
        port: REDIS_PORT,
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        }
      });

      this.publisher.on('connect', () => {
        console.log('✅ Redis Publisher connected');
        this.isConnected = true;
      });

      this.subscriber.on('connect', () => {
        console.log('✅ Redis Subscriber connected');
      });

      this.publisher.on('error', (error) => {
        console.error('❌ Redis Publisher error:', error.message);
        this.isConnected = false;
      });

      this.subscriber.on('error', (error) => {
        console.error('❌ Redis Subscriber error:', error.message);
      });

      return true;
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      return false;
    }
  }

  /**
   * Publish a message to a channel
   * @param {string} channel - Channel name
   * @param {Object} message - Message to publish
   */
  async publish(channel, message) {
    if (!this.isConnected || !this.publisher) {
      console.warn('Redis not connected, message not published');
      return false;
    }

    try {
      await this.publisher.publish(channel, JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Error publishing to Redis:', error);
      return false;
    }
  }

  /**
   * Subscribe to a channel
   * @param {string} channel - Channel name
   * @param {Function} callback - Callback function for messages
   */
  async subscribe(channel, callback) {
    if (!this.subscriber) {
      console.error('Redis subscriber not initialized');
      return;
    }

    try {
      await this.subscriber.subscribe(channel);
      
      this.subscriber.on('message', (ch, message) => {
        if (ch === channel) {
          try {
            const parsed = JSON.parse(message);
            callback(parsed);
          } catch (error) {
            console.error('Error parsing Redis message:', error);
          }
        }
      });

      console.log(`📡 Subscribed to Redis channel: ${channel}`);
    } catch (error) {
      console.error('Error subscribing to Redis:', error);
    }
  }

  /**
   * Disconnect from Redis
   */
  async disconnect() {
    if (this.publisher) {
      await this.publisher.quit();
    }
    if (this.subscriber) {
      await this.subscriber.quit();
    }
    this.isConnected = false;
    console.log('👋 Disconnected from Redis');
  }
}

// Singleton instance
let redisPubSub = null;

function getRedisPubSub() {
  if (!redisPubSub) {
    redisPubSub = new RedisPubSub();
  }
  return redisPubSub;
}

module.exports = { RedisPubSub, getRedisPubSub };
