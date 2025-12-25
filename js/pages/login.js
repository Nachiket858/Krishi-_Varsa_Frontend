// Login Page

async function renderLoginPage() {
    // Redirect if already logged in
    if (auth.isAuthenticated()) {
        window.location.hash = auth.isAdmin() ? '#/admin' : '#/dashboard';
        return '<div class="container section"><p>Redirecting...</p></div>';
    }

    return `
        <section class="section">
            <div class="container container-narrow">
                <div class="card" style="max-width: 500px; margin: 0 auto;">
                    <div class="card-header text-center">
                        <h2 class="card-title">Welcome Back</h2>
                        <p class="card-subtitle">Login to access your dashboard</p>
                    </div>
                    <div class="card-body">
                        <form id="login-form" onsubmit="handleLogin(event)">
                            ${renderFormField({
        type: 'email',
        name: 'email',
        label: 'Email Address',
        placeholder: 'Enter your email',
        required: true
    })}
                            
                            ${renderFormField({
        type: 'password',
        name: 'password',
        label: 'Password',
        placeholder: 'Enter your password',
        required: true
    })}
                            
                            <button type="submit" class="btn btn-primary btn-block btn-lg">
                                Login
                            </button>
                        </form>
                    </div>
                    <div class="card-footer text-center">
                        <p class="mb-0">
                            Don't have an account? 
                            <a href="#/register" class="text-primary font-semibold">Register here</a>
                        </p>
                    </div>
                </div>
            </div>
        </section>
    `;
}

async function handleLogin(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    const credentials = {
        email: formData.get('email'),
        password: formData.get('password')
    };

    try {
        showLoading('Logging in...');

        const response = await api.login(credentials);

        hideLoading();

        if (response.success) {
            // Update auth state immediately
            if (response.token && response.user) {
                auth.setAuth(response.token, response.user);
                // Refresh navbar to show user menu/logout
                if (window.app) window.app.refreshNavbar();
            }

            showToast('Login successful!', 'success');

            // Redirect based on role
            setTimeout(() => {
                if (auth.isAdmin()) {
                    window.location.hash = '#/admin';
                } else {
                    window.location.hash = '#/dashboard';
                }
            }, 500);
        } else {
            showToast(response.message || 'Login failed', 'danger');
        }
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Login failed', 'danger');
    }
}
