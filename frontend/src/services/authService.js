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

export const updateProfile = async (profileData) => {
  const response = await api.patch("/updateProfile", profileData);
  return response.data;
};

// Request password reset link
export const resetPasswordToken = async (email) => {
  const response = await api.post("/reset-password-token", { email });
  return response.data;
};

// Set a new password using the reset token
export const resetPassword = async (passwordData) => {
  const response = await api.post("/reset-password", passwordData);
  return response.data;
};