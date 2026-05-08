import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import Routes from "./Routes";

// Global fetch interceptor to inject JWT token
const { fetch: originalFetch } = window;
window.fetch = async (...args) => {
  let [resource, config] = args;
  
  // Only intercept requests to our API
  const isApiRequest = typeof resource === 'string' && (
    resource.startsWith('http://localhost:4000') || 
    resource.startsWith('/api') ||
    !resource.startsWith('http')
  );

  if (isApiRequest) {
    const token = localStorage.getItem('token');
    if (token) {
      config = config || {};
      const headers = new Headers(config.headers || {});
      if (!headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      config.headers = headers;
    }
  }

  try {
    const response = await originalFetch(resource, config);
    
    // Auto-logout on 401 Unauthorized
    if (response.status === 401 && isApiRequest) {
      const clone = response.clone();
      try {
        const data = await clone.json();
        if (data.message === 'Not authorized, token failed' || data.message === 'Not authorized, no token') {
          console.warn('Session expired, logging out...');
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login?reason=expired';
          }
        }
      } catch (e) {
        // Not JSON or other error
      }
    }
    return response;
  } catch (error) {
    return Promise.reject(error);
  }
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Routes />
  </React.StrictMode>
);
