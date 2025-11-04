import { createContext, useContext, useState, useEffect } from "react";
import { g2j, j2g, CustomReport } from "../Method";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [tab, setTab] = useState("list");
  const [location, setLocation] = useState(null);
  const [id, setId] = useState(0); // employee_id کاربر
  const [mode, setMode] = useState("all"); // "all" برای ادمین، "single" برای کارمند
  const [granularity, setGranularity] = useState("day"); // day, month, year

  const today = new Date();
  const [ty, tm, td] = g2j(today.getFullYear(), today.getMonth() + 1, today.getDate());
  const [selYear, setSelYear] = useState(ty);
  const [selMonth, setSelMonth] = useState(tm);
  const [selDay, setSelDay] = useState(td);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const buildFilterParam = () => {
    if (mode === "all") return "all"; // برای ادمین بدون فیلتر
    const gDate = j2g(selYear, selMonth, selDay);
    const gy = gDate.getFullYear();
    const gm = String(gDate.getMonth() + 1).padStart(2, "0");
    const gd = String(gDate.getDate()).padStart(2, "0");

    if (granularity === "day") return `${gy}-${gm}-${gd}`;
    if (granularity === "month") return `${gy}-${gm}`;
    if (granularity === "year") return `${gy}`;
    return "all";
  };

  const fetchData = async () => {
    if (id === null) return;
    setLoading(true);
    try {
      const filter = buildFilterParam();
      const data = await CustomReport(id, filter);
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ خطا در دریافت گزارش:", err);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, mode, selYear, selMonth, selDay, granularity]);

  return (
    <UserContext.Provider
      value={{
        ty, tm, td,
        tab, setTab,
        location, setLocation,
        id, setId,
        mode, setMode,
        granularity, setGranularity,
        selYear, setSelYear,
        selMonth, setSelMonth,
        selDay, setSelDay,
        rows, loading, fetchData,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
