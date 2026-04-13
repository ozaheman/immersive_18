import { uniformatData } from '../project_tabs/cbs_wbs_integration.js';

// --- START OF FILE materials_module.js ---

export const MaterialsModule = {
    init: (domElements, context) => {
        if (domElements.newBtn) {
            domElements.newBtn.addEventListener('click', () => MaterialsModule.handleCreate(context, domElements));
        }

        const container = document.getElementById('material-approval-list');
        if (container) {
            container.addEventListener('click', (e) => {
                const approvalBtn = e.target.closest('.approval-action-btn');
                const archiveBtn = e.target.closest('.archive-mat-btn');
                if (approvalBtn) {
                    MaterialsModule.handleApprovalClick(approvalBtn, context);
                } else if (archiveBtn) {
                    MaterialsModule.handleArchive(archiveBtn.dataset.id, context);
                }
            });
        }

        const searchInput = document.getElementById('materials-search-input');
        const archiveCheckbox = document.getElementById('material-show-archived');
        
        const triggerRender = () => {
            const { currentJobNo } = context.getState();
            MaterialsModule.render(currentJobNo, searchInput?.value || '');
        };

        if (searchInput) searchInput.addEventListener('input', triggerRender);
        if (archiveCheckbox) archiveCheckbox.addEventListener('change', triggerRender);
    },

    render: async (jobNo, searchTerm = '') => {
        const targetContainer = document.getElementById('material-approval-list');
        if (!jobNo || !targetContainer) return;

        targetContainer.innerHTML = '';

        const siteData = await window.DB.getSiteData(jobNo);
        let mats = (siteData && siteData.materialLog) ? siteData.materialLog : [];
        
        const showArchivedChecked = document.getElementById('material-show-archived')?.checked || false;
        mats = mats.filter(mat => showArchivedChecked || !mat.archived);

        if (searchTerm) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            mats = mats.filter(mat =>
                (mat.ref && mat.ref.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (mat.item && mat.item.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (mat.supplier && mat.supplier.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (mat.date && mat.date.includes(lowerCaseSearchTerm))
            );
        }
        if (mats.length === 0) {
            targetContainer.innerHTML = '<p>No matching material submittals found.</p>';
            return;
        }

        mats.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(mat => {
            let headerColor = '#ffc107'; // Yellow
            if (mat.status === 'Approved') headerColor = '#28a745'; // Green
            else if (mat.status === 'Rejected' || mat.status === 'Not Approved') headerColor = '#dc3545'; // Red
            else if (mat.status === 'Revise & Resubmit') headerColor = '#007bff'; // Blue
            else if (mat.status === 'Closed') headerColor = '#6c757d'; // Grey

            const div = document.createElement('div');
            div.className = 'detailed-log-item';

            const genApprovalControls = (role, existingData, allRequired) => {
                if (!allRequired.includes(role)) return '';
                if (existingData) {
                    let btnClass = 'btn-pending';
                    if (existingData.status === 'Approved') btnClass = 'btn-approved';
                    else if (existingData.status === 'Approved as Noted') btnClass = 'btn-approved-noted';
                    else if (existingData.status === 'Revise & Resubmit') btnClass = 'btn-revise';
                    else if (existingData.status === 'Rejected' || existingData.status === 'Not Approved') btnClass = 'btn-rejected';
                    return `<button class="secondary-button small-button ${btnClass}" disabled>${existingData.status} by ${existingData.user}</button>`;
                } else {
                    return `
                        <div class="dropdown">
                            <button class="secondary-button small-button btn-pending">Review (${role})</button>
                            <div class="dropdown-content">
                                <a href="#" class="approval-action-btn" data-id="${mat.id}" data-role="${role}" data-type="material" data-status="Approved">Approve</a>
                                <a href="#" class="approval-action-btn" data-id="${mat.id}" data-role="${role}" data-type="material" data-status="Approved as Noted">Approve as Noted</a>
                                <a href="#" class="approval-action-btn" data-id="${mat.id}" data-role="${role}" data-type="material" data-status="Revise & Resubmit">Revise & Resubmit</a>
                                <a href="#" class="approval-action-btn" data-id="${mat.id}" data-role="${role}" data-type="material" data-status="Rejected">Reject</a>
                            </div>
                        </div>`;
                }
            };

            const apps = mat.approvals || {};
            const requiredApps = mat.requiredApprovals || ['Arch', 'Site Eng'];

            div.innerHTML = `
                <div class="log-header" style="border-left: 5px solid ${headerColor}">
                    <span>${mat.ref} : ${mat.item}</span>
                    <span>Status: ${mat.status} | Submitted: ${mat.date || ''}</span>
                </div>
                <div class="log-body">
                    <div style="margin-bottom:10px;">
                        <strong>Vendor:</strong> ${mat.supplier} ${mat.contact ? `(Contact: ${mat.contact})` : ''}<br>
                        <strong>Type:</strong> ${mat.type || 'N/A'} | <strong>UniFormat:</strong> <span style="font-weight:bold; color:${(() => {
                            const l1 = uniformatData.find(u => u.code === (mat.category || '').substring(0,1));
                            return l1 ? l1.color : '#333';
                        })()}">${mat.category || 'N/A'}</span><br>
                        <strong>Details:</strong> ${mat.details || 'N/A'}<br>
                        ${mat.replacement ? `<strong>Replacement of:</strong> ${mat.replacement}<br>` : ''}
                        <strong>Status/Enclosures:</strong> ${mat.reqLab ? 'Lab Report Req. | ' : ''}${mat.reqTrade ? 'Trade License Inc. | ' : ''}${mat.reqSiteRef ? 'Site Ref.' : ''}
                    </div><hr>
                    <strong>Approvals:</strong>
                    <div class="approval-grid">
                        ${requiredApps.map(role => genApprovalControls(role, apps[role], requiredApps)).join('')}
                    </div>
                    <div style="margin-top:10px; text-align:right;">
                        <button class="secondary-button small-button archive-mat-btn" data-id="${mat.id}">
                            ${mat.archived ? 'Unarchive' : 'Archive'}
                        </button>
                    </div>
                </div>
            `;
            targetContainer.appendChild(div);
        });
    },

    handleApprovalClick: async (btn, context) => {
        const id = btn.dataset.id;
        const role = btn.dataset.role;
        const selectedStatus = btn.dataset.status;
        const { currentJobNo, currentUserRole } = context.getState();

        const password = prompt(`Enter Password for ${role} to confirm status '${selectedStatus}':`);
        if (!password) return;

        const isAuthenticated = await window.verifyAccess(currentJobNo, role, password);
        if (!isAuthenticated) {
            return alert("Invalid Password. Action canceled.");
        }

        const comment = prompt("Add a comment (optional):");
        const siteData = await window.DB.getSiteData(currentJobNo);
        const item = siteData.materialLog.find(m => m.id === id);

        if (item) {
            if (!item.approvals) item.approvals = {};
            item.approvals[role] = { user: currentUserRole, date: new Date().toISOString(), status: selectedStatus, comment: comment || '' };

            const required = item.requiredApprovals || [];
            const approvedCount = required.filter(r => item.approvals[r]?.status.startsWith('Approved')).length;
            const rejected = required.some(r => item.approvals[r]?.status === 'Rejected');

            if (rejected) { item.status = 'Rejected'; }
            else if (approvedCount === required.length) { item.status = 'Approved'; }
            else { item.status = 'Response Pending'; }

            await window.DB.putSiteData(siteData);
            MaterialsModule.render(currentJobNo); // Use its own render method
        }
    },

    handleArchive: async (id, context) => {
        const { currentJobNo } = context.getState();
        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData || !siteData.materialLog) return;
        const item = siteData.materialLog.find(s => s.id === id);
        if (item) {
            item.archived = !item.archived;
            await window.DB.putSiteData(siteData);
            
            MaterialsModule.render(currentJobNo, document.getElementById('materials-search-input')?.value || '');
        }
    },

    handleCreate: async (context, domElements) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return alert("Please select a project first.");

        const { formModal, formModalTitle, formModalBody, formSaveBtn } = domElements;

        formModalTitle.textContent = "New Material Submittal";
        formModalBody.innerHTML = `
            <style>
                .mat-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
                .mat-form-full { grid-column: span 2; }
                .mat-checkboxes { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 5px; }
                .mat-checkboxes label { font-size: 0.9em; font-weight: normal; cursor: pointer; }
            </style>
            <div class="mat-form-grid" style="max-height: 480px; overflow-y: auto; padding-right: 15px;">
                <div class="input-group" style="grid-column: span 1"><label>UniFormat Classification</label>
                <select id="mat-form-category">
                    <option value="">-- Select Category --</option>
                    ${uniformatData.map(u => `<option value="${u.code}">[${u.code}] ${u.title}</option>`).join('')}
                </select>
                </div>
                
                <div class="input-group"><label>Vendor / Supplier Name</label><input type="text" id="mat-form-vendor"></div>
                <div class="input-group"><label>Vendor Contact Details</label><input type="text" id="mat-form-contact"></div>
                
                <div class="input-group"><label>Type of Submission</label>
                    <select id="mat-form-type">
                        <option>Sample</option>
                        <option>Mockup / Workmanship</option>
                        <option>Technical Data / Catalog</option>
                        <option>Compliance Statement</option>
                    </select>
                </div>
                <div class="input-group"><label>RFI / Specification Reference No</label><input type="text" id="mat-form-rfi"></div>
                
                <div class="input-group mat-form-full"><label>Details of Material</label><textarea id="mat-form-details" rows="2"></textarea></div>
                <div class="input-group mat-form-full"><label>Used Instead of / Replacement of</label><input type="text" id="mat-form-replacement" placeholder="Only if substituting specified material"></div>
                
                <div class="input-group mat-form-full">
                    <label>Required Enclosures / Status</label>
                    <div class="mat-checkboxes">
                        <label><input type="checkbox" id="mat-form-req-lab"> Lab Report Included/Required</label>
                        <label><input type="checkbox" id="mat-form-req-trade"> Trade License Included</label>
                        <label><input type="checkbox" id="mat-form-req-siteref"> Site Reference</label>
                    </div>
                </div>
                
                <div class="input-group mat-form-full">
                    <label>Attachments (Select Files)</label>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                        <input type="file" id="mat-form-photo" title="Attached Photo" style="border: 1px solid #ccc; padding: 5px; flex: 1;">
                        <input type="file" id="mat-form-catalog1" title="Catalog 1" style="border: 1px solid #ccc; padding: 5px; flex: 1;">
                        <input type="file" id="mat-form-catalog2" title="Catalog 2" style="border: 1px solid #ccc; padding: 5px; flex: 1;">
                    </div>
                </div>
                
                <div class="input-group mat-form-full" style="background:#f0f8ff; padding: 15px; border-radius: 5px; border: 1px solid #bce8f1;">
                    <label style="color: #31708f; margin-bottom: 8px;">Approvals Required By:</label>
                    <div class="mat-checkboxes">
                        <label><input type="checkbox" value="Client" class="mat-approver-cb"> Client</label>
                        <label><input type="checkbox" value="Arch" class="mat-approver-cb" checked> Architect</label>
                        <label><input type="checkbox" value="STR" class="mat-approver-cb"> Structural</label>
                        <label><input type="checkbox" value="MEP" class="mat-approver-cb"> MEP</label>
                        <label><input type="checkbox" value="Site Eng" class="mat-approver-cb" checked> Site Eng</label>
                        <label><input type="checkbox" value="DM" class="mat-approver-cb"> DM / Authority</label>
                    </div>
                </div>
            </div>
        `;
        formSaveBtn.style.display = 'block';
        formModal.style.display = 'flex';

        formSaveBtn.onclick = async () => {
            const item = document.getElementById('mat-form-item').value;
            const supplier = document.getElementById('mat-form-vendor').value;
            const category = document.getElementById('mat-form-category').value;
            const contact = document.getElementById('mat-form-contact').value;
            const type = document.getElementById('mat-form-type').value;
            const rfi = document.getElementById('mat-form-rfi').value;
            const details = document.getElementById('mat-form-details').value;
            const replacement = document.getElementById('mat-form-replacement').value;
            
            const reqLab = document.getElementById('mat-form-req-lab').checked;
            const reqTrade = document.getElementById('mat-form-req-trade').checked;
            const reqSiteRef = document.getElementById('mat-form-req-siteref').checked;
            
            const requiredApprovals = Array.from(document.querySelectorAll('.mat-approver-cb:checked')).map(cb => cb.value);

            if (!item || !supplier) {
                alert("Material Name and Vendor are required.");
                return;
            }
            if (requiredApprovals.length === 0) {
                alert("Please select at least one approver.");
                return;
            }

            const siteData = await window.DB.getSiteData(currentJobNo);
            if (!siteData.materialLog) siteData.materialLog = [];

            const newRef = `${currentJobNo}/MS-${String(siteData.materialLog.length + 1).padStart(3, '0')}`;

            siteData.materialLog.push({
                id: `MAT-${Date.now()}`, 
                ref: newRef, 
                item: item, 
                supplier: supplier,
                category: category,
                contact: contact,
                type: type,
                rfiRef: rfi,
                details: details,
                replacement: replacement,
                reqLab: reqLab,
                reqTrade: reqTrade,
                reqSiteRef: reqSiteRef,
                date: new Date().toISOString().split('T')[0], 
                status: 'Submitted',
                requiredApprovals: requiredApprovals, 
                approvals: {}
            });

            await window.DB.putSiteData(siteData);

            await window.DB.createScrumTaskFromSiteEvent(currentJobNo, {
                name: `Review Material: ${newRef} - ${item}`, department: 'Architectural',
                plannedDuration: 7, status: 'To Do'
            });

            alert(`Material Submittal ${newRef} has been logged.`);
            formModal.style.display = 'none';
            MaterialsModule.render(currentJobNo);
        };
    }
};