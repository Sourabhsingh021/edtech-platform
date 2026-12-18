import mongoose from "mongoose";
import { Course } from "../models/course.js";
import { User } from "../models/user.js";
import { CourseProgress } from "../models/courseProgress.js";

// Helper: verify that the student is enrolled in the course
const verifyEnrollment = async (userId, courseId) => {
  return await User.findOne({
    _id: userId,
    accountType: "student",
    courses: courseId,
  });
};

// Helper: check whether a lesson belongs to a course
const verifyLessonInCourse = (course, subSectionId) => {
  return course.courseContent.some((section) =>
    section.subSection?.some(
      (lesson) => lesson._id.toString() === subSectionId,
    ),
  );
};

// Get enrolled course details
export const getEnrolledCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const student = await verifyEnrollment(userId, courseId);

    if (!student) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course",
      });
    }

    const course = await Course.findById(courseId)
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .populate({
        path: "instructor",
        select: "firstName lastName image",
      })
      .populate("category")
      .lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const progress = await CourseProgress.findOne({
      courseID: courseId,
      userID: userId,
    }).lean();

    const completedVideos = progress?.completedVideos || [];

    const totalLessons = course.courseContent.reduce(
      (total, section) => total + (section.subSection?.length || 0),
      0,
    );

    return res.status(200).json({
      success: true,
      message: "Course details fetched successfully",
      course,
      progress: {
        completedVideos,
        totalLessons,
        completedLessons: completedVideos.length,
        progressPercentage:
          totalLessons === 0
            ? 0
            : Math.round((completedVideos.length / totalLessons) * 100),
      },
    });
  } catch (error) {
    console.error("Get enrolled course details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch course details",
    });
  }
};

// Mark a lesson as completed (original endpoint)
export const updateCourseProgress = async (req, res) => {
  try {
    const { courseId, subSectionId } = req.body;
    const userId = req.user.id;

    if (
      !mongoose.isValidObjectId(courseId) ||
      !mongoose.isValidObjectId(subSectionId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid course or lesson ID",
      });
    }

    const student = await verifyEnrollment(userId, courseId);

    if (!student) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course",
      });
    }

    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (!verifyLessonInCourse(course, subSectionId)) {
      return res.status(404).json({
        success: false,
        message: "Lesson does not belong to this course",
      });
    }

    const progress = await CourseProgress.findOneAndUpdate(
      {
        courseID: courseId,
        userID: userId,
      },
      {
        $addToSet: {
          completedVideos: subSectionId,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Lesson marked as completed",
      progress,
    });
  } catch (error) {
    console.error("Update course progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update course progress",
    });
  }
};

// Toggle lesson completion (complete / incomplete)
export const toggleCourseProgress = async (req, res) => {
  try {
    const { courseId, subSectionId } = req.body;
    const userId = req.user.id;

    if (
      !mongoose.isValidObjectId(courseId) ||
      !mongoose.isValidObjectId(subSectionId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid course or lesson ID",
      });
    }

    const student = await verifyEnrollment(userId, courseId);

    if (!student) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course",
      });
    }

    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (!verifyLessonInCourse(course, subSectionId)) {
      return res.status(404).json({
        success: false,
        message: "Lesson does not belong to this course",
      });
    }

    let progress = await CourseProgress.findOne({
      courseID: courseId,
      userID: userId,
    });

    // No progress document means the lesson is not completed
    if (!progress) {
      progress = await CourseProgress.create({
        courseID: courseId,
        userID: userId,
        completedVideos: [subSectionId],
      });

      return res.status(200).json({
        success: true,
        message: "Lesson marked as completed",
        completed: true,
        progress,
      });
    }

    const alreadyCompleted = progress.completedVideos.some(
      (id) => id.toString() === subSectionId,
    );

    if (alreadyCompleted) {
      progress.completedVideos.pull(subSectionId);
    } else {
      progress.completedVideos.addToSet(subSectionId);
    }

    await progress.save();

    return res.status(200).json({
      success: true,
      message: alreadyCompleted
        ? "Lesson marked as incomplete"
        : "Lesson marked as completed",
      completed: !alreadyCompleted,
      progress,
    });
  } catch (error) {
    console.error("Toggle course progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to toggle lesson progress",
    });
  }
};

// Get student course progress
export const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const student = await verifyEnrollment(userId, courseId);

    if (!student) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course",
      });
    }

    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const progress = await CourseProgress.findOne({
      courseID: courseId,
      userID: userId,
    }).lean();

    const completedVideos = progress?.completedVideos || [];

    const totalLessons = course.courseContent.reduce(
      (total, section) => total + (section.subSection?.length || 0),
      0,
    );

    return res.status(200).json({
      success: true,
      message: "Course progress fetched successfully",
      progress: {
        completedVideos,
        totalLessons,
        completedLessons: completedVideos.length,
        progressPercentage:
          totalLessons === 0
            ? 0
            : Math.round((completedVideos.length / totalLessons) * 100),
      },
    });
  } catch (error) {
    console.error("Get course progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch course progress",
    });
  }
};