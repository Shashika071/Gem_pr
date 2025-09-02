import axios from 'axios';

// Function to get token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

export const baseURL = 'http://localhost:8000';
// Create Axios instance
export const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add a request interceptor to include token dynamically
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.token = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Function to set auth token
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
    // Token will be added automatically by the interceptor
  } else {
    localStorage.removeItem('token');
    // Token will be removed automatically by the interceptor
  }
};

// Check if we have a token on app start and set it
const token = localStorage.getItem('token');
if (token) {
  // Token will be added automatically by the interceptor
}