
import mongoose from "mongoose";
import Trip from "../models/Trip.js";
import Expense from "../models/Expense.js";

export const getTrips = async (req, res) => {
    try {
        const trips = await Trip.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: trips.length,
            trips
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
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
            return res.status(400).json({
                success: false,
                message: "Invalid trip ID"
            });
        }

        const trip = await Trip.findById(req.params.id);

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found"
            });
        }

        res.status(200).json({
            success: true,
            trip
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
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
            return res.status(400).json({
                success: false,
                message: "Invalid trip ID"
            });
        }

        const trip = await Trip.findByIdAndDelete(req.params.id);

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found"
            });
        }

        // Delete all expenses belonging to this trip
        await Expense.deleteMany({
            trip: trip._id
        });

        res.status(200).json({
            success: true,
            message: "Trip and its expenses deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ADD DAILY STOP AND CREATE EXPENSE RECORDS
export const addStop = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid trip ID"
            });
        }

        const trip = await Trip.findById(req.params.id);

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found"
            });
        }

        const {
            day,
            date,
            place,
            travelMode,
            lodgingCost = 0,
            transportCost = 0,
            foodCost = 0,
            notes = ""
        } = req.body;

        if (!day || !date || !place?.trim() || !travelMode) {
            return res.status(400).json({
                success: false,
                message: "Day, date, place and travel mode are required"
            });
        }

        const costs = [
            Number(lodgingCost),
            Number(transportCost),
            Number(foodCost)
        ];

        if (
            costs.some(
                (value) => !Number.isFinite(value) || value < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Costs must be valid non-negative numbers"
            });
        }

        // Add stop to trip
        trip.stops.push({
            day: Number(day),
            date,
            place: place.trim(),
            travelMode,
            lodgingCost: costs[0],
            transportCost: costs[1],
            foodCost: costs[2],
            notes
        });

        await trip.save();

        const newStop = trip.stops[trip.stops.length - 1];

        // Prepare expense records for non-zero amounts
        const expenseRecords = [];

        if (costs[0] > 0) {
            expenseRecords.push({
                title: `${place.trim()} - Lodging`,
                category: "Hotel",
                amount: costs[0],
                date: new Date(date),
                notes: notes || `Day ${day} lodging expense`,
                trip: trip._id,
                stopId: newStop._id
            });
        }

        if (costs[1] > 0) {
            expenseRecords.push({
                title: `${place.trim()} - Transport`,
                category: "Transport",
                amount: costs[1],
                date: new Date(date),
                notes: notes || `Day ${day} transport expense`,
                trip: trip._id,
                stopId: newStop._id
            });
        }

        if (costs[2] > 0) {
            expenseRecords.push({
                title: `${place.trim()} - Food`,
                category: "Food",
                amount: costs[2],
                date: new Date(date),
                notes: notes || `Day ${day} food expense`,
                trip: trip._id,
                stopId: newStop._id
            });
        }

        try {
            if (expenseRecords.length > 0) {
                await Expense.insertMany(expenseRecords);
            }
        } catch (expenseError) {
            // Roll back the stop if expense creation fails
            trip.stops.id(newStop._id).deleteOne();
            await trip.save();

            await Expense.deleteMany({
                trip: trip._id,
                stopId: newStop._id
            });

            throw expenseError;
        }

        res.status(201).json({
            success: true,
            message: "Stop and expenses added successfully",
            trip
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE STOP AND ITS LINKED EXPENSES
export const deleteStop = async (req, res) => {
    try {
        if (
            !mongoose.isValidObjectId(req.params.id) ||
            !mongoose.isValidObjectId(req.params.stopId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid trip or stop ID"
            });
        }

        const trip = await Trip.findById(req.params.id);

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found"
            });
        }

        const stop = trip.stops.id(req.params.stopId);

        if (!stop) {
            return res.status(404).json({
                success: false,
                message: "Stop not found"
            });
        }

        stop.deleteOne();

        await trip.save();

        // Delete only expenses created from this particular stop
        await Expense.deleteMany({
            trip: trip._id,
            stopId: req.params.stopId
        });

        res.status(200).json({
            success: true,
            message: "Stop and its linked expenses deleted successfully",
            trip
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
