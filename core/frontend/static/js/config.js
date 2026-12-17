const API_BASE_URL = window.location.origin + "/api"; // use current origin to avoid CORS/mixed-content issues in dev

const ENDPOINTS = {
    login: `${API_BASE_URL}/accounts/login/`,
    refresh: `${API_BASE_URL}/accounts/token/refresh/`,
    logout: `${API_BASE_URL}/accounts/logout/`,
};