//--- START OF FILE letters.js ---

App.ProjectTabs.Letters = (() => {
    let D = {};
    let currentDraftId = null;
    let _recipientHistory = [];
    let _customAttachments = [];

    function init() {
        // Cache DOMElements
        D = {
            tab: document.getElementById('project-letters-tab'),
            subTabs: document.getElementById('project-letter-sub-tabs'),
            composeSubTab: document.getElementById('project-compose-letter-sub-tab'),
            draftsSubTab: document.getElementById('project-draft-letters-sub-tab'),
            sentSubTab: document.getElementById('project-sent-letters-sub-tab'),
            templatesSubTab: document.getElementById('project-letter-templates-sub-tab'),

            // Compose fields
            typeSelect: document.getElementById('project-letter-type-select'),
            templateSelect: document.getElementById('project-letter-template-select'),
            recipientName: document.getElementById('project-letter-recipient-name'),
            recipientDesignation: document.getElementById('project-letter-recipient-designation'),
            recipientCompany: document.getElementById('project-letter-recipient-company'),
            recipientAddress: document.getElementById('project-letter-recipient-address'),
            subjectInput: document.getElementById('project-letter-subject-input'),
            contentBody: document.getElementById('project-letter-content-body'),

            // Counts & Info
            draftCount: document.getElementById('project-draft-count'),
            sentCount: document.getElementById('project-sent-count'),
            wordCount: document.getElementById('project-info-word-count'),
            statusLabel: document.getElementById('project-info-letter-status'),

            // Buttons
            saveDraftBtn: document.getElementById('project-save-letter-draft-btn'),
            previewBtn: document.getElementById('project-preview-letter-btn'),
            downloadPdfBtn: document.getElementById('project-download-letter-pdf-btn'),
            markSentBtn: document.getElementById('project-mark-as-sent-btn'),
            sendWaBtn: document.getElementById('project-send-whatsapp-btn'),
            sendEmailBtn: document.getElementById('project-send-email-btn'),
            useDetailsCheckbox: document.getElementById('project-letter-use-details'),

            // Dynamic Source Section
            dynamicSourceSection: document.getElementById('project-letter-dynamic-source-section'),
            dynamicSourceLabel: document.getElementById('project-letter-dynamic-source-label'),
            dynamicSourceSelect: document.getElementById('project-letter-dynamic-source-select'),

            // Attachments
            attachGenerated: document.getElementById('project-letter-attach-generated'),
            filesList: document.getElementById('project-letter-files-list'),
            customAttachment: document.getElementById('project-letter-custom-attachment'),
            customFilesList: document.getElementById('project-letter-custom-files-list'),

            // Tables
            draftsListBody: document.getElementById('project-drafts-list-body'),
            sentListBody: document.getElementById('project-sent-list-body'),
            outboxListBody: document.getElementById('project-outbox-list-body'),
            templatesCatalog: document.getElementById('project-templates-catalog'),

            // New Email Section
            emailHeader: document.getElementById('project-letter-email-header'),
            emailTriangle: document.getElementById('project-letter-email-triangle'),
            emailContent: document.getElementById('project-letter-email-content'),
            emailGroupSelect: document.getElementById('project-email-group-select'),
            emailTemplateSelect: document.getElementById('project-email-template-select'),
            emailSubjectInput: document.getElementById('project-email-subject-input'),
            emailBodyTextarea: document.getElementById('project-email-body-textarea'),
            emailSenderName: document.getElementById('project-email-sender-name'),
            emailLogoUrl: document.getElementById('project-email-logo-url'),
            smtpDot: document.getElementById('smtp-connection-dot'),
            smtpText: document.getElementById('smtp-connection-text'),
            refreshOutboxBtn: document.getElementById('project-refresh-outbox-btn'),
            emailScheduleTime: document.getElementById('project-email-schedule-time'),
            gotoOutboxBtn: document.getElementById('project-goto-outbox-btn')
        };

        if (!D.tab) return;
        setupEventListeners();
    }

    function setupEventListeners() {
        // Sub-tab switching
        D.subTabs?.addEventListener('click', (e) => {
            const btn = e.target.closest('.tab-button');
            if (!btn) return;
            switchSubTab(btn.dataset.subTab);
        });

        D.gotoOutboxBtn?.addEventListener('click', () => switchSubTab('project-outbox-letters'));

        // Actions
        D.saveDraftBtn?.addEventListener('click', handleSaveDraft);
        D.previewBtn?.addEventListener('click', () => handlePreview(false));
        D.downloadPdfBtn?.addEventListener('click', () => handlePreview(true));
        D.markSentBtn?.addEventListener('click', () => handleMarkSent('Manual'));
        D.sendWaBtn?.addEventListener('click', () => handleMarkSent('WhatsApp'));
        D.sendEmailBtn?.addEventListener('click', () => handleMarkSent('Email'));

        // Email Section toggles and events
        const toggleEmailSection = (e) => {
            if (e) e.stopPropagation();
            if (D.emailContent) {
                if (D.emailContent.style.display === 'none' || D.emailContent.style.display === '') {
                    D.emailContent.style.display = 'block';
                    if (D.emailTriangle) D.emailTriangle.textContent = '[-]';
                } else {
                    D.emailContent.style.display = 'none';
                    if (D.emailTriangle) D.emailTriangle.textContent = '[+]';
                }
            }
        };
        D.emailHeader?.addEventListener('click', toggleEmailSection);
        D.emailTriangle?.addEventListener('click', toggleEmailSection);
        
        D.emailGroupSelect?.addEventListener('change', handleEmailGroupChange);
        D.emailTemplateSelect?.addEventListener('change', handleEmailTemplateChange);
        D.refreshOutboxBtn?.addEventListener('click', renderOutboxTable);

        // Editor events
        D.contentBody?.addEventListener('input', updateWordCount);

        // Recipient history
        D.recipientName?.addEventListener('input', handleRecipientInput);

        // Project details auto-fill
        D.useDetailsCheckbox?.addEventListener('change', handleUseDetailsChange);

        // Dynamic and attachments listeners
        D.templateSelect?.addEventListener('change', handleTemplateSelectChange);
        D.dynamicSourceSelect?.addEventListener('change', handleDynamicSourceSelectChange);
        D.customAttachment?.addEventListener('change', handleCustomAttachmentChange);
    }

    async function render() {
        currentDraftId = null;
        clearForm();
        populateTemplatesSelect();
        await updateCounts();
        await refreshRecipientHistory();
        await refreshProjectFilesList();
        renderTemplatesCatalog();
        updateWordCount();
        startSmtpStatusChecker();
    }

    function switchSubTab(subTabId) {
        // Update buttons
        D.subTabs.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.subTab === subTabId);
        });
        // Update panels
        D.tab.querySelectorAll('.sub-tab-content').forEach(panel => {
            panel.classList.toggle('active', panel.id === `${subTabId}-sub-tab`);
        });

        if (subTabId === 'project-draft-letters') renderDraftsTable();
        if (subTabId === 'project-sent-letters') renderSentLettersTable();
        if (subTabId === 'project-letter-templates') renderTemplatesCatalog();
        if (subTabId === 'project-outbox-letters') renderOutboxTable();
    }

    // --- NEW EMAIL FEATURES LOGIC ---
    function startSmtpStatusChecker() {
        setInterval(() => {
            if (!D.smtpDot || !D.smtpText) return;
            if (window.emailClient && window.emailClient.isBackendConnected) {
                D.smtpDot.style.backgroundColor = '#10b981'; // Green
                D.smtpText.textContent = 'Connected (Port 3000)';
                D.smtpText.style.color = '#10b981';
            } else {
                D.smtpDot.style.backgroundColor = '#ef4444'; // Red
                D.smtpText.textContent = 'Disconnected';
                D.smtpText.style.color = '#ef4444';
            }
        }, 5000);
    }

    function handleEmailGroupChange(e) {
        const group = e.target.value;
        const savedSettings = JSON.parse(localStorage.getItem('universal_smtp_settings') || '{}');
        // Currently we don't map directly from group to a specific email list in tools unless it's saved in defaults
        // As a fallback, populate the recipient name with the group value
        if (group) {
            D.recipientName.value = group.toUpperCase();
        }
    }

    function handleEmailTemplateChange(e) {
        const tmpl = e.target.value;
        const logoUrl = D.emailLogoUrl?.value || '';
        const senderName = D.emailSenderName?.value || 'Project Manager';
        let sub = '';
        let body = '';
        
        switch (tmpl) {
            case 'scope_of_work':
                sub = 'Project Scope of Work attached';
                body = `Dear Team,\n\nPlease find the attached Scope of Work for the project.\n\nBest regards,\n${senderName}`;
                break;
            case 'company_intro':
                sub = 'Introduction to Our Company';
                body = `Dear Client,\n\nWe are pleased to introduce our company. Please see the attached documentation for more details.\n\nBest regards,\n${senderName}`;
                break;
            case 'reminder':
                sub = 'Reminder: Pending Action Required';
                body = `Dear Team,\n\nThis is a gentle reminder regarding the pending project documentation/tasks.\n\nBest regards,\n${senderName}`;
                break;
            case 'invoice':
                sub = 'Invoice for Recent Work';
                body = `Dear Client,\n\nPlease find attached the invoice for the recent project milestones.\n\nBest regards,\n${senderName}`;
                break;
            case 'payment_cert':
                sub = 'Payment Certificate Issued';
                body = `Dear Contractor,\n\nPlease find attached the approved payment certificate.\n\nBest regards,\n${senderName}`;
                break;
            case 'followup_scope':
                sub = 'Follow-up regarding Scope of Work';
                body = `Dear Team,\n\nFollowing up on the Scope of Work sent previously. Please provide your feedback at your earliest convenience.\n\nBest regards,\n${senderName}`;
                break;
            case 'letter_copy':
                sub = 'Copy of Official Letter';
                body = `Dear Stakeholder,\n\nPlease find attached a copy of the official letter for your reference.\n\nBest regards,\n${senderName}`;
                break;
        }

        if (logoUrl) {
            body += `\n\n<img src="${logoUrl}" alt="Company Logo" style="max-height: 50px;">`;
        }

        if (sub) D.emailSubjectInput.value = sub;
        if (body) D.emailBodyTextarea.value = body;
    }

    function renderOutboxTable() {
        if (!D.outboxListBody) return;
        const queue = JSON.parse(localStorage.getItem('outgoingQueue') || '[]');
        if (queue.length === 0) {
            D.outboxListBody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:#888;">No outgoing emails in queue.</td></tr>';
            return;
        }

        D.outboxListBody.innerHTML = queue.map((item, idx) => `
            <tr class="outbox-row" style="cursor: pointer; border-bottom: 1px solid #eee;" data-idx="${idx}">
                <td>${item.to}</td>
                <td>${item.subject}</td>
                <td>
                    ${item.meta?.scheduledTime ? 
                        `<span class="badge" style="background:#8b5cf6; color:white;" title="Scheduled for ${new Date(item.meta.scheduledTime).toLocaleString()}">Scheduled</span>` : 
                        `<span class="badge" style="background:#f59e0b; color:white;">Pending</span>`
                    }
                </td>
                <td style="text-align: right;">
                    <button class="danger-button delete-outbox-btn" data-id="${item.id}" style="padding: 2px 6px; font-size: 0.8em; z-index: 10;">🗑️ Delete</button>
                </td>
            </tr>
            <tr id="outbox-detail-${idx}" style="display: none; background: #f8fafc;">
                <td colspan="4" style="padding: 15px; border-bottom: 2px solid #cbd5e1;">
                    <div style="font-size: 0.9em; text-align: left;">
                        <strong>To:</strong> ${item.to}<br>
                        <strong>Subject:</strong> ${item.subject}<br>
                        ${item.meta?.scheduledTime ? `<strong>Scheduled:</strong> ${new Date(item.meta.scheduledTime).toLocaleString()}<br>` : ''}
                        <strong>Attachments:</strong> ${item.attachments?.length || 0} files<br>
                        <div style="margin-top: 10px; padding: 10px; background: white; border: 1px solid #e2e8f0; border-radius: 4px; white-space: pre-wrap;">${item.message}</div>
                    </div>
                </td>
            </tr>
        `).join('');

        D.outboxListBody.querySelectorAll('.outbox-row').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.closest('button')) return; // Ignore button clicks
                const detailRow = document.getElementById(`outbox-detail-${row.dataset.idx}`);
                if (detailRow) {
                    detailRow.style.display = detailRow.style.display === 'none' ? 'table-row' : 'none';
                }
            });
        });

        D.outboxListBody.querySelectorAll('.delete-outbox-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = e.target.dataset.id;
                let newQueue = JSON.parse(localStorage.getItem('outgoingQueue') || '[]');
                newQueue = newQueue.filter(q => q.id !== id);
                localStorage.setItem('outgoingQueue', JSON.stringify(newQueue));
                renderOutboxTable();
            });
        });
    }
    // --- END NEW EMAIL LOGIC ---

    async function updateCounts() {
        const drafts = await DB.getAllLetterDrafts();
        const sent = await DB.getAllSentLetters();
        // Filter by jobNo and source
        const pDrafts = drafts.filter(d => d.jobNo === App.currentProjectJobNo);
        const pSent = sent.filter(s => s.jobNo === App.currentProjectJobNo);

        if (D.draftCount) D.draftCount.textContent = pDrafts.length;
        if (D.sentCount) D.sentCount.textContent = pSent.length;
    }

    function updateWordCount() {
        const text = D.contentBody.textContent.trim();
        const count = text ? text.split(/\s+/).length : 0;
        if (D.wordCount) D.wordCount.textContent = count;
    }

    async function handleSaveDraft() {
        const draftData = {
            id: currentDraftId,
            jobNo: App.currentProjectJobNo,
            type: D.typeSelect.value,
            template: D.templateSelect.value,
            recipientName: D.recipientName.value,
            recipientDesignation: D.recipientDesignation.value,
            recipientCompany: D.recipientCompany.value,
            recipientAddress: D.recipientAddress.value,
            subject: D.subjectInput.value,
            contentBody: D.contentBody.innerHTML,
            timestamp: new Date().toISOString(),
            source: 'project'
        };

        if (!draftData.recipientName && !draftData.subject) {
            alert("Please provide at least a recipient name or subject.");
            return;
        }

        const id = await DB.putLetterDraft(draftData);
        currentDraftId = id;

        // Save to recipient history
        await DB.addRecentRecipient({
            name: draftData.recipientName,
            designation: draftData.recipientDesignation,
            company: draftData.recipientCompany,
            address: draftData.recipientAddress
        });
        await refreshRecipientHistory();

        alert("Draft saved.");
        updateCounts();
        updateStatusDisplay('Draft');
    }

    async function handlePreview(download = false) {
        const html = getFullLetterHtml();
        const recipientName = D.recipientName.value || 'Recipient';

        // We can reuse the project-letter-preview div
        const previewEl = document.getElementById('project-letter-preview');
        if (previewEl) {
            previewEl.innerHTML = html;
            // Switch to the letter preview tab
            App.DOMElements.previewTabs?.querySelector('[data-tab="project-letter"]')?.click();
        }

        if (download) {
            await PDFGenerator.generate({
                previewId: 'project-letter-preview',
                fileName: `Letter_${recipientName.replace(/\s+/g, '_')}`,
                pageSize: 'a4_portrait'
            });
        }
    }

    function getFullLetterHtml() {
        const content = D.contentBody.innerHTML;
        if (!content || content.trim() === '' || content === '<br>') {
            return '<p style="text-align:center; padding-top: 50px; color: #888;">No letter content drafted.</p>';
        }

        const recipient = {
            name: D.recipientName.value || '[Recipient Name]',
            designation: D.recipientDesignation.value || '[Designation]',
            company: D.recipientCompany.value || '[Company]',
            address: D.recipientAddress.value || '[Address]'
        };
        const subject = D.subjectInput.value || '[Subject]';
        const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

        // Consistent header with HR module if available
        const logo = typeof LOGO_BASE64 !== 'undefined' ? LOGO_BASE64 : '';
        const header = logo ? `<div style="text-align: center; margin-bottom: 20px;"><img src="${logo}" alt="Logo" style="width: 100%; max-height: 100px; object-fit: contain;"></div>` : '';

        return `
            <div style="padding: 10mm; font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; color: #000; background: white; min-height: 280mm;">
                ${header}
                <div style="margin-top: 20px;">
                    <p style="text-align: right;">Date: ${date}</p>
                    <div style="margin-bottom: 20px;">
                        <p><b>To,</b></p>
                        <p><b>${recipient.name}</b></p>
                        <p>${recipient.designation}</p>
                        <p>${recipient.company}</p>
                        <p>${recipient.address.replace(/\n/g, '<br>')}</p>
                    </div>
                    <p><b>Subject: ${subject}</b></p>
                    <br>
                    <div style="text-align: justify; min-height: 400px;">${content}</div>
                    <br>
                    <p>Sincerely,</p>
                    <br>
                    <p><b>Management</b></p>
                    <p>IMMERSIVE ENGINEERING CONSULTANTS L.L.C</p>
                </div>
            </div>
        `;
    }

    async function handleMarkSent(method) {
        const letterData = {
            jobNo: App.currentProjectJobNo,
            recipientName: D.recipientName.value,
            subject: D.subjectInput.value,
            method: method,
            timestamp: new Date().toISOString(),
            source: 'project'
        };

        if (!letterData.recipientName || !letterData.subject) {
            alert("Please provide recipient and subject."); return;
        }

        await DB.addSentLetter(letterData);

        // Save to recipient history
        await DB.addRecentRecipient({
            name: letterData.recipientName,
            designation: D.recipientDesignation.value,
            company: D.recipientCompany.value,
            address: D.recipientAddress.value
        });
        await refreshRecipientHistory();

        if (method === 'WhatsApp') {
            const phone = prompt("Enter WhatsApp phone number:");
            if (phone) {
                const message = `*COMMUNICATION: Urban Axis*\n\nDear ${letterData.recipientName},\n\nRe: ${letterData.subject}\n\nRegards,\nUrban Axis`;
                window.open(`https://wa.me/${phone.replace(/\+/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
            }
        }

        if (method === 'Email') {
            const project = await DB.getProject(App.currentProjectJobNo);
            const defaultEmail = project ? project.clientEmail : '';
            let email = '';
            const emailInput = document.getElementById('project-email-to-input');
            if (emailInput && emailInput.value && emailInput.value.trim() !== '') {
                email = emailInput.value.trim();
            } else {
                email = prompt("Enter Recipient Email Address:", defaultEmail);
            }
            if (email) {
                try {
                    alert("Preparing attachments and sending email... Please wait.");
                    
                    const attachments = [];
                    
                    // 1. Generated PDF
                    const attachGeneratedCheckbox = document.getElementById('project-letter-attach-generated');
                    if (!attachGeneratedCheckbox || attachGeneratedCheckbox.checked) {
                        // Update preview content element so PDF matches latest compose fields
                        const previewEl = document.getElementById('project-letter-preview');
                        if (previewEl) {
                            previewEl.innerHTML = getFullLetterHtml();
                        }
                        const dataUrl = await PDFGenerator.generateDataUrl('project-letter-preview');
                        const recipientName = D.recipientName.value || 'Recipient';
                        attachments.push({
                            name: `Letter_${recipientName.replace(/\s+/g, '_')}.pdf`,
                            type: 'application/pdf',
                            dataUrl: dataUrl
                        });
                    }
                    
                    // 2. Selected project documents
                    if (D.filesList) {
                        const checkedCheckboxes = D.filesList.querySelectorAll('.project-letter-doc-checkbox:checked');
                        for (const checkbox of checkedCheckboxes) {
                            const fileId = parseInt(checkbox.dataset.id);
                            const fileData = await DB.getFileById(fileId);
                            if (fileData) {
                                attachments.push({
                                    name: fileData.name,
                                    type: fileData.fileType,
                                    dataUrl: fileData.dataUrl
                                });
                            }
                        }
                    }
                    
                    // 3. Custom attachments
                    attachments.push(..._customAttachments);
                    
                    // Setup email parameters
                    const recipientName = D.recipientName.value || 'Recipient';
                    let subject = D.subjectInput.value || 'Project Document';
                    let messageText = `Dear ${recipientName},\n\nPlease find attached the document(s): ${subject}.\n\nBest regards,\nIMMERSIVE ENGINEERING CONSULTANTS L.L.C`;

                    // Override with Email Section fields if provided
                    if (D.emailSubjectInput?.value) {
                        subject = D.emailSubjectInput.value;
                    }
                    if (D.emailBodyTextarea?.value) {
                        messageText = D.emailBodyTextarea.value.replace(/\n/g, '<br>');
                        // Replace 'Dear Team' / 'Dear Client' with recipient name placeholder if applicable, or just use as is.
                    }

                    let clientInstance = window.emailClient || (window.EmailClient ? new window.EmailClient() : null);
                    if (!clientInstance) {
                        throw new Error("EmailClient is not loaded in this window.");
                    }

                    let metaParams = {};
                    if (D.emailScheduleTime?.value) {
                        metaParams.scheduledTime = D.emailScheduleTime.value;
                    }

                    // Add to outbox queue
                    clientInstance.addToQueue(email, subject, messageText, attachments, '', '', metaParams);
                    if (metaParams.scheduledTime) {
                        alert(`Email scheduled for ${new Date(metaParams.scheduledTime).toLocaleString()}! Check the Outbox tab.`);
                    } else {
                        alert(`Email queued for sending to ${email} with ${attachments.length} attachment(s)! Check the Outbox tab.`);
                    }
                    
                    // Clear custom attachments after successful queueing
                    _customAttachments = [];
                    if (D.customAttachment) D.customAttachment.value = '';
                    renderCustomFilesList();
                    if (D.emailScheduleTime) D.emailScheduleTime.value = '';
                    
                    // Optionally, trigger an immediate process if backend is connected
                    if (!metaParams.scheduledTime && clientInstance.isBackendConnected && typeof clientInstance.processQueue === 'function') {
                        clientInstance.processQueue();
                    }
                    
                    // Refresh our outbox tab if open
                    renderOutboxTable();

                } catch (err) {
                    console.error("Failed to queue email:", err);
                    alert(`Failed to queue email: ${err.message || err}`);
                }
            }
        }

        alert(`Marked as sent via ${method}.`);
        updateCounts();
        updateStatusDisplay('Sent');
    }

    function updateStatusDisplay(status) {
        if (!D.statusLabel) return;
        D.statusLabel.textContent = status;
        D.statusLabel.className = `badge ${status === 'Sent' ? 'success' : 'info'}`;
    }

    async function renderDraftsTable() {
        const drafts = await DB.getAllLetterDrafts();
        const pDrafts = drafts.filter(d => d.jobNo === App.currentProjectJobNo).reverse();
        D.draftsListBody.innerHTML = pDrafts.map(d => `
            <tr>
                <td>${new Date(d.timestamp).toLocaleDateString()}</td>
                <td>${d.recipientName || 'N/A'}</td>
                <td>${d.subject || 'N/A'}</td>
                <td>
                    <button class="small-button load-draft-btn" data-id="${d.id}">Load</button>
                    <button class="small-button danger del-draft-btn" data-id="${d.id}">Del</button>
                </td>
            </tr>
        `).join('') || '<tr><td colspan="4" style="text-align:center;">No drafts found for this project.</td></tr>';

        D.draftsListBody.querySelectorAll('.load-draft-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const draft = pDrafts.find(x => x.id === parseInt(e.target.dataset.id));
                if (draft) {
                    currentDraftId = draft.id;
                    D.recipientName.value = draft.recipientName || '';
                    D.recipientDesignation.value = draft.recipientDesignation || '';
                    D.recipientCompany.value = draft.recipientCompany || '';
                    D.recipientAddress.value = draft.recipientAddress || '';
                    D.subjectInput.value = draft.subject || '';
                    D.contentBody.innerHTML = draft.contentBody || '';
                    D.typeSelect.value = draft.type || '';
                    D.templateSelect.value = draft.template || '';
                    switchSubTab('project-compose-letter');
                    updateStatusDisplay('Draft');
                    updateWordCount();
                }
            });
        });

        D.draftsListBody.querySelectorAll('.del-draft-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                if (confirm("Delete?")) {
                    await DB.deleteLetterDraft(parseInt(e.target.dataset.id));
                    renderDraftsTable();
                    updateCounts();
                }
            });
        });
    }

    async function renderSentLettersTable() {
        const sent = await DB.getAllSentLetters();
        const pSent = sent.filter(s => s.jobNo === App.currentProjectJobNo).reverse();
        D.sentListBody.innerHTML = pSent.map(s => `
            <tr>
                <td>${new Date(s.timestamp).toLocaleString()}</td>
                <td>${s.recipientName}</td>
                <td>${s.subject}</td>
                <td><span class="badge info">${s.method}</span></td>
                <td><button class="small-button danger del-sent-btn" data-id="${s.id}">Del</button></td>
            </tr>
        `).join('') || '<tr><td colspan="5" style="text-align:center;">No sent logs found.</td></tr>';
    }

    function renderTemplatesCatalog() {
        if (!D.templatesCatalog) {
            console.warn('Project Letters: templatesCatalog element not found');
            return;
        }

        // Use ProjectLetterTemplates if available, fallback to LetterTemplates
        const templates = window.ProjectLetterTemplates?.LIST || window.LetterTemplates?.LIST || {};

        console.log('Project Letters: Loading templates', {
            hasProjectTemplates: !!window.ProjectLetterTemplates,
            hasGenericTemplates: !!window.LetterTemplates,
            templateCount: Object.keys(templates).length
        });

        if (Object.keys(templates).length === 0) {
            D.templatesCatalog.innerHTML = `
                <p style="color: #888; text-align: center; padding: 20px;">
                    No templates available.<br>
                    <small>Please ensure project_letter_templates.js is loaded.</small><br>
                    <small>Check browser console for details.</small>
                </p>
            `;
            console.error('Project Letters: No templates found. Check if project_letter_templates.js is loaded.');
            return;
        }

        D.templatesCatalog.innerHTML = '';
        Object.values(templates).forEach(tpl => {
            const item = document.createElement('div');
            item.className = 'template-item tool-card';
            item.style.padding = '10px';
            item.innerHTML = `
                <h5 style="margin: 0;">${tpl.name}</h5>
                <p style="font-size: 0.8em; color: #666; margin: 5px 0;">${tpl.category}</p>
                <button class="small-button use-template-btn" data-id="${tpl.id}" style="width: 100%;">Use</button>
            `;
            D.templatesCatalog.appendChild(item);
        });

        D.templatesCatalog.querySelectorAll('.use-template-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tplId = e.target.dataset.id;
                const tpl = templates[tplId];
                if (tpl) {
                    D.subjectInput.value = tpl.subject;
                    D.contentBody.innerHTML = tpl.body.replace(/\n/g, '<br>');
                    switchSubTab('project-compose-letter');
                    updateWordCount();
                }
            });
        });

        console.log(`Project Letters: Rendered ${Object.keys(templates).length} templates`);
    }

    async function refreshRecipientHistory() {
        const list = document.getElementById('recipient-history-list'); // Shared datalist
        const history = await DB.getRecentRecipients(20);
        _recipientHistory = history;
        // Datalist is global, so we don't necessarily need to refill it every time if it's already there, 
        // but it doesn't hurt.
        if (list) {
            list.innerHTML = history.map(r => `<option value="${r.name}">${r.company || ''}</option>`).join('');
        }
    }

    function handleRecipientInput(e) {
        const name = e.target.value;
        const match = (_recipientHistory || []).find(r => r.name === name);
        if (match) {
            D.recipientDesignation.value = match.designation || '';
            D.recipientCompany.value = match.company || '';
            D.recipientAddress.value = match.address || '';
        }
    }

    async function handleUseDetailsChange(e) {
        if (e.target.checked) {
            const project = await DB.getProject(App.currentProjectJobNo);
            if (project) {
                D.recipientName.value = project.clientName || '';
                D.recipientDesignation.value = 'The Client';
                D.recipientCompany.value = project.clientName || '';
                
                const addressParts = [];
                if (project.plotNo) addressParts.push(`Plot No: ${project.plotNo}`);
                if (project.area) addressParts.push(`Area/Location: ${project.area}`);
                D.recipientAddress.value = addressParts.join('\n');

                D.subjectInput.value = `Regarding Project: ${project.projectDescription || project.jobNo}`;
                
                if (D.contentBody.innerHTML.trim() === '' || D.contentBody.innerHTML === '<br>') {
                    D.contentBody.innerHTML = `
                        <strong>Project Ref:</strong> ${project.jobNo || 'N/A'}<br>
                        <strong>Plot No:</strong> ${project.plotNo || 'N/A'}<br>
                        <strong>Built-up Area:</strong> ${project.builtUpArea || 'N/A'} sq.ft<br><br>
                        Dear Sir,<br><br>
                        We are writing to you regarding the above-mentioned project...
                    `.trim();
                }
                
                updateWordCount();
            }
        }
    }

    function clearForm() {
        [D.recipientName, D.recipientDesignation, D.recipientCompany, D.recipientAddress, D.subjectInput].forEach(el => el.value = '');
        D.contentBody.innerHTML = '';
        _customAttachments = [];
        if (D.customAttachment) D.customAttachment.value = '';
        renderCustomFilesList();
        updateStatusDisplay('New');
    }

    function renderPreview() {
        return getFullLetterHtml();
    }

    function populateTabData(project) {
        render();
    }

    // --- NEW FUNCTIONS FOR AUTOMATION ---

    function populateTemplatesSelect() {
        if (!D.templateSelect) return;
        const templates = window.ProjectLetterTemplates?.LIST || window.LetterTemplates?.LIST || {};
        D.templateSelect.innerHTML = '<option value="">-- Select Template --</option>';
        Object.values(templates).forEach(tpl => {
            const opt = document.createElement('option');
            opt.value = tpl.id;
            opt.textContent = tpl.name;
            D.templateSelect.appendChild(opt);
        });
    }

    async function handleTemplateSelectChange(e) {
        const tplId = e.target.value;
        if (!tplId) {
            if (D.dynamicSourceSection) D.dynamicSourceSection.style.display = 'none';
            return;
        }

        const templates = window.ProjectLetterTemplates?.LIST || window.LetterTemplates?.LIST || {};
        const tpl = templates[tplId];
        if (!tpl) return;

        // Reset dynamic select dropdown
        if (D.dynamicSourceSelect) {
            D.dynamicSourceSelect.innerHTML = '<option value="">-- Select Item --</option>';
        }

        if (tplId === 'invoice-letter') {
            if (D.dynamicSourceSection) D.dynamicSourceSection.style.display = 'block';
            if (D.dynamicSourceLabel) D.dynamicSourceLabel.textContent = 'Select Project Invoice';
            const project = await DB.getProject(App.currentProjectJobNo);
            const invoices = project?.invoices || [];
            if (invoices.length === 0) {
                if (D.dynamicSourceSelect) D.dynamicSourceSelect.innerHTML = '<option value="">No invoices found for this project</option>';
            } else {
                invoices.forEach((inv, index) => {
                    const opt = document.createElement('option');
                    opt.value = index;
                    opt.textContent = `${inv.no} (${App.formatDate ? App.formatDate(inv.date) : inv.date}) - Total: ${App.formatCurrency ? App.formatCurrency(inv.total) : inv.total}`;
                    D.dynamicSourceSelect.appendChild(opt);
                });
            }
            D.subjectInput.value = tpl.subject;
            D.contentBody.innerHTML = tpl.body.replace(/\n/g, '<br>');
        } else if (tplId === 'payment-certificate-letter') {
            if (D.dynamicSourceSection) D.dynamicSourceSection.style.display = 'block';
            if (D.dynamicSourceLabel) D.dynamicSourceLabel.textContent = 'Select Payment Certificate';
            const project = await DB.getProject(App.currentProjectJobNo);
            const certs = project?.paymentCertificates || [];
            if (certs.length === 0) {
                if (D.dynamicSourceSelect) D.dynamicSourceSelect.innerHTML = '<option value="">No certificates found for this project</option>';
            } else {
                certs.forEach((cert, index) => {
                    const opt = document.createElement('option');
                    opt.value = index;
                    opt.textContent = `${cert.certNo} (${App.formatDate ? App.formatDate(cert.date) : cert.date}) - Net: ${App.formatCurrency ? App.formatCurrency(cert.netPayable) : cert.netPayable}`;
                    D.dynamicSourceSelect.appendChild(opt);
                });
            }
            D.subjectInput.value = tpl.subject;
            D.contentBody.innerHTML = tpl.body.replace(/\n/g, '<br>');
        } else {
            if (D.dynamicSourceSection) D.dynamicSourceSection.style.display = 'none';
            // Auto resolve standard project placeholders
            D.subjectInput.value = await resolvePlaceholders(tpl.subject, null, null);
            D.contentBody.innerHTML = (await resolvePlaceholders(tpl.body, null, null)).replace(/\n/g, '<br>');
        }
        updateWordCount();
    }

    async function handleDynamicSourceSelectChange(e) {
        const index = e.target.value;
        if (index === '') return;

        const tplId = D.templateSelect.value;
        const templates = window.ProjectLetterTemplates?.LIST || window.LetterTemplates?.LIST || {};
        const tpl = templates[tplId];
        if (!tpl) return;

        const project = await DB.getProject(App.currentProjectJobNo);
        if (tplId === 'invoice-letter') {
            const invoice = project?.invoices?.[parseInt(index)];
            if (invoice) {
                D.subjectInput.value = await resolvePlaceholders(tpl.subject, invoice, 'invoice');
                D.contentBody.innerHTML = (await resolvePlaceholders(tpl.body, invoice, 'invoice')).replace(/\n/g, '<br>');
            }
        } else if (tplId === 'payment-certificate-letter') {
            const cert = project?.paymentCertificates?.[parseInt(index)];
            if (cert) {
                D.subjectInput.value = await resolvePlaceholders(tpl.subject, cert, 'certificate');
                D.contentBody.innerHTML = (await resolvePlaceholders(tpl.body, cert, 'certificate')).replace(/\n/g, '<br>');
            }
        }
        updateWordCount();
    }

    async function resolvePlaceholders(text, sourceItem = null, sourceType = null) {
        if (!text) return '';
        
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return text;
        
        const mainData = App.ProjectTabs.Main?.getTabData() || {};
        const feesData = App.ProjectTabs.Fees?.getTabData() || {};
        
        // Standard replacements
        const replacements = {
            '\\[Client Name\\]': project.clientName || '',
            '\\[Client\\s+Name\\]': project.clientName || '',
            '\\[Project Name\\]': project.projectDescription || project.jobNo || '',
            '\\[Project\\s+Name\\]': project.projectDescription || project.jobNo || '',
            '\\[Project Description\\]': project.projectDescription || '',
            '\\[Project\\s+Description\\]': project.projectDescription || '',
            '\\[Plot No\\]': project.plotNo || '',
            '\\[Plot\\s+No\\]': project.plotNo || '',
            '\\[Area\\]': project.area || '',
            '\\[Location\\]': project.area || '',
            '\\[Project Type\\]': project.projectType || '',
            '\\[Project\\s+Type\\]': project.projectType || '',
            '\\[Agreement Date\\]': project.agreementDate ? new Date(project.agreementDate).toLocaleDateString() : '',
            '\\[Agreement\\s+Date\\]': project.agreementDate ? new Date(project.agreementDate).toLocaleDateString() : '',
            '\\[Design Fee\\]': feesData.designFee || '',
            '\\[Design\\s+Fee\\]': feesData.designFee || '',
            '\\[Supervision Fee\\]': feesData.supervisionFee || '',
            '\\[Supervision\\s+Fee\\]': feesData.supervisionFee || '',
            '\\[Contractor Name\\]': project.contractorInfo?.name || '',
            '\\[Contractor\\s+Name\\]': project.contractorInfo?.name || '',
            '\\[Reference Number\\]': `REF-${project.jobNo.split('/').pop()}-${new Date().getFullYear()}`,
            '\\[Reference\\s+Number\\]': `REF-${project.jobNo.split('/').pop()}-${new Date().getFullYear()}`,
            '\\[Date\\]': new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
        };
        
        // Dynamic source replacements
        if (sourceItem) {
            if (sourceType === 'invoice') {
                const milestoneDesc = sourceItem.items?.map(i => i.description).join(', ') || '';
                Object.assign(replacements, {
                    '\\[Invoice No\\]': sourceItem.no || '',
                    '\\[Invoice\\s+No\\]': sourceItem.no || '',
                    '\\[Milestone Description\\]': milestoneDesc || '',
                    '\\[Milestone\\s+Description\\]': milestoneDesc || '',
                    '\\[Amount\\]': App.formatCurrency ? App.formatCurrency(sourceItem.total) : `${sourceItem.total} AED`,
                    '\\[Date\\]': sourceItem.date ? new Date(sourceItem.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
                });
            } else if (sourceType === 'certificate') {
                Object.assign(replacements, {
                    '\\[Valuation No\\]': sourceItem.certNo || '',
                    '\\[Valuation\\s+No\\]': sourceItem.certNo || '',
                    '\\[Contract Sum\\]': App.formatCurrency ? App.formatCurrency(sourceItem.totalContractValue) : `${sourceItem.totalContractValue} AED`,
                    '\\[Contract\\s+Sum\\]': App.formatCurrency ? App.formatCurrency(sourceItem.totalContractValue) : `${sourceItem.totalContractValue} AED`,
                    '\\[Work Executed\\]': App.formatCurrency ? App.formatCurrency(sourceItem.workDoneValue) : `${sourceItem.workDoneValue} AED`,
                    '\\[Work\\s+Executed\\]': App.formatCurrency ? App.formatCurrency(sourceItem.workDoneValue) : `${sourceItem.workDoneValue} AED`,
                    '\\[Deductions\\]': App.formatCurrency ? App.formatCurrency((sourceItem.retention || 0) + (sourceItem.advanceDeduction || 0)) : `${(sourceItem.retention || 0) + (sourceItem.advanceDeduction || 0)} AED`,
                    '\\[Net Amount\\]': App.formatCurrency ? App.formatCurrency(sourceItem.netPayable) : `${sourceItem.netPayable} AED`,
                    '\\[Net\\s+Amount\\]': App.formatCurrency ? App.formatCurrency(sourceItem.netPayable) : `${sourceItem.netPayable} AED`,
                    '\\[Date\\]': sourceItem.date ? new Date(sourceItem.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
                });
            }
        }
        
        let resolved = text;
        for (const pattern in replacements) {
            const regex = new RegExp(pattern, 'g');
            resolved = resolved.replace(regex, replacements[pattern]);
        }
        
        return resolved;
    }

    async function refreshProjectFilesList() {
        if (!D.filesList) return;
        if (!App.currentProjectJobNo) {
            D.filesList.innerHTML = '<span style="color:#94a3b8; font-size:0.85em; font-style: italic;">Save project to view files.</span>';
            return;
        }
        
        try {
            const files = await DB.getFiles(App.currentProjectJobNo, 'master');
            const pdfs = files.filter(f => f.fileType === 'application/pdf' || (f.name && f.name.toLowerCase().endsWith('.pdf')));
            
            if (pdfs.length === 0) {
                D.filesList.innerHTML = '<span style="color:#94a3b8; font-size:0.85em; font-style: italic;">No project PDFs found.</span>';
                return;
            }
            
            D.filesList.innerHTML = pdfs.map((file, idx) => `
                <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; font-weight: normal; font-size: 0.9em; color: #334155; margin: 2px 0;">
                    <input type="checkbox" class="project-letter-doc-checkbox" data-id="${file.id}" data-name="${file.name}">
                    <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 190px;" title="${file.name}">${file.name}</span>
                </label>
            `).join('');
        } catch (err) {
            console.error("Error loading project PDFs:", err);
            D.filesList.innerHTML = '<span style="color:#ef4444; font-size:0.85em;">Error loading files.</span>';
        }
    }

    function handleCustomAttachmentChange(e) {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        
        let loadedCount = 0;
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (event) => {
                _customAttachments.push({
                    name: file.name,
                    type: file.type,
                    dataUrl: event.target.result
                });
                loadedCount++;
                if (loadedCount === files.length) {
                    renderCustomFilesList();
                }
            };
            reader.readAsDataURL(file);
        });
    }

    function renderCustomFilesList() {
        if (!D.customFilesList) return;
        if (_customAttachments.length === 0) {
            D.customFilesList.innerHTML = '';
            return;
        }
        D.customFilesList.innerHTML = _customAttachments.map((file, idx) => `
            <div style="display: flex; justify-content: space-between; align-items: center; background: #f1f5f9; padding: 4px 8px; border-radius: 4px;">
                <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 180px;">📎 ${file.name}</span>
                <button type="button" class="small-button danger remove-custom-att-btn" data-index="${idx}" style="padding: 2px 6px; font-size: 0.8em; margin: 0;">x</button>
            </div>
        `).join('');

        D.customFilesList.querySelectorAll('.remove-custom-att-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.target.dataset.index);
                _customAttachments.splice(idx, 1);
                renderCustomFilesList();
            });
        });
    }

    return { init, render, renderPreview, populateTabData };
})();