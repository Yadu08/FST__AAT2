import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("linknest_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("linknest_token")) {
      localStorage.removeItem("linknest_token");
      window.location.assign("/");
    }
    return Promise.reject(err);
  },
);

export function apiError(err) {
  return err?.response?.data?.message || err?.message || "Something went wrong";
}

export default api;
