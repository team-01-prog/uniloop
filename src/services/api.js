// REQUIREMENT: Part A — API calls (one shared Axios service reads VITE_API_URL).
// REQUIREMENT: Part A — Authorization header (adds the stored Bearer token to requests).
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem("ul_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Keep the numeric HTTP status available and include it in readable API errors.
api.interceptors.response.use(response => {
  if (response.data && typeof response.data === "object" && !Array.isArray(response.data)) {
    response.data.httpStatus = response.status;
  }
  return response;
}, error => {
  if (axios.isCancel(error) || error.code === "ERR_CANCELED") {
    return Promise.reject(error);
  }

  const status = error.response?.status;
  const serverMessage = error.response?.data?.message || error.message || "Something went wrong. Please try again.";
  const message = status
    ? (String(serverMessage).startsWith(`${status}:`) ? serverMessage : `${status}: ${serverMessage}`)
    : `No response: ${serverMessage}`;

  const formattedError = new Error(message);
  formattedError.status = status || null;
  formattedError.code = error.code;
  formattedError.response = error.response;
  return Promise.reject(formattedError);
});

// The preserved legacy pages use this bridge to share the same Axios service.
export function legacyApiRequest(path, method = "GET", body) {
  return api.request({ url: path, method, data: body }).then(response => response.data);
}

export default api;
