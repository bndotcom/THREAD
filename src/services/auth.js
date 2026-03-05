// REAL Authentication service for Thread App - Database Ready
import axios from 'axios';
import Cookies from 'js-cookie';

// API URL - CHANGE THIS TO YOUR BACKEND URL
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Token keys
const ACCESS_TOKEN_KEY = 'thread_access_token';
const REFRESH_TOKEN_KEY = 'thread_refresh_token';
const USER_KEY = 'thread_user';

class AuthService {
  constructor() {
    this.accessToken = null;
    this.refreshToken = null;
    this.user = null;
    this.tokenRefreshInterval = null;
  }

  // Initialize from stored tokens
  init() {
    try {
      const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
      const userJson = localStorage.getItem(USER_KEY);

      if (accessToken && refreshToken && userJson) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.user = JSON.parse(userJson);
        
        // Set up token refresh
        this.startTokenRefresh();
        
        return true;
      }
    } catch (error) {
      console.error('Auth init error:', error);
    }
    
    return false;
  }

  // REAL Login - Connects to backend
  async login(email, password, rememberMe = false) {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
        rememberMe
      });

      if (response.data.success) {
        this.setTokens(response.data.data);
        return { success: true, user: this.user };
      } else {
        return { success: false, error: response.data.error };
      }
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.response) {
        return { success: false, error: error.response.data.error || 'Login failed' };
      } else if (error.request) {
        return { success: false, error: 'Cannot connect to server. Please check your connection.' };
      } else {
        return { success: false, error: 'Network error. Please try again.' };
      }
    }
  }

  // REAL Signup - Connects to backend
  async signup(name, email, password) {
    try {
      // Validate inputs
      if (!name || !email || !password) {
        return { success: false, error: 'All fields are required' };
      }

      if (password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters' };
      }

      if (!this.isValidEmail(email)) {
        return { success: false, error: 'Invalid email format' };
      }

      const response = await axios.post(`${API_URL}/auth/signup`, {
        name,
        email,
        password
      });

      if (response.data.success) {
        this.setTokens(response.data.data);
        return { success: true, user: this.user };
      } else {
        return { success: false, error: response.data.error };
      }
    } catch (error) {
      console.error('Signup error:', error);
      
      if (error.response) {
        return { success: false, error: error.response.data.error || 'Signup failed' };
      } else if (error.request) {
        return { success: false, error: 'Cannot connect to server. Please check your connection.' };
      } else {
        return { success: false, error: 'Network error. Please try again.' };
      }
    }
  }

  // REAL Logout
  async logout() {
    try {
      const token = this.getAccessToken();
      if (token) {
        await axios.post(`${API_URL}/auth/logout`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearTokens();
      this.stopTokenRefresh();
      window.location.href = '/';
    }
  }

  // Set tokens after successful login/signup
  setTokens(data) {
    this.accessToken = data.accessToken;
    this.refreshToken = data.refreshToken;
    this.user = data.user;

    localStorage.setItem(ACCESS_TOKEN_KEY, this.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, this.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(this.user));

    Cookies.set(ACCESS_TOKEN_KEY, this.accessToken, { 
      expires: 7,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    this.startTokenRefresh();
  }

  // Clear tokens on logout
  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    this.user = null;

    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    
    Cookies.remove(ACCESS_TOKEN_KEY);
  }

  // Get access token
  getAccessToken() {
    return this.accessToken || localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  // Get auth headers for API requests
  getAuthHeaders() {
    const token = this.getAccessToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getAccessToken();
  }

  // Get current user
  getCurrentUser() {
    if (this.user) return this.user;
    
    const userJson = localStorage.getItem(USER_KEY);
    if (userJson) {
      try {
        this.user = JSON.parse(userJson);
        return this.user;
      } catch (error) {
        return null;
      }
    }
    
    return null;
  }

  // REAL Refresh access token
  async refreshAccessToken() {
    try {
      const refreshToken = this.refreshToken || localStorage.getItem(REFRESH_TOKEN_KEY);
      
      if (!refreshToken) {
        throw new Error('No refresh token');
      }

      const response = await axios.post(`${API_URL}/auth/refresh`, {
        refreshToken
      });

      if (response.data.success) {
        this.accessToken = response.data.data.accessToken;
        localStorage.setItem(ACCESS_TOKEN_KEY, this.accessToken);
        Cookies.set(ACCESS_TOKEN_KEY, this.accessToken, { 
          expires: 7,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict'
        });
        return true;
      } else {
        this.logout();
        return false;
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      this.logout();
      return false;
    }
  }

  // Start automatic token refresh
  startTokenRefresh() {
    this.stopTokenRefresh();
    
    this.tokenRefreshInterval = setInterval(() => {
      this.refreshAccessToken();
    }, 14 * 60 * 1000);
  }

  // Stop token refresh
  stopTokenRefresh() {
    if (this.tokenRefreshInterval) {
      clearInterval(this.tokenRefreshInterval);
      this.tokenRefreshInterval = null;
    }
  }

  // Validate email format
  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  // Verify token with backend
  async verifyToken() {
    try {
      const token = this.getAccessToken();
      if (!token) return false;

      const response = await axios.get(`${API_URL}/auth/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      return response.data.valid;
    } catch (error) {
      return false;
    }
  }
}

const authService = new AuthService();
export default authService;