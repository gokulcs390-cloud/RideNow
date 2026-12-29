import api from './api';

// Get logged-in user profile
export const getUserProfile = async () => {
  try {
    const response = await api.get('/api/accounts/profile/');

    return response.data;
  } catch (error) {
    console.error(
      'Get Profile Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};

// Update logged-in user profile
export const updateUserProfile = async (profileData) => {
  try {
    const response = await api.patch(
      '/api/accounts/profile/update/',
      profileData
    );

    return response.data;
  } catch (error) {
    console.error(
      'Update Profile Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};