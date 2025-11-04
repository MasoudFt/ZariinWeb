


import "./index.css";
import { Routes, Route } from "react-router-dom";
import Main from "./InOut/Front/Employee/Main";
import Login from "./InOut/Front/LoginForm";
import AdminDashboard from "./InOut/Front/Admin/AdminPanel";
import { UserProvider } from "./InOut/Front/Employee/Contex";

const App = () => {
  return (
    <UserProvider>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/employee" element={<Main />} />
      </Routes>
    </UserProvider>
  );
};
export default App;