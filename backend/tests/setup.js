import mongoose from "mongoose";

// Connect to the test database
export const connectTestDB = async () => {
    await mongoose.connect("mongodb://127.0.0.1:27017/travel_planner_test");
    console.log("Travel Planner Test Database Connected");
};

// Clear test data before every test
export const clearTestDB = async () => {
    await mongoose.connection.dropDatabase();
    console.log("Test data cleared");
};

// Disconnect after testing
export const closeTestDB = async () => {
    await mongoose.disconnect();
    console.log("Test Database Disconnected");
};