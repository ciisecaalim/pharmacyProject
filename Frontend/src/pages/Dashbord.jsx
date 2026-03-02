import { Outlet } from "react-router-dom";
import Sidebar from "../Components/side";

function Dashboard() {
  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 bg-gray-100 overflow-y-auto overflow-x-hidden md:ml-52 -mt-10">
        <Outlet />
      </main>
    </div>
  );
}

export default Dashboard;
