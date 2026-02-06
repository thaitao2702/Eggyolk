import axios, { AxiosRequestConfig } from "axios";

// Base URL configuration - matching the React Native version
const baseURL = "https://stg-eggyolk.bnw.ventures/";
//const baseURL = "https://eggyolk.bnw.ventures/";

const axiosInstance = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    // For web, cookies are handled automatically by the browser
    // No need for manual cookie management like in React Native
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  async (response) => {
    // Cookies are handled automatically by the browser
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;
