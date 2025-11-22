/**
 * Authentication Service
 */

import apiClient from './apiClient';
import { LoginResponse, User } from '../types';
import { setTokens, clearTokens, setUserData, clearUserData } from '../utils/storage';

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
}

interface LoginData {
  email: string;
  password: string;
}

class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/register', data);

    // Store tokens and user data
    await setTokens(response.accessToken, response.refreshToken);
    await setUserData(response.user);

    return response;
  }

  /**
   * Login user
   */
  async login(data: LoginData): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', data);

    // Store tokens and user data
    await setTokens(response.accessToken, response.refreshToken);
    await setUserData(response.user);

    return response;
  }

  /**
   * Logout user
   */
  async logout(refreshToken: string): Promise<void> {
    try {
      await apiClient.post('/auth/logout', { refreshToken });
    } finally {
      // Clear local storage regardless of API call success
      await clearTokens();
      await clearUserData();
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<User> {
    return apiClient.get<User>('/auth/me');
  }
}

export default new AuthService();
