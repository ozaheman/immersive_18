import { SAMPLE_BOQ } from './sample_boq.js';
import { SubcontractorModule } from './subcontractor_module.js';
import { UniFormatDB } from '../uniformat_database.js';
import { BulletinModule } from './bulletin_module.js';
import { UniFormatDropdownUtil } from './uniformat_dropdown_util.js';
import { BimDesignerModule } from './bim_designer_module.js';

export const BoqModule = {
    state: {
        currentJobNo: null,
        viewFilter: 'all', // all, contractor, role
        entityFilter: '',
        mainContractorFilter: '',
        cbsSearch: '',
        uniFormatFilter: '',   // L1 code filter e.g. 'A', 'B', ''
        tempImportData: null,
        selectionMode: false,
        selectedIndexes: new Set(),
        visibleCount: 50, // For lazy loading
        chunkSize: 50
    },
    init: (domElements, context) => {
        BoqModule.domElements = domElements; // Store for background callbacks
        const boqTab = document.getElementById('boq-tab');
        if (!boqTab) return;
        
        // --- Setup Filter Listeners ---
        const viewFilter = document.getElementById('boq-view-filter');
        const entityFilter = document.getElementById('boq-entity-filter');
        const mainContractorFilter = document.getElementById('boq-contractor-main-filter');
        const cbsSearch = document.getElementById('boq-cbs-header-search');
        const raiseBillBtn = document.getElementById('boq-raise-bill-btn');

        if (viewFilter) {
            viewFilter.addEventListener('change', (e) => {
                BoqModule.state.viewFilter = e.target.value;
                BoqModule.populateEntityFilter(context);
                BoqModule.state.visibleCount = BoqModule.state.chunkSize;
                BoqModule.render(context.getState().currentJobNo, domElements);
            });
        }
        if (entityFilter) {
            entityFilter.addEventListener('change', (e) => {
                BoqModule.state.entityFilter = e.target.value;
                BoqModule.state.visibleCount = BoqModule.state.chunkSize;
                BoqModule.render(context.getState().currentJobNo, domElements);
            });
        }
        if (mainContractorFilter) {
            mainContractorFilter.addEventListener('change', (e) => {
                BoqModule.state.mainContractorFilter = e.target.value;
                BoqModule.state.visibleCount = BoqModule.state.chunkSize;
                BoqModule.render(context.getState().currentJobNo, domElements);
            });
        }
        if (cbsSearch) {
            cbsSearch.addEventListener('input', (e) => {
                BoqModule.state.cbsSearch = e.target.value.toLowerCase();
                BoqModule.state.visibleCount = BoqModule.state.chunkSize;
                BoqModule.render(context.getState().currentJobNo, domElements);
            });
        }
        if (raiseBillBtn) {
            raiseBillBtn.addEventListener('click', () => BoqModule.handleRaiseBill(context));
        }

        if (domElements.addBtn) {
            domElements.addBtn.addEventListener('click', () => BoqModule.handleAddItem(context));
        }
        if (domElements.loadSampleBtn) {
            domElements.loadSampleBtn.addEventListener('click', () => BoqModule.handleAddSample(context));
        }
        if (domElements.addItemBtn) {
            domElements.addItemBtn.addEventListener('click', () => BoqModule.handleAddItem(context, domElements));
        }
        if (domElements.aiAutomatchBtn) {
            domElements.aiAutomatchBtn.addEventListener('click', () => BoqModule.handleAIAutomatch(context));
        }
        if (domElements.reloadUniFormatBtn) {
            domElements.reloadUniFormatBtn.addEventListener('click', () => BoqModule.handleReloadUniFormat(context));
        }
        if (domElements.generatePdfBtn) {
            domElements.generatePdfBtn.addEventListener('click', () => BoqModule.handleGeneratePdf(context));
        }
        if (domElements.exportBtn) {
            domElements.exportBtn.addEventListener('click', () => BoqModule.handleExport(context));
        }

        if (domElements.tableBody) {
            domElements.tableBody.addEventListener('blur', (e) => BoqModule.handleEdit(e, context), true);
            domElements.tableBody.addEventListener('click', (e) => BoqModule.handleClick(e, context));
        }
        
        const importInput = document.getElementById('boq-import-input');
        if (importInput) {
            importInput.addEventListener('change', (e) => BoqModule.handleImport(e, context));
        }
        if (domElements.tokenizeUniFormatBtn) {
            domElements.tokenizeUniFormatBtn.addEventListener('click', async () => {
                const { currentJobNo } = context.getState();
                const siteData = await window.DB.getSiteData(currentJobNo);
                
                if (!siteData || !siteData.boq) {
                    alert("No BOQ data found for this project.");
                    return;
                }

                const statusEl = document.getElementById('boq-matching-status');
                if (statusEl) {
                    statusEl.style.display = 'block';
                    statusEl.textContent = 'Loading extensive UniFormat DB...';
                }

                // Ensure all sections are deeply loaded before retokenizing
                await UniFormatDB.ensureSection(['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'Z']);
                
                if (statusEl) statusEl.textContent = "Tokenizing and Matching BOQ Items...";
                
                // Allow UI to update
                await new Promise(r => setTimeout(r, 50)); 
                
                let matched = 0;
                for (let i = 0; i < siteData.boq.length; i++) {
                    const item = siteData.boq[i];
                    if (!item.uniFormat) {
                        const best = UniFormatDB.autoClassify(item.description, 10);
                        if (best) {
                            item.uniFormat = best.code;
                            if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};
                            siteData.boqUniformatMapping[item.id] = best.code;
                            matched++;
                        }
                    }
                }
                
                await window.DB.putSiteData(siteData);
                BoqModule.render(currentJobNo, domElements);
                
                if (statusEl) statusEl.style.display = 'none';
                alert(`Finished UniFormat tokenized matching. Matches found for ${matched} items.`);
            });
        }

        const selectionModeBtn = document.getElementById('boq-selection-mode-btn');
        const bulkDeleteBtn = document.getElementById('boq-bulk-delete-btn');
        const selectAllCheck = document.getElementById('boq-select-all');

        if (selectionModeBtn) {
            selectionModeBtn.addEventListener('click', () => {
                BoqModule.state.selectionMode = !BoqModule.state.selectionMode;
                BoqModule.state.selectedIndexes.clear();
                selectionModeBtn.textContent = BoqModule.state.selectionMode ? 'Finish Selection' : 'Select Items';
                selectionModeBtn.style.background = BoqModule.state.selectionMode ? 'var(--accent-color)' : 'var(--primary-color)';
                if (selectAllCheck) selectAllCheck.checked = false;
                BoqModule.render(context.getState().currentJobNo, domElements);
            });
        }

        if (selectAllCheck) {
            selectAllCheck.addEventListener('change', (e) => {
                const checked = e.target.checked;
                BoqModule.handleSelectAll(checked, context, domElements);
            });
        }

        if (bulkDeleteBtn) {
            bulkDeleteBtn.addEventListener('click', () => BoqModule.handleBulkDelete(context, domElements));
        }
        
        const actionsContainer = boqTab.querySelector('#boq-actions-container');
        if (actionsContainer) {
            actionsContainer.addEventListener('click', (e) => {
                if (e.target.id === 'generate-payment-cert-btn') {
                    BoqModule.handleGenerateCertificate(context);
                } else if (e.target.id === 'request-payment-cert-btn') {
                    BoqModule.handleRequestCertificate(context);
                } else if (e.target.id === 'auto-schedule-btn') {
                    if (window.SchFromBoq) {
                        const { currentJobNo } = context.getState();
                        window.SchFromBoq.generateAndSave(currentJobNo);
                    } else {
                        alert("Scheduling engine not loaded.");
                    }
                } else if (e.target.id === 'sch-preview-btn') {
                    if (window.SchFromBoq) {
                        const { currentJobNo } = context.getState();
                        window.SchFromBoq.previewModal(currentJobNo);
                    } else {
                        alert("Scheduling engine not loaded.");
                    }
                }
            });
        }
        
        // Initialize resizable columns
        BoqModule.setupResizableColumns(document.getElementById('boq-table'));
    },

    getBoqElements: () => ({
        tab: document.getElementById('boq-tab'),
        tableBody: document.getElementById('boq-table-body'),
        searchInput: document.getElementById('boq-search-input'),
        importBtn: document.getElementById('boq-import-btn'),
        importInput: document.getElementById('boq-import-input'),
        exportBtn: document.getElementById('boq-export-btn'),
        loadSampleBtn: document.getElementById('boq-load-sample-btn'),
        addItemBtn: document.getElementById('boq-add-item-btn'),
        aiAutomatchBtn: document.getElementById('ai-automatch-btn'),
        reloadUniFormatBtn: document.getElementById('reload-all-uniformat-btn'),
        generatePdfBtn: document.getElementById('boq-generate-pdf-btn'),
        tokenizeBtn: document.getElementById('tokenize-uniformat-btn'),
        selectionModeBtn: document.getElementById('boq-selection-mode-btn'),
        bulkDeleteBtn: document.getElementById('boq-bulk-delete-btn'),
        selectedCountSpan: document.getElementById('boq-selected-count'),
        contractorMainFilter: document.getElementById('boq-contractor-main-filter'),
        matchingStatus: document.getElementById('boq-matching-status'),
        cbsHeaderSearch: document.getElementById('boq-cbs-header-search'),
        viewFilter: document.getElementById('boq-view-filter'),
        entityFilter: document.getElementById('boq-entity-filter'),
        billingActions: document.getElementById('boq-billing-actions'),
        includeSubCheck: document.getElementById('boq-include-sub-check'),
        raiseBillBtn: document.getElementById('boq-raise-bill-btn')
    }),

    populateEntityFilter: async (context) => {
        const currentJobNo = context ? context.getState().currentJobNo : BoqModule.state.currentJobNo;
        const entityFilter = document.getElementById('boq-entity-filter');
        const billingActions = document.getElementById('boq-billing-actions');
        if (!entityFilter) return;

        const siteData = await window.DB.getSiteData(currentJobNo) || {};
        
        entityFilter.innerHTML = '<option value="">Select Entity...</option>';
        billingActions.style.display = BoqModule.state.viewFilter === 'all' ? 'none' : 'flex';

        if (BoqModule.state.viewFilter === 'contractor') {
            entityFilter.style.display = 'block';
            const project = await window.DB.getProject(currentJobNo);
            const subs = siteData.subcontractors || [];
            const vendors = siteData.selectedVendors || [];
            const entities = [
                project?.contractorInfo?.name || 'Main Contractor',
                ...subs.map(s => s.company || s.name),
                ...vendors.map(v => v.manufacturer || v.company || v.name)
            ].filter(Boolean);
            const uniqueEntities = [...new Set(entities)].sort();
            uniqueEntities.forEach(name => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                entityFilter.appendChild(opt);
            });
        } else if (BoqModule.state.viewFilter === 'role') {
            entityFilter.style.display = 'block';
            const roles = siteData.boq ? [...new Set(siteData.boq.map(i => i.role).filter(Boolean))] : [];
            roles.sort().forEach(role => {
                const opt = document.createElement('option');
                opt.value = role;
                opt.textContent = role;
                entityFilter.appendChild(opt);
            });
        } else {
            entityFilter.style.display = 'none';
        }

        // Also populate the global Contractor Filter
        const mainContractorFilter = document.getElementById('boq-contractor-main-filter');
        if (mainContractorFilter) {
            const currentVal = BoqModule.state.mainContractorFilter;
            mainContractorFilter.innerHTML = '<option value="">Filter By Entity...</option>';
            const project = await window.DB.getProject(currentJobNo);
            const subs = siteData.subcontractors || [];
            const vendors = siteData.selectedVendors || [];
            const entities = [
                project?.contractorInfo?.name || 'Main Contractor',
                ...subs.map(s => s.company || s.name),
                ...vendors.map(v => v.manufacturer || v.company || v.name)
            ].filter(Boolean);
            const uniqueEntities = [...new Set(entities)].sort();
            uniqueEntities.forEach(name => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                if (currentVal === name) opt.selected = true;
                mainContractorFilter.appendChild(opt);
            });
        }
    },

    render: async (jobNo, domElements, searchTerm = '') => {
        if (!jobNo || !domElements.tableBody) return;
        BoqModule.state.currentJobNo = jobNo;
        const project = await window.DB.getProject(jobNo);
        const siteData = (await window.DB.getSiteData(jobNo)) || { boq: [] };
        let boq = (siteData && siteData.boq) ? siteData.boq : [];
        
        const bimCodes = BimDesignerModule.getBimCodes();
        const uniformatData = UniFormatDB.data; // Fetch dynamically explicitly
        
        BoqModule.populateEntityFilter();

        // --- Apply Filtering ---
        if (searchTerm) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            boq = boq.filter(item =>
                (item.description && item.description.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (item.id && item.id.toLowerCase().includes(lowerCaseSearchTerm))
            );
        }

        if (BoqModule.state.entityFilter) {
            const filterVal = BoqModule.state.entityFilter;
            if (BoqModule.state.viewFilter === 'contractor') {
                boq = boq.filter(item => item.contractor === filterVal);
            } else if (BoqModule.state.viewFilter === 'role') {
                boq = boq.filter(item => item.role === filterVal);
            }
        }

        if (BoqModule.state.mainContractorFilter) {
            const filterVal = BoqModule.state.mainContractorFilter;
            boq = boq.filter(item => item.contractor === filterVal);
        }

        if (BoqModule.state.cbsSearch) {
            const cbsQuery = BoqModule.state.cbsSearch;
            const mappings = siteData.boqUniformatMapping || {};
            boq = boq.filter(item => {
                const code = item.uniFormat || mappings[item.id] || '';
                if (!code) return false;
                const uData = uniformatData.find(u => u.code === code);
                return code.toLowerCase().includes(cbsQuery) || (uData && uData.title.toLowerCase().includes(cbsQuery));
            });
        }

        // UniFormat chip filter
        if (BoqModule.state.uniFormatFilter) {
            const uf = BoqModule.state.uniFormatFilter;
            const mappings = siteData.boqUniformatMapping || {};
            boq = boq.filter(item => {
                const code = item.uniFormat || mappings[item.id] || '';
                return code.startsWith(uf);
            });
        }

        const filteredCount = boq.length;
        const visibleBoq = boq.slice(0, BoqModule.state.visibleCount);

        domElements.tableBody.innerHTML = '';

        const role = window.AppState?.currentUserRole || '';
        const isClientOrViewer = ['client', 'viewer'].includes(role);
        const isContractor = role === 'contractor';
        
        const canEditEverything = !isClientOrViewer && !isContractor;
        const canEditProgressOnly = isContractor || canEditEverything;

        // Toggle global top buttons
        const btnImport = document.getElementById('boq-import-btn');
        const btnExport = document.getElementById('boq-export-btn');
        const btnAdd = document.getElementById('boq-add-item-btn');
        const btnMainFilter = document.getElementById('boq-contractor-main-filter');
        const btnViewMode = document.getElementById('boq-selection-mode-btn');

        if (btnImport) btnImport.style.display = isClientOrViewer ? 'none' : 'flex';
        if (btnAdd) btnAdd.style.display = isClientOrViewer ? 'none' : 'flex';
        if (btnExport) btnExport.style.display = (isClientOrViewer || isContractor) ? 'none' : 'flex';

        // --- UniFormat Filter Chips Bar ---
        const filterBarId = 'boq-uniformat-filter-bar';
        let filterBar = document.getElementById(filterBarId);
        if (!filterBar) {
            filterBar = document.createElement('div');
            filterBar.id = filterBarId;
            filterBar.style.cssText = 'display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-bottom:8px; padding:6px 10px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px;';
            domElements.tableBody.closest('table')?.before(filterBar);
        }
        // Build chips from current mapped items
        const allMappings = siteData.boqUniformatMapping || {};
        const usedL1Codes = new Set();
        siteData.boq.forEach(item => {
            const code = item.uniFormat || allMappings[item.id] || '';
            if (code) usedL1Codes.add(code.substring(0, 1));
        });
        const l1Items = uniformatData.filter(u => u.level === 'L1' && usedL1Codes.has(u.code));
        const chipStyle = (active, color) => `padding:3px 10px; font-size:0.75em; border-radius:12px; border:1px solid ${color || '#cbd5e1'}; background:${active ? (color+'22') : '#fff'}; color:${color || '#475569'}; cursor:pointer; font-weight:600; box-shadow:${active ? '0 0 0 2px '+color : 'none'};`;
        let chipsHtml = `<span style="font-size:0.8em; font-weight:600; color:#64748b; white-space:nowrap;">Filter:</span>`;
        chipsHtml += `<button style="${chipStyle(!BoqModule.state.uniFormatFilter, '#8b5cf6')}" onclick="BoqModule.setUniFormatFilter('', this)">All</button>`;
        l1Items.forEach(u => {
            const active = BoqModule.state.uniFormatFilter === u.code;
            chipsHtml += `<button style="${chipStyle(active, u.color)}" onclick="BoqModule.setUniFormatFilter('${u.code}', this)">[${u.code}] ${u.title}</button>`;
        });
        chipsHtml += `<button style="padding:3px 10px; font-size:0.75em; border-radius:12px; border:1px solid #8b5cf6; background:#f5f3ff; color:#6d28d9; cursor:pointer; font-weight:600; margin-left:auto;" onclick="BoqModule.showMappingReviewPanel('${jobNo}')">📋 Review Mappings</button>`;
        filterBar.innerHTML = chipsHtml;
        
        visibleBoq.forEach((item) => {
            const originalIndex = siteData.boq.findIndex(originalItem => originalItem.id === item.id && originalItem.description === item.description);
            const amount = (item.qty || 0) * (item.rate || 0);
            const totalDonePerc = (item.prev_perc || 0) + (item.curr_perc || 0);
            const workDoneValue = amount * (totalDonePerc / 100);

            const row = domElements.tableBody.insertRow();
            row.dataset.index = originalIndex;
            const editableAll = canEditEverything ? 'contenteditable="true"' : '';
            const editableProg = canEditProgressOnly ? 'contenteditable="true"' : '';

            const mappings = siteData.boqUniformatMapping || {};
            const uniCode = item.uniFormat || mappings[item.id] || '';
            const uniStr = String(uniCode);
            const uniColor = uniStr ? ((uniformatData.find(u => u.code === uniStr.substring(0,1))) || {color:'#fff'}).color : '#fff';

            // Checkbox for selection
            const isSelected = BoqModule.state.selectedIndexes.has(originalIndex);
            
            // Get lists for dropdowns
            const mainContractorName = project?.contractorInfo?.name || 'Main Contractor';
            const subs = siteData.subcontractors || [];
            const vendors = siteData.selectedVendors || [];

            const contractors = [...new Set([
                mainContractorName,
                ...subs.map(s => s.company || s.name),
                ...vendors.map(v => v.manufacturer || v.company || v.name),
                item.contractor
            ])].filter(Boolean).sort();

            const roles = ['Main Contractor', 'Subcontractor', 'Supplier', 'Consortium', 'Manufacturer', 'Agency'];
            
            const tradeActivities = [
                ...subs.map(s => s.trade),
                ...vendors.map(v => v.category)
            ].filter(Boolean);
            
            const activities = [...new Set([
                ...tradeActivities,
                ...siteData.boq.map(b => b.activity)
            ])].filter(Boolean).sort();

            row.innerHTML = `
                <td class="boq-select-col" style="${BoqModule.state.selectionMode ? '' : 'display: none;'} text-align: center;">
                    <input type="checkbox" class="boq-row-checkbox" ${isSelected ? 'checked' : ''} ${canEditEverything?'':'disabled'}>
                </td>
                <td ${editableAll} data-field="id">${item.id || ''}</td>
                <td ${editableAll} data-field="description">${item.description}</td>
                <td ${editableAll} data-field="unit">${item.unit}</td>
                <td ${editableAll} data-field="qty">${item.qty || 0}</td>
                <td ${editableAll} data-field="rate">${(item.rate || 0).toFixed(2)}</td>
                <td>${amount.toFixed(2)}</td>
                <td>${item.prev_perc || 0}%</td>
                <td ${editableProg} data-field="curr_perc" style="${isContractor ? 'background:#fff3e0;' : ''}">${item.curr_perc || 0}</td>
                <td>${totalDonePerc.toFixed(0)}%</td>
                <td>${workDoneValue.toFixed(2)}</td>
                <td style="background: ${uniColor}12; font-size: 0.85em;">
                    <div class="row-uniformat-dropdown-container"></div>
                </td>
                <td>
                    <select class="row-contractor-select" style="width: 100%; border: none; background: transparent; font-size: 0.85em;" ${canEditEverything?'':'disabled'}>
                        <option value="">-- Select Contractor / Sub-Contractor / Supplier --</option>
                        ${contractors.map(c => `<option value="${c}" ${item.contractor === c ? 'selected' : ''}>${c}</option>`).join('')}
                    </select>
                </td>
                <td>
                    <select class="row-role-select" style="width: 100%; border: none; background: transparent; font-size: 0.85em;" ${canEditEverything?'':'disabled'}>
                        <option value="">-- Role --</option>
                        ${roles.map(r => `<option value="${r}" ${item.role === r ? 'selected' : ''}>${r}</option>`).join('')}
                    </select>
                </td>
                <td>
                    <select class="row-activity-select" style="width: 100%; border: none; background: transparent; font-size: 0.85em;" ${canEditEverything?'':'disabled'}>
                        <option value="">-- Activity --</option>
                        ${activities.map(a => `<option value="${a}" ${item.activity === a ? 'selected' : ''}>${a}</option>`).join('')}
                        <option value="NEW">+ Add New...</option>
                    </select>
                </td>
                <td>${canEditEverything ? '<button class="delete-boq-item-btn small-button danger-button">✕</button>' : 'N/A'}</td>
            `;

            // Add Event Listeners for Row Selects
            // Initialize Custom UniFormat Dropdown
            const uniContainer = row.querySelector('.row-uniformat-dropdown-container');
            const contSelect = row.querySelector('.row-contractor-select');
            const roleSelect = row.querySelector('.row-role-select');
            const actSelect = row.querySelector('.row-activity-select');

            if (uniContainer) {
                UniFormatDropdownUtil.create(uniContainer, {
                    items: uniformatData,
                    highlightCodes: bimCodes,
                    selectedValue: uniCode,
                    highlightMode: true,
                    placeholder: '-- UniFormat --',
                    onSelect: async (val) => {
                        const idx = parseInt(row.dataset.index);
                        siteData.boq[idx].uniFormat = val;
                        if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};
                        siteData.boqUniformatMapping[item.id] = val;

                        if (val) {
                            try {
                                const { BOQAutomatchLatent } = await import('../boq_automatch_latent.js');
                                BOQAutomatchLatent.learn(item.description, val, null, { rate: item.rate, unit: item.unit, jobNo });
                            } catch (err) { console.warn("Could not learn mapping:", err); }
                        }

                        // Bulk Update Logic
                        if (BoqModule.state.selectionMode && BoqModule.state.selectedIndexes.has(idx) && BoqModule.state.selectedIndexes.size > 1) {
                            if (confirm(`Apply UniFormat "${val}" to all ${BoqModule.state.selectedIndexes.size} selected items?`)) {
                                BoqModule.state.selectedIndexes.forEach(sIdx => {
                                    siteData.boq[sIdx].uniFormat = val;
                                    siteData.boqUniformatMapping[siteData.boq[sIdx].id] = val;
                                });
                            }
                        }

                        await window.DB.putSiteData(siteData);
                        BoqModule.render(jobNo, domElements, searchTerm);
                    }
                });
            }
            if (contSelect) {
                contSelect.onchange = async (e) => {
                    const idx = parseInt(row.dataset.index);
                    const val = e.target.value;
                    siteData.boq[idx].contractor = val;

                    // Bulk Update Logic
                    if (BoqModule.state.selectionMode && BoqModule.state.selectedIndexes.has(idx) && BoqModule.state.selectedIndexes.size > 1) {
                        if (confirm(`Apply Contractor "${val}" to all ${BoqModule.state.selectedIndexes.size} selected items?`)) {
                            BoqModule.state.selectedIndexes.forEach(sIdx => {
                                siteData.boq[sIdx].contractor = val;
                            });
                        }
                    }

                    await window.DB.putSiteData(siteData);
                };
            }
            if (roleSelect) {
                roleSelect.onchange = async (e) => {
                    const idx = parseInt(row.dataset.index);
                    const val = e.target.value;
                    siteData.boq[idx].role = val;

                    // Bulk Update Logic
                    if (BoqModule.state.selectionMode && BoqModule.state.selectedIndexes.has(idx) && BoqModule.state.selectedIndexes.size > 1) {
                        if (confirm(`Apply Role "${val}" to all ${BoqModule.state.selectedIndexes.size} selected items?`)) {
                            BoqModule.state.selectedIndexes.forEach(sIdx => {
                                siteData.boq[sIdx].role = val;
                            });
                        }
                    }

                    await window.DB.putSiteData(siteData);
                };
            }
            if (actSelect) {
                actSelect.onchange = async (e) => {
                    let val = e.target.value;
                    if (val === 'NEW') {
                        val = prompt("Enter new activity name:");
                        if (!val) { e.target.value = item.activity || ''; return; }
                    }
                    const idx = parseInt(row.dataset.index);
                    siteData.boq[idx].activity = val;

                    // Bulk Update Logic
                    if (BoqModule.state.selectionMode && BoqModule.state.selectedIndexes.has(idx) && BoqModule.state.selectedIndexes.size > 1) {
                        if (confirm(`Apply Activity "${val}" to all ${BoqModule.state.selectedIndexes.size} selected items?`)) {
                            BoqModule.state.selectedIndexes.forEach(sIdx => {
                                siteData.boq[sIdx].activity = val;
                            });
                        }
                    }

                    await window.DB.putSiteData(siteData);
                    if (val === 'NEW') BoqModule.render(jobNo, domElements, searchTerm);
                };
            }

            const rowCheck = row.querySelector('.boq-row-checkbox');
            if (rowCheck) {
                rowCheck.onchange = (e) => {
                    const idx = parseInt(row.dataset.index);
                    if (e.target.checked) BoqModule.state.selectedIndexes.add(idx);
                    else BoqModule.state.selectedIndexes.delete(idx);
                    BoqModule.updateBulkDeleteUI();
                };
            }

            // Bulk Update for Editable Cells
            const editableCells = row.querySelectorAll('[contenteditable="true"]');
            editableCells.forEach(cell => {
                cell.onblur = async (e) => {
                    const field = cell.dataset.field;
                    const val = cell.innerText.trim();
                    const idx = parseInt(row.dataset.index);
                    const originalValue = siteData.boq[idx][field];
                    const numVal = parseFloat(val) || 0;
                    const isNum = (field === 'qty' || field === 'rate' || field === 'curr_perc');
                    
                    if (String(originalValue) === String(isNum ? numVal : val)) return; // no change

                    const updateItem = (itemIdx, fieldName, value) => {
                        let appliedVal = value;
                        if (fieldName === 'qty' || fieldName === 'rate' || fieldName === 'curr_perc') {
                            appliedVal = parseFloat(value) || 0;
                            siteData.boq[itemIdx][fieldName] = appliedVal;
                        } else {
                            siteData.boq[itemIdx][fieldName] = value;
                        }

                        if (fieldName === 'curr_perc' && window.AppState?.currentUserRole === 'contractor') {
                             window.DB.addBulletinItem({
                                 jobNo,
                                 timestamp: new Date().toISOString(),
                                 author: 'Contractor',
                                 subject: 'Work Progress Updated',
                                 details: `Contractor updated progress for BOQ Item <strong>"${siteData.boq[itemIdx].description || siteData.boq[itemIdx].id}"</strong> to <strong>${appliedVal}%</strong>.`,
                                 assignedTo: 'Site Engineer',
                                 attachments: [],
                                 status: 'Open',
                                 isRead: false
                             });
                        }
                    };

                    updateItem(idx, field, val);

                    // Bulk Update Logic
                    if (BoqModule.state.selectionMode && BoqModule.state.selectedIndexes.has(idx) && BoqModule.state.selectedIndexes.size > 1) {
                        if (confirm(`Apply this change to all ${BoqModule.state.selectedIndexes.size} selected items?`)) {
                            BoqModule.state.selectedIndexes.forEach(sIdx => {
                                updateItem(sIdx, field, val);
                            });
                        }
                    }

                    await window.DB.putSiteData(siteData);
                    BoqModule.render(jobNo, domElements, searchTerm);
                };
            });
        });

        // Toggle header visibility
        const selectCols = document.querySelectorAll('.boq-select-col');
        selectCols.forEach(col => col.style.display = BoqModule.state.selectionMode ? 'table-cell' : 'none');
        BoqModule.updateBulkDeleteUI();

        // --- Lazy Loading Handlers ---
        if (filteredCount > BoqModule.state.visibleCount) {
            const loadMoreRow = domElements.tableBody.insertRow();
            const cell = loadMoreRow.insertCell();
            cell.colSpan = 15;
            cell.style.textAlign = 'center';
            cell.style.padding = '15px';
            const btn = document.createElement('button');
            btn.className = 'secondary-button';
            btn.textContent = `Load More (${filteredCount - BoqModule.state.visibleCount} remaining)`;
            btn.onclick = () => {
                BoqModule.state.visibleCount += BoqModule.state.chunkSize;
                BoqModule.render(jobNo, domElements, searchTerm);
            };
            cell.appendChild(btn);
        }

        BoqModule.renderBoqActions(role);
        await BoqModule.updateTotals(jobNo, domElements, boq);
    },
    handleAddSample: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) {
            alert('Please select a project first.');
            return;
        }
        if (confirm("This will append sample BOQ data from CSV. Proceed?")) {
            try {
                const response = await fetch('./js/site_modules/sample_boq.csv');
                if (!response.ok) throw new Error("Failed to load CSV file.");
                const text = await response.text();
                
                const lines = text.split('\n').map(l => l.trim()).filter(l => l);
                if (lines.length < 2) return;

                const headerRow = lines[0].split(',').map(h => h.trim().toLowerCase());
                const dataRows = lines.slice(1);
                
                // Map headers to indices
                const mapping = {
                    id: headerRow.findIndex(h => h === 'id' || h.includes('code')),
                    description: headerRow.findIndex(h => h.includes('desc') || h.includes('item')),
                    contractor: headerRow.findIndex(h => h.includes('cont')),
                    role: headerRow.findIndex(h => h.includes('role')),
                    activity: headerRow.findIndex(h => h.includes('act')),
                    uniFormat: headerRow.findIndex(h => h.includes('uni')),
                    unit: headerRow.findIndex(h => h.includes('unit')),
                    qty: headerRow.findIndex(h => h.includes('qty')),
                    rate: headerRow.findIndex(h => h.includes('rate'))
                };

                const newItems = dataRows.map(line => {
                    // Primitive CSV parser that handles quotes
                    const cols = [];
                    let start = 0;
                    let inQuotes = false;
                    for (let i = 0; i < line.length; i++) {
                        if (line[i] === '"') inQuotes = !inQuotes;
                        else if (line[i] === ',' && !inQuotes) {
                            cols.push(line.substring(start, i).replace(/^"|"$/g, '').replace(/""/g, '"'));
                            start = i + 1;
                        }
                    }
                    cols.push(line.substring(start).replace(/^"|"$/g, '').replace(/""/g, '"'));

                    const getItem = (key) => (mapping[key] !== -1 ? cols[mapping[key]] : null);

                    return {
                        id: getItem('id') || `BOQ-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
                        description: getItem('description') || 'N/A',
                        contractor: getItem('contractor') || 'Main Contractor',
                        role: getItem('role') || 'Contractor',
                        activity: getItem('activity') || '',
                        uniFormat: getItem('uniFormat') || '',
                        unit: getItem('unit') || 'LS',
                        qty: parseFloat(getItem('qty')) || 1,
                        rate: parseFloat(getItem('rate')) || 0,
                        prev_perc: 0,
                        curr_perc: 0
                    };
                });

                const siteData = (await window.DB.getSiteData(currentJobNo)) || { boq: [] };
                if (!siteData.boq) siteData.boq = [];
                siteData.boq.push(...newItems);
                
                await window.DB.putSiteData(siteData);
                if (context.onUpdate) context.onUpdate('boq');
                alert(`Added ${newItems.length} sample items to BOQ.`);
            } catch (err) {
                console.error("Sample BOQ Load Error:", err);
                alert("Failed to load sample BOQ CSV. Using fallback data.");
                // Fallback to imported SAMPLE_BOQ if fetch fails
                const siteData = (await window.DB.getSiteData(currentJobNo)) || { boq: [] };
                const newItems = SAMPLE_BOQ.map(item => ({...item, id: crypto.randomUUID().substring(0, 8) + "-" + item.id}));
                siteData.boq.push(...newItems);
                await window.DB.putSiteData(siteData);
                if (context.onUpdate) context.onUpdate('boq');
            }
        }
    },
    renderBoqActions: (role) => {
        const container = document.getElementById('boq-actions-container');
        if (!container) return;

        container.innerHTML = ''; // Clear previous buttons

        if (role === 'contractor') {
            container.innerHTML = `<p class="small-text" style="margin-top: 5px; color:#f57c00; font-weight:bold;">Role: Contractor. You may add items or modify progress (Current %). Your actions will be logged to the bulletin automatically.</p>`;
        } else if (role !== 'client' && role !== 'viewer') {
            container.innerHTML = `<button id="generate-payment-cert-btn" class="primary-button" style="height: 32px; padding: 0 16px; font-size: 0.85rem; border-radius: 6px; background: var(--primary-color); border-color: var(--primary-color); display: inline-flex; align-items: center; justify-content: center; font-weight: 600;">Finalize & Prepare for Payment Certificate</button>
            <p class="small-text" style="margin-top: 5px;">This action will lock the "Current %" as the new "Previous %" and reset "Current %" to zero, preparing the data for the accounts department to generate the official certificate from the main dashboard.</p>`;
        }
    },
    updateTotals: async (jobNo, domElements, filteredBoq = null) => {
        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData || !siteData.boq || siteData.boq.length === 0) {
            if (domElements.totalValueDisplay) domElements.totalValueDisplay.textContent = '0.00 AED';
            if (domElements.workDoneDisplay) domElements.workDoneDisplay.textContent = '0.00 AED';
            if (domElements.progressDisplay) domElements.progressDisplay.textContent = '0%';
            return;
        }

        const boq = siteData.boq;
        const activeBoq = filteredBoq || boq;

        const totalValue = activeBoq.reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);
        const totalWorkDoneValue = activeBoq.reduce((sum, item) => {
            const amount = (item.qty || 0) * (item.rate || 0);
            const totalPerc = (item.prev_perc || 0) + (item.curr_perc || 0);
            return sum + (amount * (totalPerc / 100));
        }, 0);

        const overallProgress = totalValue > 0 ? Math.round((totalWorkDoneValue / totalValue) * 100) : 0;
        // NEW: Display previous and current certified values if they exist
        const prevValueEl = document.getElementById('boq-previous-value');
        const currentValueEl = document.getElementById('boq-current-value');
        /* const currentPeriodValue = boq.reduce((sum, item) => {
           const amount = (item.qty || 0) * (item.rate || 0);
           return sum + (amount * ((item.curr_perc || 0) / 100));
       }, 0);
       const previousPeriodValue = totalWorkDoneValue - currentPeriodValue;*/
        if (prevValueEl && currentValueEl) {
            prevValueEl.textContent = `${(siteData.totalPreviousCertified || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} AED`;
            currentValueEl.textContent = `${(siteData.totalCurrentCertified || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} AED`;
        }

        /*if(prevValueEl) prevValueEl.textContent = `${previousPeriodValue.toLocaleString('en-US', {minimumFractionDigits: 2})} AED`;
        if(currentValueEl) currentValueEl.textContent = `${currentPeriodValue.toLocaleString('en-US', {minimumFractionDigits: 2})} AED`;*/

        if (domElements.totalValueDisplay) domElements.totalValueDisplay.textContent = `${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED`;
        if (domElements.workDoneDisplay) domElements.workDoneDisplay.textContent = `${totalWorkDoneValue.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED`;
        if (domElements.progressDisplay) domElements.progressDisplay.textContent = `${overallProgress}%`;
        if (domElements.progressBar) {
            domElements.progressBar.style.width = `${overallProgress}%`;
            domElements.progressBar.textContent = `${overallProgress}%`;
        }

        if (siteData.progress !== overallProgress) {
            siteData.progress = overallProgress;
            await window.DB.putSiteData(siteData);
        }
    },

    /** Sets the UniFormat L1 filter and re-renders the BOQ table */
    setUniFormatFilter: (code, btn) => {
        BoqModule.state.uniFormatFilter = code;
        BoqModule.state.visibleCount = BoqModule.state.chunkSize;
        BoqModule.render(BoqModule.state.currentJobNo, BoqModule.domElements);
    },

    /**
     * Opens a modal review panel for all BOQ UniFormat mappings,
     * allowing per-item manual override before saving.
     */
    showMappingReviewPanel: async (jobNo) => {
        const siteData = await window.DB.getSiteData(jobNo) || { boq: [], boqUniformatMapping: {} };
        const boqItems = siteData.boq || [];
        const mappings = siteData.boqUniformatMapping || {};
        const uniformatData = UniFormatDB.data;
        const bimCodes = BimDesignerModule.getBimCodes();

        document.getElementById('boq-uni-review-panel')?.remove();

        const panel = document.createElement('div');
        panel.id = 'boq-uni-review-panel';
        panel.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.55); z-index:9999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(3px);';

        const rowsHtml = boqItems.map(item => {
            const key = item.id;
            const currentCode = item.uniFormat || mappings[key] || '';
            const label = `${item.id} — ${item.description}`;
            return `<tr data-key="${key}" style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:8px 10px; font-size:0.8em; max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${label.replace(/"/g,"'")}">
                    📦 ${label}
                </td>
                <td style="padding:4px 8px; width:270px;"><div class="boq-review-uni-dropdown" data-key="${key}" data-value="${currentCode}" style="width:260px;"></div></td>
                <td style="padding:4px 8px; width:90px; text-align:center;">
                    ${currentCode ? `<span style="font-size:0.7em; padding:2px 8px; border-radius:10px; background:#d1fae5; color:#065f46; font-weight:700;">${currentCode}</span>` : '<span style="color:#94a3b8; font-size:0.75em;">—unset—</span>'}
                </td>
            </tr>`;
        }).join('');

        panel.innerHTML = `
        <div style="background:#fff; border-radius:16px; box-shadow:0 20px 60px rgba(0,0,0,0.2); width:700px; max-width:96vw; max-height:88vh; display:flex; flex-direction:column; overflow:hidden;">
            <div style="padding:18px 24px; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; background:linear-gradient(135deg,#eff6ff,#f1f5f9);">
                <div>
                    <h3 style="margin:0; font-size:1.1em; color:#0f172a;">📋 BOQ UniFormat Review</h3>
                    <p style="margin:4px 0 0; font-size:0.8em; color:#64748b;">${boqItems.length} items — verify and override auto-assigned UniFormat codes.</p>
                </div>
                <input type="text" placeholder="🔍 Search items..." style="padding:6px 12px; border:1px solid #e2e8f0; border-radius:8px; font-size:0.82em; width:200px;"
                    oninput="BoqModule._filterReviewPanel(this.value)">
            </div>
            <div style="overflow-y:auto; flex:1; padding:0 24px;">
                <table style="width:100%; border-collapse:collapse;">
                    <thead><tr style="background:#f8fafc; font-size:0.75em; color:#475569; position:sticky; top:0;">
                        <th style="padding:6px 10px; text-align:left;">BOQ Item</th>
                        <th style="padding:6px 8px;">UniFormat Classification</th>
                        <th style="padding:6px 8px; text-align:center;">Current</th>
                    </tr></thead>
                    <tbody id="boq-review-tbody">${rowsHtml}</tbody>
                </table>
            </div>
            <div style="padding:14px 24px; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end; gap:10px; background:#f8fafc;">
                <span id="boq-review-changed-count" style="font-size:0.82em; color:#64748b; align-self:center;"></span>
                <button onclick="document.getElementById('boq-uni-review-panel').remove()" style="padding:8px 18px; border-radius:8px; border:1px solid #e2e8f0; background:#fff; cursor:pointer; font-size:0.85em;">Cancel</button>
                <button onclick="BoqModule._saveReviewPanel('${jobNo}')" style="padding:8px 20px; border-radius:8px; border:none; background:#1e40af; color:#fff; font-weight:700; cursor:pointer; font-size:0.85em;">💾 Save All Changes</button>
            </div>
        </div>`;

        document.body.appendChild(panel);

        let changedCount = 0;
        panel.querySelectorAll('.boq-review-uni-dropdown').forEach(div => {
            UniFormatDropdownUtil.create(div, {
                items: uniformatData,
                highlightCodes: bimCodes,
                selectedValue: div.dataset.value,
                highlightMode: true,
                placeholder: '— Select UniFormat —',
                onSelect: (val) => {
                    div.dataset.value = val;
                    const badge = div.closest('tr').querySelector('td:last-child');
                    if (badge) badge.innerHTML = val
                        ? `<span style="font-size:0.7em; padding:2px 8px; border-radius:10px; background:#d1fae5; color:#065f46; font-weight:700;">${val}</span>`
                        : '<span style="color:#94a3b8; font-size:0.75em;">—unset—</span>';
                    changedCount++;
                    const el = document.getElementById('boq-review-changed-count');
                    if (el) el.textContent = `${changedCount} change${changedCount !== 1 ? 's' : ''} pending`;
                }
            });
        });

        panel.addEventListener('click', (e) => { if (e.target === panel) panel.remove(); });
    },

    _saveReviewPanel: async (jobNo) => {
        const panel = document.getElementById('boq-uni-review-panel');
        if (!panel) return;
        const siteData = await window.DB.getSiteData(jobNo) || { boq: [], boqUniformatMapping: {} };
        if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};

        panel.querySelectorAll('.boq-review-uni-dropdown').forEach(div => {
            const key = div.dataset.key;
            const val = div.dataset.value;
            if (key && val) {
                siteData.boqUniformatMapping[key] = val;
                const item = (siteData.boq || []).find(b => b.id === key);
                if (item) item.uniFormat = val;
            }
        });

        await window.DB.putSiteData(siteData);
        panel.remove();
        BoqModule.render(jobNo, BoqModule.domElements);
    },

    _filterReviewPanel: (term) => {
        const q = term.toLowerCase();
        document.querySelectorAll('#boq-review-tbody tr[data-key]').forEach(row => {
            const text = row.querySelector('td:first-child')?.innerText?.toLowerCase() || '';
            row.style.display = (q === '' || text.includes(q)) ? '' : 'none';
        });
    },

    setupResizableColumns: (table) => {
        if (!table) return;
        
        const cols = table.querySelectorAll('thead th');
        let isResizing = false;
        let currentTh = null;
        let startX, startWidth;

        cols.forEach(th => {
            // Apply relative positioning to all header cells
            th.classList.add('resizable-header');

            // Skip cells that are checkboxes/actions
            if (th.classList.contains('boq-select-col') || th.innerText.trim() === 'Del') return;

            // Clean up existing resizers (if any)
            const existingResizer = th.querySelector('.table-resizer');
            if (existingResizer) existingResizer.remove();

            const resizer = document.createElement('div');
            resizer.classList.add('table-resizer');
            th.appendChild(resizer);

            resizer.addEventListener('mousedown', (e) => {
                isResizing = true;
                currentTh = th;
                startX = e.pageX;
                // Get computed width to ensure accuracy
                startWidth = parseFloat(window.getComputedStyle(currentTh).width);
                resizer.classList.add('resizing');
                e.preventDefault(); // prevent text selection
            });
        });

        // Use document level listeners so mouse can move fast outside header bounds
        document.addEventListener('mousemove', (e) => {
            if (!isResizing || !currentTh) return;
            const diffX = e.pageX - startX;
            // set min width to avoid breaking table layout completely
            const newWidth = Math.max(startWidth + diffX, 30);
            currentTh.style.width = newWidth + 'px';
            currentTh.style.minWidth = newWidth + 'px';
            currentTh.style.maxWidth = newWidth + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (isResizing) {
                isResizing = false;
                const resizers = table.querySelectorAll('.table-resizer.resizing');
                resizers.forEach(r => r.classList.remove('resizing'));
                currentTh = null;
            }
        });
    },



    handleRaiseBill: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        const entity = BoqModule.state.entityFilter;
        if (!entity && BoqModule.state.viewFilter !== 'all') {
            alert("Please select a Contractor / Sub-Contractor / Supplier / Role to raise bill for.");
            return;
        }

        const siteData = await window.DB.getSiteData(currentJobNo) || { boq: [] };
        const filteredBoq = (siteData.boq || []).filter(item => {
            if (BoqModule.state.viewFilter === 'contractor') return item.contractor === entity;
            if (BoqModule.state.viewFilter === 'role') return item.role === entity;
            return true;
        });

        const itemsToBill = filteredBoq.filter(item => (item.curr_perc || 0) > 0);
        if (itemsToBill.length === 0) {
            alert("No new work progress found for selected filter.");
            return;
        }

        const includeSubs = document.getElementById('boq-include-sub-check')?.checked;
        const billingValue = itemsToBill.reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0) * (item.curr_perc / 100)), 0);

        if (!confirm(`Submit bill for ${entity || 'Project'} items?\nTotal New Value: ${billingValue.toFixed(2)} AED\n(Site Engineer will finalize this in the next sync)`)) {
            return;
        }

        // Add to pendingBills
        if (!siteData.pendingBills) siteData.pendingBills = [];
        siteData.pendingBills.push({
            id: `PB-${Date.now()}`,
            entity,
            role: BoqModule.state.viewFilter === 'role' ? entity : 'Contractor',
            date: new Date().toISOString(),
            value: billingValue,
            includeSubs,
            items: itemsToBill.map(i => ({ id: i.id, curr_perc: i.curr_perc }))
        });

        // Trigger the standard finalization logic for these items
        // In this app, we'll just log it to Bulletin and the Payment Certificate module will pick it up
        await BulletinModule.post({
            subject: 'Billing Request Submitted',
            details: `<strong>${entity || 'Main'}</strong> has submitted a billing request for <strong>${itemsToBill.length}</strong> items (${billingValue.toFixed(2)} AED).`,
            jobNo: currentJobNo,
            assignedTo: 'PM/Accounts'
        });

        alert("Billing request submitted successfully.");
        if (context.onUpdate) context.onUpdate('boq');
    },

    handleClick: async (e, context) => {
        if (e.target.matches('.delete-boq-item-btn')) {
            const { currentJobNo } = context.getState();
            const index = parseInt(e.target.closest('tr').dataset.index);
            const siteData = await window.DB.getSiteData(currentJobNo);
            if (!siteData || !siteData.boq || !siteData.boq[index]) return;

            if (confirm(`Delete item: ${siteData.boq[index].description}?`)) {
                siteData.boq.splice(index, 1);
                await window.DB.putSiteData(siteData);
                if (context.onUpdate) context.onUpdate('boq');
            }
        }
    },

    handleEdit: async (e, context) => {
        const target = e.target;
        if (!target.hasAttribute('contenteditable')) return;

        const { currentJobNo } = context.getState();
        const role = window.AppState.currentUserRole;
        if (role === 'client') return; // Double-check to prevent edits
        const row = target.closest('tr');
        const index = parseInt(row.dataset.index);
        const field = target.dataset.field;
        let value = target.textContent;

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData || !siteData.boq || !siteData.boq[index]) return;
        const item = siteData.boq[index];

        if (['qty', 'rate', 'curr_perc'].includes(field)) {
            let numValue = parseFloat(value) || 0;
            if (field === 'curr_perc') {
                const prevPerc = item.prev_perc || 0;
                if (numValue < 0) numValue = 0;
                if (numValue > (100 - prevPerc)) numValue = 100 - prevPerc;
                // target.textContent = numValue; // Removing this to avoid cursor jump during blur
            }
            item[field] = numValue;
        } else {
            item[field] = value;
        }

        await window.DB.putSiteData(siteData);
        if (context.onUpdate) context.onUpdate('boq');
    },

    handleGenerateCertificate: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;
        if (!confirm("Are you sure you want to finalize the current progress?\nThis will lock the 'Current %' and prepare the data for the accounts team to generate a Payment Certificate.")) {
            return;
        }

        const siteData = await window.DB.getSiteData(currentJobNo) || { boq: [] };
        let totalPreviousAmount = 0;
        let totalCurrentAmount = 0;
        siteData.boq.forEach(item => {
            const itemAmount = (item.qty || 0) * (item.rate || 0);
            totalPreviousAmount += itemAmount * ((item.prev_perc || 0) / 100);
            totalCurrentAmount += itemAmount * ((item.curr_perc || 0) / 100);
        });

        // Store these calculated values on the siteData object
        siteData.totalPreviousCertified = totalPreviousAmount;
        siteData.totalCurrentCertified = totalCurrentAmount;

        // Now, finalize percentages for the next cycle
        siteData.boq.forEach(item => {
            const currentPercentage = item.curr_perc || 0;
            if (currentPercentage > 0) {
                item.prev_perc = (item.prev_perc || 0) + currentPercentage;
                item.curr_perc = 0;
            }
        });

        await window.DB.putSiteData(siteData);

        await window.DB.addBulletinItem({
            jobNo: currentJobNo,
            timestamp: new Date().toISOString(),
            author: context ? (context.getState().currentUserRole || 'System') : 'System',
            subject: 'Payment Certificate Ready',
            details: `Site Engineer has finalized BOQ progress for project <strong>${currentJobNo}</strong>. Data is ready for payment certificate generation.`,
            assignedTo: 'Accounts/PM',
            attachments: [],
            status: 'Open',
            isRead: false
        });

        alert("BOQ progress has been finalized and saved. The accounts team has been notified to generate the certificate from the main dashboard.");

        if (context.onUpdate) context.onUpdate('boq');
    },

    // NEW: Handler for contractor's request button
    handleRequestCertificate: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        // First, finalize the data just like the site engineer would
        await BoqModule.handleGenerateCertificate(context);
    },
    handleImport: async (event, context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;
        const file = event.target.files[0];
        if (!file) return;

        if (file.name.endsWith('.json')) {
            try {
                const { BOQAutomatchLatent } = await import('../boq_automatch_latent.js');
                const brainData = await BOQAutomatchLatent.importBrain(file);
                alert("AI Latent Brain imported successfully! Knowledge base updated.");
                event.target.value = '';
                return;
            } catch (err) {
                console.error("Brain import failed:", err);
                alert("Failed to import AI brain. Invalid JSON format.");
                event.target.value = '';
                return;
            }
        }
        
        BoqModule.showImportOptions(file, context);
        event.target.value = '';
    },

    showImportOptions: async (file, context) => {
        const { currentJobNo } = context.getState();
        const siteData = await window.DB.getSiteData(currentJobNo) || { subcontractors: [], selectedVendors: [] };
        
        const modal = document.getElementById('boq-import-options-modal');
        const contSelect = document.getElementById('import-default-contractor');
        const roleSelect = document.getElementById('import-default-role');
        const actInput = document.getElementById('import-default-activity');
        const proceedBtn = document.getElementById('proceed-boq-import-btn');
        const cancelBtn = document.getElementById('cancel-boq-import-btn');
        const closeBtn = document.getElementById('close-boq-import-options-btn');

        if (!modal || !contSelect) return;

        // Populate Contractor list
        const project = await window.DB.getProject(currentJobNo);
        const subs = siteData.subcontractors || [];
        const vendors = siteData.selectedVendors || [];
        const entities = [
            project?.contractorInfo?.name || 'Main Contractor',
            ...subs.map(s => s.company || s.name),
            ...vendors.map(v => v.manufacturer || v.company || v.name)
        ].filter(Boolean);
        const uniqueEntities = [...new Set(entities)].sort();
        
        contSelect.innerHTML = '<option value="">-- No Assignment --</option>';
        uniqueEntities.forEach(name => {
            const opt = document.createElement('option');
            opt.value = name;
            opt.textContent = name;
            contSelect.appendChild(opt);
        });

        modal.style.display = 'flex';

        const stop = () => {
            modal.style.display = 'none';
            proceedBtn.onclick = null;
            cancelBtn.onclick = null;
            closeBtn.onclick = null;
        };

        closeBtn.onclick = stop;
        cancelBtn.onclick = stop;

        proceedBtn.onclick = () => {
            const settings = {
                contractor: contSelect.value,
                role: roleSelect.value,
                activity: actInput.value
            };
            stop();
            BoqModule.processImport(file, settings, context);
        };
    },

    processImport: async (file, settings, context) => {
        const { currentJobNo } = context.getState();
        const reader = new FileReader();
        reader.onload = async (e) => {
            const text = e.target.result;
            const lines = text.split('\n').map(l => l.trim()).filter(l => l);
            if (lines.length < 2) return;

            const headerRow = lines[0].split(',').map(h => h.trim().toLowerCase());
            const dataRows = lines.slice(1);
            
            // Map headers to indices
            const mapping = {
                id: headerRow.findIndex(h => h.includes('id') || h.includes('code') || h.includes('ref')),
                description: headerRow.findIndex(h => h.includes('desc') || h.includes('item') || h.includes('work')),
                unit: headerRow.findIndex(h => h.includes('unit')),
                qty: headerRow.findIndex(h => h.includes('qty') || h.includes('quant') || (h.includes('amount') && !headerRow.some(h2 => h2.includes('qty')))),
                rate: headerRow.findIndex(h => h.includes('rate') || h.includes('price') || h.includes('cost')),
                uniFormat: headerRow.findIndex(h => h.includes('uni') || h.includes('cbs') || h.includes('class')),
                contractor: headerRow.findIndex(h => h.includes('cont') || h.includes('supp')),
                role: headerRow.findIndex(h => h.includes('role') || h.includes('type')),
                activity: headerRow.findIndex(h => h.includes('act') || h.includes('phase'))
            };

            const newBoq = dataRows.map(line => {
                const cols = line.split(',').map(c => c.trim());
                const getItem = (key) => (mapping[key] !== -1 ? cols[mapping[key]] : null);

                return {
                    id: getItem('id') || `BOQ-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
                    description: getItem('description') || 'N/A',
                    contractor: getItem('contractor') || settings.contractor || '',
                    role: getItem('role') || settings.role || '',
                    activity: getItem('activity') || settings.activity || '',
                    uniFormat: getItem('uniFormat') || '',
                    unit: getItem('unit') || 'LS',
                    qty: parseFloat(getItem('qty')) || 0,
                    rate: parseFloat(getItem('rate')) || 0,
                    prev_perc: 0,
                    curr_perc: 0
                };
            });

            if (confirm(`Mapped headers: ${Object.keys(mapping).filter(k => mapping[k] !== -1).join(', ')}\nFound ${newBoq.length} items. REPLACE existing BOQ?`)) {
                const siteData = await window.DB.getSiteData(currentJobNo) || { jobNo: currentJobNo };
                siteData.boq = newBoq;
                await window.DB.putSiteData(siteData);
                
                if (window.AppState?.currentUserRole === 'contractor') {
                    window.DB.addBulletinItem({
                        jobNo: currentJobNo,
                        timestamp: new Date().toISOString(),
                        author: 'Contractor',
                        subject: 'BOQ List Imported/Replaced',
                        details: `Contractor triggered a bulk BOQ import, adding/replacing <strong>${newBoq.length}</strong> items.`,
                        assignedTo: 'PM/Site Engineer',
                        attachments: [],
                        status: 'Open',
                        isRead: false
                    });
                }

                if (context.onUpdate) context.onUpdate('boq');
                alert("BOQ imported successfully using header mapping.");
            }
        };
        reader.readAsText(file);
    },

    handleSelectAll: async (checked, context, domElements) => {
        const { currentJobNo } = context.getState();
        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData || !siteData.boq) return;

        if (checked) {
            // Select all items currently in the dataset
            siteData.boq.forEach((item, idx) => BoqModule.state.selectedIndexes.add(idx));
        } else {
            BoqModule.state.selectedIndexes.clear();
        }
        
        BoqModule.render(currentJobNo, domElements);
    },

    updateBulkDeleteUI: () => {
        const count = BoqModule.state.selectedIndexes.size;
        const btn = document.getElementById('boq-bulk-delete-btn');
        const countSpan = document.getElementById('boq-selected-count');
        if (btn && countSpan) {
            btn.style.display = (BoqModule.state.selectionMode && count > 0) ? 'inline-block' : 'none';
            countSpan.textContent = count;
        }
    },

    handleBulkDelete: async (context, domElements) => {
        const count = BoqModule.state.selectedIndexes.size;
        if (count === 0) return;
        if (!confirm(`Delete ${count} selected items?`)) return;

        const { currentJobNo } = context.getState();
        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData || !siteData.boq) return;
        
        // Remove items from siteData.boq using the Set of indexes
        const sortedIndexes = Array.from(BoqModule.state.selectedIndexes).sort((a,b) => b - a);
        sortedIndexes.forEach(idx => {
            siteData.boq.splice(idx, 1);
        });

        await window.DB.putSiteData(siteData);
        BoqModule.state.selectedIndexes.clear();
        
        if (context.onUpdate) context.onUpdate('boq');
        alert(`${count} items deleted.`);
    },

    handleAddItem: async (context, domElements) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;
        
        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData) return;
        if (!siteData.boq) siteData.boq = [];

        const newItem = {
            id: `NEW-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
            description: 'New Item Description',
            unit: 'LS',
            qty: 0,
            rate: 0,
            prev_perc: 0,
            curr_perc: 0,
            contractor: '',
            role: '',
            activity: '',
            uniFormat: ''
        };

        siteData.boq.unshift(newItem); // Add to beginning
        await window.DB.putSiteData(siteData);
        
        if (window.AppState?.currentUserRole === 'contractor') {
            window.DB.addBulletinItem({
                jobNo: currentJobNo,
                timestamp: new Date().toISOString(),
                author: 'Contractor',
                subject: 'New BOQ Item Added',
                details: `Contractor added a new manual BOQ Item.`,
                assignedTo: 'PM/Site Engineer',
                attachments: [],
                status: 'Open',
                isRead: false
            });
        }

        if (context.onUpdate) context.onUpdate('boq');
        
        // Optionally scroll to top or highlight
        setTimeout(() => {
            const firstRow = domElements.tableBody.querySelector('tr');
            if (firstRow) {
                firstRow.style.backgroundColor = '#fef3c7';
                setTimeout(() => firstRow.style.backgroundColor = '', 2000);
            }
        }, 100);
    },

    // New: Export to CSV Handler
    handleExport: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        const siteData = await window.DB.getSiteData(currentJobNo) || { boq: [] };
        const boq = siteData.boq || [];

        if (boq.length === 0) {
            alert("BOQ is empty. Nothing to export.");
            return;
        }

        const headers = ["ID", "Description", "Contractor", "Role", "Activity", "UniFormat", "Unit", "Qty", "Rate", "Amount", "Prev %", "Current %", "Total %", "Work Done Value"];

        const escapeCsvCell = (cell) => {
            const strCell = String(cell || '');
            if (strCell.includes(',') || strCell.includes('\n') || strCell.includes('"')) {
                return `"${strCell.replace(/"/g, '""')}"`;
            }
            return strCell;
        };

        const csvRows = [headers.join(',')];
        const mappings = siteData.boqUniformatMapping || {};

        boq.forEach(item => {
            const amount = (item.qty || 0) * (item.rate || 0);
            const totalDonePerc = (item.prev_perc || 0) + (item.curr_perc || 0);
            const workDoneValue = amount * (totalDonePerc / 100);
            const uniCode = item.uniFormat || mappings[item.id] || '';

            const row = [
                item.id || '',
                item.description,
                item.contractor || '',
                item.role || '',
                item.activity || '',
                uniCode,
                item.unit,
                item.qty || 0,
                item.rate || 0,
                amount,
                item.prev_perc || 0,
                item.curr_perc || 0,
                totalDonePerc,
                workDoneValue
            ].map(escapeCsvCell);
            csvRows.push(row.join(','));
        });

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });

        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `${currentJobNo}_BOQ_Export.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    },

    /**
     * Handles UniFormat dropdown change in BOQ table
     */
    handleUniFormatChange: async (event, context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        const row = event.target.closest('row') || event.target.closest('tr');
        if (!row) return;

        const boqIdx = parseInt(row.dataset.index);
        const uniCode = event.target.value;

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData || !siteData.boq || !siteData.boq[boqIdx]) return;
        const item = siteData.boq[boqIdx];
        if (!item) return;

        if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};
        siteData.boqUniformatMapping[item.id] = uniCode;

        await window.DB.putSiteData(siteData);
        if (context.onUpdate) context.onUpdate('boq');
    },

    handleAIAutomatch: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData || !siteData.boq || siteData.boq.length === 0) {
            alert("No BOQ items to match.");
            return;
        }

        const btn = document.getElementById('ai-automatch-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = "🧠 Matching...";
        btn.disabled = true;

        try {
            const { BOQAutomatchLatent } = await import('../boq_automatch_latent.js');
            let loggerLoaded = false;
            let AIProcessLogger = null;
            try {
                const loggerModule = await import('../boq_automatch_logger.js');
                if (loggerModule && loggerModule.AIProcessLogger) {
                    AIProcessLogger = loggerModule.AIProcessLogger;
                    loggerLoaded = true;
                }
            } catch (e) {
                console.warn("Logger not available", e);
            }

            const thresholdSlider = document.getElementById('automatch-threshold-slider');
            const threshold = thresholdSlider ? parseInt(thresholdSlider.value) : 70;
            
            let matchedCount = 0;
            let alreadyClassified = 0;
            let missedCount = 0;

            if (loggerLoaded) AIProcessLogger.show();

            for (const item of siteData.boq) {
                // If it doesn't have a code or it's empty
                const currentCode = item.uniFormat || (siteData.boqUniformatMapping && siteData.boqUniformatMapping[item.id]);
                
                if (!currentCode) {
                    const match = await BOQAutomatchLatent.findBestMatch(item.description, { threshold });
                    if (match && match.code) {
                        item.uniFormat = match.code;
                        if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};
                        siteData.boqUniformatMapping[item.id] = match.code;
                        
                        BOQAutomatchLatent.learn(item.description, match.code, null, { rate: item.rate, unit: item.unit, jobNo: currentJobNo });
                        
                        matchedCount++;
                        if (loggerLoaded) AIProcessLogger.log(`[BOQ] "${item.description}" ➔ <strong>${match.code}</strong> (${(match.confidence * 100).toFixed(0)}%)`, 'success');
                    } else {
                        missedCount++;
                        if (loggerLoaded) AIProcessLogger.log(`[BOQ] "${item.description}" ➔ No match (Low Confidence)`, 'warning');
                    }
                } else {
                    BOQAutomatchLatent.learn(item.description, currentCode, null, { rate: item.rate, unit: item.unit, jobNo: currentJobNo });
                    alreadyClassified++;
                }
                if (loggerLoaded) await new Promise(r => setTimeout(r, 10)); // Allow UI paint
            }

            // AUTO-SAVE Results immediately
            if (matchedCount > 0) {
                await window.DB.putSiteData(siteData);
                BoqModule.render(currentJobNo, BoqModule.domElements);
                if (loggerLoaded) AIProcessLogger.log(`💾 All results auto-saved to database.`, 'success');
            }

            if (loggerLoaded) {
                AIProcessLogger.complete(`BOQ Process Complete! ✅ ${matchedCount} mapped | ⚠️ ${missedCount} missed.`);
            }

            if (!loggerLoaded) {
                if (matchedCount > 0) {
                    alert(`AI Automatch Complete!\n\n✅ ${matchedCount} items newly classified.\nℹ️ ${alreadyClassified} items already had mappings.\n⚠️ ${missedCount} items require manual classification.`);
                } else {
                    if (missedCount > 0) {
                        alert(`AI Automatch Results:\n\nℹ️ All ${alreadyClassified} items already classified.\n⚠️ ${missedCount} items skipped due to low confidence.`);
                    } else {
                        alert(`AI Automatch: All ${alreadyClassified} items are already classified.`);
                    }
                }
            }
        } catch (error) {
            console.error("AI Automatch failed:", error);
            alert("AI Automatch failed. Check console for details.");
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    },

    /**
     * Clears all UniFormat mappings and re-runs AI automatch
     */
    handleReloadUniFormat: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        if (!confirm("This will load the complete UniFormat DB (A-Z) and restart the AI matching process. Continue?")) return;

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData || !siteData.boq) return;

        const statusEl = document.getElementById('boq-matching-status');
        if (statusEl) {
            statusEl.style.display = 'block';
            statusEl.textContent = 'Loading extensive UniFormat structure (A-Z)...';
        }

        // Wait to load the whole uniformat files into index
        await UniFormatDB.ensureSection(['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'Z']);

        // Clear mappings in the main BOQ list
        siteData.boq.forEach(item => {
            item.uniFormat = '';
        });

        // Clear the mapping dictionary
        siteData.boqUniformatMapping = {};

        await window.DB.putSiteData(siteData);
        
        if (statusEl) {
            statusEl.textContent = 'UniFormat loaded. Running Automatch...';
        }

        // Refresh UI so dropdown gets the new full uniformatData array
        await BoqModule.render(currentJobNo, BoqModule.domElements);

        // Trigger AI Match, hide progress when done internally or handle immediately afterwards
        await BoqModule.handleAIAutomatch(context);
        
        if (statusEl) statusEl.style.display = 'none';
        
    },

    /**
     * Generates a PDF of the current BOQ table
     */
    handleGeneratePdf: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        if (typeof window.PDFGenerator === 'undefined') {
            alert("PDF Generator service not found.");
            return;
        }

        const boqTab = document.getElementById('boq-tab');
        if (!boqTab) {
            alert("BOQ content not found to generate PDF.");
            return;
        }

        // Add pdf-exclude tags temporarily
        const excludeList = boqTab.querySelectorAll('button, select, input, .filter-controls, hr');
        excludeList.forEach(el => el.classList.add('pdf-exclude'));

        try {
            await window.PDFGenerator.generate({
                sourceElement: boqTab, // Use the full tab so totals are printed
                projectJobNo: currentJobNo,
                fileName: `${currentJobNo}_BOQ_Report`,
                pageSize: 'a4_landscape' // BOQ table is wide
            });
        } catch (error) {
            console.error("PDF generation failed:", error);
            alert("Failed to generate PDF. Check console.");
        } finally {
            // Remove pdf-exclude tags
            excludeList.forEach(el => el.classList.remove('pdf-exclude'));
        }
    }
};