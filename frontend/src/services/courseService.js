import api from "./api";

export const getAllCategories = async () => {
  const response = await api.get("/getAllCategories");
  return response.data;
};

export const createCourse = async (courseData) => {
  const response = await api.post("/createCourse", courseData);
  return response.data;
};