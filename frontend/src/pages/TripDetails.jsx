import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { jsPDF } from "jspdf";
import { addStop, deleteStop, getTripById } from "../services/TripApi.jsx";
import BudgetSummary from "../components/BudgetSummary.jsx";

const initialStop = { day: "1", date: "", place: "", travelMode: "Walking", lodgingCost: "0", transportCost: "0", foodCost: "0", notes: "" };

const TripDetails = () => {
    const { id } = useParams();
    const [trip, setTrip] = useState(null);
    const [form, setForm] = useState(initialStop);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const loadTrip = async () => {
        try {
            const result = await getTripById(id);
            setTrip(result.trip);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load trip.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadTrip(); }, [id]);

    const dailyTotals = useMemo(() => {
        if (!trip) return {};
        return (trip.stops || []).reduce((acc, stop) => {
            const key = stop.day;
            acc[key] = (acc[key] || 0) + Number(stop.lodgingCost || 0) + Number(stop.transportCost || 0) + Number(stop.foodCost || 0);
            return acc;
        }, {});
    }, [trip]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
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
        } catch (err) {
            setError(err.response?.data?.message || "Unable to add stop.");
        }
    };

    const handleDelete = async (stopId) => {
        try {
            const result = await deleteStop(id, stopId);
            setTrip(result.trip);
        } catch {
            setError("Unable to delete stop.");
        }
    };

    const exportPDF = () => {
        if (!trip) return;
        const doc = new jsPDF();
        let y = 18;
        doc.setFontSize(18);
        doc.text("Travel Itinerary", 14, y);
        y += 10;
        doc.setFontSize(11);
        doc.text(`Trip: ${trip.title}`, 14, y); y += 7;
        doc.text(`Destination: ${trip.destination}`, 14, y); y += 7;
        doc.text(`Dates: ${new Date(trip.startDate).toLocaleDateString()} - ${new Date(trip.endDate).toLocaleDateString()}`, 14, y); y += 10;
        (trip.stops || []).forEach((stop, index) => {
            if (y > 260) { doc.addPage(); y = 18; }
            doc.setFont(undefined, "bold");
            doc.text(`Day ${stop.day}: ${stop.place}`, 14, y); y += 7;
            doc.setFont(undefined, "normal");
            doc.text(`Date: ${new Date(stop.date).toLocaleDateString()} | Travel: ${stop.travelMode}`, 18, y); y += 7;
            doc.text(`Lodging: Rs.${stop.lodgingCost} | Transport: Rs.${stop.transportCost} | Food: Rs.${stop.foodCost}`, 18, y); y += 7;
            if (stop.notes) { doc.text(`Notes: ${stop.notes}`, 18, y); y += 7; }
            y += 3;
        });
        const spent = (trip.stops || []).reduce((sum, s) => sum + s.lodgingCost + s.transportCost + s.foodCost, 0);
        if (y > 260) { doc.addPage(); y = 18; }
        doc.text(`Total budget: Rs.${trip.totalBudget}`, 14, y); y += 7;
        doc.text(`Total spent: Rs.${spent}`, 14, y);
        doc.save(`${trip.title.replace(/[^a-z0-9]/gi, "_")}_itinerary.pdf`);
    };

    if (loading) return <p className="p-10 text-center">Loading trip...</p>;
    if (!trip) return <main className="mx-auto max-w-4xl p-8"><p className="text-red-600">{error || "Trip not found"}</p><Link to="/" className="text-teal-700 underline">Back to dashboard</Link></main>;

    const updateField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

    return (
        <main className="mx-auto max-w-6xl px-5 py-9">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><Link to="/" className="text-sm font-semibold text-teal-700">← Dashboard</Link><h1 className="mt-3 text-3xl font-bold text-slate-800">{trip.title}</h1><p className="mt-1 text-slate-500">{trip.destination} · {new Date(trip.startDate).toLocaleDateString()} – {new Date(trip.endDate).toLocaleDateString()}</p></div><button onClick={exportPDF} className="rounded-xl bg-teal-700 px-4 py-3 font-semibold text-white hover:bg-teal-800">Export itinerary PDF</button></div>
            {error && <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <div className="mt-7"><BudgetSummary trip={trip} /></div>
            <section className="mt-8 grid gap-7 lg:grid-cols-[1.2fr_0.8fr]">
                <div><h2 className="text-xl font-bold">Daily stops</h2>
                    {trip.stops.length === 0 ? <p className="mt-3 rounded-xl bg-white p-5 text-slate-500">No stops added yet.</p> :
                        <div className="mt-4 space-y-4">{trip.stops.map(stop => <article key={stop._id} className="rounded-2xl border bg-white p-5"><div className="flex justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-teal-700">Day {stop.day}</p><h3 className="mt-1 text-lg font-bold">{stop.place}</h3><p className="text-sm text-slate-500">{new Date(stop.date).toLocaleDateString()} · {stop.travelMode}</p></div><button onClick={() => handleDelete(stop._id)} className="text-sm font-semibold text-red-500">Remove</button></div><div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4"><p>Lodging<br/><b>₹{stop.lodgingCost}</b></p><p>Transport<br/><b>₹{stop.transportCost}</b></p><p>Food<br/><b>₹{stop.foodCost}</b></p><p>Day total<br/><b className="text-teal-700">₹{dailyTotals[stop.day] || 0}</b></p></div>{stop.notes && <p className="mt-3 border-t pt-3 text-sm text-slate-600">{stop.notes}</p>}</article>)}</div>}
                </div>
                <div><h2 className="text-xl font-bold">Add a daily stop</h2><form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-2xl border bg-white p-5">
                    <div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">Day number<input required min="1" type="number" name="day" value={form.day} onChange={updateField} className="mt-1 w-full rounded-lg border p-2.5 font-normal"/></label><label className="text-sm font-semibold">Date<input required type="date" min={trip.startDate.slice(0,10)} max={trip.endDate.slice(0,10)} name="date" value={form.date} onChange={updateField} className="mt-1 w-full rounded-lg border p-2.5 font-normal"/></label></div>
                    <label className="block text-sm font-semibold">Place<input required name="place" value={form.place} onChange={updateField} placeholder="Place to visit" className="mt-1 w-full rounded-lg border p-2.5 font-normal"/></label>
                    <label className="block text-sm font-semibold">Travel mode<select name="travelMode" value={form.travelMode} onChange={updateField} className="mt-1 w-full rounded-lg border p-2.5 font-normal">{["Walking","Bus","Train","Car","Flight","Bike"].map(mode => <option key={mode}>{mode}</option>)}</select></label>
                    <div className="grid grid-cols-3 gap-2">{[["lodgingCost","Lodging"],["transportCost","Transport"],["foodCost","Food"]].map(([name,label]) => <label key={name} className="text-xs font-semibold">{label} (₹)<input min="0" type="number" name={name} value={form[name]} onChange={updateField} className="mt-1 w-full rounded-lg border p-2 font-normal"/></label>)}</div>
                    <label className="block text-sm font-semibold">Notes<textarea name="notes" value={form.notes} onChange={updateField} rows="2" className="mt-1 w-full rounded-lg border p-2.5 font-normal" placeholder="Optional notes"/></label>
                    <button className="w-full rounded-xl bg-teal-700 py-3 font-bold text-white hover:bg-teal-800">Add stop</button>
                </form></div>
            </section>
        </main>
    );
};

export default TripDetails;
