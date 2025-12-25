// Admin Dashboard
// Comprehensive admin panel for managing the entire platform

async function renderAdminDashboardPage() {
    // Helper to load images via CORS if direct load fails (e.g. due to CORP)
    if (!window.fallbackLoadImage) {
        window.fallbackLoadImage = async (img, url) => {
            if (img.dataset.tried === 'true') return;
            img.dataset.tried = 'true';
            try {
                const response = await fetch(url);
                if (response.ok) {
                    const blob = await response.blob();
                    img.src = URL.createObjectURL(blob);
                }
            } catch (err) { console.error('Error fetching image:', err); }
        };
    }

    if (!auth.requireAdmin()) {
        return '<div class="container section"><p>Access denied...</p></div>';
    }

    const tab = window.location.hash.split('/')[2] || 'overview';

    try {
        return `
            <section class="section">
                <div class="container" style="max-width: 1400px;">
                    <h1 class="mb-lg">Admin Dashboard</h1>

                    <!-- Tabs -->
                    <div class="tabs">
                        <ul class="tabs-list">
                            <li>
                                <button 
                                    class="tab-button ${tab === 'overview' ? 'active' : ''}"
                                    onclick="window.location.hash='#/admin/overview'"
                                >Overview</button>
                            </li>
                            <li>
                                <button 
                                    class="tab-button ${tab === 'users' ? 'active' : ''}"
                                    onclick="window.location.hash='#/admin/users'"
                                >Users</button>
                            </li>
                            <li>
                                <button 
                                    class="tab-button ${tab === 'crops' ? 'active' : ''}"
                                    onclick="window.location.hash='#/admin/crops'"
                                >Crops</button>
                            </li>
                            <li>
                                <button 
                                    class="tab-button ${tab === 'varieties' ? 'active' : ''}"
                                    onclick="window.location.hash='#/admin/varieties'"
                                >Varieties</button>
                            </li>
                            <li>
                                <button 
                                    class="tab-button ${tab === 'notices' ? 'active' : ''}"
                                    onclick="window.location.hash='#/admin/notices'"
                                >Notices</button>
                            </li>
                        </ul>
                    </div>

                    <!-- Tab Content -->
                    <div id="admin-tab-content">
                        ${await renderAdminTabContent(tab)}
                    </div>
                </div>
            </section>
        `;
    } catch (error) {
        console.error('Error rendering admin dashboard:', error);
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}

async function renderAdminTabContent(tab) {
    switch (tab) {
        case 'overview':
            return renderAdminOverview();
        case 'users':
            return renderAdminUsers();
        case 'crops':
            return renderAdminCrops();
        case 'varieties':
            return renderAdminVarieties();
        case 'notices':
            return renderAdminNotices();
        default:
            return renderAdminOverview();
    }
}

// ========================================
// Overview Tab
// ========================================
async function renderAdminOverview() {
    try {
        showLoading('Loading statistics...');

        // Frontend Workaround: Calculate stats client-side because backend endpoint is unreliable
        // Fetch all necessary data in parallel
        const [usersResp, cropsResp, varietiesResp] = await Promise.all([
            api.getAllUsers(),
            api.getAllCrops({ limit: 1000 }),
            api.getAllVarieties({ limit: 1000 })
        ]);

        hideLoading();

        const users = usersResp.users || [];
        const crops = cropsResp.crops || [];
        const varieties = varietiesResp.varieties || [];

        // Calculate stats locally
        const stats = {
            totalUsers: users.length,
            pendingUsers: users.filter(u => !u.isVerified && u.status === 'pending').length, // Adjust based on user model
            totalCrops: crops.length,
            totalVarieties: varieties.length,
            verifiedVarieties: varieties.filter(v => v.verificationStatus === 'verified').length,
            pendingVerification: varieties.filter(v => v.verificationStatus === 'pending').length
        };

        // Adjust users pending logic based on actual data structure if needed
        // Assuming 'status' or 'isApproved' field exists using a wider check
        const pendingUsersCount = users.filter(u => u.status === 'pending' || (u.isApproved === false && u.role !== 'admin')).length;
        stats.pendingUsers = pendingUsersCount;

        return `
            <div class="tab-content active">
                <h2 class="mb-xl">Platform Statistics</h2>
                
                <div class="stats-grid">
                    ${renderStatCard('Total Users', stats.totalUsers || 0, '👥')}
                    
                    ${renderStatCard('Total Crops', stats.totalCrops || 0, '🌾')}
                    ${renderStatCard('Total Varieties', stats.totalVarieties || 0, '🌱')}
                    
                </div>

                ${stats.pendingUsers > 0 || stats.pendingVerification > 0 ? `
                    <div class="alert alert-info mt-2xl">
                        <strong>Action Required:</strong>
                        ${stats.pendingUsers > 0 ? `<div>• ${stats.pendingUsers} user registration(s) awaiting approval</div>` : ''}
                        ${stats.pendingVerification > 0 ? `<div>• ${stats.pendingVerification} variety/varieties awaiting verification</div>` : ''}
                    </div>
                ` : ''}
            </div>
        `;
    } catch (error) {
        hideLoading();
        return `<div class="alert alert-danger">Error loading statistics: ${error.message}</div>`;
    }
}

// ========================================
// Users Tab
// ========================================
async function renderAdminUsers() {
    try {
        showLoading('Loading users...');
        const [allUsersResp, pendingResp] = await Promise.all([
            api.getAllUsers(),
            api.getPendingUsers()
        ]);
        hideLoading();

        const allUsers = allUsersResp.users || [];
        const pendingUsers = pendingResp.users || [];

        return `
            <div class="tab-content active">
                <!-- Pending Users -->
                ${pendingUsers.length > 0 ? `
                    <div class="card mb-2xl">
                        <div class="card-header">
                            <h3 class="card-title mb-0">Pending Registrations (${pendingUsers.length})</h3>
                        </div>
                        <div class="card-body">
                            <div class="table-container">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>User Type</th>
                                            <th>Contact</th>
                                            <th>Location</th>
                                            <th>Registered</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${pendingUsers.map(user => `
                                            <tr>
                                                <td><strong>${user.name}</strong></td>
                                                <td>${user.email}</td>
                                                <td style="text-transform: capitalize;">${user.role}</td>
                                                <td style="text-transform: capitalize;">${user.userType?.replace(/_/g, ' ')}</td>
                                                <td>${user.contactNumber || '-'}</td>
                                                <td>${user.location?.district || '-'}, ${user.location?.state || '-'}</td>
                                                <td>${formatDate(user.createdAt)}</td>
                                                <td>
                                                    <div style="display: flex; gap: var(--space-sm);">
                                                        <button class="btn btn-sm btn-primary" onclick="approveUserAction('${user._id}', true)">
                                                            ✓ Approve
                                                        </button>
                                                        <button class="btn btn-sm btn-danger" onclick="approveUserAction('${user._id}', false)">
                                                            ✕ Reject
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                ` : ''}

                <!-- All Users -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title mb-0">All Users (${allUsers.length})</h3>
                    </div>
                    <div class="card-body">
                        ${allUsers.length > 0 ? `
                            <div class="table-container">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Status</th>
                                            <th>Varieties</th>
                                            <th>Joined</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${allUsers.map(user => `
                                            <tr>
                                                <td><strong>${user.name}</strong></td>
                                                <td>${user.email}</td>
                                                <td style="text-transform: capitalize;">${user.role}</td>
                                                <td>${getBadgeByStatus(user.status || (user.isApproved ? 'approved' : 'pending'))}</td>
                                                <td>${user.contributedVarieties?.length || 0}</td>
                                                <td>${formatDate(user.createdAt)}</td>
                                                <td>
                                                    ${user.role !== 'admin' ? `
                                                        <button class="btn btn-sm btn-danger" onclick="confirmDeleteUser('${user._id}', '${user.name}')">
                                                            🗑️ Delete
                                                        </button>
                                                    ` : '<span class="text-secondary">-</span>'}
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        ` : renderEmptyState('No users found', '👥')}
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        hideLoading();
        return `<div class="alert alert-danger">Error loading users: ${error.message}</div>`;
    }
}

// ========================================
// Crops Tab
// ========================================
async function renderAdminCrops() {
    try {
        showLoading('Loading crops...');
        const response = await api.getAllCrops();
        hideLoading();

        const crops = response.crops || [];

        return `
            <div class="tab-content active">
                <div class="flex justify-between items-center mb-xl">
                    <h2 class="mb-0">Manage Crops</h2>
                    <button class="btn btn-primary" onclick="showAddCropModal()">
                        ➕ Add Crop
                    </button>
                </div>

                ${crops.length > 0 ? `
                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Scientific Name</th>
                                    <th>Category</th>
                                    <th>Description</th>
                                    <th>Varieties</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${crops.map(crop => `
                                    <tr>
                                        <td><strong>${crop.name}</strong></td>
                                        <td><em>${crop.scientificName || '-'}</em></td>
                                        <td style="text-transform: capitalize;">${crop.category}</td>
                                        <td>${truncate(crop.description || '', 80)}</td>
                                        <td>${crop.varieties?.length || 0}</td>
                                        <td>
                                            <div style="display: flex; gap: var(--space-sm);">
                                                <button class="btn btn-sm btn-outline" onclick='showEditCropModal(${JSON.stringify(crop).replace(/'/g, "&apos;")})'title="Edit">
                                                    ✏️
                                                </button>
                                                <button class="btn btn-sm btn-danger" onclick="confirmDeleteCrop('${crop._id}', '${crop.name}')" title="Delete">
                                                    🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : renderEmptyState('No crops found. Add your first crop!', '🌾')}
            </div>
        `;
    } catch (error) {
        hideLoading();
        return `<div class="alert alert-danger">Error loading crops: ${error.message}</div>`;
    }
}

// ========================================
// Varieties Tab
// ========================================
async function renderAdminVarieties() {
    try {
        showLoading('Loading varieties...');
        // WORKAROUND: Call /varieties (works) instead of /varieties/admin/pending (broken due to backend routing)
        const response = await api.getAllVarieties();
        hideLoading();

        // Filter for pending varieties on the frontend
        const allVarieties = response.varieties || [];
        const varieties = allVarieties.filter(v => v.verificationStatus === 'pending');

        return `
            <div class="tab-content active">
                <h2 class="mb-xl">Pending Verifications (${varieties.length})</h2>

                ${varieties.length > 0 ? `
                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Name</th>
                                    <th>Crop</th>
                                    <th>Type</th>
                                    <th>Contributor</th>
                                    <th>Location</th>
                                    <th>Submitted</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${varieties.map(variety => {
            const placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50"%3E%3Crect width="50" height="50" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="10"%3ENo Image%3C/text%3E%3C/svg%3E';

            // Robust image URL generation
            let imageSrc = placeholder;
            if (variety.image && variety.image !== 'undefined' && variety.image !== 'null') {
                // Extract just the filename, handling both / and \ separators
                const filename = variety.image.toString().replace(/\\/g, '/').split('/').pop();
                const contentBaseUrl = API_BASE_URL.replace(/\/api\/?$/, '');
                imageSrc = `${contentBaseUrl}/uploads/images/${filename}`;
            }

            const cropName = variety.crop?.name || 'Unknown';
            const contributorName = variety.contributor?.name || 'Unknown';
            const location = variety.location?.district
                ? `${variety.location.district}, ${variety.location.state || ''}`
                : '-';

            return `
                                        <tr>
                                            <td>
                                                <img 
                                                    src="${imageSrc}" 
                                                    alt="${variety.name}" 
                                                    style="width: 50px; height: 50px; object-fit: cover; border-radius: var(--radius-sm);"
                                                    onerror="window.fallbackLoadImage(this, '${imageSrc}')"
                                                >
                                            </td>
                                            <td><strong>${variety.name}</strong></td>
                                            <td>${cropName}</td>
                                            <td style="text-transform: capitalize;">${variety.type?.replace(/_/g, ' ')}</td>
                                            <td>${contributorName}</td>
                                            <td>${location}</td>
                                            <td>${formatDate(variety.createdAt)}</td>
                                            <td>
                                                <div style="display: flex; gap: var(--space-sm);">
                                                    <button class="btn btn-sm btn-outline" onclick="window.location.hash='#/varieties/${variety.id}'" title="View">
                                                        👁️
                                                    </button>
                                                    <button class="btn btn-sm btn-primary" onclick="verifyVarietyAction('${variety.id}', 'verified')">
                                                        ✓ Verify
                                                    </button>
                                                    <button class="btn btn-sm btn-danger" onclick="verifyVarietyAction('${variety.id}', 'rejected')">
                                                        ✕ Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    `;
        }).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : renderEmptyState('No varieties pending verification', '✓')}
            </div>
        `;
    } catch (error) {
        hideLoading();
        return `<div class="alert alert-danger">Error loading varieties: ${error.message}</div>`;
    }
}

// ========================================
// Notices Tab
// ========================================
async function renderAdminNotices() {
    try {
        showLoading('Loading notices...');
        const response = await api.getAllNotices();
        hideLoading();

        const notices = response.notices || [];

        return `
            <div class="tab-content active">
                <div class="flex justify-between items-center mb-xl">
                    <h2 class="mb-0">Manage Notices</h2>
                    <button class="btn btn-primary" onclick="showAddNoticeModal()">
                        ➕ Add Notice
                    </button>
                </div>

                ${notices.length > 0 ? `
                    <div style="display: flex; flex-direction: column; gap: var(--space-lg);">
                        ${notices.map(notice => `
                            <div class="card">
                                <div class="card-header">
                                    <div class="flex justify-between items-center">
                                        <div>
                                            <h3 class="card-title mb-0">${notice.title}</h3>
                                            <p class="card-subtitle">${formatDate(notice.createdAt)}</p>
                                        </div>
                                        <div>
                                            ${notice.isActive
                ? '<span class="badge badge-success">Active</span>'
                : '<span class="badge" style="background: #9ca3af; color: white;">Inactive</span>'}
                                        </div>
                                    </div>
                                </div>
                                <div class="card-body">
                                    <p style="white-space: pre-wrap;">${notice.content}</p>
                                    ${notice.expiresAt ? `
                                        <p class="text-secondary mt-md">
                                            <small>Expires: ${formatDate(notice.expiresAt)}</small>
                                        </p>
                                    ` : ''}
                                </div>
                                <div class="card-footer">
                                    <div class="flex gap-md">
                                        <button class="btn btn-sm btn-outline" onclick='showEditNoticeModal(${JSON.stringify(notice).replace(/'/g, "&apos;")})'>
                                            ✏️ Edit
                                        </button>
                                        <button class="btn btn-sm btn-danger" onclick="confirmDeleteNotice('${notice._id}', '${notice.title.replace(/'/g, "&apos;")}')">
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : renderEmptyState('No notices found. Create your first notice!', '📢')}
            </div>
        `;
    } catch (error) {
        hideLoading();
        return `<div class="alert alert-danger">Error loading notices: ${error.message}</div>`;
    }
}

// ========================================
// Action Handlers
// ========================================

// User Actions
async function approveUserAction(userId, approved) {
    try {
        showLoading(approved ? 'Approving user...' : 'Rejecting user...');
        const response = await api.approveUser(userId, {
            action: approved ? 'approve' : 'reject'
        });
        hideLoading();

        if (response.success) {
            showToast(`User ${approved ? 'approved' : 'rejected'} successfully`, 'success');
            window.app.loadPage();
        } else {
            showToast(response.message || 'Action failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Action failed', 'danger');
    }
}

function confirmDeleteUser(userId, userName) {
    showConfirm(
        'Delete User',
        `Are you sure you want to delete user "${userName}"? This will also delete all their contributed varieties.`,
        () => deleteUser(userId)
    );
}

async function deleteUser(userId) {
    try {
        showLoading('Deleting user...');
        const response = await api.deleteUser(userId);
        hideLoading();

        if (response.success) {
            showToast('User deleted successfully', 'success');
            window.app.loadPage();
        } else {
            showToast(response.message || 'Deletion failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Deletion failed', 'danger');
    }
}

// Variety Actions
async function verifyVarietyAction(varietyId, status) {
    try {
        showLoading(status === 'verified' ? 'Verifying variety...' : 'Rejecting variety...');
        const response = await api.verifyVariety(varietyId, {
            status: status
        });
        hideLoading();

        if (response.success) {
            showToast(`Variety ${status} successfully`, 'success');
            window.app.loadPage();
        } else {
            showToast(response.message || 'Action failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Action failed', 'danger');
    }
}

// Crop Modals (continuation in next part due to length)
function showAddCropModal() {
    const content = `
        <form id="add-crop-form" onsubmit="handleAddCrop(event)">
            ${renderFormField({
        type: 'text',
        name: 'name',
        label: 'Crop Name',
        placeholder: 'e.g., Rice, Wheat',
        required: true
    })}
            ${renderFormField({
        type: 'text',
        name: 'scientificName',
        label: 'Scientific Name',
        placeholder: 'e.g., Oryza sativa'
    })}
            ${renderFormField({
        type: 'select',
        name: 'category',
        label: 'Category',
        required: true,
        options: [
            { value: 'cereal', label: 'Cereal' },
            { value: 'pulse', label: 'Pulse' },
            { value: 'oilseed', label: 'Oilseed' },
            { value: 'vegetable', label: 'Vegetable' },
            { value: 'fruit', label: 'Fruit' },
            { value: 'spice', label: 'Spice' },
            { value: 'other', label: 'Other' }
        ]
    })}
            ${renderFormField({
        type: 'textarea',
        name: 'description',
        label: 'Description',
        placeholder: 'Brief description of the crop'
    })}
        </form>
    `;

    const footer = `
        <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('add-crop-form').requestSubmit()">Add Crop</button>
    `;

    showModal('Add New Crop', content, footer);
}

async function handleAddCrop(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);

    const cropData = {
        name: formData.get('name'),
        scientificName: formData.get('scientificName'),
        category: formData.get('category'),
        description: formData.get('description')
    };

    try {
        showLoading('Adding crop...');
        closeModal();
        const response = await api.createCrop(cropData);
        hideLoading();

        if (response.success) {
            showToast('Crop added successfully!', 'success');
            window.app.loadPage();
        } else {
            showToast(response.message || 'Failed to add crop', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Failed to add crop', 'danger');
    }
}

function showEditCropModal(crop) {
    const content = `
        <form id="edit-crop-form" onsubmit="handleUpdateCrop(event, '${crop._id}')">
            ${renderFormField({
        type: 'text',
        name: 'name',
        label: 'Crop Name',
        value: crop.name,
        required: true
    })}
            ${renderFormField({
        type: 'text',
        name: 'scientificName',
        label: 'Scientific Name',
        value: crop.scientificName || ''
    })}
            ${renderFormField({
        type: 'select',
        name: 'category',
        label: 'Category',
        value: crop.category,
        required: true,
        options: [
            { value: 'cereal', label: 'Cereal' },
            { value: 'pulse', label: 'Pulse' },
            { value: 'oilseed', label: 'Oilseed' },
            { value: 'vegetable', label: 'Vegetable' },
            { value: 'fruit', label: 'Fruit' },
            { value: 'spice', label: 'Spice' },
            { value: 'other', label: 'Other' }
        ]
    })}
            ${renderFormField({
        type: 'textarea',
        name: 'description',
        label: 'Description',
        value: crop.description || ''
    })}
        </form>
    `;

    const footer = `
        <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('edit-crop-form').requestSubmit()">Update Crop</button>
    `;

    showModal('Edit Crop', content, footer);
}

async function handleUpdateCrop(event, cropId) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);

    const cropData = {
        name: formData.get('name'),
        scientificName: formData.get('scientificName'),
        category: formData.get('category'),
        description: formData.get('description')
    };

    try {
        showLoading('Updating crop...');
        closeModal();
        const response = await api.updateCrop(cropId, cropData);
        hideLoading();

        if (response.success) {
            showToast('Crop updated successfully!', 'success');
            window.app.loadPage();
        } else {
            showToast(response.message || 'Failed to update crop', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Failed to update crop', 'danger');
    }
}

function confirmDeleteCrop(cropId, cropName) {
    showConfirm(
        'Delete Crop',
        `Are you sure you want to delete "${cropName}"? This will affect all associated varieties.`,
        () => deleteCrop(cropId)
    );
}

async function deleteCrop(cropId) {
    try {
        showLoading('Deleting crop...');
        const response = await api.deleteCrop(cropId);
        hideLoading();

        if (response.success) {
            showToast('Crop deleted successfully', 'success');
            window.app.loadPage();
        } else {
            showToast(response.message || 'Deletion failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Deletion failed', 'danger');
    }
}

// Notice Modals
function showAddNoticeModal() {
    const content = `
        <form id="add-notice-form" onsubmit="handleAddNotice(event)">
            ${renderFormField({
        type: 'text',
        name: 'title',
        label: 'Notice Title',
        placeholder: 'Enter notice title',
        required: true
    })}
            ${renderFormField({
        type: 'textarea',
        name: 'content',
        label: 'Notice Content',
        placeholder: 'Enter notice content',
        required: true
    })}
            ${renderFormField({
        type: 'date',
        name: 'expiresAt',
        label: 'Expiry Date (Optional)',
        helpText: 'Leave empty for no expiry'
    })}
            <div class="form-checkbox">
                <input type="checkbox" id="isActive" name="isActive" checked>
                <label for="isActive">Active</label>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('add-notice-form').requestSubmit()">Add Notice</button>
    `;

    showModal('Add New Notice', content, footer);
}

async function handleAddNotice(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);

    const noticeData = {
        title: formData.get('title'),
        content: formData.get('content'),
        isActive: formData.get('isActive') === 'on',
        expiresAt: formData.get('expiresAt') || undefined
    };

    try {
        showLoading('Adding notice...');
        closeModal();
        const response = await api.createNotice(noticeData);
        hideLoading();

        if (response.success) {
            showToast('Notice added successfully!', 'success');
            window.app.loadPage();
        } else {
            showToast(response.message || 'Failed to add notice', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Failed to add notice', 'danger');
    }
}

function showEditNoticeModal(notice) {
    const expiryDate = notice.expiresAt ? new Date(notice.expiresAt).toISOString().split('T')[0] : '';

    const content = `
        <form id="edit-notice-form" onsubmit="handleUpdateNotice(event, '${notice._id}')">
            ${renderFormField({
        type: 'text',
        name: 'title',
        label: 'Notice Title',
        value: notice.title,
        required: true
    })}
            ${renderFormField({
        type: 'textarea',
        name: 'content',
        label: 'Notice Content',
        value: notice.content,
        required: true
    })}
            ${renderFormField({
        type: 'date',
        name: 'expiresAt',
        label: 'Expiry Date (Optional)',
        value: expiryDate
    })}
            <div class="form-checkbox">
                <input type="checkbox" id="isActive" name="isActive" ${notice.isActive ? 'checked' : ''}>
                <label for="isActive">Active</label>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('edit-notice-form').requestSubmit()">Update Notice</button>
    `;

    showModal('Edit Notice', content, footer);
}

async function handleUpdateNotice(event, noticeId) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);

    const noticeData = {
        title: formData.get('title'),
        content: formData.get('content'),
        isActive: formData.get('isActive') === 'on',
        expiresAt: formData.get('expiresAt') || undefined
    };

    try {
        showLoading('Updating notice...');
        closeModal();
        const response = await api.updateNotice(noticeId, noticeData);
        hideLoading();

        if (response.success) {
            showToast('Notice updated successfully!', 'success');
            window.app.loadPage();
        } else {
            showToast(response.message || 'Failed to update notice', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Failed to update notice', 'danger');
    }
}

function confirmDeleteNotice(noticeId, noticeTitle) {
    showConfirm(
        'Delete Notice',
        `Are you sure you want to delete "${noticeTitle}"?`,
        () => deleteNotice(noticeId)
    );
}

async function deleteNotice(noticeId) {
    try {
        showLoading('Deleting notice...');
        const response = await api.deleteNotice(noticeId);
        hideLoading();

        if (response.success) {
            showToast('Notice deleted successfully', 'success');
            window.app.loadPage();
        } else {
            showToast(response.message || 'Deletion failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Deletion failed', 'danger');
    }
}
