export const SnagListModule = {
    init: (domElements, context) => {
        if (domElements.newBtn) {
            domElements.newBtn.addEventListener('click', () => SnagListModule.showModal(null, domElements.modalElements, context));
        }
        if (domElements.container) {
            domElements.container.addEventListener('click', (e) => {
                if (e.target.closest('.edit-snag-btn')) {
                    const id = e.target.closest('.edit-snag-btn').dataset.id;
                    SnagListModule.showModal(id, domElements.modalElements, context);
                } else if (e.target.closest('.archive-snag-btn')) {
                    const id = e.target.closest('.archive-snag-btn').dataset.id;
                    SnagListModule.handleArchive(id, context);
                }
            });
        }

        const searchInput = document.getElementById('snag-search-input');
        const archiveCheckbox = document.getElementById('snag-show-archived');
        
        const triggerRender = () => {
            const { currentJobNo } = context.getState();
            SnagListModule.render(currentJobNo, domElements.container, searchInput?.value || '');
        };

        if (searchInput) searchInput.addEventListener('input', triggerRender);
        if (archiveCheckbox) archiveCheckbox.addEventListener('change', triggerRender);

        if (domElements.modalElements) {
            if (domElements.modalElements.saveBtn) domElements.modalElements.saveBtn.addEventListener('click', () => SnagListModule.handleSave(domElements.modalElements, context));
            if (domElements.modalElements.closeBtn) domElements.modalElements.closeBtn.addEventListener('click', () => domElements.modalElements.modal.style.display = 'none');
        }
    },

    render: async (jobNo, container, searchTerm = '') => {
        if (!jobNo || !container) return;
        const siteData = await window.DB.getSiteData(jobNo);
        let snags = (siteData && siteData.snagList) ? siteData.snagList : [];

        const showArchivedChecked = document.getElementById('snag-show-archived')?.checked || false;
        snags = snags.filter(snag => showArchivedChecked || !snag.archived);

        if (searchTerm) {
            const lowerSearchTerm = searchTerm.toLowerCase();
            snags = snags.filter(snag => 
                (snag.item && snag.item.toLowerCase().includes(lowerSearchTerm)) ||
                (snag.description && snag.description.toLowerCase().includes(lowerSearchTerm)) ||
                (snag.byWhom && snag.byWhom.toLowerCase().includes(lowerSearchTerm)) ||
                (snag.dateSpotted && snag.dateSpotted.includes(lowerSearchTerm))
            );
        }

        if (snags.length === 0) {
            container.innerHTML = '<p>No snags recorded for this project.</p>';
            return;
        }

        container.innerHTML = ''; // Clear
        for (const snag of snags) {
            const div = document.createElement('div');
            div.className = 'detailed-log-item';

            let status = 'Open';
            let headerColor = '#dc3545'; // Red for open
            if (snag.dateResolved) {
                status = 'Closed';
                headerColor = '#28a745'; // Green for closed
            }

            let photoIssueHtml = '';
            if (snag.photoIssueId) {
                const file = await window.DB.getFileById(snag.photoIssueId);
                if (file) photoIssueHtml = `<img src="${file.dataUrl}" style="max-width: 100px; margin-right: 10px;">`;
            }
            let photoResolvedHtml = '';
            if (snag.photoResolvedId) {
                const file = await window.DB.getFileById(snag.photoResolvedId);
                if (file) photoResolvedHtml = `<img src="${file.dataUrl}" style="max-width: 100px;">`;
            }

            div.innerHTML = `
                <div class="log-header" style="border-left: 5px solid ${headerColor};">
                    <span>${snag.item}</span>
                    <span>Status: ${status} | Criticality: ${snag.criticality}</span>
                </div>
                <div class="log-body">
                    <p><strong>Description:</strong> ${snag.description}</p>
                    <div style="display:flex; align-items:flex-start;">
                        ${photoIssueHtml}
                        ${photoResolvedHtml}
                    </div>
                    <p><small>Spotted by ${snag.byWhom} on ${snag.dateSpotted}. To be rectified via ${snag.method}.</small></p>
                    <hr>
                    <button class="secondary-button small-button edit-snag-btn" data-id="${snag.id}">Edit / Resolve</button>
                    <button class="secondary-button small-button archive-snag-btn" data-id="${snag.id}">${snag.archived ? 'Unarchive' : 'Archive'}</button>
                </div>
            `;
            container.appendChild(div);
        }
    },

    handleArchive: async (id, context) => {
        const { currentJobNo } = context.getState();
        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData || !siteData.snagList) return;
        const item = siteData.snagList.find(s => s.id === id);
        if (item) {
            item.archived = !item.archived;
            await window.DB.putSiteData(siteData);
            
            if (context.onUpdate) context.onUpdate('snags');
        }
    },

    showModal: async (snagId, modalElements, context) => {
        const M = modalElements;
        const { currentJobNo } = context.getState();

        Object.keys(M).forEach(key => { if (M[key].tagName === 'INPUT' || M[key].tagName === 'TEXTAREA') M[key].value = ''; });

        M.title.textContent = 'New Snag Item';
        M.editId.value = '';
        M.dateSpotted.value = new Date().toISOString().split('T')[0];

        if (snagId) {
            M.title.textContent = 'Edit Snag Item';
            const siteData = await window.DB.getSiteData(currentJobNo);
            const snag = (siteData.snagList || []).find(s => s.id === snagId);
            if (snag) {
                M.editId.value = snag.id;
                Object.keys(snag).forEach(key => {
                    if (M[key]) M[key].value = snag[key];
                });
            }
        }
        M.modal.style.display = 'flex';
    },

    handleSave: async (modalElements, context) => {
        const M = modalElements;
        const { currentJobNo } = context.getState();
        const item = M.item.value.trim();
        if (!item) return alert("Item/Location is required.");

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData.snagList) siteData.snagList = [];

        const id = M.editId.value;
        let snagItem = id ? siteData.snagList.find(s => s.id === id) : null;
        if (!snagItem) {
            snagItem = { id: `SNAG-${Date.now()}` };
            siteData.snagList.push(snagItem);
        }

        // Update all fields
        snagItem.item = item;
        snagItem.dateSpotted = M.dateSpotted.value;
        snagItem.description = M.description.value.trim();
        snagItem.criticality = M.criticality.value;
        snagItem.byWhom = M.byWhom.value.trim();
        snagItem.method = M.method.value.trim();
        snagItem.dateResolved = M.dateResolved.value;
        snagItem.byEng = M.byEng.value.trim();

        // Handle file uploads
        const emailAttachments = [];
        const issueFile = M.photoIssue.files[0];
        if (issueFile) {
            const dataUrl = await new Promise(r => { const reader = new FileReader(); reader.onload = e => r(e.target.result); reader.readAsDataURL(issueFile); });
            const fileRecord = { jobNo: currentJobNo, source: 'site', type: 'snag_photo', name: issueFile.name, fileType: issueFile.type, dataUrl };
            snagItem.photoIssueId = await window.DB.addFile(fileRecord);
            emailAttachments.push({ name: issueFile.name, type: issueFile.type, dataUrl: dataUrl });
        }
        const resolvedFile = M.photoResolved.files[0];
        if (resolvedFile) {
            const dataUrl = await new Promise(r => { const reader = new FileReader(); reader.onload = e => r(e.target.result); reader.readAsDataURL(resolvedFile); });
            const fileRecord = { jobNo: currentJobNo, source: 'site', type: 'snag_photo', name: resolvedFile.name, fileType: resolvedFile.type, dataUrl };
            snagItem.photoResolvedId = await window.DB.addFile(fileRecord);
            emailAttachments.push({ name: resolvedFile.name, type: resolvedFile.type, dataUrl: dataUrl });
        }

        await window.DB.putSiteData(siteData);
        
        const sendEmailChecked = document.getElementById('snag-send-email')?.checked;
        if (sendEmailChecked && window.emailClient) {
            try {
                const project = await window.DB.getProject(currentJobNo);
                const emails = [project.pmEmail, project.clientEmail, project.strEngEmail, project.mepEngEmail, project.contractorEmail].filter(e => e).join(', ');
                if (emails) {
                    const emailBody = `A Snag Item has been updated for Project: ${currentJobNo}\n\nItem/Location: ${item}\nCriticality: ${snagItem.criticality}\nSpotted By: ${snagItem.byWhom}\nDate Spotted: ${snagItem.dateSpotted}\n\nDescription:\n${snagItem.description}\n\nPlease login to the ERP system to review.`;
                    await window.emailClient.sendDirect(emails, `SNAG UPDATE: ${item} (Criticality: ${snagItem.criticality})`, emailBody, emailAttachments);
                }
            } catch (err) {
                console.error("Failed to send Snag notification email:", err);
            }
        }
        
        const emailCheckbox = document.getElementById('snag-send-email');
        if (emailCheckbox) emailCheckbox.checked = false;

        M.modal.style.display = 'none';
        context.onUpdate('snags');
    },
};