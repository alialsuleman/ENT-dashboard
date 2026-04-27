// api.js
import axios from "axios";

// استخدم المسار النسبي بدلاً من المطلق
const api = axios.create({
  baseURL: "/entelaka",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && !config.url.includes("/auth/authenticate")) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ===== LOGIN =====
export const loginUser = (email, password) => {
  return api.post("/auth/authenticate", { email, password });
};

// ===== CURRENT ADMIN / MANAGER =====
export const getCurrentUser = () => {
  return api.get("/admin/users/0");
};

// ===== USERS =====
export const getUsers = (page = 0, size = 10, keyword = "") => {
  let url = `/admin/users?page=${page}&size=${size}`;
  if (keyword && keyword.trim() !== "") {
    url += `&keyword=${encodeURIComponent(keyword)}`;
  }
  return api.get(url);
};

export const banUser = async (userId) => {
  return api.put(`/admin/users/${userId}/ban`);
};

export const unbanUser = async (userId) => {
  return api.put(`/admin/users/${userId}/unban`);
};

// ===== MANAGERS =====
export const getAllManagers = () => {
  return api.get("/admin/users/getallmangeres");
};

export const addManager = (firstname, lastname, email, password) => {
  return api.post("/admin/users/addmanger", {
    firstname, lastname, email, password
  });
};

export const deleteManager = (id) => {
  return api.delete(`/admin/users/deletemanger?managerId=${id}`);
};

// ===== POSTS =====
export const getAllPosts = () => {
  return api.get("/admin/posts");
};

export const getPostComments = (postId, page = 0, size = 5) => {
  return api.get(`/posts/${postId}/comments?page=${page}&size=${size}`);
};

export const deletePost = (postId) => {
  return api.delete(`/admin/posts/${postId}`);
};

export const deleteComment = (commentId) => {
  return api.delete(`/admin/comments/${commentId}`);
};

export const getReplies = async (commentId, page = 0, size = 5) => {
  const res = await api.get(
    `/posts/repliesoncomment?page=${page}&size=${size}&commentId=${commentId}`
  );
  return res.data;
};

// ===== ADS MANAGEMENT =====
// الروابط تبقى كما هي - ستستخدم الـ proxy تلقائياً
export const uploadAdImages = (files) => {
  const formData = new FormData();
  Array.from(files).forEach(file => {
    formData.append('files', file);
  });

  return api.post("/api/ad-images/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getAdImages = () => {
  return api.get("/api/ad-images");
};

export const deleteAdImage = (id) => {
  return api.delete(`/api/ad-images/${id}`);
};


export const getCodeExamples = (language = "") => {
  const url = language ? `/code-examples/${language}` : "/code-examples";
  return api.get(url);
};

export const createCodeExample = (payload) =>
  api.post("/code-examples", payload);

export const deleteCodeExample = (id) =>
  api.delete(`/code-examples/${id}`);



export default api;