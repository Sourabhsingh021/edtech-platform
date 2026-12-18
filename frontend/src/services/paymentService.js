import api from "./api";

// Create Razorpay order for multiple courses
export const capturePayment = async (courseIds) => {
  const response = await api.post("/capture-payment", {
    courseIds,
  });

  return response.data;
};

// Verify Razorpay payment
export const verifyPayment = async (paymentData) => {
  const response = await api.post("/verify-payment", paymentData);

  return response.data;
};

export const getInstructorEarnings = async () => {
  const response = await api.get("/getInstructorEarnings");
  return response.data;
};