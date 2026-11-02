import api from "./api";

export const sendOTP = async (email) => {
  const response = await api.post("/send-otp", { email });
  return response.data;
};

export const signup = async (signupData) => {
  const response = await api.post("/signup", signupData);
  return response.data;
};

export const login = async (credentials) => {
  const response = await api.post("/login", credentials);
  return response.data;
};

export const logout = async () => {
  const response = await api.post("/logout");
  return response.data;
};

export const getUserDetails = async () => {
  const response = await api.get("/me");
  return response.data;
};

export const changePassword = async (passwordData) => {
  const response = await api.post("/change-password", passwordData);
  return response.data;
};