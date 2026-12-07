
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
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS: Origin not allowed"));
    },
    credentials: true
  })
);

app.use(helmet());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

// API routes
app.use("/api/users", userRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/trips", tripRouter);
app.use("/api/weather", weatherRouter);
app.use("/api/expenses", expenseRouter);
app.use("/api/ai", aiRouter);

// Handle unknown routes
app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Error handler
app.use(errorHandler);

export default app;
