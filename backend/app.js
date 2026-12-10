
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import userRouter from "./route/userRouter.js";
import taskRouter from "./route/taskRouter.js";
import expenseRouter from "./route/expenseRouter.js";
import tripRouter from "./route/tripRouter.js";
import weatherRouter from "./route/weatherRouter.js";
import errorHandler from "./middleware/errorHandler.js";
import aiRouter from "./route/aiRouter.js";
const app = express();

const allowedOrigins = [
  "http://localhost:5173"
];

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true
  })
);

app.use(helmet());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Budget-Friendly Travel Planner API is running!"
  });
});

// API routes
app.use("/api/users", userRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/trips", tripRouter);
app.use("/api/weather", weatherRouter);
app.use("/api/expenses", expenseRouter);
app.use("/api/ai", aiRouter);

app.get("/health",(req,res) => {
  res.status(200).json({
    success: true,
    message: "Backend is running"
  });
});

// Handle unknown routes
app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Error handler
app.use(errorHandler);

export default app;
