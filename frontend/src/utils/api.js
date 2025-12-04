const API_URL = "http://localhost:5000/api";

// Get token from localStorage
export const getToken = () => {
  return localStorage.getItem("token");
};

// Get user from localStorage
export const getUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

// Logout function
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/";
};

// Check if user is logged in
export const isAuthenticated = () => {
  const token = getToken();
  return !!token;
};

// API call with authentication
export const apiCall = async (endpoint, options = {}) => {
  const token = getToken();

  const defaultOptions = {
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  };

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, finalOptions);
    const data = await response.json();

    // Agar token invalid hai toh logout kar do
    if (response.status === 401) {
      logout();
      return null;
    }

    return data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};
