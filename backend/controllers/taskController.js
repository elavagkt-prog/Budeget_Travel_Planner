
import Task from "../models/Task.js";
import cloudinary from "../config/cloudinary.js";

// Check whether the logged-in user owns the task
const canAccessTask = (task, user) => {
  if (user.role === "admin") {
    return true;
  }

  return task.user?.toString() === user._id.toString();
};

// CREATE TASK
export const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      dueDate,
      trip,
      user
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required"
      });
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      trip: trip || null,
      // Members can only create tasks for themselves
      user: req.user.role === "admin"
        ? (user || req.user._id)
        : req.user._id
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL TASKS
export const getTasks = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { user: req.user._id };

    const tasks = await Task.find(filter)
      .populate("trip", "title destination")
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    next(error);
  }
};

// GET TASK BY ID
export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("trip", "title destination")
      .populate("user", "name email");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    if (!canAccessTask(task, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot access another user's task"
      });
    }

    res.status(200).json({
      success: true,
      task
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE TASK
export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    if (!canAccessTask(task, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot update another user's task"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "status",
      "priority",
      "dueDate",
      "trip"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    // Only admin can reassign a task to another user
    if (req.user.role === "admin" && req.body.user !== undefined) {
      task.user = req.body.user || null;
    }

    await task.save();

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// DELETE TASK
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    if (!canAccessTask(task, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete another user's task"
      });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: "Task deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// UPLOAD TASK ATTACHMENT
export const uploadTaskAttachment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image"
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    if (!canAccessTask(task, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot upload an image to another user's task"
      });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "budget-trip/task-attachments",
          resource_type: "image"
        },
        (error, uploadedFile) => {
          if (error) {
            reject(error);
          } else {
            resolve(uploadedFile);
          }
        }
      );

      stream.end(req.file.buffer);
    });

    if (!result.secure_url?.startsWith("https://")) {
      throw new Error("Cloudinary did not return a secure HTTPS URL");
    }

    task.attachmentUrl = result.secure_url;
    await task.save();

    res.status(200).json({
      success: true,
      message: "Task attachment uploaded successfully",
      attachmentUrl: task.attachmentUrl,
      task
    });
  } catch (error) {
    next(error);
  }
};
