
import axios from "axios";
import mongoose from "mongoose";
import Task from "../models/Task.js";

export const summarizeTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    // Validate Task ID
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    // Get logged-in user and task
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    // Debugging logs
    console.log("========== AI TASK ACCESS DEBUG ==========");
    console.log("Logged in User ID:", req.user?._id?.toString());
    console.log("Logged in User Role:", req.user?.role);
    console.log("Task Owner ID:", task.user?.toString());
    console.log("Task ID:", task._id.toString());
    console.log("==========================================");

    // Check login
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first"
      });
    }

    // Admin can summarize all tasks.
    // Member can summarize only their own tasks.
    const isAdmin = req.user.role === "admin";

    const isOwner =
      task.user &&
      task.user.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You cannot summarize another user's task"
      });
    }

    // Check Gemini API key
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is not configured"
      });
    }

    // AI Prompt
    const prompt = `
You are an assistant for a Budget-Friendly Travel Planner.

Summarize the following travel task in 3 to 5 short bullet points.

Keep important dates, places, and actions.
Do not invent information.
Use simple and clear English.

Task Title: ${task.title}

Task Description: ${task.description || "No description provided"}

Task Status: ${task.status || "Not specified"}

Task Priority: ${task.priority || "Not specified"}

Due Date: ${
      task.dueDate
        ? new Date(task.dueDate).toLocaleDateString()
        : "Not specified"
    }
`;

    // Send request to Gemini API
    const response = await axios.post(
     "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent",
      {
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 250
        }
      },
      {
        headers: {
          "x-goog-api-key": process.env.GEMINI_API_KEY,
          "Content-Type": "application/json"
        },
        timeout: 20000
      }
    );

    const summary = response.data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!summary) {
      return res.status(502).json({
        success: false,
        message: "AI could not generate a summary. Please try again."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task summarized successfully",
      summary
    });

  } catch (error) {
    if (error.response) {
      console.error("Gemini API Error:", error.response.data);

      return res.status(502).json({
        success: false,
        message: "AI service request failed. Please try again."
      });
    }

    next(error);
  }
};
