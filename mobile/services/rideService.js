import api from './api';

// Get customer ride history
export const getRideHistory = async (filters = {}) => {
  try {
    const response = await api.get('/api/rides/', {
      params: filters,
    });

    return response.data;
  } catch (error) {
    console.error(
      'Get Ride History Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};