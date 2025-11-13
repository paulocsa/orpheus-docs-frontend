import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/',
  timeout: 10000,
  // Não defina Content-Type globalmente! O axios cuida disso automaticamente.
});

export default api;
