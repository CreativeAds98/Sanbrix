import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/api"; // Added /api here

/* ================= PUBLIC API ================= */
export const publicAPI = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

/* ================= PRIVATE API ================= */
export const privateAPI = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

/* ================= REQUEST INTERCEPTOR ================= */
privateAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    // Ensure there's no double slash if the call already has one
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/* ================= RESPONSE INTERCEPTOR ================= */
privateAPI.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check for 401 and ensure we aren't already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refresh = localStorage.getItem("refresh_token");
        if (!refresh) throw new Error("No refresh token");

        // Use the correct path for refresh based on your MyTokenObtainPairView setup
        // Note: You may need to add this path to your Django urls.py if not present
        const res = await axios.post(`${BASE_URL}/refresh/`, {
          refresh,
        });

        const newAccess = res.data.access;
        localStorage.setItem("access_token", newAccess);

        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return privateAPI(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);