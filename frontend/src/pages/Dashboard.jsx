import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Wallet, MapPinned, PlaneTakeoff } from "lucide-react";
import { deleteTrip, getTrips } from "../services/TripApi.jsx";
import TripCard from "../components/TripCard.jsx";

const Dashboard = () => {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadTrips = async () => {
        try {
            setError("");
            const data = await getTrips();
            setTrips(data.trips || []);
        } catch {
            setError("Could not load trips. Check that the backend and MongoDB are running.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadTrips(); }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this trip?")) return;
        try {
            await deleteTrip(id);
            setTrips(current => current.filter(trip => trip._id !== id));
        } catch {
            setError("Unable to delete this trip.");
        }
    };

    const totalBudget = trips.reduce((sum, trip) => sum + Number(trip.totalBudget || 0), 0);
    const totalSpent = trips.reduce((sum, trip) => sum + (trip.stops || []).reduce((s, stop) =>
        s + Number(stop.lodgingCost || 0) + Number(stop.transportCost || 0) + Number(stop.foodCost || 0), 0), 0);

    return (
        <main className="mx-auto max-w-7xl px-5 py-8">
            <section className="rounded-3xl bg-gradient-to-r from-teal-800 to-emerald-600 p-7 text-white md:p-10">
                <p className="text-sm font-semibold uppercase tracking-widest text-teal-100">Travel more, spend wisely</p>
                <div className="mt-3 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div><h1 className="text-3xl font-bold md:text-4xl">Your travel dashboard</h1><p className="mt-2 max-w-xl text-teal-50">Plan memorable trips, organize daily stops and keep every expense under control.</p></div>
                    <Link to="/create" className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-teal-800 hover:bg-teal-50"><Plus size={18} /> Create trip</Link>
                </div>
            </section>

            <section className="mt-7 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border bg-white p-5"><MapPinned className="text-teal-700" /><p className="mt-3 text-sm text-slate-500">Total trips</p><p className="text-2xl font-bold">{trips.length}</p></div>
                <div className="rounded-2xl border bg-white p-5"><Wallet className="text-teal-700" /><p className="mt-3 text-sm text-slate-500">Planned budget</p><p className="text-2xl font-bold">₹{totalBudget.toLocaleString("en-IN")}</p></div>
                <div className="rounded-2xl border bg-white p-5"><PlaneTakeoff className="text-teal-700" /><p className="mt-3 text-sm text-slate-500">Total expenses</p><p className="text-2xl font-bold">₹{totalSpent.toLocaleString("en-IN")}</p></div>
            </section>

            <div className="mt-9 flex items-center justify-between"><div><h2 className="text-2xl font-bold text-slate-800">Your trips</h2><p className="mt-1 text-sm text-slate-500">All your planned journeys in one place</p></div></div>
            {error && <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
            {loading ? <p className="py-12 text-center text-slate-500">Loading trips...</p> :
                trips.length === 0 ? <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><PlaneTakeoff className="mx-auto text-teal-700" size={36} /><h3 className="mt-3 text-lg font-bold">No trips yet</h3><p className="mt-1 text-sm text-slate-500">Create your first trip to start planning.</p><Link to="/create" className="mt-5 inline-flex rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white">Create your first trip</Link></div> :
                <div className="mt-5 grid gap-5 md:grid-cols-2">{trips.map(trip => <TripCard key={trip._id} trip={trip} onDelete={handleDelete} />)}</div>}
        </main>
    );
};

export default Dashboard;
