//--- START OF FILE subcontractor_module.js ---
import { OcrModule } from './ocr_module.js';

export const SubcontractorModule = {
    init: (domElements, context) => {
        const addBtn = document.getElementById('add-subcontractor-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => SubcontractorModule.showModal(null, domElements, context));
        }

        const container = document.getElementById('subcontractor-list');
        if (container) {
            container.addEventListener('click', (e) => {
                if (e.target.classList.contains('edit-sub-btn')) {
                    const id = e.target.dataset.id;
                    SubcontractorModule.showModal(id, domElements, context);
                }
            });
        }

        if (domElements.saveBtn) domElements.saveBtn.addEventListener('click', () => SubcontractorModule.handleSave(domElements, context));
        if (domElements.deleteBtn) domElements.deleteBtn.addEventListener('click', () => SubcontractorModule.handleDelete(domElements, context));
        if (domElements.closeBtn) domElements.closeBtn.addEventListener('click', () => domElements.modal.style.display = 'none');
        if (domElements.ocrInput) {
            domElements.ocrInput.addEventListener('change', async () => {
                const file = domElements.ocrInput.files[0];
                if (!file) return;

                const btn = document.querySelector('button[onclick*="sub-ocr-input"]');
                const originalText = btn.textContent;
                btn.textContent = "Scanning...";
                btn.disabled = true;

                try {
                    const data = await OcrModule.scanBusinessCard(file);
                    // Open modal for a new sub with data
                    await SubcontractorModule.showModal(null, domElements, context);
                    if (data.company) domElements.company.value = data.company;
                    if (data.name) domElements.contact.value = data.name;
                    if (data.phone) domElements.phone.value = data.phone;
                    if (data.email) domElements.email.value = data.email;
                    if (data.address) domElements.address.value = data.address;
                } catch (error) {
                    alert("OCR Error: " + error.message);
                } finally {
                    btn.textContent = originalText;
                    btn.disabled = false;
                    domElements.ocrInput.value = '';
                }
            });
        }
    },

    render: async (jobNo, container, context, searchTerm = '') => {
        if (!jobNo || !container) return;

        const siteData = await window.DB.getSiteData(jobNo);
        const subcontractors = (siteData && siteData.subcontractors) ? siteData.subcontractors.map(s => ({...s, type: 'Subcontractor'})) : [];
        const vendors = (siteData && siteData.selectedVendors) ? siteData.selectedVendors.map(v => ({...v, type: 'Vendor', trade: v.category || v.trade || 'Supplier'})) : [];
        
        let allEntities = [...subcontractors, ...vendors];

        if (searchTerm) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            allEntities = allEntities.filter(entity =>
                (entity.company && entity.company.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (entity.trade && entity.trade.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (entity.contact && entity.contact.toLowerCase().includes(lowerCaseSearchTerm))
            );
        }

        if (allEntities.length === 0) {
            container.innerHTML = '<p>No subcontractors or vendors added yet.</p>';
            return;
        }

        let html = '';
        for (const sub of allEntities) {
            let quotationHtml = 'No quotation/document uploaded.';
            if (sub.quotationFileId) {
                const file = await window.DB.getFileById(sub.quotationFileId);
                if (file) {
                    quotationHtml = `<a href="${file.dataUrl}" download="${file.name}" class="secondary-button small-button">Download Quotation</a>`;
                }
            }
            const borderColor = sub.type === 'Vendor' ? '#28a745' : '#007bff';
            const editBtnHtml = sub.type === 'Subcontractor' 
                ? `<button class="secondary-button small-button edit-sub-btn" data-id="${sub.id}">Edit</button>` 
                : `<span class="badge success" style="padding:4px 8px;">Approved Vendor</span>`;

            html += `
                <div class="detailed-log-item">
                    <div class="log-header" style="border-left: 5px solid ${borderColor}">
                        <span>${sub.company} <span style="font-size: 0.8em; color: #666; margin-left: 10px;">[${sub.type}]</span></span>
                        <span>Trade: <strong>${sub.trade}</strong></span>
                    </div>
                    <div class="log-body">
                        <p><strong>Contact:</strong> ${sub.contact || sub.contactPerson || 'N/A'} <br>
                           <strong>Phone:</strong> ${sub.phone || sub.phoneNumber || 'N/A'} | <strong>Email:</strong> ${sub.email || 'N/A'}</p>
                        <p><strong>Address:</strong> ${sub.address || 'N/A'}</p>
                        <hr>
                        <div style="display:flex; justify-content: space-between; align-items: center;">
                             ${quotationHtml}
                             ${editBtnHtml}
                        </div>
                    </div>
                </div>`;
        }
        container.innerHTML = html;
    },

    showModal: async (subId, domElements, context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        // Reset form
        domElements.editId.value = '';
        domElements.company.value = '';
        domElements.trade.value = '';
        domElements.contact.value = '';
        domElements.phone.value = '';
        domElements.email.value = '';
        domElements.address.value = '';
        domElements.fileInput.value = '';
        domElements.existingFile.innerHTML = '';
        domElements.deleteBtn.style.display = 'none';

        if (subId) { // Editing existing
            const siteData = await window.DB.getSiteData(currentJobNo);
            const sub = siteData.subcontractors.find(s => s.id === subId);
            if (sub) {
                domElements.title.textContent = "Edit Subcontractor";
                domElements.editId.value = sub.id;
                domElements.company.value = sub.company;
                domElements.trade.value = sub.trade;
                domElements.contact.value = sub.contact;
                domElements.phone.value = sub.phone;
                domElements.email.value = sub.email;
                domElements.address.value = sub.address;
                domElements.deleteBtn.style.display = 'inline-block';

                if (sub.quotationFileId) {
                    const file = await window.DB.getFileById(sub.quotationFileId);
                    if (file) {
                        domElements.existingFile.innerHTML = `Current file: <strong>${file.name}</strong>`;
                    }
                }
            }
        } else { // Adding new
            domElements.title.textContent = "Add New Subcontractor";
        }

        domElements.modal.style.display = 'flex';
    },

    handleSave: async (domElements, context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        const id = domElements.editId.value;
        const company = domElements.company.value.trim();
        const trade = domElements.trade.value.trim();

        if (!company || !trade) {
            return alert("Company Name and Trade are required.");
        }

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData.subcontractors) siteData.subcontractors = [];

        let sub = id ? siteData.subcontractors.find(s => s.id === id) : null;
        if (!sub) {
            sub = { id: `SUB-${Date.now()}` };
            siteData.subcontractors.push(sub);
        }

        sub.company = company;
        sub.trade = trade;
        sub.contact = domElements.contact.value.trim();
        sub.phone = domElements.phone.value.trim();
        sub.email = domElements.email.value.trim();
        sub.address = domElements.address.value.trim();

        // Handle file upload
        const file = domElements.fileInput.files[0];
        if (file) {
            const dataUrl = await new Promise(resolve => {
                const reader = new FileReader();
                reader.onload = e => resolve(e.target.result);
                reader.readAsDataURL(file);
            });
            const fileRecord = { jobNo: currentJobNo, source: 'site', type: 'subcontractor_quote', name: file.name, fileType: file.type, dataUrl, timestamp: new Date().toISOString() };

            // If replacing an old file, you might want to delete it. For simplicity, we just overwrite the ID.
            sub.quotationFileId = await window.DB.addFile(fileRecord);
        }

        await window.DB.putSiteData(siteData);
        domElements.modal.style.display = 'none';
        if (context.onUpdate) context.onUpdate('subcontractors');
    },

    handleDelete: async (domElements, context) => {
        const { currentJobNo } = context.getState();
        const id = domElements.editId.value;
        if (!currentJobNo || !id) return;

        if (confirm("Are you sure you want to delete this subcontractor?")) {
            const siteData = await window.DB.getSiteData(currentJobNo);
            const index = siteData.subcontractors.findIndex(s => s.id === id);
            if (index > -1) {
                // Optionally delete associated file here
                siteData.subcontractors.splice(index, 1);
                await window.DB.putSiteData(siteData);
                domElements.modal.style.display = 'none';
                if (context.onUpdate) context.onUpdate('subcontractors');
            }
        }
    }
};