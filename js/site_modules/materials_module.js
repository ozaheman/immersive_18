// --- START OF FILE materials_module.js ---

import { uniformatData } from '../uniformat_database.js';
import { UniFormatDropdownUtil } from './uniformat_dropdown_util.js';

export const MaterialsModule = {
    tempFiles: [],
    domElements: {}, // Will store references to the static modal elements
    context: null, // Store AppContext globally within the module

    init: (domElements, context) => {
        MaterialsModule.domElements = domElements.modalElements; // Use modalElements for the static modal
        MaterialsModule.context = context; // Store context

        if (domElements.newBtn) {
            domElements.newBtn.addEventListener('click', () => MaterialsModule.openModal(null, context, 'new'));
        }

        const container = document.getElementById('material-approval-list');
        if (container) {
            container.addEventListener('click', (e) => {
                const approvalBtn = e.target.closest('.approval-action-btn');
                const logHeader = e.target.closest('.log-header');
                const archiveBtn = e.target.closest('.archive-mat-btn');

                if (approvalBtn) {
                    MaterialsModule.handleApprovalClick(approvalBtn, context);
                    //alert('approvalBtn');
                } else if (archiveBtn) {
                    MaterialsModule.handleArchive(archiveBtn.dataset.id, context);
                   // alert('archiveBtn');
                } else if (logHeader) {
                    MaterialsModule.openModal(logHeader.dataset.id, context, 'view');
                   // alert('logHeader');
                }
            });
        }

        // Event listeners for the static modal elements
        const M = MaterialsModule.domElements; // Shorthand for convenience
        if (M.modal) {
            M.closeBtn?.addEventListener('click', () => M.modal.style.display = 'none');
            M.saveBtn?.addEventListener('click', () => MaterialsModule.saveMaterial(context));
            M.fileAttach?.addEventListener('change', MaterialsModule.handleFileSelection);
        }

        const searchInput = document.getElementById('materials-search-input');
        const triggerRender = () => {
            const { currentJobNo } = context.getState();
            MaterialsModule.render(currentJobNo, searchInput?.value || '');
        };

        const archiveCheckbox = document.getElementById('material-show-archived');
        if (archiveCheckbox) archiveCheckbox.addEventListener('change', triggerRender);
        if (searchInput) searchInput.addEventListener('input', triggerRender);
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

        for (const mat of mats.sort((a, b) => new Date(b.date) - new Date(a.date))) {
            let headerColor = '#ffc107'; // Yellow
            if (mat.status === 'Approved') headerColor = '#28a745'; // Green
            else if (mat.status === 'Rejected' || mat.status === 'Not Approved') headerColor = '#dc3545'; // Red
            else if (mat.status === 'Revise & Resubmit') headerColor = '#007bff'; // Blue
            else if (mat.status === 'Closed') headerColor = '#6c757d'; // Grey

            const div = document.createElement('div');
            div.className = 'detailed-log-item'; // Keep this class as discussed

            const genApprovalControls = (role, existingData, allRequired) => {
                if (!allRequired.includes(role)) return '';
                if (existingData) {
                    let btnClass = 'btn-pending';
                    if (existingData.status === 'Approved') btnClass = 'btn-approved';
                    else if (existingData.status === 'Approved as Noted') btnClass = 'btn-approved-noted';
                    else if (existingData.status === 'Revise & Resubmit') btnClass = 'btn-revise';
                    else if (existingData.status === 'Rejected' || existingData.status === 'Not Approved') btnClass = 'btn-rejected';
                    const titleText = existingData.comment ? `title="${existingData.comment}"` : '';
                    return `<button class="secondary-button small-button ${btnClass}" disabled ${titleText}>${existingData.status} by ${existingData.user}</button>`;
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

            let attachmentsHtml = 'No attachments.';
            if (mat.attachments && mat.attachments.length > 0) {
                const fileLinks = await Promise.all(mat.attachments.map(async (att) => {
                    const file = await window.DB.getFileById(att.id);
                    if (file) {
                        return `<li><a href="${file.dataUrl}" target="_blank" download="${file.name}">${file.name}</a></li>`;
                    }
                    return `<li>${att.name} (file not found)</li>`;
                }));
                attachmentsHtml = `<ul>${fileLinks.join('')}</ul>`;
            }

            div.innerHTML = `
                <div class="log-header" style="border-left: 5px solid ${headerColor}; cursor:pointer;" data-id="${mat.id}">
                    <span><strong>${mat.ref}</strong> : ${mat.item}</span>
                    <span>Status: ${mat.status} | Submitted: ${mat.date || 'N/A'}</span>
                </div>
                <div class="log-body">
                    <div style="margin-bottom:10px;">
                        ${mat.originator ? `<strong>Originator:</strong> ${mat.originator}<br>` : ''}
                        ${mat.division ? `<strong>Division:</strong> ${mat.division} | ` : ''}<strong>Manufacturer:</strong> ${mat.supplier} ${mat.contact ? `(${mat.contact})` : ''}<br>
                        ${mat.proposed ? `<strong>Material Proposed:</strong> ${mat.proposed}<br>` : ''}
                        ${mat.details ? `<strong>Description:</strong> ${mat.details}<br>` : ''}
                        ${mat.rfiRef ? `<strong>RFI Ref:</strong> ${mat.rfiRef}<br>` : ''}
                        ${mat.refPlot ? `<strong>Plot:</strong> ${mat.refPlot}<br>` : ''}
                        ${mat.reason ? `<strong>Reason for Alternative:</strong> ${mat.reason}<br>` : ''}
                    </div>
                    
                    <div style="margin-bottom:10px;">
                        <strong>Attachments:</strong> ${attachmentsHtml}
                    </div>
                    
                    <hr>
                    
                    <strong>Approvals:</strong>
                    <div class="approval-grid" style="display: flex; gap: 5px; flex-wrap: wrap; margin-top: 5px;">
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
        }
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
            MaterialsModule.render(currentJobNo, document.getElementById('materials-search-input')?.value || '');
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

    handleFileSelection: (event) => {
        const M = MaterialsModule.domElements; // Use M for modal elements
        MaterialsModule.tempFiles = [];
        MaterialsModule.tempFiles.push(...Array.from(event.target.files));
        if (M.fileList) {
            M.fileList.innerHTML = MaterialsModule.tempFiles.map(f => `<li>${f.name}</li>`).join('');
        }
    },

    openModal: async (id = null, context, mode = 'new') => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return alert("Please select a project first.");

        MaterialsModule.tempFiles = [];
        const M = MaterialsModule.domElements; // References to static modal elements

        // Clear previous state and enable all fields
        // Iterate over specific form elements to clear/reset them
        const formElements = [
            M.refPlot, M.refNo, M.refDate, M.category, M.type, M.originator, M.division, M.rfiRef,
            M.item, M.proposed, M.vendor, M.contact, M.reason, M.replacement, M.details, M.engineerComments,
            M.encOthersText
        ];
        formElements.forEach(el => { if (el) { el.value = ''; el.disabled = false; } });

        const checkboxes = [
            M.reqLab, M.reqTrade, M.reqSiteRef, M.encVendorLit, M.encCompliance,
            M.encTest, M.encSpecs, M.encSamples, M.encPrevProjects, M.encOthers, M.sendEmail
        ];
        checkboxes.forEach(cb => { if (cb) { cb.checked = false; cb.disabled = false; } });
        
  if (M.fileList) M.fileList.innerHTML = ''; // Clear attachment list
    if (M.banner) M.banner.style.display = 'none'; // Hide banner initially
    if (M.fileAttach) M.fileAttach.style.display = 'block'; // Ensure file input is visible by default

        // Populate UniFormat categories using custom dropdown
        UniFormatDropdownUtil.create(M.category.parentElement, {
            items: uniformatData,
            selectedValue: mode === 'view' && id ? (await window.DB.getSiteData(currentJobNo)).materialLog.find(m => m.id === id)?.category || '' : '',
            highlightMode: false,
            placeholder: '-- Select Category --',
            onSelect: (val) => {
                if (M.category) {
                    M.category.value = val;
                    M.category.dispatchEvent(new Event('change'));
                }
            }
        });
        
        // Hide the original select but keep it for form submission logic if any
       if (M.category) M.category.style.display = 'none';

        if (mode === 'new') {
            M.title.textContent = "New Material Submittal";
            M.saveBtn.textContent = "Save Material";
            M.saveBtn.style.display = 'block';

            // Auto-fill project info
            const project = await window.DB.getProject(currentJobNo) || {};
            M.clientName.textContent = project.clientName || project.client || '';
            M.projectName.textContent = project.projectDescription || project.name || currentJobNo;
            M.refPlot.value = project.plotNo || '';

            // Generate new ref number
            const siteData = await window.DB.getSiteData(currentJobNo);
            const existingCount = (siteData?.materialLog?.length || 0) + 1;
            const year = new Date().getFullYear();
            M.refNo.value = `${currentJobNo}/${year}/MSF-${String(existingCount).padStart(3, '0')}`;
            M.refDate.value = new Date().toISOString().split('T')[0];

            // Default approvals
            M.approversGroup.querySelectorAll('.mat-approver-cb').forEach(cb => {
                if (cb.value === 'Arch' || cb.value === 'Site Eng') {
                    cb.checked = true;
                }
                cb.disabled = false; // Enable for editing
            });
            M.sendEmail.checked = false; // Default to not sending email for new submittal
        } else if (mode === 'view' && id) {
            const siteData = await window.DB.getSiteData(currentJobNo);
            const mat = siteData.materialLog.find(m => m.id === id);
            if (!mat) return;

            M.title.textContent = `View Material Submittal: ${mat.ref}`;
            M.banner.innerHTML = `ℹ️ View Mode — Status: <strong>${mat.status}</strong>`;
            M.banner.style.display = 'flex';
            M.saveBtn.style.display = 'none'; // Hide save button in view mode

            // Populate all fields from existing material data
            const project = await window.DB.getProject(currentJobNo) || {};
            M.clientName.textContent = project.clientName || project.client || '';
            M.projectName.textContent = project.projectDescription || project.name || currentJobNo;
            M.refPlot.value = mat.refPlot || '';
            M.refNo.value = mat.refNo || mat.ref || '';
            M.refDate.value = mat.refDate || mat.date || '';
            M.category.value = mat.category || '';
            M.type.value = mat.type || '';
            M.originator.value = mat.originator || '';
            M.division.value = mat.division || '';
            M.rfiRef.value = mat.rfiRef || '';
            M.item.value = mat.item || '';
            M.proposed.value = mat.proposed || '';
            M.vendor.value = mat.supplier || '';
            M.contact.value = mat.contact || '';
            M.reason.value = mat.reason || '';
            M.replacement.value = mat.replacement || '';
            M.details.value = mat.details || '';
            M.engineerComments.value = mat.engineerComments || '';

            M.reqLab.checked = !!mat.reqLab;
            M.reqTrade.checked = !!mat.reqTrade;
            M.reqSiteRef.checked = !!mat.reqSiteRef;

            const enc = mat.enclosures || {};
            M.encVendorLit.checked = !!enc.vendorLit;
            M.encCompliance.checked = !!enc.compliance;
            M.encTest.checked = !!enc.testResults;
            M.encSpecs.checked = !!enc.relatedSpecs;
            M.encSamples.checked = !!enc.samples;
            M.encPrevProjects.checked = !!enc.prevProjects;
            M.encOthers.checked = !!enc.others;
            M.encOthersText.value = enc.othersText || '';

            // Display attachments
            if (mat.attachments && mat.attachments.length > 0) {
                const fileLinks = await Promise.all(mat.attachments.map(async (att) => {
                    const file = await window.DB.getFileById(att.id);
                    return file ? `<li><a href="${file.dataUrl}" target="_blank" download="${file.name}">${file.name}</a></li>` : `<li>${att.name} (file not found)</li>`;
                }));
                M.fileList.innerHTML = fileLinks.join('');
            }
            M.fileAttach.style.display = 'none'; // Hide file input in view mode

            // Disable all relevant form elements in view mode
            formElements.forEach(el => { if (el) el.disabled = true; });
            checkboxes.forEach(cb => { if (cb) cb.disabled = true; });
            M.approversGroup.querySelectorAll('.mat-approver-cb').forEach(cb => {
                cb.checked = (mat.requiredApprovals || []).includes(cb.value);
                cb.disabled = true;
            });
        }

        M.modal.style.display = 'flex';
    },

    saveMaterial: async (context) => {
        const { currentJobNo } = context.getState();
        const M = MaterialsModule.domElements;

        const item = M.item.value;
        const proposed = M.proposed.value;
        const supplier = M.vendor.value;
        const category = M.category.value;
        const contact = M.contact.value;
        const type = M.type.value;
        const rfi = M.rfiRef.value;
        const refPlot = M.refPlot.value;
        const refNo = M.refNo.value;
        const refDate = M.refDate.value;
        const originator = M.originator.value;
        const division = M.division.value;
        const reason = M.reason.value;
        const replacement = M.replacement.value;
        const details = M.details.value;
        const engineerComments = M.engineerComments.value;

        const reqLab = M.reqLab.checked;
        const reqTrade = M.reqTrade.checked;
        const reqSiteRef = M.reqSiteRef.checked;

        const enclosures = {
            vendorLit: M.encVendorLit.checked,
            compliance: M.encCompliance.checked,
            testResults: M.encTest.checked,
            relatedSpecs: M.encSpecs.checked,
            samples: M.encSamples.checked,
            prevProjects: M.encPrevProjects.checked,
            others: M.encOthers.checked,
            othersText: M.encOthersText.value
        };

        const requiredApprovals = Array.from(M.approversGroup.querySelectorAll('.mat-approver-cb:checked')).map(cb => cb.value);

        if (!item || !supplier) {
            alert("Material Specified and Manufacturer/Supplier are required.");
            return;
        }
        if (requiredApprovals.length === 0) {
            alert("Please select at least one approver.");
            return;
        }

        let siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData) siteData = { jobNo: currentJobNo };
        if (!siteData.materialLog) siteData.materialLog = [];

        const newRef = refNo || `${currentJobNo}/${new Date().getFullYear()}/MSF-${String(siteData.materialLog.length + 1).padStart(3, '0')}`;

        // Handle file attachments
        const attachments = [];
        for (const file of MaterialsModule.tempFiles) {
            const dataUrl = await new Promise(resolve => {
                const reader = new FileReader();
                reader.onload = e => resolve(e.target.result);
                reader.readAsDataURL(file);
            });
            const fileRecord = {
                jobNo: currentJobNo,
                source: 'site',
                type: 'material_attachment',
                name: file.name,
                fileType: file.type,
                dataUrl: dataUrl,
                timestamp: new Date().toISOString()
            };
            const newFileId = await window.DB.addFile(fileRecord);
            attachments.push({ id: newFileId, name: file.name, type: file.type });
        }

        const newMaterial = {
            id: `MAT-${Date.now()}`,
            ref: newRef,
            item: item,
            proposed: proposed,
            supplier: supplier,
            category: category,
            contact: contact,
            type: type,
            rfiRef: rfi,
            refPlot: refPlot,
            refNo: refNo,
            refDate: refDate,
            originator: originator,
            division: division,
            reason: reason,
            replacement: replacement,
            details: details,
            engineerComments: engineerComments,
            enclosures: enclosures,
            reqLab: reqLab,
            reqTrade: reqTrade,
            reqSiteRef: reqSiteRef,
            attachments: attachments,
            date: new Date().toISOString().split('T')[0],
            status: 'Submitted',
            requiredApprovals: requiredApprovals,
            approvals: {},
            archived: false
        };

        siteData.materialLog.push(newMaterial);
        await window.DB.putSiteData(siteData);

        const deptMap = { 'Arch': 'Architectural', 'STR': 'Structural', 'MEP': 'MEP', 'Site Eng': 'Site', 'Client': 'Management', 'DM': 'Management' };

        for (const approvalRole of requiredApprovals) {
            await window.DB.createScrumTaskFromSiteEvent(currentJobNo, {
                name: `${deptMap[approvalRole] || approvalRole} Review for Material: ${newRef} - ${item}`,
                department: deptMap[approvalRole] || 'Manager',
                plannedDuration: 7,
                status: 'To Do',
                relatedMaterialId: newMaterial.id
            });
        }

        alert(`Material Submittal ${newRef} has been logged.`);

        const sendEmailChecked = M.sendEmail.checked;
        if (sendEmailChecked && window.emailClient) {
            try {
                const project = await window.DB.getProject(currentJobNo);
                let emails = '';
                
                // Priority: Use "Project Updates" email group if available
                const projectUpdatesGroup = (project.emailGroups || []).find(g => g.name === 'Project Updates');
                if (projectUpdatesGroup && (projectUpdatesGroup.to || projectUpdatesGroup.cc || projectUpdatesGroup.bcc)) {
                    emails = [projectUpdatesGroup.to, projectUpdatesGroup.cc, projectUpdatesGroup.bcc]
                        .filter(e => e)
                        .join(', ');
                } else {
                    // Fallback to project email fields
                    emails = [project.pmEmail, project.clientEmail, project.strEngEmail, project.mepEngEmail, project.contractorEmail]
                        .filter(e => e)
                        .join(', ');
                }

                if (emails) {
                    const emailBody = `A new Material Submittal has been submitted for Project: ${currentJobNo}\n\nRef: ${newRef}\nItem: ${item}\nVendor: ${supplier}\n\nPlease login to review.`;
                    await window.emailClient.sendDirect(emails, `NEW MATERIAL SUBMITTAL: ${newRef} - ${item}`, emailBody);
                } else {
                    console.warn("No recipients defined for Material Submittal notification.");
                }
            } catch (err) {
                console.error("Failed to send notification email:", err);
            }
        }

        M.modal.style.display = 'none';
        MaterialsModule.render(currentJobNo);
    }
};