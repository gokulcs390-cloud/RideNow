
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

// Day 80 - Get fare estimate from backend
export const getFareEstimate = async ({
  vehicle_type,
  distance_km,
  duration_minutes,
}) => {
  try {
    const response = await api.post(
      '/api/rides/fare-estimate/',
      {
        vehicle_type,
        distance_km,
        duration_minutes,
      }
    );

    return response.data.fare_details;
  } catch (error) {
    const backendError = error.response?.data;

    console.error(
      'Fare Estimate Error:',
      backendError || error.message
    );

    throw new Error(formatApiError(backendError));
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
