import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginEmployee } from "./Method";
import { useUser } from "../Front/Employee/Contex";
const Login = () => {
  const [form, setForm] = useState({ phone: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const {setId}=useUser()
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async () => {
    setError("");

    // لاگین ادمین
    if (form.phone === "Admin" || "admin" && form.password === "123456") {
      navigate("/admin");
      return;
    }

    if (!form.phone || !form.password) {
      setError("لطفاً شماره تلفن و پسورد را وارد کنید");
      return;
    }

    try {
      const data = await loginEmployee(form.phone, form.password);
      if (data.employee) {
        setId(data.employee.id)
        navigate("/employee");
      }
    } catch (err) {
      setError(
        err.response?.data?.error || "خطا در ورود، دوباره تلاش کنید"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
      <div className="bg-zinc-900 border border-yellow-600 rounded-2xl shadow-lg p-6 w-full max-w-md text-yellow-400">
        <h1 className="text-2xl font-bold text-center text-yellow-500 mb-6">
          ورود به سیستم
        </h1>

        <div className="space-y-4">
          <input
            type="text"
            name="phone"
            placeholder="شماره تلفن"
            value={form.phone}
            onChange={handleChange}
            className="w-full p-3 rounded bg-zinc-800 border border-yellow-600 text-yellow-400 placeholder-gray-400 focus:outline-none"
          />
          <input
            type="password"
            name="password"
            placeholder="رمز عبور"
            value={form.password}
            onChange={handleChange}
            className="w-full p-3 rounded bg-zinc-800 border border-yellow-600 text-yellow-400 placeholder-gray-400 focus:outline-none"
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            onClick={handleLogin}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded-lg transition"
          >
            ورود
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
