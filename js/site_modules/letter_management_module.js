/**
 * @module LetterManagementModule
 * Enhanced Letter Management for site dashboard.
 * Supports quick stakeholder selection, asset referencing, and integration with Outlook/WhatsApp.
 */

export const LetterManagementModule = {
    dom: {},
    appContext: null,
    selectedStakeholders: new Set(),
    selectedAssets: new Map(), // type-id -> {type, name, ref}
    currentMethod: 'email',

    init(domElements, context) {
        this.appContext = context;
        this.cacheLocalElements();
        this.setupEventListeners();
    },

    cacheLocalElements() {
        this.dom = {
            newBtn: document.getElementById('new-letter-btn'),
            composeSection: document.getElementById('compose-letter-section'),
            methodTabs: document.getElementById('letter-method-tabs'),
            templateSelect: document.getElementById('letter-template-select'),
            stakeholderContainer: document.getElementById('stakeholder-tags-container'),
            recipientLabel: document.getElementById('recipient-label'),
            toInput: document.getElementById('letter-to'),
            subjectGroup: document.getElementById('subject-group'),
            subjectInput: document.getElementById('letter-subject'),
            
            // New Selectors
            rfiSelector: document.getElementById('rfi-selector-list'),
            materialsSelector: document.getElementById('materials-selector-list'),
            boqSelector: document.getElementById('boq-selector-list'),
            statusSelector: document.getElementById('status-selector-list'),
            scheduleSelector: document.getElementById('schedule-selector-list'),
            nocSelector: document.getElementById('noc-selector-list'),
            momSelector: document.getElementById('mom-selector-list'),
            snagsSelector: document.getElementById('snags-selector-list'),
            formsSelector: document.getElementById('forms-selector-list'),
            subsSelector: document.getElementById('subs-selector-list'),
            vendorSelector: document.getElementById('vendor-selector-list'),
            procurementSelector: document.getElementById('procurement-selector-list'),
            paymentsSelector: document.getElementById('payments-selector-list'),
            budgetSelector: document.getElementById('budget-selector-list'),
            inventorySelector: document.getElementById('inventory-selector-list'),
            photosSelector: document.getElementById('photos-selector-list'),
            docsSelector: document.getElementById('docs-selector-list'),

            bodyInput: document.getElementById('letter-body'),
            editableBody: document.getElementById('letter-body-editable'),
            sendBtn: document.getElementById('send-communication-btn'),
            pdfBtn: document.getElementById('download-letter-pdf-btn'),
            waBtn: document.getElementById('share-wa-btn'),
            emailBtn: document.getElementById('share-email-btn'),
            outlookBtn: document.getElementById('share-outlook-btn'),
            cancelBtn: document.getElementById('cancel-letter-btn'),
            logBody: document.getElementById('letter-log-body'),
            previewModal: document.getElementById('letter-preview-modal'),
            previewContainer: document.getElementById('letter-preview-container'),
            printPreviewBtn: document.getElementById('print-letter-preview-btn'),
            closePreviewBtn: document.getElementById('close-letter-preview-btn')
        };
    },

    setupEventListeners() {
        const D = this.dom;
        D.newBtn?.addEventListener('click', () => {
            D.composeSection.style.display = D.composeSection.style.display === 'none' ? 'block' : 'none';
        });

        D.cancelBtn?.addEventListener('click', () => {
            D.composeSection.style.display = 'none';
            this.clearForm();
        });

        D.methodTabs?.addEventListener('click', (e) => {
            if (e.target.matches('.tab-button')) {
                this.setMethod(e.target.dataset.method);
            }
        });

        D.templateSelect?.addEventListener('change', () => this.applyTemplate());
        D.sendBtn?.addEventListener('click', () => this.handleGenerate(this.currentMethod));
        D.waBtn?.addEventListener('click', () => this.handleGenerate('whatsapp'));
        D.emailBtn?.addEventListener('click', () => this.handleGenerate('email'));
        D.outlookBtn?.addEventListener('click', () => this.handleGenerate('outlook'));
        DOMElements.resendBtn?.addEventListener('click', (e) => this.handleResend(e));
        D.pdfBtn?.addEventListener('click', () => this.showPdfPreview());
        D.printPreviewBtn?.addEventListener('click', () => {
            const printContents = D.previewContainer.innerHTML;
            const printWindow = window.open('', '', 'height=800,width=800');
            printWindow.document.write('<html><head><title>Print Communication</title>');
            // Include basic print styles
            printWindow.document.write('<style>body{font-family:Arial,sans-serif;} @media print{ body{padding:0;margin:0;} }</style>');
            printWindow.document.write('</head><body style="padding:40px;">');
            printWindow.document.write(printContents);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);
            
            // Log it
            this.handleGenerate('print');
        });
        D.closePreviewBtn?.addEventListener('click', () => {
            if (D.previewModal) D.previewModal.style.display = 'none';
        });

        const searchInput = document.getElementById('letter-search-input');
        const archiveCheckbox = document.getElementById('letter-show-archived');
        const triggerRenderLog = () => {
             const jobNo = this.appContext?.getState()?.currentJobNo;
             if (jobNo) this.renderLog(jobNo, searchInput?.value || '');
        };
        if (searchInput) searchInput.addEventListener('input', triggerRenderLog);
        if (archiveCheckbox) archiveCheckbox.addEventListener('change', triggerRenderLog);
    },

    async render(jobNo) {
        if (!jobNo) return;
        this.clearForm();
        await this.loadStakeholders(jobNo);
        await this.loadGranularAssets(jobNo);
        await this.renderLog(jobNo);
    },

    setMethod(method) {
        this.currentMethod = method;
        const D = this.dom;
        D.methodTabs.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.method === method);
        });

        if (method === 'whatsapp') {
            D.recipientLabel.textContent = "To (WhatsApp numbers, comma separated)";
            D.toInput.placeholder = "971501234567, 971509876543";
            D.subjectGroup.style.display = 'none';
            D.waBtn.style.display = 'inline-block';
            D.emailBtn.style.display = 'none';
            D.outlookBtn.style.display = 'none';
        } else {
            D.recipientLabel.textContent = "To (Emails, comma separated)";
            D.toInput.placeholder = "client@example.com, pm@example.com";
            D.subjectGroup.style.display = 'block';
            D.waBtn.style.display = 'none';
            D.emailBtn.style.display = 'inline-block';
            D.outlookBtn.style.display = 'inline-block';
        }
    },

    async loadStakeholders(jobNo) {
        const project = await window.DB.getProject(jobNo);
        if (!project) return;

        const stakeholders = [
            { role: 'Client', name: project.clientName, contact: project.clientEmail || project.clientPhone },
            { role: 'Project Manager', name: project.pmName, contact: project.pmEmail || project.pmPhone },
            { role: 'Structural', name: project.strEngName, contact: project.strEngEmail || project.strEngPhone },
            { role: 'MEP', name: project.mepEngName, contact: project.mepEngEmail || project.mepEngPhone },
            { role: 'Contractor', name: project.contractorName, contact: project.contractorEmail || project.contractorPhone }
        ].filter(s => s.name && s.contact);

        const container = this.dom.stakeholderContainer;
        container.innerHTML = '';
        stakeholders.forEach(s => {
            const tag = document.createElement('div');
            tag.className = 'stakeholder-tag';
            tag.innerHTML = `<span>${s.role}: ${s.name}</span>`;
            tag.addEventListener('click', () => {
                tag.classList.toggle('active');
                if (tag.classList.contains('active')) {
                    this.selectedStakeholders.add(s.contact);
                } else {
                    this.selectedStakeholders.delete(s.contact);
                }
                this.updateRecipientField();
            });
            container.appendChild(tag);
        });
    },

    updateRecipientField() {
        this.dom.toInput.value = Array.from(this.selectedStakeholders).join(', ');
    },

    async loadGranularAssets(jobNo) {
        const siteData = await window.DB.getSiteData(jobNo);
        const files = await window.DB.getFiles(jobNo, 'site');

        const renderList = (container, items, type, nameProp = 'name') => {
            if (!container) return;
            container.innerHTML = items?.length ? '' : `<span style="color:#999; font-size:0.8em;">No ${type}s</span>`;
            if (!items) return;
            items.forEach(item => {
                const div = document.createElement('div');
                div.style.padding = '2px 0';
                const id = item.id || item.refNo || item.ref || item.name || Math.random();
                const displayName = item.refNo || item.ref || item.subject || item[nameProp] || item.description || item.company || 'Item';
                
                div.innerHTML = `
                    <label style="display:flex; align-items:center; gap:5px; cursor:pointer; font-size:0.85em;">
                        <input type="checkbox" data-type="${type}" data-id="${id}" data-name="${displayName}">
                        <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${displayName}</span>
                    </label>
                `;
                div.querySelector('input').addEventListener('change', (e) => {
                    const key = `${type}-${id}`;
                    if (e.target.checked) {
                        this.selectedAssets.set(key, { type, id, name: e.target.dataset.name });
                    } else {
                        this.selectedAssets.delete(key);
                    }
                });
                container.appendChild(div);
            });
        };

        // 1. RFI, Materials, BOQ
        renderList(this.dom.rfiSelector, siteData.rfiLog || [], 'RFI', 'subject');
        renderList(this.dom.materialsSelector, siteData.materialLog || [], 'Material', 'name');
        renderList(this.dom.boqSelector, (siteData.boq || []).slice(0, 30), 'BOQ', 'description');

        // 2. Status, Schedule, NOC
        renderList(this.dom.statusSelector, siteData.statusLog || [], 'Status', 'status');
        const tasks = await window.getProjectSchedule?.(await window.DB.getProject(jobNo), siteData) || [];
        renderList(this.dom.scheduleSelector, tasks.slice(0, 30), 'Schedule', 'name');
        renderList(this.dom.nocSelector, siteData.nocLog || [], 'NOC', 'name');

        // 3. MoM, Snags, Forms
        renderList(this.dom.momSelector, siteData.mom || [], 'MoM', 'ref');
        renderList(this.dom.snagsSelector, siteData.snags || [], 'Snag', 'item');
        renderList(this.dom.formsSelector, siteData.formLog || [], 'Form', 'formName');

        // 4. Subs, Vendors, Procurement
        renderList(this.dom.subsSelector, siteData.subcontractors || [], 'Sub', 'company');
        renderList(this.dom.vendorSelector, siteData.selectedVendors || [], 'Vendor', 'manufacturer');
        renderList(this.dom.procurementSelector, siteData.longLeadItems || [], 'Procurement', 'name');

        // 5. Payments, Budget, Inventory
        renderList(this.dom.paymentsSelector, siteData.paymentLog || [], 'Payment', 'description');
        renderList(this.dom.budgetSelector, siteData.budgetUpdates || [], 'Budget', 'note');
        renderList(this.dom.inventorySelector, siteData.inventory || [], 'Inventory', 'item');

        // 6. Photos, Docs
        const photos = files.filter(f => f.type === 'photo').slice(0, 15);
        renderList(this.dom.photosSelector, photos, 'Photo', 'name');
        const docs = files.filter(f => f.type === 'document').slice(0, 15);
        renderList(this.dom.docsSelector, docs, 'Document', 'name');
    },

    applyTemplate() {
        const tpl = this.dom.templateSelect.value;
        const templates = {
            'general': {
                subject: "General Project Correspondence - [Project Name]",
                body: "Dear Team,\n\nPlease find the following general update regarding the site progress and current operations. We would appreciate your attention to the details mentioned below.\n\nRegards,\nSite Management Team"
            },
            'client-info': {
                subject: "Update Regarding Client Information / Records",
                body: "Dear Team,\n\nWe would like to formally update the project records with the following client information details. Please ensure these are updated in your respective systems.\n\nRegards,\nProject Administration"
            },
            'contractor-info': {
                subject: "Submission of Contractor Details / Mobilization Info",
                body: "Dear Client,\n\nAs part of our project mobilization, please find the submitted details for the contractor and key personnel assigned to this project.\n\nRegards,\nProject Management"
            },
            'status': {
                subject: "Weekly Project Status Summary Report",
                body: "Dear Stakeholders,\n\nPlease find the summary of the current project status, including overall progress percentage and high-level milestones achieved this week.\n\nRegards,\nPlanning Engineer"
            },
            'schedule': {
                subject: "Project Schedule Update / Delay Notification",
                body: "Dear Team,\n\nPlease find the updated project schedule attached/referenced below. We would like to draw your attention to specific milestone adjustments and recovery plans.\n\nRegards,\nLead Planner"
            },
            'boq': {
                subject: "BOQ Revision / Variation Order Notification",
                body: "Dear Team,\n\nWe are formally notifying you of revisions to the Bill of Quantities (BOQ). These changes include variations and quantity adjustments based on site requirements.\n\nRegards,\nQuantity Surveyor"
            },
            'rfi': {
                subject: "Formal Request for Information (RFI) - Urgent Clarification",
                body: "Dear Consultant,\n\nWe require urgent clarification on the site discrepancies noted in the referenced RFIs below. Delayed response will impact the construction schedule.\n\nRegards,\nSite Engineer"
            },
            'materials': {
                subject: "Material Submittal for Consultant Approval",
                body: "Dear Consultant,\n\nWe have submitted the following materials for your technical review and approval. Please provide your comments to proceed with procurement.\n\nRegards,\nMaterials Engineer"
            },
            'mom': {
                subject: "Minutes of Meeting (MoM) Distribution",
                body: "Dear Attendees,\n\nPlease find the minutes of the recently held project meeting. Kindly review and provide comments/corrections within 48 hours.\n\nRegards,\nProject Secretary"
            },
            'bulletins': {
                subject: "New Project Bulletin / Site Instruction Issued",
                body: "Dear Contractor,\n\nYou are hereby instructed to follow the guidelines and technical requirements detailed in the new project bulletin referenced below.\n\nRegards,\nConsultant Representative"
            },
            'noc-tracker': {
                subject: "Authority NOC / Permit Status Update",
                body: "Dear Client,\n\nPlease find the current status tracking for authority NOCs and permits. We are currently awaiting approvals as detailed in the tracker.\n\nRegards,\nPRO / Coordinator"
            },
            'subcontractors': {
                subject: "Subcontractor Mobilization / List Approval Request",
                body: "Dear Consultant,\n\nWe are submitting the list of proposed subcontractors for the upcoming site activities. We request your formal approval to mobilize these teams.\n\nRegards,\nContractor Manager"
            },
            'vendor-management': {
                subject: "Approved Vendor / Manufacturer Assignment Notice",
                body: "Dear Team,\n\nPlease find the list of approved vendors and manufacturers assigned for various project items as per the approved project specifications.\n\nRegards,\nProcurement Department"
            },
            'long-lead-items': {
                subject: "Critical Long-Lead Items Procurement Status",
                body: "Dear Stakeholders,\n\nPlease find the procurement status for critical long-lead finishing items. Prompt submittal and approval are required to avoid delays.\n\nRegards,\nProcurement Manager"
            },
            'tools': {
                subject: "Site Resource / Tool Allocation Report",
                body: "Dear Team,\n\nPlease find the allocation report for site tools and heavy machinery. This report summarizes usage and availability for the coming week.\n\nRegards,\nLogistics Coordinator"
            },
            'photos': {
                subject: "Site Progress Photos - Visual Documentation [Date]",
                body: "Dear Stakeholders,\n\nPlease find the latest site progress photos providing visual documentation of the work completed during the recent period.\n\nRegards,\nSite Supervisor"
            },
            'documents': {
                subject: "Project Document Transmittal / Official Records",
                body: "Dear Team,\n\nWe are transmitting the following official project documents for your records and distribution. Please acknowledge receipt.\n\nRegards,\nDocument Controller"
            },
            'uploads': {
                subject: "Manual File Upload Notification / Shared Data",
                body: "Dear Team,\n\nNew manual uploads have been added to the project portal. These include various site records and coordination files as referenced below.\n\nRegards,\nData Administrator"
            },
            'forms': {
                subject: "Submission of Standard Project Management Forms",
                body: "Dear Team,\n\nPlease find the completed project management forms submitted for your review and processing as per the project QMS.\n\nRegards,\nQA/QC Engineer"
            },
            'letter-management': {
                subject: "Formal Communication Record / Official Letter",
                body: "Dear Team,\n\nPlease find the record of recent official communications and formal letters issued regarding project matters.\n\nRegards,\nProject Administration"
            },
            'snags': {
                subject: "Snag List / Defects Rectification Request",
                body: "Dear Contractor,\n\nA snag list has been generated for the completed works. You are required to rectify the noted discrepancies by the mentioned target date.\n\nRegards,\nFinishing Engineer"
            },
            'payments': {
                subject: "Payment Request / Certificate Issuance Notice",
                body: "Dear Client,\n\nPlease find the notification regarding the new payment application/certificate issued based on the verified work done on site.\n\nRegards,\nFinancial Department"
            },
            'inventory': {
                subject: "Inventory Record & Warranty Tracker Update",
                body: "Dear Team,\n\nThe project inventory and warranty records have been updated. Please find the details of items delivered and stored on site.\n\nRegards,\nStorekeeper"
            },
            'budget': {
                subject: "Project Budget Burnout & Cost Analysis Report",
                body: "Dear Stakeholders,\n\nPlease find the project financial summary report, including budget burnout analysis and estimated upcoming costs.\n\nRegards,\nCost Controller"
            },
            'calendar': {
                subject: "Project Calendar Update / Holiday Schedule Notification",
                body: "Dear Team,\n\nPlease find the updated project calendar, including public holidays and specific site working hours for the upcoming period.\n\nRegards,\nProject Admin"
            }
        };

        const config = templates[tpl] || templates['general'];
        this.dom.subjectInput.value = config.subject || "";
        this.dom.bodyInput.value = config.body || "";
        if (this.dom.editableBody) {
            this.dom.editableBody.innerHTML = (config.body || "").replace(/\n/g, '<br>');
        }

        // NEW: Relative Item Highlighting/Filtering
        this.highlightRelevantSelectors(tpl);
    },

    highlightRelevantSelectors(tpl) {
        // Reset all
        const groups = document.querySelectorAll('.asset-group');
        groups.forEach(g => {
            g.style.opacity = '0.5';
            g.style.border = '1px solid #eee';
            g.style.background = '#fff';
        });

        const mapping = {
            'rfi': ['rfi-selector-list'],
            'materials': ['materials-selector-list'],
            'boq': ['boq-selector-list'],
            'status': ['status-selector-list'],
            'schedule': ['schedule-selector-list'],
            'noc-tracker': ['noc-selector-list'],
            'mom': ['mom-selector-list'],
            'snags': ['snags-selector-list'],
            'forms': ['forms-selector-list'],
            'subcontractors': ['subs-selector-list'],
            'vendor-management': ['vendor-selector-list'],
            'long-lead-items': ['procurement-selector-list'],
            'payments': ['payments-selector-list'],
            'budget': ['budget-selector-list'],
            'inventory': ['inventory-selector-list'],
            'photos': ['photos-selector-list'],
            'documents': ['docs-selector-list']
        };

        const relevantIds = mapping[tpl] || [];
        relevantIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                const group = el.closest('.asset-group');
                if (group) {
                    group.style.opacity = '1';
                    group.style.border = '1px solid #007bff';
                    group.style.background = '#f0f7ff';
                }
            }
        });

        // Show all if 'general'
        if (tpl === 'general' || !relevantIds.length) {
            groups.forEach(g => g.style.opacity = '1');
        }
    },

    async handleGenerate(action) {
        const D = this.dom;
        const recipients = D.toInput.value;
        const subject = D.subjectInput.value;
        let bodyHtml = D.editableBody ? D.editableBody.innerHTML : D.bodyInput.value.replace(/\n/g, '<br>');
        let bodyText = D.bodyInput.value; // For Outlook/WA fallback if needed

        if (!recipients && action !== 'pdf' && action !== 'print') {
            alert("Please specify recipients.");
            return;
        }

        // Append Item Report
        let itemReport = '';
        if (this.selectedAssets.size > 0) {
            itemReport += "\n\n" + "=".repeat(30) + "\n";
            itemReport += "OFFICIAL ITEM REPORT / ATTACHED REFERENCES\n";
            itemReport += "=".repeat(30) + "\n";
            
            const groups = {};
            this.selectedAssets.forEach(asset => {
                if (!groups[asset.type]) groups[asset.type] = [];
                groups[asset.type].push(asset.name);
            });
 
            for (const [type, names] of Object.entries(groups)) {
                itemReport += `\n[${type.toUpperCase()}S]:\n`;
                names.forEach((name, i) => {
                    itemReport += `${i + 1}. ${name}\n`;
                });
            }
            itemReport += "\n" + "=".repeat(30);
            bodyText += itemReport;
            bodyHtml += `<div style="margin-top:20px; font-size:0.9em; background:#f9f9f9; padding:10px; border:1px solid #eee;">${itemReport.replace(/\n/g, '<br>')}</div>`;
        }

        if (action === 'outlook' || action === 'email') {
            const mailto = `mailto:${recipients}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
            window.location.href = mailto;
        } else if (action === 'whatsapp') {
            const firstRecipient = recipients.split(',')[0].trim();
            const waUrl = `https://wa.me/${firstRecipient.replace('+', '')}?text=${encodeURIComponent(bodyText)}`;
            window.open(waUrl, '_blank');
        } else if (action === 'pdf') {
             if (window.PDFGenerator) {
                 // Create a temporary hidden div for the letter to capture
                 const tempDiv = document.createElement('div');
                 tempDiv.id = 'temp-pdf-letter-canvas';
                 tempDiv.style.padding = '40px';
                 tempDiv.style.background = '#fff';
                 tempDiv.style.width = '800px';
                 tempDiv.style.position = 'absolute';
                 tempDiv.style.left = '-9999px';
                 
                 tempDiv.innerHTML = D.previewContainer ? D.previewContainer.innerHTML : bodyHtml;
                 document.body.appendChild(tempDiv);
                 
                 window.PDFGenerator.generate({
                    previewId: 'temp-pdf-letter-canvas',
                    fileName: subject ? subject.replace(/[^a-z0-9]/gi, '_').toLowerCase() : 'Letter_Draft'
                 });
                 
                 setTimeout(() => document.body.removeChild(tempDiv), 2000);
             }
        }

        // Log the communication
        const logEntry = {
            jobNo: this.appContext.getState().currentJobNo,
            timestamp: new Date().toISOString(),
            subject: subject || "Communication",
            recipient: recipients || 'PDF Generated',
            body: bodyHtml,
            method: action.toUpperCase()
        };

        const siteData = await window.DB.getSiteData(logEntry.jobNo);
        if (!siteData.commLog) siteData.commLog = [];
        siteData.commLog.push(logEntry);
        await window.DB.putSiteData(siteData);

        this.renderLog(logEntry.jobNo);
    },

    async renderLog(jobNo, searchTerm = '') {
        const siteData = await window.DB.getSiteData(jobNo);
        let log = siteData.commLog || [];
        
        const showArchivedChecked = document.getElementById('letter-show-archived')?.checked || false;

        const body = this.dom.logBody;
        if (!body) return;
        body.innerHTML = '';

        [...log].reverse().forEach((entry, indexInReversed) => {
            const actualIndex = log.length - 1 - indexInReversed;
            if (!showArchivedChecked && entry.archived) return;

            if (searchTerm) {
                const term = searchTerm.toLowerCase();
                const matches = (entry.subject && entry.subject.toLowerCase().includes(term)) ||
                                (entry.recipient && entry.recipient.toLowerCase().includes(term)) ||
                                (entry.method && entry.method.toLowerCase().includes(term));
                if (!matches) return;
            }

            const row = body.insertRow();
            row.innerHTML = `
                <td>${new Date(entry.timestamp).toLocaleDateString()}</td>
                <td>${entry.subject}</td>
                <td>${entry.recipient}</td>
                <td><span class="badge ${entry.method === 'EMAIL' ? 'info' : 'success'}">${entry.method}</span></td>
                <td>
                    <button class="secondary-button small-button resend-btn" data-index="${actualIndex}">Resend</button>
                    <button class="secondary-button small-button archive-letter-btn" data-index="${actualIndex}" style="margin-left: 5px;">${entry.archived ? 'Unarchive' : 'Archive'}</button>
                </td>
            `;
            row.querySelector('.resend-btn').addEventListener('click', (e) => this.handleResend(e.target.dataset.index, jobNo));
            row.querySelector('.archive-letter-btn').addEventListener('click', (e) => this.handleArchive(e.target.dataset.index, jobNo));
        });
    },

    async handleArchive(index, jobNo) {
        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData.commLog || !siteData.commLog[index]) return;
        
        siteData.commLog[index].archived = !siteData.commLog[index].archived;
        await window.DB.putSiteData(siteData);
        
        this.renderLog(jobNo, document.getElementById('letter-search-input')?.value || '');
    },

    async handleResend(index, jobNo) {
        const siteData = await window.DB.getSiteData(jobNo);
        const log = siteData.commLog || [];
        const entry = log[index];
        if (!entry) return;

        this.dom.composeSection.style.display = 'block';
        this.dom.toInput.value = entry.recipient;
        this.dom.subjectInput.value = entry.subject;
        const safeBody = entry.body || '';
        this.dom.editableBody.innerHTML = safeBody;
        this.dom.bodyInput.value = safeBody.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
        this.setMethod(entry.method.toLowerCase() === 'outlook' ? 'email' : entry.method.toLowerCase());
        
        window.scrollTo({ top: this.dom.composeSection.offsetTop - 100, behavior: 'smooth' });
    },

    showPdfPreview() {
        const recipients = this.dom.toInput.value;
        const subject = this.dom.subjectInput.value;
        const bodyHtml = this.dom.editableBody ? this.dom.editableBody.innerHTML : this.dom.bodyInput.value.replace(/\n/g, '<br>');

        this.dom.previewContainer.innerHTML = `
            <div style="font-family: 'Times New Roman', serif; padding: 20px;">
                <h2 style="text-align:center; text-decoration:underline; margin-bottom: 30px;">OFFICIAL COMMUNICATION</h2>
                <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
                    <div><strong>Date:</strong> ${new Date().toLocaleDateString()}</div>
                </div>
                <div style="margin-bottom: 10px;"><strong>To:</strong> ${recipients || '____________________'}</div>
                <div style="margin-bottom: 20px;"><strong>Subject:</strong> ${subject || '____________________'}</div>
                <hr style="margin: 20px 0;"/>
                <div style="min-height: 300px; line-height: 1.5;">${bodyHtml}</div>
                <div style="margin-top: 50px;">
                    <p>Regards,</p>
                    <p><strong>Project Administration</strong></p>
                </div>
            </div>
        `;
        this.dom.previewModal.style.display = 'flex';
    },

    clearForm() {
        const D = this.dom;
        if (D.toInput) D.toInput.value = '';
        if (D.subjectInput) D.subjectInput.value = '';
        if (D.bodyInput) D.bodyInput.value = '';
        if (D.editableBody) D.editableBody.innerHTML = '';
        this.selectedStakeholders.clear();
        this.selectedAssets.clear();
        document.querySelectorAll('.stakeholder-tag').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('#letter-management-tab input[type="checkbox"]').forEach(cb => cb.checked = false);
    }
};
