
import api from './api';

// Day 78 - Calculate Route, Distance and Duration
export const calculateRoute = async (
  pickup,
  drop,
  mode = 'motorcycle'
) => {
  try {
    const response = await api.get('/api/places/route/', {
      params: {
        from_lat: pickup.latitude,
        from_lon: pickup.longitude,
        to_lat: drop.latitude,
        to_lon: drop.longitude,
        mode,
      },
    });

    return response.data.route;
  } catch (error) {
    console.error(
      'Route Calculation Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};
