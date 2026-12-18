import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";

import {
  FileVideo,
  FileText,
  X,
  Upload,
  Plus,
  BookOpen,
  Clock,
} from "lucide-react";

import {
  getCourseDetails,
  createSection,
  createSubSection,
  publishCourse,
} from "../../services/courseService";

const CourseBuilder = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  // Course state
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  // Section state
  const [sectionName, setSectionName] = useState("");
  const [addingSection, setAddingSection] = useState(false);

  // Lesson state
  const [activeSection, setActiveSection] = useState(null);
  const [savingLesson, setSavingLesson] = useState(false);

  const initialLessonData = {
    title: "",
    timeDuration: "",
    description: "",
    video: null,
    pdf: null,
  };

  const [lessonData, setLessonData] = useState(initialLessonData);

  // File input reset key
  const [fileInputKey, setFileInputKey] = useState(0);

  // Drag state
  const [dragActive, setDragActive] = useState({
    video: false,
    pdf: false,
  });

  // Publish state
  const [publishing, setPublishing] = useState(false);

  // Fetch course details
  const fetchCourse = async () => {
    try {
      const response = await getCourseDetails(courseId);

      if (response.success) {
        setCourse(response.data);
      } else {
        toast.error(response.message || "Unable to fetch course");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch course details"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  // Add section
  const handleAddSection = async (e) => {
    e.preventDefault();

    if (!sectionName.trim()) {
      toast.error("Please enter a section name");
      return;
    }

    try {
      setAddingSection(true);

      const response = await createSection(
        sectionName.trim(),
        courseId
      );

      if (response.success) {
        toast.success("Section added successfully");
        setSectionName("");
        await fetchCourse();
      } else {
        toast.error(response.message || "Unable to add section");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to add section"
      );
    } finally {
      setAddingSection(false);
    }
  };

  // Handle lesson input changes
  const handleLessonChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "video" || name === "pdf") {
      const file = files?.[0];

      if (file) {
        setUploadedFile(name, file);
      }

      return;
    }

    setLessonData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validate and set uploaded file
  const setUploadedFile = (type, file) => {
    if (!file) return;

    if (type === "video" && !file.type.startsWith("video/")) {
      toast.error("Please select a valid video file");
      return;
    }

    if (type === "pdf" && file.type !== "application/pdf") {
      toast.error("Please select a valid PDF file");
      return;
    }

    setLessonData((prev) => ({
      ...prev,
      [type]: file,
    }));
  };

  // Drag over
  const handleDragOver = (e, type) => {
    e.preventDefault();
    e.stopPropagation();

    setDragActive((prev) => ({
      ...prev,
      [type]: true,
    }));
  };

  // Drag leave
  const handleDragLeave = (e, type) => {
    e.preventDefault();
    e.stopPropagation();

    setDragActive((prev) => ({
      ...prev,
      [type]: false,
    }));
  };

  // Drop file
  const handleDrop = (e, type) => {
    e.preventDefault();
    e.stopPropagation();

    setDragActive((prev) => ({
      ...prev,
      [type]: false,
    }));

    const file = e.dataTransfer.files?.[0];

    if (!file) return;

    setUploadedFile(type, file);
  };

  // Remove selected file
  const handleRemoveFile = (type) => {
    setLessonData((prev) => ({
      ...prev,
      [type]: null,
    }));

    // Reset file inputs
    setFileInputKey((prev) => prev + 1);
  };

  // Reset lesson form
  const resetLessonForm = () => {
    setLessonData(initialLessonData);

    setDragActive({
      video: false,
      pdf: false,
    });

    setFileInputKey((prev) => prev + 1);
  };

  // Cancel lesson form
  const handleCancelLesson = () => {
    resetLessonForm();
    setActiveSection(null);
  };

  // Add lesson
  const handleAddLesson = async (e, sectionId) => {
    e.preventDefault();

    if (!lessonData.title.trim()) {
      toast.error("Please enter lesson title");
      return;
    }

    if (!lessonData.timeDuration.trim()) {
      toast.error("Please enter lesson duration");
      return;
    }

    if (!lessonData.video && !lessonData.pdf) {
      toast.error("Upload at least a video or PDF");
      return;
    }

    const formData = new FormData();

    formData.append("title", lessonData.title.trim());
    formData.append(
      "timeDuration",
      lessonData.timeDuration.trim()
    );
    formData.append(
      "description",
      lessonData.description.trim()
    );
    formData.append("sectionId", sectionId);

    if (lessonData.video) {
      formData.append("video", lessonData.video);
    }

    if (lessonData.pdf) {
      formData.append("pdf", lessonData.pdf);
    }

    try {
      setSavingLesson(true);

      const response = await createSubSection(formData);

      if (response.success) {
        toast.success("Lesson added successfully");

        resetLessonForm();
        setActiveSection(null);

        await fetchCourse();
      } else {
        toast.error(response.message || "Unable to add lesson");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to add lesson"
      );
    } finally {
      setSavingLesson(false);
    }
  };

  // Publish course
  const handlePublishCourse = async () => {
    const hasLessons = course?.courseContent?.some(
      (section) => section.subSection?.length > 0
    );

    if (!course?.courseContent?.length || !hasLessons) {
      toast.error(
        "Add at least one section and one lesson before publishing"
      );
      return;
    }

    try {
      setPublishing(true);

      const response = await publishCourse(courseId);

      if (response.success) {
        toast.success("Course published successfully!");
        navigate("/instructor/dashboard");
      } else {
        toast.error(
          response.message || "Unable to publish course"
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to publish course"
      );
    } finally {
      setPublishing(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-blue-500" />
          <p className="text-gray-400">Loading course...</p>
        </div>
      </div>
    );
  }

  // Course not found
  if (!course) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-xl font-semibold text-white">
          Course not found
        </h2>

        <button
          onClick={() => navigate("/instructor/dashboard")}
          className="mt-4 text-blue-400 hover:underline"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm text-gray-400">
            Instructor / Course Builder
          </p>

          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Build Your Course
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Add sections and lessons to organize your course content.
          </p>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-sm font-medium ${
            course.status === "Published"
              ? "bg-green-500/10 text-green-400"
              : "bg-yellow-500/10 text-yellow-400"
          }`}
        >
          {course.status}
        </span>
      </div>

      {/* Course Information */}
      <div className="rounded-2xl border border-gray-700 bg-[#111827] p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-blue-500/10 p-3">
            <BookOpen size={28} className="text-blue-400" />
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-semibold text-white">
              {course.courseName}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              {course.courseDescription}
            </p>

            <p className="mt-3 text-sm font-medium text-gray-300">
              Course Price: ₹{course.price}
            </p>
          </div>
        </div>
      </div>

      {/* Add Section */}
      <div className="rounded-2xl border border-gray-700 bg-[#111827] p-6">
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-white">
            Course Curriculum
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Organize your content into sections and lessons.
          </p>
        </div>

        <form
          onSubmit={handleAddSection}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={sectionName}
            onChange={(e) => setSectionName(e.target.value)}
            placeholder="Enter section name (e.g. Introduction)"
            className="flex-1 rounded-xl border border-gray-700 bg-[#0B1220] px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={addingSection}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={19} />
            {addingSection ? "Adding..." : "Add Section"}
          </button>
        </form>
      </div>

      {/* Sections */}
      <div className="space-y-5">
        {course.courseContent?.map((section, index) => (
          <div
            key={section._id}
            className="overflow-hidden rounded-2xl border border-gray-700 bg-[#111827]"
          >
            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-700 p-5">
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                  Section {index + 1}
                </p>

                <h3 className="text-lg font-semibold text-white">
                  {section.sectionName}
                </h3>

                <p className="mt-1 text-sm text-gray-400">
                  {section.subSection?.length || 0} Lessons
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (activeSection === section._id) {
                    handleCancelLesson();
                  } else {
                    resetLessonForm();
                    setActiveSection(section._id);
                  }
                }}
                className="flex items-center gap-2 rounded-lg bg-blue-500/10 px-4 py-2.5 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20"
              >
                {activeSection === section._id ? (
                  <>
                    <X size={17} />
                    Close
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    Add Lesson
                  </>
                )}
              </button>
            </div>

            {/* Existing Lessons */}
            <div className="space-y-3 p-5">
              {section.subSection?.map((lesson, lessonIndex) => (
                <div
                  key={lesson._id}
                  className="flex items-start gap-4 rounded-xl border border-gray-700 bg-[#0B1220] p-4"
                >
                  <div className="rounded-lg bg-blue-500/10 p-3">
                    <FileVideo
                      size={22}
                      className="text-blue-400"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-white">
                      {lessonIndex + 1}. {lesson.title}
                    </h4>

                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-400">
                      <Clock size={14} />
                      {lesson.timeDuration}
                    </p>

                    {lesson.description && (
                      <p className="mt-2 text-sm text-gray-400">
                        {lesson.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-4">
                      {lesson.videoURL && (
                        <a
                          href={lesson.videoURL}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 text-sm text-blue-400 hover:underline"
                        >
                          <FileVideo size={16} />
                          View Video
                        </a>
                      )}

                      {lesson.pdfURL && (
                        <a
                          href={lesson.pdfURL}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 text-sm text-red-400 hover:underline"
                        >
                          <FileText size={16} />
                          View PDF
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {(!section.subSection ||
                section.subSection.length === 0) && (
                <div className="rounded-xl border border-dashed border-gray-700 py-8 text-center">
                  <FileVideo
                    size={30}
                    className="mx-auto mb-3 text-gray-600"
                  />

                  <p className="text-sm text-gray-400">
                    No lessons added yet.
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Start adding lessons to this section.
                  </p>
                </div>
              )}
            </div>

            {/* Add Lesson Form */}
            {activeSection === section._id && (
              <form
                onSubmit={(e) =>
                  handleAddLesson(e, section._id)
                }
                className="m-5 mt-0 space-y-5 rounded-xl border border-gray-700 bg-[#0D1524] p-5 sm:p-6"
              >
                {/* Form Header */}
                <div className="flex items-center justify-between border-b border-gray-700 pb-4">
                  <div>
                    <h4 className="text-lg font-semibold text-white">
                      Add New Lesson
                    </h4>

                    <p className="mt-1 text-sm text-gray-400">
                      Add lesson details and learning materials.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCancelLesson}
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-700 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Lesson Title */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Lesson Title
                    <span className="ml-1 text-red-400">*</span>
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={lessonData.title}
                    onChange={handleLessonChange}
                    placeholder="e.g. Introduction to React"
                    required
                    className="w-full rounded-xl border border-gray-700 bg-[#0B1220] px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500"
                  />
                </div>

                {/* Duration */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Lesson Duration
                    <span className="ml-1 text-red-400">*</span>
                  </label>

                  <input
                    type="text"
                    name="timeDuration"
                    value={lessonData.timeDuration}
                    onChange={handleLessonChange}
                    placeholder="e.g. 10:30"
                    required
                    className="w-full rounded-xl border border-gray-700 bg-[#0B1220] px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Lesson Description
                  </label>

                  <textarea
                    name="description"
                    value={lessonData.description}
                    onChange={handleLessonChange}
                    placeholder="What will students learn in this lesson?"
                    rows="4"
                    className="w-full resize-none rounded-xl border border-gray-700 bg-[#0B1220] px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500"
                  />
                </div>

                {/* File Uploads */}
                <div className="grid gap-5 md:grid-cols-2">

                  {/* VIDEO UPLOAD */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Lesson Video
                    </label>

                    <label
                      htmlFor={`video-${section._id}-${fileInputKey}`}
                      onDragOver={(e) =>
                        handleDragOver(e, "video")
                      }
                      onDragLeave={(e) =>
                        handleDragLeave(e, "video")
                      }
                      onDrop={(e) =>
                        handleDrop(e, "video")
                      }
                      className={`flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${
                        dragActive.video
                          ? "border-blue-400 bg-blue-500/10"
                          : "border-gray-700 bg-[#0B1220] hover:border-blue-500 hover:bg-blue-500/5"
                      }`}
                    >
                      <div className="mb-3 rounded-xl bg-blue-500/10 p-3">
                        <FileVideo
                          size={32}
                          className="text-blue-400"
                        />
                      </div>

                      <span className="max-w-full break-all text-sm font-medium text-white">
                        {lessonData.video
                          ? lessonData.video.name
                          : "Drag & drop video here"}
                      </span>

                      <span className="mt-2 text-xs text-gray-500">
                        or click to browse files
                      </span>

                      <span className="mt-3 flex items-center gap-2 text-sm font-medium text-blue-400">
                        <Upload size={16} />
                        Browse Video
                      </span>

                      <input
                        key={`video-${fileInputKey}`}
                        id={`video-${section._id}-${fileInputKey}`}
                        type="file"
                        name="video"
                        accept="video/*"
                        onChange={handleLessonChange}
                        className="hidden"
                      />
                    </label>

                    {lessonData.video && (
                      <div className="mt-3 flex items-center justify-between rounded-lg border border-gray-700 bg-[#0B1220] px-3 py-2">
                        <span className="truncate text-xs text-gray-300">
                          {lessonData.video.name}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveFile("video")
                          }
                          className="ml-2 text-gray-400 hover:text-red-400"
                          aria-label="Remove video"
                        >
                          <X size={17} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* PDF UPLOAD */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Study Material (PDF)
                      <span className="ml-2 text-xs text-gray-500">
                        Optional
                      </span>
                    </label>

                    <label
                      htmlFor={`pdf-${section._id}-${fileInputKey}`}
                      onDragOver={(e) =>
                        handleDragOver(e, "pdf")
                      }
                      onDragLeave={(e) =>
                        handleDragLeave(e, "pdf")
                      }
                      onDrop={(e) =>
                        handleDrop(e, "pdf")
                      }
                      className={`flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${
                        dragActive.pdf
                          ? "border-red-400 bg-red-500/10"
                          : "border-gray-700 bg-[#0B1220] hover:border-red-400 hover:bg-red-500/5"
                      }`}
                    >
                      <div className="mb-3 rounded-xl bg-red-500/10 p-3">
                        <FileText
                          size={32}
                          className="text-red-400"
                        />
                      </div>

                      <span className="max-w-full break-all text-sm font-medium text-white">
                        {lessonData.pdf
                          ? lessonData.pdf.name
                          : "Drag & drop PDF here"}
                      </span>

                      <span className="mt-2 text-xs text-gray-500">
                        or click to browse files
                      </span>

                      <span className="mt-3 flex items-center gap-2 text-sm font-medium text-red-400">
                        <Upload size={16} />
                        Browse PDF
                      </span>

                      <input
                        key={`pdf-${fileInputKey}`}
                        id={`pdf-${section._id}-${fileInputKey}`}
                        type="file"
                        name="pdf"
                        accept="application/pdf"
                        onChange={handleLessonChange}
                        className="hidden"
                      />
                    </label>

                    {lessonData.pdf && (
                      <div className="mt-3 flex items-center justify-between rounded-lg border border-gray-700 bg-[#0B1220] px-3 py-2">
                        <span className="truncate text-xs text-gray-300">
                          {lessonData.pdf.name}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveFile("pdf")
                          }
                          className="ml-2 text-gray-400 hover:text-red-400"
                          aria-label="Remove PDF"
                        >
                          <X size={17} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col-reverse gap-3 border-t border-gray-700 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={handleCancelLesson}
                    disabled={savingLesson}
                    className="rounded-xl border border-gray-600 px-6 py-3 font-medium text-gray-300 transition hover:bg-gray-700 hover:text-white disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={savingLesson}
                    className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingLesson ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Saving Lesson...
                      </>
                    ) : (
                      <>
                        <Plus size={18} />
                        Save Lesson
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        ))}

        {/* Empty Curriculum */}
        {course.courseContent?.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-700 bg-[#111827] px-5 py-12 text-center">
            <BookOpen
              size={40}
              className="mx-auto mb-4 text-gray-600"
            />

            <h3 className="text-lg font-semibold text-white">
              Your curriculum is empty
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              Add your first section to start building your course.
            </p>
          </div>
        )}
      </div>

      {/* Publish Section */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-700 bg-[#111827] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold text-white">
            Ready to publish?
          </h3>

          <p className="mt-1 text-sm text-gray-400">
            Your draft is saved. Publish when your curriculum is ready.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePublishCourse}
          disabled={
            publishing || course.status === "Published"
          }
          className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-7 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {publishing
            ? "Publishing..."
            : course.status === "Published"
              ? "Already Published"
              : "Publish Course"}
        </button>
      </div>
    </div>
  );
};

export default CourseBuilder;