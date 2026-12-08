
import { Link } from "react-router-dom";

import {
  MapPin,
  CalendarDays,
  ArrowRight,
  Trash2,
  Wallet,
  Image as ImageIcon
} from "lucide-react";

const TripCard = ({ trip, onDelete, expenses = [] }) => {

  // Get expenses belonging to this trip
  const tripExpenses = expenses.filter((expense) => {
    const expenseTripId =
      typeof expense.trip === "object"
        ? expense.trip?._id
        : expense.trip;

    return String(expenseTripId) === String(trip._id);
  });

  // Calculate actual expenses
  const spent = tripExpenses.reduce(
    (sum, expense) =>
      sum + Number(expense.amount || 0),
    0
  );

  const budget = Number(trip.totalBudget || 0);

  const remaining = budget - spent;

  const progress =
    budget > 0
      ? Math.min((spent / budget) * 100, 100)
      : 0;

  const today = new Date();
  const startDate = new Date(trip.startDate);
  const endDate = new Date(trip.endDate);

  let status = "Upcoming";
  let statusStyle = "bg-blue-100 text-blue-700";

  if (today > endDate) {
    status = "Completed";
    statusStyle = "bg-slate-100 text-slate-700";
  } else if (today >= startDate && today <= endDate) {
    status = "Ongoing";
    statusStyle = "bg-green-100 text-green-700";
  }

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">

      {/* Trip Image */}
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-teal-700 to-emerald-400">

        {trip.imageUrl ? (
          <img
            src={trip.imageUrl}
            alt={trip.destination}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-white">
            <ImageIcon size={48} />
            <p className="mt-2 text-sm font-medium">
              No trip photo uploaded
            </p>
          </div>
        )}

        <div className="absolute left-4 top-4">
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle}`}
          >
            {status}
          </span>
        </div>

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 to-transparent p-5 pt-16 text-white">
          <h3 className="text-2xl font-bold">
            {trip.title}
          </h3>

          <p className="mt-1 flex items-center gap-1 text-sm text-white/90">
            <MapPin size={15} />
            {trip.destination}
          </p>
        </div>
      </div>

      {/* Trip Details */}
      <div className="p-5">

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={17} />

          <span>
            {new Date(trip.startDate).toLocaleDateString("en-IN")}
            {" – "}
            {new Date(trip.endDate).toLocaleDateString("en-IN")}
          </span>
        </div>

        {/* Budget and Expenses */}
        <div className="mt-4 grid grid-cols-2 gap-3">

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">
              Total Budget
            </p>

            <p className="mt-1 text-lg font-bold text-slate-800">
              {formatCurrency(budget)}
            </p>
          </div>

          <div className="rounded-xl bg-teal-50 p-3">
            <p className="text-xs text-teal-700">
              Total Spent
            </p>

            <p className="mt-1 text-lg font-bold text-teal-800">
              {formatCurrency(spent)}
            </p>
          </div>

        </div>

        {/* Budget Usage */}
        <div className="mt-4">

          <div className="mb-2 flex justify-between text-xs">
            <span className="font-medium text-slate-500">
              Budget Usage
            </span>

            <span className="font-bold text-slate-700">
              {budget > 0 ? progress.toFixed(1) : "0"}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                spent > budget
                  ? "bg-red-500"
                  : "bg-teal-600"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <p
            className={`mt-2 text-xs font-medium ${
              remaining < 0
                ? "text-red-600"
                : "text-slate-500"
            }`}
          >
            {remaining >= 0
              ? `${formatCurrency(remaining)} remaining`
              : `${formatCurrency(Math.abs(remaining))} over budget`}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {tripExpenses.length} expense records
          </p>

        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

          <div className="flex items-center gap-1 text-sm text-slate-500">
            <Wallet size={16} />
            {trip.stops?.length || 0} stops
          </div>

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => onDelete(trip._id)}
              className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
              title="Delete trip"
            >
              <Trash2 size={18} />
            </button>

            <Link
              to={`/trips/${trip._id}`}
              className="flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              View Trip
              <ArrowRight size={16} />
            </Link>

          </div>
        </div>

      </div>
    </article>
  );
};

export default TripCard;
