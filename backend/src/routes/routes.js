import express from "express";
import {
  changePassword,
  login,
  sendOTP,
  signup,
  logout,
} from "../controllers/auth.js";
import { auth, isStudent, isInstructor, isAdmin } from "../middlewares/auth.js";
import {
  resetPassword,
  resetPasswordToken,
} from "../controllers/resetPassword.js";
import { createCategory, getAllCategories } from "../controllers/category.js";
import {
  createCourse,
  deleteCourse,
  getAllCourses,
  getInstructorCourses,
  getCourseDetails,
  updateCourse,
  publishCourse,
  getStudentCourses,
} from "../controllers/course.js";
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
import { capturePayment, verifyPayment } from "../controllers/payment.js";
import { getInstructorEarnings } from "../controllers/payment.js";
import {
  createRatingAndReview,
  deleteRatingAndReview,
  updateRatingAndReview,
} from "../controllers/ratingAndReview.js";
import { deleteAccount, updateProfile } from "../controllers/profile.js";
import { getUserDetails } from "../controllers/user.js";
import {
  getCourseProgress,
  getEnrolledCourseDetails,
  toggleCourseProgress,
  updateCourseProgress,
} from "../controllers/courseProgress.js";

const router = express.Router();

//auth
router.post("/send-otp", sendOTP);
router.post("/signup", signup);
router.post("/login", login);
router.post("/change-password", auth, changePassword);
router.post("/reset-password-token", resetPasswordToken);
router.post("/reset-password", resetPassword);
router.patch("/updateProfile", auth, updateProfile);
router.delete("/deleteAccount", auth, deleteAccount);
router.post("/logout", logout);

//category
router.post("/createCategory", auth, createCategory);
router.get("/getAllCategories", getAllCategories);

//course
router.post("/createCourse", auth, isInstructor, createCourse);
router.patch("/updateCourse", auth, isInstructor, updateCourse);
router.post("/deleteCourse", auth, isInstructor, deleteCourse);
router.get("/getAllCourses", getAllCourses);
router.get("/getInstructorCourses", auth, isInstructor, getInstructorCourses);
router.patch("/publishCourse", auth, isInstructor, publishCourse);
router.get("/getCourseDetails/:courseId", auth, isInstructor, getCourseDetails);
router.get("/getStudentCourses", auth, isStudent, getStudentCourses);

//section
router.post("/createSection", auth, isInstructor, createSection);
router.patch("/updateSection", auth, isInstructor, updateSection);
router.delete("/deleteSection", auth, isInstructor, deleteSection);

//sub-section
router.post("/createSubSection", auth, isInstructor, createSubSection);
router.patch("/updateSubSection", auth, isInstructor, updateSubSection);
router.delete("/deleteSubSection", auth, isInstructor, deleteSubSection);

//payments
router.post("/capture-payment", auth, isStudent, capturePayment);
router.post("/verify-payment", auth, isStudent, verifyPayment);

//rating and review
router.post(
  "/courses/:courseId/reviews",
  auth,
  isStudent,
  createRatingAndReview,
);
router.patch("/reviews/:reviewId", auth, isStudent, updateRatingAndReview);
router.delete("/reviews/:reviewId", auth, isStudent, deleteRatingAndReview);

//fetch user details
router.get("/me", auth, getUserDetails);

//course progress
router.get(
  "/getEnrolledCourseDetails/:courseId",
  auth,
  isStudent,
  getEnrolledCourseDetails,
);

router.post("/updateCourseProgress", auth, isStudent, updateCourseProgress);
router.get("/getCourseProgress/:courseId", auth, isStudent, getCourseProgress);
router.patch("/toggleCourseProgress", auth, isStudent, toggleCourseProgress);

router.get("/getInstructorEarnings", auth, isInstructor, getInstructorEarnings);
export default router;
