import axios from 'axios';

// URL de votre backend (le port 5000 que vous utilisez)
const API_URL = 'http://localhost:5000/api';

// Création de l'instance axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 secondes timeout
});

// Intercepteur pour ajouter automatiquement le token d'authentification
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs de réponse
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    // Gestion des erreurs spécifiques
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Non authentifié - rediriger vers login
          console.warn('Token expiré ou invalide');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          // Optionnel: redirection vers login
          // window.location.href = '/login';
          break;
          
        case 403:
          console.error('Accès interdit');
          break;
          
        case 404:
          console.error('Ressource non trouvée');
          break;
          
        case 500:
          console.error('Erreur serveur');
          break;
          
        default:
          console.error(`Erreur ${status}:`, data?.message || 'Erreur inconnue');
      }
    } else if (error.request) {
      // La requête a été faite mais aucune réponse reçue
      console.error('Pas de réponse du serveur. Vérifiez votre connexion.');
    } else {
      // Erreur dans la configuration de la requête
      console.error('Erreur de configuration:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// Fonctions utilitaires pour les requêtes courantes
export const get = (url, config = {}) => api.get(url, config);
export const post = (url, data = {}, config = {}) => api.post(url, data, config);
export const put = (url, data = {}, config = {}) => api.put(url, data, config);
export const patch = (url, data = {}, config = {}) => api.patch(url, data, config);
export const del = (url, config = {}) => api.delete(url, config);

// Export de l'instance par défaut et nommée
export { api };
export default api;