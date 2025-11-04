import EmployeeFrom from "./EmployeeFrom";
import EmployeeList from "./ReportEmployeeList";
import Location from "./SetLocation";
import { useUser } from "../Employee/Contex";
import { FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router";

const AdminDashboard = () => {
  const { tab, setTab } = useUser();
  const navigate=useNavigate();
  return (
    <div className="min-h-screen bg-zinc-950 text-yellow-400 flex flex-col items-center py-10 px-5 gap-6">
      <h1 className="text-3xl font-extrabold mb-6 text-yellow-500">مدیریت سیستم</h1>
      {/* تب‌ها */}
      <div className="w-full max-w-4xl">
      
        <div className="flex bg-zinc-800 border border-yellow-600 rounded-lg overflow-hidden mb-4">
          <button
            onClick={() => setTab("form")}
            className={`flex-1 py-2 ${tab === "form" ? "bg-yellow-500 text-black" : "text-yellow-400"}`}
          >
            ثبت کارمند
          </button>
          <button
            onClick={() => setTab("list")}
            className={`flex-1 py-2 ${tab === "list" ? "bg-yellow-500 text-black" : "text-yellow-400"}`}
          >
            گزارش کارمندها
          </button>
          <button
            onClick={() => setTab("Location")}
            className={`flex-1 py-2 ${tab === "Location" ? "bg-yellow-500 text-black" : "text-yellow-400"}`}
          >
            ثبت موقعیت
          </button>
        </div>

        {/* محتوای تب‌ها */}
        {tab === "form" && <EmployeeFrom />}
        {tab === "Location" && <Location />}
        {tab === "list" && <EmployeeList />}
      </div>
       <button
            onClick={() => navigate("/")}
            className="
              flex items-center justify-center gap-2
              w-full py-2 px-3 m-1
              rounded-lg 
              bg-gradient-to-r from-yellow-400 to-yellow-500
              text-black font-semibold
              shadow-md
              hover:from-yellow-500 hover:to-yellow-600
              hover:shadow-lg
              active:scale-95
              transition-all duration-200
            "
          >
            <FiLogOut className="text-xl" />
            خروج از سیستم
          </button>
    </div>
  );
};

export default AdminDashboard;
