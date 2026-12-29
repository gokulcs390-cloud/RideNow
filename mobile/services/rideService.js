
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

// Create new customer ride booking
export const createRideRequest = async (rideData) => {
  try {
    const response = await api.post('/api/rides/', rideData);

    return response.data;
  } catch (error) {
    console.error(
      'Create Ride Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};
