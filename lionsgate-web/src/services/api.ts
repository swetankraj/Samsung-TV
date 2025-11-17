// Core API service using axios

import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { API_BASE_URL, API_HEADERS, STORAGE_KEYS } from '../utils/constants';
import { storage } from '../utils/storage';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'Content-Type': API_HEADERS.CONTENT_TYPE,
        'client-type': API_HEADERS.CLIENT_TYPE,
      },
      timeout: 30000, // 30 seconds
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = storage.get(STORAGE_KEYS.AUTH_TOKEN);
        if (token) {
          config.headers['authorization'] = token;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        console.error('API Error:', error);
        
        if (error.response?.status === 401) {
          // Token expired or invalid
          this.clearAuth();
        }
        
        return Promise.reject(error);
      }
    );
  }

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  setAuthToken(token: string): void {
    storage.set(STORAGE_KEYS.AUTH_TOKEN, token);
  }

  clearAuth(): void {
    storage.remove(STORAGE_KEYS.AUTH_TOKEN);
    storage.remove(STORAGE_KEYS.SPX_TOKEN);
    storage.remove(STORAGE_KEYS.USER_ID);
    storage.remove(STORAGE_KEYS.USER_DATA);
  }

  isAuthenticated(): boolean {
    return !!storage.get(STORAGE_KEYS.AUTH_TOKEN);
  }
}

export const apiService = new ApiService();

