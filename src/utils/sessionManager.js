// Session management - Production ready
import CryptoJS from 'crypto-js';

class SessionManager {
  constructor() {
    this.sessionData = null;
    this.sessionTimeout = 60 * 60 * 1000; // 1 hour
    this.screenWidth = window.screen.width;
    this.screenHeight = window.screen.height;
  }

  // Create new session
  async createSession(userData) {
    const sessionId = this.generateSessionId();
    
    this.sessionData = {
      id: sessionId,
      userId: userData.id,
      createdAt: Date.now(),
      expiresAt: Date.now() + this.sessionTimeout,
      lastActivity: Date.now(),
      userAgent: navigator.userAgent
    };
    
    this.storeSession(this.sessionData);
    this.startSessionMonitoring();
    
    return this.sessionData;
  }

  // Generate session ID
  generateSessionId() {
    return 'sess_' + CryptoJS.lib.WordArray.random(16).toString();
  }

  // Store session securely
  storeSession(session) {
    try {
      const encrypted = CryptoJS.AES.encrypt(
        JSON.stringify(session),
        'session_key'
      ).toString();
      
      localStorage.setItem('current_session', encrypted);
    } catch (error) {
      console.error('Failed to store session');
    }
  }

  // Get current session
  getCurrentSession() {
    try {
      const encrypted = localStorage.getItem('current_session');
      if (!encrypted) return null;
      
      const bytes = CryptoJS.AES.decrypt(encrypted, 'session_key');
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch {
      return null;
    }
  }

  // Validate session
  validateSession() {
    const session = this.getCurrentSession();
    if (!session) return false;
    
    if (Date.now() > session.expiresAt) {
      this.destroySession();
      return false;
    }
    
    session.lastActivity = Date.now();
    this.storeSession(session);
    
    return true;
  }

  // Start session monitoring
  startSessionMonitoring() {
    setInterval(() => {
      this.validateSession();
    }, 60000); // Check every minute
  }

  // Destroy session
  destroySession() {
    localStorage.removeItem('current_session');
    this.sessionData = null;
  }

  // Extend session
  extendSession() {
    const session = this.getCurrentSession();
    if (session) {
      session.expiresAt = Date.now() + this.sessionTimeout;
      this.storeSession(session);
    }
  }
}

const sessionManager = new SessionManager();
export default sessionManager;