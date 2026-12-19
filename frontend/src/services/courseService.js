import api from "./api";

// Categories
export const getAllCategories = async () => {
  const response = await api.get("/getAllCategories");
  return response.data;
};

// Fetch all published courses for public homepage
export const getAllCourses = async () => {
  const response = await api.get("/getAllCourses");
  return response.data;
};

// Course
export const createCourse = async (courseData) => {
  const response = await api.post("/createCourse", courseData);
  return response.data;
};

export const getCourseDetails = async (courseId) => {
  const response = await api.get(`/getCourseDetails/${courseId}`);
  return response.data;
};

export const publishCourse = async (courseId) => {
  const response = await api.patch("/publishCourse", { courseId });
  return response.data;
};

// Fetch courses enrolled by the logged-in student
export const getStudentCourses = async () => {
  const response = await api.get("/getStudentCourses");
  return response.data;
};

// Fetch public course details
export const getPublicCourseDetails = async (courseId) => {
  const response = await api.get(`/courses/${courseId}`);
  return response.data;
};

// Fetch details of an enrolled course
export const getEnrolledCourseDetails = async (courseId) => {
  const response = await api.get(`/getEnrolledCourseDetails/${courseId}`);
  return response.data;
};

// Fetch progress of an enrolled course
export const getCourseProgress = async (courseId) => {
  const response = await api.get(`/getCourseProgress/${courseId}`);
  return response.data;
};

// Toggle lesson completion (complete / incomplete)
export const toggleCourseProgress = async (courseId, subSectionId) => {
  const response = await api.patch("/toggleCourseProgress", {
    courseId,
    subSectionId,
  });

  return response.data;
};

// Sections
export const createSection = async (sectionName, courseId) => {
  const response = await api.post("/createSection", {
    sectionName,
    courseId,
  });
  return response.data;
};

export const updateSection = async (sectionName, sectionId) => {
  const response = await api.patch("/updateSection", {
    sectionName,
    sectionId,
  });
  return response.data;
};

export const deleteSection = async (sectionId, courseId) => {
  const response = await api.delete("/deleteSection", {
    data: { sectionId, courseId },
  });
  return response.data;
};

// Subsections / Lessons
export const createSubSection = async (formData) => {
  const response = await api.post("/createSubSection", formData);
  return response.data;
};

export const updateSubSection = async (formData) => {
  const response = await api.patch("/updateSubSection", formData);
  return response.data;
};

export const deleteSubSection = async (subSectionId, sectionId) => {
  const response = await api.delete("/deleteSubSection", {
    data: { subSectionId, sectionId },
  });
  return response.data;
};

// Fetch courses created by the logged-in instructor
export const getInstructorCourses = async () => {
  const response = await api.get("/getInstructorCourses");
  return response.data;
};

// Update course details
export const updateCourse = async (formData) => {
  const response = await api.patch("/updateCourse", formData);
  return response.data;
};

// Delete course
export const deleteCourse = async (courseId) => {
  const response = await api.post("/deleteCourse", {
    courseId,
  });

  return response.data;
};

// ==========================================
// RATINGS AND REVIEWS
// ==========================================

// Fetch course reviews with pagination
export const getCourseReviews = async (courseId, page = 1, limit = 10) => {
  const response = await api.get(
    `/courses/${courseId}/reviews?page=${page}&limit=${limit}`
  );

  return response.data;
};

// Fetch course rating statistics
export const getCourseRatingStats = async (courseId) => {
  const response = await api.get(
    `/courses/${courseId}/review-stats`
  );

  return response.data;
};

// Fetch logged-in student's review
export const getStudentCourseReview = async (courseId) => {
  const response = await api.get(
    `/courses/${courseId}/my-review`
  );

  return response.data;
};

// Create a review
export const createCourseReview = async (courseId, reviewData) => {
  const response = await api.post(
    `/courses/${courseId}/reviews`,
    reviewData
  );

  return response.data;
};

// Update a review
export const updateCourseReview = async (reviewId, reviewData) => {
  const response = await api.patch(
    `/reviews/${reviewId}`,
    reviewData
  );

  return response.data;
};

// Delete a review
export const deleteCourseReview = async (reviewId) => {
  const response = await api.delete(
    `/reviews/${reviewId}`
  );

  return response.data;
};