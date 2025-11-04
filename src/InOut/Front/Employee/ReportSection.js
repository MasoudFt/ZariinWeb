import React, { useState } from "react";
import { useUser } from "./Contex";
import {  convertToPersianNumbers,toPersianDate } from "../Method";
import CustomeReport from "../CustomeReport";

const ReportSection = () => {
  const [search, setSearch] = useState("");
  const { rows, loading } = useUser(); // ✅ حالا دیتا و وضعیت لود از context میاد

  // فیلتر بر اساس نام یا موبایل از روی rows
  const filteredEmployees = rows.filter((emp) => {
    const fullName = `${emp.name || ""} ${emp.family || ""}`.toLowerCase();
    const phone = emp.phone?.toLowerCase() || "";
    const term = search.toLowerCase();
    return fullName.includes(term) || phone.includes(term);
  });


  return (
    <div className="bg-zinc-900 text-yellow-400 border border-yellow-600 shadow-xl w-full max-w-4xl rounded-2xl p-6 space-y-4">
      <h2 className="text-xl font-bold">📊 گزارش حضور و غیاب</h2>
      <CustomeReport search={search} filteredEmployees={filteredEmployees} />
      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-yellow-600 rounded-lg overflow-hidden">
          <thead className="bg-zinc-800 text-yellow-300">
            <tr>
              <th className="border border-yellow-600 p-2">تاریخ</th>
              <th className="border border-yellow-600 p-2">ساعت ورود</th>
              <th className="border border-yellow-600 p-2">ساعت خروج</th>
              <th className="border border-yellow-600 p-2">جمع کارکرد</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-yellow-300">
                  در حال بارگیری...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-yellow-300">
                  هیچ گزارشی برای این تاریخ وجود ندارد.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="text-center hover:bg-zinc-800 transition">
                  <td className="border border-yellow-600 p-2">
                    {toPersianDate(r.date)}
                  </td>
                  <td className="border border-yellow-600 p-2">
                    {r.timeIn ? convertToPersianNumbers(r.timeIn) : "ثبت نشده"}
                  </td>
                  <td className="border border-yellow-600 p-2">
                    {r.timeOut ? convertToPersianNumbers(r.timeOut) : "ثبت نشده"}
                  </td>
                  <td className="border border-yellow-600 p-2">
                    {r.duration ? `${r.duration} ساعت` : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportSection;
