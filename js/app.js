// Main Application
// Handles routing and page rendering

class App {
    constructor() {
        // Global helper to load images via CORS if direct load fails (e.g. due to CORP)
        window.fallbackLoadImage = async (img, urlOrData) => {
            if (img.dataset.tried === 'true') return;
            img.dataset.tried = 'true';

            try {
                // If it's already a Data URL, we shouldn't really be here unless it's broken
                if (urlOrData && urlOrData.toString().startsWith('data:')) {
                    img.src = urlOrData;
                    return;
                }

                // Use getImageUrl to normalize the URL
                let fetchUrl = typeof getImageUrl === 'function' ? getImageUrl(urlOrData) : urlOrData;

                // If still not a full URL or data URL, try to construct it (legacy)
                if (fetchUrl && !fetchUrl.startsWith('http') && !fetchUrl.startsWith('data:')) {
                    const filename = fetchUrl.replace(/\\/g, '/').split('/').pop();
                    const contentBaseUrl = API_BASE_URL.replace(/\/api\/?$/, '');
                    fetchUrl = `${contentBaseUrl}/uploads/images/${filename}`;
                }

                if (!fetchUrl || fetchUrl.startsWith('data:image/svg')) return;

                const response = await fetch(fetchUrl);
                if (response.ok) {
                    const blob = await response.blob();
                    img.src = URL.createObjectURL(blob);
                }
            } catch (err) {
                console.warn('Error fetching image fallback:', err);
                // Last resort: show placeholder
                if (typeof getImageUrl === 'function') {
                    img.src = getImageUrl(null);
                }
            }
        };

        this.routes = {
            '': renderHomePage,
            'login': renderLoginPage,
            'register': renderRegisterPage,
            'profile': renderProfilePage,
            'profile/edit': renderProfilePage,
            'crops': renderCropsPage,
            'varieties': renderVarietiesPage,
            'varieties/:id': renderVarietyDetailPage,
            'notices': renderNoticesPage,
            'dashboard': renderUserDashboardPage,
            'dashboard/add': renderUserDashboardPage,
            'dashboard/edit/:id': renderUserDashboardPage,
            'admin': renderAdminDashboardPage,
            'admin/:tab': renderAdminDashboardPage
        };

        this.init();
    }

    init() {
        // Listen to hash changes
        window.addEventListener('hashchange', () => this.loadPage());
        window.addEventListener('load', () => this.loadPage());

        // Make app globally available for other scripts
        window.app = this;
    }

    async loadPage() {
        // Get current route
        let hash = window.location.hash.slice(1) || '/';
        if (hash.startsWith('/')) hash = hash.slice(1);

        // Find matching route
        const route = this.matchRoute(hash);

        if (!route) {
            this.render404();
            return;
        }

        try {
            // Render the page
            const content = await route.handler();

            // Update the page
            const contentDiv = document.getElementById('content');
            if (contentDiv) {
                contentDiv.innerHTML = content;

                // Setup image preview if form exists
                setTimeout(() => {
                    setupImagePreview('image');
                }, 100);

                // Scroll to top
                window.scrollTo(0, 0);
            }

            // Update navigation
            this.updateNavigation();
        } catch (error) {
            console.error('Error loading page:', error);
            const contentDiv = document.getElementById('content');
            if (contentDiv) {
                contentDiv.innerHTML = `
                    <div class="container section">
                        <div class="alert alert-danger">
                            <strong>Error loading page:</strong> ${error.message}
                        </div>
                    </div>
                `;
            }
        }
    }

    matchRoute(path) {
        // Try exact match first
        if (this.routes[path]) {
            return { handler: this.routes[path], params: {} };
        }

        // Try pattern matching
        for (const [pattern, handler] of Object.entries(this.routes)) {
            // Convert pattern to regex, replacing :id and :tab with capture groups
            const regex = new RegExp('^' + pattern.replace(/:id/g, '([^/]+)').replace(/:tab/g, '([^/]+)') + '$');
            const match = path.match(regex);

            if (match) {
                return {
                    handler,
                    params: { id: match[1], tab: match[1] }
                };
            }
        }

        return null;
    }

    render404() {
        const contentDiv = document.getElementById('content');
        if (contentDiv) {
            contentDiv.innerHTML = `
                <section class="section">
                    <div class="container text-center">
                        <div class="empty-state">
                            <div class="empty-state-icon">404</div>
                            <h2>Page Not Found</h2>
                            <p class="text-secondary">The page you're looking for doesn't exist.</p>
                            <a href="#/" class="btn btn-primary mt-xl">Go Home</a>
                        </div>
                    </div>
                </section>
            `;
        }
    }

    updateNavigation() {
        // Update active nav links
        const navLinks = document.querySelectorAll('.navbar-link');
        const currentHash = window.location.hash;

        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentHash || (currentHash === '' && href === '#/')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Close mobile menu if open
        const mobileMenu = document.getElementById('navbar-menu');
        if (mobileMenu) {
            mobileMenu.classList.remove('active');
        }
    }

    refreshNavbar() {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = renderNavbar();
            navbar.replaceWith(tempDiv.firstElementChild);
            this.updateNavigation();
        }
    }

    renderApp() {
        const appDiv = document.getElementById('app');
        if (!appDiv) return;

        appDiv.innerHTML = `
            ${renderNavbar()}
            <div id="content"></div>
            ${renderFooter()}
        `;

        // Load initial page
        this.loadPage();
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.renderApp();
});
