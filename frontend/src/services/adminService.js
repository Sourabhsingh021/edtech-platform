import api from "./api";

// ==========================================
// ADMIN DASHBOARD
// ==========================================

export const getAdminDashboardStats = async () => {
  const response = await api.get("/admin/dashboard-stats");
  return response.data;
};

// ==========================================
// CATEGORY MANAGEMENT
// ==========================================

export const getAdminCategories = async () => {
  const response = await api.get("/getAllCategories");
  return response.data;
};

export const createAdminCategory = async (categoryData) => {
  const response = await api.post("/createCategory", categoryData);
  return response.data;
};

export const updateAdminCategory = async (categoryData) => {
  const response = await api.patch("/updateCategory", categoryData);
  return response.data;
};

export const deleteAdminCategory = async (categoryId) => {
  const response = await api.delete(`/deleteCategory/${categoryId}`);
  return response.data;
};

// ==========================================
// USER MANAGEMENT
// ==========================================

export const getAdminUsers = async (params = {}) => {
  const response = await api.get("/admin/users", { params });
  return response.data;
};

// ==========================================
// COURSE MANAGEMENT
// ==========================================

export const getAdminCourses = async (params = {}) => {
  const response = await api.get("/admin/courses", { params });
  return response.data;
};

export const adminToggleCourseStatus = async (courseId) => {
  const response = await api.patch("/admin/courses/toggle-status", { courseId });
  return response.data;
};

export const adminDeleteCourse = async (courseId) => {
  const response = await api.delete("/admin/courses", { data: { courseId } });
  return response.data;
};

// ==========================================
// PAYMENT MANAGEMENT
// ==========================================

export const getAdminPayments = async (params = {}) => {
  const response = await api.get("/admin/payments", { params });
  return response.data;
};

// ==========================================
// REVIEW MANAGEMENT
// ==========================================

export const getAdminReviews = async (params = {}) => {
  const response = await api.get("/admin/reviews", { params });
  return response.data;
};

export const adminDeleteReview = async (reviewId) => {
  const response = await api.delete("/admin/reviews", { data: { reviewId } });
  return response.data;
};
