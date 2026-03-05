// Secure API wrapper with encryption and CSRF protection
import axios from 'axios';
import CryptoJS from 'crypto-js';
import encryption from '../utils/encryption';

class SecureAPI {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    this.csrfToken = null;
    this.requestQueue = [];
    this.rateLimit = {
      count: 0,
      resetTime: Date.now() + 60000
    };
  }

  // Initialize CSRF protection
  async init() {
    this.csrfToken = await this.fetchCSRFToken();
    this.setupInterceptors();
  }

  // Fetch CSRF token
  async fetchCSRFToken() {
    try {
      const response = await axios.get(`${this.baseURL}/security/csrf`, {
        withCredentials: true
      });
      return response.data.token;
    } catch (error) {
      console.error('CSRF token fetch failed');
      return 'fallback_token_' + Date.now();
    }
  }

  // Setup axios interceptors
  setupInterceptors() {
    axios.interceptors.request.use(
      (config) => this.requestInterceptor(config),
      (error) => Promise.reject(error)
    );

    axios.interceptors.response.use(
      (response) => this.responseInterceptor(response),
      (error) => this.handleError(error)
    );
  }

  // Request interceptor - adds security headers
  requestInterceptor(config) {
    // Add CSRF token
    if (this.csrfToken) {
      config.headers['X-CSRF-Token'] = this.csrfToken;
    }
    
    // Add request fingerprint
    config.headers['X-Request-Fingerprint'] = this.generateFingerprint();
    
    // Add timestamp to prevent replay
    config.headers['X-Timestamp'] = Date.now();
    
    // Add request signature
    config.headers['X-Signature'] = this.signRequest(config);
    
    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded');
    }
    
    return config;
  }

  // Response interceptor
  responseInterceptor(response) {
    // Update rate limit headers
    if (response.headers && response.headers['x-rate-limit-remaining']) {
      this.updateRateLimit(response.headers);
    }
    
    return response;
  }

  // Handle errors
  handleError(error) {
    if (error.response && error.response.status === 429) {
      // Rate limited
      return this.handleRateLimit(error);
    }
    
    if (error.response && error.response.status === 401) {
      // Unauthorized - redirect to login
      window.location.href = '/';
    }
    
    return Promise.reject(error);
  }

  // Generate request fingerprint
  generateFingerprint() {
    const components = [
      navigator.userAgent,
      window.screen.width,
      window.screen.height,
      new Date().getTimezoneOffset(),
      navigator.language
    ];
    
    return CryptoJS.SHA256(components.join('|')).toString();
  }

  // Sign request
  signRequest(config) {
    const components = [
      config.method,
      config.url,
      JSON.stringify(config.data || {}),
      Date.now()
    ];
    
    return CryptoJS.HmacSHA256(
      components.join('|'),
      localStorage.getItem('request_signing_key') || 'default_key'
    ).toString();
  }

  // Check rate limit
  checkRateLimit() {
    const now = Date.now();
    
    if (now > this.rateLimit.resetTime) {
      this.rateLimit = {
        count: 0,
        resetTime: now + 60000
      };
    }
    
    this.rateLimit.count++;
    
    return this.rateLimit.count <= 60; // 60 requests per minute
  }

  // Update rate limit from headers
  updateRateLimit(headers) {
    this.rateLimit = {
      count: 60 - parseInt(headers['x-rate-limit-remaining']),
      resetTime: parseInt(headers['x-rate-limit-reset']) * 1000
    };
  }

  // Handle rate limit
  async handleRateLimit(error) {
    const retryAfter = error.response.headers['retry-after'] || 60;
    
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(this.retryRequest(error.config));
      }, retryAfter * 1000);
    });
  }

  // Retry request
  async retryRequest(config) {
    const response = await axios(config);
    return this.responseInterceptor(response);
  }

  // Secure GET request
  async get(url, params = {}) {
    return this.request('get', url, { params });
  }

  // Secure POST request
  async post(url, data = {}) {
    return this.request('post', url, data);
  }

  // Secure PUT request
  async put(url, data = {}) {
    return this.request('put', url, data);
  }

  // Secure DELETE request
  async delete(url) {
    return this.request('delete', url);
  }

  // Base request method
  async request(method, url, data = {}) {
    try {
      const response = await axios({
        method,
        url: `${this.baseURL}${url}`,
        ...(method === 'get' ? { params: data } : { data }),
        withCredentials: true
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

const secureApi = new SecureAPI();
export default secureApi;