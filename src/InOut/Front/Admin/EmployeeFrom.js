import { useState } from "react";
import { sendInfoEmployee } from "../Method";

const EmployeeForm = ({ onAdd }) => {
  const [form, setForm] = useState({
    name: "",
    family: "",
    phone: "",
    address: "",
    role: "",
    hourly_wage: "",
    insurance: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async () => {
    if (!form.name || !form.family || !form.phone || !form.role) {
      alert("لطفاً تمام فیلدهای ضروری را پر کنید.");
      return;
    }

    try {
      const res = await sendInfoEmployee(form);
      if (res?.status === 200) {
        alert("✅ کارمند با موفقیت ثبت شد.");
        onAdd && onAdd(form);
        setForm({
          name: "",
          family: "",
          phone: "",
          password: "",
          address: "",
          role: "",
          hourly_wage: "",
          insurance: false,
        });
      }
    } catch (err) {
      console.error(err);
      alert("❌ خطا در ارسال اطلاعات به سرور");
    }
  };
  const input = [
    { placeholder: "نام", name: "name", value: form.name, tyoe: "text" },
    {
      placeholder: "نام خانوادگی",
      name: "family",
      value: form.family,
      tyoe: "text",
    },
    {
      placeholder: "شماره موبایل",
      name: "phone",
      value: form.phone,
      tyoe: "text",
    },
    {
      placeholder: "گذرواژه",
      name: "password",
      value: form.password,
      tyoe: "text",
    },
    { placeholder: "آدرس", name: "address", value: form.address, tyoe: "text" },
    { placeholder: "سمت شغلی", name: "role", value: form.role, tyoe: "text" },
    {
      placeholder: "حقوق ساعتی",
      name: "hourly_wage",
      value: form.hourly_wage,
      tyoe: "number",
    },
  ];

  return (
    <div className="bg-zinc-900 text-yellow-400 border border-yellow-600 shadow-xl w-full max-w-4xl rounded-2xl">
      <div className="p-6 space-y-4">
        <h2 className="text-xl font-bold">➕ ثبت کارمند</h2>
        {input.map((a) => (
          <div key={a.name}>
            <input
              placeholder={a.placeholder}
              name={a.name}
              type={a.type}
              value={a.value}
              onChange={handleChange}
              className="w-full rounded-lg p-2 bg-zinc-800 border border-yellow-600 text-yellow-400 focus:outline-none"
            />
          </div>
        ))}

        {/* ✅ چک باکس بیمه */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="insurance"
            checked={form.insurance}
            onChange={handleChange}
            className="w-5 h-5 accent-yellow-500 cursor-pointer"
          />
          <span>بیمه دارد</span>
        </label>

        <button
          onClick={handleSubmit}
          className="bg-yellow-500 text-zinc-900 font-bold w-full py-2 rounded-lg"
        >
          ثبت
        </button>
      </div>
    </div>
  );
};

export default EmployeeForm;
