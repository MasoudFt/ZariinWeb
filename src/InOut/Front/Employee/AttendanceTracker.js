import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { GetCorrectLocation, SendInAndOUt, GetEmployeeReports, formatDuration, convertToPersianNumbers } from "../Method";

// 📍 آیکن‌ها
const customUserIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/64/64113.png",
  iconSize: [32, 32],
});
const customManagerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/854/854866.png",
  iconSize: [36, 36],
});

// 🔧 توابع کمکی
const deg2rad = (deg) => deg * (Math.PI / 180);
const calcDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
const calcDuration = (start, end) => {
  const diff = (end - new Date(start)) / 60000;
  const h = Math.floor(diff / 60);
  const m = Math.round(diff % 60);
  return `${h > 0 ? h + " ساعت " : ""}${m} دقیقه`;
};

// 🧭 مرکزدهی نقشه
const CenterMap = ({ currentLocation }) => {
  const map = useMap();
  useEffect(() => {
    if (currentLocation) map.setView([currentLocation.lat, currentLocation.lng], 16);
  }, [currentLocation]);
  return null;
};

const AttendanceTracker = ({ employeeId }) => {
  const [allowedLocation, setAllowedLocation] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalMsg, setModalMsg] = useState("");
  const [showModal, setShowModal] = useState(false);
  const watchIdRef = useRef(null);

  const ALLOWED_DISTANCE = 50;
  const today = new Date().toISOString().split("T")[0];

  // 📦 دریافت اطلاعات اولیه
  useEffect(() => {
    const fetchData = async () => {
      const locRes = await GetCorrectLocation();
      if (locRes?.data) setAllowedLocation(locRes.data);

      const logRes = await GetEmployeeReports(employeeId);
      if (logRes) setLogs(logRes);
     
    };
    fetchData();
  }, [employeeId]);

  // 📍 موقعیت لحظه‌ای کاربر
  useEffect(() => {
    if (!navigator.geolocation)
      return showMessage("مرورگر از موقعیت‌یابی پشتیبانی نمی‌کند!");

    const success = (pos) =>
      setCurrentLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });

    const error = (err) => console.warn("Location Error:", err);

    watchIdRef.current = navigator.geolocation.watchPosition(success, error, {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 20000,
    });

    return () => {
      if (watchIdRef.current)
        navigator.geolocation.clearWatch(watchIdRef.current);
    };
  }, []);

  // 🧩 وضعیت ورود و خروج
  const hasCheckedInToday = logs.some((l) => l.type === "in" && l.date === today);
  const hasCheckedOutToday = logs.some((l) => l.type === "out" && l.date === today);

  const showMessage = (msg) => {
    setModalMsg(msg);
    setShowModal(true);
  };

  // 🕹 ثبت ورود یا خروج
  const handleAction = async (type) => {
    if (!allowedLocation?.[0])
      return showMessage("⚠️ موقعیت مجاز هنوز تنظیم نشده است.");
    if (!currentLocation)
      return showMessage("⚠️ دریافت موقعیت انجام نشد.");

    const { lat, lng } = allowedLocation[0];
    const distance = calcDistance(currentLocation.lat, currentLocation.lng, lat, lng);
    if (distance > ALLOWED_DISTANCE)
      return showMessage(`🚫 خارج از محدوده مجاز (${ALLOWED_DISTANCE} متر)`);

    setLoading(true);
    try {
      if (type === "in" && hasCheckedInToday)
        return showMessage("✅ ورود امروز قبلاً ثبت شده است.");
      if (type === "out" && hasCheckedOutToday)
        return showMessage("✅ خروج امروز قبلاً ثبت شده است.");

      if (type === "out" && !hasCheckedInToday)
        return showMessage("⚠️ ابتدا باید ورود خود را ثبت کنید.");

      const payload =
        type === "in"
          ? { employee_id: employeeId, type: "in", duration: null }
          : {
              employee_id: employeeId,
              type: "out",
              duration: calcDuration(
                logs.filter((l) => l.type === "in" && l.date === today).pop()?.timeIn,
                new Date()
              ),
            };

      await SendInAndOUt(payload);
      const updatedLogs = await GetEmployeeReports(employeeId);
      setLogs(updatedLogs);
      showMessage(type === "in" ? "✅ ورود ثبت شد" : "🚪 خروج ثبت شد");
    } catch (err) {
      showMessage(err.response?.data?.error || "❌ خطا در ثبت اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  // 🧾 داده‌های امروز
  const todayLogs = logs.filter((log) => log.date === today);

  return (
    <div className="relative bg-zinc-900 text-yellow-400 border border-yellow-600 shadow-xl w-full rounded-2xl p-6 space-y-4">
      <h2 className="text-xl font-bold">⏱ ورود و خروج</h2>

      {/* 🗺 نقشه */}
      <div className="w-full h-[320px] rounded-xl overflow-hidden border border-yellow-700 shadow-lg">
        <MapContainer center={[35.6892, 51.389]} zoom={14} style={{ width: "100%", height: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <CenterMap currentLocation={currentLocation} />
          {allowedLocation?.[0] && (
            <>
              <Marker position={[allowedLocation[0].lat, allowedLocation[0].lng]} icon={customManagerIcon} />
              <Circle
                center={[allowedLocation[0].lat, allowedLocation[0].lng]}
                radius={ALLOWED_DISTANCE}
                color="yellow"
                fillColor="yellow"
                fillOpacity={0.2}
              />
            </>
          )}
          {currentLocation && (
            <Marker position={[currentLocation.lat, currentLocation.lng]} icon={customUserIcon} />
          )}
        </MapContainer>
      </div>

      {/* فاصله */}
      {currentLocation && allowedLocation?.[0] && (
        <p className="text-sm text-yellow-300">
          📍 موقعیت شما: {currentLocation.lat.toFixed(5)}, {currentLocation.lng.toFixed(5)} <br />
          فاصله تا موقعیت مجاز:{" "}
          {calcDistance(currentLocation.lat, currentLocation.lng, allowedLocation[0].lat, allowedLocation[0].lng).toFixed(1)}{" "}
          متر
        </p>
      )}

      {/* دکمه‌ها */}
      <div className="flex gap-4">
        <button
          onClick={() => handleAction("in")}
          disabled={hasCheckedInToday || loading || hasCheckedOutToday}
          className="bg-green-500 text-black w-full py-2 rounded-lg disabled:opacity-50"
        >
          {loading ? "در حال بررسی..." : "ورود"}
        </button>
        <button
          onClick={() => handleAction("out")}
          disabled={!hasCheckedInToday || hasCheckedOutToday || loading}
          className="bg-red-500 text-black w-full py-2 rounded-lg disabled:opacity-50"
        >
          {loading ? "در حال بررسی..." : "خروج"}
        </button>
      </div>

      {/* جدول */}
      <div className="overflow-x-auto mt-4">
        <table className="min-w-full bg-zinc-800 border border-yellow-600 rounded-lg text-center">
          <thead>
            <tr className="text-yellow-400">
              <th className="px-4 py-2 border-b border-yellow-600">نوع</th>
              <th className="px-4 py-2 border-b border-yellow-600">تاریخ</th>
              <th className="px-4 py-2 border-b border-yellow-600">ورود</th>
              <th className="px-4 py-2 border-b border-yellow-600">خروج</th>
              <th className="px-4 py-2 border-b border-yellow-600">مدت</th>
            </tr>
          </thead>
          <tbody>
            {todayLogs.length === 0 ? (
              <tr className="text-yellow-300">
                <td colSpan={5} className="py-3">هیچ رکوردی برای امروز نیست</td>
              </tr>
            ) : (
              todayLogs.map((log) => (
                <tr key={log.id} className="text-yellow-300 border-b border-yellow-600">
                  <td className="py-2">{log.type === "in" ? "ورود" : "خروج"}</td>
                  <td>{new Date(log.date).toLocaleDateString("fa-IR")}</td>
                  <td>{log.timeIn ? convertToPersianNumbers(log.timeIn) : "-"}</td>
                  <td>{log.timeOut ? convertToPersianNumbers(log.timeOut) : "-"}</td>
                  <td>{log.duration ? convertToPersianNumbers(log.duration) : "----"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 🧾 مودال پیام */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-[9999]">
          <div className="bg-zinc-800 border border-yellow-600 rounded-xl p-6 shadow-2xl w-80 text-center space-y-4">
            <p className="text-yellow-300 text-sm">{modalMsg}</p>
            <button
              onClick={() => setShowModal(false)}
              className="bg-yellow-500 text-black px-4 py-1.5 rounded-lg font-bold hover:bg-yellow-400"
            >
              بستن
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceTracker;
