import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  GraduationCap,
  PlayCircle,
  Users,
  CheckCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { getPublicCourseDetails } from "../services/courseService.js";
import CourseReviews from "../components/course/CourseReviews.jsx";

const CourseDetails = () => {
  const { courseId } = useParams();

  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setLoading(true);

        const response = await getPublicCourseDetails(courseId);

        setCourse(response.data);
      } catch (error) {
        console.error("Failed to fetch course details:", error);
        toast.error(
          error.response?.data?.message || "Unable to load course details."
        );
        setCourse(null);
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchCourseDetails();
    }
  }, [courseId]);

  const getInstructorName = (instructor) => {
    if (!instructor) return "SkillBridge Instructor";

    return (
      `${instructor.firstName || ""} ${
        instructor.lastName || ""
      }`.trim() || "SkillBridge Instructor"
    );
  };

  const getCategoryName = (category) => {
    const item = Array.isArray(category) ? category[0] : category;

    if (!item) return "General";

    if (typeof item === "string") return item;

    return item.name || item.categoryName || item.title || "General";
  };

  const getTotalLessons = () => {
    return (
      course?.courseContent?.reduce(
        (total, section) =>
          total + (section.subSection?.length || 0),
        0
      ) || 0
    );
  };

  const getTotalDuration = () => {
    const totalSeconds =
      course?.courseContent?.reduce((total, section) => {
        const sectionDuration =
          section.subSection?.reduce(
            (subTotal, subsection) =>
              subTotal + Number(subsection.timeDuration || 0),
            0
          ) || 0;

        return total + sectionDuration;
      }, 0) || 0;

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    if (hours > 0 && minutes > 0) {
      return `${hours}h ${minutes}m`;
    }

    if (hours > 0) return `${hours}h`;

    return `${minutes}m`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F1D]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-yellow-400/20 border-t-yellow-400" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080F1D] px-5 text-center text-white">
        <BookOpen size={55} className="text-slate-500" />

        <h2 className="mt-5 text-2xl font-bold">
          Course Not Found
        </h2>

        <p className="mt-3 text-slate-400">
          This course may have been removed or is no longer available.
        </p>

        <Link
          to="/catalog"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300"
        >
          <ArrowLeft size={18} />
          Back to Courses
        </Link>
      </div>
    );
  }

  const isStudent = user?.accountType === "student";

  const instructorName = getInstructorName(course.instructor);

  return (
    <div className="min-h-screen bg-[#080F1D] text-white">
      {/* Course Hero */}
      <section className="border-b border-white/10 bg-[#111A2E]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
          <Link
            to="/catalog"
            className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-yellow-400"
          >
            <ArrowLeft size={17} />
            Back to Courses
          </Link>

          <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
            {/* Course Information */}
            <div>
              <span className="inline-block rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-xs font-semibold text-yellow-400">
                {getCategoryName(course.category)}
              </span>

              <h1 className="mt-6 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
                {course.courseName}
              </h1>

              <p className="mt-5 max-w-3xl text-base leading-8 text-slate-400">
                {course.courseDescription}
              </p>

              {/* Instructor */}
              <div className="mt-7 flex items-center gap-3">
                {course.instructor?.image ? (
                  <img
                    src={course.instructor.image}
                    alt={instructorName}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400/10 text-lg font-bold text-yellow-400">
                    {instructorName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div>
                  <p className="text-xs text-slate-500">
                    Created by
                  </p>
                  <p className="font-semibold text-white">
                    {instructorName}
                  </p>
                </div>
              </div>

              {/* Course Stats */}
              <div className="mt-8 flex flex-wrap gap-x-7 gap-y-4 text-sm text-slate-400">
                <span className="flex items-center gap-2">
                  <BookOpen size={17} className="text-yellow-400" />
                  {getTotalLessons()} Lessons
                </span>

                <span className="flex items-center gap-2">
                  <Clock size={17} className="text-yellow-400" />
                  {getTotalDuration()}
                </span>

                <span className="flex items-center gap-2">
                  <Users size={17} className="text-yellow-400" />
                  {course.studentEnrolled?.length || 0} Students
                </span>
              </div>
            </div>

            {/* Course Purchase Card */}
            <div className="h-fit overflow-hidden rounded-2xl border border-white/10 bg-[#080F1D]">
              {course.thumbnail ? (
                <img
                  src={course.thumbnail}
                  alt={course.courseName}
                  className="h-52 w-full object-cover"
                />
              ) : (
                <div className="flex h-52 items-center justify-center bg-[#14243B]">
                  <GraduationCap
                    size={65}
                    className="text-yellow-400/50"
                  />
                </div>
              )}

              <div className="p-6">
                <p className="text-sm text-slate-400">
                  Course Price
                </p>

                <p className="mt-2 text-3xl font-bold text-yellow-400">
                  {Number(course.price) === 0
                    ? "Free"
                    : `₹${Number(course.price).toLocaleString("en-IN")}`}
                </p>

                <div className="mt-6 space-y-3">
                  <p className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle size={17} className="text-yellow-400" />
                    Lifetime access
                  </p>

                  <p className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle size={17} className="text-yellow-400" />
                    Learn at your own pace
                  </p>

                  <p className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle size={17} className="text-yellow-400" />
                    Access course materials
                  </p>
                </div>

                {!isAuthenticated ? (
                  <Link
                    to="/login"
                    className="mt-7 flex w-full items-center justify-center rounded-xl bg-yellow-400 px-5 py-3.5 font-bold text-slate-950 transition hover:bg-yellow-300"
                  >
                    Login to Enroll
                  </Link>
                ) : isStudent ? (
                  <Link
                    to="/student/courses"
                    className="mt-7 flex w-full items-center justify-center rounded-xl bg-yellow-400 px-5 py-3.5 font-bold text-slate-950 transition hover:bg-yellow-300"
                  >
                    Browse My Courses
                  </Link>
                ) : (
                  <p className="mt-7 rounded-xl border border-white/10 px-4 py-3 text-center text-sm text-slate-400">
                    Course enrollment is available for students.
                  </p>
                )}

                <p className="mt-4 text-center text-xs text-slate-500">
                  Start learning and build your skills.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Curriculum */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-yellow-400">
            Course Content
          </p>

          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            What You'll Learn
          </h2>

          <p className="mt-3 text-sm text-slate-400">
            Explore the sections and lessons included in this course.
          </p>

          <div className="mt-8 space-y-4">
            {course.courseContent?.length > 0 ? (
              course.courseContent.map((section, index) => (
                <div
                  key={section._id || index}
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#111A2E]"
                >
                  <div className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="font-semibold text-white">
                      {index + 1}. {section.sectionName}
                    </h3>

                    <span className="text-xs text-slate-400">
                      {section.subSection?.length || 0} Lessons
                    </span>
                  </div>

                  {section.subSection?.length > 0 && (
                    <div className="border-t border-white/10 px-5 py-3">
                      {section.subSection.map((subSection, lessonIndex) => (
                        <div
                          key={subSection._id || lessonIndex}
                          className="flex items-center justify-between gap-4 py-3 text-sm"
                        >
                          <div className="flex items-center gap-3">
                            <PlayCircle
                              size={17}
                              className="shrink-0 text-yellow-400"
                            />

                            <span className="text-slate-300">
                              {subSection.title ||
                                `Lesson ${lessonIndex + 1}`}
                            </span>
                          </div>

                          <span className="shrink-0 text-xs text-slate-500">
                            {subSection.timeDuration
                              ? `${Math.ceil(
                                  Number(subSection.timeDuration) / 60
                                )} min`
                              : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#111A2E] p-8 text-center text-slate-400">
                Course curriculum is not available yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Reviews and Ratings */}
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <CourseReviews
          courseId={courseId}
          isAuthenticated={isAuthenticated}
          isStudent={isStudent}
          currentUserId={user?._id}
        />
      </section>
    </div>
  );
};

export default CourseDetails;