// Notices Page

async function renderNoticesPage() {
    try {
        showLoading('Loading notices...');
        const response = await api.getActiveNotices();
        hideLoading();

        const notices = response.notices || [];

        return `
            <section class="section">
                <div class="container container-narrow">
                    <div class="text-center mb-2xl">
                        <h1>Notices & Announcements</h1>
                        <p class="text-secondary">Stay updated with the latest news and announcements</p>
                    </div>

                    ${notices.length > 0 ? `
                        <div style="display: flex; flex-direction: column; gap: var(--space-xl);">
                            ${notices.map(notice => renderNoticeCard(notice)).join('')}
                        </div>
                    ` : renderEmptyState('No active notices at the moment', '📢')}
                </div>
            </section>
        `;
    } catch (error) {
        hideLoading();
        console.error('Error loading notices:', error);
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error loading notices:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}
