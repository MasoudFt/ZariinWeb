import { useEffect, useState } from "react";
import { useUser } from "./Contex";
import { convertToPersianNumbers, getInfoUser } from "../Method";

const InfoSection = () => {
  const [employee, setEmployee] = useState(null);
  const [modalMsg, setModalMsg] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const { id } = useUser();

  // ✅ جلوگیری از خطای null


  const showMessage = (msg) => {
    setModalMsg(msg);
    setShowModal(true);
  };

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const [data] = await getInfoUser(id);
        setEmployee(data);
      } catch (error) {
        showMessage(
          error?.response?.data?.error ||
            error.message ||
            "خطا در دریافت اطلاعات کارمند"
        );
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchEmployee();
  }, [id]);
  return (
    <>
      <div className="bg-zinc-900 text-yellow-400 border border-yellow-600 shadow-xl w-full rounded-2xl">
        <div className="p-6 space-y-4">
          <h2 className="text-xl font-bold">👤 اطلاعات کارمند</h2>
          {loading ? (
            "در حال بارگیری..."
          ) : (
            <>
              <p>
                <span className="font-bold">نام: </span>
                {employee ? `${employee.name} ${employee.family}` : "-"}
              </p>
              <p>
                <span className="font-bold">تاریخ: </span>
                {new Date().toLocaleDateString("fa-IR")}
              </p>
              <p>
                <span className="font-bold">سمت: </span>
                {employee?.role || "ثبت نشده"}
              </p>
              <p>
                <span className="font-bold">ورود امروز: </span>
                {employee.timeIn?convertToPersianNumbers(employee.timeIn) : "--:--"}
              </p>
              <p>
                <span className="font-bold">خروج امروز: </span>
                {employee.timeOut?convertToPersianNumbers(employee.timeOut) : "--:--"}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-zinc-800 text-yellow-400 border border-yellow-600 rounded-xl p-6 w-80 text-center space-y-4">
            <p>{modalMsg}</p>
            <button
              onClick={() => setShowModal(false)}
              className="bg-yellow-500 text-black px-4 py-2 rounded-lg hover:bg-yellow-400"
            >
              بستن
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default InfoSection;
