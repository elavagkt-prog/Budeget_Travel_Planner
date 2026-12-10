
import api from "./api";

// GET - Get all trips
export const getTrips = async () => {
  const response = await api.get("/api/trips");
  return response.data;
};

// POST - Add a new trip
export const addTrip = async (tripData) => {
  const response = await api.post("/api/trips", tripData);
  return response.data;
};

// POST - Upload trip image
export const uploadTripImage = async (tripId, imageFile) => {
  if (!imageFile) {
    throw new Error("Please select a trip image");
  }

  const formData = new FormData();
  formData.append("image", imageFile);

  const response = await api.post(
    `/api/trips/${tripId}/image`,
    formData
  );

  return response.data;
};

// GET - Get a single trip by ID
export const getTripById = async (id) => {
  const response = await api.get(`/api/trips/${id}`);
  return response.data;
};

// PUT - Update a trip
export const updateTrip = async (id, updatedData) => {
  const response = await api.put(
    `/api/trips/${id}`,
    updatedData
  );
  return response.data;
};

// DELETE - Delete a trip
export const deleteTrip = async (id) => {
  const response = await api.delete(`/api/trips/${id}`);
  return response.data;
};

// POST - Add a daily stop
export const addStop = async (tripId, stopData) => {
  const response = await api.post(
    `/api/trips/${tripId}/stops`,
    stopData
  );
  return response.data;
};

// DELETE - Delete a daily stop
export const deleteStop = async (tripId, stopId) => {
  const response = await api.delete(
    `/api/trips/${tripId}/stops/${stopId}`
  );
  return response.data;
};
