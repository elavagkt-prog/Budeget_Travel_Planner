import express from "express";
import cors from "cors";
import helmet from "helmet";
import tripRouter from "./route/tripRouter.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use(helmet());

app.get("/", (req, res) => {
    res.json({ success: true, message: "Budget-Friendly Travel Planner API is running" });
});

app.use("/api/trips", tripRouter);
app.use(errorHandler);

export default app;
