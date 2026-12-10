
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap
} from "react-leaflet";

import L from "leaflet";

import {
  MapPinned,
  Plus,
  Trash2,
  Route,
  Clock,
  Navigation,
  Search,
  LoaderCircle
} from "lucide-react";

import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [10.8505, 76.2711];

const createMarkerIcon = (label, color) =>
  L.divIcon({
    className: "",
    html: `<div style="
      width:32px;
      height:32px;
      border-radius:50%;
      background:${color};
      color:white;
      display:flex;
      align-items:center;
      justify-content:center;
      font-weight:bold;
      border:3px solid white;
      box-shadow:0 2px 8px #555;
    ">${label}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });

const startIcon = createMarkerIcon("S", "#16a34a");
const destinationIcon = createMarkerIcon("D", "#2563eb");

// Automatically adjust map to show all locations
function MapUpdater({ points }) {
  const map = useMap();

  useEffect(() => {
    if (points.length > 1) {
      map.fitBounds(points, { padding: [40, 40] });
    } else if (points.length === 1) {
      map.setView(points[0], 10);
    }
  }, [map, points]);

  return null;
}

const RoutePlanner = () => {
  const [startQuery, setStartQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");

  const [startPoint, setStartPoint] = useState(null);
  const [destinations, setDestinations] = useState([]);

  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);

  const [loadingStart, setLoadingStart] = useState(false);
  const [loadingDestination, setLoadingDestination] = useState(false);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const [error, setError] = useState("");

  // Search location using OpenStreetMap
  const searchPlace = async (query) => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`,
      {
        headers: {
          Accept: "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error("Location search failed. Please try again.");
    }

    const results = await response.json();

    if (!results.length) {
      throw new Error("Location not found. Please enter another place.");
    }

    return {
      name: results[0].display_name
        .split(",")
        .slice(0, 3)
        .join(","),
      lat: Number(results[0].lat),
      lng: Number(results[0].lon)
    };
  };

  // Set starting location
  const handleSetStart = async (event) => {
    event.preventDefault();
    setError("");

    if (!startQuery.trim()) {
      setError("Please enter a starting location.");
      return;
    }

    setLoadingStart(true);

    try {
      const place = await searchPlace(startQuery);

      setStartPoint(place);
      setRouteCoordinates([]);
      setRouteInfo(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingStart(false);
    }
  };

  // Add destination
  const handleAddDestination = async (event) => {
    event.preventDefault();
    setError("");

    if (!destinationQuery.trim()) {
      setError("Please enter a destination.");
      return;
    }

    if (destinations.length >= 8) {
      setError("Maximum 8 destinations are allowed.");
      return;
    }

    setLoadingDestination(true);

    try {
      const place = await searchPlace(destinationQuery);

      const duplicate = destinations.some(
        (item) =>
          item.lat === place.lat &&
          item.lng === place.lng
      );

      if (
        startPoint &&
        startPoint.lat === place.lat &&
        startPoint.lng === place.lng
      ) {
        throw new Error("Starting location is already selected.");
      }

      if (duplicate) {
        throw new Error("This destination is already added.");
      }

      setDestinations((previous) => [...previous, place]);
      setDestinationQuery("");
      setRouteCoordinates([]);
      setRouteInfo(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingDestination(false);
    }
  };

  // Remove destination
  const removeDestination = (index) => {
    setDestinations((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setRouteCoordinates([]);
    setRouteInfo(null);
  };

  // Calculate driving route
  const calculateRoute = async () => {
    setError("");

    if (!startPoint) {
      setError("Please select a starting location.");
      return;
    }

    if (destinations.length === 0) {
      setError("Please add at least one destination.");
      return;
    }

    setLoadingRoute(true);

    try {
      const allPlaces = [startPoint, ...destinations];

      const coordinates = allPlaces
        .map((place) => `${place.lng},${place.lat}`)
        .join(";");

      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`
      );

      if (!response.ok) {
        throw new Error("Unable to calculate route.");
      }

      const result = await response.json();

      if (
        result.code !== "Ok" ||
        !result.routes ||
        result.routes.length === 0
      ) {
        throw new Error("No driving route found for these locations.");
      }

      const route = result.routes[0];

      setRouteCoordinates(
        route.geometry.coordinates.map(
          ([lng, lat]) => [lat, lng]
        )
      );

      setRouteInfo({
        distance: route.distance / 1000,
        duration: route.duration / 3600
      });
    } catch (err) {
      setRouteCoordinates([]);
      setRouteInfo(null);
      setError(err.message || "Route calculation failed.");
    } finally {
      setLoadingRoute(false);
    }
  };

  // Format estimated duration
  const formatDuration = (hours) => {
    const totalMinutes = Math.round(hours * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;

    if (h === 0) return `${m} minutes`;
    if (m === 0) return `${h} hours`;

    return `${h} hours ${m} minutes`;
  };

  // Reset planner
  const resetPlanner = () => {
    setStartQuery("");
    setDestinationQuery("");
    setStartPoint(null);
    setDestinations([]);
    setRouteCoordinates([]);
    setRouteInfo(null);
    setError("");
  };

  const mapPoints = [
    ...(startPoint
      ? [[startPoint.lat, startPoint.lng]]
      : []),
    ...destinations.map((place) => [
      place.lat,
      place.lng
    ])
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">

      {/* Page heading */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-teal-100 p-3 text-teal-700">
          <MapPinned size={28} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
            Smart Route Planner
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Plan your journey and explore routes between destinations.
          </p>
        </div>
      </div>

      {/* Location forms */}
      <div className="grid gap-5 lg:grid-cols-2">

        <form
          onSubmit={handleSetStart}
          className="rounded-2xl border bg-white p-5 shadow-sm"
        >
          <label className="mb-2 block font-semibold text-slate-700">
            <Navigation
              size={17}
              className="mr-2 inline text-green-600"
            />
            Starting Location
          </label>

          <input
            type="text"
            value={startQuery}
            onChange={(event) =>
              setStartQuery(event.target.value)
            }
            placeholder="Example: Coimbatore"
            className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
          />

          <button
            type="submit"
            disabled={loadingStart}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
          >
            {loadingStart ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Search size={18} />
            )}

            {loadingStart
              ? "Searching..."
              : "Set Starting Location"}
          </button>

          {startPoint && (
            <p className="mt-3 text-sm text-green-700">
              <b>Start:</b> {startPoint.name}
            </p>
          )}
        </form>

        <form
          onSubmit={handleAddDestination}
          className="rounded-2xl border bg-white p-5 shadow-sm"
        >
          <label className="mb-2 block font-semibold text-slate-700">
            <MapPinned
              size={17}
              className="mr-2 inline text-blue-600"
            />
            Add Destination
          </label>

          <input
            type="text"
            value={destinationQuery}
            onChange={(event) =>
              setDestinationQuery(event.target.value)
            }
            placeholder="Example: Munnar, Kerala"
            className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
          />

          <button
            type="submit"
            disabled={loadingDestination}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loadingDestination ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Plus size={18} />
            )}

            {loadingDestination
              ? "Searching..."
              : "Add Destination"}
          </button>

          <p className="mt-2 text-xs text-slate-500">
            You can add up to 8 destinations.
          </p>
        </form>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Journey list */}
      <section className="rounded-2xl border bg-white p-5 shadow-sm">

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-800">
            Your Journey
          </h2>

          <button
            type="button"
            onClick={resetPlanner}
            className="text-sm font-semibold text-red-600 hover:underline"
          >
            Clear Route
          </button>
        </div>

        {!startPoint && destinations.length === 0 ? (
          <p className="text-sm text-slate-500">
            Set your starting location and add destinations to begin.
          </p>
        ) : (
          <div className="space-y-3">

            {startPoint && (
              <div className="flex items-center gap-3 rounded-xl bg-green-50 p-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 font-bold text-white">
                  S
                </span>

                <div>
                  <p className="text-xs font-semibold text-green-700">
                    STARTING POINT
                  </p>

                  <p className="text-sm font-medium text-slate-800">
                    {startPoint.name}
                  </p>
                </div>
              </div>
            )}

            {destinations.map((place, index) => (
              <div
                key={`${place.lat}-${place.lng}`}
                className="flex items-center justify-between gap-3 rounded-xl bg-blue-50 p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                    {index + 1}
                  </span>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-blue-700">
                      DESTINATION {index + 1}
                    </p>

                    <p className="truncate text-sm font-medium text-slate-800">
                      {place.name}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeDestination(index)}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-100"
                  title="Remove destination"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={calculateRoute}
          disabled={
            loadingRoute ||
            !startPoint ||
            destinations.length === 0
          }
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {loadingRoute ? (
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
          ) : (
            <Route size={19} />
          )}

          {loadingRoute
            ? "Calculating Route..."
            : "Calculate Route"}
        </button>
      </section>

      {/* Route summary */}
      {routeInfo && (
        <section className="grid gap-4 sm:grid-cols-2">

          <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <div className="rounded-xl bg-blue-600 p-3 text-white">
              <Route size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-600">
                Total Distance
              </p>

              <h3 className="text-2xl font-bold text-blue-800">
                {routeInfo.distance.toFixed(1)} km
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-orange-50 p-5">
            <div className="rounded-xl bg-orange-500 p-3 text-white">
              <Clock size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-600">
                Estimated Driving Time
              </p>

              <h3 className="text-2xl font-bold text-orange-800">
                {formatDuration(routeInfo.duration)}
              </h3>
            </div>
          </div>

        </section>
      )}

      {/* Map */}
      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">

        <div className="border-b p-4">
          <h2 className="font-bold text-slate-800">
            <MapPinned
              size={18}
              className="mr-2 inline text-teal-700"
            />
            Route Map
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Map data © OpenStreetMap contributors. Driving route via OSRM.
          </p>
        </div>

        <MapContainer
          center={DEFAULT_CENTER}
          zoom={6}
          scrollWheelZoom={true}
          className="h-[420px] w-full"
        >
          <MapUpdater
            points={
              routeCoordinates.length > 0
                ? routeCoordinates
                : mapPoints
            }
          />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {startPoint && (
            <Marker
              position={[
                startPoint.lat,
                startPoint.lng
              ]}
              icon={startIcon}
            >
              <Popup>
                <b>Starting Point</b>
                <br />
                {startPoint.name}
              </Popup>
            </Marker>
          )}

          {destinations.map((place, index) => (
            <Marker
              key={`${place.lat}-${place.lng}`}
              position={[place.lat, place.lng]}
              icon={destinationIcon}
            >
              <Popup>
                <b>Destination {index + 1}</b>
                <br />
                {place.name}
              </Popup>
            </Marker>
          ))}

          {routeCoordinates.length > 0 && (
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: "#0f766e",
                weight: 5,
                opacity: 0.85
              }}
            />
          )}
        </MapContainer>
      </section>

      <p className="text-xs text-slate-500">
        Note: Route and travel time are driving estimates.
        Actual travel time may vary depending on traffic,
        road conditions and stops. Destinations are visited
        in the order you add them.
      </p>

    </main>
  );
};

export default RoutePlanner;
