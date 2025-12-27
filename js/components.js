// Reusable UI Components
// Functions to generate common UI elements

// ========================================
// Image Utilities
// ========================================
/**
 * Generates a valid image URL (Data URL or legacy file path)
 * @param {Object|String} image Image data from backend
 * @param {String} placeholderType 'card', 'thumbnail', or 'detail'
 * @returns {String} Data URL, file URL, or placeholder
 */
function getImageUrl(image, placeholderType = 'card') {
    const placeholders = {
        card: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="200"%3E%3Crect width="300" height="200" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="20"%3ENo Image%3C/text%3E%3C/svg%3E',
        thumbnail: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50"%3E%3Crect width="50" height="50" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="10"%3ENo Image%3C/text%3E%3C/svg%3E',
        detail: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="400"%3E%3Crect width="600" height="400" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="24"%3ENo Image%3C/text%3E%3C/svg%3E'
    };

    const placeholder = placeholders[placeholderType] || placeholders.card;

    if (!image) return placeholder;

    // If it's already a Data URL or filename string
    if (typeof image === 'string') {
        if (image.startsWith('data:')) return image;
        if (image === 'null' || image === 'undefined' || image === '') return placeholder;

        // Handle legacy filenames
        const filename = image.replace(/\\/g, '/').split('/').pop();
        const contentBaseUrl = API_BASE_URL.replace(/\/api\/?$/, '');
        return `${contentBaseUrl}/uploads/images/${filename}`;
    }

    // If it's an object { data, contentType }
    if (image.data && image.contentType) {
        return `data:${image.contentType};base64,${image.data}`;
    }

    // If variety image is nested or differently structured
    if (image.image) return getImageUrl(image.image, placeholderType);

    return placeholder;
}

/**
 * Converts a File object to a Base64 string
 * @param {File} file The file to convert
 * @returns {Promise<String>} Base64 string (Data URL)
 */
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
}


// ========================================
// Toast Notifications
// ========================================
function showToast(message, type = 'info', duration = 4000) {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';

    const icon = {
        success: '✓',
        danger: '✕',
        warning: '⚠',
        info: 'ℹ'
    }[type] || 'ℹ';

    const color = {
        success: 'var(--color-success)',
        danger: 'var(--color-danger)',
        warning: 'var(--color-warning)',
        info: 'var(--color-info)'
    }[type] || 'var(--color-info)';

    toast.innerHTML = `
        <div style="color: ${color}; font-size: 1.5rem; font-weight: bold;">${icon}</div>
        <div style="flex: 1;">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ========================================
// Loading Overlay
// ========================================
function showLoading(message = 'Loading...') {
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.id = 'loading-overlay';
    overlay.innerHTML = `
        <div class="spinner"></div>
        <p style="color: var(--color-text-primary); font-weight: 600;">${message}</p>
    `;
    document.body.appendChild(overlay);
}

function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.remove();
    }
}

// ========================================
// Modal
// ========================================
function showModal(title, content, footer = '') {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-overlay';

    overlay.innerHTML = `
        <div class="modal">
            <div class="modal-header">
                <h2 class="modal-title">${title}</h2>
                <button class="modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
        </div>
    `;

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            closeModal();
        }
    });

    document.body.appendChild(overlay);
    return overlay;
}

function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) {
        overlay.remove();
    }
}

// ========================================
// Confirm Dialog
// ========================================
function showConfirm(title, message, onConfirm, onCancel = null) {
    const content = `<p>${message}</p>`;
    const footer = `
        <button class="btn btn-outline" onclick="closeModal(); ${onCancel ? onCancel.name + '()' : ''}">Cancel</button>
        <button class="btn btn-danger" onclick="closeModal(); ${onConfirm.name}()">Confirm</button>
    `;

    // Store callbacks globally so they can be called from onclick
    window._confirmCallback = onConfirm;
    window._cancelCallback = onCancel;

    const footerHTML = `
        <button class="btn btn-outline" onclick="closeModal(); if(window._cancelCallback) window._cancelCallback()">Cancel</button>
        <button class="btn btn-danger" onclick="closeModal(); if(window._confirmCallback) window._confirmCallback()">Confirm</button>
    `;

    showModal(title, content, footerHTML);
}

// ========================================
// Navigation Bar
// ========================================
function renderNavbar() {
    const isAuth = auth.isAuthenticated();
    const user = auth.getUser();
    const isAdmin = auth.isAdmin();

    let navLinks = `
        <li><a href="#/" class="navbar-link">Home</a></li>
        <li><a href="#/crops" class="navbar-link">Crops</a></li>
        <li><a href="#/varieties" class="navbar-link">Varieties</a></li>
        <li><a href="#/notices" class="navbar-link">Notices</a></li>
    `;

    if (isAuth) {
        if (isAdmin) {
            navLinks += `<li><a href="#/admin" class="navbar-link">Admin Dashboard</a></li>`;
        } else {
            navLinks += `<li><a href="#/dashboard" class="navbar-link">My Dashboard</a></li>`;
        }
        navLinks += `
            <li><a href="#/profile" class="navbar-link">Profile</a></li>
            <li class="navbar-btn"><button class="btn btn-sm btn-outline" onclick="auth.logout()">Logout</button></li>
        `;
    } else {
        navLinks += `
            <li class="navbar-btn"><a href="#/login" class="btn btn-sm btn-primary">Login</a></li>
            <li class="navbar-btn"><a href="#/register" class="btn btn-sm btn-secondary">Register</a></li>
        `;
    }

    // Auto-close menu on mobile when a link is clicked
    setTimeout(() => {
        const menu = document.getElementById('navbar-menu');
        if (menu) {
            menu.addEventListener('click', (e) => {
                if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON') {
                    menu.classList.remove('active');
                }
            });
        }
    }, 0);

    return `
        <nav class="navbar">
            <div class="navbar-container">
                <a href="#/" class="navbar-logo">
                    🌾 Krishi Varsa
                </a>
                <button class="navbar-toggle" onclick="toggleMobileMenu()" aria-label="Toggle navigation">☰</button>
                <ul class="navbar-menu" id="navbar-menu">
                    ${navLinks}
                </ul>
            </div>
        </nav>
    `;
}

function toggleMobileMenu() {
    const menu = document.getElementById('navbar-menu');
    menu.classList.toggle('active');
}

// ========================================
// Footer
// ========================================
function renderFooter() {
    return `
        <footer class="footer">
            <div class="container">
                <div class="footer-content">
                    <div class="footer-section">
                        <h3>🌾 Krishi Varsa</h3>
                        <p>Preserving crop diversity for future generations. Documenting and conserving traditional and improved crop varieties.</p>
                    </div>
                    <div class="footer-section">
                        <h3>Quick Links</h3>
                        <p><a href="#/crops">Browse Crops</a></p>
                        <p><a href="#/varieties">Browse Varieties</a></p>
                        <p><a href="#/notices">Notices</a></p>
                    </div>
                    <div class="footer-section">
                        <h3>Get Involved</h3>
                        <p><a href="#/register">Register as Contributor</a></p>
                        <p><a href="#/dashboard">Submit Variety</a></p>
                    </div>
                </div>
                <div class="footer-bottom">
                    <p>&copy; ${new Date().getFullYear()} Krishi Varsa. All rights reserved.</p>
                </div>
            </div>
        </footer>
    `;
}

// ========================================
// Badge Components
// ========================================
function getBadgeByStatus(status) {
    const badges = {
        pending: '<span class="badge badge-warning">Pending</span>',
        approved: '<span class="badge badge-success">Approved</span>',
        verified: '<span class="badge badge-success">Verified</span>',
        rejected: '<span class="badge badge-danger">Rejected</span>',
    };
    return badges[status] || `<span class="badge badge-info">${status}</span>`;
}

function getThreatBadge(threatLevel) {
    const badges = {
        critically_endangered: '<span class="badge badge-danger">Critically Endangered</span>',
        endangered: '<span class="badge" style="background: #fecaca; color: #991b1b;">Endangered</span>',
        vulnerable: '<span class="badge badge-warning">Vulnerable</span>',
        not_threatened: '<span class="badge badge-success">Not Threatened</span>',
    };
    return badges[threatLevel] || '<span class="badge badge-info">Unknown</span>';
}

// ========================================
// Crop Card
// ========================================
function renderCropCard(crop) {
    const varietyCount = crop.varieties?.length || 0;
    return `
        <div class="card" onclick="window.location.hash='#/crops/${crop._id}'">
            <div class="card-body">
                <h3 class="card-title">${crop.name}</h3>
                ${crop.scientificName ? `<p class="card-subtitle"><em>${crop.scientificName}</em></p>` : ''}
                <p>${crop.description || 'No description available.'}</p>
                <p class="text-secondary"><strong>Category:</strong> ${crop.category}</p>
                <p class="text-primary"><strong>${varietyCount}</strong> varieties documented</p>
            </div>
        </div>
    `;
}

// ========================================
// Variety Card
// ========================================
function renderVarietyCard(variety) {
    const imageSrc = getImageUrl(variety.image, 'card');
    const cropName = variety.crop?.name || 'Unknown Crop';
    const location = variety.location?.district
        ? `${variety.location.village || ''}, ${variety.location.district}, ${variety.location.state || ''}`.replace(/^,\s*/, '')
        : 'Location not specified';

    return `
        <div class="card" onclick="window.location.hash='#/varieties/${variety._id}'">
            <img 
                src="${imageSrc}" 
                alt="${variety.name}" 
                class="card-image" 
                onerror="if(window.fallbackLoadImage) window.fallbackLoadImage(this, '${imageSrc}')"
            >
            <div class="card-body">
                <h3 class="card-title">${variety.name}</h3>
                <p class="card-subtitle">${cropName}</p>
                <div style="margin: var(--space-sm) 0;">
                    ${getBadgeByStatus(variety.verificationStatus)}
                    ${getThreatBadge(variety.threatLevel)}
                </div>
                <p class="text-secondary"><small>📍 ${location}</small></p>
            </div>
        </div>
    `;
}

// ========================================
// Notice Card
// ========================================
function renderNoticeCard(notice) {
    const date = new Date(notice.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return `
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">${notice.title}</h3>
                <p class="card-subtitle">${date}</p>
            </div>
            <div class="card-body">
                <p>${notice.content}</p>
            </div>
            ${notice.expiresAt ? `
                <div class="card-footer">
                    <small class="text-secondary">Expires: ${new Date(notice.expiresAt).toLocaleDateString()}</small>
                </div>
            ` : ''}
        </div>
    `;
}

// ========================================
// Stats Card
// ========================================
function renderStatCard(label, value, icon = '') {
    return `
        <div class="stat-card">
            <div class="stat-value">${icon} ${value}</div>
            <div class="stat-label">${label}</div>
        </div>
    `;
}

// ========================================
// Empty State
// ========================================
function renderEmptyState(message, icon = '📭') {
    return `
        <div class="empty-state">
            <div class="empty-state-icon">${icon}</div>
            <h3>${message}</h3>
        </div>
    `;
}

// ========================================
// Form Field
// ========================================
function renderFormField(config) {
    const {
        type = 'text',
        name,
        label,
        value = '',
        placeholder = '',
        required = false,
        options = [],
        helpText = ''
    } = config;

    const requiredClass = required ? 'required' : '';
    let input = '';

    if (type === 'select') {
        input = `
            <select class="form-select" name="${name}" id="${name}" ${required ? 'required' : ''}>
                <option value="">Select ${label}</option>
                ${options.map(opt => {
            const optValue = typeof opt === 'string' ? opt : opt.value;
            const optLabel = typeof opt === 'string' ? opt : opt.label;
            return `<option value="${optValue}" ${value === optValue ? 'selected' : ''}>${optLabel}</option>`;
        }).join('')}
            </select>
        `;
    } else if (type === 'textarea') {
        input = `
            <textarea 
                class="form-textarea" 
                name="${name}" 
                id="${name}" 
                placeholder="${placeholder}"
                ${required ? 'required' : ''}
            >${value}</textarea>
        `;
    } else if (type === 'file') {
        input = `
            <div class="form-file-wrapper">
                <div class="form-file-label">
                    📁 Choose Image
                </div>
                <input type="file" class="form-file" name="${name}" id="${name}" accept="image/*">
            </div>
            <div id="${name}-preview" class="image-preview" style="display: none;">
                <img src="" alt="Preview">
            </div>
        `;
    } else {
        input = `
            <input 
                type="${type}" 
                class="form-input" 
                name="${name}" 
                id="${name}" 
                value="${value}"
                placeholder="${placeholder}"
                ${required ? 'required' : ''}
            >
        `;
    }

    return `
        <div class="form-group">
            <label for="${name}" class="form-label ${requiredClass}">${label}</label>
            ${input}
            ${helpText ? `<small class="form-help">${helpText}</small>` : ''}
            <span class="form-error" id="${name}-error"></span>
        </div>
    `;
}

// ========================================
// Pagination
// ========================================
function renderPagination(currentPage, totalPages, onPageChange) {
    if (totalPages <= 1) return '';

    let pages = '';
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        pages += `
            <button 
                class="${i === currentPage ? 'active' : ''}" 
                onclick="${onPageChange}(${i})"
            >${i}</button>
        `;
    }

    return `
        <div class="pagination">
            <button 
                onclick="${onPageChange}(${currentPage - 1})" 
                ${currentPage === 1 ? 'disabled' : ''}
            >‹ Prev</button>
            ${pages}
            <button 
                onclick="${onPageChange}(${currentPage + 1})" 
                ${currentPage === totalPages ? 'disabled' : ''}
            >Next ›</button>
        </div>
    `;
}

// ========================================
// Image Preview Handler
// ========================================
function setupImagePreview(inputId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(`${inputId}-preview`);

    if (input && preview) {
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    preview.querySelector('img').src = e.target.result;
                    preview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            } else {
                preview.style.display = 'none';
            }
        });
    }
}

// ========================================
// Form Validation
// ========================================
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;

    let isValid = true;
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');

    inputs.forEach(input => {
        const errorSpan = document.getElementById(`${input.name}-error`);
        if (!input.value.trim()) {
            isValid = false;
            input.classList.add('error');
            if (errorSpan) {
                errorSpan.textContent = 'This field is required';
            }
        } else {
            input.classList.remove('error');
            if (errorSpan) {
                errorSpan.textContent = '';
            }
        }
    });

    return isValid;
}

// ========================================
// Format Date
// ========================================
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// ========================================
// Truncate Text
// ========================================
function truncate(text, length = 100) {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
}
