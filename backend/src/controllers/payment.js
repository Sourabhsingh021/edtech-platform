import { User } from "../models/user.js";
import { Course } from "../models/course.js";
import { Payment } from "../models/payment.js";
import { Notification } from "../models/notification.js";
import razorpay from "../config/razorpay.js";
import crypto from "node:crypto";
import mongoose from "mongoose";
import "dotenv/config";

// ==========================================
// 1. CREATE RAZORPAY ORDER
// ==========================================

export const capturePayment = async (req, res) => {
  try {
    const { courseIds, courseId } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User is not authenticated",
      });
    }

    const requestedCourseIds = courseIds || (courseId ? [courseId] : null);

    if (
      !Array.isArray(requestedCourseIds) ||
      requestedCourseIds.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one course",
      });
    }

    if (requestedCourseIds.length > 20) {
      return res.status(400).json({
        success: false,
        message: "You can purchase a maximum of 20 courses at a time",
      });
    }

    const invalidIds = requestedCourseIds.some(
      (id) =>
        typeof id !== "string" ||
        !mongoose.isObjectIdOrHexString(id)
    );

    if (invalidIds) {
      return res.status(400).json({
        success: false,
        message: "One or more course IDs are invalid",
      });
    }

    const uniqueCourseIds = [
      ...new Set(requestedCourseIds.map((id) => id.toString())),
    ];

    if (uniqueCourseIds.length !== requestedCourseIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate courses are not allowed",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.accountType !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can purchase courses",
      });
    }

    const courses = await Course.find({
      _id: { $in: uniqueCourseIds },
    });

    if (courses.length !== uniqueCourseIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more courses were not found",
      });
    }

    const courseMap = new Map(
      courses.map((course) => [course._id.toString(), course])
    );

    const orderedCourses = uniqueCourseIds.map((id) => courseMap.get(id));

    for (const course of orderedCourses) {
      if (course.status !== "Published") {
        return res.status(400).json({
          success: false,
          message: `${course.courseName} is not available for purchase`,
        });
      }

      if (course.instructor.toString() === userId.toString()) {
        return res.status(403).json({
          success: false,
          message: `You cannot purchase your own course: ${course.courseName}`,
        });
      }

      const alreadyEnrolled = user.courses?.some(
        (id) => id.toString() === course._id.toString()
      );

      const alreadyInCourse = course.studentEnrolled?.some(
        (student) => student.toString() === userId.toString()
      );

      if (alreadyEnrolled || alreadyInCourse) {
        return res.status(409).json({
          success: false,
          message: `You are already enrolled in ${course.courseName}`,
        });
      }

      if (!Number.isFinite(course.price) || course.price <= 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${course.courseName}`,
        });
      }
    }

    const totalAmount = orderedCourses.reduce(
      (total, course) => total + Math.round(course.price * 100),
      0
    );

    if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount",
      });
    }

    if (
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET
    ) {
      throw new Error("Razorpay credentials are missing");
    }

    const paymentItems = orderedCourses.map((course) => ({
      course: course._id,
      instructor: course.instructor,
      price: course.price,
    }));

    const options = {
      amount: totalAmount,
      currency: "INR",
      receipt: `receipt_${crypto.randomUUID()}`,
      notes: {
        userId: userId.toString(),
        courseCount: orderedCourses.length.toString(),
      },
    };

    const orderResponse = await razorpay.orders.create(options);

    await Payment.create({
      student: user._id,
      items: paymentItems,
      razorpayOrderId: orderResponse.id,
      amount: orderResponse.amount,
      currency: orderResponse.currency,
      status: "Pending",
    });

    return res.status(200).json({
      success: true,
      message: "Razorpay order created successfully",
      key: process.env.RAZORPAY_KEY_ID,

      student: {
        id: user._id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
      },

      courses: orderedCourses.map((course) => ({
        id: course._id,
        name: course.courseName,
        description: course.courseDescription,
        price: course.price,
      })),

      order: {
        id: orderResponse.id,
        amount: orderResponse.amount,
        currency: orderResponse.currency,
      },
    });
  } catch (error) {
    console.error("Capture payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
};

// ==========================================
// 2. VERIFY RAZORPAY PAYMENT
// ==========================================

export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User is not authenticated",
      });
    }

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment details",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.accountType !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can purchase courses",
      });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      student: userId,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      });
    }

    // ======================================
    // VERIFY RAZORPAY SIGNATURE
    // ======================================

    if (!process.env.RAZORPAY_KEY_SECRET) {
      throw new Error("Razorpay secret is missing");
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const generatedBuffer = Buffer.from(generatedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      generatedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(generatedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // ======================================
    // VERIFY ACTUAL RAZORPAY PAYMENT
    // ======================================

    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.amount !== payment.amount ||
      razorpayPayment.currency !== payment.currency ||
      razorpayPayment.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not successfully captured",
      });
    }

    // ======================================
    // HANDLE ALREADY PAID PAYMENT
    // ======================================

    if (payment.status === "Paid") {
      if (payment.razorpayPaymentId !== razorpay_payment_id) {
        return res.status(409).json({
          success: false,
          message: "Order has already been processed",
        });
      }

      await synchronizeEnrollment(payment);

      return res.status(200).json({
        success: true,
        message: "Payment already completed. Enrollment synchronized.",
        courseIds: payment.items.map((item) => item.course),
      });
    }

    if (payment.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Payment cannot be processed",
      });
    }

    // ======================================
    // UPDATE PAYMENT, ENROLL COURSES
    // AND CREATE NOTIFICATIONS
    // ======================================

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const currentPayment = await Payment.findOne({
          _id: payment._id,
          student: userId,
          status: "Pending",
        }).session(session);

        if (!currentPayment) {
          throw new Error("Payment is already being processed");
        }

        const student = await User.findById(payment.student).session(
          session
        );

        if (!student || student.accountType !== "student") {
          throw new Error("Valid student account not found");
        }

        const courseIds = payment.items.map((item) => item.course);

        const courses = await Course.find({
          _id: { $in: courseIds },
        }).session(session);

        if (courses.length !== courseIds.length) {
          throw new Error("One or more purchased courses no longer exist");
        }

        // Mark payment as paid.
        currentPayment.razorpayPaymentId = razorpay_payment_id;
        currentPayment.status = "Paid";
        currentPayment.paidAt = new Date();

        await currentPayment.save({ session });

        // Enroll student in all purchased courses.
        await User.updateOne(
          { _id: student._id },
          {
            $addToSet: {
              courses: { $each: courseIds },
            },
          },
          { session }
        );

        await Course.updateMany(
          { _id: { $in: courseIds } },
          {
            $addToSet: {
              studentEnrolled: student._id,
            },
          },
          { session }
        );

        // ======================================
        // CREATE INSTRUCTOR NOTIFICATIONS
        // ======================================

        const courseMap = new Map(
          courses.map((course) => [
            course._id.toString(),
            course,
          ])
        );

        const notificationDocs = payment.items.map((item) => {
          const course = courseMap.get(item.course.toString());

          return {
            recipient: item.instructor,
            title: "New Course Enrollment",
            message: `${student.firstName} ${student.lastName} enrolled in your course: ${course.courseName}`,
            type: "ENROLLMENT",
            link: `/instructor/course-builder/${course._id}`,
          };
        });

        await Notification.insertMany(notificationDocs, { session });
      });
    } finally {
      await session.endSession();
    }

    // ======================================
    // VERIFY DATABASE ENROLLMENT
    // ======================================

    const updatedStudent = await User.findById(payment.student)
      .select("firstName lastName courses")
      .lean();

    const courseIds = payment.items.map((item) =>
      item.course.toString()
    );

    const enrolledCourseIds = new Set(
      (updatedStudent?.courses || []).map((id) => id.toString())
    );

    const allStudentCoursesEnrolled = courseIds.every((id) =>
      enrolledCourseIds.has(id)
    );

    const updatedCourses = await Course.find({
      _id: { $in: courseIds },
    })
      .select("courseName studentEnrolled")
      .lean();

    const allCoursesEnrolled =
      updatedCourses.length === courseIds.length &&
      updatedCourses.every((course) =>
        course.studentEnrolled.some(
          (student) => student.toString() === payment.student.toString()
        )
      );

    if (!allStudentCoursesEnrolled || !allCoursesEnrolled) {
      throw new Error("Enrollment verification failed");
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified and all courses enrolled successfully",

      enrollment: {
        studentId: updatedStudent._id,
        courseIds: payment.items.map((item) => item.course),
        totalCourses: payment.items.length,
      },
    });
  } catch (error) {
    console.error("Verify payment error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Payment verification failed",
    });
  }
};

// ==========================================
// 3. SYNCHRONIZE EXISTING PAID ENROLLMENT
// ==========================================

const synchronizeEnrollment = async (payment) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const student = await User.findById(payment.student).session(
        session
      );

      if (!student || student.accountType !== "student") {
        throw new Error("Valid student account not found");
      }

      const courseIds = payment.items.map((item) => item.course);

      const courses = await Course.find({
        _id: { $in: courseIds },
      }).session(session);

      if (courses.length !== courseIds.length) {
        throw new Error("One or more purchased courses not found");
      }

      await User.updateOne(
        { _id: student._id },
        {
          $addToSet: {
            courses: { $each: courseIds },
          },
        },
        { session }
      );

      await Course.updateMany(
        { _id: { $in: courseIds } },
        {
          $addToSet: {
            studentEnrolled: student._id,
          },
        },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }
};

// ==========================================
// 4. GET INSTRUCTOR EARNINGS
// ==========================================

export const getInstructorEarnings = async (req, res) => {
  try {
    const instructorId = new mongoose.Types.ObjectId(req.user.id);

    const now = new Date();

    const sixMonthsAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 5,
      1
    );

    const result = await Payment.aggregate([
      {
        $match: {
          status: "Paid",
          paidAt: { $exists: true, $ne: null },
          "items.instructor": instructorId,
        },
      },
      {
        $unwind: "$items",
      },
      {
        $match: {
          "items.instructor": instructorId,
        },
      },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalEarnings: { $sum: "$items.price" },
                totalSales: { $sum: 1 },
              },
            },
          ],

          monthlyEarnings: [
            {
              $match: {
                paidAt: { $gte: sixMonthsAgo, $lte: now },
              },
            },
            {
              $group: {
                _id: {
                  year: { $year: "$paidAt" },
                  month: { $month: "$paidAt" },
                },
                earnings: { $sum: "$items.price" },
                sales: { $sum: 1 },
              },
            },
            {
              $sort: {
                "_id.year": 1,
                "_id.month": 1,
              },
            },
          ],
        },
      },
    ]);

    const summary = result[0]?.summary[0] || {
      totalEarnings: 0,
      totalSales: 0,
    };

    const monthlyData = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const existingMonth = result[0]?.monthlyEarnings.find(
        (item) =>
          item._id.year === year &&
          item._id.month === month
      );

      monthlyData.push({
        year,
        month,
        label: date.toLocaleString("en-IN", {
          month: "short",
          year: "numeric",
        }),
        earnings: existingMonth?.earnings || 0,
        sales: existingMonth?.sales || 0,
      });
    }

    const currentMonth = monthlyData[5];
    const previousMonth = monthlyData[4];

    return res.status(200).json({
      success: true,
      data: {
        totalEarnings: summary.totalEarnings,
        totalSales: summary.totalSales,
        currentMonthEarnings: currentMonth.earnings,
        previousMonthEarnings: previousMonth.earnings,
        monthlyEarnings: monthlyData,
      },
    });
  } catch (error) {
    console.error("Instructor earnings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch instructor earnings",
    });
  }
};