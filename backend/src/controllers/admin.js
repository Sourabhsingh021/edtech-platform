import { User } from "../models/user.js";
import { Course } from "../models/course.js";
import { Payment } from "../models/payment.js";
import { RatingAndReview } from "../models/ratingAndReviews.js";
import { Category } from "../models/category.js";
import { Section } from "../models/section.js";
import { SubSection } from "../models/subSection.js";
import { deleteFileFromCloudinary } from "../utils/fileUploader.js";
import { withTransaction } from "../utils/withTransaction.js";
import mongoose from "mongoose";

// ==========================================
// REUSABLE VALIDATION HELPERS
// ==========================================

const getPagination = (page, limit) => {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (
    !Number.isInteger(parsedPage) ||
    parsedPage < 1 ||
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1
  ) {
    return null;
  }

  const pageSize = Math.min(parsedLimit, 50);

  return {
    currentPage: parsedPage,
    pageSize,
    skip: (parsedPage - 1) * pageSize,
  };
};

// ==========================================
// 1. GET ADMIN DASHBOARD STATISTICS
// ==========================================

export const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalInstructors,
      totalCourses,
      totalRevenueResult,
      recentPayments,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments({ accountType: "student" }),

      User.countDocuments({ accountType: "instructor" }),

      Course.countDocuments(),

      Payment.aggregate([
        { $match: { status: "Paid" } },
        { $unwind: "$items" },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$items.price" },
          },
        },
      ]),

      Payment.find({ status: "Paid" })
        .sort({ paidAt: -1 })
        .limit(5)
        .populate("student", "firstName lastName email image")
        .populate("items.course", "courseName")
        .lean(),

      User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("firstName lastName email accountType image createdAt")
        .lean(),
    ]);

    const totalRevenue = totalRevenueResult[0]?.totalRevenue || 0;

    const activities = [];

    for (const payment of recentPayments) {
      const studentName = payment.student
        ? `${payment.student.firstName} ${payment.student.lastName}`
        : "A student";

      const courseName =
        payment.items?.[0]?.course?.courseName || "a course";

      activities.push({
        type: "enrollment",
        message: `${studentName} enrolled in ${courseName}`,
        timestamp: payment.paidAt || payment.createdAt,
        image: payment.student?.image || null,
      });
    }

    for (const user of recentUsers) {
      activities.push({
        type: "signup",
        message: `${user.firstName} ${user.lastName} joined as ${user.accountType}`,
        timestamp: user.createdAt,
        image: user.image || null,
      });
    }

    activities.sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );

    const recentActivity = activities.slice(0, 8);

    return res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalInstructors,
        totalCourses,
        totalRevenue,
        recentActivity,
      },
    });
  } catch (error) {
    console.error("Admin dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
    });
  }
};

// ==========================================
// 2. GET ALL USERS
// SEARCH + FILTER + PAGINATION
// ==========================================

export const getAdminUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      role = "all",
    } = req.query;

    const pagination = getPagination(page, limit);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const { currentPage, pageSize, skip } = pagination;

    const filter = {};

    if (role !== "all") {
      if (!["student", "instructor", "admin"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid account type",
        });
      }

      filter.accountType = role;
    }

    if (typeof search === "string" && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { firstName: { $regex: escapedSearch, $options: "i" } },
        { lastName: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select(
          "firstName lastName email accountType image createdAt isBlocked"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage,
          totalPages: Math.ceil(totalUsers / pageSize),
          totalUsers,
          pageSize,
        },
      },
    });
  } catch (error) {
    console.error("Admin users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};

// ==========================================
// 3. GET ALL COURSES
// ADMIN
// ==========================================

export const getAdminCourses = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      status = "all",
    } = req.query;

    const pagination = getPagination(page, limit);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const { currentPage, pageSize, skip } = pagination;

    const filter = {};

    if (status !== "all") {
      if (!["Draft", "Published"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status value",
        });
      }

      filter.status = status;
    }

    if (typeof search === "string" && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.courseName = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    const [courses, totalCourses] = await Promise.all([
      Course.find(filter)
        .select(
          "courseName thumbnail price status createdAt studentEnrolled instructor category"
        )
        .populate("instructor", "firstName lastName email image")
        .populate("category", "categoryName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),

      Course.countDocuments(filter),
    ]);

    const coursesWithStats = courses.map((course) => ({
      ...course,
      enrollmentCount: course.studentEnrolled?.length || 0,
      studentEnrolled: undefined,
    }));

    return res.status(200).json({
      success: true,
      data: {
        courses: coursesWithStats,
        pagination: {
          currentPage,
          totalPages: Math.ceil(totalCourses / pageSize),
          totalCourses,
          pageSize,
        },
      },
    });
  } catch (error) {
    console.error("Admin get courses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch courses",
    });
  }
};

// ==========================================
// 4. ADMIN PUBLISH / UNPUBLISH COURSE
// ==========================================

export const adminToggleCourseStatus = async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!mongoose.isObjectIdOrHexString(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Valid course ID is required",
      });
    }

    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: { path: "subSection" },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.status === "Draft") {
      if (!course.courseContent.length) {
        return res.status(400).json({
          success: false,
          message: "Cannot publish a course with no sections",
        });
      }

      const hasLessons = course.courseContent.some(
        (section) => section.subSection.length > 0
      );

      if (!hasLessons) {
        return res.status(400).json({
          success: false,
          message: "Cannot publish a course with no lessons",
        });
      }
    }

    course.status =
      course.status === "Published" ? "Draft" : "Published";

    await course.save();

    return res.status(200).json({
      success: true,
      message: `Course ${
        course.status === "Published" ? "published" : "unpublished"
      } successfully`,
      data: {
        status: course.status,
      },
    });
  } catch (error) {
    console.error("Admin toggle course status error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update course status",
    });
  }
};

// ==========================================
// 5. ADMIN DELETE COURSE
// ==========================================

export const adminDeleteCourse = async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!mongoose.isObjectIdOrHexString(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Valid course ID is required",
      });
    }

    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: { path: "subSection" },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const sections = course.courseContent || [];

    const subSections = sections.flatMap(
      (section) => section.subSection || []
    );

    const sectionIds = sections.map((section) => section._id);

    const subSectionIds = subSections.map(
      (subSection) => subSection._id
    );

    const assetDeletionTasks = [];

    for (const subSection of subSections) {
      if (subSection.videoPublicId) {
        assetDeletionTasks.push({
          publicId: subSection.videoPublicId,
          resourceType: "video",
        });
      }

      if (subSection.pdfPublicId) {
        assetDeletionTasks.push({
          publicId: subSection.pdfPublicId,
          resourceType: "raw",
        });
      }
    }

    if (course.thumbnailPublicId) {
      assetDeletionTasks.push({
        publicId: course.thumbnailPublicId,
        resourceType: "image",
      });
    }

    await withTransaction(async (session) => {
      await SubSection.deleteMany(
        { _id: { $in: subSectionIds } },
        { session }
      );

      await Section.deleteMany(
        { _id: { $in: sectionIds } },
        { session }
      );

      // Remove from instructor's courses list
      await User.updateOne(
        { _id: course.instructor },
        { $pull: { courses: course._id } },
        { session }
      );

      // Remove from students' courses lists
      await User.updateMany(
        { courses: course._id },
        { $pull: { courses: course._id } },
        { session }
      );

      // Remove from categories
      await Category.updateMany(
        { courses: course._id },
        { $pull: { courses: course._id } },
        { session }
      );

      // Delete reviews
      await RatingAndReview.deleteMany(
        { course: course._id },
        { session }
      );

      // Delete course
      await Course.findByIdAndDelete(course._id, { session });
    });

    // Clean up Cloudinary assets after successful transaction
    const cleanupResults = await Promise.allSettled(
      assetDeletionTasks.map(({ publicId, resourceType }) =>
        deleteFileFromCloudinary(publicId, resourceType)
      )
    );

    cleanupResults.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(
          "Cloudinary cleanup failed:",
          assetDeletionTasks[index].publicId,
          result.reason
        );
      }
    });

    const cleanupFailed = cleanupResults.some(
      (result) => result.status === "rejected"
    );

    return res.status(200).json({
      success: true,
      message: cleanupFailed
        ? "Course deleted, but some uploaded assets could not be removed"
        : "Course deleted successfully",
    });
  } catch (error) {
    console.error("Admin delete course error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not delete course",
    });
  }
};

// ==========================================
// 6. GET ALL PAYMENTS
// ADMIN
// ==========================================

export const getAdminPayments = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      status = "all",
    } = req.query;

    const pagination = getPagination(page, limit);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const { currentPage, pageSize, skip } = pagination;

    const filter = {};

    if (status !== "all") {
      if (!["Pending", "Paid", "Failed", "Refunded"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status",
        });
      }

      filter.status = status;
    }

    const hasSearch =
      typeof search === "string" && search.trim().length > 0;

    let payments;
    let totalPayments;

    if (hasSearch) {
      const q = search.trim().toLowerCase();

      const allPayments = await Payment.find(filter)
        .populate("student", "firstName lastName email image")
        .populate("items.course", "courseName thumbnail")
        .sort({ createdAt: -1 })
        .lean();

      const filtered = allPayments.filter(
        (payment) =>
          payment.student?.firstName?.toLowerCase().includes(q) ||
          payment.student?.lastName?.toLowerCase().includes(q) ||
          payment.student?.email?.toLowerCase().includes(q) ||
          payment.razorpayOrderId?.toLowerCase().includes(q) ||
          payment.razorpayPaymentId?.toLowerCase().includes(q)
      );

      totalPayments = filtered.length;

      payments = filtered.slice(skip, skip + pageSize);
    } else {
      [payments, totalPayments] = await Promise.all([
        Payment.find(filter)
          .populate("student", "firstName lastName email image")
          .populate("items.course", "courseName thumbnail")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(pageSize)
          .lean(),

        Payment.countDocuments(filter),
      ]);
    }

    const revenueSummary = await Payment.aggregate([
      { $match: { status: "Paid" } },
      { $unwind: "$items" },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$items.price" },
          totalTransactions: { $sum: 1 },
        },
      },
    ]);

    const summary = revenueSummary[0] || {
      totalRevenue: 0,
      totalTransactions: 0,
    };

    return res.status(200).json({
      success: true,
      data: {
        payments,
        pagination: {
          currentPage,
          totalPages: Math.max(
            1,
            Math.ceil(totalPayments / pageSize)
          ),
          totalPayments,
          pageSize,
        },
        summary: {
          totalRevenue: summary.totalRevenue,
          totalTransactions: summary.totalTransactions,
        },
      },
    });
  } catch (error) {
    console.error("Admin payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payments",
    });
  }
};

// ==========================================
// 7. GET ALL REVIEWS
// ADMIN
// ==========================================

export const getAdminReviews = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      rating = "all",
    } = req.query;

    const pagination = getPagination(page, limit);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const { currentPage, pageSize, skip } = pagination;

    const filter = {};

    if (rating !== "all") {
      const ratingNum = Number(rating);

      if (
        !Number.isInteger(ratingNum) ||
        ratingNum < 1 ||
        ratingNum > 5
      ) {
        return res.status(400).json({
          success: false,
          message: "Rating must be between 1 and 5",
        });
      }

      filter.rating = ratingNum;
    }

    const hasSearch =
      typeof search === "string" && search.trim().length > 0;

    let reviews;
    let totalReviews;

    if (hasSearch) {
      const q = search.trim().toLowerCase();

      const allReviews = await RatingAndReview.find(filter)
        .populate("user", "firstName lastName email image")
        .populate("course", "courseName thumbnail")
        .sort({ createdAt: -1 })
        .lean();

      const filtered = allReviews.filter(
        (review) =>
          review.user?.firstName?.toLowerCase().includes(q) ||
          review.user?.lastName?.toLowerCase().includes(q) ||
          review.user?.email?.toLowerCase().includes(q) ||
          review.course?.courseName?.toLowerCase().includes(q) ||
          review.review?.toLowerCase().includes(q)
      );

      totalReviews = filtered.length;

      reviews = filtered.slice(skip, skip + pageSize);
    } else {
      [reviews, totalReviews] = await Promise.all([
        RatingAndReview.find(filter)
          .populate("user", "firstName lastName email image")
          .populate("course", "courseName thumbnail")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(pageSize)
          .lean(),

        RatingAndReview.countDocuments(filter),
      ]);
    }

    return res.status(200).json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage,
          totalPages: Math.max(
            1,
            Math.ceil(totalReviews / pageSize)
          ),
          totalReviews,
          pageSize,
        },
      },
    });
  } catch (error) {
    console.error("Admin reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
    });
  }
};

// ==========================================
// 8. ADMIN DELETE REVIEW
// ==========================================

export const adminDeleteReview = async (req, res) => {
  try {
    const { reviewId } = req.body;

    if (!mongoose.isObjectIdOrHexString(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Valid review ID is required",
      });
    }

    const review = await RatingAndReview.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    await withTransaction(async (session) => {
      await RatingAndReview.deleteOne(
        { _id: reviewId },
        { session }
      );

      await Course.updateOne(
        { _id: review.course },
        { $pull: { ratingAndReviews: review._id } },
        { session }
      );
    });

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Admin delete review error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not delete review",
    });
  }
};