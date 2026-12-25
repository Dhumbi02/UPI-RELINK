import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const session = {
  get() {
    try {
      return JSON.parse(localStorage.getItem("session"));
    } catch {
      return null;
    }
  },
  set(value) {
    localStorage.setItem("session", JSON.stringify(value));
  },
  clear() {
    localStorage.removeItem("session");
  },
};

api.interceptors.request.use((config) => {
  const token = session.get()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired token (1 hour) sends the user back to the login screen
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      session.clear();
      window.location.reload();
    }
    return Promise.reject(error);
  },
);

export const errorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  "Could not reach the server. Is the backend running on port 5000?";

export default api;
