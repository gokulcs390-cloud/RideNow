
import api from './api';

export const searchPlaces = async (query, location = null) => {
  const trimmedQuery = query?.trim();

  if (!trimmedQuery || trimmedQuery.length < 3) {
    return [];
  }

  try {
    const params = {
      q: trimmedQuery,
    };

    // Add current location for nearby search priority
    if (
      location?.latitude != null &&
      location?.longitude != null
    ) {
      params.lat = location.latitude;
      params.lon = location.longitude;
    }

    const response = await api.get(
      '/api/places/autocomplete/',
      { params }
    );

    return response.data?.results || [];

  } catch (error) {
    console.error(
      'Place search error:',
      error.response?.data || error.message
    );

    throw error;
  }
};
