// Secure storage - Production ready
import CryptoJS from 'crypto-js';

class SecureStorage {
  constructor() {
    this.storagePrefix = '🔒_';
    this.masterKey = null;
    this.initialized = false;
  }

  // Initialize secure storage
  init() {
    this.masterKey = this.generateMasterKey();
    this.initialized = true;
  }

  // Generate master key
  generateMasterKey() {
    const userAgent = navigator.userAgent;
    const screenSize = `${window.screen.width}x${window.screen.height}`;
    
    return CryptoJS.SHA256(userAgent + screenSize).toString();
  }

  // Set item with encryption
  setItem(key, value) {
    if (!this.initialized) this.init();
    
    try {
      const encrypted = CryptoJS.AES.encrypt(
        JSON.stringify(value),
        this.masterKey
      ).toString();
      
      localStorage.setItem(this.storagePrefix + key, encrypted);
      return true;
    } catch (error) {
      console.error('Secure storage write failed');
      return false;
    }
  }

  // Get item with decryption
  getItem(key) {
    if (!this.initialized) this.init();
    
    try {
      const encrypted = localStorage.getItem(this.storagePrefix + key);
      if (!encrypted) return null;
      
      const bytes = CryptoJS.AES.decrypt(encrypted, this.masterKey);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      return null;
    }
  }

  // Remove item
  removeItem(key) {
    localStorage.removeItem(this.storagePrefix + key);
  }

  // Clear all secure storage
  clear() {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(this.storagePrefix)) {
        localStorage.removeItem(key);
      }
    });
  }
}

const secureStorage = new SecureStorage();
export default secureStorage;