import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const http = axios.create({ baseURL });

// Attaches the saved token to every request, if we have one.
http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is missing/expired, clear it and bounce to the login page.
http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

// ---- Auth ----
export const signup = (data) => http.post("/auth/signup", data).then((r) => r.data);
export const login = (data) => http.post("/auth/login", data).then((r) => r.data);
export const getMe = () => http.get("/auth/me").then((r) => r.data);

// ---- Events ----
export const getDashboard = (date, showAll = false) =>
  http
    .get("/events/dashboard", {
      params: showAll ? { show_all: true } : date ? { date } : {},
    })
    .then((r) => r.data);

export const getEvents = (date) =>
  http.get("/events/", { params: date ? { date } : {} }).then((r) => r.data);

export const getEvent = (id) => http.get(`/events/${id}`).then((r) => r.data);

export const createEvent = (data) => http.post("/events/", data).then((r) => r.data);

export const updateEvent = (id, data) => http.put(`/events/${id}`, data).then((r) => r.data);

export const updateEventStatus = (id, status) =>
  http.put(`/events/${id}/status`, { status }).then((r) => r.data);

export const getEventSummary = (id) =>
  http.get(`/events/${id}/summary`).then((r) => r.data);

export const deleteEvent = (id) => http.delete(`/events/${id}`).then((r) => r.data);

export const printEvent = (id) => http.put(`/events/${id}/print`).then((r) => r.data);

export const getChangelog = (id) =>
  http.get(`/events/${id}/changelog`).then((r) => r.data);

export const assignMenu = (id, menu_name) =>
  http.post(`/events/${id}/assign-menu`, { menu_name }).then((r) => r.data);

// ---- Dishes ----
export const getDishesForEvent = (eventId) =>
  http.get(`/dishes/events/${eventId}`).then((r) => r.data);

export const createDish = (eventId, data) =>
  http.post(`/dishes/events/${eventId}`, data).then((r) => r.data);

export const updateDish = (dishId, data) =>
  http.put(`/dishes/${dishId}`, data).then((r) => r.data);

export const deleteDish = (dishId) =>
  http.delete(`/dishes/${dishId}`).then((r) => r.data);

export const updateDishAllergens = (dishId, allergens) =>
  http.put(`/dishes/${dishId}/allergens`, { allergens }).then((r) => r.data);

// ---- Menus ----
export const getMenus = () => http.get("/menus/").then((r) => r.data);
export const getMenu = (name) => http.get(`/menus/${name}`).then((r) => r.data);

// ---- Logs ----
export const getAllLogs = () => http.get("/logs/").then((r) => r.data);

// ---- Allergens ----
export const getAllergens = () => http.get("/allergens").then((r) => r.data);

export default http;
