import api from "./api";

export const updateProfile = async (profileData) => {
  const response = await api.patch("/updateProfile", profileData);
  return response.data;
};
