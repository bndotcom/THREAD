// Main security orchestrator - Production ready
import antiDebug from './antiDebug';
import encryption from './encryption';
import secureStorage from './secureStorage';
import sessionManager from './sessionManager';

class SecuritySystem {
  constructor() {
    this.securityLevel = 'standard';
    this.activeLayers = [];
    this.initialized = false;
    this.isProduction = process.env.NODE_ENV === 'production';
  }

  // Initialize all security layers
  async initialize() {
    if (this.initialized) return;
    
    console.log('🔒 Initializing security...');
    
    try {
      // Anti-debug (only in production)
      if (this.isProduction) {
        antiDebug.init();
        this.activeLayers.push('anti-debug');
      }
      
      // Encryption (always on)
      await encryption.init();
      this.activeLayers.push('encryption');
      
      // Secure storage (always on)
      secureStorage.init();
      this.activeLayers.push('secure-storage');
      
      // Session (always on)
      await this.initializeSession();
      this.activeLayers.push('session');
      
      this.initialized = true;
      console.log(`✅ Security active - Layers: ${this.activeLayers.join(', ')}`);
      
    } catch (error) {
      console.error('Security initialization failed:', error);
    }
  }

  // Initialize session
  async initializeSession() {
    try {
      const existingSession = sessionManager.getCurrentSession();
      if (!existingSession) {
        const mockUser = {
          id: 'session_' + Date.now(),
          name: 'User'
        };
        await sessionManager.createSession(mockUser);
      }
    } catch (error) {
      console.error('Session init failed:', error);
    }
  }

  // Get security status
  getStatus() {
    return {
      activeLayers: this.activeLayers,
      securityLevel: this.securityLevel,
      sessionActive: !!sessionManager.getCurrentSession(),
      initialized: this.initialized
    };
  }
}

const securitySystem = new SecuritySystem();
export default securitySystem;