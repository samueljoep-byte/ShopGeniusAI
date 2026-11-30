@'
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.message);
    console.error("API URL:", error.config?.url);
    return Promise.reject(error);
  }
);

export default api;
'@ | Set-Content .\frontend\src\services\api.js