
import express from "express";

import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  uploadTaskAttachment
} from "../controllers/taskController.js";

import { taskAttachmentUpload } from "../middleware/upload.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All task routes require login
router.use(authMiddleware);

router.post("/", createTask);
router.get("/", getTasks);

router.post(
  "/:id/attachment",
  taskAttachmentUpload,
  uploadTaskAttachment
);

router.get("/:id", getTaskById);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;
