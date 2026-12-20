import axios from "axios";
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_PAYMENT_API_URL,
});
export {axiosInstance};
