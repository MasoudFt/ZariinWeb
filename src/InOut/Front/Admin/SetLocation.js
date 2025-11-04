import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useUser } from "../Employee/Contex";
import { sendLocationtoDb } from "../Method";

const customIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [32, 32],
});

// کامپوننت انتخاب موقعیت از نقشه
const LocationPicker = ({ onSelect }) => {
  useMapEvents({
    click(e) {
      onSelect(e.latlng);
    },
  });
  return null;
};

const Location = () => {
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(false);
  const { setLocation } = useUser();

  const handleSave = async () => {
    if (!position) return alert("لطفاً روی نقشه موقعیت را انتخاب کنید.");

    setLoading(true);
    try {
      // ذخیره در context
      setLocation({ lat: position.lat, lng: position.lng });

      // ارسال به دیتابیس
      const res = await sendLocationtoDb({
        lat: position.lat,
        lng: position.lng,
      });

      if (res?.status === 200) {
        alert("✅ موقعیت مجاز با موفقیت در دیتابیس ذخیره شد!");
      } else {
        alert("⚠️ خطا در ذخیره موقعیت در دیتابیس!");
      }
    } catch (err) {
      console.error("❌ خطا در ارسال موقعیت:", err);
      alert("❌ خطا در اتصال به سرور یا دیتابیس.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900 text-yellow-400 border border-yellow-600 shadow-xl rounded-2xl w-full max-w-4xl p-6 space-y-4">
      <h2 className="text-xl font-bold">🌍 موقعیت مجاز ورود/خروج</h2>

      <div className="w-full h-[400px] rounded-xl overflow-hidden border border-yellow-600">
        <MapContainer
          center={[35.6892, 51.3890]} // تهران
          zoom={13}
          style={{ width: "100%", height: "100%" }}
        >
          <TileLayer
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationPicker onSelect={setPosition} />
          {position && <Marker position={position} icon={customIcon} />}
        </MapContainer>
      </div>

      {position && (
        <p className="text-sm text-yellow-300 mt-2">
          📍 مختصات انتخاب‌شده:
          <br />
          Lat: {position.lat.toFixed(5)} | Lng: {position.lng.toFixed(5)}
        </p>
      )}

      <button
        onClick={handleSave}
        disabled={loading}
        className={`${
          loading
            ? "bg-yellow-800 cursor-not-allowed"
            : "bg-yellow-500 hover:bg-yellow-400"
        } text-black py-2 px-4 rounded-lg font-bold w-full`}
      >
        {loading ? "⏳ در حال ذخیره..." : "ذخیره موقعیت"}
      </button>
    </div>
  );
};

export default Location;
