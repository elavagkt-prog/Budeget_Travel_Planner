
import { Link, useLocation } from "react-router-dom";

function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: "⌂" },
    { name: "Create Trip", path: "/create", icon: "＋" },
    { name: "Smart Route Planner", path: "/route-planner", icon: "🗺️" },
    { name: "Weather Guide", path: "/weather", icon: "☀" },
    { name: "Users", path: "/users", icon: "👤" },
    { name: "Tasks", path: "/tasks", icon: "✓" },
    { name: "Expenses", path: "/expenses", icon: "₹" }
  ];

  const isActive = (path) => {
    if (path === "/dashboard") {
      return (
        location.pathname === "/dashboard" ||
        location.pathname.startsWith("/trips/")
      );
    }

    return location.pathname === path;
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-16 z-50 w-64 border-r bg-white p-4 transition-transform duration-300 md:sticky md:top-16 md:z-0 md:block md:h-[calc(100vh-4rem)] md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <h3 className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-gray-400">
          Workspace
        </h3>

        <div className="space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition ${
                isActive(item.path)
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <span className="text-xl">
                {item.icon}
              </span>

              <span>{item.name}</span>
            </Link>
          ))}
        </div>

        <div className="mt-8 rounded-lg bg-blue-50 p-4">
          <h4 className="font-semibold text-blue-800">
            Travel Smart!
          </h4>

          <p className="mt-2 text-sm text-blue-700">
            Plan your trips, explore routes and manage your expenses within your budget.
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
