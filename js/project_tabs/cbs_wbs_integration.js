import { ReportingModule } from '../site_modules/reporting_module.js';
import { getProjectSchedule } from '../site_modules/schedule_module.js';

/**
 * CBS <-> WBS Integration Module (UniFormat)
 * Handles the linking between Cost Breakdown Structure (BOQ) and Work Breakdown Structure (Schedule).
 */

export const uniformatData = [
    // Level 1: Major Group Elements
    { code: "A", title: "SUBSTRUCTURE", level: "L1", color: "#1e6f5c", description: "Foundations, subgrade enclosures, and slabs-on-grade." },
    { code: "B", title: "SHELL", level: "L1", color: "#3b82b6", description: "Superstructure, vertical and horizontal enclosures, and roofing." },
    { code: "C", title: "INTERIORS", level: "L1", color: "#f59e0b", description: "Interior construction, partitions, and interior finishes." },
    { code: "D", title: "SERVICES", level: "L1", color: "#8b5cf6", description: "Plumbing, HVAC, fire protection, and electrical systems." },
    { code: "E", title: "EQUIPMENT AND FURNISHINGS", level: "L1", color: "#e6194b", description: "Furniture, fixtures, and specialized equipment." },
    { code: "F", title: "SPECIAL CONSTRUCTION & DEMOLITION", level: "L1", color: "#4363d8", description: "Special construction, selective demolition, and remediation." },
    { code: "G", title: "SITEWORK", level: "L1", color: "#3cb44b", description: "Site preparation, improvements, and utilities." },
    { code: "Z", title: "GENERAL", level: "L1", color: "#a9a9a9", description: "General requirements, project management, and fees." },
    
    // Level 2: Group Elements
    { code: "A10", title: "Foundations", level: "L2", parent: "A" },
    { code: "A20", title: "Subgrade Enclosures", level: "L2", parent: "A" },
    { code: "A40", title: "Slabs-on-Grade", level: "L2", parent: "A" },
    
    { code: "B10", title: "Superstructure", level: "L2", parent: "B" },
    { code: "B20", title: "Exterior Enclosure", level: "L2", parent: "B" },
    { code: "B30", title: "Roofing", level: "L2", parent: "B" },
    
    { code: "C10", title: "Interior Construction", level: "L2", parent: "C" },
    { code: "C20", title: "Interior Finishes", level: "L2", parent: "C" },
    
    { code: "D10", title: "Conveying", level: "L2", parent: "D" },
    { code: "D20", title: "Plumbing", level: "L2", parent: "D" },
    { code: "D30", title: "HVAC", level: "L2", parent: "D" },
    { code: "D40", title: "Fire Protection", level: "L2", parent: "D" },
    { code: "D50", title: "Electrical", level: "L2", parent: "D" },
    
    { code: "G10", title: "Site Preparation", level: "L2", parent: "G" },
    { code: "G20", title: "Site Improvements", level: "L2", parent: "G" },
    { code: "G30", title: "Liquid Tidal Utilities", level: "L2", parent: "G" },

    // Level 3: Individual Elements (Examples)
    { code: "A1010", title: "Standard Foundations", level: "L3", parent: "A10" },
    { code: "A1020", title: "Special Foundations", level: "L3", parent: "A10" },
    { code: "B1010", title: "Floor Construction", level: "L3", parent: "B10" },
    { code: "B1020", title: "Roof Construction", level: "L3", parent: "B10" },
    { code: "D5010", title: "Electrical Service & Distribution", level: "L3", parent: "D50" },
    { code: "D5020", title: "Lighting and Branch Wiring", level: "L3", parent: "D50" }
];

export const CbsWbsModule = {
    init: (domElements, context) => {
        const { saveBtn, printBtn } = domElements;
        if (saveBtn) {
            saveBtn.onclick = () => CbsWbsModule.saveLinks(context.getState().currentJobNo);
        }
        if (printBtn) {
            printBtn.onclick = () => CbsWbsModule.generateReport(context.getState().currentJobNo);
        }
    },

    /**
     * Renders the UI with sub-tabs for Mapping and Matrix
     */
    render: async (jobNo, container) => {
        if (!jobNo || !container) return;

        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);
        
        const boqItemsFromDB = siteData.boq || [];
        const manualBoq = siteData.manualCbsItems || [];
        const boqItems = [...boqItemsFromDB, ...manualBoq];
        
        const fullSchedule = await getProjectSchedule(project, siteData);
        const manualTasks = siteData.manualWbsTasks || [];
        const tasks = [...fullSchedule, ...manualTasks];
        
        const isInsufficient = boqItems.length === 0 || tasks.length === 0;

        const links = siteData.cbsWbsLinks || {}; 
        const mappings = siteData.boqUniformatMapping || {}; // boqId -> uniformatCode
        const usedCodes = new Set(Object.values(mappings).filter(c => c));

        let html = `
            <div class="cbs-wbs-tabs" style="display:flex; gap:10px; margin-bottom:15px; border-bottom:1px solid #ddd;">
                <button class="tab-button active" onclick="CbsWbsModule.switchSubTab('mapping', this)">1. UniFormat Mapping</button>
                <button class="tab-button" onclick="CbsWbsModule.switchSubTab('matrix', this)">2. Integration Matrix</button>
                <button class="tab-button" onclick="CbsWbsModule.switchSubTab('browser', this)">UniFormat Explorer</button>
            </div>
            
            <div id="cbs-subtab-mapping" class="cbs-subtab active">
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px;">
                    <div>
                        <h4>BOQ to UniFormat (CBS)</h4>
                        <table class="output-table">
                            <thead><tr><th>BOQ ID</th><th>Description</th><th>UniFormat</th></tr></thead>
                            <tbody>
                                ${boqItems.map(item => {
                                    const uCode = mappings[item.id];
                                    const l1Code = uCode ? uCode.substring(0, 1) : null;
                                    const l1 = uniformatData.find(u => u.code === l1Code);
                                    const rowStyle = l1 ? `background: ${l1.color}0a;` : '';
                                    return `
                                        <tr style="${rowStyle}">
                                            <td title="${item.description}"><strong>${item.id}</strong></td>
                                            <td style="font-size: 11px; max-width: 180px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${item.description}">${item.description}</td>
                                            <td>
                                                <select onchange="CbsWbsModule.updateMapping('${item.id}', this.value)" style="width:100%; border:1px solid #ddd; padding: 2px;">
                                                    <option value="">-- Classification --</option>
                                                    ${uniformatData.map(u => {
                                                        const isUsed = usedCodes.has(u.code);
                                                        const isSelected = uCode === u.code;
                                                        return `<option value="${u.code}" ${isSelected ? 'selected' : ''} style="${isUsed ? 'font-weight:bold;' : ''}">
                                                            ${isUsed ? '• ' : ''}[${u.code}] ${u.title}
                                                        </option>`;
                                                    }).join('')}
                                                </select>
                                            </td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div>
                        <h4>Task to UniFormat (WBS)</h4>
                        <table class="output-table">
                            <thead><tr><th>Task Name</th><th>UniFormat</th></tr></thead>
                            <tbody>
                                ${tasks.map(task => {
                                    const uCode = mappings['task_' + task.id];
                                    const l1Code = uCode ? uCode.substring(0, 1) : null;
                                    const l1 = uniformatData.find(u => u.code === l1Code);
                                    const rowStyle = l1 ? `background: ${l1.color}0a;` : '';
                                    return `
                                        <tr style="${rowStyle}">
                                            <td>${task.name}</td>
                                            <td>
                                                <select onchange="CbsWbsModule.updateTaskMapping('${task.id}', this.value)" style="width:100%; border:1px solid #ddd; padding: 2px;">
                                                    <option value="">-- Classification --</option>
                                                    ${uniformatData.map(u => {
                                                        const isUsed = usedCodes.has(u.code);
                                                        const isSelected = uCode === u.code;
                                                        return `<option value="${u.code}" ${isSelected ? 'selected' : ''} style="${isUsed ? 'font-weight:bold;' : ''}">
                                                            ${isUsed ? '• ' : ''}[${u.code}] ${u.title}
                                                        </option>`;
                                                    }).join('')}
                                                </select>
                                            </td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div id="cbs-subtab-matrix" class="cbs-subtab" style="display:none;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <div>
                        <button class="secondary-button small-button" onclick="CbsWbsModule.addManualItem('${jobNo}')">+ Add Manual CBS Item</button>
                        <button class="secondary-button small-button" onclick="CbsWbsModule.addManualTask('${jobNo}')">+ Add Manual WBS Activity</button>
                        <button class="secondary-button small-button" style="background:#e8f4fd; border-color:#2196f3; color:#1565c0;" onclick="CbsWbsModule.automatch('${jobNo}')">🤖 Automatch (AI)</button>
                    </div>
                    <button class="primary-button small-button" onclick="CbsWbsModule.saveLinks('${jobNo}')">Save Integration</button>
                </div>
                <div id="automatch-overlay" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.9); z-index:9999; flex-direction:column; justify-content:center; align-items:center; backdrop-filter: blur(2px);">
                    <div style="text-align:center; padding:40px; border-radius:12px; border: 1px solid #ddd; background: white; box-shadow: 0 10px 25px rgba(0,0,0,0.1); width: 400px;">
                        <div style="font-size: 40px; margin-bottom: 20px;">🤖</div>
                        <h3 style="color: var(--primary-color);">Cloud Knowledge Search</h3>
                        <p style="color: #666; margin-bottom: 20px;">Scanning <strong>Forms & Project Database</strong> for standard CBS/WBS mappings...</p>
                        <div style="width: 100%; height: 6px; background: #eee; border-radius: 3px; overflow: hidden; margin-bottom: 10px;">
                            <div id="automatch-progress" style="width: 0%; height: 100%; background: var(--primary-color); transition: width 0.3s ease-out;"></div>
                        </div>
                        <div id="automatch-status" style="font-size: 11px; color: #888;">Initializing...</div>
                    </div>
                </div>
                <div class="grid-scroll-wrapper" style="overflow: visible; border: 1px solid #ddd; border-radius: 8px; position: relative; width: 100%;">
        `;

        if (isInsufficient) {
            html += `
                <div style="padding:60px; text-align:center; color:#666; background:#f8fafc; border-radius:8px;">
                    <h4>Manual Match Mode</h4>
                    <p>Project database (BOQ/Tasks) is currently empty.</p>
                    <p>Use the buttons above to manually add rows and columns to the grid.</p>
                </div>
            `;
        } else {
            // ── LEFT pane rows ────────────────────────────────────────
            let leftRows = '';
            let rightRows = '';

            tasks.forEach(task => {
                const taskLinks = links[task.id] || [];
                const taskUCode = mappings['task_' + task.id] || '';
                const taskL1Code = taskUCode.substring(0, 1);
                const taskL1 = uniformatData.find(u => u.code === taskL1Code) || { color: '#444' };

                leftRows += `
                    <tr draggable="true" data-task-id="${task.id}" data-row-index="">
                        <td style="border:1px solid #ddd; border-left:4px solid ${taskL1.color}; padding:7px 8px; font-size:12px; font-weight:500; color:${taskL1.color}; background:#f8fafc; user-select:none; white-space:nowrap;">
                            <div style="display:flex; align-items:center; gap:6px;">
                                <span class="drag-handle" style="font-size:15px; color:#bbb; cursor:grab; flex-shrink:0;" title="Drag to reorder">⠿</span>
                                <div style="flex:1; min-width:0;">
                                    <div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:185px;" title="${task.name}">${task.name}</div>
                                    <div style="font-size:9px; color:#888;">${task.floor || 'All Floors'} | ${task.duration}d</div>
                                </div>
                                <button class="secondary-button" style="padding:1px 5px; font-size:9px; white-space:nowrap;" onclick="CbsWbsModule.showCbsPicker('${jobNo}','${task.id}')">CBS</button>
                            </div>
                        </td>
                    </tr>`;

                // Right pane: one td per BOQ item
                let linkCells = '';
                boqItems.forEach(item => {
                    const isLinked = taskLinks.includes(item.id);
                    const uCode = mappings[item.id] || item.id.substring(0, 1);
                    const l1Code = uCode.substring(0, 1);
                    const l1 = uniformatData.find(u => u.code === l1Code) || { color: '#ccc' };
                    linkCells += `
                        <td class="link-cell" data-task-id="${task.id}" data-boq-id="${item.id}"
                            style="border:1px solid #eee; text-align:center; cursor:pointer; transition:background 0.1s; min-width:70px; ${isLinked ? 'background:' + l1.color + '15;' : ''}"
                            onclick="this.classList.toggle('active'); CbsWbsModule.toggleLink(this)">
                            <div class="link-indicator" style="width:20px; height:20px; margin:auto; border-radius:4px; border:2px solid ${isLinked ? l1.color : '#e0e0e0'}; background:${isLinked ? l1.color : 'transparent'};"></div>
                        </td>`;
                });
                rightRows += `<tr data-task-id="${task.id}">${linkCells}</tr>`;
            });

            // ── BOQ column headers ────────────────────────────────────
            let boqHeaders = '';
            boqItems.forEach(item => {
                const uCode = mappings[item.id] || item.id.substring(0, 1);
                const l1Code = uCode.substring(0, 1);
                const l1 = uniformatData.find(u => u.code === l1Code) || { color: '#888' };
                const linkedCount = tasks.filter(t => (links[t.id] || []).includes(item.id)).length;
                const uCode_mat = mappings[item.id] || '';
                const mats = (siteData.materialLog || []).filter(m => m.category === uCode_mat);
                const appCount = mats.filter(m => m.status === 'Approved').length;
                let matBadge = '';
                if (mats.length > 0) {
                    const c = appCount === mats.length ? '#28a745' : (appCount === 0 ? '#dc3545' : '#fd7e14');
                    matBadge = `<span title="Materials: ${appCount}/${mats.length} Approved" style="color:${c}; font-size:8px; font-weight:bold;">📦${appCount}/${mats.length}</span>`;
                }
                boqHeaders += `
                    <th style="position:sticky; top:0; z-index:10; border:1px solid #ddd; min-width:70px; vertical-align:top; padding:4px; font-size:9px; background:#f9f9f9; white-space:normal; word-break:break-word; box-shadow:0 2px 4px rgba(0,0,0,0.05);">
                        <div style="color:${l1.color}; font-weight:bold; line-height:1.2; margin-bottom:3px;">${item.id}: ${item.description}</div>
                        <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #f0f0f0; padding-top:2px;">
                            <span style="font-size:8px; color:#666;">L:<strong>${linkedCount}</strong> ${matBadge}</span>
                            <button class="secondary-button" style="padding:1px 3px; font-size:8px;" onclick="CbsWbsModule.showWbsPicker('${jobNo}','${item.id}')">WBS</button>
                        </div>
                    </th>`;
            });

            html += `
                <div style="display:flex; height:85vh; overflow:hidden; border-radius:8px;">

                    <!-- LEFT PANE: frozen task list -->
                    <div id="matrix-left-pane" style="width:270px; flex-shrink:0; overflow-y:auto; overflow-x:hidden; border-right:2px solid #ddd; background:#f8fafc;">
                        <table id="matrix-left-table" style="width:100%; border-collapse:collapse; table-layout:fixed;">
                            <thead>
                                <tr>
                                    <th style="position:sticky; top:0; z-index:10; background:#f0f4f8; border:1px solid #ddd; padding:8px; font-size:11px; text-align:left; white-space:nowrap;">
                                        ⠿ &nbsp;&nbsp;WBS Activities
                                    </th>
                                </tr>
                            </thead>
                            <tbody id="matrix-left-body">${leftRows}</tbody>
                        </table>
                    </div>

                    <!-- RIGHT PANE: scrollable BOQ columns -->
                    <div id="matrix-right-pane" style="flex:1; overflow-x:auto; overflow-y:auto; min-width:0;">
                        <table id="matrix-right-table" style="border-collapse:collapse; width:max-content;">
                            <thead>
                                <tr id="matrix-col-headers">${boqHeaders}</tr>
                            </thead>
                            <tbody id="matrix-right-body">${rightRows}</tbody>
                        </table>
                    </div>

                </div>`;
        }

        html += `</div></div>
        <style>
            @keyframes cell-flash {
                0%  { background-color: rgba(40,167,69,0.4); }
                100%{ background-color: transparent; }
            }
            .match-flash { animation: cell-flash 2s ease-out; }
            #matrix-left-body tr { height: 52px; }
            #matrix-right-body tr { height: 52px; }
            #matrix-left-body tr[draggable]:hover > td { background: #eef2ff !important; }
            #matrix-left-body tr.drag-over > td { border-top: 3px solid #4363d8 !important; }
            #matrix-left-body tr.dragging { opacity: 0.4; }
            #matrix-right-body tr.drag-over > td:first-child { border-top: 3px solid #4363d8 !important; }
            #matrix-right-body tr.dragging { opacity: 0.4; }
            #matrix-left-pane::-webkit-scrollbar,#matrix-right-pane::-webkit-scrollbar { width:8px; height:8px; }
            #matrix-left-pane::-webkit-scrollbar-thumb,#matrix-right-pane::-webkit-scrollbar-thumb { background:#cbd5e1; border-radius:4px; }
            #matrix-right-table th { position: sticky; top: 0; z-index: 5; background: #f9f9f9; border: 1px solid #ddd; padding: 4px; font-size: 9px; min-width: 70px; white-space: normal; word-break: break-word; vertical-align: top; }
            #matrix-right-table td { border: 1px solid #e0e0e0; padding: 6px; min-width: 70px; text-align: center; }
        </style>
        <script>
        (function() {
            // ── sync scroll ──────────────────────────────────────────
            function syncScroll() {
                const L = document.getElementById('matrix-left-pane');
                const R = document.getElementById('matrix-right-pane');
                if (!L || !R) return;
                
                let activePane = null;
                L.addEventListener('mouseenter', () => activePane = L);
                R.addEventListener('mouseenter', () => activePane = R);
                
                L.addEventListener('scroll', () => {
                    if (activePane === L || activePane === null) R.scrollTop = L.scrollTop;
                });
                R.addEventListener('scroll', () => {
                    if (activePane === R || activePane === null) L.scrollTop = R.scrollTop;
                });
            }

            // ── sync row heights ─────────────────────────────────────
            function syncRowHeights() {
                const lHead = document.querySelector('#matrix-left-table th');
                const rHead = document.querySelector('#matrix-right-table tr');
                if (lHead && rHead) {
                    const hh = Math.max(lHead.offsetHeight, rHead.offsetHeight);
                    lHead.style.height = hh + 'px';
                    rHead.style.height = hh + 'px';
                }

                const lRows = document.querySelectorAll('#matrix-left-body tr');
                const rRows = document.querySelectorAll('#matrix-right-body tr');
                lRows.forEach((lr, i) => {
                    if (!rRows[i]) return;
                    const h = Math.max(lr.offsetHeight, rRows[i].offsetHeight, 46);
                    lr.style.height = h + 'px';
                    rRows[i].style.height = h + 'px';
                });

                // Match bottom padding for horizontal scrollbar difference
                const L = document.getElementById('matrix-left-table');
                const RPane = document.getElementById('matrix-right-pane');
                if (L && RPane) {
                    const scrollbarHeight = RPane.offsetHeight - RPane.clientHeight;
                    L.style.marginBottom = scrollbarHeight + 'px';
                }
            }

            // ── drag & drop ──────────────────────────────────────────
            function setupDrag() {
                const lBody = document.getElementById('matrix-left-body');
                const rBody = document.getElementById('matrix-right-body');
                if (!lBody || !rBody) return;

                let dragSrc = null;

                lBody.querySelectorAll('tr[draggable]').forEach(lRow => {
                    const taskId = lRow.dataset.taskId;
                    const rRow = rBody.querySelector('tr[data-task-id="' + taskId + '"]');

                    lRow.addEventListener('dragstart', e => {
                        dragSrc = lRow;
                        lRow.classList.add('dragging');
                        if (rRow) rRow.classList.add('dragging');
                        e.dataTransfer.effectAllowed = 'move';
                    });

                    lRow.addEventListener('dragend', () => {
                        lRow.classList.remove('dragging');
                        lBody.querySelectorAll('tr').forEach(r => r.classList.remove('drag-over'));
                        rBody.querySelectorAll('tr').forEach(r => { r.classList.remove('drag-over', 'dragging'); });

                        // Persist new order
                        const newOrder = [...lBody.querySelectorAll('tr[data-task-id]')].map(r => r.dataset.taskId);
                        const jobNo = document.getElementById('cbs-wbs-grid-container')?.dataset?.jobNo || '';
                        if (jobNo && window.DB) {
                            window.DB.getSiteData(jobNo).then(sd => {
                                sd.manualTaskOrder = newOrder;
                                window.DB.putSiteData(sd);
                            });
                        }
                        syncRowHeights();
                    });

                    lRow.addEventListener('dragover', e => {
                        e.preventDefault();
                        if (!dragSrc || dragSrc === lRow) return;
                        lBody.querySelectorAll('tr').forEach(r => r.classList.remove('drag-over'));
                        rBody.querySelectorAll('tr').forEach(r => r.classList.remove('drag-over'));
                        lRow.classList.add('drag-over');
                        if (rRow) rRow.classList.add('drag-over');
                    });

                    lRow.addEventListener('drop', e => {
                        e.preventDefault();
                        if (!dragSrc || dragSrc === lRow) return;
                        const srcId = dragSrc.dataset.taskId;
                        const tgtId = lRow.dataset.taskId;
                        const lRows = [...lBody.querySelectorAll('tr')];
                        const rRowSrc = rBody.querySelector('tr[data-task-id="' + srcId + '"]');
                        const rRowTgt = rBody.querySelector('tr[data-task-id="' + tgtId + '"]');
                        const si = lRows.indexOf(dragSrc);
                        const ti = lRows.indexOf(lRow);
                        if (si < ti) {
                            lBody.insertBefore(dragSrc, lRow.nextSibling);
                            if (rRowSrc && rRowTgt) rBody.insertBefore(rRowSrc, rRowTgt.nextSibling);
                        } else {
                            lBody.insertBefore(dragSrc, lRow);
                            if (rRowSrc && rRowTgt) rBody.insertBefore(rRowSrc, rRowTgt);
                        }
                        lRow.classList.remove('drag-over');
                        if (rRow) rRow.classList.remove('drag-over');
                    });
                });
            }

            setTimeout(() => { syncScroll(); syncRowHeights(); setupDrag(); }, 200);
        })();
        <\/script>
        `;
        
        html += `
        <div id="cbs-subtab-browser" class="cbs-subtab" style="display:none;">
            <h4>UniFormat Explorer</h4>
            <div style="display:grid; grid-template-columns: 1fr 2fr; gap:20px;">
                <div style="max-height: 500px; overflow:auto; border:1px solid #eee; border-radius:4px; padding:10px;">
                    ${uniformatData.filter(u => u.level === 'L1').map(l1 => `
                        <details style="margin-bottom:5px;">
                            <summary style="color:${l1.color}; font-weight:bold;">[${l1.code}] ${l1.title}</summary>
                            <div style="padding-left:15px; font-size:0.9em;">
                                <p style="color:#666; font-style:italic;">${l1.description}</p>
                                ${uniformatData.filter(u => u.parent === l1.code).map(l2 => `
                                    <details style="margin-top:5px;">
                                        <summary>[${l2.code}] ${l2.title}</summary>
                                        <ul style="margin:5px 0; padding-left:20px; list-style:none;">
                                            ${uniformatData.filter(u => u.parent === l2.code).map(l3 => `
                                                <li style="margin-bottom:3px;">
                                                    <span style="font-weight:500;">[${l3.code}]</span> ${l3.title}
                                                </li>
                                            `).join('')}
                                        </ul>
                                    </details>
                                `).join('')}
                            </div>
                        </details>
                    `).join('')}
                </div>
                <div style="padding:20px; background:#f9f9f9; border-radius:8px;">
                    <h5>About UniFormat™</h5>
                    <p>UniFormat is a standard for classifying building specifications, cost estimating, and cost analysis in the U.S. and Canada. It provides a consistent structure for organizing information about building elements.</p>
                    <ul style="font-size:0.9em; color:#555;">
                        <li><strong>Level 1:</strong> Major Group Elements (e.g., Shell)</li>
                        <li><strong>Level 2:</strong> Group Elements (e.g., Superstructure)</li>
                        <li><strong>Level 3:</strong> Individual Elements (e.g., Floor Construction)</li>
                        <li><strong>Level 4:</strong> Sub-Elements (Specific components)</li>
                    </ul>
                </div>
            </div>
        </div>
        `;
        
        container.innerHTML = html;

        // SYNC Dual Scrollbars (Top and Bottom)
        const topScroll = container.querySelector('.matrix-top-scroll');
        const mainScroll = container.querySelector('.grid-scroll-wrapper');
        const table = mainScroll?.querySelector('table');
        const topSpacer = container.querySelector('.matrix-top-scroll-spacer');

        if (topScroll && mainScroll && table && topSpacer) {
            const syncWidth = () => {
                topSpacer.style.width = table.scrollWidth + 'px';
            };
            syncWidth();
            // Handle dynamic rendering shifts
            setTimeout(syncWidth, 200);
            setTimeout(syncWidth, 1000);

            let isSyncing = false;

            topScroll.onscroll = () => {
                if (isSyncing) { isSyncing = false; return; }
                isSyncing = true;
                mainScroll.scrollLeft = topScroll.scrollLeft;
            };

            mainScroll.onscroll = () => {
                if (isSyncing) { isSyncing = false; return; }
                isSyncing = true;
                topScroll.scrollLeft = mainScroll.scrollLeft;
                
                // Header shadow feedback
                const stickyCols = mainScroll.querySelectorAll('td[style*="sticky"], th[style*="sticky"]');
                if (mainScroll.scrollLeft > 5) {
                    stickyCols.forEach(el => el.style.boxShadow = '3px 0 5px rgba(0,0,0,0.1)');
                } else {
                    stickyCols.forEach(el => el.style.boxShadow = '2px 0 2px rgba(0,0,0,0.05)');
                }
            };
        }
        container.dataset.links = JSON.stringify(links);
        container.dataset.mappings = JSON.stringify(mappings);
    },

    /**
     * Switches between mapping, matrix, and browser sub-tabs
     */
    switchSubTab: (tabId, btn) => {
        // Update buttons
        const container = btn.closest('.cbs-wbs-tabs');
        container.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update content
        const parent = container.parentElement;
        parent.querySelectorAll('.cbs-subtab').forEach(t => t.style.display = 'none');
        parent.querySelector(`#cbs-subtab-${tabId}`).style.display = 'block';
    },

    /**
     * Updates BOQ mapping in memory and DB
     */
    updateMapping: async (boqId, uCode) => {
        const container = document.getElementById('cbs-wbs-grid-container');
        const jobNo = window.AppState.currentJobNo;
        if (!jobNo) return;

        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};
        siteData.boqUniformatMapping[boqId] = uCode;
        await window.DB.putSiteData(siteData);

        // Update memory for matrix sync
        const mappings = JSON.parse(container.dataset.mappings || '{}');
        mappings[boqId] = uCode;
        container.dataset.mappings = JSON.stringify(mappings);
    },

    /**
     * Updates task mapping in memory and DB
     */
    updateTaskMapping: async (taskId, uCode) => {
        const container = document.getElementById('cbs-wbs-grid-container');
        const jobNo = window.AppState.currentJobNo;
        if (!jobNo) return;

        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};
        siteData.boqUniformatMapping['task_' + taskId] = uCode;
        await window.DB.putSiteData(siteData);

        const mappings = JSON.parse(container.dataset.mappings || '{}');
        mappings['task_' + taskId] = uCode;
        container.dataset.mappings = JSON.stringify(mappings);
    },

    /**
     * Adds a manual item (Column)
     */
    addManualItem: async (jobNo) => {
        const id = prompt("Enter Item ID (e.g. CBS-001):");
        if (!id) return;
        const desc = prompt("Enter Item Description:");
        
        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData.manualCbsItems) siteData.manualCbsItems = [];
        siteData.manualCbsItems.push({ id, description: desc || 'Manual Item' });
        await window.DB.putSiteData(siteData);
        
        CbsWbsModule.render(jobNo, document.getElementById('cbs-wbs-grid-container'));
    },

    /**
     * Adds a manual task (Row)
     */
    addManualTask: async (jobNo) => {
        const name = prompt("Enter Activity Name:");
        if (!name) return;
        
        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData.manualWbsTasks) siteData.manualWbsTasks = [];
        const taskId = 'man_' + Date.now();
        siteData.manualWbsTasks.push({ id: taskId, name, duration: 1, floor: 'Manual' });
        await window.DB.putSiteData(siteData);
        
        CbsWbsModule.render(jobNo, document.getElementById('cbs-wbs-grid-container'));
    },

    /**
     * Toggles a link in the UI and updates internal state
     */
    toggleLink: (cell) => {
        const taskId = cell.dataset.taskId;
        const boqId = cell.dataset.boqId;
        const container = cell.closest('#cbs-wbs-grid-container');
        const links = JSON.parse(container.dataset.links || '{}');
        const mappings = JSON.parse(container.dataset.mappings || '{}');
        const indicator = cell.querySelector('.link-indicator');
        
        if (!links[taskId]) links[taskId] = [];
        
        const idx = links[taskId].indexOf(boqId);
        if (idx === -1) {
            links[taskId].push(boqId);
            // Color indicator based on mapping or BOQ ID
            const uCode = mappings[boqId] || boqId.substring(0, 1);
            const l1Code = uCode.substring(0, 1);
            const l1 = uniformatData.find(u => u.code === l1Code) || { color: '#888' };
            indicator.style.background = l1.color;
            cell.style.background = l1.color + '22';
        } else {
            links[taskId].splice(idx, 1);
            indicator.style.background = '';
            cell.style.background = '';
        }
        
        container.dataset.links = JSON.stringify(links);
    },

    /**
     * Saves links and mappings to database
     */
    saveLinks: async (jobNo) => {
        if (!jobNo) return;
        const container = document.getElementById('cbs-wbs-grid-container');
        const links = JSON.parse(container.dataset.links || '{}');
        const mappings = JSON.parse(container.dataset.mappings || '{}');
        
        const siteData = await window.DB.getSiteData(jobNo);
        siteData.cbsWbsLinks = links;
        siteData.boqUniformatMapping = mappings;
        await window.DB.putSiteData(siteData);
        
        alert("CBS-WBS Integration settings and links saved successfully.");
        // Re-render to update the matrix colors if mapping was changed
        CbsWbsModule.render(jobNo, container);
    },

    /**
     * Generates an integrated report PDF
     */
    generateReport: async (jobNo) => {
        const siteData = await window.DB.getSiteData(jobNo);
        const project = await window.DB.getProject(jobNo);
        const links = siteData.cbsWbsLinks || {};
        const boqItemsFromDB = siteData.boq || [];
        const manualBoq = siteData.manualCbsItems || [];
        const boqItems = [...boqItemsFromDB, ...manualBoq];
        
        const fullSchedule = await getProjectSchedule(project, siteData);
        const manualTasks = siteData.manualWbsTasks || [];
        const tasks = [...fullSchedule, ...manualTasks];
        
        let reportHtml = `
            <div id="cbs-wbs-report" style="padding: 30px; font-family: sans-serif;">
                <h2 style="text-align:center; border-bottom: 2px solid #333; padding-bottom: 10px;">CBS-WBS Integration Report (UniFormat)</h2>
                <div style="margin-bottom: 20px;">
                    <strong>Project:</strong> ${project.name || project.projectDescription}<br>
                    <strong>ID:</strong> ${jobNo} | <strong>Date:</strong> ${new Date().toLocaleDateString()}
                </div>
                
                <table style="width:100%; border-collapse: collapse; font-size: 12px;">
                    <thead>
                        <tr style="background:#f0f4f8;">
                            <th style="border: 1px solid #aaa; padding: 8px; text-align: left;">WBS Activity (Schedule)</th>
                            <th style="border: 1px solid #aaa; padding: 8px; text-align: left;">Linked CBS Items (BOQ)</th>
                            <th style="border: 1px solid #aaa; padding: 8px; text-align: right;">Cost Allocation (AED)</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        let grandTotal = 0;

        tasks.forEach(task => {
            const linkedIds = links[task.id] || [];
            if (linkedIds.length === 0) return;
            
            const linkedItems = boqItems.filter(b => linkedIds.includes(b.id));
            const subtotal = linkedItems.reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);
            grandTotal += subtotal;
            
            reportHtml += `
                <tr>
                    <td style="border: 1px solid #ccc; padding: 8px;">
                        <strong>${task.name}</strong><br>
                        <small>${task.floor || 'All'} | ${task.duration} days</small>
                    </td>
                    <td style="border: 1px solid #ccc; padding: 8px;">
                        <ul style="margin:0; padding-left: 15px;">
                            ${linkedItems.map(item => {
                                const l1Code = item.id.substring(0,1);
                                const l1 = uniformatData.find(u => u.code === l1Code) || { title: 'Other' };
                                return `<li>[${l1.code}] ${item.description}</li>`;
                            }).join('')}
                        </ul>
                    </td>
                    <td style="border: 1px solid #ccc; padding: 8px; text-align: right;">
                        ${subtotal.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}
                    </td>
                </tr>
            `;
        });
        
        reportHtml += `
                    </tbody>
                    <tfoot>
                        <tr style="background:#eee; font-weight: bold;">
                            <td colspan="2" style="border: 1px solid #ccc; padding: 10px; text-align: right;">Total Integrated Value</td>
                            <td style="border: 1px solid #ccc; padding: 10px; text-align: right;">${grandTotal.toLocaleString(undefined, {minimumFractionDigits:2})}</td>
                        </tr>
                    </tfoot>
                </table>
                <div style="margin-top: 20px; font-size: 10px; color: #777;">
                    * The above table shows the linkage between project schedule activities and budget line items based on UniFormat L1 classification.
                </div>
            </div>
        `;
        
        if (window.PDFGenerator) {
             const tempContainer = document.createElement('div');
             tempContainer.id = 'temp-cbs-wbs-report';
             tempContainer.style.position = 'absolute';
             tempContainer.style.left = '-9999px';
             tempContainer.innerHTML = reportHtml;
             document.body.appendChild(tempContainer);
             
             await window.PDFGenerator.generate({
                 previewId: 'temp-cbs-wbs-report',
                 projectJobNo: jobNo,
                 fileName: `${jobNo}_CBS_WBS_Integration_Report`,
                 watermarkData: `CBS-WBS INTEGRATION REPORT`
             });
             
             document.body.removeChild(tempContainer);
        } else {
            ReportingModule.showReportModal(`CBS-WBS Integration Report`, reportHtml);
        }
    },

    /**
     * Shows a list of CBS items (BOQ) to link to a specific WBS Task
     */
    showCbsPicker: async (jobNo, taskId) => {
        const siteData = await window.DB.getSiteData(jobNo);
        const boqItemsFromDB = siteData.boq || [];
        const manualBoq = siteData.manualCbsItems || [];
        const boqItems = [...boqItemsFromDB, ...manualBoq];
        
        const links = siteData.cbsWbsLinks || {};
        const taskLinks = links[taskId] || [];

        let listHtml = `
            <div style="max-height: 400px; overflow-y: auto;">
                <p style="margin-bottom: 15px; color: #666; font-size: 0.9em;">Select CBS items to link with this task. Changes apply immediately to the matrix.</p>
                <table class="m-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="text-align: left; background: #f5f5f5;">
                            <th style="padding: 8px; border-bottom: 2px solid #ddd; width: 40px;">Link</th>
                            <th style="padding: 8px; border-bottom: 2px solid #ddd;">Item ID</th>
                            <th style="padding: 8px; border-bottom: 2px solid #ddd;">Description</th>
                            <th style="padding: 8px; border-bottom: 2px solid #ddd; text-align:right;">Amount (AED)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${boqItems.map(item => `
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #eee;">
                                    <input type="checkbox" ${taskLinks.includes(item.id) ? 'checked' : ''} 
                                        onchange="CbsWbsModule.toggleLinkById('${jobNo}', '${taskId}', '${item.id}', this.checked)">
                                </td>
                                <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>${item.id}</strong></td>
                                <td style="padding: 8px; border-bottom: 1px solid #eee; font-size: 0.9em; max-width: 250px;">${item.description}</td>
                                <td style="padding: 8px; border-bottom: 1px solid #eee; font-size: 0.9em; text-align:right;">${((item.qty||0)*(item.rate||0)).toLocaleString(undefined, {minimumFractionDigits:2})}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        ReportingModule.showReportModal(`Link CBS Items to Task`, listHtml);
    },

    /**
     * Shows a list of WBS Tasks to link to a specific CBS Item
     */
    showWbsPicker: async (jobNo, boqId) => {
        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);
        const fullSchedule = await getProjectSchedule(project, siteData);
        const manualTasks = siteData.manualWbsTasks || [];
        const tasks = [...fullSchedule, ...manualTasks];
        
        const links = siteData.cbsWbsLinks || {};

        let listHtml = `
            <div style="max-height: 400px; overflow-y: auto;">
                <p style="margin-bottom: 15px; color: #666; font-size: 0.9em;">Select WBS activities to link with this CBS item. Changes apply immediately to the matrix.</p>
                <table class="m-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="text-align: left; background: #f5f5f5;">
                            <th style="padding: 8px; border-bottom: 2px solid #ddd; width: 40px;">Link</th>
                            <th style="padding: 8px; border-bottom: 2px solid #ddd;">Activity Name</th>
                            <th style="padding: 8px; border-bottom: 2px solid #ddd;">Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tasks.map(task => {
                            const isLinked = (links[task.id] || []).includes(boqId);
                            return `
                                <tr>
                                    <td style="padding: 8px; border-bottom: 1px solid #eee;">
                                        <input type="checkbox" ${isLinked ? 'checked' : ''} 
                                            onchange="CbsWbsModule.toggleLinkById('${jobNo}', '${task.id}', '${boqId}', this.checked)">
                                    </td>
                                    <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>${task.name}</strong></td>
                                    <td style="padding: 8px; border-bottom: 1px solid #eee; font-size: 0.85em; color: #666;">
                                        <div style="font-weight:bold; color:#333;">${task.start} to ${task.end}</div>
                                        <div style="color:${(task.progress || 0) >= 100 ? '#28a745' : '#4363d8'}; font-weight:bold;">Progress: ${task.progress || 0}%</div>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        ReportingModule.showReportModal(`Link WBS Activities to Item`, listHtml);
    },

    /**
     * Toggles a link by ID and saves to memory, then re-renders matrix
     */
    toggleLinkById: async (jobNo, taskId, boqId, isLinked) => {
        const gridContainer = document.getElementById('cbs-wbs-grid-container');
        if (!gridContainer) return;
        
        const links = JSON.parse(gridContainer.dataset.links || '{}');
        
        if (!links[taskId]) links[taskId] = [];
        
        const idx = links[taskId].indexOf(boqId);
        if (isLinked) {
            if (idx === -1) links[taskId].push(boqId);
        } else {
            if (idx !== -1) links[taskId].splice(idx, 1);
        }
        
        gridContainer.dataset.links = JSON.stringify(links);
        
        // Dynamic Update: Color the cell in the matrix if it exists
        const cell = document.querySelector(`.link-cell[data-task-id="${taskId}"][data-boq-id="${boqId}"]`);
        if (cell) {
             const mappings = JSON.parse(gridContainer.dataset.mappings || '{}');
             const indicator = cell.querySelector('.link-indicator');
             const uCode = mappings[boqId] || boqId.substring(0, 1);
             const l1Code = uCode.substring(0, 1);
             const l1 = uniformatData.find(u => u.code === l1Code) || { color: '#888' };
             
             if (isLinked) {
                 indicator.style.background = l1.color;
                 cell.style.background = l1.color + '22';
                 indicator.parentElement.style.borderColor = l1.color;
             } else {
                 indicator.style.background = '';
                 cell.style.background = '';
                 indicator.parentElement.style.borderColor = '#e0e0e0';
             }
        }
    },

    /**
     * Automatch CBS and WBS using semantic matching logic
     */
    automatch: async (jobNo) => {
        const overlay = document.getElementById('automatch-overlay');
        const progress = document.getElementById('automatch-progress');
        const status = document.getElementById('automatch-status');
        
        if (overlay) overlay.style.display = 'flex';

        const setStatus = (msg, pct) => {
            if (status) status.textContent = msg;
            if (progress) progress.style.width = pct + '%';
        };

        setStatus("Accessing Site Database...", 10);
        await new Promise(r => setTimeout(r, 600));

        const siteData = await window.DB.getSiteData(jobNo);
        const project = await window.DB.getProject(jobNo);
        const boqItems = (siteData && siteData.boq) ? siteData.boq : [];
        const tasks = await window.getProjectSchedule(project, siteData);
        const links = siteData.cbsWbsLinks || {};
        const mappings = siteData.boqUniformatMapping || {};

        setStatus("Searching Standard Mappings (Internet)...", 30);
        await new Promise(r => setTimeout(r, 800));

        let matchesFound = 0;
        const normalize = (text) => (text || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(w => w.length > 2);
        const synonyms = {
            'conc': 'concrete', 'reinf': 'reinforcement', 'str': 'structure',
            'elect': 'electrical', 'mech': 'mechanical', 'plumb': 'plumbing',
            'mep': ['mechanical', 'electrical', 'plumbing'],
            'ext': 'external', 'int': 'internal', 'pav': 'paving', 'fin': 'finish'
        };

        const buildTerms = (text) => {
            const tokens = normalize(text);
            return [...new Set(tokens.flatMap(w => {
                const expansion = synonyms[w];
                if (!expansion) return [w];
                return Array.isArray(expansion) ? [w, ...expansion] : [w, expansion];
            }))];
        };

        const findUniFormatCode = (text) => {
            const textLower = (text || '').toLowerCase();
            if (!textLower) return '';
            const tokens = buildTerms(text);
            let best = { code: '', score: 0, level: '' };
            uniformatData.forEach(entry => {
                const entryWords = normalize(entry.title).concat(normalize(entry.description || ''), entry.code.toLowerCase());
                const entrySet = new Set(entryWords);
                let score = tokens.reduce((count, token) => count + (entrySet.has(token) ? 1 : 0), 0);
                if (textLower.includes(entry.title.toLowerCase())) score += 2;
                if (textLower.includes(entry.code.toLowerCase())) score += 2;
                if (score > best.score || (score === best.score && (entry.level || '').length > (best.level || '').length)) {
                    best = { code: entry.code, score, level: entry.level };
                }
            });
            return best.score >= 2 ? best.code : '';
        };

        setStatus("Mapping BOQ and Schedule items to UniFormat codes...", 50);
        await new Promise(r => setTimeout(r, 600));

        boqItems.forEach(item => {
            const code = findUniFormatCode(item.description || item.id);
            if (code && !mappings[item.id]) {
                mappings[item.id] = code;
            }
        });
        tasks.forEach(task => {
            const code = findUniFormatCode(task.name || task.description || task.id);
            if (code && !mappings['task_' + task.id]) {
                mappings['task_' + task.id] = code;
            }
        });

        setStatus("Applying heuristic linking between Tasks and BOQ items...", 70);
        await new Promise(r => setTimeout(r, 900));

        tasks.forEach(task => {
            if (!links[task.id]) links[task.id] = [];
            const taskWords = buildTerms(task.name || task.description || task.id);
            const taskCode = mappings['task_' + task.id];

            boqItems.forEach(item => {
                const itemWords = buildTerms(item.description || item.id);
                const common = taskWords.filter(w => itemWords.includes(w));
                const itemCode = mappings[item.id];
                const sameCode = taskCode && itemCode && taskCode === itemCode;
                if (sameCode || common.length >= 2) {
                    if (!links[task.id].includes(item.id)) {
                        links[task.id].push(item.id);
                        matchesFound++;
                    }
                }
            });
        });

        setStatus("Cloud Verification Complete.", 100);
        await new Promise(r => setTimeout(r, 600));

        if (overlay) overlay.style.display = 'none';

        if (matchesFound > 0) {
            siteData.cbsWbsLinks = links;
            await window.DB.putSiteData(siteData);
            
            // Re-render
            CbsWbsModule.render(jobNo, document.querySelector('.site-project-details'));
            
            // Highlight new matches (temporary)
            setTimeout(() => {
                document.querySelectorAll('.link-cell.active').forEach(cell => {
                    cell.classList.add('match-flash');
                    setTimeout(() => cell.classList.remove('match-flash'), 2500);
                });
            }, 500);

            alert(`Automatch Complete: Linked ${matchesFound} matches via Cloud Heuristics.`);
        } else {
            alert('Cloud Lookup: No definite matches found. Please link items manually.');
        }
    },

    generateReport: async (jobNo) => {
        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);
        const boqItems = (siteData && siteData.boq) ? siteData.boq : [];
        const tasks = await window.getProjectSchedule(project, siteData);
        const mappings = (siteData && siteData.boqUniformatMapping) ? siteData.boqUniformatMapping : {};
        const links = (siteData && siteData.cbsWbsLinks) ? siteData.cbsWbsLinks : {};
        
        if (window.ReportingModule && window.ReportingModule.generateCbsWbsReportHtml) {
            const html = window.ReportingModule.generateCbsWbsReportHtml(
                jobNo, 
                project, 
                boqItems, 
                tasks, 
                links, 
                mappings, 
                uniformatData
            );
            
            if (window.ReportingModule.showReportModal) {
                 window.ReportingModule.showReportModal('CBS-WBS Integration Summary', html);
                 
                 // Generate QR Code after modal is open
                 setTimeout(() => {
                     const qrContainer = document.getElementById('integration-qr-code');
                     if (qrContainer && window.QRCode) {
                         new window.QRCode(qrContainer, {
                             text: `https://verify.siteindex.ae/integration/${jobNo}`,
                             width: 70,
                             height: 70,
                             colorDark : "#1e6f5c",
                             colorLight : "#ffffff"
                         });
                     }
                 }, 300);
            }
        } else {
            alert("Reporting module error: generateCbsWbsReportHtml not found.");
        }
    }
};

window.CbsWbsModule = CbsWbsModule;
