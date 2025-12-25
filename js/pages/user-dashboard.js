// User Dashboard
// For farmers and institutions to manage their varieties

async function renderUserDashboardPage() {
    if (!auth.requireApproval()) {
        return '<div class="container section"><p>Redirecting...</p></div>';
    }

    const view = window.location.hash.split('/')[2] || 'overview';

    if (view === 'add') {
        return renderAddVarietyForm();
    } else if (view === 'edit') {
        const varietyId = window.location.hash.split('/')[3];
        return renderEditVarietyForm(varietyId);
    } else {
        return renderDashboardOverview();
    }
}

async function renderDashboardOverview() {
    try {
        showLoading('Loading dashboard...');
        const varietiesResponse = await api.getUserVarieties();
        hideLoading();

        const varieties = varietiesResponse.varieties || [];
        const pendingCount = varieties.filter(v => v.verificationStatus === 'pending').length;
        const verifiedCount = varieties.filter(v => v.verificationStatus === 'verified').length;
        const rejectedCount = varieties.filter(v => v.verificationStatus === 'rejected').length;

        return `
            <section class="section">
                <div class="container">
                    <div class="flex justify-between items-center mb-2xl">
                        <div>
                            <h1>My Dashboard</h1>
                            <p class="text-secondary">Manage your crop variety contributions</p>
                        </div>
                        <a href="#/dashboard/add" class="btn btn-primary">
                            ➕ Add New Variety
                        </a>
                    </div>

                    <!-- Stats -->
                    <div class="stats-grid">
                        ${renderStatCard('Total Varieties', varieties.length, '🌱')}
                        ${renderStatCard('Verified', verifiedCount, '✓')}
                        ${renderStatCard('Pending', pendingCount, '⏳')}
                        ${renderStatCard('Rejected', rejectedCount, '✕')}
                    </div>

                    <!-- Varieties List -->
                    <div class="card mt-2xl">
                        <div class="card-header">
                            <h3 class="card-title mb-0">My Varieties</h3>
                        </div>
                        <div class="card-body">
                            ${varieties.length > 0 ? `
                                <div class="table-container">
                                    <table class="table">
                                        <thead>
                                            <tr>
                                                <th>Image</th>
                                                <th>Name</th>
                                                <th>Crop</th>
                                                <th>Type</th>
                                                <th>Status</th>
                                                <th>Added On</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${varieties.map(variety => {
            const placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50"%3E%3Crect width="50" height="50" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="10"%3ENo Image%3C/text%3E%3C/svg%3E';

            // Robust image URL generation
            let imageSrc = placeholder;
            if (variety.image && variety.image !== '' && variety.image !== 'null') {
                const filename = variety.image.toString().replace(/\\/g, '/').split('/').pop();
                const contentBaseUrl = API_BASE_URL.replace(/\/api\/?$/, '');
                imageSrc = `${contentBaseUrl}/uploads/images/${filename}`;
            }

            const cropName = variety.crop?.name || 'Unknown';

            return `
                                                    <tr>
                                                        <td>
                                                            <img 
                                                                src="${imageSrc}" 
                                                                alt="${variety.name}" 
                                                                style="width: 50px; height: 50px; object-fit: cover; border-radius: var(--radius-sm);"
                                                                onerror="if(window.fallbackLoadImage) window.fallbackLoadImage(this, '${imageSrc}')"
                                                            >
                                                        </td>
                                                        <td><strong>${variety.name}</strong></td>
                                                        <td>${cropName}</td>
                                                        <td style="text-transform: capitalize;">${variety.type?.replace(/_/g, ' ')}</td>
                                                        <td>${getBadgeByStatus(variety.verificationStatus)}</td>
                                                        <td>${formatDate(variety.createdAt)}</td>
                                                        <td>
                                                            <div style="display: flex; gap: var(--space-sm);">
                                                                <button 
                                                                    class="btn btn-sm btn-outline" 
                                                                    onclick="window.location.hash='#/varieties/${variety._id}'"
                                                                    title="View"
                                                                >👁️</button>
                                                                <button 
                                                                    class="btn btn-sm btn-outline" 
                                                                    onclick="window.location.hash='#/dashboard/edit/${variety._id}'"
                                                                    title="Edit"
                                                                >✏️</button>
                                                                <button 
                                                                    class="btn btn-sm btn-danger" 
                                                                    onclick="confirmDeleteVariety('${variety._id}')"
                                                                    title="Delete"
                                                                >🗑️</button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                `;
        }).join('')}
                                        </tbody>
                                    </table>
                                </div>
                            ` : renderEmptyState('No varieties submitted yet. Click "Add New Variety" to get started!', '🌱')}
                        </div>
                    </div>
                </div>
            </section>
        `;
    } catch (error) {
        hideLoading();
        console.error('Error loading dashboard:', error);
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error loading dashboard:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}

async function renderAddVarietyForm() {
    try {
        showLoading('Loading form...');
        const cropsResponse = await api.getAllPublicCrops();
        hideLoading();

        const crops = cropsResponse.crops || [];

        return `
            <section class="section">
                <div class="container" style="max-width: 900px;">
                    <button class="btn btn-outline mb-lg" onclick="window.location.hash='#/dashboard'">
                        ← Back to Dashboard
                    </button>

                    <div class="card">
                        <div class="card-header">
                            <h2 class="card-title">Add New Variety</h2>
                            <p class="card-subtitle">Submit a new crop variety for verification</p>
                        </div>
                        <div class="card-body">
                            <form id="variety-form" onsubmit="handleAddVariety(event)">
                                ${renderFormField({
            type: 'select',
            name: 'crop',
            label: 'Crop',
            required: true,
            options: crops.map(crop => ({ value: crop._id, label: crop.name }))
        })}

                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg);">
                                    <div>
                                        ${renderFormField({
            type: 'text',
            name: 'name',
            label: 'Variety Name',
            placeholder: 'Enter variety name',
            required: true
        })}
                                    </div>
                                    <div>
                                        ${renderFormField({
            type: 'select',
            name: 'type',
            label: 'Variety Type',
            required: true,
            options: [
                { value: 'traditional_landrace', label: 'Traditional Landrace' },
                { value: 'improved_variety', label: 'Improved Variety' },
                { value: 'hybrid', label: 'Hybrid' },
                { value: 'wild_relative', label: 'Wild Relative' }
            ]
        })}
                                    </div>
                                </div>

                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg);">
                                    <div>
                                        ${renderFormField({
            type: 'select',
            name: 'germplasmType',
            label: 'Germplasm Type',
            required: true,
            options: [
                { value: 'traditional_landraces', label: 'Traditional Landraces' },
                { value: 'improved_varieties', label: 'Improved Varieties' },
                { value: 'hybrids', label: 'Hybrids' },
                { value: 'wild_relatives', label: 'Wild Relatives' }
            ]
        })}
                                    </div>
                                    <div>
                                        ${renderFormField({
            type: 'select',
            name: 'threatLevel',
            label: 'Threat Level',
            required: false,
            options: [
                { value: 'not_threatened', label: 'Not Threatened' },
                { value: 'vulnerable', label: 'Vulnerable' },
                { value: 'endangered', label: 'Endangered' },
                { value: 'critically_endangered', label: 'Critically Endangered' }
            ]
        })}
                                    </div>
                                </div>

                                <h4 class="mt-xl mb-md">Location Information</h4>
                                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: var(--space-lg);">
                                    <div>
                                        ${renderFormField({
            type: 'text',
            name: 'village',
            label: 'Village/Town',
            placeholder: 'Enter village'
        })}
                                    </div>
                                    <div>
                                        ${renderFormField({
            type: 'text',
            name: 'district',
            label: 'District',
            placeholder: 'Enter district'
        })}
                                    </div>
                                    <div>
                                        ${renderFormField({
            type: 'text',
            name: 'state',
            label: 'State',
            placeholder: 'Enter state'
        })}
                                    </div>
                                </div>

                                ${renderFormField({
            type: 'tel',
            name: 'contactNumber',
            label: 'Contact Number',
            placeholder: 'Enter contact number'
        })}

                                ${renderFormField({
            type: 'textarea',
            name: 'detailedDescription',
            label: 'Detailed Description',
            placeholder: 'Provide detailed description of the variety'
        })}

                                ${renderFormField({
            type: 'text',
            name: 'specialCharacteristics',
            label: 'Special Characteristics',
            placeholder: 'Enter characteristics separated by commas',
            helpText: 'Separate multiple characteristics with commas (e.g., drought resistant, high yield, disease resistant)'
        })}

                                ${renderFormField({
            type: 'textarea',
            name: 'notes',
            label: 'Additional Notes',
            placeholder: 'Any additional information'
        })}

                                ${renderFormField({
            type: 'file',
            name: 'image',
            label: 'Variety Image',
            helpText: 'Upload a clear image of the variety'
        })}

                                <div class="flex gap-md mt-xl">
                                    <button type="submit" class="btn btn-primary btn-lg">
                                        Submit Variety
                                    </button>
                                    <button type="button" class="btn btn-outline btn-lg" onclick="window.location.hash='#/dashboard'">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        `;
    } catch (error) {
        hideLoading();
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error loading form:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}

async function renderEditVarietyForm(varietyId) {
    try {
        showLoading('Loading variety...');
        const [varietyResponse, cropsResponse] = await Promise.all([
            api.getVarietyById(varietyId),
            api.getAllPublicCrops()
        ]);
        hideLoading();

        const variety = varietyResponse.variety;
        const crops = cropsResponse.crops || [];

        return `
            <section class="section">
                <div class="container" style="max-width: 900px;">
                    <button class="btn btn-outline mb-lg" onclick="window.location.hash='#/dashboard'">
                        ← Back to Dashboard
                    </button>

                    <div class="card">
                        <div class="card-header">
                            <h2 class="card-title">Edit Variety</h2>
                            <p class="card-subtitle">Update variety information</p>
                        </div>
                        <div class="card-body">
                            <form id="variety-edit-form" onsubmit="handleUpdateVariety(event, '${varietyId}')">
                                ${renderFormField({
            type: 'select',
            name: 'crop',
            label: 'Crop',
            value: variety.crop?._id || variety.crop,
            required: true,
            options: crops.map(crop => ({ value: crop._id, label: crop.name }))
        })}

                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg);">
                                    <div>
                                        ${renderFormField({
            type: 'text',
            name: 'name',
            label: 'Variety Name',
            value: variety.name,
            required: true
        })}
                                    </div>
                                    <div>
                                        ${renderFormField({
            type: 'select',
            name: 'type',
            label: 'Variety Type',
            value: variety.type,
            required: true,
            options: [
                { value: 'traditional_landrace', label: 'Traditional Landrace' },
                { value: 'improved_variety', label: 'Improved Variety' },
                { value: 'hybrid', label: 'Hybrid' },
                { value: 'wild_relative', label: 'Wild Relative' }
            ]
        })}
                                    </div>
                                </div>

                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg);">
                                    <div>
                                        ${renderFormField({
            type: 'select',
            name: 'germplasmType',
            label: 'Germplasm Type',
            value: variety.germplasmType,
            required: true,
            options: [
                { value: 'traditional_landraces', label: 'Traditional Landraces' },
                { value: 'improved_varieties', label: 'Improved Varieties' },
                { value: 'hybrids', label: 'Hybrids' },
                { value: 'wild_relatives', label: 'Wild Relatives' }
            ]
        })}
                                    </div>
                                    <div>
                                        ${renderFormField({
            type: 'select',
            name: 'threatLevel',
            label: 'Threat Level',
            value: variety.threatLevel,
            options: [
                { value: 'not_threatened', label: 'Not Threatened' },
                { value: 'vulnerable', label: 'Vulnerable' },
                { value: 'endangered', label: 'Endangered' },
                { value: 'critically_endangered', label: 'Critically Endangered' }
            ]
        })}
                                    </div>
                                </div>

                                <h4 class="mt-xl mb-md">Location Information</h4>
                                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: var(--space-lg);">
                                    <div>
                                        ${renderFormField({
            type: 'text',
            name: 'village',
            label: 'Village/Town',
            value: variety.location?.village || ''
        })}
                                    </div>
                                    <div>
                                        ${renderFormField({
            type: 'text',
            name: 'district',
            label: 'District',
            value: variety.location?.district || ''
        })}
                                    </div>
                                    <div>
                                        ${renderFormField({
            type: 'text',
            name: 'state',
            label: 'State',
            value: variety.location?.state || ''
        })}
                                    </div>
                                </div>

                                ${renderFormField({
            type: 'tel',
            name: 'contactNumber',
            label: 'Contact Number',
            value: variety.contactNumber || ''
        })}

                                ${renderFormField({
            type: 'textarea',
            name: 'detailedDescription',
            label: 'Detailed Description',
            value: variety.detailedDescription || ''
        })}

                                ${renderFormField({
            type: 'text',
            name: 'specialCharacteristics',
            label: 'Special Characteristics',
            value: variety.specialCharacteristics?.join(', ') || '',
            helpText: 'Separate multiple characteristics with commas'
        })}

                                ${renderFormField({
            type: 'textarea',
            name: 'notes',
            label: 'Additional Notes',
            value: variety.notes || ''
        })}

                                ${variety.image ? (() => {
                const filename = variety.image.toString().replace(/\\/g, '/').split('/').pop();
                const contentBaseUrl = API_BASE_URL.replace(/\/api\/?$/, '');
                return `
                                    <div class="form-group">
                                        <label class="form-label">Current Image</label>
                                        <img src="${contentBaseUrl}/uploads/images/${filename}" alt="${variety.name}" style="max-width: 200px; border-radius: var(--radius-md);" onerror="this.style.display='none'">
                                    </div>
                                    `;
            })() : ''}

                                ${renderFormField({
                type: 'file',
                name: 'image',
                label: 'Update Image',
                helpText: 'Leave empty to keep current image'
            })}

                                <div class="flex gap-md mt-xl">
                                    <button type="submit" class="btn btn-primary btn-lg">
                                        Update Variety
                                    </button>
                                    <button type="button" class="btn btn-outline btn-lg" onclick="window.location.hash='#/dashboard'">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        `;
    } catch (error) {
        hideLoading();
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error loading variety:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}

// Event Handlers
async function handleAddVariety(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    // Convert special characteristics from comma-separated to array
    const characteristics = formData.get('specialCharacteristics');
    if (characteristics) {
        formData.delete('specialCharacteristics');
        characteristics.split(',').forEach(char => {
            formData.append('specialCharacteristics', char.trim());
        });
    }

    // Add location as nested object
    const village = formData.get('village');
    const district = formData.get('district');
    const state = formData.get('state');

    formData.delete('village');
    formData.delete('district');
    formData.delete('state');

    formData.append('location[village]', village || '');
    formData.append('location[district]', district || '');
    formData.append('location[state]', state || '');

    try {
        showLoading('Submitting variety...');
        const response = await api.createVariety(formData);
        hideLoading();

        if (response.success) {
            showToast('Variety submitted successfully! Awaiting verification.', 'success');
            window.location.hash = '#/dashboard';
        } else {
            showToast(response.message || 'Submission failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Submission failed', 'danger');
    }
}

async function handleUpdateVariety(event, varietyId) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    // Convert special characteristics
    const characteristics = formData.get('specialCharacteristics');
    if (characteristics) {
        formData.delete('specialCharacteristics');
        characteristics.split(',').forEach(char => {
            if (char.trim()) formData.append('specialCharacteristics', char.trim());
        });
    }

    // Add location
    const village = formData.get('village');
    const district = formData.get('district');
    const state = formData.get('state');

    formData.delete('village');
    formData.delete('district');
    formData.delete('state');

    formData.append('location[village]', village || '');
    formData.append('location[district]', district || '');
    formData.append('location[state]', state || '');

    try {
        showLoading('Updating variety...');
        const response = await api.updateVariety(varietyId, formData);
        hideLoading();

        if (response.success) {
            showToast('Variety updated successfully!', 'success');
            window.location.hash = '#/dashboard';
        } else {
            showToast(response.message || 'Update failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Update failed', 'danger');
    }
}

async function confirmDeleteVariety(varietyId) {
    showConfirm(
        'Delete Variety',
        'Are you sure you want to delete this variety? This action cannot be undone.',
        () => deleteVariety(varietyId)
    );
}

async function deleteVariety(varietyId) {
    try {
        showLoading('Deleting variety...');
        const response = await api.deleteVariety(varietyId);
        hideLoading();

        if (response.success) {
            showToast('Variety deleted successfully', 'success');
            window.app.loadPage(); // Reload dashboard
        } else {
            showToast(response.message || 'Deletion failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Deletion failed', 'danger');
    }
}

// Setup image preview after form is rendered
document.addEventListener('DOMContentLoaded', () => {
    setupImagePreview('image');
});
