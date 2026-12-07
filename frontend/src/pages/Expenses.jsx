
import { useEffect, useState } from "react";
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../services/ExpenseApi.jsx";
import { getTrips } from "../services/TripApi.jsx";

const initialForm = {
  title: "",
  category: "Food",
  amount: "",
  date: new Date().toISOString().split("T")[0],
  notes: "",
  trip: "",
};

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const [filterTrip, setFilterTrip] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // LOAD TRIPS
  const loadTrips = async () => {
    try {
      const response = await getTrips();
      setTrips(response.trips || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load trips"
      );
    }
  };

  // LOAD EXPENSES
  const loadExpenses = async (tripId = "") => {
    try {
      setLoading(true);

      const response = await getExpenses(tripId || undefined);

      const expenseList = response.expenses || [];

      setExpenses(expenseList);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load expenses"
      );
    } finally {
      setLoading(false);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    loadTrips();
    loadExpenses("");
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setForm({
      ...initialForm,
      date: new Date().toISOString().split("T")[0],
    });

    setEditId(null);
  };

  // CREATE / UPDATE EXPENSE
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!form.title.trim()) {
      setError("Expense title is required");
      return;
    }

    if (!form.trip) {
      setError("Please select a trip");
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      setError("Enter a valid amount greater than zero");
      return;
    }

    const expenseData = {
      title: form.title.trim(),
      category: form.category,
      amount: Number(form.amount),
      date: form.date,
      notes: form.notes.trim(),
      trip: form.trip,
    };

    try {
      setSaving(true);

      if (editId) {
        await updateExpense(editId, expenseData);
        setMessage("Expense updated successfully!");
      } else {
        await createExpense(expenseData);
        setMessage("Expense added successfully!");
      }

      const selectedFilter = filterTrip;

      resetForm();

      // Reload expenses after saving
      await loadExpenses(selectedFilter);

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save expense"
      );
    } finally {
      setSaving(false);
    }
  };

  // EDIT EXPENSE
  const handleEdit = (expense) => {
    setEditId(expense._id);

    setForm({
      title: expense.title || "",
      category: expense.category || "Food",
      amount: String(expense.amount || ""),
      date: expense.date
        ? new Date(expense.date).toISOString().split("T")[0]
        : "",
      notes: expense.notes || "",
      trip: expense.trip?._id || expense.trip || "",
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE EXPENSE
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await deleteExpense(id);

      setMessage("Expense deleted successfully!");

      if (editId === id) {
        resetForm();
      }

      await loadExpenses(filterTrip);

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete expense"
      );
    }
  };

  // FILTERED TOTAL
  const totalExpense = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const selectedTrip = trips.find(
    (trip) => trip._id === filterTrip
  );

  const budget = selectedTrip
    ? Number(selectedTrip.totalBudget || 0)
    : 0;

  const remainingBudget = budget - totalExpense;

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-6xl">

      {/* PAGE HEADER */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          Expense Management
        </h1>

        <p className="mt-2 text-gray-500">
          Track your travel expenses and manage your budget.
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

      {/* SUMMARY CARDS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Expenses
          </p>

          <h2 className="mt-2 text-2xl font-bold text-blue-700">
            ₹{totalExpense.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            {selectedTrip
              ? "Remaining Budget"
              : "Select a trip to see remaining budget"}
          </p>

          <h2
            className={`mt-2 text-2xl font-bold ${
              selectedTrip && remainingBudget < 0
                ? "text-red-600"
                : "text-green-700"
            }`}
          >
            {selectedTrip
              ? `₹${remainingBudget.toLocaleString("en-IN")}`
              : "—"}
          </h2>

          {selectedTrip && remainingBudget < 0 && (
            <p className="mt-1 text-sm text-red-600">
              Budget exceeded!
            </p>
          )}
        </div>
      </div>

      {/* EXPENSE FORM */}
      <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">

        <h2 className="mb-5 text-xl font-bold text-gray-800">
          {editId ? "Update Expense" : "Add New Expense"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="grid gap-4 md:grid-cols-2"
        >

          <div>
            <label className="mb-2 block font-medium">
              Expense Title
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Example: Lunch"
              className={inputClass}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Category
            </label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Hotel">Hotel</option>
              <option value="Shopping">Shopping</option>
              <option value="Activities">Activities</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Amount (₹)
            </label>

            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              className={inputClass}
              min="0.01"
              step="0.01"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Date
            </label>

            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Select Trip
            </label>

            <select
              name="trip"
              value={form.trip}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Choose Trip</option>

              {trips.map((trip) => (
                <option key={trip._id} value={trip._id}>
                  {trip.title} - {trip.destination}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Notes
            </label>

            <input
              type="text"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Optional notes"
              className={inputClass}
              maxLength={500}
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
                  ? "Update Expense"
                  : "Add Expense"}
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

      {/* EXPENSE LIST */}
      <div className="rounded-xl bg-white p-6 shadow-sm">

        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

          <h2 className="text-xl font-bold text-gray-800">
            All Expenses ({expenses.length})
          </h2>

          <select
            value={filterTrip}
            onChange={(e) => {
              const tripId = e.target.value;
              setFilterTrip(tripId);
              loadExpenses(tripId);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2"
          >
            <option value="">All Trips</option>

            {trips.map((trip) => (
              <option key={trip._id} value={trip._id}>
                {trip.title}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-500">
            Loading expenses...
          </p>
        ) : expenses.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No expenses found. Add your first expense.
          </p>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[650px] text-left">

              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="p-3">Title</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Trip</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense._id} className="border-b">

                    <td className="p-3 font-medium">
                      {expense.title}
                    </td>

                    <td className="p-3">
                      {expense.category}
                    </td>

                    <td className="p-3">
                      {expense.trip?.title || "Trip"}
                    </td>

                    <td className="p-3">
                      {expense.date
                        ? new Date(expense.date).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td className="p-3 font-semibold">
                      ₹{Number(expense.amount).toLocaleString("en-IN")}
                    </td>

                    <td className="p-3">
                      <div className="flex gap-2">

                        <button
                          type="button"
                          onClick={() => handleEdit(expense)}
                          className="rounded bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-700"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(expense._id)}
                          className="rounded bg-red-100 px-3 py-2 text-sm font-semibold text-red-700"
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

export default Expenses;
