import { Navigate, Route, Routes } from "react-router-dom";

import Signup from "../pages/auth/Signup";
import Login from "../pages/auth/Login.jsx";
import VerifyOTP from "../pages/auth/VerifyOtp.jsx";
import Home from "../pages/Home.jsx";

import ProtectedRoute from "./ProtectedRoute.jsx";

import InstructorLayout from "../pages/instructor/InstructorLayout.jsx";
import InstructorProfile from "../pages/instructor/InstructorProfile.jsx";
import NotFound from "../pages/NotFound.jsx";
import InstructorDashBoard from "../pages/instructor/InstructorDashBoard.jsx";
import CreateCourse from "../pages/instructor/CreateCourse.jsx";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />

      {/* Protected instructor routes */}
      <Route element={<ProtectedRoute allowedRoles={["instructor"]} />}>
        <Route path="/instructor" element={<InstructorLayout />}>
          <Route index element={<Navigate to="profile" replace />} />

          <Route path="profile" element={<InstructorProfile />} />
          <Route path="dashboard" element={<InstructorDashBoard/>} />
          <Route path="create-course" element={<CreateCourse />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
