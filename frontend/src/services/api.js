
const API_BASE_URL = "https://smartedge-ai-edtech.onrender.com";

async function handleResponse(response, defaultMessage) {
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response from backend.");
  }

  if (!response.ok) {
    const detail = data?.detail;

    if (
      response.status === 500 &&
      typeof detail === "string" &&
      detail.includes("Check backend terminal")
    ) {
      throw new Error(
        "The deployed backend is outdated. Deploy the latest backend and configure RESEND_API_KEY and RESEND_FROM_EMAIL with a verified Resend sender."
      );
    }

    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(", ")
      : typeof detail === "string"
        ? detail
        : defaultMessage;

    if (response.status === 404 && detail === "Not Found") {
      throw new Error(
        "This API route is missing on the backend. Deploy the latest backend code and try again."
      );
    }

    throw new Error(message || defaultMessage);
  }

  return data;
}

// Backend Health
export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  return handleResponse(response, "Backend connection failed.");
}

// Student Registration
export async function registerStudent(studentData) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(studentData),
  });

  return handleResponse(response, "Registration failed.");
}

// Verify Email OTP
export async function verifyOTP(email, otp) {
  const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      otp,
    }),
  });

  return handleResponse(response, "OTP verification failed.");
}

// Resend Email Verification OTP
export async function resendOTP(email) {
  const response = await fetch(`${API_BASE_URL}/auth/resend-otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  return handleResponse(response, "Unable to resend OTP.");
}

// Student Login
export async function loginStudent(loginData) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(loginData),
  });

  return handleResponse(response, "Login failed.");
}

// Get Student Profile
export async function getMyProfile() {
  const token = localStorage.getItem("access_token");

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(response, "Unable to fetch profile.");
}

// AI Learning Assistant
export async function askAI(
  message,
  course = "General Learning",
  imageBase64 = null,
  imageMimeType = null
) {
  if (!message?.trim() && !imageBase64) {
    throw new Error("Enter a question or upload an image.");
  }

  const response = await fetch(`${API_BASE_URL}/ai/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: message?.trim() || "Please explain this image.",
      course,
      image_base64: imageBase64,
      image_mime_type: imageMimeType,
    }),
  });

  return handleResponse(response, "AI request failed.");

}
// Forgot Password - Request OTP
export async function forgotPassword(email) {
  const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  return handleResponse(response, "Unable to request password reset.");
}

// Reset Password - Verify OTP and save new password
export async function resetPassword(email, otp, newPassword) {
  const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      otp,
      new_password: newPassword,
    }),
  });

  return handleResponse(response, "Password reset failed.");
}
