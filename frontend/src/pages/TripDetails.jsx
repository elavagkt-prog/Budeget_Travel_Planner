
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { jsPDF } from "jspdf";

import {
  addStop,
  deleteStop,
  getTripById
} from "../services/TripApi.jsx";

import { getExpenses } from "../services/ExpenseApi.jsx";
import BudgetSummary from "../components/BudgetSummary.jsx";

const initialStop = {
  day: "1",
  date: "",
  place: "",
  travelMode: "Walking",
  lodgingCost: "0",
  transportCost: "0",
  foodCost: "0",
  notes: ""
};

const TripDetails = () => {
  const { id } = useParams();

  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState(initialStop);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load trip details
  const loadTrip = async () => {
    try {
      const result = await getTripById(id);
      setTrip(result.trip);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load trip."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load expenses belonging to this trip
  const loadExpenses = async () => {
    try {
      const result = await getExpenses(id);

      setExpenses(
        Array.isArray(result)
          ? result
          : result?.expenses || []
      );
    } catch (err) {
      console.error("Expense loading error:", err);
    }
  };

  // Load trip and expenses whenever trip ID changes
  useEffect(() => {
    setLoading(true);
    setError("");

    loadTrip();
    loadExpenses();
  }, [id]);

  // Calculate daily totals from stops
  const dailyTotals = useMemo(() => {
    if (!trip) return {};

    return (trip.stops || []).reduce((acc, stop) => {
      const key = stop.day;

      acc[key] =
        (acc[key] || 0) +
        Number(stop.lodgingCost || 0) +
        Number(stop.transportCost || 0) +
        Number(stop.foodCost || 0);

      return acc;
    }, {});
  }, [trip]);

  // Total expenses from Expense collection
  const totalSpent = expenses.reduce(
    (sum, expense) =>
      sum + Number(expense.amount || 0),
    0
  );

  const totalBudget = Number(trip?.totalBudget || 0);
  const remainingBudget = totalBudget - totalSpent;

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  // Update form fields
  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Add daily stop
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSaving(true);

    try {
      const result = await addStop(id, {
        ...form,
        day: Number(form.day),
        lodgingCost: Number(form.lodgingCost),
        transportCost: Number(form.transportCost),
        foodCost: Number(form.foodCost)
      });

      setTrip(result.trip);
      setForm(initialStop);

      // Refresh actual expense records created by backend
      await loadExpenses();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add stop."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete daily stop
  const handleDelete = async (stopId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this stop and its linked expenses?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const result = await deleteStop(id, stopId);

      setTrip(result.trip);

      // Refresh expenses after deleting linked records
      await loadExpenses();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete stop."
      );
    }
  };

  // Export itinerary PDF
  const exportPDF = () => {
    if (!trip) return;

    const doc = new jsPDF();
    let y = 18;

    doc.setFontSize(18);
    doc.text("Travel Itinerary", 14, y);

    y += 10;

    doc.setFontSize(11);

    doc.text(`Trip: ${trip.title}`, 14, y);
    y += 7;

    doc.text(`Destination: ${trip.destination}`, 14, y);
    y += 7;

    doc.text(
      `Dates: ${new Date(trip.startDate).toLocaleDateString()} - ${new Date(trip.endDate).toLocaleDateString()}`,
      14,
      y
    );

    y += 10;

    (trip.stops || []).forEach((stop) => {
      if (y > 260) {
        doc.addPage();
        y = 18;
      }

      doc.setFont(undefined, "bold");
      doc.text(`Day ${stop.day}: ${stop.place}`, 14, y);

      y += 7;

      doc.setFont(undefined, "normal");

      doc.text(
        `Date: ${new Date(stop.date).toLocaleDateString()} | Travel: ${stop.travelMode}`,
        18,
        y
      );

      y += 7;

      doc.text(
        `Lodging: Rs.${stop.lodgingCost} | Transport: Rs.${stop.transportCost} | Food: Rs.${stop.foodCost}`,
        18,
        y
      );

      y += 7;

      if (stop.notes) {
        doc.text(`Notes: ${stop.notes}`, 18, y);
        y += 7;
      }

      y += 3;
    });

    if (y > 260) {
      doc.addPage();
      y = 18;
    }

    doc.setFont(undefined, "bold");

    doc.text(
      `Total Budget: Rs.${totalBudget}`,
      14,
      y
    );

    y += 8;

    doc.text(
      `Total Expenses: Rs.${totalSpent}`,
      14,
      y
    );

    y += 8;

    doc.text(
      `Remaining Budget: Rs.${remainingBudget}`,
      14,
      y
    );

    doc.save(
      `${trip.title.replace(/[^a-z0-9]/gi, "_")}_itinerary.pdf`
    );
  };

  if (loading) {
    return (
      <p className="p-10 text-center">
        Loading trip...
      </p>
    );
  }

  if (!trip) {
    return (
      <main className="mx-auto max-w-4xl p-8">
        <p className="text-red-600">
          {error || "Trip not found"}
        </p>

        <Link
          to="/dashboard"
          className="text-teal-700 underline"
        >
          Back to dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-9">

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>
          <Link
            to="/dashboard"
            className="text-sm font-semibold text-teal-700"
          >
            ← Dashboard
          </Link>

          <h1 className="mt-3 text-3xl font-bold text-slate-800">
            {trip.title}
          </h1>

          <p className="mt-1 text-slate-500">
            {trip.destination} ·{" "}
            {new Date(trip.startDate).toLocaleDateString()} –{" "}
            {new Date(trip.endDate).toLocaleDateString()}
          </p>
        </div>

        <button
          onClick={exportPDF}
          className="rounded-xl bg-teal-700 px-4 py-3 font-semibold text-white hover:bg-teal-800"
        >
          Export itinerary PDF
        </button>
      </div>

      {/* Error */}
      {error && (
        <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Budget Summary */}
      <div className="mt-7">
        <BudgetSummary
          trip={trip}
          expenses={expenses}
        />
      </div>

      {/* Expense Overview */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-slate-500">
            Total Budget
          </p>

          <h3 className="mt-2 text-xl font-bold text-slate-800">
            {formatCurrency(totalBudget)}
          </h3>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-slate-500">
            Total Expenses
          </p>

          <h3 className="mt-2 text-xl font-bold text-orange-600">
            {formatCurrency(totalSpent)}
          </h3>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-slate-500">
            Remaining Budget
          </p>

          <h3 className={`mt-2 text-xl font-bold ${
            remainingBudget < 0
              ? "text-red-600"
              : "text-green-700"
          }`}>
            {formatCurrency(remainingBudget)}
          </h3>
        </div>

      </section>

      {/* Daily Stops and Add Stop */}
      <section className="mt-8 grid gap-7 lg:grid-cols-[1.2fr_0.8fr]">

        {/* Daily Stops */}
        <div>
          <h2 className="text-xl font-bold">
            Daily Stops
          </h2>

          {!trip.stops || trip.stops.length === 0 ? (
            <p className="mt-3 rounded-xl bg-white p-5 text-slate-500">
              No stops added yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">

              {trip.stops.map((stop) => (
                <article
                  key={stop._id}
                  className="rounded-2xl border bg-white p-5"
                >
                  <div className="flex justify-between gap-3">

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
                        Day {stop.day}
                      </p>

                      <h3 className="mt-1 text-lg font-bold">
                        {stop.place}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {new Date(stop.date).toLocaleDateString()} ·{" "}
                        {stop.travelMode}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDelete(stop._id)}
                      className="text-sm font-semibold text-red-500"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">

                    <p>
                      Lodging
                      <br />
                      <b>{formatCurrency(stop.lodgingCost)}</b>
                    </p>

                    <p>
                      Transport
                      <br />
                      <b>{formatCurrency(stop.transportCost)}</b>
                    </p>

                    <p>
                      Food
                      <br />
                      <b>{formatCurrency(stop.foodCost)}</b>
                    </p>

                    <p>
                      Day Total
                      <br />
                      <b className="text-teal-700">
                        {formatCurrency(dailyTotals[stop.day] || 0)}
                      </b>
                    </p>

                  </div>

                  {stop.notes && (
                    <p className="mt-3 border-t pt-3 text-sm text-slate-600">
                      {stop.notes}
                    </p>
                  )}
                </article>
              ))}

            </div>
          )}
        </div>

        {/* Add Daily Stop */}
        <div>
          <h2 className="text-xl font-bold">
            Add a Daily Stop
          </h2>

          <form
            onSubmit={handleSubmit}
            className="mt-4 space-y-3 rounded-2xl border bg-white p-5"
          >

            <div className="grid grid-cols-2 gap-3">

              <label className="text-sm font-semibold">
                Day number

                <input
                  required
                  min="1"
                  type="number"
                  name="day"
                  value={form.day}
                  onChange={updateField}
                  className="mt-1 w-full rounded-lg border p-2.5 font-normal"
                />
              </label>

              <label className="text-sm font-semibold">
                Date

                <input
                  required
                  type="date"
                  min={trip.startDate.slice(0, 10)}
                  max={trip.endDate.slice(0, 10)}
                  name="date"
                  value={form.date}
                  onChange={updateField}
                  className="mt-1 w-full rounded-lg border p-2.5 font-normal"
                />
              </label>

            </div>

            <label className="block text-sm font-semibold">
              Place

              <input
                required
                name="place"
                value={form.place}
                onChange={updateField}
                placeholder="Place to visit"
                className="mt-1 w-full rounded-lg border p-2.5 font-normal"
              />
            </label>

            <label className="block text-sm font-semibold">
              Travel mode

              <select
                name="travelMode"
                value={form.travelMode}
                onChange={updateField}
                className="mt-1 w-full rounded-lg border p-2.5 font-normal"
              >
                {[
                  "Walking",
                  "Bus",
                  "Train",
                  "Car",
                  "Flight",
                  "Bike"
                ].map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-3 gap-2">

              {[
                ["lodgingCost", "Lodging"],
                ["transportCost", "Transport"],
                ["foodCost", "Food"]
              ].map(([name, label]) => (
                <label
                  key={name}
                  className="text-xs font-semibold"
                >
                  {label} (₹)

                  <input
                    min="0"
                    type="number"
                    step="0.01"
                    name={name}
                    value={form[name]}
                    onChange={updateField}
                    className="mt-1 w-full rounded-lg border p-2 font-normal"
                  />
                </label>
              ))}

            </div>

            <label className="block text-sm font-semibold">
              Notes

              <textarea
                name="notes"
                value={form.notes}
                onChange={updateField}
                rows="2"
                className="mt-1 w-full rounded-lg border p-2.5 font-normal"
                placeholder="Optional notes"
              />
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-teal-700 py-3 font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Adding Stop..." : "Add Stop"}
            </button>

          </form>
        </div>

      </section>
    </main>
  );
};

export default TripDetails;
