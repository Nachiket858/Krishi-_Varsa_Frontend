// Variety Detail Page
// Show full details of a specific variety

async function renderVarietyDetailPage() {
    const varietyId = window.location.hash.split('/')[2];

    if (!varietyId) {
        return `
            <div class="container section">
                <div class="alert alert-danger">Variety ID is required</div>
            </div>
        `;
    }

    try {
        showLoading('Loading variety details...');
        const response = await api.getPublicVarietyById(varietyId);
        hideLoading();

        const variety = response.variety;

        if (!variety) {
            return `
                <div class="container section">
                    <div class="alert alert-danger">Variety not found</div>
                </div>
            `;
        }

        const placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="400"%3E%3Crect width="600" height="400" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="24"%3ENo Image%3C/text%3E%3C/svg%3E';

        // Robust image URL generation
        let imageSrc = placeholder;
        if (variety.image && variety.image !== '' && variety.image !== 'null') {
            const filename = variety.image.toString().replace(/\\/g, '/').split('/').pop();
            const contentBaseUrl = API_BASE_URL.replace(/\/api\/?$/, '');
            imageSrc = `${contentBaseUrl}/uploads/images/${filename}`;
        }

        const cropName = variety.crop?.name || 'Unknown Crop';
        const scientificName = variety.crop?.scientificName || '';

        const location = variety.location?.district
            ? `${variety.location.village || ''}, ${variety.location.district}, ${variety.location.state || ''}`.replace(/^,\s*/, '')
            : 'Location not specified';

        const contributorName = variety.contributor?.name || 'Unknown';
        const contributorType = variety.contributor?.userType?.replace(/_/g, ' ') || '';

        return `
            <section class="section">
                <div class="container" style="max-width: 1000px;">
                    <button class="btn btn-outline mb-lg" onclick="history.back()">
                        ← Back
                    </button>

                    <div class="card">
                        <div class="card-body">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-2xl);">
                                <!-- Image Section -->
                                <div>
                                    <img 
                                        src="${imageSrc}" 
                                        alt="${variety.name}" 
                                        style="width: 100%; border-radius: var(--radius-lg); border: 1px solid #e5e7eb;"
                                        onerror="if(window.fallbackLoadImage) window.fallbackLoadImage(this, '${imageSrc}')"
                                    >
                                </div>

                                <!-- Details Section -->
                                <div>
                                    <h1 class="mb-md">${variety.name}</h1>
                                    <p class="text-secondary text-lg mb-lg">
                                        <strong>${cropName}</strong>
                                        ${scientificName ? `<br><em>${scientificName}</em>` : ''}
                                    </p>

                                    <div class="mb-lg">
                                        ${getBadgeByStatus(variety.verificationStatus)}
                                        ${getThreatBadge(variety.threatLevel)}
                                    </div>

                                    <div class="form-group">
                                        <label class="form-label">Variety Type</label>
                                        <p class="font-semibold" style="text-transform: capitalize;">
                                            ${variety.type?.replace(/_/g, ' ')}
                                        </p>
                                    </div>

                                    <div class="form-group">
                                        <label class="form-label">Germplasm Type</label>
                                        <p class="font-semibold" style="text-transform: capitalize;">
                                            ${variety.germplasmType?.replace(/_/g, ' ')}
                                        </p>
                                    </div>

                                    <div class="form-group">
                                        <label class="form-label">Location</label>
                                        <p class="font-semibold">📍 ${location}</p>
                                        ${variety.location?.coordinates?.lat && variety.location?.coordinates?.lng ? `
                                            <p class="text-sm text-secondary">
                                                Coordinates: ${variety.location.coordinates.lat.toFixed(6)}, ${variety.location.coordinates.lng.toFixed(6)}
                                            </p>
                                        ` : ''}
                                    </div>

                                    ${variety.contactNumber ? `
                                        <div class="form-group">
                                            <label class="form-label">Contact</label>
                                            <p class="font-semibold">📞 ${variety.contactNumber}</p>
                                        </div>
                                    ` : ''}
                                </div>
                            </div>

                            <!-- Full Description -->
                            ${variety.detailedDescription ? `
                                <div class="mt-2xl">
                                    <h3 class="mb-md">Description</h3>
                                    <p style="white-space: pre-wrap;">${variety.detailedDescription}</p>
                                </div>
                            ` : ''}

                            <!-- Special Characteristics -->
                            ${variety.specialCharacteristics && variety.specialCharacteristics.length > 0 ? `
                                <div class="mt-2xl">
                                    <h3 class="mb-md">Special Characteristics</h3>
                                    <div style="display: flex; flex-wrap: wrap; gap: var(--space-sm);">
                                        ${variety.specialCharacteristics.map(char => `
                                            <span class="badge badge-primary">${char}</span>
                                        `).join('')}
                                    </div>
                                </div>
                            ` : ''}

                            <!-- Notes -->
                            ${variety.notes ? `
                                <div class="mt-2xl">
                                    <h3 class="mb-md">Additional Notes</h3>
                                    <p style="white-space: pre-wrap;">${variety.notes}</p>
                                </div>
                            ` : ''}

                            <!-- Contributor Info -->
                            <div class="mt-2xl pt-lg" style="border-top: 1px solid #e5e7eb;">
                                <h4 class="mb-md">Contributor Information</h4>
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg);">
                                    <div>
                                        <label class="form-label">Contributed By</label>
                                        <p class="font-semibold">${contributorName}</p>
                                    </div>
                                    ${contributorType ? `
                                        <div>
                                            <label class="form-label">Contributor Type</label>
                                            <p class="font-semibold" style="text-transform: capitalize;">
                                                ${contributorType}
                                            </p>
                                        </div>
                                    ` : ''}
                                    <div>
                                        <label class="form-label">Added On</label>
                                        <p class="font-semibold">${formatDate(variety.createdAt)}</p>
                                    </div>
                                    ${variety.verificationDate ? `
                                        <div>
                                            <label class="form-label">Verified On</label>
                                            <p class="font-semibold">${formatDate(variety.verificationDate)}</p>
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        `;
    } catch (error) {
        hideLoading();
        console.error('Error loading variety:', error);
        return `
            <div class="container section">
                <div class="alert alert-danger">
                    <strong>Error loading variety:</strong> ${error.message}
                </div>
            </div>
        `;
    }
}
