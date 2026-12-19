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
  Sparkles,
  Target,
  Laptop,
  TrendingUp,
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

    if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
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
    <div className="min-h-screen overflow-x-hidden bg-[#080F1D] text-white">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#111A2E]">

        {/* Background Decoration */}
        <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-yellow-400/5 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">

          {/* Back Button */}
          <Link
            to="/catalog"
            className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-yellow-400 sm:mb-9"
          >
            <ArrowLeft size={17} />
            Back to Courses
          </Link>

          <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">

            {/* COURSE INFORMATION */}
            <div className="min-w-0 flex flex-col">

              {/* Category */}
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-yellow-400 sm:px-4 sm:text-xs">
                  <Sparkles size={14} />
                  {getCategoryName(course.category)}
                </span>
              </div>

              {/* Title */}
              <h1 className="mt-5 break-words text-3xl font-extrabold leading-tight tracking-tight text-white sm:mt-6 sm:text-4xl md:text-5xl lg:text-6xl">
                {course.courseName}

                <span className="mt-2 block text-yellow-400">
                  Learn. Build. Grow.
                </span>
              </h1>

              {/* Description */}
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:mt-5 sm:text-base sm:leading-8">
                {course.courseDescription}
              </p>

              {/* FEATURES */}
              <div className="mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3">

                {/* Feature 1 */}
                <div className="rounded-xl border border-white/10 bg-[#080F1D]/70 p-3 transition hover:border-yellow-400/40 sm:p-4">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-400/10 text-yellow-400 sm:mb-3 sm:h-10 sm:w-10">
                    <Target size={19} />
                  </div>

                  <h3 className="text-xs font-semibold text-white sm:text-sm">
                    Focused Learning
                  </h3>

                  <p className="mt-1 text-[10px] leading-4 text-slate-400 sm:text-xs sm:leading-5">
                    Learn concepts step by step.
                  </p>
                </div>

                {/* Feature 2 */}
                <div className="rounded-xl border border-white/10 bg-[#080F1D]/70 p-3 transition hover:border-yellow-400/40 sm:p-4">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-400/10 text-yellow-400 sm:mb-3 sm:h-10 sm:w-10">
                    <Laptop size={19} />
                  </div>

                  <h3 className="text-xs font-semibold text-white sm:text-sm">
                    Practical Skills
                  </h3>

                  <p className="mt-1 text-[10px] leading-4 text-slate-400 sm:text-xs sm:leading-5">
                    Strengthen your knowledge.
                  </p>
                </div>

                {/* Feature 3 */}
                <div className="col-span-2 rounded-xl border border-white/10 bg-[#080F1D]/70 p-3 transition hover:border-yellow-400/40 sm:col-span-1 sm:p-4">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-400/10 text-yellow-400 sm:mb-3 sm:h-10 sm:w-10">
                    <TrendingUp size={19} />
                  </div>

                  <h3 className="text-xs font-semibold text-white sm:text-sm">
                    Grow Your Skills
                  </h3>

                  <p className="mt-1 text-[10px] leading-4 text-slate-400 sm:text-xs sm:leading-5">
                    Take the next step in your journey.
                  </p>
                </div>

              </div>

              {/* INSTRUCTOR */}
              <div className="mt-7 flex min-w-0 items-center gap-3 border-t border-white/10 pt-6 sm:mt-8 sm:gap-4">

                {course.instructor?.image ? (
                  <img
                    src={course.instructor.image}
                    alt={instructorName}
                    className="h-12 w-12 shrink-0 rounded-full border-2 border-yellow-400/30 object-cover sm:h-14 sm:w-14"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-yellow-400/10 text-lg font-bold text-yellow-400 sm:h-14 sm:w-14 sm:text-xl">
                    {instructorName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 sm:text-xs">
                    Course Instructor
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-white sm:text-base">
                    {instructorName}
                  </p>

                  <p className="text-xs text-slate-400">
                    Instructor at SkillBridge
                  </p>
                </div>

              </div>

              {/* COURSE STATISTICS */}
              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-white/10 pt-6 sm:mt-7 sm:gap-5">

                {/* Lessons */}
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-yellow-400/10 sm:h-10 sm:w-10">
                    <BookOpen size={17} className="text-yellow-400" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white sm:text-base">
                      {getTotalLessons()}
                    </p>

                    <p className="text-[10px] text-slate-500 sm:text-xs">
                      Lessons
                    </p>
                  </div>
                </div>

                {/* Duration */}
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-yellow-400/10 sm:h-10 sm:w-10">
                    <Clock size={17} className="text-yellow-400" />
                  </div>

                  <div className="min-w-0">
                    <p className="break-words text-sm font-bold text-white sm:text-base">
                      {getTotalDuration()}
                    </p>

                    <p className="text-[10px] text-slate-500 sm:text-xs">
                      Duration
                    </p>
                  </div>
                </div>

                {/* Students */}
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-yellow-400/10 sm:h-10 sm:w-10">
                    <Users size={17} className="text-yellow-400" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white sm:text-base">
                      {course.studentEnrolled?.length || 0}
                    </p>

                    <p className="text-[10px] text-slate-500 sm:text-xs">
                      Students
                    </p>
                  </div>
                </div>

              </div>

            </div>

            {/* PURCHASE CARD */}
            <div className="h-fit w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080F1D] shadow-2xl shadow-black/20">

              {course.thumbnail ? (
                <img
                  src={course.thumbnail}
                  alt={course.courseName}
                  className="h-48 w-full object-cover sm:h-56"
                />
              ) : (
                <div className="flex h-48 items-center justify-center bg-[#14243B] sm:h-56">
                  <GraduationCap
                    size={65}
                    className="text-yellow-400/50"
                  />
                </div>
              )}

              <div className="p-5 sm:p-6">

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
                    <CheckCircle size={17} className="shrink-0 text-yellow-400" />
                    Lifetime access
                  </p>

                  <p className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle size={17} className="shrink-0 text-yellow-400" />
                    Learn at your own pace
                  </p>

                  <p className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle size={17} className="shrink-0 text-yellow-400" />
                    Access course materials
                  </p>

                </div>

                {!isAuthenticated ? (
                  <Link
                    to="/login"
                    className="mt-7 flex w-full items-center justify-center rounded-xl bg-yellow-400 px-5 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-yellow-300 sm:text-base"
                  >
                    Login to Enroll
                  </Link>
                ) : isStudent ? (
                  <Link
                    to="/student/courses"
                    className="mt-7 flex w-full items-center justify-center rounded-xl bg-yellow-400 px-5 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-yellow-300 sm:text-base"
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

      {/* COURSE CURRICULUM */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">

        <div className="max-w-4xl">

          <p className="text-xs font-semibold uppercase tracking-wider text-yellow-400 sm:text-sm">
            Course Content
          </p>

          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            What You'll Learn
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            Explore the sections and lessons included in this course.
          </p>

          <div className="mt-7 space-y-3 sm:mt-8 sm:space-y-4">

            {course.courseContent?.length > 0 ? (
              course.courseContent.map((section, index) => (

                <div
                  key={section._id || index}
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#111A2E]"
                >

                  <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">

                    <h3 className="break-words text-sm font-semibold text-white sm:text-base">
                      {index + 1}. {section.sectionName}
                    </h3>

                    <span className="text-xs text-slate-400">
                      {section.subSection?.length || 0} Lessons
                    </span>

                  </div>

                  {section.subSection?.length > 0 && (

                    <div className="border-t border-white/10 px-4 py-2 sm:px-5 sm:py-3">

                      {section.subSection.map((subSection, lessonIndex) => (

                        <div
                          key={subSection._id || lessonIndex}
                          className="flex items-start justify-between gap-3 py-3 text-sm"
                        >

                          <div className="flex min-w-0 items-start gap-3">

                            <PlayCircle
                              size={17}
                              className="mt-0.5 shrink-0 text-yellow-400"
                            />

                            <span className="break-words text-slate-300">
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

              <div className="rounded-xl border border-white/10 bg-[#111A2E] p-6 text-center text-sm text-slate-400 sm:p-8">
                Course curriculum is not available yet.
              </div>

            )}

          </div>
        </div>
      </section>

      {/* REVIEWS AND RATINGS */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">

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
