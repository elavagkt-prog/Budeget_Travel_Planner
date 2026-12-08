
import { Routes, Route, Navigate } from "react-router-dom";

import WorkspaceLayout from "./components/WorkspaceLayout";

import Chatbot from "./pages/Chatbot.jsx";
import Tasks from "./pages/Tasks";
import Dashboard from "./pages/Dashboard";
import CreateTrip from "./pages/CreateTrip";
import TripDetails from "./pages/TripDetails";
import Weather from "./pages/Weather";
import Expenses from "./pages/Expenses";
import Users from "./pages/Users";

import Register from "./pages/Register";
import Login from "./pages/Login";

function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-bold text-gray-800">
        404 - Page Not Found
      </h1>

      <p className="mt-2 text-gray-500">
        The page you are looking for does not exist.
      </p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Default page */}
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      {/* Authentication pages */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <WorkspaceLayout>
            <Dashboard />
          </WorkspaceLayout>
        }
      />

      {/* Other pages */}
      <Route
        path="/create"
        element={
          <WorkspaceLayout>
            <CreateTrip />
          </WorkspaceLayout>
        }
      />

      <Route
        path="/trips/:id"
        element={
          <WorkspaceLayout>
            <TripDetails />
          </WorkspaceLayout>
        }
      />

      <Route
        path="/weather"
        element={
          <WorkspaceLayout>
            <Weather />
          </WorkspaceLayout>
        }
      />

      <Route
        path="/users"
        element={
          <WorkspaceLayout>
            <Users />
          </WorkspaceLayout>
        }
      />

      <Route
        path="/tasks"
        element={
          <WorkspaceLayout>
            <Tasks />
          </WorkspaceLayout>
        }
      />

      <Route
        path="/expenses"
        element={
          <WorkspaceLayout>
            <Expenses />
          </WorkspaceLayout>
        }
      />

      <Route
        path="/ai-assistant"
        element={<Chatbot />}
      />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
