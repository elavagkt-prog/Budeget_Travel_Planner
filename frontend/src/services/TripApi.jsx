import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api"
});

export const getTrips = async () => (await API.get("/trips")).data;
export const getTripById = async (id) => (await API.get(`/trips/${id}`)).data;
export const addTrip = async (trip) => (await API.post("/trips", trip)).data;
export const updateTrip = async (id, trip) => (await API.put(`/trips/${id}`, trip)).data;
export const deleteTrip = async (id) => (await API.delete(`/trips/${id}`)).data;
export const addStop = async (id, stop) => (await API.post(`/trips/${id}/stops`, stop)).data;
export const deleteStop = async (id, stopId) => (await API.delete(`/trips/${id}/stops/${stopId}`)).data;
