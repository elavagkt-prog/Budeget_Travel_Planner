
import { useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

function WorkspaceLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const openSidebar = () => {
    setSidebarOpen(true);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">

      <Navbar onMenuClick={openSidebar} />

      <div className="flex">

        <Sidebar
          isOpen={sidebarOpen}
          onClose={closeSidebar}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          {children}
        </main>

      </div>

    </div>
  );
}

export default WorkspaceLayout;
