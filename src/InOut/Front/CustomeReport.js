import { useUser } from "./Employee/Contex";
import { convertToPersianNumbers } from "./Method";

const CustomeReport = ({ search, filteredEmployees }) => {
  const {
    mode,
    setMode,
    granularity,
    setGranularity,
    selYear,
    setSelYear,
    selMonth,
    setSelMonth,
    selDay,
    setSelDay,
    fetchData, // از context گرفته می‌شود
  } = useUser();

  const persianMonths = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
  ];

  const getDaysInMonth = (year, month) => {
    const j_days_in_month = [31,31,31,31,31,31,30,30,30,30,30,29];
    let days = j_days_in_month[month - 1];
    if (month === 12 && (year - 979) % 33 === 3) days = 30;
    return days;
  };

  const displaySelectedShamsi = () =>
    `${convertToPersianNumbers(selDay)} ${persianMonths[selMonth - 1]} ${convertToPersianNumbers(selYear)}`;

  return (
    <div className="bg-zinc-800 p-3 rounded-lg border border-yellow-700 space-y-3 mt-3">
      {/* 🔹 انتخاب حالت گزارش */}
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="mode"
            checked={mode === "all"}
            onChange={() => setMode("all")}
            className="accent-yellow-400"
          />
          <span className="text-yellow-300">کلی</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="mode"
            checked={mode === "custom"}
            onChange={() => setMode("custom")}
            className="accent-yellow-400"
          />
          <span className="text-yellow-300">سفارشی</span>
        </label>
      </div>

      {/* 🔹 بخش تنظیم تاریخ فقط وقتی سفارشی انتخاب شده */}
      {mode === "custom" && (
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            {["day", "month", "year"].map((g) => (
              <label key={g} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="gran"
                  checked={granularity === g}
                  onChange={() => setGranularity(g)}
                  className="accent-yellow-400"
                />
                <span className="text-yellow-300">
                  {g === "day" ? "روز" : g === "month" ? "ماه" : "سال"}
                </span>
              </label>
            ))}
          </div>

          {/* 🔸 انتخاب تاریخ */}
          <div className="flex flex-wrap gap-3 items-center">
            <div>
              <label className="text-sm text-yellow-300 block mb-1">سال</label>
              <input
                type="number"
                value={selYear}
                onChange={(e) => setSelYear(parseInt(e.target.value))}
                className="bg-zinc-900 text-yellow-200 p-2 rounded w-28"
              />
            </div>

            <div>
              <label className="text-sm text-yellow-300 block mb-1">ماه</label>
              <select
                value={selMonth}
                onChange={(e) => setSelMonth(parseInt(e.target.value))}
                className="bg-zinc-900 text-yellow-200 p-2 rounded"
              >
                {persianMonths.map((m, i) => (
                  <option key={i} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {granularity === "day" && (
              <div>
                <label className="text-sm text-yellow-300 block mb-1">روز</label>
                <select
                  value={selDay}
                  onChange={(e) => setSelDay(parseInt(e.target.value))}
                  className="bg-zinc-900 text-yellow-200 p-2 rounded"
                >
                  {Array.from({ length: getDaysInMonth(selYear, selMonth) }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {convertToPersianNumbers(d)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* دکمه جستجو */}
            <div className="ml-auto mt-6">
              <button
                onClick={fetchData}
                className="bg-yellow-500 text-black px-4 py-2 rounded hover:bg-yellow-400"
              >
                جستجو
              </button>
            </div>
          </div>

          <div className="text-yellow-300 text-sm">
            انتخاب فعلی: {displaySelectedShamsi()} ({granularity})
          </div>
        </div>
      )}

      {/* 🔹 خلاصه اطلاعات */}
      <div className="mt-4 border-t border-yellow-700 pt-3 text-sm text-yellow-300 flex flex-col sm:flex-row sm:justify-between">
        <p>
          🔍 نتیجه جستجو:{" "}
          <span className="font-bold text-yellow-400">
            {convertToPersianNumbers(filteredEmployees.length)} رکورد
          </span>
          {search && (
            <>
              {" "}برای عبارت{" "}
              <span className="text-yellow-500 font-semibold">{search}</span>
            </>
          )}
        </p>
        {filteredEmployees.length === 0 && (
          <p className="text-yellow-500">هیچ نتیجه‌ای یافت نشد.</p>
        )}
      </div>
    </div>
  );
};

export default CustomeReport;
