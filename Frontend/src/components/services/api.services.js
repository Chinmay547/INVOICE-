import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

export const updateInvoice = (id, data) => API.patch(`/invoices/${id}`, data);
export const deleteInvoice = (id) => API.delete(`/invoices/${id}`);

export default API;