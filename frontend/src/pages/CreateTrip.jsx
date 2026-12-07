import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addTrip } from "../services/TripApi.jsx";

const CreateTrip = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ title: "", destination: "", startDate: "", endDate: "", totalBudget: "" });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        if (new Date(form.endDate) < new Date(form.startDate)) {
            setError("End date must be on or after the start date.");
            return;
        }
        try {
            setSaving(true);
            const result = await addTrip({ ...form, totalBudget: Number(form.totalBudget), stops: [] });
            navigate(`/trips/${result.trip._id}`);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to create trip. Check the backend connection.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="mx-auto max-w-3xl px-5 py-10">
            <div className="mb-7"><p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Start planning</p><h1 className="mt-2 text-3xl font-bold text-slate-800">Create a new trip</h1><p className="mt-2 text-slate-500">Enter the basic details. You can add daily stops next.</p></div>
            <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                <div><label className="mb-1 block text-sm font-semibold">Trip title</label><input required name="title" value={form.title} onChange={handleChange} placeholder="Example: Ooty Weekend Trip" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-600" /></div>
                <div><label className="mb-1 block text-sm font-semibold">Destination</label><input required name="destination" value={form.destination} onChange={handleChange} placeholder="Example: Ooty, Tamil Nadu" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-600" /></div>
                <div className="grid gap-4 sm:grid-cols-2"><div><label className="mb-1 block text-sm font-semibold">Start date</label><input required type="date" name="startDate" value={form.startDate} onChange={handleChange} className="w-full rounded-xl border border-slate-300 px-4 py-3" /></div><div><label className="mb-1 block text-sm font-semibold">End date</label><input required type="date" min={form.startDate || undefined} name="endDate" value={form.endDate} onChange={handleChange} className="w-full rounded-xl border border-slate-300 px-4 py-3" /></div></div>
                <div><label className="mb-1 block text-sm font-semibold">Total budget (₹)</label><input required min="0" type="number" name="totalBudget" value={form.totalBudget} onChange={handleChange} placeholder="10000" className="w-full rounded-xl border border-slate-300 px-4 py-3" /></div>
                <div className="flex flex-wrap gap-3 pt-2"><button disabled={saving} className="rounded-xl bg-teal-700 px-6 py-3 font-bold text-white hover:bg-teal-800 disabled:opacity-60">{saving ? "Creating..." : "Create trip"}</button><button type="button" onClick={() => navigate("/")} className="rounded-xl border border-slate-300 px-6 py-3 font-semibold">Cancel</button></div>
            </form>
        </main>
    );
};

export default CreateTrip;
