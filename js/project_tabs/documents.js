
App.ProjectTabs.Documents = (() => {


    function init() {
        const createDocCategoryHTML = (catConfig) => {
            let html = '';
            for (const catKey in catConfig) {
                const category = catConfig[catKey];
                let optionsHtml = category.types.map(type => `<option value="${type.toLowerCase()}">${type.replace(/_/g, ' ')}</option>`).join('');
                html += `
                <div class="document-category" id="doc-cat-${catKey}">
                    <h4>${category.title}</h4>
                    <div class="upload-area">
                        <select class="doc-type-select">${optionsHtml}</select>
                        <input type="file" class="doc-file-input" accept=".jpg,.jpeg,.png,.pdf" multiple>
                        <input type="date" class="expiry-date-input" title="Set document expiry date">
                        <button type="button" class="upload-btn" data-category="${catKey}">Upload</button>
                    </div>
                    <div class="gallery-grid"><p>Please save the project first.</p></div>
                </div>`;
            }
            return html;
        };

        const mainDocCats = {
            client_details: { title: 'Client Details', types: ['Passport', 'Emirates_ID', 'Affection_Plan', 'Title_Deed', 'SPS', 'Oqood', 'DCR'] },
            noc_copies: { title: 'NOC Copies', types: ['RTA', 'DEWA_Electrical', 'DEWA_Water', 'Du', 'Etisalat', 'Developer_NOC', 'Building_Permit', 'Other_NOC'] },
            letters: { title: 'Project Letters', types: ['Incoming_Letter', 'Outgoing_Letter', 'Site_Memo'] },
            scope_and_agreements: { title: 'Scope & Agreements', types: ['Scope_of_Works', 'Agreement', 'Old_Revision_PDF'] },
            financial_docs: { title: 'Financial Records', types: ['Invoice', 'Tax_Invoice', 'Receipt', 'Payment_Certificate'] },
            other_uploads: { title: 'Other Uploads', types: ['Miscellaneous'] }
        };
        const tenderDocCats = { tender_documents: { title: 'Tender Documents', types: ['Tender_Drawings', 'BOQ', 'Specifications', 'Contract_Conditions', 'Addenda', 'Tender_Analysis'] } };

        const docContainer = document.getElementById('documents-tab');
        if (docContainer) docContainer.innerHTML = `<h3>Project Documents Management</h3>${createDocCategoryHTML(mainDocCats)}`;

        const tenderContainer = document.getElementById('tender-tab');
        if (tenderContainer) {
            tenderContainer.innerHTML = `
                <h3>Tender Management</h3>
                <!-- Specialized Tender Drawings Panel -->
                <div class="document-category" id="tender-drawings-panel" style="border-left: 4px solid #3b82f6; margin-bottom: 20px;">
                    <h4>Specialized Tender Drawings</h4>
                    <p>Upload and manage drawings, details, and perspectives with custom dates and descriptions.</p>
                    <div class="upload-area" style="display: flex; flex-wrap: wrap; gap: 10px; background: rgba(0,0,0,0.02); padding: 15px; border-radius: 8px; border: 1px solid rgba(0,0,0,0.05); align-items: center;">
                        <div class="input-group" style="margin: 0; min-width: 150px;">
                            <label style="font-size:0.8em; font-weight:bold; color:#475569; display:block; margin-bottom:4px;">Drawing Type</label>
                            <select id="tender-drawing-type" style="width: 100%; height: 36px; border-radius: 4px; border: 1px solid #cbd5e1; padding: 4px 8px;">
                                <option value="Drawing">Drawing</option>
                                <option value="Detail">Detail</option>
                                <option value="Perspective">Perspective</option>
                            </select>
                        </div>
                        <div class="input-group" style="margin: 0; min-width: 130px;">
                            <label style="font-size:0.8em; font-weight:bold; color:#475569; display:block; margin-bottom:4px;">Drawing Date</label>
                            <input type="date" id="tender-drawing-date" style="width: 100%; height: 36px; border-radius: 4px; border: 1px solid #cbd5e1; padding: 4px 8px;">
                        </div>
                        <div class="input-group" style="margin: 0; flex: 1; min-width: 200px;">
                            <label style="font-size:0.8em; font-weight:bold; color:#475569; display:block; margin-bottom:4px;">Description / Details</label>
                            <input type="text" id="tender-drawing-desc" placeholder="e.g. Ground Floor Plan, Wall Section, etc." style="width: 100%; height: 36px; border-radius: 4px; border: 1px solid #cbd5e1; padding: 4px 8px;">
                        </div>
                        <div class="input-group" style="margin: 0; min-width: 200px;">
                            <label style="font-size:0.8em; font-weight:bold; color:#475569; display:block; margin-bottom:4px;">File Upload (.pdf, .png, .jpg)</label>
                            <input type="file" id="tender-drawing-file" accept=".jpg,.jpeg,.png,.pdf" style="width: 100%; font-size: 0.85em;">
                        </div>
                        <button type="button" id="tender-drawing-upload-btn" class="primary-button" style="height: 36px; align-self: flex-end; margin-bottom: 0;">Upload Drawing</button>
                    </div>
                    <div id="tender-drawings-gallery" class="gallery-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; margin-top: 20px;">
                        <p style="color:#64748b; font-style:italic;">No drawings uploaded yet.</p>
                    </div>
                </div>
                
                ${createDocCategoryHTML(tenderDocCats)}
            `;
        }

        setupEventListeners();
    }

    function setupEventListeners() {
        document.getElementById('documents-tab')?.addEventListener('click', handleMasterDocumentUpload);
        document.getElementById('tender-tab')?.addEventListener('click', handleMasterDocumentUpload);
        document.getElementById('tender-drawing-upload-btn')?.addEventListener('click', handleTenderDrawingUpload);
    }

    async function handleMasterDocumentUpload(event) {
        if (!event.target.matches('.upload-btn')) return;
        if (!App.currentProjectJobNo) { alert("Please save the project before uploading documents."); return; }
        const container = event.target.closest('.document-category');
        const fileInput = container.querySelector('.doc-file-input');
        const subCategorySelect = container.querySelector('.doc-type-select');
        const expiryInput = container.querySelector('.expiry-date-input');
        const category = event.target.dataset.category;
        const files = fileInput.files;
        if (files.length === 0) { alert("Please select a file to upload."); return; }
        for (const file of files) {
            const dataUrl = await App.readFileAsDataURL(file);
            const project = await window.DB.getProject(App.currentProjectJobNo);
            const projectType = project?.projectType || 'none';
            const userRole = window.localStorage.getItem('currentUser') ? JSON.parse(window.localStorage.getItem('currentUser')).department : 'Admin';
            const formattedName = App.formatDriveFileName(file.name, userRole, file.size, category, subCategorySelect.value, App.currentProjectJobNo, projectType, expiryInput.value);
            
            await DB.addFile({
                jobNo: App.currentProjectJobNo, source: 'master', category: category,
                subCategory: subCategorySelect.value, name: formattedName, fileType: file.type,
                dataUrl: dataUrl, expiryDate: expiryInput.value || null
            });
        }
        alert(`${files.length} file(s) uploaded successfully.`);
        fileInput.value = '';
        if (expiryInput) expiryInput.value = '';
        renderMasterFileGallery(container, App.currentProjectJobNo, category);
    }

    async function renderMasterFileGallery(containerEl, jobNo, category) {
        const galleryGrid = containerEl.querySelector('.gallery-grid');
        galleryGrid.innerHTML = '<p>Loading files...</p>';
        const files = await DB.getFilesByCategory(jobNo, 'master', category);

        if (files.length === 0) {
            galleryGrid.innerHTML = '<p>No documents uploaded in this category.</p>'; return;
        }
        galleryGrid.innerHTML = '';
        files.forEach(file => {
            const thumbContainer = document.createElement('div');
            thumbContainer.className = 'thumbnail-container';
            const deleteBtn = document.createElement('div');
            deleteBtn.className = 'thumbnail-delete-btn';
            deleteBtn.innerHTML = '×';
            deleteBtn.onclick = async (e) => {
                e.stopPropagation();
                if (confirm('Are you sure you want to delete this file?')) {
                    await DB.deleteFile(file.id);
                    renderMasterFileGallery(containerEl, jobNo, category);
                }
            };
            let thumbnail;
            if (file.fileType.startsWith('image/')) {
                thumbnail = Object.assign(document.createElement('img'), { src: file.dataUrl, className: 'thumbnail' });
            } else if (file.fileType === 'application/pdf') {
                thumbnail = document.createElement('canvas'); thumbnail.className = 'thumbnail pdf-thumbnail';
                PDFGenerator.renderPdfThumbnail(thumbnail, file.dataUrl);
            } else {
                thumbnail = Object.assign(document.createElement('div'), { className: 'file-icon', textContent: file.fileType.split('/')[1]?.toUpperCase() || 'FILE' });
            }
            thumbnail.onclick = () => showFilePreviewModal(file);
            const caption = document.createElement('div');
            caption.className = 'thumbnail-caption';
            caption.textContent = file.name;
            thumbContainer.append(deleteBtn, thumbnail, caption);
            galleryGrid.appendChild(thumbContainer);
        });
    }

    function renderAllGalleries(jobNo) {
        document.getElementById('project-view').querySelectorAll('.document-category').forEach(container => {
            if (container.id === 'tender-drawings-panel') return; // Skip special panel in standard loop
            const uploadBtn = container.querySelector('.upload-btn');
            if (uploadBtn) {
                const category = uploadBtn.dataset.category;
                renderMasterFileGallery(container, jobNo, category);
            }
        });
        // Render the specialized tender drawings gallery
        renderTenderDrawingsGallery(jobNo);
    }

    async function handleTenderDrawingUpload() {
        if (!App.currentProjectJobNo) { 
            alert("Please save the project before uploading drawings."); 
            return; 
        }
        
        const typeSelect = document.getElementById('tender-drawing-type');
        const dateInput = document.getElementById('tender-drawing-date');
        const descInput = document.getElementById('tender-drawing-desc');
        const fileInput = document.getElementById('tender-drawing-file');
        
        const files = fileInput?.files;
        if (!files || files.length === 0) { 
            alert("Please select a file to upload."); 
            return; 
        }

        const type = typeSelect?.value || 'Drawing';
        const date = dateInput?.value || '';
        const desc = descInput?.value || '';
        const file = files[0];

        try {
            const dataUrl = await App.readFileAsDataURL(file);
            const project = await window.DB.getProject(App.currentProjectJobNo);
            const projectType = project?.projectType || 'none';
            const userRole = window.localStorage.getItem('currentUser') ? JSON.parse(window.localStorage.getItem('currentUser')).department : 'Admin';
            const formattedName = App.formatDriveFileName(file.name, userRole, file.size, 'tender_drawings', type, App.currentProjectJobNo, projectType, date);
            
            await DB.addFile({
                jobNo: App.currentProjectJobNo,
                source: 'master',
                category: 'tender_drawings',
                subCategory: type,
                name: formattedName,
                fileType: file.type,
                dataUrl: dataUrl,
                expiryDate: date || null,
                description: desc || ''
            });

            alert("Tender drawing uploaded successfully.");
            if (fileInput) fileInput.value = '';
            if (dateInput) dateInput.value = '';
            if (descInput) descInput.value = '';
            
            await renderTenderDrawingsGallery(App.currentProjectJobNo);
        } catch (err) {
            console.error("Failed to upload drawing:", err);
            alert("Error uploading drawing: " + err.message);
        }
    }

    async function renderTenderDrawingsGallery(jobNo) {
        const gallery = document.getElementById('tender-drawings-gallery');
        if (!gallery) return;

        gallery.innerHTML = '<p>Loading drawings...</p>';
        
        try {
            const files = await DB.getFilesByCategory(jobNo, 'master', 'tender_drawings');
            if (files.length === 0) {
                gallery.innerHTML = '<p style="color:#64748b; font-style:italic;">No drawings uploaded yet.</p>';
                return;
            }

            gallery.innerHTML = '';
            files.forEach(file => {
                const card = document.createElement('div');
                card.className = 'tool-card';
                card.style.display = 'flex';
                card.style.flexDirection = 'column';
                card.style.position = 'relative';
                card.style.padding = '12px';
                card.style.borderRadius = '8px';
                card.style.border = '1px solid #e2e8f0';
                card.style.background = '#ffffff';
                card.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                card.style.transition = 'transform 0.2s, box-shadow 0.2s';
                card.style.cursor = 'pointer';
                
                // Hover effect
                card.onmouseenter = () => {
                    card.style.transform = 'translateY(-2px)';
                    card.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)';
                };
                card.onmouseleave = () => {
                    card.style.transform = 'none';
                    card.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                };

                // Delete button
                const deleteBtn = document.createElement('div');
                deleteBtn.className = 'thumbnail-delete-btn';
                deleteBtn.style.position = 'absolute';
                deleteBtn.style.top = '8px';
                deleteBtn.style.right = '8px';
                deleteBtn.style.width = '24px';
                deleteBtn.style.height = '24px';
                deleteBtn.style.borderRadius = '50%';
                deleteBtn.style.background = '#ef4444';
                deleteBtn.style.color = '#ffffff';
                deleteBtn.style.display = 'flex';
                deleteBtn.style.alignItems = 'center';
                deleteBtn.style.justifyContent = 'center';
                deleteBtn.style.fontWeight = 'bold';
                deleteBtn.style.cursor = 'pointer';
                deleteBtn.style.zIndex = '10';
                deleteBtn.innerHTML = '×';
                deleteBtn.onclick = async (e) => {
                    e.stopPropagation();
                    if (confirm('Are you sure you want to delete this drawing?')) {
                        await DB.deleteFile(file.id);
                        renderTenderDrawingsGallery(jobNo);
                    }
                };

                // Thumbnail Container
                const thumbContainer = document.createElement('div');
                thumbContainer.style.width = '100%';
                thumbContainer.style.height = '140px';
                thumbContainer.style.borderRadius = '4px';
                thumbContainer.style.background = '#f8fafc';
                thumbContainer.style.display = 'flex';
                thumbContainer.style.alignItems = 'center';
                thumbContainer.style.justifyContent = 'center';
                thumbContainer.style.overflow = 'hidden';
                thumbContainer.style.marginBottom = '10px';

                let thumbnail;
                if (file.fileType.startsWith('image/')) {
                    thumbnail = Object.assign(document.createElement('img'), {
                        src: file.dataUrl,
                        style: 'width: 100%; height: 100%; object-fit: cover;'
                    });
                } else if (file.fileType === 'application/pdf') {
                    thumbnail = document.createElement('canvas');
                    thumbnail.style.maxWidth = '100%';
                    thumbnail.style.maxHeight = '100%';
                    PDFGenerator.renderPdfThumbnail(thumbnail, file.dataUrl);
                } else {
                    thumbnail = Object.assign(document.createElement('div'), {
                        style: 'font-weight: bold; color: #64748b; font-size: 1.2em;',
                        textContent: file.fileType.split('/')[1]?.toUpperCase() || 'FILE'
                    });
                }
                thumbContainer.appendChild(thumbnail);

                // Open preview modal on thumbnail click
                thumbContainer.onclick = () => showFilePreviewModal(file);

                // Metadata Details
                const detailsContainer = document.createElement('div');
                detailsContainer.style.display = 'flex';
                detailsContainer.style.flexDirection = 'column';
                detailsContainer.style.gap = '4px';

                const badge = document.createElement('span');
                badge.className = `badge ${file.subCategory === 'Perspective' ? 'warning' : file.subCategory === 'Detail' ? 'info' : 'success'}`;
                badge.style.alignSelf = 'flex-start';
                badge.style.fontSize = '0.75em';
                badge.style.padding = '2px 8px';
                badge.textContent = file.subCategory || 'Drawing';

                const title = document.createElement('div');
                title.style.fontWeight = 'bold';
                title.style.fontSize = '0.9em';
                title.style.color = '#1e293b';
                title.style.textOverflow = 'ellipsis';
                title.style.overflow = 'hidden';
                title.style.whiteSpace = 'nowrap';
                title.textContent = file.name;

                const description = document.createElement('div');
                description.style.fontSize = '0.8em';
                description.style.color = '#475569';
                description.style.lineHeight = '1.3';
                description.style.height = '34px'; // 2 lines
                description.style.overflow = 'hidden';
                description.style.textOverflow = 'ellipsis';
                description.style.display = '-webkit-box';
                description.style.webkitLineClamp = '2';
                description.style.webkitBoxOrient = 'vertical';
                description.textContent = file.description || 'No description provided.';

                const footer = document.createElement('div');
                footer.style.display = 'flex';
                footer.style.justifyContent = 'space-between';
                footer.style.fontSize = '0.75em';
                footer.style.color = '#94a3b8';
                footer.style.borderTop = '1px solid #f1f5f9';
                footer.style.paddingTop = '6px';
                footer.style.marginTop = '4px';

                const dateStr = file.expiryDate ? new Date(file.expiryDate).toLocaleDateString('en-GB') : 'No Date';
                footer.innerHTML = `<span>📅 ${dateStr}</span>`;

                detailsContainer.append(badge, title, description, footer);
                card.append(deleteBtn, thumbContainer, detailsContainer);
                gallery.appendChild(card);
            });
        } catch (err) {
            console.error("Error loading tender drawings:", err);
            gallery.innerHTML = '<p style="color:#ef4444;">Error loading drawings.</p>';
        }
    }

    function showFilePreviewModal(file) {
        const container = App.DOMElements['file-preview-container'];
        container.innerHTML = '';
        let previewElement;
        if (file.fileType.startsWith('image/')) {
            previewElement = Object.assign(document.createElement('img'), { src: file.dataUrl });
        } else if (file.fileType === 'application/pdf') {
            previewElement = Object.assign(document.createElement('iframe'), { src: file.dataUrl, style: 'width: 80vw; height: 90vh; border: none;' });
        } else {
            previewElement = Object.assign(document.createElement('div'), {
                style: 'padding: 40px;',
                innerHTML: `<h4>Preview not available.</h4><p><strong>File:</strong> ${file.name}</p><a href="${file.dataUrl}" download="${file.name}" class="primary-button">Download</a>`
            });
        }
        container.appendChild(previewElement);
        App.DOMElements['file-preview-modal'].style.display = 'flex';
    }

    return { init, renderAllGalleries, showFilePreviewModal };

})();
