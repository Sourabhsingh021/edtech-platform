import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Loader2,
  PlayCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  getEnrolledCourseDetails,
  toggleCourseProgress,
} from "../../services/courseService";

const CourseLearning = () => {
  const { courseId } = useParams();

  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [completedVideos, setCompletedVideos] = useState([]);
  const [expandedSections, setExpandedSections] = useState({});
  const [loading, setLoading] = useState(true);
  const [markingComplete, setMarkingComplete] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);

        const response = await getEnrolledCourseDetails(courseId);

        if (!response.success) {
          throw new Error(response.message || "Unable to load course");
        }

        const fetchedCourse = response.course;
        const fetchedProgress = response.progress;

        setCourse(fetchedCourse);
        setProgress(fetchedProgress);

        setCompletedVideos(
          fetchedProgress?.completedVideos?.map((id) =>
            typeof id === "string" ? id : id._id,
          ) || [],
        );

        const firstLesson = fetchedCourse.courseContent?.find(
          (section) => section.subSection?.length > 0,
        )?.subSection?.[0];

        setSelectedLesson(firstLesson || null);

        const initialExpanded = {};

        fetchedCourse.courseContent?.forEach((section, index) => {
          initialExpanded[section._id] = index === 0;
        });

        setExpandedSections(initialExpanded);
      } catch (error) {
        console.error("Course fetch error:", error);

        toast.error(
          error.response?.data?.message ||
            error.message ||
            "Unable to load course",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  const lessons = useMemo(() => {
    if (!course?.courseContent) return [];

    return course.courseContent.flatMap((section) =>
      (section.subSection || []).map((lesson) => ({
        ...lesson,
        sectionId: section._id,
        sectionName: section.sectionName,
      })),
    );
  }, [course]);

  const selectedLessonIndex = lessons.findIndex(
    (lesson) => lesson._id === selectedLesson?._id,
  );

  const isCompleted = (lessonId) =>
    completedVideos.includes(lessonId);

  const toggleSection = (sectionId) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  // Toggle lesson completion
  const handleMarkComplete = async () => {
    if (!selectedLesson || markingComplete) return;

    try {
      setMarkingComplete(true);

      const response = await toggleCourseProgress(
        courseId,
        selectedLesson._id,
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to update progress");
      }

      const completed = response.completed;
      const lessonId = selectedLesson._id;

      setCompletedVideos((prev) =>
        completed
          ? [...prev, lessonId]
          : prev.filter((id) => id !== lessonId),
      );

      const completedCount = completed
        ? completedVideos.length + 1
        : completedVideos.length - 1;

      const totalLessons = lessons.length;

      setProgress((prev) => ({
        ...prev,
        completedVideos: completed
          ? [...(prev?.completedVideos || []), lessonId]
          : (prev?.completedVideos || []).filter(
              (id) => (typeof id === "string" ? id : id._id) !== lessonId,
            ),
        completedLessons: completedCount,
        totalLessons,
        progressPercentage:
          totalLessons === 0
            ? 0
            : Math.round((completedCount / totalLessons) * 100),
      }));

      toast.success(response.message);
    } catch (error) {
      console.error("Progress update error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to update progress",
      );
    } finally {
      setMarkingComplete(false);
    }
  };

  const goToLesson = (index) => {
    if (index < 0 || index >= lessons.length) return;

    const lesson = lessons[index];

    setSelectedLesson(lesson);

    setExpandedSections((prev) => ({
      ...prev,
      [lesson.sectionId]: true,
    }));

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-yellow-400" size={38} />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold">Unable to load course</h2>

        <p className="mt-2 text-slate-400">
          Check your enrollment or try again.
        </p>

        <Link
          to="/student/dashboard"
          className="mt-6 rounded-xl bg-yellow-400 px-5 py-3 font-semibold text-slate-950"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link
        to="/student/dashboard"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-yellow-400"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      {/* Course heading */}
      <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5 sm:p-7">
        <p className="text-sm font-medium text-yellow-400">
          MY LEARNING
        </p>

        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
          {course.courseName}
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          {course.courseDescription}
        </p>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-slate-400">Your progress</span>

            <span className="font-semibold text-yellow-400">
              {progress?.progressPercentage || 0}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-yellow-400 transition-all duration-500"
              style={{
                width: `${progress?.progressPercentage || 0}%`,
              }}
            />
          </div>

          <p className="mt-2 text-xs text-slate-500">
            {progress?.completedLessons || 0} of{" "}
            {progress?.totalLessons ?? lessons.length} lessons completed
          </p>
        </div>
      </div>

      {lessons.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-8 text-center">
          <PlayCircle className="mx-auto text-slate-500" size={40} />

          <h2 className="mt-4 text-xl font-semibold">
            No lessons available
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            The instructor hasn't added lessons to this course yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Main lesson area */}
          <div className="space-y-5 xl:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E]">
              <div className="aspect-video bg-black">
                {selectedLesson?.videoURL ? (
                  <video
                    key={selectedLesson._id}
                    src={selectedLesson.videoURL}
                    controls
                    controlsList="nodownload"
                    className="h-full w-full"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <PlayCircle size={54} className="text-slate-600" />

                    <p className="mt-3 text-sm text-slate-400">
                      No video available for this lesson
                    </p>
                  </div>
                )}
              </div>

              <div className="p-5 sm:p-7">
                <p className="text-xs font-medium text-yellow-400">
                  {selectedLesson?.sectionName ||
                    course.courseContent?.find((section) =>
                      section.subSection?.some(
                        (lesson) => lesson._id === selectedLesson?._id,
                      ),
                    )?.sectionName}
                </p>

                <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                  {selectedLesson?.title}
                </h2>

                <div className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                  <Clock size={16} />
                  {selectedLesson?.timeDuration || "Duration unavailable"}
                </div>

                {selectedLesson?.description && (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <h3 className="font-semibold">About this lesson</h3>

                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-400">
                      {selectedLesson.description}
                    </p>
                  </div>
                )}

                {selectedLesson?.pdfURL && (
                  <a
                    href={selectedLesson.pdfURL}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-yellow-400 transition hover:bg-white/5"
                  >
                    <FileText size={18} />
                    Download lesson material
                  </a>
                )}

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => goToLesson(selectedLessonIndex - 1)}
                    disabled={selectedLessonIndex <= 0}
                    className="rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous lesson
                  </button>

                  {/* Completion toggle button */}
                  <button
                    type="button"
                    onClick={handleMarkComplete}
                    disabled={markingComplete}
                    className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {markingComplete ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={17} />
                    )}

                    {isCompleted(selectedLesson?._id)
                      ? "Mark as incomplete"
                      : "Mark as completed"}
                  </button>

                  <button
                    type="button"
                    onClick={() => goToLesson(selectedLessonIndex + 1)}
                    disabled={selectedLessonIndex >= lessons.length - 1}
                    className="rounded-xl bg-slate-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next lesson
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Course content sidebar */}
          <aside className="h-fit overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E]">
            <div className="border-b border-white/10 p-5">
              <h2 className="text-lg font-bold">Course content</h2>

              <p className="mt-1 text-xs text-slate-400">
                {lessons.length} lessons
              </p>
            </div>

            <div className="max-h-187.5 overflow-y-auto">
              {course.courseContent?.map((section, index) => {
                const sectionLessons = section.subSection || [];
                const expanded = expandedSections[section._id];

                const sectionCompleted = sectionLessons.filter((lesson) =>
                  isCompleted(lesson._id),
                ).length;

                return (
                  <div
                    key={section._id}
                    className="border-b border-white/10 last:border-0"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSection(section._id)}
                      className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-white/5"
                    >
                      <div>
                        <p className="text-xs text-slate-500">
                          Section {index + 1}
                        </p>

                        <h3 className="mt-1 text-sm font-semibold">
                          {section.sectionName}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {sectionCompleted}/{sectionLessons.length} completed
                        </p>
                      </div>

                      {expanded ? (
                        <ChevronUp
                          size={18}
                          className="shrink-0 text-slate-400"
                        />
                      ) : (
                        <ChevronDown
                          size={18}
                          className="shrink-0 text-slate-400"
                        />
                      )}
                    </button>

                    {expanded && (
                      <div className="space-y-1 px-3 pb-3">
                        {sectionLessons.map((lesson) => {
                          const completed = isCompleted(lesson._id);
                          const active =
                            selectedLesson?._id === lesson._id;

                          return (
                            <button
                              key={lesson._id}
                              type="button"
                              onClick={() =>
                                setSelectedLesson({
                                  ...lesson,
                                  sectionId: section._id,
                                  sectionName: section.sectionName,
                                })
                              }
                              className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${
                                active
                                  ? "bg-yellow-400/10 ring-1 ring-yellow-400/30"
                                  : "hover:bg-white/5"
                              }`}
                            >
                              <span className="mt-0.5 shrink-0">
                                {completed ? (
                                  <CheckCircle2
                                    size={18}
                                    className="text-green-400"
                                  />
                                ) : active ? (
                                  <PlayCircle
                                    size={18}
                                    className="text-yellow-400"
                                  />
                                ) : (
                                  <Circle
                                    size={18}
                                    className="text-slate-500"
                                  />
                                )}
                              </span>

                              <span className="min-w-0 flex-1">
                                <span
                                  className={`block text-sm font-medium ${
                                    active
                                      ? "text-yellow-400"
                                      : "text-slate-300"
                                  }`}
                                >
                                  {lesson.title}
                                </span>

                                <span className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                  <Clock size={12} />
                                  {lesson.timeDuration}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CourseLearning;