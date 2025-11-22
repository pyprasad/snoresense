/**
 * Storage Utilities
 * Handles secure storage of tokens and user data
 */

import EncryptedStorage from 'react-native-encrypted-storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from '../config';
import { User } from '../types';

// Token Management
export async function getTokens(): Promise<{
  accessToken: string;
  refreshToken: string;
} | null> {
  try {
    const accessToken = await EncryptedStorage.getItem(Config.STORAGE_KEYS.ACCESS_TOKEN);
    const refreshToken = await EncryptedStorage.getItem(Config.STORAGE_KEYS.REFRESH_TOKEN);

    if (accessToken && refreshToken) {
      return { accessToken, refreshToken };
    }
    return null;
  } catch (error) {
    console.error('Error getting tokens:', error);
    return null;
  }
}

export async function setTokens(accessToken: string, refreshToken: string): Promise<void> {
  try {
    await EncryptedStorage.setItem(Config.STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    await EncryptedStorage.setItem(Config.STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  } catch (error) {
    console.error('Error setting tokens:', error);
    throw error;
  }
}

export async function clearTokens(): Promise<void> {
  try {
    await EncryptedStorage.removeItem(Config.STORAGE_KEYS.ACCESS_TOKEN);
    await EncryptedStorage.removeItem(Config.STORAGE_KEYS.REFRESH_TOKEN);
  } catch (error) {
    console.error('Error clearing tokens:', error);
  }
}

// User Data Management
export async function getUserData(): Promise<User | null> {
  try {
    const userData = await AsyncStorage.getItem(Config.STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Error getting user data:', error);
    return null;
  }
}

export async function setUserData(user: User): Promise<void> {
  try {
    await AsyncStorage.setItem(Config.STORAGE_KEYS.USER_DATA, JSON.stringify(user));
  } catch (error) {
    console.error('Error setting user data:', error);
    throw error;
  }
}

export async function clearUserData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(Config.STORAGE_KEYS.USER_DATA);
  } catch (error) {
    console.error('Error clearing user data:', error);
  }
}

// Onboarding
export async function isOnboardingComplete(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(Config.STORAGE_KEYS.ONBOARDING_COMPLETE);
    return value === 'true';
  } catch (error) {
    return false;
  }
}

export async function setOnboardingComplete(): Promise<void> {
  try {
    await AsyncStorage.setItem(Config.STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
  } catch (error) {
    console.error('Error setting onboarding complete:', error);
  }
}

// Permissions
export async function arePermissionsGranted(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(Config.STORAGE_KEYS.PERMISSIONS_GRANTED);
    return value === 'true';
  } catch (error) {
    return false;
  }
}

export async function setPermissionsGranted(): Promise<void> {
  try {
    await AsyncStorage.setItem(Config.STORAGE_KEYS.PERMISSIONS_GRANTED, 'true');
  } catch (error) {
    console.error('Error setting permissions granted:', error);
  }
}
