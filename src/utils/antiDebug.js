// Anti-debugging protection - Optimized for production use
class AntiDebugSystem {
  constructor() {
    this.devtoolsOpen = false;
    this.alertCount = 0;
    this.maxAlerts = 5;
    this.screenWidth = window.screen.width;
    this.screenHeight = window.screen.height;
    this.isProduction = process.env.NODE_ENV === 'production';
  }

  // Initialize protection layers
  init() {
    // Only enable in production to avoid development issues
    if (this.isProduction) {
      this.preventDevTools();
      this.disableRightClick();
      this.preventIframeEmbedding();
    }
    
    // Always add watermark in production
    if (this.isProduction) {
      this.addWatermark();
    }
  }

  // DevTools Detection - Non-blocking in development
  preventDevTools() {
    // Only check occasionally in production
    if (!this.isProduction) return;

    setInterval(() => {
      const widthThreshold = window.outerWidth - window.innerWidth > 200;
      const heightThreshold = window.outerHeight - window.innerHeight > 200;
      if (widthThreshold || heightThreshold) {
        this.handleDevTools('DevTools detected');
      }
    }, 5000); // Check every 5 seconds
  }

  // Disable right-click (only in production)
  disableRightClick() {
    if (!this.isProduction) return;
    
    document.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      return false;
    });
  }

  // Prevent iframe embedding
  preventIframeEmbedding() {
    try {
      if (window.self !== window.top) {
        window.top.location = window.self.location;
      }
    } catch (error) {
      // Ignore cross-origin errors
    }

    const meta = document.createElement('meta');
    meta.httpEquiv = 'X-Frame-Options';
    meta.content = 'DENY';
    document.head.appendChild(meta);
  }

  // Add forensic watermark (only in production)
  addWatermark() {
    if (!this.isProduction) return;
    
    const watermark = document.createElement('div');
    watermark.style.cssText = `
      position: fixed;
      bottom: 5px;
      right: 5px;
      opacity: 0.1;
      font-size: 8px;
      color: transparent;
      pointer-events: none;
      z-index: 9999;
      user-select: none;
    `;
    watermark.textContent = `SESSION:${this.generateSessionId()}`;
    document.body.appendChild(watermark);
  }

  // Handle DevTools detection
  handleDevTools(reason) {
    this.alertCount++;
    
    // Log the attempt
    this.logSecurityEvent('devtools_attempt', reason);
    
    // Block after multiple attempts (only in production)
    if (this.isProduction && this.alertCount >= this.maxAlerts) {
      this.blockUser('Multiple security violations');
    }
  }

  // Block user
  blockUser(reason) {
    // Redirect to security page
    window.location.href = '/security-blocked';
    
    // Send to server
    this.reportBlockedUser('0.0.0.0', reason);
  }

  // Generate session ID
  generateSessionId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // Log security event
  logSecurityEvent(type, details) {
    const event = {
      type: type,
      details: details,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    };
    
    // Send to server (silent fail)
    fetch('/api/security/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event)
    }).catch(() => {});
  }

  // Report blocked user
  reportBlockedUser(ip, reason) {
    fetch('/api/security/block', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip, reason, timestamp: Date.now() })
    }).catch(() => {});
  }
}

const antiDebugSystem = new AntiDebugSystem();
export default antiDebugSystem;