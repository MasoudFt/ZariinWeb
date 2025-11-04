const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// ==========================

// ==========================
const dbConfig = {
  host: "localhost",
  user: "root",
  password: "123456",
  database: "inout",
  port: 3307,
};


const connectDB = async () => {
  return await mysql.createConnection(dbConfig);
};

// ==========================

// ==========================
(async () => {
  const db = await connectDB();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS employees (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100),
      family VARCHAR(100),
      phone VARCHAR(20),
      password VARCHAR(100),
      address VARCHAR(255),
      role VARCHAR(100),
      hourly_wage DECIMAL(10,2),
      insurance BOOLEAN DEFAULT 0
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS location (
      id INT PRIMARY KEY DEFAULT 1,
      lat DECIMAL(10,6),
      lng DECIMAL(10,6)
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS reports (
      id INT AUTO_INCREMENT PRIMARY KEY,
      employee_id INT NOT NULL,
      type ENUM('in','out') NOT NULL,
      date DATETIME NOT NULL,
      timeIn TIME,
      timeOut TIME,
      duration DECIMAL(10,2),
      FOREIGN KEY (employee_id) REFERENCES employees(id)
    )
  `);

  console.log("✅ Tables checked/created successfully");
})();

// ==========================
// 📍 API ROUTES
// ==========================

// افزودن کارمند جدید
app.post("/api/employees", async (req, res) => {
  try {
    const {
      name,
      family,
      phone,
      password,
      address,
      role,
      hourly_wage,
      insurance,
    } = req.body;
    console.log(
      name,
      family,
      phone,
      password,
      address,
      role,
      hourly_wage,
      insurance
    );
    const db = await connectDB();
    await db.execute(
      `INSERT INTO employees (name, family, phone, password, address, role, hourly_wage, insurance)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        family,
        phone,
        password,
        address,
        role,
        hourly_wage,
        insurance ? 1 : 0,
      ]
    );
    res.json({ message: "✅ کارمند با موفقیت اضافه شد." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "خطا در افزودن کارمند" });
  }
});

// لاگین
app.post("/api/login", async (req, res) => {
  try {
    const { phone, password } = req.body;
    const db = await connectDB();
    const [rows] = await db.execute(
      "SELECT * FROM employees WHERE phone = ? AND password = ?",
      [phone, password]
    );

    if (rows.length === 0) {
      return res
        .status(401)
        .json({ error: "شماره موبایل یا پسورد اشتباه است" });
    }

    res.json({ employee: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "خطا در ورود" });
  }
});

// ذخیره موقعیت مجاز
app.post("/api/location", async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const db = await connectDB();
    await db.execute(
      `INSERT INTO location (id, lat, lng)
       VALUES (1, ?, ?)
       ON DUPLICATE KEY UPDATE lat = VALUES(lat), lng = VALUES(lng)`,
      [lat, lng]
    );
    res.json({ message: "✅ موقعیت مجاز ذخیره شد." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "خطا در ذخیره موقعیت" });
  }
});

//گرفتن موقعیت مجاز
app.get("/api/getlocation", async (req, res) => {
  try {
    const db = await connectDB();
    const [rows] = await db.execute("SELECT * FROM Location ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "خطا در دریافت موقعیت‌ها" });
  }
});

// ---------- ثبت ورود و خروج ----------
function formatTehranDateSafe(dateInput) {
  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return null;
    const tehranOffsetMs = 3.5 * 60 * 60 * 1000; // +03:30
    const tehranTime = new Date(date.getTime() + tehranOffsetMs);
    // خروجی مثل "2025-11-01 16:20:30"
    return tehranTime.toISOString().slice(0, 19).replace("T", " ");
  } catch (e) {
    return null;
  }
}

// ✅ تابع کمکی برای زمان واقعی تهران
function getTehranDateTime() {
  const now = new Date();
  const tehranTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Tehran" })
  );

  const year = tehranTime.getFullYear();
  const month = String(tehranTime.getMonth() + 1).padStart(2, "0");
  const day = String(tehranTime.getDate()).padStart(2, "0");
  const hours = String(tehranTime.getHours()).padStart(2, "0");
  const minutes = String(tehranTime.getMinutes()).padStart(2, "0");
  const seconds = String(tehranTime.getSeconds()).padStart(2, "0");

  return {
    date: `${year}-${month}-${day}`, // "2025-11-01"
    time: `${hours}:${minutes}:${seconds}`, // "14:35:21"
  };
}

function calculateDurationAsTime(timeIn, timeOut) {
  const [inH, inM] = timeIn.split(":").map(Number);
  const [outH, outM] = timeOut.split(":").map(Number);

  let inMinutes = inH * 60 + inM;
  let outMinutes = outH * 60 + outM;

  let diffMinutes = outMinutes - inMinutes;
  if (diffMinutes < 0) diffMinutes += 24 * 60; // اگر از نیمه‌شب رد شده باشد

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  // محاسبه به فرمت hh.mm واقعی (مثلاً 2 ساعت و 8 دقیقه = 2.08)
  const decimalTime = parseFloat(`${hours}.${minutes.toString().padStart(2, "0")}`);

  return { hours, minutes, decimalTime };
}

// ✅ روت اصلی برای ثبت ورود و خروج
app.post("/api/report", async (req, res) => {
  try {
    const { employee_id, type } = req.body;
    if (!employee_id || !type) {
      return res
        .status(400)
        .json({ error: "کاربر یا نوع عملیات مشخص نشده است." });
    }

    const db = await connectDB();
    const { date: today, time: fullTime } = getTehranDateTime();

    // حذف ثانیه‌ها از زمان
    const currentTime = fullTime.slice(0, 5);

    // گزارش‌های امروز
    const [existing] = await db.execute(
      `SELECT * FROM reports WHERE employee_id = ? AND date = ?`,
      [employee_id, today]
    );

    // ✅ ورود
    if (type === "in") {
      const hasOpenIn = existing.some((r) => r.type === "in" && !r.timeOut);
      if (hasOpenIn) {
        return res.status(400).json({ error: "ورود امروز قبلاً ثبت شده است." });
      }

      await db.execute(
        `INSERT INTO reports (employee_id, type, date, timeIn)
         VALUES (?, 'in', ?, ?)`,
        [employee_id, today, currentTime]
      );

      return res.json({
        message: "✅ ورود ثبت شد.",
        type: "in",
        date: today,
        timeIn: currentTime,
      });
    }

    // ✅ خروج
    if (type === "out") {
      const inRecord = existing.find((r) => r.type === "in" && !r.timeOut);
      if (!inRecord) {
        return res.status(400).json({ error: "ابتدا باید ورود ثبت شود." });
      }

      // محاسبه مدت زمان به فرمت hh.mm واقعی
      const { hours, minutes, decimalTime } = calculateDurationAsTime(
        inRecord.timeIn,
        currentTime
      );
      console.log(hours, minutes, decimalTime)

      // ذخیره مقدار اعشاری مثل 2.08 در دیتابیس
      await db.execute(
        `UPDATE reports
         SET type = 'out', timeOut = ?, duration = ?
         WHERE id = ?`,
        [currentTime, decimalTime, inRecord.id]
      );

      return res.json({
        message: "✅ خروج ثبت شد.",
        type: "out",
        date: today,
        timeIn: inRecord.timeIn,
        timeOut: currentTime,
        duration: decimalTime, // فرمت عددی مثل 2.08
        readable: `${hours}:${minutes.toString().padStart(2, "0")}`, // نمایش انسانی
      });
    }

    return res.status(400).json({ error: "نوع عملیات نامعتبر است." });
  } catch (err) {
    console.error("❌ خطا در ثبت ورود/خروج:", err);
    return res.status(500).json({ error: "خطا در ثبت ورود/خروج" });
  }
});


// ---------- دریافت یک کارمند ----------
app.get("/api/employees/:id", async (req, res) => {
  try {
    const db = await connectDB();

    const [rows] = await db.execute(
      `SELECT 
         e.id, e.name, e.family, e.role, e.phone, e.address, e.hourly_wage, e.insurance, e.password,
         r.date, r.timeIn, r.timeOut, r.duration
       FROM employees e
       LEFT JOIN reports r
         ON e.id = r.employee_id AND DATE(CONVERT_TZ(r.date, '+00:00', '+03:30')) = CURDATE()
       WHERE e.id = ?
       ORDER BY r.id DESC
       LIMIT 1`,
      [req.params.id]
    );

    const formatted = rows.map((r) => ({
      ...r,
      date: formatTehranDateSafe(r.date)?.slice(0, 10),
      timeIn: r.timeIn,
      timeOut: r.timeOut,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "خطا در دریافت اطلاعات کارمند" });
  }
});

// // ---------- دریافت گزارش‌های یک کارمند ----------
app.get("/api/report/:employee_id", async (req, res) => {
  try {
    const db = await connectDB();
    const employeeId = req.params.employee_id;

    const [rows] = await db.execute(
      `SELECT id, employee_id, date, timeIn, timeOut, duration, type
       FROM reports
       WHERE employee_id = ?
         AND DATE(CONVERT_TZ(date, '+00:00', '+03:30')) = DATE(CONVERT_TZ(NOW(), '+00:00', '+03:30'))
       ORDER BY timeIn DESC`,
      [employeeId]
    );

    const formatted = rows.map((r) => ({
      ...r,
      date: formatTehranDateSafe(r.date)?.slice(0, 10),
      timeIn: r.timeIn,
      timeOut: r.timeOut,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "خطا در دریافت گزارش‌ها" });
  }
});

/////گزارش کارمندان(براساس فیلتر/تمام کارمندان/یک کارمند)
app.get("/api/customeReport/:employee_id/:filter", async (req, res) => {
  try {
    const db = await connectDB();
    let { employee_id, filter } = req.params;
    const params = [];
    console.log(employee_id, filter);
    let sql;

    // ----- رفتار ادمین -----
    if (employee_id === "0" || employee_id === "all") {
      sql = `
        SELECT 
          e.id,
  e.name,
  e.family,
  e.phone,
  e.address,
  e.role,
  e.hourly_wage,
  e.insurance,
  e.password,
  r.date,
  r.timeIn,
  r.timeOut,
  r.duration
FROM employees AS e
LEFT JOIN reports AS r
  ON r.employee_id = e.id

      `;

      if (filter && filter !== "all") {
        // فیلتر بر اساس روز، ماه، سال
        if (/^\d{4}$/.test(filter)) {
          sql += " WHERE YEAR(r.date) = ?";
          params.push(filter);
        } else if (/^\d{4}-\d{2}$/.test(filter)) {
          const [y, m] = filter.split("-");
          sql += " WHERE YEAR(r.date) = ? AND MONTH(r.date) = ?";
          params.push(y, m);
        } else if (/^\d{4}-\d{2}-\d{2}$/.test(filter)) {
          sql += " WHERE DATE(r.date) = ?";
          params.push(filter);
        }
      }

      sql += " ORDER BY r.date ASC, r.timeIn ASC";
    }

    // ----- رفتار کارمند -----
    else {
      sql = `
        SELECT id, employee_id, type, date, timeIn, timeOut, duration
        FROM reports
        WHERE employee_id = ?
      `;
      params.push(employee_id);

      if (filter && filter !== "all") {
        if (/^\d{4}$/.test(filter)) {
          sql += " AND YEAR(date) = ?";
          params.push(filter);
        } else if (/^\d{4}-\d{2}$/.test(filter)) {
          const [y, m] = filter.split("-");
          sql += " AND YEAR(date) = ? AND MONTH(date) = ?";
          params.push(y, m);
        } else if (/^\d{4}-\d{2}-\d{2}$/.test(filter)) {
          sql += " AND DATE(date) = ?";
          params.push(filter);
        }
      }

      sql += " ORDER BY date ASC, timeIn ASC";
    }

    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (err) {
    console.error("❌ خطا در CustomeReport:", err);
    res.status(500).json({ error: "خطا در دریافت گزارش" });
  }
});

// ==========================
app.listen(5000, () => console.log("🚀 Server running on port 5000"));

// // ---------- دریافت گزارش تمام کارمندان ----------
// app.get("/api/ReportAllEmployees", async (req, res) => {
//   try {
//     const db = await connectDB();

//     const [rows] = await db.execute(
//       ///کوئری گزارش کلی
//       `SELECT
//   e.id,
//   e.name,
//   e.family,
//   e.phone,
//   e.address,
//   e.role,
//   e.hourly_wage,
//   e.insurance,
//   e.password,
//   r.date,
//   r.timeIn,
//   r.timeOut,
//   r.duration
// FROM employees AS e
// LEFT JOIN reports AS r
//   ON r.employee_id = e.id
// ORDER BY e.id ASC, r.date DESC;
// `

// ///کوئری گزارش کل کارمندان بر اساس روز
// `SELECT
//   e.id,
//   e.name,
//   e.family,
//   e.phone,
//   e.address,
//   e.role,
//   e.hourly_wage,
//   e.insurance,
//   e.password,
//   r.date,
//   r.timeIn,
//   r.timeOut,
//   r.duration
// FROM employees AS e
// LEFT JOIN reports AS r
//   ON r.employee_id = e.id
//   AND DATE(r.date) = CURDATE()
// ORDER BY e.id ASC;
// `
//     );

// const formatted = rows.map((r) => ({
//   ...r,
//   date: formatTehranDateSafe(r.date)?.slice(0, 10),
//   timeIn: r.timeIn,
//   timeOut: r.timeOut,
// }));

// res.json(formatted);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "خطا در دریافت گزارش‌ها" });
//   }
// });

// // گزارش کاربر بر اساس فیلتر سال / ماه / روز
// app.get("/api/CustomeReportUser/:employee_id/:filter", async (req, res) => {
//   try {
//     const db = await connectDB();
//     const { employee_id, filter } = req.params;

//     // پایه کوئری
//     let sql = `
//       SELECT
//         id,
//         employee_id,
//         type,
//         date,
//         timeIn,
//         timeOut,
//         duration
//       FROM reports
//       WHERE employee_id = ?
//     `;

//     const params = [employee_id];

// // 🧭 فیلتر بر اساس سال، ماه یا روز
// if (filter && filter !== "all") {
//   // فقط سال
//   if (/^\d{4}$/.test(filter)) {
//     sql += " AND YEAR(date) = ?";
//     params.push(filter);
//   }
//   // سال و ماه
//   else if (/^\d{4}-\d{2}$/.test(filter)) {
//     const [y, m] = filter.split("-");
//     sql += " AND YEAR(date) = ? AND MONTH(date) = ?";
//     params.push(y, m);
//   }
//   // روز خاص
//   else if (/^\d{4}-\d{2}-\d{2}$/.test(filter)) {
//     sql += " AND DATE(date) = ?";
//     params.push(filter);
//   }
// }

// // 🔹 مرتب‌سازی بر اساس تاریخ (جدیدترین در بالا)
// sql += " ORDER BY date ASC, timeIn ASC";

// // اجرای کوئری
// const [rows] = await db.execute(sql, params);

// // بازگرداندن داده‌ها بدون تغییر یا محاسبه‌ی مجدد
// res.json(rows);
//   } catch (err) {
//     console.error("❌ خطا در CustomeReportUser:", err);
//     res.status(500).json({ error: "خطا در دریافت گزارش" });
//   }
// });
