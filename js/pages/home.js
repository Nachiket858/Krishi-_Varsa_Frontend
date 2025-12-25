// Home Page
// Landing page with hero section and featured content

async function renderHomePage() {
    try {
        // Fetch statistics
        const statsData = await api.getStatistics();
        const stats = statsData.statistics || {};

        // Fetch recent varieties
        const varietiesData = await api.getAllPublicVarieties({ limit: 6 });
        const varieties = varietiesData.varieties || [];

        // Fetch active notices
        const noticesData = await api.getActiveNotices();
        const notices = (noticesData.notices || []).slice(0, 3);

        return `
            <!-- Hero Section -->
            <section class="hero">
                <div class="container hero-content">
                    <h1>🌾 Preserve Crop Diversity</h1>
                    <p>
                        Join us in documenting and conserving traditional and improved crop varieties
                        for future generations. Together, we can protect our agricultural heritage.
                    </p>
                    <div class="hero-buttons">
                        <a href="#/varieties" class="btn btn-lg btn-outline-white">Explore Varieties</a>
                        <a href="#/register" class="btn btn-lg btn-secondary">Become a Contributor</a>
                    </div>
                </div>
            </section>

            <!-- Statistics Section -->
            <section class="section">
                <div class="container">
                    <h2 class="text-center">Platform Impact</h2>
                    <div class="stats-grid">
                        ${renderStatCard('Total Crops', stats.totalCrops || 0, '🌾')}
                        ${renderStatCard('Total Varieties', stats.totalVarieties || 0, '🌱')}

                    </div>
                </div>
            </section>

            <!-- Featured Varieties -->
            <section class="section" style="background: white; padding: var(--space-3xl) 0;">
                <div class="container">
                    <h2 class="text-center mb-lg">Recently Added Varieties</h2>
                    ${varieties.length > 0 ? `
                        <div class="card-grid">
                            ${varieties.map(variety => renderVarietyCard(variety)).join('')}
                        </div>
                        <div class="text-center mt-xl">
                            <a href="#/varieties" class="btn btn-primary">View All Varieties</a>
                        </div>
                    ` : renderEmptyState('No varieties yet. Be the first to contribute!', '🌱')}
                </div>
            </section>

            <!-- Features Section -->
            <section class="section">
                <div class="container">
                    <h2 class="text-center mb-2xl">Why Krishi Varsa?</h2>
                    <div class="card-grid">
                        <div class="card card-glass">
                            <div class="card-body text-center">
                                <div style="font-size: 3rem; margin-bottom: var(--space-md);">📚</div>
                                <h3>Document Diversity</h3>
                                <p>Comprehensive documentation of traditional landraces, improved varieties, hybrids, and wild relatives.</p>
                            </div>
                        </div>
                        <div class="card card-glass">
                            <div class="card-body text-center">
                                <div style="font-size: 3rem; margin-bottom: var(--space-md);">🔍</div>
                                <h3>Verified Information</h3>
                                <p>All submissions are reviewed and verified by agricultural experts to ensure accuracy.</p>
                            </div>
                        </div>
                        <div class="card card-glass">
                            <div class="card-body text-center">
                                <div style="font-size: 3rem; margin-bottom: var(--space-md);">🌍</div>
                                <h3>Community Driven</h3>
                                <p>Farmers, institutions, and organizations collaborate to preserve agricultural heritage.</p>
                            </div>
                        </div>
                        <div class="card card-glass">
                            <div class="card-body text-center">
                                <div style="font-size: 3rem; margin-bottom: var(--space-md);">📊</div>
                                <h3>Conservation Status</h3>
                                <p>Track threat levels and conservation needs of different crop varieties.</p>
                            </div>
                        </div>
                        <div class="card card-glass">
                            <div class="card-body text-center">
                                <div style="font-size: 3rem; margin-bottom: var(--space-md);">📍</div>
                                <h3>Geographic Mapping</h3>
                                <p>Discover where different varieties are grown across regions.</p>
                            </div>
                        </div>
                        <div class="card card-glass">
                            <div class="card-body text-center">
                                <div style="font-size: 3rem; margin-bottom: var(--space-md);">🤝</div>
                                <h3>Open Access</h3>
                                <p>Public database accessible to researchers, farmers, and enthusiasts worldwide.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Notices Section -->
            ${notices.length > 0 ? `
                <section class="section" style="background: white; padding: var(--space-3xl) 0;">
                    <div class="container container-narrow">
                        <h2 class="text-center mb-xl">Latest Notices</h2>
                        <div style="display: flex; flex-direction: column; gap: var(--space-lg);">
                            ${notices.map(notice => renderNoticeCard(notice)).join('')}
                        </div>
                        <div class="text-center mt-xl">
                            <a href="#/notices" class="btn btn-outline">View All Notices</a>
                        </div>
                    </div>
                </section>
            ` : ''}

            <!-- Call to Action -->
            <section class="section" style="background: var(--gradient-primary); color: white;">
                <div class="container text-center">
                    <h2 style="color: white;">Ready to Contribute?</h2>
                    <p style="color: rgba(255, 255, 255, 0.95); max-width: 600px; margin: 0 auto var(--space-xl);">
                        Join our community of farmers, researchers, and institutions dedicated to preserving crop diversity.
                        Your local knowledge can make a global impact.
                    </p>
                    ${auth.isAuthenticated() ? `
                        <a href="#/dashboard" class="btn btn-lg btn-outline-white">Go to Dashboard</a>
                    ` : `
                        <div class="hero-buttons">
                            <a href="#/register" class="btn btn-lg btn-outline-white">Register Now</a>
                            <a href="#/login" class="btn btn-lg btn-secondary">Login</a>
                        </div>
                    `}
                </div>
            </section>
        `;
    } catch (error) {
        console.error('Error loading home page:', error);
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error loading home page:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}
