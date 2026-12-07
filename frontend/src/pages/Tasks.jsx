
import { useEffect, useState } from "react";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  uploadTaskAttachment,
  summarizeTask,
} from "../services/TaskApi.jsx";

import { getTrips } from "../services/TripApi.jsx";
import { getUsers } from "../services/UserApi.jsx";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [trips, setTrips] = useState([]);
  const [users, setUsers] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "Pending",
    priority: "Medium",
    dueDate: "",
    trip: "",
    user: "",
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploadingId, setUploadingId] = useState(null);
  const [editId, setEditId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // AI SUMMARY STATES
  const [summaries, setSummaries] = useState({});
  const [summarizingId, setSummarizingId] = useState(null);

  // LOAD TASKS, TRIPS AND USERS
  const loadData = async () => {
    try {
      setError("");

      const [taskData, tripData, userData] = await Promise.all([
        getTasks(),
        getTrips(),
        getUsers(),
      ]);

      setTasks(taskData.tasks || []);
      setTrips(tripData.trips || []);
      setUsers(userData.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load data. Check backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // FILE SELECTION
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    setError("");
    setMessage("");

    if (!file) {
      setSelectedFile(null);
      setPreview("");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      setSelectedFile(null);
      setPreview("");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      e.target.value = "";
      setSelectedFile(null);
      setPreview("");
      return;
    }

    setSelectedFile(file);

    const imageUrl = URL.createObjectURL(file);
    setPreview(imageUrl);
  };

  // RESET FORM
  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      status: "Pending",
      priority: "Medium",
      dueDate: "",
      trip: "",
      user: "",
    });

    setEditId(null);
    setSelectedFile(null);
    setPreview("");
  };

  // CREATE / UPDATE TASK
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }

    const taskData = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate || null,
      trip: form.trip || null,
      user: form.user || null,
    };

    try {
      setSaving(true);

      let taskId = editId;

      if (editId) {
        await updateTask(editId, taskData);
        setMessage("Task updated successfully!");
      } else {
        const response = await createTask(taskData);
        taskId = response.task?._id;
        setMessage("Task created successfully!");
      }

      // UPLOAD ATTACHMENT AFTER TASK SAVE
      if (selectedFile && taskId) {
        setUploadingId(taskId);

        await uploadTaskAttachment(taskId, selectedFile);

        setMessage("Task saved and attachment uploaded successfully!");
      }

      resetForm();
      await loadData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save task or upload attachment."
      );
    } finally {
      setSaving(false);
      setUploadingId(null);
    }
  };

  // EDIT TASK
  const handleEdit = (task) => {
    setEditId(task._id);

    setForm({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "Pending",
      priority: task.priority || "Medium",
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : "",
      trip: task.trip?._id || task.trip || "",
      user: task.user?._id || task.user || "",
    });

    setSelectedFile(null);
    setPreview("");
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE TASK
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await deleteTask(id);

      setTasks((current) =>
        current.filter((task) => task._id !== id)
      );

      setSummaries((current) => {
        const updated = { ...current };
        delete updated[id];
        return updated;
      });

      setMessage("Task deleted successfully!");

      if (editId === id) {
        resetForm();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete task."
      );
    }
  };

  // UPLOAD ATTACHMENT TO EXISTING TASK
  const handleUpload = async (taskId) => {
    if (!selectedFile) {
      setError("Please select an image first.");
      return;
    }

    try {
      setError("");
      setMessage("");
      setUploadingId(taskId);

      await uploadTaskAttachment(taskId, selectedFile);

      setMessage("Attachment uploaded successfully!");

      setSelectedFile(null);
      setPreview("");

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Attachment upload failed."
      );
    } finally {
      setUploadingId(null);
    }
  };

  // AI TASK SUMMARIZER
  const handleSummarize = async (taskId) => {
    try {
      setError("");
      setMessage("");
      setSummarizingId(taskId);

      const response = await summarizeTask(taskId);

      if (response.success) {
        setSummaries((current) => ({
          ...current,
          [taskId]: response.summary,
        }));
      } else {
        setError(response.message || "Unable to summarize task.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "AI summarization failed. Please try again."
      );
    } finally {
      setSummarizingId(null);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-6xl">

      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          Task Management
        </h1>

        <p className="mt-2 text-gray-500">
          Manage tasks, upload travel-related images and generate AI summaries.
        </p>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      {/* TASK FORM */}
      <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">

        <h2 className="mb-5 text-xl font-bold text-gray-800">
          {editId ? "Update Task" : "Create New Task"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="grid gap-4 md:grid-cols-2"
        >

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium">
              Task Title
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter task title"
              className={inputClass}
              maxLength={100}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter task description"
              className={inputClass}
              rows={3}
              maxLength={500}
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Status
            </label>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Priority
            </label>

            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Due Date
            </label>

            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Related Trip
            </label>

            <select
              name="trip"
              value={form.trip}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">No Trip</option>

              {trips.map((trip) => (
                <option key={trip._id} value={trip._id}>
                  {trip.title} - {trip.destination}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium">
              Assign User
            </label>

            <select
              name="user"
              value={form.user}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">No User</option>

              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          {/* IMAGE UPLOAD */}
          <div className="md:col-span-2">
            <label className="mb-2 block font-medium">
              Task Attachment (Image)
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="w-full rounded-lg border border-gray-300 p-3"
            />

            <p className="mt-2 text-sm text-gray-500">
              Allowed: JPG, PNG, WEBP. Maximum size: 5 MB.
            </p>

            {preview && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Image Preview
                </p>

                <img
                  src={preview}
                  alt="Selected attachment preview"
                  className="h-48 w-64 rounded-lg border object-cover"
                />
              </div>
            )}
          </div>

          {/* FORM BUTTONS */}
          <div className="flex flex-wrap gap-3 md:col-span-2">

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editId
                  ? "Update Task"
                  : "Create Task"}
            </button>

            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-300"
              >
                Cancel
              </button>
            )}

          </div>
        </form>
      </div>

      {/* TASK LIST */}
      <div className="rounded-xl bg-white p-6 shadow-sm">

        <h2 className="mb-5 text-xl font-bold text-gray-800">
          All Tasks ({tasks.length})
        </h2>

        {loading ? (
          <p className="py-8 text-center text-gray-500">
            Loading tasks...
          </p>
        ) : tasks.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No tasks found. Create your first task.
          </p>
        ) : (

          <div className="grid gap-4 md:grid-cols-2">

            {tasks.map((task) => (
              <div
                key={task._id}
                className="rounded-xl border border-gray-200 p-5"
              >

                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-gray-800">
                    {task.title}
                  </h3>

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                    {task.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-gray-600">
                  {task.description || "No description"}
                </p>

                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <p>
                    <strong>Priority:</strong> {task.priority}
                  </p>

                  <p>
                    <strong>Due Date:</strong>{" "}
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString("en-IN")
                      : "Not set"}
                  </p>

                  <p>
                    <strong>Trip:</strong>{" "}
                    {task.trip?.title || "Not assigned"}
                  </p>

                  <p>
                    <strong>User:</strong>{" "}
                    {task.user?.name || "Not assigned"}
                  </p>
                </div>

                {/* EXISTING ATTACHMENT */}
                {task.attachmentUrl && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm font-semibold text-gray-700">
                      Uploaded Attachment
                    </p>

                    <a
                      href={task.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={task.attachmentUrl}
                        alt={`${task.title} attachment`}
                        className="h-40 w-full rounded-lg border object-cover"
                      />
                    </a>
                  </div>
                )}

                {/* AI SUMMARY BUTTON */}
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => handleSummarize(task._id)}
                    disabled={summarizingId === task._id}
                    className="w-full rounded-lg bg-purple-600 px-4 py-3 font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {summarizingId === task._id
                      ? "✨ Generating Summary..."
                      : "✨ AI Summarize"}
                  </button>
                </div>

                {/* AI SUMMARY RESULT */}
                {summaries[task._id] && (
                  <div className="mt-4 rounded-lg border border-purple-200 bg-purple-50 p-4">
                    <h4 className="mb-3 font-bold text-purple-800">
                      ✨ AI Task Summary
                    </h4>

                    <div className="whitespace-pre-line text-sm leading-6 text-gray-700">
                      {summaries[task._id]}
                    </div>
                  </div>
                )}

                {/* ACTION BUTTONS */}
                <div className="mt-5 flex flex-wrap gap-2">

                  <button
                    type="button"
                    onClick={() => handleEdit(task)}
                    className="rounded-lg bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-200"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(task._id)}
                    className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200"
                  >
                    Delete
                  </button>

                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Tasks;
