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
    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(", ")
      : typeof detail === "string"
        ? detail
        : defaultMessage;

    throw new Error(message || defaultMessage);
  }

  return data;
}

export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  return handleResponse(response, "Backend connection failed.");
}

export async function registerStudent(studentData) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(studentData),
  });

  return handleResponse(response, "Registration failed.");
}

export async function loginStudent(loginData) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(loginData),
  });

  return handleResponse(response, "Login failed.");
}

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