import { Link } from "react-router-dom";
import { MapPin, CalendarDays, ArrowRight } from "lucide-react";

const TripCard = ({ trip, onDelete }) => {
    const spent = (trip.stops || []).reduce((sum, stop) =>
        sum + Number(stop.lodgingCost || 0) + Number(stop.transportCost || 0) + Number(stop.foodCost || 0), 0);

    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-lg font-bold text-slate-800">{trip.title}</h3>
                    <p className="mt-1 flex items-center gap-1 text-sm text-slate-500"><MapPin size={15} />{trip.destination}</p>
                </div>
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">{trip.stops?.length || 0} stops</span>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><CalendarDays size={15} />{new Date(trip.startDate).toLocaleDateString()} – {new Date(trip.endDate).toLocaleDateString()}</p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <div><p className="text-xs text-slate-500">Spent so far</p><p className="font-bold text-teal-800">₹{spent.toLocaleString("en-IN")}</p></div>
                <div className="flex items-center gap-3">
                    <button onClick={() => onDelete(trip._id)} className="text-sm font-semibold text-red-500 hover:text-red-700">Delete</button>
                    <Link to={`/trips/${trip._id}`} className="flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800">Details <ArrowRight size={15} /></Link>
                </div>
            </div>
        </article>
    );
};

export default TripCard;
