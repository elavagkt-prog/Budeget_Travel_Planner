
import express from "express";
import {
  getWeather,
} from "../controllers/weatherController.js";

const router = express.Router();

// GET - Get weather by city
// Example: http://localhost:5000/api/weather?city=Coimbatore
router.get("/", getWeather);

export default router;
