import React, { useEffect, useState } from 'react';
import authService from '../services/auth';

function ProtectedRoute({ children }) {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Initialize auth service
        const initialized = authService.init();
        
        if (initialized) {
          // Verify token with backend
          const isValid = await verifyToken();
          setIsAuthorized(isValid);
        } else {
          setIsAuthorized(false);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setIsAuthorized(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const verifyToken = async () => {
    // In production, verify with backend
    // const response = await axios.get(`${API_URL}/auth/verify`, {
    //   headers: authService.getAuthHeaders()
    // });
    // return response.data.valid;

    // For demo, just check if token exists
    return !!authService.getAccessToken();
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-spinner"></div>
        <p>Verifying authentication...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    // Redirect to login
    window.location.href = '/';
    return null;
  }

  return children;
}

export default ProtectedRoute;