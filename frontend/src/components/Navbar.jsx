
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, LogOut } from "lucide-react";
import axios from "axios";

function Navbar({ onMenuClick }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:5000/api/users/logout",
        {},
        {
          withCredentials: true
        }
      );

      alert("Logged out successfully!");

      navigate("/register", { replace: true });

    } catch (error) {
      console.error("Logout Error:", error);

      alert(
        error.response?.data?.message ||
        "Logout failed. Please try again."
      );
    }
  };

  return (
    <nav className="sticky top-0 z-40 flex min-h-16 items-center justify-between border-b bg-white px-4 py-3 shadow-sm sm:px-6">

      {/* Logo */}
      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-2xl text-gray-700 hover:bg-gray-100 md:hidden"
          aria-label="Open navigation menu"
        >
          ☰
        </button>

        <Link
          to="/dashboard"
          className="text-xl font-bold text-blue-700"
        >
          BudgetTrip
        </Link>

      </div>

      {/* Navbar Actions */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">

        <Link
          to="/create"
          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Create Trip
        </Link>

        <Link
          to="/ai-assistant"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50"
        >
          <Sparkles size={18} />
          <span className="hidden sm:inline">AI Assistant</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>
    </nav>
  );
}

export default Navbar;
