const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
// Get saved JWT token
export const getToken = () => {
  return localStorage.getItem("jobportal_token");
};

// Save JWT token
export const saveToken = (token) => {
  localStorage.setItem("jobportal_token", token);
};

// Remove JWT token
export const removeToken = () => {
  localStorage.removeItem("jobportal_token");
};

// Reusable API request function
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const isFormData = options.body instanceof FormData;

  const headers = {
    ...options.headers,
  };

  // JSON requests need Content-Type.
  // FormData requests must let the browser set it automatically.
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

const apiFileRequest = async (endpoint) => {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    let errorMessage = "Failed to retrieve file.";

    try {
      const data = await response.json();
      errorMessage = data.message || errorMessage;
    } catch {
      // Keep the default error message
    }

    throw new Error(errorMessage);
  }

  return response.blob();
};

export const api = {
  get: (endpoint) => apiRequest(endpoint, { method: "GET" }),

  post: (endpoint, body) =>
    apiRequest(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // NEW: Upload files using FormData
  postForm: (endpoint, formData) =>
    apiRequest(endpoint, {
      method: "POST",
      body: formData,
    }),

  patch: (endpoint, body) =>
    apiRequest(endpoint, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  put: (endpoint, body) =>
    apiRequest(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  delete: (endpoint) => apiRequest(endpoint, { method: "DELETE" }),

  getFile: (endpoint) => apiFileRequest(endpoint),
  
};

// Get saved user
export const getUser = () => {
  const savedUser = localStorage.getItem("jobportal_user");
  return savedUser ? JSON.parse(savedUser) : null;
};

// Save user
export const saveUser = (user) => {
  localStorage.setItem("jobportal_user", JSON.stringify(user));
};

// Clear user on logout
export const removeUser = () => {
  localStorage.removeItem("jobportal_user");
};