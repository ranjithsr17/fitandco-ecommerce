import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const userInfo = localStorage.getItem('userInfo');
  
  if (userInfo) {
    try {
      const parsed = JSON.parse(userInfo);
      const token = parsed.token;
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Failed to parse userInfo:', error);
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;