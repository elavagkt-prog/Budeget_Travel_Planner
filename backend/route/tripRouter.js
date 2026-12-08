
import express from "express";

import {
  getTrips,
  addTrip,
  getTripById,
  updateTrip,
  deleteTrip,
  addStop,
  deleteStop
} from "../controllers/tripController.js";

import {
  uploadTripImage
} from "../controllers/tripImageController.js";

import {
  tripImageUpload
} from "../middleware/upload.js";

import validateSchema from "../middleware/validateSchema.js";

const router = express.Router();

router.get("/", getTrips);

router.post("/", validateSchema, addTrip);

router.post(
  "/:id/image",
  tripImageUpload,
  uploadTripImage
);

router.get("/:id", getTripById);

router.put("/:id", validateSchema, updateTrip);

router.delete("/:id", deleteTrip);

router.post("/:id/stops", addStop);

router.delete("/:id/stops/:stopId", deleteStop);

export default router;
