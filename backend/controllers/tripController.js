import mongoose from "mongoose";
import Trip from "../models/Trip.js";

export const getTrips = async (req, res) => {
    try {
        const trips = await Trip.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: trips.length, trips });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


export const addTrip = async (req, res, next) => {
    try {
        const allowedFields = [
            "title",
            "destination",
            "startDate",
            "endDate",
            "totalBudget",
            "stops"
        ];

        const tripData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                tripData[field] = req.body[field];
            }
        });

        const trip = await Trip.create(tripData);

        res.status(201).json({
            success: true,
            message: "Trip created successfully",
            trip
        });
    } catch (error) {
        next(error);
    }
};


export const getTripById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid trip ID" });
        }
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: "Trip not found" });
        res.status(200).json({ success: true, trip });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


export const updateTrip = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid trip ID"
            });
        }

        const allowedFields = [
            "title",
            "destination",
            "startDate",
            "endDate",
            "totalBudget",
            "stops"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        const trip = await Trip.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Trip updated successfully",
            trip
        });
    } catch (error) {
        next(error);
    }
};


export const deleteTrip = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid trip ID" });
        }
        const trip = await Trip.findByIdAndDelete(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: "Trip not found" });
        res.status(200).json({ success: true, message: "Trip deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const addStop = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid trip ID" });
        }
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: "Trip not found" });

        const { day, date, place, travelMode, lodgingCost = 0, transportCost = 0, foodCost = 0, notes = "" } = req.body;
        if (!day || !date || !place?.trim() || !travelMode) {
            return res.status(400).json({ success: false, message: "Day, date, place and travel mode are required" });
        }

        const costs = [lodgingCost, transportCost, foodCost].map(Number);
        if (costs.some(value => !Number.isFinite(value) || value < 0)) {
            return res.status(400).json({ success: false, message: "Costs must be valid non-negative numbers" });
        }

        trip.stops.push({
            day: Number(day), date, place: place.trim(), travelMode,
            lodgingCost: costs[0], transportCost: costs[1], foodCost: costs[2], notes
        });
        await trip.save();
        res.status(201).json({ success: true, message: "Stop added successfully", trip });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const deleteStop = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.stopId)) {
            return res.status(400).json({ success: false, message: "Invalid trip or stop ID" });
        }
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: "Trip not found" });
        const stop = trip.stops.id(req.params.stopId);
        if (!stop) return res.status(404).json({ success: false, message: "Stop not found" });
        stop.deleteOne();
        await trip.save();
        res.status(200).json({ success: true, message: "Stop deleted successfully", trip });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
