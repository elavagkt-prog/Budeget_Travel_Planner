
import TripForm from "../components/TripForm";

function CreateTrip() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            Plan a New Trip
          </h1>

          <p className="mt-2 text-gray-500">
            Create your trip and manage your travel expenses.
          </p>
        </div>

        <TripForm />
      </div>
    </div>
  );
}

export default CreateTrip;
