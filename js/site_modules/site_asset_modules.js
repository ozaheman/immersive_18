/**
 * @module SiteAssetModules
 * Unified asset management for Photos, Documents, and Uploads.
 * Also handles Project Status and NOC Tracking.
 */

export const PhotosModule = {
    async render(jobNo, container) {
        if (!container) return;
        container.innerHTML = '<h5>Project Photos Gallery</h5><div class="gallery-grid" id="photo-gallery"></div>';
        const gallery = container.querySelector('#photo-gallery');
        if (window.renderFileGallery) {
            await window.renderFileGallery(gallery, 'site', 'all_photos', true, '', true);
        }

        document.getElementById('generate-selected-photo-report-btn')?.addEventListener('click', () => {
            this.generateSelectedReport(jobNo, gallery);
        });
    },

    async generateSelectedReport(jobNo, gallery) {
        const selectedIds = Array.from(gallery.querySelectorAll('.photo-select-checkbox:checked'))
            .map(cb => parseInt(cb.dataset.id));
        
        if (selectedIds.length === 0) return alert("Please select at least one photo.");

        const files = await window.DB.getFiles(jobNo, 'site');
        const selectedFiles = files.filter(f => selectedIds.includes(f.id));

        const htmlContent = `
            <div style="font-family: Arial, sans-serif;">
                <h3 style="text-align:center; text-decoration:underline;">SELECTED SITE PHOTOS REPORT</h3>
                <p><strong>Project No:</strong> ${jobNo}</p>
                <p><strong>Date Generated:</strong> ${new Date().toLocaleDateString()}</p>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px;">
                    ${selectedFiles.map(f => `
                        <div style="border: 1px solid #ddd; padding: 10px; break-inside: avoid;">
                            <img src="${f.dataUrl}" style="width: 100%; max-height: 300px; object-fit: contain; margin-bottom: 5px;">
                            <div style="font-size: 0.85em;">
                                <strong>${f.name}</strong><br>
                                <small>${f.statusDate || new Date(f.timestamp).toLocaleDateString()}</small>
                                ${f.statusTag ? `<br><span style="color:var(--primary-color)">Status: ${f.statusTag}</span>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        if (window.ReportingModule) {
            window.ReportingModule.showReportModal('Selected Photos Report', htmlContent);
        }
    }
};

export const DocumentsModule = {
    async render(jobNo, container) {
        if (!container) return;
        container.innerHTML = '<h5>Project Documents Category View</h5><div class="gallery-grid" id="site-doc-gallery" style="display:block;"></div>';
        const gallery = container.querySelector('#site-doc-gallery');
        if (window.renderFileGallery) {
            await window.renderFileGallery(gallery, 'site', 'all_documents', true);
        }
    }
};

export const UploadsModule = {
    async render(jobNo, container) {
        if (!container) return;
        container.innerHTML = '<h5>Cumulative Project Documents & Uploads</h5><div class="gallery-grid" id="project-uploads-gallery"></div>';
        const gallery = container.querySelector('#project-uploads-gallery');
        if (window.renderFileGallery) {
            await window.renderFileGallery(gallery, 'site', 'cumulative', true);
        }
    }
};

export const StatusModule = {
    init(context) {
        const uploadBtn = document.getElementById('upload-status-photo-btn');
        const uploadInput = document.getElementById('status-photo-upload-input');
        
        if (uploadBtn && uploadInput) {
            uploadBtn.onclick = () => uploadInput.click();
            uploadInput.onchange = async () => {
                const file = uploadInput.files[0];
                if (!file) return;

                const { currentJobNo } = context.getState();
                const siteData = await window.DB.getSiteData(currentJobNo);
                const currentStatus = siteData.status || 'General';

                const reader = new FileReader();
                reader.onload = async (e) => {
                    const fileRecord = {
                        jobNo: currentJobNo,
                        source: 'site',
                        type: 'photo',
                        name: file.name,
                        fileType: file.type,
                        dataUrl: e.target.result,
                        timestamp: new Date().toISOString(),
                        statusTag: currentStatus // Categorize by current site status
                    };
                    await window.DB.addFile(fileRecord);
                    uploadInput.value = '';
                    if (context.onUpdate) context.onUpdate('status_photo');
                    alert(`Photo uploaded and categorized as "${currentStatus}"`);
                };
                reader.readAsDataURL(file);
            };
        }

        const searchInput = document.getElementById('status-photo-search');
        if (searchInput) {
            searchInput.oninput = () => {
                if (window.renderFileGallery) {
                    const gallery = document.getElementById('status-photo-gallery');
                    window.renderFileGallery(gallery, 'site', 'status_photos', true, searchInput.value, true);
                }
            };
        }
        const reportBtn = document.getElementById('generate-selected-status-report-btn');
        if (reportBtn) {
            reportBtn.onclick = () => {
                const gallery = document.getElementById('status-photo-gallery');
                if (gallery) PhotosModule.generateSelectedReport(context.getState().currentJobNo, gallery);
            };
        }
    },

    async render(jobNo, container) {
        if (!container) return;
        const siteData = (await window.DB.getSiteData(jobNo)) || { status: 'Not Started', progress: 0, lastUpdate: 'N/A' };
        const containerTarget = document.getElementById('project-status-container');
        if (containerTarget) {
            containerTarget.innerHTML = `
                <div class="status-summary-card">
                    <h4>Current Status: <span style="color:var(--primary-color)">${siteData.status || 'Not Started'}</span></h4>
                    <p>Overall Progress: <strong>${siteData.progress || 0}%</strong></p>
                    <div class="job-progress-container" style="height:20px; margin-bottom:15px; background: #eee; border-radius: 10px; overflow: hidden;">
                        <div class="job-progress-bar" style="width: ${siteData.progress || 0}%; height: 100%; background: var(--accent-color);"></div>
                    </div>
                    <p>Last Update: ${siteData.lastUpdate || 'N/A'}</p>
                    <div style="margin-top: 10px; font-size: 0.85em; color: #666;">
                        <em>Photos uploaded here are automatically tagged with "${siteData.status || 'Not Started'}"</em>
                    </div>
                </div>
            `;
        }

        const photoGallery = document.getElementById('status-photo-gallery');
        if (photoGallery && window.renderFileGallery) {
            await window.renderFileGallery(photoGallery, 'site', 'status_photos', true, '', true);
        }
    }
};

export const NocTrackerModule = {
    async render(jobNo, container) {
        if (!container) return;
        // The renderNocLog function should be moved here or called globally
        if (window.renderNocLog) {
            await window.renderNocLog(jobNo);
        }
    }
};
