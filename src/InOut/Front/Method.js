import axios from "axios";

const Url="http://localhost:5000/api/"
////////////Admin Method///////////
//کرفتن گزارش تمام کارمند ها 
export async function getReportAllEmployees(){
    try {
        const res= await axios.get(Url+"ReportAllEmployees")
            return res.data
        
    } catch (error) {
        console.log(error)
    }
}
//ثبت اطلاعات یک کارمند 
export async function sendInfoEmployee(data) {
  try {
    const res = await axios.post(Url + "employees", data);
    return res;
  } catch (error) {
    console.error("❌ خطا در ارسال اطلاعات کارمند:", error);
    throw error;
  }
}
//ذخیره کردن موقعیت توسط مدیر 
export async function sendLocationtoDb(location){
    try {
        const res= await axios.post(Url+"location",location)
        return res
        
    } catch (error) {
        console.log(error)
    }
}
// گرفتن موقعیت درست ذخیره شده توسط مدیر
export async function GetCorrectLocation(){
    try {
        const res= await axios.get(Url+"getlocation")
        return res
        
    } catch (error) {
        console.log(error.response.data)
    }
}
//به روز رسانی کردن اطلاعات یک کارمند توسط مدیر
export const updateEmployee = async (id, data) => {
  try {
    // بررسی فرمت زمان: باید دقیقا "HH:mm"
    const isValidTimeFormat = (time) => {
      return typeof time === "string" && /^\d{2}:\d{2}$/.test(time);
    };

    // اگر زمان‌ها درست نباشن، بدون درخواست فرستادن خطا می‌دیم
    if (!isValidTimeFormat(data.timeIn) || !isValidTimeFormat(data.timeOut)) {
      throw new Error("زمان ورود و خروج باید در فرمت HH:mm باشند.");
    }

    // payload کامل از داده‌هایی که باید ارسال بشن
    const payload = {
      phone: data.phone,
      address: data.address,
      role: data.role,
      password: data.password,
      insurance: data.insurance,
      timeIn: data.timeIn,   // مثال: "08:30"
      timeOut: data.timeOut, // مثال: "17:15"
      date: data.date,       // رشته‌ای مثل "2025-10-06"
    };

    console.log("⏱ payload ارسال:", payload);

    const res = await axios.put(Url + "Editreport/" + id, payload);

    console.log("✅ پاسخ سرور:", res.data.message);
    return res.data;
  } catch (err) {
    console.error("❌ خطا در آپدیت کارمند:", err.response?.data?.error || err.message);
    // اگر پاسخ سرور خطا داده باشه، بهتر پیامش رو برگردونیم تا کامپوننت بتونه نمایش بده
    const message = err.response?.data?.error || err.message;
    throw new Error(message);
  }
};



////////////Employee Method///////////
//
//
//
//
//
//
/////////////Employee Method///////
//دریافت اطلاعات یک کارمند 
export async function getInfoUser(id){
    try {
        const res= await axios.get(Url+"employees/" + id)
        return res.data
        
    } catch (error) {
        console.error("خطا در دریافت گزارش‌ها:", error.response.data.error);
    }
}
//لاگین کردن
export async function loginEmployee(phone, password) {
  try {
    const res = await axios.post(Url + "login", { phone, password });
    return res.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
}

// 📤 ارسال ورود یا خروج
export async function SendInAndOUt(data) {
  try {
    const res = await axios.post(Url + "report", data);
    return res.data;
  } catch (error) {
    console.error("خطا در ارسال ورود/خروج:", error.response.data.error);
    return error.response.data.error
  }
}

// 📥 دریافت گزارش‌های یک کارمند
export async function GetEmployeeReports(employee_id) {
  try {
    const res = await axios.get(Url + "report/" + employee_id);
    return res.data;
  } catch (error) {
    console.error("خطا در دریافت گزارش‌ها:", error.response.data.message.error);
  }
}
// 📥 دریافت گزارش‌های کاستوم کارمند
export async function CustomeReportUser(data){
  try {
    const res= await axios.get(Url+"CustomeReportUser/"+data)
    console.log(res.data)
    return res.data
        
    } catch (error) {
       console.error("خطا در دریافت گزارش‌ها:", error.response.data.error);
    }
}
// data: employee_id, filter (string), all (boolean) برای ادمین
export async function CustomReport(employee_id, filter) {
  try {
    // برای ادمین employee_id را "0" می‌فرستیم
    const emp = employee_id || "0";
    const fil = filter || "all";

    const res = await axios.get(`${Url}customeReport/${emp}/${fil}`);
    return res.data;
  } catch (error) {
    console.error("خطا در دریافت گزارش‌ها:", error.response?.data?.error || error.message);
    return [];
  }
}









/////////////////////////////////Convertor////////////////////////////////
 export const formatDuration = (decimalHours) => {
  if (!decimalHours) return "—";
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);
  const hh = hours.toString().padStart(2, "0");
  const mm = minutes.toString().padStart(2, "0");
  return `${hh}:${mm}`;
};

  export const  convertToPersianNumbers=(input)=> {
  if (!input && input !== 0) return input;

  const persianDigits = ["۰","۱","۲","۳","۴","۵","۶","۷","۸","۹"];
  return String(input).replace(/\d/g, (digit) => persianDigits[digit]);
}


// توابع تبدیل میلادی <-> شمسی
export function g2j(y, m, d) {
  // تبدیل میلادی به شمسی
  const g_days_in_month = [31,28,31,30,31,30,31,31,30,31,30,31];
  const j_days_in_month = [31,31,31,31,31,31,30,30,30,30,30,29];
  let gy = y-1600;
  let gm = m-1;
  let gd = d-1;

  let g_day_no = 365*gy + Math.floor((gy+3)/4) - Math.floor((gy+99)/100) + Math.floor((gy+399)/400);
  for (let i=0;i<gm;i++)
    g_day_no += g_days_in_month[i];
  if (gm>1 && ((gy%4==0 && gy%100!=0) || (gy%400==0))) g_day_no++;
  g_day_no += gd;

  let j_day_no = g_day_no - 79;
  let j_np = Math.floor(j_day_no/12053);
  j_day_no = j_day_no % 12053;
  let jy = 979 + 33*j_np + 4*Math.floor(j_day_no/1461);
  j_day_no %= 1461;
  if (j_day_no >= 366) {
    jy += Math.floor((j_day_no-366)/365);
    j_day_no = (j_day_no-366)%365;
  }
  let jm, jd;
  for (jm=0;jm<11;jm++){
    if (j_day_no < j_days_in_month[jm]) break;
    j_day_no -= j_days_in_month[jm];
  }
  jd = j_day_no + 1;
  return [jy, jm+1, jd];
}

export function j2g(jy, jm, jd){
  const g_days_in_month = [31,28,31,30,31,30,31,31,30,31,30,31];
  const j_days_in_month = [31,31,31,31,31,31,30,30,30,30,30,29];

  jy -= 979;
  jm -= 1;
  jd -= 1;
  let j_day_no = 365*jy + Math.floor(jy/33)*8 + Math.floor((jy%33+3)/4);
  for (let i=0;i<jm;i++) j_day_no += j_days_in_month[i];
  j_day_no += jd;

  let g_day_no = j_day_no + 79;
  let gy = 1600 + 400 * Math.floor(g_day_no/146097);
  g_day_no %= 146097;
  let leap = true;
  if (g_day_no >= 36525) {
    g_day_no--;
    gy += 100 * Math.floor(g_day_no/36524);
    g_day_no %= 36524;
    if (g_day_no >= 365) g_day_no++;
    else leap = false;
  }
  gy += 4 * Math.floor(g_day_no/1461);
  g_day_no %= 1461;
  if (g_day_no >= 366) {
    leap = false;
    g_day_no--;
    gy += Math.floor(g_day_no/365);
    g_day_no = g_day_no%365;
  }
  let gm;
  for (gm=0; gm<12; gm++){
    let v = g_days_in_month[gm];
    if (gm==1 && leap) v++;
    if (g_day_no < v) break;
    g_day_no -= v;
  }
  let gd = g_day_no +1;
  return new Date(gy, gm, gd);
}


  export function toPersianDate (isoDateStr) {
    if (!isoDateStr) return "";
    const date = new Date(isoDateStr);
    if (isNaN(date.getTime())) return "";
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    };
    return new Intl.DateTimeFormat("fa-IR", options).format(date);
  };