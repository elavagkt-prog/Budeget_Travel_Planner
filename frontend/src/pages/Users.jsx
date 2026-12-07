
import { useEffect, useState } from "react";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../services/UserApi.jsx";

function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadUsers = async () => {
    try {
      setError("");
      const response = await getUsers();
      setUsers(response.users || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required");
      return;
    }

    if (!editId && form.password.length < 6) {
      setError("Password must contain at least 6 characters");
      return;
    }

    if (form.password && form.password.length < 6) {
      setError("Password must contain at least 6 characters");
      return;
    }

    const userData = {
      name: form.name.trim(),
      email: form.email.trim(),
    };

    if (form.password) {
      userData.password = form.password;
    }

    try {
      setSaving(true);

      if (editId) {
        await updateUser(editId, userData);
        setMessage("User updated successfully!");
      } else {
        await createUser(userData);
        setMessage("User created successfully!");
      }

      setForm({ name: "", email: "", password: "" });
      setEditId(null);
      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save user"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (user) => {
    setEditId(user._id);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      await deleteUser(id);
      setUsers((current) => current.filter((user) => user._id !== id));
      setMessage("User deleted successfully!");

      if (editId === id) {
        cancelEdit();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete user"
      );
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm({ name: "", email: "", password: "" });
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          User Management
        </h1>
        <p className="mt-2 text-gray-500">
          Create, view, update and delete users.
        </p>
      </div>

      {message && (
        <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-bold text-gray-800">
          {editId ? "Update User" : "Create New User"}
        </h2>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block font-medium">Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter user name"
              className={inputClass}
              required
              maxLength={100}
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter email address"
              className={inputClass}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium">
              {editId ? "New Password (Optional)" : "Password"}
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder={
                editId
                  ? "Leave empty to keep current password"
                  : "Minimum 6 characters"
              }
              className={inputClass}
              required={!editId}
              minLength={6}
            />
          </div>

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editId
                  ? "Update User"
                  : "Create User"}
            </button>

            {editId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-300"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">
            All Users
          </h2>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
            {users.length} Users
          </span>
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-500">
            Loading users...
          </p>
        ) : users.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No users found. Create your first user.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b bg-gray-50 text-sm text-gray-600">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Created Date</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{user.name}</td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("en-IN")
                        : "-"}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="rounded-md bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-200"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(user._id)}
                          className="rounded-md bg-red-100 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Users;
