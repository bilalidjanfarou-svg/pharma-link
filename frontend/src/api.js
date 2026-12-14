import axios from "axios";

// En production, l'adresse du backend vient de la variable VITE_API_URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
});

// Ajoute automatiquement le token à chaque requête (sauf la connexion)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && !config.url.includes("/login/")) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

export default api;