// Environment configuration
const config = {
  // API URL - change based on environment
  apiUrl: process.env.NODE_ENV === 'production' 
    ? 'https://api.threadapp.com' 
    : 'http://localhost:5000',
  
  // WebSocket URL
  wsUrl: process.env.NODE_ENV === 'production'
    ? 'wss://ws.threadapp.com'
    : 'ws://localhost:4000',
  
  // Security settings
  security: {
    tokenExpiry: 15 * 60 * 1000, // 15 minutes
    refreshTokenExpiry: 7 * 24 * 60 * 60 * 1000, // 7 days
    minPasswordLength: 6,
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000 // 15 minutes
  },
  
  // Feature flags
  features: {
    enableVoiceCalls: true,
    enableVideoCalls: true,
    enableFileSharing: true,
    enableEndToEndEncryption: true
  }
};

export default config;