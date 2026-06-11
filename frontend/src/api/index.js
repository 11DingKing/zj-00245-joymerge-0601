import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error("API Error:", error);
    return Promise.reject(error);
  },
);

export const citiesAPI = {
  getAll: () => api.get("/cities"),
};

export const activitiesAPI = {
  getAll: (params) => api.get("/activities", { params }),
  getById: (id) => api.get(`/activities/${id}`),
  create: (data) => api.post("/activities", data),
  update: (id, data) => api.put(`/activities/${id}`, data),
  delete: (id) => api.delete(`/activities/${id}`),
  getCheckpoints: (activityId) => api.get(`/checkpoints/${activityId}`),
};

export const usersAPI = {
  getAll: () => api.get("/users"),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post("/users", data),
};

export const participationsAPI = {
  getAll: (params) => api.get("/participations", { params }),
  getById: (id) => api.get(`/participations/${id}`),
  create: (data) => api.post("/participations", data),
  review: (id, data) => api.put(`/participations/${id}/review`, data),
  submit: (id, data) => api.put(`/participations/${id}/submit`, data),
};

export const checkinsAPI = {
  create: (data) => api.post("/checkins", data),
  getByUser: (userId, activityId) =>
    api.get(`/checkins/user/${userId}`, { params: { activityId } }),
};

export const rewardsAPI = {
  getAll: (params) => api.get("/rewards", { params }),
  getById: (id) => api.get(`/rewards/${id}`),
  create: (data) => api.post("/rewards", data),
  update: (id, data) => api.put(`/rewards/${id}`, data),
};

export const redemptionsAPI = {
  getAll: (params) => api.get("/redemptions", { params }),
  create: (data) => api.post("/redemptions", data),
};

export const couponsAPI = {
  getAll: (params) => api.get("/coupons", { params }),
  getById: (id) => api.get(`/coupons/${id}`),
  verify: (id, data) => api.put(`/coupons/${id}/verify`, data),
};

export const statsAPI = {
  getOverview: () => api.get("/stats/overview"),
  getByActivity: () => api.get("/stats/by-activity"),
  getByCity: () => api.get("/stats/by-city"),
  getCoupons: () => api.get("/stats/coupons"),
};

export const adminAPI = {
  login: (data) => api.post("/admin/login", data),
};

export default api;
