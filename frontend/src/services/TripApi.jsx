
import api from "./api";

// GET - Get all trips
export const getTrips = async () => {
  try {
    const response = await api.get("/api/trips");
    return response.data;
  } catch (error) {
    console.error("Error fetching trips:", error);
    throw error;
  }
};

// POST - Add a new trip
export const addTrip = async (tripData) => {
  try {
    const response = await api.post("/api/trips", tripData);
    return response.data;
  } catch (error) {
    console.error("Error adding trip:", error);
    throw error;
  }
};

// GET - Get a single trip by ID
export const getTripById = async (id) => {
  try {
    const response = await api.get(`/api/trips/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching trip:", error);
    throw error;
  }
};

// PUT - Update a trip
export const updateTrip = async (id, updatedData) => {
  try {
    const response = await api.put(
      `/api/trips/${id}`,
      updatedData
    );
    return response.data;
  } catch (error) {
    console.error("Error updating trip:", error);
    throw error;
  }
};

// DELETE - Delete a trip
export const deleteTrip = async (id) => {
  try {
    const response = await api.delete(`/api/trips/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting trip:", error);
    throw error;
  }
};

// POST - Add a daily stop
export const addStop = async (tripId, stopData) => {
  try {
    const response = await api.post(
      `/api/trips/${tripId}/stops`,
      stopData
    );
    return response.data;
  } catch (error) {
    console.error("Error adding stop:", error);
    throw error;
  }
};

// DELETE - Delete a daily stop
export const deleteStop = async (tripId, stopId) => {
  try {
    const response = await api.delete(
      `/api/trips/${tripId}/stops/${stopId}`
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting stop:", error);
    throw error;
  }
};
