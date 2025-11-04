import {useState } from "react";
import AttendanceTracker from "./AttendanceTracker";
import ReportSection from "./ReportSection";
import InfoSection from "./InfoSection";
import { useUser } from "./Contex";
import { useNavigate } from "react-router";
import { FiLogOut } from "react-icons/fi"
const Main = () => {
  const [tab, setTab] = useState("info");
   const {id}=useUser()
   const navigate=useNavigate()

  if (!id) {
    return (
      <div className="min-h-screen bg-zinc-950 text-yellow-400 flex items-center justify-center text-lg">
        در حال بارگذاری اطلاعات کارمند...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-yellow-400 flex flex-col items-center py-10 px-5 gap-6">
      <h1 className="text-3xl font-extrabold mb-6 text-yellow-500">
        سیستم حضور و غیاب
      </h1>
      <div className="w-full max-w-3xl">
        <div className="flex bg-zinc-800 border border-yellow-600 rounded-lg overflow-hidden mb-4">
          <button
            onClick={() => setTab("info")}
            className={`flex-1 py-2 ${
              tab === "info" ? "bg-yellow-500 text-black" : "text-yellow-400"
            }`}
          >
            اطلاعات
          </button>
          <button
            onClick={() => setTab("tracker")}
            className={`flex-1 py-2 ${
              tab === "tracker" ? "bg-yellow-500 text-black" : "text-yellow-400"
            }`}
          >
            ورود/خروج
          </button>
          <button
            onClick={() => setTab("report")}
            className={`flex-1 py-2 ${
              tab === "report" ? "bg-yellow-500 text-black" : "text-yellow-400"
            }`}
          >
            گزارش‌گیری
          </button>
        </div>

        {tab === "tracker" && <AttendanceTracker employeeId={id} />}
        {tab === "report" && <ReportSection employeeId={id} />}
        {tab === "info" && <InfoSection />}
      </div>
      <div>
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
    </div>
  );
};

export default Main;
