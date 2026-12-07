
import { Link } from "react-router-dom";

function Navbar({ onMenuClick }) {
  return (
    <nav className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-white px-4 shadow-sm sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-2xl text-gray-700 hover:bg-gray-100 md:hidden"
          aria-label="Open navigation menu"
        >
          ☰
        </button>

        <Link to="/" className="text-xl font-bold text-blue-700">
          BudgetTrip
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/create"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Create Trip
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
