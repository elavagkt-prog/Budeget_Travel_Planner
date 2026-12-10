
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Plus,
  Wallet,
  MapPinned,
  PlaneTakeoff,
  Bell,
  Wifi,
  WifiOff,
  Activity,
  TrendingUp,
  CalendarDays,
  ArrowRight,
  Compass,
  Sparkles,
  IndianRupee,
  MapPin,
  Receipt,
  RefreshCw
} from "lucide-react";

import { deleteTrip, getTrips } from "../services/TripApi.jsx";
import { getExpenses } from "../services/ExpenseApi.jsx";
import TripCard from "../components/TripCard";
import socket from "../services/socket";

function Dashboard() {
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [connected, setConnected] = useState(socket.connected);
  const [activities, setActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Load trips and actual expenses from database
  const loadDashboardData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      }

      setError("");

      const [tripData, expenseData] = await Promise.all([
        getTrips(),
        getExpenses()
      ]);

      setTrips(
        Array.isArray(tripData)
          ? tripData
          : tripData?.trips || []
      );

      setExpenses(
        Array.isArray(expenseData)
          ? expenseData
          : expenseData?.expenses || []
      );
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load data whenever Dashboard is opened
  useEffect(() => {
    loadDashboardData();

    // Refresh when the browser tab gets focus
    const handleFocus = () => {
      loadDashboardData(true);
    };

    // Refresh when the tab becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadDashboardData(true);
      }
    };

    window.addEventListener("focus", handleFocus);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener("focus", handleFocus);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  // Socket.IO connection and live workspace updates
  useEffect(() => {
    const handleConnect = () => {
      setConnected(true);
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleConnectError = (err) => {
      console.error("Socket connection error:", err);
      setConnected(false);
    };

    const handleNewActivity = (activity) => {
      setActivities((previous) => [
        activity,
        ...previous
      ].slice(0, 10));

      loadDashboardData(true);
    };

    const handleNewNotification = (notification) => {
      setNotifications((previous) => [
        notification,
        ...previous
      ].slice(0, 10));
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    socket.on("activity:new", handleNewActivity);
    socket.on("notification:new", handleNewNotification);

    setConnected(socket.connected);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);

      socket.off("activity:new", handleNewActivity);
      socket.off("notification:new", handleNewNotification);
    };
  }, []);

  // Delete trip
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this trip?"
    );

    if (!confirmDelete) return;

    try {
      await deleteTrip(id);

      setTrips((previous) =>
        previous.filter((trip) => trip._id !== id)
      );

      alert("Trip deleted successfully!");
    } catch (err) {
      console.error("Delete trip error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to delete trip."
      );
    }
  };

  // Total planned budget from all trips
  const totalBudget = trips.reduce(
    (sum, trip) => sum + Number(trip.totalBudget || 0),
    0
  );

  // Total expenses from Expenses collection
  const totalSpent = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  // Remaining budget
  const remainingBudget = totalBudget - totalSpent;

  // Expense percentage
  const expensePercentage =
    totalBudget > 0
      ? Math.min((totalSpent / totalBudget) * 100, 100)
      : 0;

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-600 p-6 text-white shadow-lg sm:p-9">
        <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 right-40 h-64 w-64 rounded-full bg-white/10" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-teal-100">
              <Compass size={17} />
              Your Travel Workspace
            </div>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Plan smarter.
              <br />
              Travel better.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-teal-50 sm:text-base">
              Manage your trips, track expenses, monitor your budget
              and organize your next adventure in one place.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/create"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-teal-800 shadow transition hover:bg-teal-50"
              >
                <Plus size={18} />
                Create New Trip
              </Link>

              <Link
                to="/expenses"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Receipt size={18} />
                View Expenses
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur-sm md:self-center">
            {connected ? (
              <>
                <Wifi size={17} className="text-green-300" />
                <span>Live Workspace Connected</span>
              </>
            ) : (
              <>
                <WifiOff size={17} className="text-yellow-200" />
                <span>Reconnecting...</span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            onClick={() => loadDashboardData(true)}
            className="font-semibold underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Dashboard Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your travel summary at a glance
            </p>
          </div>

          <button
            onClick={() => loadDashboardData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {/* Total Trips */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <MapPinned size={23} />
              </div>
              <TrendingUp size={19} className="text-blue-500" />
            </div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Total Trips
            </p>

            <h3 className="mt-1 text-3xl font-bold text-slate-800">
              {trips.length}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Trips created in your workspace
            </p>
          </div>

          {/* Total Budget */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600 w-fit">
              <Wallet size={23} />
            </div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Total Budget
            </p>

            <h3 className="mt-1 text-3xl font-bold text-slate-800">
              {formatCurrency(totalBudget)}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Combined budget of all trips
            </p>
          </div>

          {/* Total Expenses */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600 w-fit">
              <IndianRupee size={23} />
            </div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Total Expenses
            </p>

            <h3 className="mt-1 text-3xl font-bold text-slate-800">
              {formatCurrency(totalSpent)}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              {expenses.length} expense records
            </p>
          </div>

          {/* Remaining Budget */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 w-fit">
              <PlaneTakeoff size={23} />
            </div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Remaining Budget
            </p>

            <h3
              className={`mt-1 text-3xl font-bold ${
                remainingBudget < 0
                  ? "text-red-600"
                  : "text-slate-800"
              }`}
            >
              {formatCurrency(remainingBudget)}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              {remainingBudget < 0
                ? "You have exceeded your budget"
                : "Available budget"}
            </p>
          </div>
        </div>
      </section>

      {/* Budget Progress */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Overall Budget Usage
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Expenses compared with your planned trip budget
            </p>
          </div>

          <span className="rounded-full bg-teal-50 px-4 py-2 text-sm font-bold text-teal-700">
            {expensePercentage.toFixed(1)}% Used
          </span>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              totalSpent > totalBudget
                ? "bg-red-500"
                : "bg-teal-600"
            }`}
            style={{ width: `${expensePercentage}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
          <span className="font-medium text-slate-600">
            Spent: {formatCurrency(totalSpent)}
          </span>

          <span className="font-medium text-slate-600">
            Budget: {formatCurrency(totalBudget)}
          </span>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-slate-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <Link
            to="/create"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
              <Plus size={24} />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-slate-800">
                Create Trip
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Plan your next journey
              </p>
            </div>

            <ArrowRight size={18} className="text-slate-400 group-hover:text-teal-700" />
          </Link>

          <Link
            to="/expenses"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Receipt size={24} />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-slate-800">
                Manage Expenses
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Track your travel spending
              </p>
            </div>

            <ArrowRight size={18} className="text-slate-400 group-hover:text-orange-600" />
          </Link>

          <Link
            to="/ai-assistant"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Sparkles size={24} />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-slate-800">
                AI Assistant
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Get help with your travel plans
              </p>
            </div>

            <ArrowRight size={18} className="text-slate-400 group-hover:text-purple-600" />
          </Link>
        </div>
      </section>

      {/* Live Activity and Notifications */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        {/* Live Activity */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                <Activity size={20} />
              </div>

              <h2 className="text-lg font-bold text-slate-800">
                Live Activity
              </h2>
            </div>

            <span className="text-xs font-medium text-slate-400">
              Latest updates
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {activities.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-6 text-center">
                <Activity
                  size={28}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-sm font-medium text-slate-500">
                  No recent activity
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Workspace activities will appear here.
                </p>
              </div>
            ) : (
              activities.map((activity, index) => (
                <div
                  key={activity._id || activity.id || index}
                  className="flex items-start gap-3 rounded-xl bg-slate-50 p-3"
                >
                  <div className="rounded-full bg-blue-100 p-2 text-blue-600">
                    <Activity size={16} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      {activity.message ||
                        activity.action ||
                        "New activity"}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {activity.userName || "Workspace member"}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                <Bell size={20} />
              </div>

              <h2 className="text-lg font-bold text-slate-800">
                Notifications
              </h2>
            </div>

            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">
              {notifications.length} New
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {notifications.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-6 text-center">
                <Bell
                  size={28}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-sm font-medium text-slate-500">
                  No notifications yet
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  New workspace notifications will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification, index) => (
                <div
                  key={notification._id || notification.id || index}
                  className="flex items-start gap-3 rounded-xl bg-orange-50/60 p-3"
                >
                  <div className="rounded-full bg-orange-100 p-2 text-orange-600">
                    <Bell size={16} />
                  </div>

                  <p className="text-sm font-medium text-slate-700">
                    {notification.message || "New notification"}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* My Trips */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              My Trips
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage and explore your planned journeys
            </p>
          </div>

          <Link
            to="/create"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            <Plus size={17} />
            Add Trip
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-teal-100 border-t-teal-700" />

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading your dashboard...
            </p>
          </div>
        ) : trips.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-700">
              <MapPin size={30} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              No trips created yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Start planning your next adventure by creating your
              first trip.
            </p>

            <Link
              to="/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Plus size={18} />
              Create Your First Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {trips.map((trip) => (
              <TripCard
  key={trip._id}
  trip={trip}
  onDelete={handleDelete}
  expenses={expenses.filter(
    (expense) =>
      (expense.trip?._id || expense.trip) === trip._id
  )}
/>
            ))}
          </div>
        )}
      </section>

      {/* Footer Summary */}
      <section className="rounded-2xl bg-slate-900 p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays size={19} className="text-teal-300" />

              <h3 className="font-bold">
                Your Travel Summary
              </h3>
            </div>

            <p className="mt-2 text-sm text-slate-300">
              You have {trips.length} trips and {expenses.length} expense records.
            </p>
          </div>

          <Link
            to="/expenses"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-500"
          >
            View Expense Details
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

    </div>
  );
}

export default Dashboard;
