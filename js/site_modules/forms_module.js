export const FormsModule = {
    formsList: [
        { file: 'breakdown_electrical', name: 'Electrical Breakdown' },
        { file: 'cbs_wbs_integration_log', name: 'CBS-WBS Integration Log' },
        { file: 'concrete_casting_report', name: 'Concrete Casting Report' },
        { file: 'contractor_project_commencement_deliverables', name: 'Contractor Commencement Deliverables' },
        { file: 'csor', name: 'Contractors Statement of Resources (CSOR)' },
        { file: 'cvi', name: 'Confirmation of Verbal Instructions (CVI)' },
        { file: 'document_submittal', name: 'Document Submittal' },
        { file: 'ehs_office_checklist', name: 'EHS Office Checklist' },
        { file: 'emergency_drill_record', name: 'Emergency Drill Record' },
        { file: 'incident_notification', name: 'Incident Notification' },
        { file: 'ir_arch', name: 'Inspection Request (Architectural)' },
        { file: 'ir_civil', name: 'Inspection Request (Civil)' },
        { file: 'ir_electrical', name: 'Inspection Request (Electrical)' },
        { file: 'ir_external', name: 'Inspection Request (External/Landscaping)' },
        { file: 'ir_fire', name: 'Inspection Request (Fire Fighting)' },
        { file: 'ir_hvac', name: 'Inspection Request (HVAC)' },
        { file: 'material_submittal', name: 'Material Submittal' },
        { file: 'material_submittal_log_sheet', name: 'Material Submittal Log Sheet' },
        { file: 'mir', name: 'Material Inspection Request (MIR)' },
        { file: 'mit', name: 'Material Inspection & Test (MIT)' },
        { file: 'mom', name: 'Minutes of Meeting (MoM)' },
        { file: 'mom_attendees', name: 'MoM Attendees List' },
        { file: 'monthly_hse_report', name: 'Monthly HSE Report' },
        { file: 'ncn_log', name: 'Non-Conformance Notice (NCN) Log' },
        { file: 'nominated_subcontractor_log', name: 'Nominated Subcontractor Log' },
        { file: 'non_conformance_notice', name: 'Non-Conformance Notice (NCN)' },
        { file: 'payment_certificate', name: 'Payment Certificate' },
        { file: 'pqs', name: 'Prequalification Submittal (PQS)' },
        { file: 'prehandover_envelope', name: 'Pre-handover (Envelope)' },
        { file: 'prehandover_fitout', name: 'Pre-handover (Fitout)' },
        { file: 'prehandover_landscaping', name: 'Pre-handover (Landscaping)' },
        { file: 'rfi', name: 'Request for Information (RFI)' },
        { file: 'rfi_log_sheet', name: 'RFI Log Sheet' },
        { file: 'safety_improvement_report', name: 'Safety Improvement Report' },
        { file: 'site_instruction', name: 'Site Instruction (SI)' },
        { file: 'site_safety_tour', name: 'Site Safety Tour' },
        { file: 'snag_list', name: 'Snag List' },
        { file: 'svr', name: 'Site Visit Report (SVR)' },
        { file: 'variation_order_register', name: 'Variation Order Register' },
        { file: 'variation_order_request', name: 'Variation Order Request (VOR)' },
        { file: 'weekly_progress_plan', name: 'Weekly Progress Plan' },
        { file: 'weekly_progress_report', name: 'Weekly Progress Report' }
    ],

    init: (domElements, context) => {
        const { currentJobNo } = context.getState();
        
        if (domElements.saveBtn) {
            domElements.saveBtn.addEventListener('click', () => FormsModule.handleSave(domElements, context));
        }

        const logSearch = document.getElementById('form-log-search');
        if (logSearch) {
            logSearch.addEventListener('input', () => {
                FormsModule.render(context.getState().currentJobNo);
            });
        }

        const selectionSearch = document.getElementById('form-selection-search');
        if (selectionSearch) {
            selectionSearch.addEventListener('input', () => {
                FormsModule.renderFormButtons(selectionSearch.value);
            });
        }

        FormsModule.renderFormButtons();
    },

    renderFormButtons: (query = '') => {
        const container = document.getElementById('form-buttons-container');
        if (!container) return;

        const filtered = FormsModule.formsList.filter(f => 
            f.name.toLowerCase().includes(query.toLowerCase()) || 
            f.file.toLowerCase().includes(query.toLowerCase())
        );

        container.innerHTML = filtered.map(f => `
            <button class="secondary-button form-btn site-form-select-btn" 
                    data-form="${f.file}" 
                    style="text-align: left; justify-content: flex-start; padding: 10px; font-size: 0.9em; height: auto;">
                📄 ${f.name}
            </button>
        `).join('');
    },

    render: async (jobNo) => {
        const container = document.getElementById('form-log-container');
        if (!jobNo || !container) return;

        const siteData = await window.DB.getSiteData(jobNo);
        const forms = siteData.formLog || [];
        const searchQuery = document.getElementById('form-log-search')?.value.toLowerCase() || '';

        const filtered = forms.filter(f => 
            f.title.toLowerCase().includes(searchQuery) || 
            f.ref.toLowerCase().includes(searchQuery) ||
            f.date.includes(searchQuery)
        ).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        if (filtered.length === 0) {
            container.innerHTML = '<p style="color: #999; text-align: center;">No forms found matching your search.</p>';
            return;
        }

        container.innerHTML = filtered.map(f => `
            <div class="log-item" style="border-bottom: 1px solid #eee; padding: 10px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${f.title}</strong><br>
                    <small>${f.ref} | Date: ${f.date}</small>
                </div>
                <div style="display: flex; gap: 5px;">
                    <button class="secondary-button small-button view-form-btn" data-id="${f.id}">View</button>
                    ${f.bulletinId ? `<span title="Shared in Bulletin">📢</span>` : ''}
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.view-form-btn').forEach(btn => {
            btn.onclick = () => FormsModule.viewLoggedForm(btn.dataset.id, jobNo);
        });
    },

    handleSave: async (domElements, context) => {
        const { currentJobNo, currentUserRole } = context.getState();
        if (!currentJobNo) return alert("Select a project first.");

        const body = domElements.body;
        const title = domElements.title.textContent;
        const inputs = body.querySelectorAll('input, textarea, select');
        
        const formData = {};
        let ref = 'N/A';
        let date = new Date().toLocaleDateString();

        inputs.forEach(input => {
            let name = input.previousElementSibling?.textContent || input.id || input.placeholder || 'Field';
            name = name.replace(':', '').trim();
            
            let value;
            if (input.type === 'checkbox') value = input.checked;
            else if (input.type === 'radio') {
                if (input.checked) value = input.nextSibling?.textContent.trim() || 'Selected';
                else return;
            } else value = input.value;

            formData[name] = value;
            
            if (name.toLowerCase().includes('ref')) ref = value;
            if (name.toLowerCase().includes('date') && value) date = value;
        });

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData.formLog) siteData.formLog = [];

        const formEntry = {
            id: `FORM-${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: title,
            ref: ref,
            date: date,
            data: formData,
            author: currentUserRole || 'Staff'
        };

        const bulletinId = await window.DB.addBulletinItem({
            jobNo: currentJobNo,
            timestamp: new Date().toISOString(),
            author: currentUserRole || 'System',
            subject: `New Form Saved: ${title}`,
            details: `A new ${title} has been logged.\nRef: ${ref}\nDate: ${date}\n\nSummary of fields:\n` + 
                     Object.entries(formData).slice(0, 5).map(([k, v]) => `- ${k}: ${v}`).join('\n') + 
                     (Object.keys(formData).length > 5 ? '\n...' : ''),
            status: 'Open',
            isRead: false
        });
        formEntry.bulletinId = bulletinId;

        siteData.formLog.push(formEntry);
        await window.DB.putSiteData(siteData);

        const sendEmailChecked = document.getElementById('form-send-email-cb')?.checked;
        if (sendEmailChecked && window.emailClient) {
            try {
                const project = await window.DB.getProject(currentJobNo);
                const emails = [project.pmEmail, project.clientEmail, project.contractorEmail].filter(e => e).join(', ');
                if (emails) {
                    const emailBody = `A new ${title} has been submitted for Project: ${currentJobNo}\n\nRef: ${ref}\nDate: ${date}\nBy: ${currentUserRole || 'Staff'}\n\nDetails available in the Site Dashboard Forms Tab.`;
                    window.emailClient.addToQueue(emails, `NEW FORM SUBMISSION: ${title} - ${ref}`, emailBody);
                }
            } catch (err) {
                console.error("Failed to send form notification email:", err);
            }
        }

        alert("Form data saved and logged.");
        domElements.modal.style.display = 'none';
        FormsModule.render(currentJobNo);
        if (context.onUpdate) context.onUpdate('forms');
    },

    viewLoggedForm: async (formId, jobNo) => {
        const siteData = await window.DB.getSiteData(jobNo);
        const entry = (siteData.formLog || []).find(f => f.id === formId);
        if (!entry) return alert("Form data not found.");

        let html = `<div style="padding: 10px; font-family: sans-serif;">
            <h4>${entry.title} - Data Log</h4>
            <table class="mom-table" style="width: 100%;">
                <thead><tr><th>Field</th><th>Value</th></tr></thead>
                <tbody>
                    ${Object.entries(entry.data).map(([k, v]) => `
                        <tr>
                            <td style="font-weight: bold; width: 40%;">${k}</td>
                            <td>${v === true ? '✅' : (v === false ? '❌' : v)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div style="margin-top: 15px; font-size: 0.85em; color: #666;">
                Logged by: ${entry.author} on ${new Date(entry.timestamp).toLocaleString()}
            </div>
        </div>`;

        if (window.ReportingModule) {
            window.ReportingModule.showReportModal(`Form Data: ${entry.ref}`, html);
        } else {
            alert("Reporting module not available to show details.");
        }
    }
};
