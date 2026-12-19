import express from "express";

// Middlewares
import { auth, isStudent, isInstructor, isAdmin } from "../middlewares/auth.js";

// Controllers - Authentication
import {
  changePassword,
  login,
  sendOTP,
  signup,
  logout,
} from "../controllers/auth.js";

import {
  resetPassword,
  resetPasswordToken,
} from "../controllers/resetPassword.js";

import { deleteAccount, updateProfile } from "../controllers/profile.js";

import { getUserDetails } from "../controllers/user.js";

// Controllers - Categories
import {
  createCategory,
  getAllCategories,
  updateCategory,
  deleteCategory,
} from "../controllers/category.js";

// Controllers - Courses
import {
  createCourse,
  deleteCourse,
  getAllCourses,
  getInstructorCourses,
  getCourseDetails,
  getPublicCourseDetails,
  updateCourse,
  publishCourse,
  getStudentCourses,
} from "../controllers/course.js";

// Controllers - Sections
import {
  createSection,
  deleteSection,
  updateSection,
} from "../controllers/section.js";

import {
  createSubSection,
  deleteSubSection,
  updateSubSection,
} from "../controllers/subSection.js";

// Controllers - Payments
import {
  capturePayment,
  verifyPayment,
  getInstructorEarnings,
} from "../controllers/payment.js";

// Controllers - Reviews
import {
  createRatingAndReview,
  updateRatingAndReview,
  deleteRatingAndReview,
  getCourseReviews,
  getCourseRatingStats,
  getStudentCourseReview,
} from "../controllers/ratingAndReview.js";

// Controllers - Course Progress
import {
  getCourseProgress,
  getEnrolledCourseDetails,
  toggleCourseProgress,
  updateCourseProgress,
} from "../controllers/courseProgress.js";

// Controllers - Notifications
import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../controllers/notification.js";

// admin
import {
  getAdminDashboardStats,
  getAdminUsers,
  getAdminCourses,
  adminToggleCourseStatus,
  adminDeleteCourse,
  getAdminPayments,
  getAdminReviews,
  adminDeleteReview,
} from "../controllers/admin.js";

const router = express.Router();

// ==========================================
// AUTHENTICATION
// ==========================================

router.post("/send-otp", sendOTP);
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

router.post("/change-password", auth, changePassword);
router.post("/reset-password-token", resetPasswordToken);
router.post("/reset-password", resetPassword);

router.get("/me", auth, getUserDetails);

router.patch("/updateProfile", auth, updateProfile);
router.delete("/deleteAccount", auth, deleteAccount);

// ==========================================
// CATEGORIES
// ==========================================

router.post("/createCategory", auth, isAdmin, createCategory);

router.get("/getAllCategories", getAllCategories);

router.patch("/updateCategory", auth, isAdmin, updateCategory);

router.delete("/deleteCategory/:categoryId", auth, isAdmin, deleteCategory);

// ==========================================
// COURSES
// ==========================================

// Public
router.get("/getAllCourses", getAllCourses);
router.get("/courses/:courseId", getPublicCourseDetails);

// Instructor
router.post("/createCourse", auth, isInstructor, createCourse);
router.patch("/updateCourse", auth, isInstructor, updateCourse);
router.post("/deleteCourse", auth, isInstructor, deleteCourse);
router.get("/getInstructorCourses", auth, isInstructor, getInstructorCourses);
router.patch("/publishCourse", auth, isInstructor, publishCourse);
router.get("/getCourseDetails/:courseId", auth, isInstructor, getCourseDetails);

// Student
router.get("/getStudentCourses", auth, isStudent, getStudentCourses);

// ==========================================
// SECTIONS AND SUBSECTIONS
// ==========================================

router.post("/createSection", auth, isInstructor, createSection);
router.patch("/updateSection", auth, isInstructor, updateSection);
router.delete("/deleteSection", auth, isInstructor, deleteSection);

router.post("/createSubSection", auth, isInstructor, createSubSection);
router.patch("/updateSubSection", auth, isInstructor, updateSubSection);
router.delete("/deleteSubSection", auth, isInstructor, deleteSubSection);

// ==========================================
// PAYMENTS
// ==========================================

router.post("/capture-payment", auth, isStudent, capturePayment);
router.post("/verify-payment", auth, isStudent, verifyPayment);

router.get("/getInstructorEarnings", auth, isInstructor, getInstructorEarnings);

// ==========================================
// RATINGS AND REVIEWS
// ==========================================
// Public course review APIs
router.get("/courses/:courseId/reviews", getCourseReviews);

router.get("/courses/:courseId/review-stats", getCourseRatingStats);

// Student review APIs
router.get(
  "/courses/:courseId/my-review",
  auth,
  isStudent,
  getStudentCourseReview,
);

router.post(
  "/courses/:courseId/reviews",
  auth,
  isStudent,
  createRatingAndReview,
);

router.patch("/reviews/:reviewId", auth, isStudent, updateRatingAndReview);

router.delete("/reviews/:reviewId", auth, isStudent, deleteRatingAndReview);

// ==========================================
// COURSE PROGRESS
// ==========================================

router.get(
  "/getEnrolledCourseDetails/:courseId",
  auth,
  isStudent,
  getEnrolledCourseDetails,
);

router.post("/updateCourseProgress", auth, isStudent, updateCourseProgress);

router.get("/getCourseProgress/:courseId", auth, isStudent, getCourseProgress);

router.patch("/toggleCourseProgress", auth, isStudent, toggleCourseProgress);

// ==========================================
// NOTIFICATIONS
// ==========================================

// Available to authenticated students and instructors

router.get("/notifications", auth, getNotifications);

router.get("/notifications/unread-count", auth, getUnreadNotificationCount);

router.patch("/notifications/read-all", auth, markAllNotificationsAsRead);

router.patch(
  "/notifications/:notificationId/read",
  auth,
  markNotificationAsRead,
);

router.delete("/notifications/:notificationId", auth, deleteNotification);

// Admin
router.get("/admin/dashboard-stats", auth, isAdmin, getAdminDashboardStats);
router.get("/admin/users", auth, isAdmin, getAdminUsers);
router.get("/admin/courses", auth, isAdmin, getAdminCourses);
router.patch("/admin/courses/toggle-status", auth, isAdmin, adminToggleCourseStatus);
router.delete("/admin/courses", auth, isAdmin, adminDeleteCourse);
router.get("/admin/payments", auth, isAdmin, getAdminPayments);
router.get("/admin/reviews", auth, isAdmin, getAdminReviews);
router.delete("/admin/reviews", auth, isAdmin, adminDeleteReview);

export default router;
