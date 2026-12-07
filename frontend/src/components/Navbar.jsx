import { Link, NavLink } from "react-router-dom";
import { Plane } from "lucide-react";

const Navbar = () => (
    <header className="sticky top-0 z-20 border-b border-teal-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-teal-800">
                <Plane size={25} /> TripWise
            </Link>
            <div className="flex items-center gap-5 text-sm font-semibold text-slate-600">
                <NavLink to="/" className={({ isActive }) => isActive ? "text-teal-700" : "hover:text-teal-700"}>Dashboard</NavLink>
                <NavLink to="/weather" className={({ isActive }) => isActive ? "text-teal-700" : "hover:text-teal-700"}>Weather tips</NavLink>
            </div>
        </nav>
    </header>
);

export default Navbar;
