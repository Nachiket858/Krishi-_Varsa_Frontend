// API Client for Krishi Varsa Backend
// Base URL configuration and all API endpoint methods

const API_BASE_URL = 'https://krushivarsa.onrender.com/api';

// API Client Class
class APIClient {
    constructor(baseURL) {
        this.baseURL = baseURL;
    }

    // Get auth token from localStorage
    getToken() {
        return localStorage.getItem('token');
    }

    // Set auth token in localStorage
    setToken(token) {
        localStorage.setItem('token', token);
    }

    // Remove auth token
    clearToken() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    // Make HTTP request
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const token = this.getToken();

        const config = {
            ...options,
            headers: {
                ...options.headers,
            },
        };

        // Add authorization header if token exists
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        // Add content-type for JSON if not FormData
        if (!(options.body instanceof FormData)) {
            config.headers['Content-Type'] = 'application/json';
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                // Handle specific error codes
                if (response.status === 401) {
                    // Unauthorized - clear token and redirect to login
                    this.clearToken();
                    window.location.hash = '#/login';
                    throw new Error(data.message || 'Unauthorized');
                }
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // ========================================
    // Auth Endpoints
    // ========================================
    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    }

    async login(credentials) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });

        if (data.success && data.token) {
            this.setToken(data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
    }

    async getProfile() {
        return this.request('/auth/profile', {
            method: 'GET',
        });
    }

    async updateProfile(profileData) {
        return this.request('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData),
        });
    }

    // ========================================
    // User Endpoints (Admin only)
    // ========================================
    async getPendingUsers() {
        return this.request('/users/pending', {
            method: 'GET',
        });
    }

    async approveUser(userId, approvalData) {
        return this.request(`/users/${userId}/approve`, {
            method: 'PUT',
            body: JSON.stringify(approvalData),
        });
    }

    async getAllUsers() {
        return this.request('/users', {
            method: 'GET',
        });
    }

    async deleteUser(userId) {
        return this.request(`/users/${userId}`, {
            method: 'DELETE',
        });
    }

    // ========================================
    // Crop Endpoints
    // ========================================
    async getAllCrops() {
        return this.request('/crops', {
            method: 'GET',
        });
    }

    async getCropById(cropId) {
        return this.request(`/crops/${cropId}`, {
            method: 'GET',
        });
    }

    async createCrop(cropData) {
        return this.request('/crops', {
            method: 'POST',
            body: JSON.stringify(cropData),
        });
    }

    async updateCrop(cropId, cropData) {
        return this.request(`/crops/${cropId}`, {
            method: 'PUT',
            body: JSON.stringify(cropData),
        });
    }

    async deleteCrop(cropId) {
        return this.request(`/crops/${cropId}`, {
            method: 'DELETE',
        });
    }

    // ========================================
    // Variety Endpoints
    // ========================================
    async getAllVarieties(queryParams = {}) {
        const params = new URLSearchParams(queryParams);
        const query = params.toString() ? `?${params.toString()}` : '';
        return this.request(`/varieties${query}`, {
            method: 'GET',
        });
    }

    async getVarietyById(varietyId) {
        return this.request(`/varieties/${varietyId}`, {
            method: 'GET',
        });
    }

    async getUserVarieties() {
        return this.request('/varieties/user/mine', {
            method: 'GET',
        });
    }

    async createVariety(formData) {
        // formData should be a FormData object for image upload
        return this.request('/varieties', {
            method: 'POST',
            body: formData,
        });
    }

    async updateVariety(varietyId, formData) {
        return this.request(`/varieties/${varietyId}`, {
            method: 'PUT',
            body: formData,
        });
    }

    async deleteVariety(varietyId) {
        return this.request(`/varieties/${varietyId}`, {
            method: 'DELETE',
        });
    }

    async getPendingVerifications() {
        return this.request('/varieties/admin/pending', {
            method: 'GET',
        });
    }

    async verifyVariety(varietyId, verificationData) {
        return this.request(`/varieties/${varietyId}/verify`, {
            method: 'PUT',
            body: JSON.stringify(verificationData),
        });
    }

    // ========================================
    // Admin Endpoints
    // ========================================
    async getDashboardStats() {
        return this.request('/admin/dashboard/stats', {
            method: 'GET',
        });
    }

    async createNotice(noticeData) {
        return this.request('/admin/notices', {
            method: 'POST',
            body: JSON.stringify(noticeData),
        });
    }

    async getAllNotices() {
        return this.request('/admin/notices', {
            method: 'GET',
        });
    }

    async updateNotice(noticeId, noticeData) {
        return this.request(`/admin/notices/${noticeId}`, {
            method: 'PUT',
            body: JSON.stringify(noticeData),
        });
    }

    async deleteNotice(noticeId) {
        return this.request(`/admin/notices/${noticeId}`, {
            method: 'DELETE',
        });
    }

    // ========================================
    // Public Endpoints (no auth required)
    // ========================================
    async getAllPublicCrops() {
        return this.request('/public/crops', {
            method: 'GET',
        });
    }

    async getAllPublicVarieties(queryParams = {}) {
        const params = new URLSearchParams(queryParams);
        const query = params.toString() ? `?${params.toString()}` : '';
        return this.request(`/public/varieties${query}`, {
            method: 'GET',
        });
    }

    async getPublicVarietyById(varietyId) {
        return this.request(`/public/varieties/${varietyId}`, {
            method: 'GET',
        });
    }

    async getActiveNotices() {
        return this.request('/public/notices', {
            method: 'GET',
        });
    }

    async getStatistics() {
        return this.request('/public/statistics', {
            method: 'GET',
        });
    }
}

// Create and export API instance
const api = new APIClient(API_BASE_URL);
