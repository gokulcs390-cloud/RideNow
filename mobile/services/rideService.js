
import api from './api';

// Convert backend validation errors into readable text
const formatApiError = (data) => {
  if (!data) {
    return 'Something went wrong. Please try again.';
  }

  if (typeof data === 'string') {
    return data;
  }

  if (typeof data === 'object') {
    return Object.entries(data)
      .map(([field, value]) => {
        const message = Array.isArray(value)
          ? value.join(', ')
          : typeof value === 'object' && value !== null
            ? JSON.stringify(value)
            : String(value);

        return `${field}: ${message}`;
      })
      .join('\n');
  }

  return String(data);
};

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
    const backendError = error.response?.data;

    console.error(
      'Create Ride Error:',
      backendError || error.message
    );

    const readableError = formatApiError(backendError);

    throw new Error(readableError);
  }
};
