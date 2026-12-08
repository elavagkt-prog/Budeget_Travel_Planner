
import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, X, MapPin, CalendarDays, Wallet } from "lucide-react";

import tripSchema from "../lib/tripSchema";
import {
  addTrip,
  uploadTripImage
} from "../services/TripApi";

function TripForm() {
  const [successMessage, setSuccessMessage] = useState("");
  const [serverError, setServerError] = useState("");
  const [createdTripId, setCreatedTripId] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      title: "",
      destination: "",
      startDate: "",
      endDate: "",
      totalBudget: ""
    }
  });

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    setServerError("");
    setSuccessMessage("");

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setServerError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setServerError("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(null);
    setImagePreview("");

    const input = document.getElementById("tripImage");

    if (input) {
      input.value = "";
    }
  };

  const submitTrip = async (formData) => {
    setSuccessMessage("");
    setServerError("");

    try {
      let tripId = createdTripId;

      // Create trip only once.
      // If image upload fails, next submit retries the image upload.
      if (!tripId) {
        const response = await addTrip({
          ...formData,
          totalBudget: Number(formData.totalBudget),
          stops: []
        });

        const trip =
          response?.trip ||
          response?.data?.trip ||
          response?.data ||
          response;

        tripId = trip?._id || trip?.id;

        if (!tripId) {
          throw new Error("Trip created, but trip ID was not returned.");
        }

        setCreatedTripId(tripId);
      }

      // Upload image after trip creation
      if (selectedImage) {
        await uploadTripImage(tripId, selectedImage);
      }

      setSuccessMessage(
        selectedImage
          ? "Trip created and photo uploaded successfully!"
          : "Your trip has been created successfully!"
      );

      reset();
      setCreatedTripId("");
      removeImage();

    } catch (error) {
      setServerError(
        error.response?.data?.message ||
        error.message ||
        "Unable to create trip. Please try again."
      );
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

  const errorClass = "mt-1 text-sm text-red-600";

  return (
    <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl">

      <div className="bg-gradient-to-r from-teal-800 to-emerald-600 p-7 text-white sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-100">
          Your next adventure starts here
        </p>

        <h2 className="mt-2 text-3xl font-bold">
          Create Your Trip
        </h2>

        <p className="mt-2 text-teal-50">
          Add your destination, travel dates, budget and a beautiful trip photo.
        </p>
      </div>

      <div className="p-6 sm:p-9">

        {successMessage && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
            <p className="font-semibold">{successMessage}</p>

            {createdTripId && (
              <Link
                to={`/trips/${createdTripId}`}
                className="mt-2 inline-block font-semibold underline"
              >
                View Trip
              </Link>
            )}
          </div>
        )}

        {serverError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {serverError}

            {createdTripId && (
              <p className="mt-2 text-sm">
                Your trip is already created. Submit again to retry the photo upload.
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(submitTrip)} noValidate>

          <div className="mb-5">
            <label className="font-semibold text-slate-700">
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

          <div className="mb-5">
            <label className="flex items-center gap-2 font-semibold text-slate-700">
              <MapPin size={18} className="text-teal-700" />
              Destination
            </label>

            <input
              type="text"
              placeholder="Example: Ooty, Tamil Nadu"
              {...register("destination")}
              className={inputClass}
            />

            {errors.destination && (
              <p className={errorClass}>
                {errors.destination.message}
              </p>
            )}
          </div>

          <div className="mb-5 grid gap-5 sm:grid-cols-2">

            <div>
              <label className="flex items-center gap-2 font-semibold text-slate-700">
                <CalendarDays size={18} className="text-teal-700" />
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
              <label className="flex items-center gap-2 font-semibold text-slate-700">
                <CalendarDays size={18} className="text-teal-700" />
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
            <label className="flex items-center gap-2 font-semibold text-slate-700">
              <Wallet size={18} className="text-teal-700" />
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

          {/* Trip Image Upload */}
          <div className="mb-7">
            <label className="mb-2 block font-semibold text-slate-700">
              Upload Destination Photo
            </label>

            <label
              htmlFor="tripImage"
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50 px-5 py-8 text-center transition hover:bg-teal-100"
            >
              <ImagePlus size={36} className="text-teal-700" />

              <p className="mt-3 font-semibold text-slate-700">
                Click to upload your trip photo
              </p>

              <p className="mt-1 text-sm text-slate-500">
                JPG, PNG or WEBP · Maximum 5 MB
              </p>

              <input
                id="tripImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {imagePreview && (
              <div className="relative mt-4 overflow-hidden rounded-2xl border">
                <img
                  src={imagePreview}
                  alt="Trip preview"
                  className="h-64 w-full object-cover"
                />

                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-600 shadow hover:bg-red-50"
                  aria-label="Remove selected image"
                >
                  <X size={20} />
                </button>

                <p className="bg-white px-3 py-2 text-sm text-slate-600">
                  {selectedImage?.name}
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-teal-700 px-5 py-4 font-bold text-white shadow-lg transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Creating Your Trip..."
              : createdTripId
                ? "Retry Photo Upload"
                : "Create My Trip"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default TripForm;
