// [FRIEND-B1] Signed-in requests for the newer endpoints.
import axios from "axios";
import { SERVER_BASE } from "../assets/config";

const api = axios.create({ baseURL: `${SERVER_BASE}/api` });

api.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${localStorage.getItem("token")}`;
  return config;
});

export const errorText = (error, fallback) => error.response?.data?.message || fallback;

// [FRIEND-B3] payment with screenshot
export const submitPayment = (feeId, amount, reference, file) => {
  const body = new FormData();
  body.set("feeId", feeId);
  body.set("amount", amount);
  body.set("transactionReference", reference);
  body.set("screenshot", file);
  return api.post("/Payments/submit", body);
};

export default api;
