import { API_ENDPOINTS } from './constants';

/**
 * Enhanced fetch wrapper that automatically includes the JWT token
 * and handles common error scenarios.
 */
const api = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(endpoint, config);
    
    // Handle 401 Unauthorized (e.g. token expired)
    if (response.status === 401) {
      const data = await response.json();
      if (data.message === 'Not authorized, token failed' || data.message === 'Not authorized, no token') {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        window.location.href = '/login?reason=expired';
        return;
      }
    }

    return response;
  } catch (error) {
    console.error('API Call Error:', error);
    throw error;
  }
};

export default api;
