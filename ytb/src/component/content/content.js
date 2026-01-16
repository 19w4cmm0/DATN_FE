import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

// Upload text + image
export const uploadContent = async (formData) => {
  const res = await API.post("/content/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

// Lấy thông tin content theo ID
export const getContent = async (id) => {
  const res = await API.get(`/content/${id}`);
  return res.data;
};

// Gọi build video (sau khi có audio_ready)
export const buildVideo = async (id) => {
  const res = await API.post(`/content/build/${id}`);
  return res.data;
};
