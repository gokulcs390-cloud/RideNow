
import api from './api';

// Day 77 - Geocoding
// Address -> Latitude and Longitude
export const geocodeAddress = async (address) => {
  const trimmedAddress = address?.trim();

  if (!trimmedAddress || trimmedAddress.length < 3) {
    return [];
  }

  try {
    const response = await api.get('/api/places/geocode/', {
      params: {
        address: trimmedAddress,
      },
    });

    return response.data?.results || [];
  } catch (error) {
    console.error(
      'Geocoding Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};

// Day 77 - Reverse Geocoding
// Latitude and Longitude -> Address
export const reverseGeocode = async (latitude, longitude) => {
  if (
    !Number.isFinite(Number(latitude)) ||
    !Number.isFinite(Number(longitude))
  ) {
    throw new Error('Valid latitude and longitude are required.');
  }

  try {
    const response = await api.get('/api/places/reverse-geocode/', {
      params: {
        lat: latitude,
        lon: longitude,
      },
    });

    return response.data;
  } catch (error) {
    console.error(
      'Reverse Geocoding Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};
