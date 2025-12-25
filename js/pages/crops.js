// Crops Page
// Browse all crops in the database

async function renderCropsPage() {
    try {
        showLoading('Loading crops...');
        const response = await api.getAllPublicCrops();
        hideLoading();

        const crops = response.crops || [];

        return `
            <section class="section">
                <div class="container">
                    <div class="text-center mb-2xl">
                        <h1>Crop Database</h1>
                        <p class="text-secondary">Explore different crop types documented in our platform</p>
                    </div>

                    ${crops.length > 0 ? `
                        <div class="card-grid">
                            ${crops.map(crop => renderCropCard(crop)).join('')}
                        </div>
                    ` : renderEmptyState('No crops found', '🌾')}
                </div>
            </section>
        `;
    } catch (error) {
        hideLoading();
        console.error('Error loading crops:', error);
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error loading crops:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}
