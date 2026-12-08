
import mongoose from "mongoose";
import Trip from "../models/Trip.js";
import cloudinary from "../config/cloudinary.js";

export const uploadTripImage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a trip image"
      });
    }

    const trip = await Trip.findById(id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found"
      });
    }

    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

    const uploadedImage = await cloudinary.uploader.upload(
      base64Image,
      {
        folder: "budget-travel-planner/trips",
        resource_type: "image"
      }
    );

    trip.imageUrl = uploadedImage.secure_url;

    await trip.save();

    return res.status(200).json({
      success: true,
      message: "Trip image uploaded successfully",
      imageUrl: trip.imageUrl,
      trip
    });
  } catch (error) {
    next(error);
  }
};
