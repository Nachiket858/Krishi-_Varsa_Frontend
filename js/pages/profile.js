// Profile Page

async function renderProfilePage() {
    if (!auth.requireAuth()) {
        return '<div class="container section"><p>Redirecting to login...</p></div>';
    }

    try {
        showLoading('Loading profile...');
        const response = await api.getProfile();
        hideLoading();

        const user = response.user;
        const isEditing = window.location.hash.includes('edit');

        if (isEditing) {
            return renderProfileEdit(user);
        } else {
            return renderProfileView(user);
        }
    } catch (error) {
        hideLoading();
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error loading profile:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}

function renderProfileView(user) {
    const statusBadge = getBadgeByStatus(user.status || (user.isApproved ? 'approved' : 'pending'));

    return `
        <section class="section">
            <div class="container" style="max-width: 800px;">
                <div class="card">
                    <div class="card-header">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <h2 class="card-title mb-0">My Profile</h2>
                            </div>
                            <button class="btn btn-outline" onclick="window.location.hash='#/profile/edit'">
                                ✏️ Edit Profile
                            </button>
                        </div>
                    </div>
                    <div class="card-body">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-xl);">
                            <div>
                                <h4>Personal Information</h4>
                                <div class="form-group">
                                    <label class="form-label">Full Name</label>
                                    <p class="font-semibold">${user.name}</p>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Email</label>
                                    <p class="font-semibold">${user.email}</p>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Contact Number</label>
                                    <p class="font-semibold">${user.contactNumber || 'Not provided'}</p>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Account Status</label>
                                    <div>${statusBadge}</div>
                                </div>
                            </div>
                            <div>
                                <h4>Role & Location</h4>
                                <div class="form-group">
                                    <label class="form-label">Role</label>
                                    <p class="font-semibold" style="text-transform: capitalize;">${user.role}</p>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">User Type</label>
                                    <p class="font-semibold" style="text-transform: capitalize;">${user.userType?.replace(/_/g, ' ') || 'Not specified'}</p>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Location</label>
                                    <p class="font-semibold">
                                        ${user.location?.village || ''} ${user.location?.village && user.location?.district ? ',' : ''}
                                        ${user.location?.district || ''} ${user.location?.district && user.location?.state ? ',' : ''}
                                        ${user.location?.state || ''}
                                        ${!user.location?.village && !user.location?.district && !user.location?.state ? 'Not provided' : ''}
                                    </p>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Contributed Varieties</label>
                                    <p class="font-semibold">${user.contributedVarieties?.length || 0}</p>
                                </div>
                            </div>
                        </div>

                        ${!user.isApproved && user.status === 'pending' ? `
                            <div class="alert alert-warning mt-xl">
                                <strong>Pending Approval:</strong> Your account is awaiting admin approval. 
                                You'll be able to contribute varieties once approved.
                            </div>
                        ` : ''}

                        <div class="mt-xl text-center">
                            <p class="text-secondary">
                                <small>Member since ${formatDate(user.createdAt)}</small>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    `;
}

function renderProfileEdit(user) {
    return `
        <section class="section">
            <div class="container" style="max-width: 800px;">
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">Edit Profile</h2>
                        <p class="card-subtitle">Update your profile information</p>
                    </div>
                    <div class="card-body">
                        <form id="profile-form" onsubmit="handleProfileUpdate(event)">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg);">
                                <div>
                                    ${renderFormField({
        type: 'text',
        name: 'name',
        label: 'Full Name',
        value: user.name,
        required: true
    })}
                                </div>
                                <div>
                                    ${renderFormField({
        type: 'tel',
        name: 'contactNumber',
        label: 'Contact Number',
        value: user.contactNumber || ''
    })}
                                </div>
                            </div>

                            <h4 style="margin-top: var(--space-xl); margin-bottom: var(--space-md);">Location</h4>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: var(--space-lg);">
                                <div>
                                    ${renderFormField({
        type: 'text',
        name: 'village',
        label: 'Village/Town',
        value: user.location?.village || ''
    })}
                                </div>
                                <div>
                                    ${renderFormField({
        type: 'text',
        name: 'district',
        label: 'District',
        value: user.location?.district || ''
    })}
                                </div>
                                <div>
                                    ${renderFormField({
        type: 'text',
        name: 'state',
        label: 'State',
        value: user.location?.state || ''
    })}
                                </div>
                            </div>

                            <div style="display: flex; gap: var(--space-md); margin-top: var(--space-xl);">
                                <button type="submit" class="btn btn-primary">
                                    Save Changes
                                </button>
                                <button type="button" class="btn btn-outline" onclick="window.location.hash='#/profile'">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    `;
}

async function handleProfileUpdate(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    const profileData = {
        name: formData.get('name'),
        contactNumber: formData.get('contactNumber'),
        location: {
            village: formData.get('village'),
            district: formData.get('district'),
            state: formData.get('state')
        }
    };

    try {
        showLoading('Updating profile...');

        const response = await api.updateProfile(profileData);

        hideLoading();

        if (response.success) {
            // Update local user data
            auth.updateUser(response.user);
            showToast('Profile updated successfully!', 'success');
            window.location.hash = '#/profile';
        } else {
            showToast(response.message || 'Update failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Update failed', 'danger');
    }
}
