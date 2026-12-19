import mongoose from "mongoose";
import { User } from "../models/user.js";
import { Course } from "../models/course.js";
import { RatingAndReview } from "../models/ratingAndReviews.js";
import { withTransaction } from "../utils/withTransaction.js";

const MAX_REVIEW_LENGTH = 500;

const isValidObjectId = (id) =>
  typeof id === "string" && mongoose.isValidObjectId(id);

// ==========================================
// CREATE RATING AND REVIEW
// ==========================================

export const createRatingAndReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { rating, review } = req.body;
    const userId = req.user.id;

    if (!isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "A valid course ID is required",
      });
    }

    if (
      typeof rating !== "number" ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5",
      });
    }

    if (
      typeof review !== "string" ||
      !review.trim() ||
      review.trim().length > MAX_REVIEW_LENGTH
    ) {
      return res.status(400).json({
        success: false,
        message: "Review is required and cannot exceed 500 characters",
      });
    }

    const userExists = await User.exists({ _id: userId });

    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isEnrolled = await Course.exists({
      _id: courseId,
      studentEnrolled: userId,
    });

    if (!isEnrolled) {
      return res.status(403).json({
        success: false,
        message: "You must be enrolled in this course to review it",
      });
    }

    await withTransaction(async (session) => {
      const existingReview = await RatingAndReview.findOne({
        user: userId,
        course: courseId,
      }).session(session);

      if (existingReview) {
        const error = new Error("You have already reviewed this course");
        error.statusCode = 409;
        throw error;
      }

      const [newReview] = await RatingAndReview.create(
        [
          {
            user: userId,
            course: courseId,
            rating,
            review: review.trim(),
          },
        ],
        { session }
      );

      await Course.updateOne(
        { _id: courseId },
        {
          $push: {
            ratingAndReviews: newReview._id,
          },
        },
        { session }
      );
    });

    return res.status(201).json({
      success: true,
      message: "Rating and review created successfully",
    });
  } catch (error) {
    console.error("Create rating and review error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this course",
      });
    }

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to create rating and review",
    });
  }
};

// ==========================================
// GET COURSE REVIEWS (PAGINATION)
// ==========================================

export const getCourseReviews = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "A valid course ID is required",
      });
    }

    const courseExists = await Course.exists({ _id: courseId });

    if (!courseExists) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      20,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const [reviews, totalReviews] = await Promise.all([
      RatingAndReview.find({ course: courseId })
        .populate("user", "firstName lastName image")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      RatingAndReview.countDocuments({ course: courseId }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Course reviews fetched successfully",
      data: {
        reviews,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalReviews / limit),
          totalReviews,
          limit,
          hasNextPage: page * limit < totalReviews,
          hasPreviousPage: page > 1,
        },
      },
    });
  } catch (error) {
    console.error("Get course reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch course reviews",
    });
  }
};

// ==========================================
// GET COURSE RATING STATISTICS
// ==========================================

export const getCourseRatingStats = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "A valid course ID is required",
      });
    }

    const courseExists = await Course.exists({ _id: courseId });

    if (!courseExists) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const ratingGroups = await RatingAndReview.aggregate([
      {
        $match: {
          course: new mongoose.Types.ObjectId(courseId),
        },
      },
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
    ]);

    const ratingDistribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let totalReviews = 0;
    let totalRating = 0;

    ratingGroups.forEach((group) => {
      ratingDistribution[group._id] = group.count;
      totalReviews += group.count;
      totalRating += group._id * group.count;
    });

    const averageRating =
      totalReviews > 0
        ? Number((totalRating / totalReviews).toFixed(1))
        : 0;

    return res.status(200).json({
      success: true,
      message: "Course rating statistics fetched successfully",
      data: {
        averageRating,
        totalReviews,
        ratingDistribution,
      },
    });
  } catch (error) {
    console.error("Get course rating stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch course rating statistics",
    });
  }
};

// ==========================================
// GET LOGGED-IN STUDENT'S REVIEW
// ==========================================

export const getStudentCourseReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    if (!isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "A valid course ID is required",
      });
    }

    const courseExists = await Course.exists({ _id: courseId });

    if (!courseExists) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const review = await RatingAndReview.findOne({
      course: courseId,
      user: userId,
    }).lean();

    return res.status(200).json({
      success: true,
      message: review
        ? "Your review fetched successfully"
        : "You have not reviewed this course yet",
      data: review,
    });
  } catch (error) {
    console.error("Get student course review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your review",
    });
  }
};

// ==========================================
// UPDATE RATING AND REVIEW
// ==========================================

export const updateRatingAndReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, review } = req.body;
    const userId = req.user.id;

    if (!isValidObjectId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "A valid review ID is required",
      });
    }

    if (rating === undefined && review === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide a rating or review to update",
      });
    }

    if (
      rating !== undefined &&
      (typeof rating !== "number" ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5",
      });
    }

    if (
      review !== undefined &&
      (typeof review !== "string" ||
        !review.trim() ||
        review.trim().length > MAX_REVIEW_LENGTH)
    ) {
      return res.status(400).json({
        success: false,
        message: "Review must contain 1–500 characters",
      });
    }

    const existingReview = await RatingAndReview.findById(reviewId);

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: "Rating and review not found",
      });
    }

    if (existingReview.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this review",
      });
    }

    if (rating !== undefined) {
      existingReview.rating = rating;
    }

    if (review !== undefined) {
      existingReview.review = review.trim();
    }

    await existingReview.save();

    return res.status(200).json({
      success: true,
      message: "Rating and review updated successfully",
      data: existingReview,
    });
  } catch (error) {
    console.error("Update rating and review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update rating and review",
    });
  }
};

// ==========================================
// DELETE RATING AND REVIEW
// ==========================================

export const deleteRatingAndReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id;

    if (!isValidObjectId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "A valid review ID is required",
      });
    }

    const existingReview = await RatingAndReview.findById(reviewId);

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: "Rating and review not found",
      });
    }

    if (existingReview.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this review",
      });
    }

    const courseId = existingReview.course;

    await withTransaction(async (session) => {
      const review = await RatingAndReview.findOne({
        _id: reviewId,
        user: userId,
      }).session(session);

      if (!review) {
        const error = new Error("Rating and review not found");
        error.statusCode = 404;
        throw error;
      }

      await RatingAndReview.deleteOne(
        { _id: reviewId, user: userId },
        { session }
      );

      await Course.updateOne(
        { _id: courseId },
        {
          $pull: {
            ratingAndReviews: review._id,
          },
        },
        { session }
      );
    });

    return res.status(200).json({
      success: true,
      message: "Rating and review deleted successfully",
    });
  } catch (error) {
    console.error("Delete rating and review error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to delete rating and review",
    });
  }
};