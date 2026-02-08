import axios from "axios";
import { dbUrl, SummaryApi } from "./SummaryApi.jsx";

const Axios = axios.create({
  baseURL: dbUrl,
  withCredentials: true,
});

Axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If no user info, don't refresh
    const userinfo = localStorage.getItem("userinfo");
    if (!userinfo) return Promise.reject(error);

    // Only handle 401
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const res = await Axios.get(SummaryApi.refreshToken.url, { withCredentials: true });
        if (res.data?.success && res.data.accessToken) {
          localStorage.setItem("accessToken", res.data.accessToken);
          return Axios(originalRequest);
        }
        window.location.href = "/login";
      } catch (err) {
        window.location.href = "/login";
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default Axios;
