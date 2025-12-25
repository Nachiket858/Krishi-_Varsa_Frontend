// Authentication Manager
// Handles user authentication state and permissions

class AuthManager {
    constructor() {
        this.user = null;
        this.token = null;
        this.loadFromStorage();
    }

    // Load auth data from localStorage
    loadFromStorage() {
        this.token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                this.user = JSON.parse(userStr);
            } catch (e) {
                console.error('Error parsing user data:', e);
                this.clearAuth();
            }
        }
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.token && !!this.user;
    }

    // Check if user is approved
    isApproved() {
        return this.user && (this.user.isApproved || this.user.status === 'approved');
    }

    // Get current user
    getUser() {
        return this.user;
    }

    // Get user role
    getRole() {
        return this.user?.role || null;
    }

    // Check if user has specific role
    hasRole(...roles) {
        const userRole = this.getRole();
        return roles.includes(userRole);
    }

    // Check if user is admin
    isAdmin() {
        return this.hasRole('admin');
    }

    // Check if user is farmer
    isFarmer() {
        return this.hasRole('farmer');
    }

    // Check if user is institution
    isInstitution() {
        return this.hasRole('institution');
    }

    // Set authentication data after login
    setAuth(token, user) {
        this.token = token;
        this.user = user;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
    }

    // Update user data
    updateUser(userData) {
        this.user = { ...this.user, ...userData };
        localStorage.setItem('user', JSON.stringify(this.user));
    }

    // Clear authentication data
    clearAuth() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    // Logout
    logout() {
        this.clearAuth();
        window.location.hash = '#/';
        // Reload to reset app state
        setTimeout(() => window.location.reload(), 100);
    }

    // Require authentication
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.hash = '#/login';
            return false;
        }
        return true;
    }

    // Require approval
    requireApproval() {
        if (!this.isAuthenticated()) {
            window.location.hash = '#/login';
            return false;
        }
        if (!this.isApproved()) {
            showToast('Your account is pending approval', 'warning');
            window.location.hash = '#/profile';
            return false;
        }
        return true;
    }

    // Require specific role
    requireRole(...roles) {
        if (!this.requireAuth()) {
            return false;
        }
        if (!this.hasRole(...roles)) {
            showToast('Access denied. Insufficient permissions.', 'danger');
            window.location.hash = '#/';
            return false;
        }
        return true;
    }

    // Require admin role
    requireAdmin() {
        return this.requireRole('admin');
    }

    // Get auth header for API requests
    getAuthHeader() {
        return this.token ? { 'Authorization': `Bearer ${this.token}` } : {};
    }
}

// Create and export auth manager instance
const auth = new AuthManager();
