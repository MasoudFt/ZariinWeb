import { useState } from "react";
import { updateEmployee } from "../Method";

const EditEmployeeModal = ({ employee, onClose }) => {
  const parseTime = (timeStr) => {
    if (!timeStr) return { h: "", m: "" };
    const parts = timeStr.split(":");
    return {
      h: parts[0] || "",
      m: parts[1] || "",
    };
  };

  const [form, setForm] = useState({
    phone: employee.phone || "",
    address: employee.address || "",
    role: employee.role || "",
    password: employee.password || "",
    insurance: employee.insurance || 0,
    // **توجه**: timeIn, timeOut در این فرم نگهداری نمی‌شن، چون ما ساعت و دقیقه جدا نگه می‌داریم
  });

  const [timeInH, setTimeInH] = useState(parseTime(employee.timeIn).h);
  const [timeInM, setTimeInM] = useState(parseTime(employee.timeIn).m);
  const [timeOutH, setTimeOutH] = useState(parseTime(employee.timeOut).h);
  const [timeOutM, setTimeOutM] = useState(parseTime(employee.timeOut).m);

  const [modalMsg, setModalMsg] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const showMessage = (msg) => {
    setModalMsg(msg);
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? (checked ? 1 : 0) : value;
    setForm((prev) => ({ ...prev, [name]: val }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const buildTime = (h, m) => {
        if (h === "" || m === "") return null;
        const hh = String(h).padStart(2, "0");
        const mm = String(m).padStart(2, "0");
        return `${hh}:${mm}`;
      };

      const timeIn = buildTime(timeInH, timeInM);
      const timeOut = buildTime(timeOutH, timeOutM);

      if (!timeIn || !timeOut) {
        showMessage("لطفاً ساعت ورود و خروج را کامل وارد کنید.");
        setLoading(false);
        return;
      }

      // ساخت تاریخ امروز به فرمت yyyy-MM-dd
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      const date = `${yyyy}-${mm}-${dd}`;

      const payload = {
        ...form,
        timeIn,
        timeOut,
        date,
      };

      const res = await updateEmployee(employee.id, payload);
      showMessage(res.message || "با موفقیت ذخیره شد");
    } catch (err) {
      console.error("❌ خطا در ذخیره:", err);
      showMessage(err.message || "خطا در ذخیره اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-zinc-900 text-yellow-400 border border-yellow-600 rounded-xl p-6 w-full max-w-md space-y-4">
        <h2 className="text-2xl font-bold mb-4 text-center">✏️ ویرایش اطلاعات کارمند</h2>

        <div className="space-y-3">
          <div>
            <label className="text-sm font-semibold block mb-1">شماره موبایل</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full p-2 rounded bg-zinc-800 border border-yellow-600"
              placeholder="شماره موبایل"
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">آدرس</label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full p-2 rounded bg-zinc-800 border border-yellow-600"
              placeholder="آدرس"
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">سمت شغلی</label>
            <input
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full p-2 rounded bg-zinc-800 border border-yellow-600"
              placeholder="سمت"
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">ساعت ورود</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                max="23"
                placeholder="ساعت"
                value={timeInH}
                onChange={(e) => setTimeInH(e.target.value)}
                className="w-1/2 p-2 rounded bg-zinc-800 border border-yellow-600 text-center"
              />
              <input
                type="number"
                min="0"
                max="59"
                placeholder="دقیقه"
                value={timeInM}
                onChange={(e) => setTimeInM(e.target.value)}
                className="w-1/2 p-2 rounded bg-zinc-800 border border-yellow-600 text-center"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">ساعت خروج</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                max="23"
                placeholder="ساعت"
                value={timeOutH}
                onChange={(e) => setTimeOutH(e.target.value)}
                className="w-1/2 p-2 rounded bg-zinc-800 border border-yellow-600 text-center"
              />
              <input
                type="number"
                min="0"
                max="59"
                placeholder="دقیقه"
                value={timeOutM}
                onChange={(e) => setTimeOutM(e.target.value)}
                className="w-1/2 p-2 rounded bg-zinc-800 border border-yellow-600 text-center"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">گذرواژه</label>
            <input
              name="password"
              value={form.password}
              onChange={handleChange}
              className="w-full p-2 rounded bg-zinc-800 border border-yellow-600"
              placeholder="گذرواژه"
            />
          </div>

          <div className="flex items-center gap-2 mt-3">
            <input
              type="checkbox"
              name="insurance"
              checked={form.insurance === 1}
              onChange={handleChange}
              className="w-4 h-4 accent-yellow-500"
            />
            <label className="text-sm font-semibold">بیمه دارد</label>
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-6">
          <button
            onClick={onClose}
            disabled={loading}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
          >
            انصراف
          </button>
          <button
            // دکمه حذف کارمند رو اگر نیاز داری جدا کنی، باید متد مخصوصش باشه
            onClick={onClose}
            disabled={loading}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
          >
            حذف کارمند
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="bg-yellow-500 text-black px-4 py-2 rounded-lg hover:bg-yellow-400 disabled:opacity-50"
          >
            {loading ? "در حال ذخیره..." : "ذخیره"}
          </button>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-[9999]">
            <div className="bg-zinc-800 border border-yellow-600 rounded-xl p-6 shadow-2xl w-80 text-center space-y-4 animate-fadeIn">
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
    </div>
  );
};

export default EditEmployeeModal;
