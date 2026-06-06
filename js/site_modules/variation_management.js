/**
 * Variation Management Module
 * Handles project variations (VOs), their registration, approval workflow, and budget integration.
 */

export const VariationModule = {
    init: (domElements, context) => {
        const { newBtn } = domElements;
        if (newBtn) {
            newBtn.addEventListener('click', () => VariationModule.showVariationModal(null, context));
        }

        // Listen for global custom events if needed
        document.addEventListener('variation-updated', () => {
             if (context.getState().currentJobNo) {
                 VariationModule.render(context.getState().currentJobNo, document.getElementById('variation-list-container'));
             }
        });
    },

    /**
     * Renders the variation register
     */
    render: async (jobNo, container, searchTerm = '') => {
        if (!jobNo || !container) return;
        
        const siteData = (await window.DB.getSiteData(jobNo)) || { variations: [] };
        let variations = siteData.variations || [];
        
        const showArchived = document.getElementById('variation-show-archived')?.checked || false;
        
        // Filter variations
        if (!showArchived) {
            variations = variations.filter(v => !v.archived);
        }
        
        if (searchTerm) {
            const q = searchTerm.toLowerCase();
            variations = variations.filter(v => 
                (v.voNo && v.voNo.toLowerCase().includes(q)) ||
                (v.description && v.description.toLowerCase().includes(q)) ||
                (v.category && v.category.toLowerCase().includes(q)) ||
                (v.status && v.status.toLowerCase().includes(q))
            );
        }
        
        let html = `
            <div style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); margin-bottom: 20px;">
                <div style="display: flex; gap: 20px; margin-bottom: 20px;">
                    <div class="stat-card" style="flex:1; background: #f8fff9; border: 1px solid #d4edda;">
                        <h5 style="color: #155724; font-size: 0.9em;">Total Approved Additions</h5>
                        <span id="var-total-additions" style="font-size:1.4em; font-weight:bold; color:#28a745;">0.00 AED</span>
                    </div>
                    <div class="stat-card" style="flex:1; background: #fff8f8; border: 1px solid #f8d7da;">
                        <h5 style="color: #721c24; font-size: 0.9em;">Total Approved Omissions</h5>
                        <span id="var-total-omissions" style="font-size:1.4em; font-weight:bold; color:#dc3545;">0.00 AED</span>
                    </div>
                    <div class="stat-card" style="flex:1; background: #f8faff; border: 1px solid #d1ecf1;">
                        <h5 style="color: #0c5460; font-size: 0.9em;">Net Variation Amount</h5>
                        <span id="var-net-amount" style="font-size:1.4em; font-weight:bold; color:#4363d8;">0.00 AED</span>
                    </div>
                </div>

                <div id="variation-category-panels" style="display: flex; gap: 8px; margin-bottom: 15px; flex-wrap: wrap;">
                    <button class="secondary-button vo-filter-btn" data-cat="all" style="padding: 4px 10px; font-size: 11px; background: #eee;">All Tracks</button>
                    <button class="secondary-button vo-filter-btn" data-cat="Civil and Structure" style="padding: 4px 10px; font-size: 11px; border-left: 3px solid #1e6f5c;">Civil</button>
                    <button class="secondary-button vo-filter-btn" data-cat="Architecture" style="padding: 4px 10px; font-size: 11px; border-left: 3px solid #3498db;">Arch</button>
                    <button class="secondary-button vo-filter-btn" data-cat="Mechanical" style="padding: 4px 10px; font-size: 11px; border-left: 3px solid #e67e22;">Mech</button>
                    <button class="secondary-button vo-filter-btn" data-cat="Electrical" style="padding: 4px 10px; font-size: 11px; border-left: 3px solid #f1c40f;">Elec</button>
                    <button class="secondary-button vo-filter-btn" data-cat="Client" style="padding: 4px 10px; font-size: 11px; border-left: 3px solid #9b59b6;">Client</button>
                    <button class="secondary-button vo-filter-btn" data-cat="Others" style="padding: 4px 10px; font-size: 11px; border-left: 3px solid #95a5a6;">Others</button>
                </div>

                <div style="display:flex; justify-content: space-between; align-items: center; gap: 15px;">
                    <div style="flex: 1; position: relative;">
                        <input type="text" id="variation-search-input" placeholder="Search by number, description, category..." value="${searchTerm}" style="width:100%; padding-left: 35px; height: 38px;">
                        <span style="position: absolute; left: 12px; top: 10px; color: #888;">🔍</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px; white-space: nowrap;">
                        <label style="display: flex; align-items: center; gap: 5px; cursor: pointer; font-size: 13px;">
                            <input type="checkbox" id="variation-show-archived" ${showArchived ? 'checked' : ''}> Show Archived
                        </label>
                        <button class="secondary-button" id="variation-print-register-btn">Print Register</button>
                        <button class="primary-button" id="new-variation-btn-inline">+ New Variation</button>
                    </div>
                </div>
            </div>
            
            <div class="table-responsive">
                <table class="mom-table">
                    <thead>
                        <tr>
                            <th>VO No.</th>
                            <th>Description</th>
                            <th>Category</th>
                            <th style="cursor:pointer;" onclick="VariationModule.sortByContractor('${jobNo}')">Contractor ↕</th>
                            <th>Status</th>
                            <th>Amount (AED)</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="variation-table-body">
        `;
        
        let totalAdditions = 0;
        let totalOmissions = 0;

        // Calculate totals from ALL non-archived variations (not just filtered ones)
        (siteData.variations || []).forEach(vo => {
            if (vo.archived) return;
            const amount = parseFloat(vo.amount) || 0;
            if (vo.status === 'Approved') {
                if (vo.type === 'Addition') totalAdditions += amount;
                else if (vo.type === 'Omission') totalOmissions += amount;
            }
        });

        if (VariationModule.state?.sortBy === 'contractor') {
            variations.sort((a, b) => (a.contractor || '').localeCompare(b.contractor || ''));
        }

        if (variations.length === 0) {
            html += `<tr><td colspan="7" style="text-align:center; padding:40px; color: #888;">No variations matching your criteria.</td></tr>`;
        } else {
            variations.forEach((vo, originalIndex) => {
                // Find index in original array
                const index = (siteData.variations || []).indexOf(vo);
                const amount = parseFloat(vo.amount) || 0;
                const statusClass = `status-${vo.status.toLowerCase().replace(/\s+/g, '-')}`;
                
                html += `
                    <tr class="vo-row" data-category="${vo.category}" style="${vo.archived ? 'opacity: 0.6; background: #f9f9f9;' : ''}">
                        <td><strong>${vo.voNo || 'VO-' + (index + 1)}</strong></td>
                        <td>
                            <div style="font-weight: 500;">${vo.description}</div>
                            <div style="font-size: 11px; color: #888;">${vo.date || '-'} | Requested by: ${vo.requestedBy || 'N/A'}</div>
                        </td>
                        <td><span style="font-size: 12px; background: #eee; padding: 2px 6px; border-radius: 4px;">${vo.category}</span></td>
                        <td>${vo.contractor || '<span style="color:#aaa;">Unassigned</span>'}</td>
                        <td><span class="status-badge ${statusClass}">${vo.status}</span></td>
                        <td style="text-align:right; font-weight:bold; color: ${vo.type === 'Addition' ? '#28a745' : '#dc3545'}">
                            ${vo.type === 'Omission' ? '-' : ''}${amount.toLocaleString(undefined, {minimumFractionDigits:2})}
                        </td>
                        <td>
                            <div style="display: flex; gap: 5px;">
                                <button class="secondary-button small-button edit-vo-btn" data-index="${index}">Edit</button>
                                <button class="secondary-button small-button print-vo-btn" data-index="${index}">PDF</button>
                                <button class="secondary-button small-button archive-vo-btn" data-index="${index}" title="${vo.archived ? 'Unarchive' : 'Archive'}">
                                    ${vo.archived ? '↩' : '📦'}
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `</tbody></table></div>`;
        
        container.innerHTML = html;
        
        // Update summary stats
        document.getElementById('var-total-additions').textContent = totalAdditions.toLocaleString(undefined, {minimumFractionDigits:2}) + ' AED';
        document.getElementById('var-total-omissions').textContent = totalOmissions.toLocaleString(undefined, {minimumFractionDigits:2}) + ' AED';
        document.getElementById('var-net-amount').textContent = (totalAdditions - totalOmissions).toLocaleString(undefined, {minimumFractionDigits:2}) + ' AED';
        
        // Category filtering logic
        container.querySelectorAll('.vo-filter-btn').forEach(btn => {
            btn.onclick = () => {
                const cat = btn.dataset.cat;
                const rows = container.querySelectorAll('.vo-row');
                container.querySelectorAll('.vo-filter-btn').forEach(b => b.style.background = '#f0f0f0');
                btn.style.background = '#1e6f5c';
                btn.style.color = '#fff';
                
                rows.forEach(row => {
                    const rowCat = row.dataset.category;
                    if (cat === 'all' || rowCat === cat) {
                        row.style.display = '';
                    } else {
                        row.style.display = 'none';
                    }
                });
            };
        });

        // Attach listeners
        document.getElementById('new-variation-btn-inline')?.addEventListener('click', () => {
             VariationModule.showVariationModal(null, { 
                getState: () => ({ currentJobNo: jobNo }), 
                onUpdate: () => VariationModule.render(jobNo, container) 
            });
        });
        
        document.getElementById('variation-print-register-btn')?.addEventListener('click', async () => {
            const project = await window.DB.getProject(jobNo);
            const html = window.ReportingModule.generateVariationRegisterReportHtml(jobNo, project, variations);
            window.ReportingModule.showReportModal('Variation Register', html);
        });

        container.querySelectorAll('.edit-vo-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.dataset.index;
                VariationModule.showVariationModal(index, { 
                    getState: () => ({ currentJobNo: jobNo }), 
                    onUpdate: () => VariationModule.render(jobNo, container) 
                });
            });
        });
        
        container.querySelectorAll('.print-vo-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.dataset.index;
                VariationModule.generateVariationForm(jobNo, index);
            });
        });

        container.querySelectorAll('.archive-vo-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const index = e.target.dataset.index;
                const siteData = await window.DB.getSiteData(jobNo);
                if (siteData.variations && siteData.variations[index]) {
                    siteData.variations[index].archived = !siteData.variations[index].archived;
                    await window.DB.putSiteData(siteData);
                    VariationModule.render(jobNo, container, searchTerm);
                }
            });
        });

        // Add search and archive listeners (if not already handled by site_index.js)
        const searchInput = document.getElementById('variation-search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                // Throttle maybe?
                VariationModule.render(jobNo, container, e.target.value);
            });
        }
        const archiveToggle = document.getElementById('variation-show-archived');
        if (archiveToggle) {
            archiveToggle.addEventListener('change', () => {
                VariationModule.render(jobNo, container, searchInput?.value || '');
            });
        }
    },

    /**
     * Shows modal to add/edit a variation
     */
    showVariationModal: async (index, context) => {
        const jobNo = context.getState().currentJobNo;
        const siteData = (await window.DB.getSiteData(jobNo)) || { jobNo, variations: [] };
        const variations = siteData.variations || [];
        const vo = index !== null ? variations[index] : {
            voNo: `VO-${variations.length + 1}`,
            description: '',
            category: 'Others',
            type: 'Addition',
            amount: 0,
            status: 'Pending',
            date: new Date().toISOString().split('T')[0],
            requestedBy: '',
            contractor: '',
            remarks: '',
            areaApplication: '',
            drawingRef: '',
            boqRef: '',
            compliance: 'N/A', // Yes, No, N/A
            impact: 'N/A', // Time, Cost, N/A
            engineerComment: ''
        };

        const subs = siteData.subcontractors || [];
        const vendors = siteData.selectedVendors || [];
        const entities = [...subs, ...vendors].map(e => e.name || e.companyName).filter(Boolean);
        const uniqueEntities = [...new Set(entities)].sort();

        const modalHtml = `
            <div id="variation-modal-body">
                <h4 style="margin-bottom: 15px; color: var(--primary-color);">Variation Order Request</h4>
                <div class="input-group-grid" style="grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div class="input-group">
                        <label>VO Number</label>
                        <input type="text" id="vo-no" value="${vo.voNo}">
                    </div>
                    <div class="input-group">
                        <label>Assign to Contractor/Supplier</label>
                        <select id="vo-contractor">
                            <option value="">-- Main Project --</option>
                            ${uniqueEntities.map(name => `<option value="${name}" ${vo.contractor === name ? 'selected' : ''}>${name}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="input-group">
                    <label>Description</label>
                    <textarea id="vo-description" rows="3" placeholder="Describe the scope change...">${vo.description}</textarea>
                </div>
                
                <div class="input-group">
                    <label>Category / Discipline</label>
                    <div class="category-panels" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 5px;">
                        ${['Client', 'Civil and Structure', 'Architecture', 'Mechanical', 'Electrical', 'Others'].map(cat => `
                            <label style="border: 1px solid #ddd; padding: 10px; border-radius: 6px; cursor: pointer; text-align: center; font-size: 12px; transition: 0.2s; background: ${vo.category === cat ? '#e3f2fd' : 'white'}; border-color: ${vo.category === cat ? '#2196f3' : '#ddd'};">
                                <input type="radio" name="vo-category" value="${cat}" ${vo.category === cat ? 'checked' : ''} style="display:none;" onchange="this.parentElement.parentElement.querySelectorAll('label').forEach(l => {l.style.background='white'; l.style.borderColor='#ddd';}); this.parentElement.style.background='#e3f2fd'; this.parentElement.style.borderColor='#2196f3';">
                                ${cat}
                            </label>
                        `).join('')}
                    </div>
                </div>

                <div class="input-group-grid" style="grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div class="input-group">
                        <label>Area of Application</label>
                        <input type="text" id="vo-area" value="${vo.areaApplication || ''}">
                    </div>
                    <div class="input-group">
                        <label>Drawing Ref.</label>
                        <input type="text" id="vo-drawing-ref" value="${vo.drawingRef || ''}">
                    </div>
                </div>
                <div class="input-group-grid" style="grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div class="input-group">
                        <label>B.O.Q Ref</label>
                        <input type="text" id="vo-boq-ref" value="${vo.boqRef || ''}">
                    </div>
                    <div class="input-group">
                        <label>Variation Type</label>
                        <select id="vo-type">
                            <option value="Addition" ${vo.type === 'Addition' ? 'selected' : ''}>Addition</option>
                            <option value="Omission" ${vo.type === 'Omission' ? 'selected' : ''}>Omission / Reduction</option>
                            <option value="Adjustment" ${vo.type === 'Adjustment' ? 'selected' : ''}>Budget Adjustment</option>
                        </select>
                    </div>
                </div>
                <div class="input-group-grid" style="grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div class="input-group">
                        <label>Status</label>
                        <select id="vo-status">
                            <option value="Pending" ${vo.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="Approved" ${vo.status === 'Approved' ? 'selected' : ''}>Approved</option>
                            <option value="Approved as Note" ${vo.status === 'Approved as Note' ? 'selected' : ''}>Approved as Note</option>
                            <option value="Re-submit for Inspection" ${vo.status === 'Re-submit for Inspection' ? 'selected' : ''}>Re-submit for Inspection</option>
                            <option value="Reject" ${vo.status === 'Reject' ? 'selected' : ''}>Reject</option>
                        </select>
                    </div>
                    <div class="input-group">
                        <label>Requested By / Source</label>
                        <input type="text" id="vo-requested-by" value="${vo.requestedBy}" placeholder="e.g. Client Request, Design Change">
                    </div>
                </div>

                <div class="input-group-grid" style="grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div class="input-group">
                        <label>Compliance Statement</label>
                        <select id="vo-compliance">
                            <option value="Yes" ${vo.compliance === 'Yes' ? 'selected' : ''}>Yes</option>
                            <option value="No" ${vo.compliance === 'No' ? 'selected' : ''}>No</option>
                            <option value="N/A" ${vo.compliance === 'N/A' || !vo.compliance ? 'selected' : ''}>N/A</option>
                        </select>
                    </div>
                    <div class="input-group">
                        <label>Variation Impact</label>
                        <select id="vo-impact">
                            <option value="Time" ${vo.impact === 'Time' ? 'selected' : ''}>Time</option>
                            <option value="Cost" ${vo.impact === 'Cost' ? 'selected' : ''}>Cost</option>
                            <option value="N/A" ${vo.impact === 'N/A' || !vo.impact ? 'selected' : ''}>N/A</option>
                        </select>
                    </div>
                </div>
                <div class="input-group">
                    <label>Amount (AED)</label>
                    <input type="number" id="vo-amount" value="${vo.amount}" step="0.01">
                </div>
                <div class="input-group">
                    <label>Date</label>
                    <input type="date" id="vo-date" value="${vo.date}">
                </div>
                <div class="input-group">
                    <label>Remarks / Basis of Variation</label>
                    <textarea id="vo-remarks" rows="2">${vo.remarks || ''}</textarea>
                </div>
                <div class="input-group">
                    <label>Engineer's Comment</label>
                    <textarea id="vo-engineer-comment" rows="3">${vo.engineerComment || ''}</textarea>
                </div>
                <div class="input-group" style="display: flex; align-items: center; gap: 10px; margin-top: 10px;">
                    <input type="checkbox" id="vo-archived" ${vo.archived ? 'checked' : ''} style="width: auto;">
                    <label for="vo-archived" style="margin:0; cursor:pointer;">Archive this variation (removes from active tracking)</label>
                </div>
            </div>
        `;

        if (window.ReportingModule && window.ReportingModule.showReportModal) {
            window.ReportingModule.showReportModal(index !== null ? 'Edit Variation' : 'New Variation', modalHtml);
            
            // Add Save button to modal footer area or handle custom
            const modalBody = document.getElementById('report-modal-body');
            const saveBtn = document.createElement('button');
            saveBtn.className = 'primary-button';
            saveBtn.style.marginTop = '20px';
            saveBtn.style.width = '100%';
            saveBtn.textContent = 'Save Variation';
            saveBtn.onclick = async () => {
                const updatedVO = {
                    ...vo,
                    voNo: document.getElementById('vo-no').value,
                    description: document.getElementById('vo-description').value,
                    category: document.querySelector('input[name="vo-category"]:checked')?.value || 'Others',
                    contractor: document.getElementById('vo-contractor').value,
                    type: document.getElementById('vo-type').value,
                    status: document.getElementById('vo-status').value,
                    amount: parseFloat(document.getElementById('vo-amount').value) || 0,
                    date: document.getElementById('vo-date').value,
                    requestedBy: document.getElementById('vo-requested-by').value,
                    remarks: document.getElementById('vo-remarks').value,
                    archived: document.getElementById('vo-archived').checked,
                    areaApplication: document.getElementById('vo-area').value,
                    drawingRef: document.getElementById('vo-drawing-ref').value,
                    boqRef: document.getElementById('vo-boq-ref').value,
                    compliance: document.getElementById('vo-compliance').value,
                    impact: document.getElementById('vo-impact').value,
                    engineerComment: document.getElementById('vo-engineer-comment').value,
                    timestamp: new Date().toISOString()
                };

                if (index !== null) {
                    variations[index] = updatedVO;
                } else {
                    variations.push(updatedVO);
                }

                siteData.variations = variations;
                await window.DB.putSiteData(siteData);
                
                // If approved, optionally update BOQ or just let Budget calculate from variations
                // In this system, BudgetModule.calculate already aggregates variations.
                
                document.getElementById('report-modal').style.display = 'none';
                context.onUpdate('variation');
                // Trigger budget update too
                if (typeof context.onUpdate === 'function') context.onUpdate('budget');
            };
            modalBody.appendChild(saveBtn);
        }
    },

    /**
     * Generates a professional Variation Form PDF
     */
    generateVariationForm: async (jobNo, index) => {
        const siteData = await window.DB.getSiteData(jobNo);
        const project = await window.DB.getProject(jobNo);
        const vo = siteData.variations[index];
        
        if (!vo) return;
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; margin: 0; padding: 20px; line-height: 1.4; }
                .document-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1e6f5c; padding-bottom: 15px; margin-bottom: 20px; }
                .logo-container { width: 180px; height: 60px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #999; border: 1px dashed #ccc; }
                .project-info { text-align: right; font-size: 11px; }
                .document-title { text-align: center; background: #1e6f5c; color: #fff; padding: 10px; margin: 20px 0; font-size: 18px; font-weight: bold; border-radius: 4px; letter-spacing: 1px; }
                
                .form-section { border: 1px solid #ddd; margin-bottom: 15px; border-radius: 4px; overflow: hidden; }
                .section-header { background: #f8fafc; padding: 8px 12px; border-bottom: 1px solid #ddd; font-weight: bold; color: #1e6f5c; font-size: 12px; text-transform: uppercase; }
                .section-body { padding: 12px; }
                
                .info-grid { display: grid; grid-template-columns: 140px 1fr 140px 1fr; gap: 10px; font-size: 11px; }
                .info-label { font-weight: bold; color: #666; }
                .info-value { border-bottom: 1px solid #eee; padding-bottom: 2px; min-height: 15px; }
                
                .discipline-row { display: flex; gap: 15px; margin-top: 5px; flex-wrap: wrap; }
                .checkbox-item { display: flex; align-items: center; gap: 5px; font-size: 12px; }
                
                .description-box { min-height: 50px; font-size: 12px; white-space: pre-wrap; }
                .approval-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-top: 30px; }
                .approval-box { border: 1px solid #eee; padding: 10px; text-align: center; }
                .signature-line { margin-top: 40px; border-top: 1px solid #333; padding-top: 5px; font-weight: bold; font-size: 11px; }
            </style>
            </head>
            <body>
                <div class="document-header">
                    <div class="logo-container">URBAN AXIS PROJECTS</div>
                    <div class="project-info">
                        <strong>Project:</strong> <span class="project-field">${project.description || project.name}</span><br>
                        <strong>Job Number:</strong> <span class="job-no-field">${jobNo}</span><br>
                        <strong>Ref:</strong> <span class="ref-field">${vo.voNo}</span>
                    </div>
                </div>

                <div class="document-title">VARIATION ORDER REQUEST (VOR)</div>

                <div class="form-section">
                    <div class="section-header">1. General Information</div>
                    <div class="section-body">
                        <div class="info-grid">
                            <div class="info-label">Date of Request:</div> <div class="info-value date-field">${vo.date}</div>
                            <div class="info-label">Requested By:</div> <div class="info-value requested-by-field">${vo.requestedBy || 'N/A'}</div>
                            <div class="info-label">Area / Location:</div> <div class="info-value area-field">${vo.areaApplication || 'N/A'}</div>
                            <div class="info-label">Drawing Ref:</div> <div class="info-value drawing-ref-field">${vo.drawingRef || 'N/A'}</div>
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <div class="section-header">2. Subject & Description</div>
                    <div class="section-body">
                        <div class="description-box subject-field" style="font-weight:bold; margin-bottom:10px;">${vo.description}</div>
                        <div class="description-box details-field">${vo.details || 'N/A'}</div>
                    </div>
                </div>

                <div class="form-section">
                    <div class="section-header">3. Discipline</div>
                    <div class="section-body">
                        <div class="discipline-row">
                            <div class="checkbox-item"><input type="checkbox" ${vo.category === 'Civil and Structure' ? 'checked' : ''} disabled> Civil / Structural</div>
                            <div class="checkbox-item"><input type="checkbox" ${vo.category === 'Architecture' ? 'checked' : ''} disabled> Architectural</div>
                            <div class="checkbox-item"><input type="checkbox" ${vo.category === 'Mechanical' ? 'checked' : ''} disabled> Mechanical</div>
                            <div class="checkbox-item"><input type="checkbox" ${vo.category === 'Electrical' ? 'checked' : ''} disabled> Electrical</div>
                            <div class="checkbox-item"><input type="checkbox" ${!['Civil and Structure', 'Architecture', 'Mechanical', 'Electrical'].includes(vo.category) ? 'checked' : ''} disabled> Others</div>
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <div class="section-header">4. Reason for Variation & Impact</div>
                    <div class="section-body">
                        <div class="description-box reason-field">${vo.remarks || 'N/A'}</div>
                        <div style="margin-top: 15px; display: flex; gap: 40px; font-size: 12px; border-top: 1px dashed #eee; padding-top: 10px;">
                            <strong>Impact Type:</strong>
                            <div class="checkbox-item"><input type="radio" ${vo.impact === 'Time' ? 'checked' : ''} disabled> Time</div>
                            <div class="checkbox-item"><input type="radio" ${vo.impact === 'Cost' ? 'checked' : ''} disabled> Cost</div>
                            <div class="checkbox-item"><input type="radio" ${!['Time', 'Cost'].includes(vo.impact) ? 'checked' : ''} disabled> N/A</div>
                            <span style="margin-left: 20px;"><strong>Amount:</strong> ${parseFloat(vo.amount || 0).toLocaleString(undefined, {minimumFractionDigits:2})} AED</span>
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <div class="section-header">5. Engineer's Response & Status</div>
                    <div class="section-body">
                        <div style="min-height: 80px; border: 1px dashed #ddd; padding: 10px; color: #666; font-size: 12px;" class="comment-field">${vo.engineerComment || 'Pending Consultant Review'}</div>
                        <div style="margin-top: 15px; display: flex; gap: 20px; flex-wrap: wrap; font-size: 11px;">
                            <strong>Decision:</strong>
                            <div class="checkbox-item"><input type="radio" ${vo.status === 'Approved' ? 'checked' : ''} disabled> Approved</div>
                            <div class="checkbox-item"><input type="radio" ${vo.status === 'Approved as Noted' ? 'checked' : ''} disabled> Approved as Noted</div>
                            <div class="checkbox-item"><input type="radio" ${vo.status === 'Re-submit' ? 'checked' : ''} disabled> Re-submit</div>
                            <div class="checkbox-item"><input type="radio" ${vo.status === 'Rejected' ? 'checked' : ''} disabled> Rejected</div>
                        </div>
                    </div>
                </div>

                <div class="approval-grid">
                    <div class="approval-box">
                        <div style="font-size: 10px; color: #666; margin-bottom: 5px;">CONTRACTOR</div>
                        <div style="font-size: 12px; font-weight: bold; margin-bottom: 25px;">URBAN AXIS PROJECTS</div>
                        <div class="signature-line">Authorized Signatory</div>
                    </div>
                    <div class="approval-box">
                        <div style="font-size: 10px; color: #666; margin-bottom: 30px;">CONSULTANT</div>
                        <div class="signature-line">Authorized Signatory</div>
                    </div>
                    <div class="approval-box">
                        <div style="font-size: 10px; color: #666; margin-bottom: 30px;">CLIENT / OWNER</div>
                        <div class="signature-line">Authorized Signatory</div>
                    </div>
                </div>

                <div style="margin-top: 30px; display: flex; justify-content: space-between; align-items: flex-end;">
                    <div style="font-size: 9px; color: #999; flex: 1;">
                        This document is electronically generated and verified by the Site Index Integrated Dashboard.<br>
                        Verification Date: ${new Date().toLocaleString()}<br>
                        Digital ID: ${btoa(jobNo + '|' + vo.voNo).substring(0, 16)}
                    </div>
                    <div id="vor-qr-code" style="width: 60px; height: 60px; background: #fff; padding: 5px; border: 1px solid #eee;"></div>
                </div>
            </body>
            </html>
        `;

        // Show in preview modal or generate PDF directly
        if (window.PDFGenerator) {
             const tempContainer = document.createElement('div');
             tempContainer.id = 'temp-vo-print-container';
             tempContainer.style.position = 'absolute';
             tempContainer.style.left = '-9999px';
             tempContainer.innerHTML = html;
             document.body.appendChild(tempContainer);
             
             // Generate QR Code
             if (window.QRCode) {
                 new window.QRCode(tempContainer.querySelector("#vor-qr-code"), {
                     text: `https://verify.siteindex.ae/vor/${jobNo}/${vo.voNo}`,
                     width: 60,
                     height: 60,
                     colorDark : "#000000",
                     colorLight : "#ffffff",
                     correctLevel : window.QRCode.CorrectLevel.H
                 });
                 // Small delay for QR rendering
                 await new Promise(r => setTimeout(r, 100));
             }

             await window.PDFGenerator.generate({
                 previewId: 'temp-vo-print-container',
                 projectJobNo: jobNo,
                 fileName: `${jobNo}_Variation_${vo.voNo}`,
                 watermarkData: vo.status !== 'Approved' ? `VARIATION ORDER - ${vo.status.toUpperCase()}` : null
             });
             
             document.body.removeChild(tempContainer);
        } else {
            if (window.ReportingModule && window.ReportingModule.showReportModal) {
                window.ReportingModule.showReportModal(`Variation Form: ${vo.voNo}`, html);
            } else {
                alert("PDF Generator or Reporting Module not found.");
            }
        }
    },
    
    state: { sortBy: null },
    sortByContractor: (jobNo) => {
        VariationModule.state.sortBy = VariationModule.state.sortBy === 'contractor' ? null : 'contractor';
        VariationModule.render(jobNo, document.getElementById('variation-list-container'));
    }
};

window.VariationModule = VariationModule;
