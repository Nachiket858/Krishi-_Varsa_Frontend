// Register Page

async function renderRegisterPage() {
    // Redirect if already logged in
    if (auth.isAuthenticated()) {
        window.location.hash = auth.isAdmin() ? '#/admin' : '#/dashboard';
        return '<div class="container section"><p>Redirecting...</p></div>';
    }

    return `
        <section class="section">
            <div class="container" style="max-width: 800px;">
                <div class="card">
                    <div class="card-header text-center">
                        <h2 class="card-title">Join Krishi Varsa</h2>
                        <p class="card-subtitle">Register as a contributor to document crop varieties</p>
                    </div>
                    <div class="card-body">
                        <form id="register-form" onsubmit="handleRegister(event)">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg);">
                                <div>
                                    ${renderFormField({
        type: 'text',
        name: 'name',
        label: 'Full Name',
        placeholder: 'Enter your full name',
        required: true
    })}
                                </div>
                                <div>
                                    ${renderFormField({
        type: 'email',
        name: 'email',
        label: 'Email Address',
        placeholder: 'Enter your email',
        required: true
    })}
                                </div>
                            </div>

                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg);">
                                <div>
                                    ${renderFormField({
        type: 'password',
        name: 'password',
        label: 'Password',
        placeholder: 'Minimum 6 characters',
        required: true,
        helpText: 'Minimum 6 characters'
    })}
                                </div>
                                <div>
                                    ${renderFormField({
        type: 'tel',
        name: 'contactNumber',
        label: 'Contact Number',
        placeholder: 'Enter your phone number',
        required: true
    })}
                                </div>
                            </div>

                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg);">
                                <div>
                                    ${renderFormField({
        type: 'select',
        name: 'role',
        label: 'Role',
        required: true,
        options: [
            { value: 'farmer', label: 'Farmer' },
            { value: 'institution', label: 'Institution' }
        ]
    })}
                                </div>
                                <div>
                                    ${renderFormField({
        type: 'select',
        name: 'userType',
        label: 'User Type',
        required: true,
        options: [
            { value: 'farmer', label: 'Individual Farmer' },
            { value: 'public', label: 'Public Institution' },
            { value: 'private', label: 'Private Institution' },
            { value: 'ngo', label: 'NGO' },
            { value: 'seed_bank', label: 'Seed Bank' }
        ]
    })}
                                </div>
                            </div>

                            <h3 style="margin-top: var(--space-xl); margin-bottom: var(--space-md);">Location Information</h3>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: var(--space-lg);">
                                <div>
                                    ${renderFormField({
        type: 'text',
        name: 'village',
        label: 'Village/Town',
        placeholder: 'Enter village or town'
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

                            <div class="alert alert-info mt-lg">
                                <strong>Note:</strong> Your registration will be reviewed by our admin team. 
                                You'll receive approval notification and can then start contributing.
                            </div>

                            <button type="submit" class="btn btn-primary btn-block btn-lg mt-lg">
                                Register
                            </button>
                        </form>
                    </div>
                    <div class="card-footer text-center">
                        <p class="mb-0">
                            Already have an account? 
                            <a href="#/login" class="text-primary font-semibold">Login here</a>
                        </p>
                    </div>
                </div>
            </div>
        </section>
    `;
}

async function handleRegister(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    const userData = {
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
        contactNumber: formData.get('contactNumber'),
        role: formData.get('role'),
        userType: formData.get('userType'),
        location: {
            village: formData.get('village'),
            district: formData.get('district'),
            state: formData.get('state')
        }
    };

    try {
        showLoading('Creating your account...');

        const response = await api.register(userData);

        hideLoading();

        if (response.success) {
            showToast('Registration successful! Awaiting admin approval.', 'success', 5000);

            // Show success modal
            showModal(
                '✓ Registration Successful',
                `
                    <div class="text-center">
                        <p>Thank you for registering with Krishi Varsa!</p>
                        <p>Your account is currently <strong>pending approval</strong> by our admin team.</p>
                        <p>You will be able to login once your account is approved.</p>
                        <p class="mt-lg">We'll review your registration shortly.</p>
                    </div>
                `,
                '<button class="btn btn-primary" onclick="closeModal(); window.location.hash=\'#/login\'">Go to Login</button>'
            );
        } else {
            showToast(response.message || 'Registration failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Registration failed', 'danger');
    }
}
