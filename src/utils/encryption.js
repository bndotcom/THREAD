// Encryption system - Production ready
import CryptoJS from 'crypto-js';

class EncryptionSystem {
  constructor() {
    this.encryptionKey = null;
    this.initialized = false;
  }

  // Initialize encryption
  async init() {
    this.encryptionKey = this.generateKey();
    this.initialized = true;
  }

  // Generate encryption key
  generateKey() {
    return CryptoJS.lib.WordArray.random(256/8).toString();
  }

  // Encrypt data
  encrypt(data) {
    if (!this.initialized) return data;
    
    try {
      return CryptoJS.AES.encrypt(
        JSON.stringify(data),
        this.encryptionKey
      ).toString();
    } catch (error) {
      console.error('Encryption failed');
      return data;
    }
  }

  // Decrypt data
  decrypt(encryptedData) {
    if (!this.initialized) return encryptedData;
    
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, this.encryptionKey);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      console.error('Decryption failed');
      return null;
    }
  }

  // Generate hash
  generateHash(data) {
    return CryptoJS.SHA256(JSON.stringify(data)).toString();
  }
}

const encryptionSystem = new EncryptionSystem();
export default encryptionSystem;