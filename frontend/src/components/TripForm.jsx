
import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import tripSchema from "../lib/tripSchema";
import { addTrip } from "../services/TripApi";

function TripForm() {
  const [successMessage, setSuccessMessage] = useState("");
  const [serverError, setServerError] = useState("");
  const [createdTripId, setCreatedTripId] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      title: "",
      destination: "",
      startDate: "",
      endDate: "",
      totalBudget: "",
    },
  });

  const submitTrip = async (formData) => {
    setSuccessMessage("");
    setServerError("");
    setCreatedTripId("");

    try {
      const response = await addTrip({
        ...formData,
        totalBudget: Number(formData.totalBudget),
        stops: [],
      });

      const trip =
        response?.trip ||
        response?.data?.trip ||
        response?.data ||
        response;

      setCreatedTripId(trip?._id || trip?.id || "");
      setSuccessMessage("Your trip has been created successfully!");

      reset();
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          "Unable to create trip. Please try again."
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const errorClass = "mt-1 text-sm text-red-600";

  return (
    <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-md">
      <h2 className="mb-2 text-2xl font-bold text-gray-800">
        Create Your Trip
      </h2>

      <p className="mb-6 text-gray-500">
        Enter your trip details and plan your budget.
      </p>

      {successMessage && (
        <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
          {successMessage}

          {createdTripId && (
            <Link
              to={`/trips/${createdTripId}`}
              className="ml-2 font-semibold underline"
            >
              View Trip
            </Link>
          )}
        </div>
      )}

      {serverError && (
        <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(submitTrip)} noValidate>
        <div className="mb-4">
          <label className="mb-2 block font-medium text-gray-700">
            Trip Title
          </label>

          <input
            type="text"
            placeholder="Example: Ooty Family Trip"
            {...register("title")}
            className={inputClass}
          />

          {errors.title && (
            <p className={errorClass}>{errors.title.message}</p>
          )}
        </div>

        <div className="mb-4">
          <label className="mb-2 block font-medium text-gray-700">
            Destination
          </label>

          <input
            type="text"
            placeholder="Example: Ooty"
            {...register("destination")}
            className={inputClass}
          />

          {errors.destination && (
            <p className={errorClass}>
              {errors.destination.message}
            </p>
          )}
        </div>

        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Start Date
            </label>

            <input
              type="date"
              {...register("startDate")}
              className={inputClass}
            />

            {errors.startDate && (
              <p className={errorClass}>
                {errors.startDate.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              End Date
            </label>

            <input
              type="date"
              {...register("endDate")}
              className={inputClass}
            />

            {errors.endDate && (
              <p className={errorClass}>
                {errors.endDate.message}
              </p>
            )}
          </div>
        </div>

        <div className="mb-6">
          <label className="mb-2 block font-medium text-gray-700">
            Total Budget (₹)
          </label>

          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Enter your total budget"
            {...register("totalBudget")}
            className={inputClass}
          />

          {errors.totalBudget && (
            <p className={errorClass}>
              {errors.totalBudget.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating Trip..." : "Create Trip"}
        </button>
      </form>
    </div>
  );
}

export default TripForm;
