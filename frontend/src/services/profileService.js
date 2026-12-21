
import api from "./api";

// Get logged-in user's profile
export async function getUserProfile() {
  try {
    const response = await api.get(
      "/api/accounts/profile/"
    );

    return response.data;

  } catch (error) {

    console.error(
      "Get Profile Error:",
      error.response?.data || error.message
    );

    throw error;
  }
}


// Update logged-in user's profile
export async function updateUserProfile(profileData) {
  try {
    const response = await api.patch(
      "/api/accounts/profile/update/",
      profileData
    );

    return response.data;

  } catch (error) {

    console.error(
      "Update Profile Error:",
      error.response?.data || error.message
    );

    throw error;
  }
}
