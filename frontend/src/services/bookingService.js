
import api from "./api";

export async function createBooking(bookingData) {
  try {

    // Send ride booking data to Django Backend
    const response = await api.post("/api/rides/", {
      pickup_location: bookingData.pickup,
      drop_location: bookingData.drop,
      distance: Number(bookingData.distance),
      fare: Number(bookingData.fare),
      status: "Pending"
    });

    // Return backend response with existing frontend details
    return {
      ...bookingData,
      ...response.data,
      bookingId: bookingData.bookingId,
      success: true
    };

  } catch (error) {

    console.error(
      "Django Ride Booking Failed:",
      error.response?.data || error.message
    );

    throw new Error("Ride booking failed. Please try again.");

  }
}
