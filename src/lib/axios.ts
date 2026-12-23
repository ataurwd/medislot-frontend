import axios from 'axios';

export const apiClient = axios.create({
  // Same-origin path, proxied to the backend by next.config.ts rewrites.
  // Calling the backend domain directly makes the auth cookie third-party and it gets blocked.
  baseURL: '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);
