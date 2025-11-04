import { useState } from "react";
import EditEmployeeModal from "./EditEmployeeModal";
import { useUser } from "../Employee/Contex";
import { toPersianDate } from "../Method";
import CustomeReport from "../CustomeReport";

const EmployeeList = () => {
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [search, setSearch] = useState("");
  const { rows, loading } = useUser(); // ✅ حالا دیتا و وضعیت لود از context میاد

  // فیلتر بر اساس نام یا موبایل از روی rows
  const filteredEmployees = rows.filter((emp) => {
    const fullName = `${emp.name || ""} ${emp.family || ""}`.toLowerCase();
    const phone = emp.phone?.toLowerCase() || "";
    const term = search.toLowerCase();
    return fullName.includes(term) || phone.includes(term);
  });

  // پیدا کردن کارمند در حال ویرایش
  const editingEmployee = rows.find((emp) => emp.id === editingEmployeeId);

  return (
    <div className="bg-zinc-900 text-yellow-400 border border-yellow-600 shadow-xl w-full max-w-5xl mb-10 rounded-2xl">
      <div className="p-6 space-y-4">
        {/* Header + Search */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <h2 className="text-xl font-bold">📋 گزارش حضور کارمندها</h2>
          <input
            type="text"
            placeholder="جستجو بر اساس نام یا موبایل..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-72 p-2 rounded-lg bg-zinc-800 border border-yellow-600 text-yellow-400 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
        </div>

        {/* کامپوننت گزارش سفارشی */}
        <CustomeReport search={search} filteredEmployees={filteredEmployees} />

        {/* جدول */}
        {loading ? (
          <div className="flex justify-center items-center py-10">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-yellow-300 text-sm">در حال بارگیری اطلاعات...</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border border-yellow-600 text-sm text-center">
              <thead className="bg-zinc-800 text-yellow-300">
                <tr>
                  <th className="border border-yellow-600 px-3 py-2">نام</th>
                  <th className="border border-yellow-600 px-3 py-2">سمت</th>
                  <th className="border border-yellow-600 px-3 py-2">تاریخ</th>
                  <th className="border border-yellow-600 px-3 py-2">ورود</th>
                  <th className="border border-yellow-600 px-3 py-2">خروج</th>
                  <th className="border border-yellow-600 px-3 py-2">مدت کارکرد</th>
                  <th className="border border-yellow-600 px-3 py-2">ویرایش</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map((emp) => (
                    <tr
                      key={`${emp.id}-${emp.date || "no-date"}`}
                      className="hover:bg-zinc-800 transition"
                    >
                      <td className="border border-yellow-600 px-3 py-1">
                        {emp.name} {emp.family}
                      </td>
                      <td className="border border-yellow-600 px-3 py-1">{emp.role || "—"}</td>
                      <td className="border border-yellow-600 px-3 py-1">
                        {toPersianDate(emp.date)}
                      </td>
                      <td className="border border-yellow-600 px-3 py-1">
                        {emp.timeIn || "ثبت نشد"}
                      </td>
                      <td className="border border-yellow-600 px-3 py-1">
                        {emp.timeOut || "ثبت نشد"}
                      </td>
                      <td className="border border-yellow-600 px-3 py-1">
                        {emp.duration || "ثبت نشد"}
                      </td>
                      <td className="border border-yellow-600 px-3 py-1">
                        <button
                          onClick={() => setEditingEmployeeId(emp.id)}
                          className="bg-yellow-500 hover:bg-yellow-400 text-zinc-900 font-bold px-2 py-1 rounded-lg transition"
                        >
                          ✏️
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-5 text-yellow-300">
                      هیچ نتیجه‌ای یافت نشد.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* مودال ویرایش */}
      {editingEmployee && (
        <EditEmployeeModal
          employee={editingEmployee}
          onClose={() => setEditingEmployeeId(null)}
        />
      )}
    </div>
  );
};

export default EmployeeList;
