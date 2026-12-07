import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import CreateTrip from "./pages/CreateTrip.jsx";
import TripDetails from "./pages/TripDetails.jsx";
import Weather from "./pages/Weather.jsx";

const App = () => (
    <div className="min-h-screen bg-[#f6f9f8]">
        <Navbar />
        <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create" element={<CreateTrip />} />
            <Route path="/trips/:id" element={<TripDetails />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="*" element={<main className="p-10 text-center"><h1 className="text-2xl font-bold">Page not found</h1><a className="mt-3 inline-block text-teal-700 underline" href="/">Go to dashboard</a></main>} />
        </Routes>
        <footer className="mt-12 border-t bg-white px-5 py-6 text-center text-sm text-slate-500">© {new Date().getFullYear()} TripWise · Plan better, travel smarter.</footer>
    </div>
);

export default App;
