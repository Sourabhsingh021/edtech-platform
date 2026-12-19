import { Navigate, Route, Routes } from "react-router-dom";

// Authentication
import Signup from "../pages/auth/Signup.jsx";
import Login from "../pages/auth/Login.jsx";
import VerifyOTP from "../pages/auth/VerifyOtp.jsx";
import ForgotPassword from "../pages/auth/ForgotPassword.jsx";
import UpdatePassword from "../pages/auth/UpdatePassword.jsx";

// Public pages
import Home from "../pages/Home.jsx";
import About from "../pages/About.jsx";
import Contact from "../pages/Contact.jsx";
import NotFound from "../pages/NotFound.jsx";

// Layouts and route protection
import PublicLayout from "../layout/PublicLayout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

// Instructor
import InstructorLayout from "../pages/instructor/InstructorLayout.jsx";
import InstructorProfile from "../pages/instructor/InstructorProfile.jsx";
import InstructorDashBoard from "../pages/instructor/InstructorDashBoard.jsx";
import CreateCourse from "../pages/instructor/CreateCourse.jsx";
import CourseBuilder from "../pages/instructor/CourseBuilder.jsx";
import InstructorCourses from "../pages/instructor/InstructorCourses.jsx";

// Student
import StudentLayout from "../pages/student/StudentLayout.jsx";
import StudentDashboard from "../pages/student/StudentDashboard.jsx";
import BrowseCourses from "../pages/student/BrowseCourses.jsx";
import CourseLearning from "../pages/student/CourseLearning.jsx";
import Cart from "../pages/student/Cart.jsx";
import Checkout from "../pages/student/Checkout.jsx";
import MyLearning from "../pages/student/MyLearning.jsx";
import Wishlist from "../pages/student/Wishlist.jsx";
import Settings from "../pages/student/Settings.jsx";
import Catalog from "../pages/Catalog.jsx";
import InstructorSettings from "../pages/instructor/InstructorSettings.jsx";
import CourseDetails from "../pages/CourseDetails.jsx";
import AdminLayout from "../pages/admin/AdminLayout.jsx";
import AdminDashboard from "../pages/admin/AdminDashboard.jsx";
import ManageCategories from "../pages/admin/ManageCategories.jsx";
import ManageUsers from "../pages/admin/ManageUsers.jsx";
import ManageCourses from "../pages/admin/ManageCourses.jsx";
import ManagePayments from "../pages/admin/ManagePayments.jsx";
import ManageReviews from "../pages/admin/ManageReviews.jsx";
import AdminSettings from "../pages/admin/AdminSettings.jsx";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public and Authentication Routes */}
      <Route element={<PublicLayout />}>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/courses/:courseId" element={<CourseDetails />} />
        {/* Authentication Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/update-password/:token" element={<UpdatePassword />} />
      </Route>

      {/* Instructor Routes */}
      <Route element={<ProtectedRoute allowedRoles={["instructor"]} />}>
        <Route path="/instructor" element={<InstructorLayout />}>
          <Route index element={<Navigate to="profile" replace />} />
          <Route path="profile" element={<InstructorProfile />} />
          <Route path="dashboard" element={<InstructorDashBoard />} />
          <Route path="create-course" element={<CreateCourse />} />
          <Route path="course-builder/:courseId" element={<CourseBuilder />} />
          <Route path="my-courses" element={<InstructorCourses />} />
          <Route path="settings" element={<InstructorSettings />} />
        </Route>
      </Route>

      {/* Student Routes */}
      <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="courses" element={<BrowseCourses />} />
          <Route path="learn/:courseId" element={<CourseLearning />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="my-learning" element={<MyLearning />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="categories" element={<ManageCategories />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="courses" element={<ManageCourses />} />
        <Route path="payments" element={<ManagePayments />} />
        <Route path="reviews" element={<ManageReviews />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
