
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("civictrack_token");

  const headers = {
    ...(options.body instanceof FormData
      ? {}
      : options.body
        ? { "Content-Type": "application/json" }
        : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    const networkError = new Error(
      "Cannot connect to CivicTrack. Check that the backend is running."
    );
    networkError.cause = error;
    throw networkError;
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = data?.detail;

    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(", ")
      : typeof detail === "string"
        ? detail
        : "Something went wrong. Please try again.";

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  // Critical: return the successful API response.
  return data;
}

export async function registerUser(userData) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

export async function loginUser(email, password) {
  const body = new URLSearchParams({
    username: email,
    password,
  });

  const data = await request("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!data?.access_token) {
    throw new Error("Login response did not contain an access token.");
  }

  localStorage.setItem("civictrack_token", data.access_token);
  return data;
}

export async function getCurrentUser() {
  return request("/users/me");
}

export async function getIssues(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });

  const suffix = query.toString();
  return request(`/issues${suffix ? `?${suffix}` : ""}`);
}

export async function getMyIssues() {
  return request("/issues/mine");
}

export async function getIssue(issueId) {
  return request(`/issues/${issueId}`);
}

export async function createIssue(issueData) {
  return request("/issues", {
    method: "POST",
    body: JSON.stringify(issueData),
  });
}

export async function getIssueHistory(issueId) {
  return request(`/issues/${issueId}/history`);
}

export async function logoutUser() {
  localStorage.removeItem("civictrack_token");
}
