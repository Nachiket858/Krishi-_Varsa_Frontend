// Varieties Page
// Browse all varieties with filtering

let currentFilters = {};

async function renderVarietiesPage() {
    try {
        showLoading('Loading varieties...');
        const response = await api.getAllPublicVarieties(currentFilters);
        const cropsResponse = await api.getAllPublicCrops();
        hideLoading();

        const varieties = response.varieties || [];
        const crops = cropsResponse.crops || [];

        return `
            <section class="section">
                <div class="container">
                    <div class="text-center mb-xl">
                        <h1>Variety Database</h1>
                        <p class="text-secondary">Browse all documented crop varieties</p>
                    </div>

                    <!-- Filters -->
                    <div class="card mb-xl">
                        <div class="card-body">
                            <h3 class="mb-md">Filter Varieties</h3>
                            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-md);">
                                <div class="form-group mb-0">
                                    <label class="form-label">Crop Type</label>
                                    <select class="form-select" id="filter-crop" onchange="applyVarietyFilters()">
                                        <option value="">All Crops</option>
                                        ${crops.map(crop => `
                                            <option value="${crop._id}">${crop.name}</option>
                                        `).join('')}
                                    </select>
                                </div>
                                <div class="form-group mb-0">
                                    <label class="form-label">Variety Type</label>
                                    <select class="form-select" id="filter-type" onchange="applyVarietyFilters()">
                                        <option value="">All Types</option>
                                        <option value="traditional_landrace">Traditional Landrace</option>
                                        <option value="improved_variety">Improved Variety</option>
                                        <option value="hybrid">Hybrid</option>
                                        <option value="wild_relative">Wild Relative</option>
                                    </select>
                                </div>
                                <div class="form-group mb-0">
                                    <label class="form-label">Verification Status</label>
                                    <select class="form-select" id="filter-status" onchange="applyVarietyFilters()">
                                        <option value="">All Status</option>
                                        <option value="verified">Verified</option>
                                        <option value="pending">Pending</option>
                                    </select>
                                </div>
                                <div class="form-group mb-0">
                                    <label class="form-label">Threat Level</label>
                                    <select class="form-select" id="filter-threat" onchange="applyVarietyFilters()">
                                        <option value="">All Levels</option>
                                        <option value="critically_endangered">Critically Endangered</option>
                                        <option value="endangered">Endangered</option>
                                        <option value="vulnerable">Vulnerable</option>
                                        <option value="not_threatened">Not Threatened</option>
                                    </select>
                                </div>
                            </div>
                            ${Object.keys(currentFilters).length > 0 ? `
                                <button class="btn btn-outline btn-sm mt-md" onclick="clearVarietyFilters()">
                                    Clear Filters
                                </button>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Varieties Grid -->
                    ${varieties.length > 0 ? `
                        <div class="card-grid">
                            ${varieties.map(variety => renderVarietyCard(variety)).join('')}
                        </div>
                    ` : renderEmptyState('No varieties found matching your filters', '🌱')}
                </div>
            </section>
        `;
    } catch (error) {
        hideLoading();
        console.error('Error loading varieties:', error);
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error loading varieties:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}

function applyVarietyFilters() {
    const cropFilter = document.getElementById('filter-crop')?.value;
    const typeFilter = document.getElementById('filter-type')?.value;
    const statusFilter = document.getElementById('filter-status')?.value;
    const threatFilter = document.getElementById('filter-threat')?.value;

    currentFilters = {};

    if (cropFilter) currentFilters.crop = cropFilter;
    if (typeFilter) currentFilters.type = typeFilter;
    if (statusFilter) currentFilters.verificationStatus = statusFilter;
    if (threatFilter) currentFilters.threatLevel = threatFilter;

    // Reload the page with filters
    window.app.loadPage();
}

function clearVarietyFilters() {
    currentFilters = {};
    window.app.loadPage();
}
