import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'ridenow_access_token';
const REFRESH_TOKEN_KEY = 'ridenow_refresh_token';

// Save access and refresh tokens
export const saveTokens = async (accessToken, refreshToken) => {
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);

    return true;
  } catch (error) {
    console.error('Token save error:', error);
    return false;
  }
};

// Get access token
export const getAccessToken = async () => {
  try {
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  } catch (error) {
    console.error('Access token read error:', error);
    return null;
  }
};

// Get refresh token
export const getRefreshToken = async () => {
  try {
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error('Refresh token read error:', error);
    return null;
  }
};

// Delete tokens during logout
export const deleteTokens = async () => {
  try {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);

    return true;
  } catch (error) {
    console.error('Token delete error:', error);
    return false;
  }
};