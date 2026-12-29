
import axios from 'axios';
import { getRefreshToken, saveTokens } from './tokenStorage';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export const refreshAccessToken = async () => {
  try {
    const refreshToken = await getRefreshToken();

    if (!refreshToken) {
      return null;
    }

    const response = await axios.post(
      `${API_URL}/api/accounts/token/refresh/`,
      {
        refresh: refreshToken,
      }
    );

    const newAccessToken = response.data.access;

    await saveTokens(newAccessToken, refreshToken);

    return newAccessToken;

  } catch (error) {
    console.error('Token refresh failed:', error.message);
    return null;
  }
};
