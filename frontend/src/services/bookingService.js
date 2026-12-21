
import api from "./api";

export async function createBooking(bookingData) {
  try {

    const response = await api.post("/api/rides/", {
      pickup_location: bookingData.pickup,
      drop_location: bookingData.drop,
      distance: Number(bookingData.distance),
      fare: Number(bookingData.fare),
      vehicle_type: bookingData.vehicle,
      base_fare: Number(bookingData.baseFare),
      status: "Pending"
    });

    return {
      ...bookingData,
      ...response.data,
      bookingId: `RN${response.data.id}`,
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
