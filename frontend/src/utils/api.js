import axios from 'axios';

export const authApi = axios.create({
  baseURL: 'http://localhost:8000/auth',
  withCredentials: true,
});

export const api = axios.create();
