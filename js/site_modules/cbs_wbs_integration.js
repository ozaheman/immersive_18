import { ReportingModule } from '../site_modules/reporting_module.js';
import { getProjectSchedule } from '../site_modules/schedule_module.js';
import { UniFormatDB } from '../uniformat_database.js';
import { UniFormatDropdownUtil } from './uniformat_dropdown_util.js';
import { BimDesignerModule } from './bim_designer_module.js';

/**
 * CBS <-> WBS Integration Module (UniFormat)
 * Handles the linking between Cost Breakdown Structure (BOQ) and Work Breakdown Structure (Schedule).
 */

export const CbsWbsModule = {
    init: (domElements, context) => {
        const { saveBtn, printBtn } = domElements;
        if (saveBtn) {
            saveBtn.onclick = () => CbsWbsModule.saveLinks(context.getState().currentJobNo);
        }
        if (printBtn) {
            printBtn.onclick = () => CbsWbsModule.generateReport(context.getState().currentJobNo);
        }
        const tokeniseBtn = document.getElementById('tokenise-matching-btn');
        if (tokeniseBtn) {
            tokeniseBtn.onclick = async () => {
                const { AlLatent } = await import('./al_latent.js');
                AlLatent.runTokeniseMatching(context.getState().currentJobNo);
            };
        }
    },

    /**
     * Renders the UI with sub-tabs for Mapping and Matrix
     */
    render: async (jobNo, container) => {
        if (!jobNo || !container) return;

        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo) || { jobNo, boq: [], cbsWbsLinks: {}, boqUniformatMapping: {} };
        
        const boqItemsFromDB = siteData.boq || [];
        const manualBoq = siteData.manualCbsItems || [];
        const boqItems = [...boqItemsFromDB, ...manualBoq];
        
        const fullSchedule = await getProjectSchedule(project, siteData);
        const manualTasks = siteData.manualWbsTasks || [];
        const tasks = [...fullSchedule, ...manualTasks];
        
        const bimCodes = BimDesignerModule.getBimCodes();
        
        const isInsufficient = boqItems.length === 0 || tasks.length === 0;

        const links = siteData.cbsWbsLinks || {}; 
        const mappings = siteData.boqUniformatMapping || {}; // boqId -> uniformatCode
        const uniformatData = UniFormatDB.data; 
        const usedCodes = new Set(Object.values(mappings).filter(c => c));

        let html = `
            <style>
                .u-explorer-item.hidden { display: none; }
                .u-explorer-match { background: #fef08a; padding: 0 2px; border-radius: 2px; }
                .search-hidden { display: none !important; }
                .search-highlight { background: rgba(139, 92, 246, 0.1) !important; border-left: 4px solid #8b5cf6 !important; }
                #cbs-power-search:focus { outline: none; border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.2); }
                .bulk-bar { display: none; background: #eff6ff; border: 1px solid #bfdbfe; padding: 10px 15px; border-radius: 8px; margin-bottom: 15px; align-items: center; gap: 15px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
                .bulk-bar.active { display: flex; animation: slideIn 0.3s ease-out; }
                @keyframes slideIn { from { transform: translateY(-10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
            </style>
            <div id="cbs-wbs-grid-container" data-job-no="${jobNo}">
            
            <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:15px; border-bottom:1px solid #ddd; padding-bottom:5px;">
                <div class="cbs-wbs-tabs" style="display:flex; gap:10px; border:none; margin-bottom:0;">
                    <button class="tab-button active" onclick="CbsWbsModule.switchSubTab('mapping', this)">1. UniFormat Mapping</button>
                    <button class="tab-button" onclick="CbsWbsModule.switchSubTab('matrix', this)">2. Integration Matrix</button>
                    <button class="tab-button" onclick="CbsWbsModule.switchSubTab('browser', this)">UniFormat Explorer</button>
                </div>
                <div style="position:relative; width: 320px; margin-bottom: 5px;">
                    <input type="text" id="cbs-power-search" placeholder="Power Search (BOQ, Tasks, Code)..." 
                           style="width:100%; padding:8px 12px 8px 32px; border:2px solid #e2e8f0; border-radius:10px; font-size:0.85em; transition: all 0.2s;"
                           oninput="CbsWbsModule.handlePowerSearch(this.value)">
                    <span style="position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#8b5cf6; font-size: 14px;">⚡</span>
                </div>
            </div>
            
            <div id="cbs-uniformat-filter-bar" style="margin-bottom:10px; display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
                <span style="font-size:0.8em; font-weight:600; color:#64748b; white-space:nowrap;">Filter by UniFormat:</span>
                <button class="uni-filter-chip active" data-code="" onclick="CbsWbsModule.filterByUniformat('', this)" style="padding:3px 10px; font-size:0.75em; border-radius:12px; border:1px solid #cbd5e1; background:#f1f5f9; cursor:pointer;">All</button>
                ${uniformatData.filter(u => u.level === 'L1').map(u => `
                    <button class="uni-filter-chip" data-code="${u.code}" onclick="CbsWbsModule.filterByUniformat('${u.code}', this)"
                        style="padding:3px 10px; font-size:0.75em; border-radius:12px; border:1px solid ${u.color}44; background:${u.color}12; color:${u.color}; cursor:pointer; font-weight:600;">
                        [${u.code}] ${u.title}
                    </button>`).join('')}
                <button style="padding:3px 10px; font-size:0.75em; border-radius:12px; border:1px solid #8b5cf6; background:#f5f3ff; color:#6d28d9; cursor:pointer; font-weight:600; margin-left:auto;" onclick="CbsWbsModule.showMappingReviewPanel('${jobNo}')">📋 Review Mappings</button>
            </div>
            <div id="cbs-subtab-mapping" class="cbs-subtab active">
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px;">
                    <div style="grid-column: span 2; display: flex; justify-content: space-between; align-items: center; background: #f8fafc; padding: 10px; border-radius: 8px; margin-bottom: 10px; border: 1px solid #e2e8f0;">
                        <span style="font-size: 0.9em; color: #64748b;">🧠 <strong>Latent Intelligence:</strong> Cloud-sync your mappings across projects.</span>
                        <div style="display:flex; align-items:center; gap:15px;">
                            <div style="display:flex; align-items:center; gap:8px; background: white; padding: 4px 10px; border-radius: 6px; border: 1px solid #cbd5e1;">
                                <label style="font-size:0.75rem; font-weight:600; color:#475569;">Confidence: <span id="mapping-threshold-val">70</span>%</label>
                                <input type="range" id="mapping-threshold-slider" min="10" max="95" value="70" style="width:100px; height:4px; cursor:pointer;" oninput="document.getElementById('mapping-threshold-val').textContent = this.value">
                            </div>
                            <button class="secondary-button" style="background:#f5f3ff; border-color:#8b5cf6; color:#6d28d9; font-weight: bold;" onclick="CbsWbsModule.handleAIMapping('${jobNo}')">🤖 AI Mapping (Latent)</button>
                        </div>
                    </div>

                    <div id="bulk-mapping-bar" class="bulk-bar" style="grid-column: span 2;">
                        <div style="flex: 1; font-weight: 600; color: #1e40af; font-size: 0.9em;">
                            ⚡ <span id="bulk-select-count">0</span> items selected
                        </div>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div id="bulk-uniformat-dropdown-container" style="width: 250px;"></div>
                            <button class="primary-button small-button" onclick="CbsWbsModule.applyBulkMapping()">Apply Bulk</button>
                            <button class="secondary-button small-button" style="background:#fff; border-color:#8b5cf6; color:#6d28d9;" onclick="CbsWbsModule.propagateWithAI()">🤖 AI Propagate</button>
                            <button class="secondary-button small-button" style="background:white; color: #64748b; border-color: #cbd5e1;" onclick="CbsWbsModule.clearSelection()">Cancel</button>
                        </div>
                    </div>
                    <div>
                        <h4>BOQ to UniFormat (CBS)</h4>
                        <table class="output-table">
                            <thead><tr>
                                <th style="width:30px;"><input type="checkbox" onchange="CbsWbsModule.toggleAll('boq', this.checked)"></th>
                                <th>BOQ ID</th><th>Description</th><th>UniFormat</th>
                            </tr></thead>
                            <tbody>
                                ${boqItems.map(item => {
                                    const uCode = mappings[item.id];
                                    const l1Code = uCode ? uCode.substring(0, 1) : null;
                                    const l1 = uniformatData.find(u => u.code === l1Code);
                                    const rowStyle = l1 ? `background: ${l1.color}0a;` : '';
                                    return `
                                        <tr style="${rowStyle}">
                                            <td style="text-align:center;"><input type="checkbox" class="boq-checkbox" data-id="${item.id}" data-type="boq" onchange="CbsWbsModule.updateSelection()"></td>
                                            <td title="${item.description}"><strong>${item.id}</strong></td>
                                            <td style="font-size: 11px; max-width: 180px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${item.description}">${item.description}</td>
                                            <td class="boq-uni-cell" data-id="${item.id}">
                                                <div class="boq-uniformat-dropdown-container"></div>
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
                            <thead><tr>
                                <th style="width:30px;"><input type="checkbox" onchange="CbsWbsModule.toggleAll('task', this.checked)"></th>
                                <th>Task Name</th><th>UniFormat</th>
                            </tr></thead>
                            <tbody>
                                ${tasks.map(task => {
                                    const uCode = mappings['task_' + task.id];
                                    const l1Code = uCode ? uCode.substring(0, 1) : null;
                                    const l1 = uniformatData.find(u => u.code === l1Code);
                                    const rowStyle = l1 ? `background: ${l1.color}0a;` : '';
                                    return `
                                        <tr style="${rowStyle}">
                                            <td style="text-align:center;"><input type="checkbox" class="task-checkbox" data-id="${task.id}" data-type="task" onchange="CbsWbsModule.updateSelection()"></td>
                                            <td>${task.name}</td>
                                            <td class="task-uni-cell" data-id="${task.id}">
                                                <div class="task-uniformat-dropdown-container"></div>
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
                        <button class="secondary-button small-button" style="background:#f0fdf4; border-color:#22c55e; color:#15803d;" onclick="CbsWbsModule.importCodesFromLinks('${jobNo}')">🔗 Import From Links</button>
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
                <div class="grid-scroll-wrapper" style="border: 1px solid #ddd; border-radius: 8px; position: relative; width: 100%; background: #fefefe;">
                    <!-- Top Scrollbar Sync Layer -->
                    <div class="matrix-top-scroll" style="overflow-x: auto; overflow-y: hidden; margin-left: 270px; border-bottom: 1px solid #eee; background: #fafafa;">
                        <div class="matrix-top-scroll-spacer" style="height: 1px;"></div>
                    </div>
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
            // ── Merged Table rows ────────────────────────────────────────
            let mergedRows = '';

            // Map of boqId -> accumulated progress sum and count for average calculation
            const boqProgressMap = {};
            boqItems.forEach(item => boqProgressMap[item.id] = { sum: 0, count: 0 });

            tasks.forEach(task => {
                let rawLinks = links[task.id];
                const taskLinks = Array.isArray(rawLinks) ? rawLinks : (rawLinks ? [rawLinks] : []);
                const taskProgress = task.progress || 0;
                
                // Calculate task's linked value
                const linkedBoqItems = boqItems.filter(item => taskLinks.includes(item.id));
                const totalLinkedValue = linkedBoqItems.reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);
                const taskWorkDone = totalLinkedValue * (taskProgress / 100);

                // For item-level work done calculation
                taskLinks.forEach(bid => {
                    if (boqProgressMap[bid]) {
                        boqProgressMap[bid].sum += taskProgress;
                        boqProgressMap[bid].count++;
                    }
                });

                const taskUCode = mappings['task_' + task.id] || '';
                const taskL1Code = taskUCode.substring(0, 1);
                const taskL1 = uniformatData.find(u => u.code === taskL1Code) || { color: '#444' };

                let taskCell = `
                        <td style="position:sticky; left:0; z-index:20; border:1px solid #ddd; border-right:2px solid #ddd; border-left:4px solid ${taskL1.color}; padding:7px 8px; font-size:12px; font-weight:500; color:${taskL1.color}; background:#f8fafc; user-select:none; white-space:nowrap; max-width: 270px; overflow: hidden; box-shadow: 2px 0 4px rgba(0,0,0,0.05);">
                            <div style="display:flex; align-items:center; gap:6px;">
                                <span class="drag-handle" style="font-size:15px; color:#bbb; cursor:grab; flex-shrink:0;" title="Drag to reorder">⠿</span>
                                <div style="flex:1; min-width:0;">
                                    <div class="searchable-text" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:185px;" title="${task.name}">${task.name}</div>
                                    <div style="font-size:9px; color:#888;">${task.floor || 'All Floors'} | ${task.duration}d | <strong>${taskProgress}%</strong></div>
                                    <div style="font-size:9px; color:#28a745; font-weight:bold;">Done: ${taskWorkDone.toLocaleString(undefined, {maximumFractionDigits:0})} AED</div>
                                </div>
                                <button class="secondary-button" style="padding:1px 5px; font-size:9px; white-space:nowrap;" onclick="CbsWbsModule.showCbsPicker('${jobNo}','${task.id}')">CBS</button>
                            </div>
                        </td>`;

                let linkCells = '';
                boqItems.forEach(item => {
                    const isLinked = taskLinks.includes(item.id);
                    const uCode = mappings[item.id] || item.id.substring(0, 1);
                    const l1Code = uCode.substring(0, 1);
                    const l1 = uniformatData.find(u => u.code === l1Code) || { color: '#ccc' };
                    linkCells += `
                        <td class="link-cell" data-task-id="${task.id}" data-boq-id="${item.id}"
                            style="border:1px solid #eee; text-align:center; cursor:pointer; transition:background 0.1s; min-width:60px; ${isLinked ? 'background:' + l1.color + '15;' : ''}"
                            onclick="this.classList.toggle('active'); CbsWbsModule.toggleLink(this)">
                            <div class="link-indicator" style="width:20px; height:20px; margin:auto; border-radius:4px; border:2px solid ${isLinked ? l1.color : '#e0e0e0'}; background:${isLinked ? l1.color : 'transparent'};"></div>
                        </td>`;
                });
                mergedRows += `<tr draggable="true" data-task-id="${task.id}" class="matrix-task-row">${taskCell}${linkCells}</tr>`;
            });

            // ── BOQ column headers ────────────────────────────────────
            let boqHeaders = '';
            boqItems.forEach(item => {
                const uCode = mappings[item.id] || item.id.substring(0, 1);
                const l1Code = uCode.substring(0, 1);
                const l1 = uniformatData.find(u => u.code === l1Code) || { color: '#888' };
                const linkedCount = tasks.filter(t => {
                    let r = links[t.id];
                    return (Array.isArray(r) ? r : (r ? [r] : [])).includes(item.id);
                }).length;
                const uCode_mat = mappings[item.id] || '';
                const mats = (siteData.materialLog || []).filter(m => m.category === uCode_mat);
                const appCount = mats.filter(m => m.status === 'Approved').length;
                let matBadge = '';
                if (mats.length > 0) {
                    const c = appCount === mats.length ? '#28a745' : (appCount === 0 ? '#dc3545' : '#fd7e14');
                    matBadge = `<span title="Materials: ${appCount}/${mats.length} Approved" style="color:${c}; font-size:8px; font-weight:bold;">📦${appCount}/${mats.length}</span>`;
                }
                const avgProgress = boqProgressMap[item.id]?.count > 0 ? (boqProgressMap[item.id].sum / boqProgressMap[item.id].count) : 0;
                const itemTotalValue = (item.qty || 0) * (item.rate || 0);
                const itemWorkDone = itemTotalValue * (avgProgress / 100);

                boqHeaders += `
                    <th style="position:sticky; top:0; z-index:10; border:1px solid #ddd; min-width:60px; max-width:140px; vertical-align:top; padding:4px; font-size:9px; background:#fff; white-space:normal; word-break:break-word; box-shadow:0 2px 4px rgba(0,0,0,0.05);">
                        <div style="color:${l1.color}; font-weight:bold; line-height:1.2; margin-bottom:3px;">${item.id}: ${item.description}</div>
                        <div style="font-size:8px; color:#444; margin-bottom:2px;">Val: ${itemTotalValue.toLocaleString(undefined, {maximumFractionDigits:0})}</div>
                        <div style="font-size:8px; color:#1e6f5c; font-weight:bold; margin-bottom:2px;">Done: ${itemWorkDone.toLocaleString(undefined, {maximumFractionDigits:0})} (${avgProgress.toFixed(0)}%)</div>
                        <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #f0f0f0; padding-top:2px;">
                            <span style="font-size:8px; color:#666;">L:<strong>${linkedCount}</strong> ${matBadge}</span>
                            <button class="secondary-button" style="padding:1px 3px; font-size:8px;" onclick="CbsWbsModule.showWbsPicker('${jobNo}','${item.id}')">WBS</button>
                        </div>
                    </th>`;
            });

            html += `
                <div id="matrix-merged-pane" style="display:block; height:80vh; overflow:auto; background: #fff; position: relative;">
                    <table id="matrix-merged-table" style="border-collapse:collapse; width:100%;">
                        <thead>
                            <tr id="matrix-col-headers" style="height: 110px;">
                                <th style="position:sticky; top:0; left:0; z-index:30; background:#f0f4f8; border-bottom:2px solid #ddd; border-right:2px solid #ddd; padding:8px; font-size:11px; text-align:left; white-space:nowrap; box-shadow: 2px 2px 4px rgba(0,0,0,0.05); min-width: 270px; max-width: 270px;">
                                    ⠿ &nbsp;&nbsp;WBS Activities
                                </th>
                                ${boqHeaders}
                            </tr>
                        </thead>
                        <tbody id="matrix-merged-body">${mergedRows}</tbody>
                    </table>
                </div>`;
        }

        html += `</div></div>
        <style>
            @keyframes cell-flash {
                0%  { background-color: rgba(40,167,69,0.4); }
                100%{ background-color: transparent; }
            }
            .match-flash { animation: cell-flash 2s ease-out; }
            #matrix-merged-body tr { height: 52px; }
            #matrix-merged-body tr[draggable]:hover > td { background: #eef2ff !important; }
            #matrix-merged-body tr.drag-over > td { border-top: 3px solid #4363d8 !important; }
            #matrix-merged-body tr.drag-over > td:first-child { border-top: 3px solid #4363d8 !important; }
            #matrix-merged-body tr.dragging { opacity: 0.4; }
            #matrix-merged-pane::-webkit-scrollbar { width:8px; height:8px; }
            #matrix-merged-pane::-webkit-scrollbar-thumb { background:#cbd5e1; border-radius:4px; }
        </style>
        <script>
        (function() {
            // ── sync scroll ──────────────────────────────────────────
            function syncScroll() {
                const mainScroll = document.getElementById('matrix-merged-pane');
                const topScroll = document.querySelector('.matrix-top-scroll');
                if (!mainScroll) return;

                // Horizontal Sync with Top Scrollbar
                if (topScroll) {
                    topScroll.addEventListener('scroll', () => {
                        if (mainScroll.scrollLeft !== topScroll.scrollLeft) mainScroll.scrollLeft = topScroll.scrollLeft;
                    });
                    mainScroll.addEventListener('scroll', () => {
                        if (topScroll.scrollLeft !== mainScroll.scrollLeft) topScroll.scrollLeft = mainScroll.scrollLeft;
                    });
                }
            }

            // ── drag & drop ──────────────────────────────────────────
            function setupDrag() {
                const body = document.getElementById('matrix-merged-body');
                if (!body) return;

                let dragSrc = null;

                body.querySelectorAll('tr[draggable]').forEach(row => {
                    const taskId = row.dataset.taskId;

                    row.addEventListener('dragstart', e => {
                        dragSrc = row;
                        row.classList.add('dragging');
                        e.dataTransfer.effectAllowed = 'move';
                    });

                    row.addEventListener('dragend', () => {
                        row.classList.remove('dragging');
                        body.querySelectorAll('tr').forEach(r => r.classList.remove('drag-over'));

                        // Persist new order
                        const newOrder = [...body.querySelectorAll('tr[data-task-id]')].map(r => r.dataset.taskId);
                        const jobNo = document.getElementById('cbs-wbs-grid-container')?.dataset?.jobNo || '';
                        if (jobNo && window.DB) {
                            window.DB.getSiteData(jobNo).then(sd => {
                                sd.manualTaskOrder = newOrder;
                                window.DB.putSiteData(sd);
                            });
                        }
                    });

                    row.addEventListener('dragover', e => {
                        e.preventDefault();
                        if (!dragSrc || dragSrc === row) return;
                        body.querySelectorAll('tr').forEach(r => r.classList.remove('drag-over'));
                        row.classList.add('drag-over');
                    });

                    row.addEventListener('drop', e => {
                        e.preventDefault();
                        if (!dragSrc || dragSrc === row) return;
                        const srcId = dragSrc.dataset.taskId;
                        const tgtId = row.dataset.taskId;
                        const rows = [...body.querySelectorAll('tr')];
                        const si = rows.indexOf(dragSrc);
                        const ti = rows.indexOf(row);
                        
                        if (si < ti) {
                            body.insertBefore(dragSrc, row.nextSibling);
                        } else {
                            body.insertBefore(dragSrc, row);
                        }
                        row.classList.remove('drag-over');
                    });
                });
            }

            window.CbsWbsSyncHeights = function() {
                const mainScroll = document.getElementById('matrix-merged-pane');
                const topScroll = document.querySelector('.matrix-top-scroll');
                const topSpacer = document.querySelector('.matrix-top-scroll-spacer');
                const table = mainScroll?.querySelector('table');
                if (topSpacer && table) {
                    topSpacer.style.width = table.scrollWidth + 'px';
                }
                if (topScroll && mainScroll) {
                    topScroll.scrollLeft = mainScroll.scrollLeft;
                }
            };
            setTimeout(() => { syncScroll(); setupDrag(); window.CbsWbsSyncHeights(); }, 200);
        })();
        <\/script>
        `;
        
        html += `
        <div id="cbs-subtab-browser" class="cbs-subtab" style="display:none;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                <h4 style="margin:0;">UniFormat Explorer</h4>
                <div style="position:relative; width: 300px;">
                    <input type="text" id="u-explorer-search" placeholder="Search categories (e.g. concrete)..." 
                           style="width:100%; padding:8px 12px 8px 30px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.9em;"
                           oninput="CbsWbsModule.filterExplorer(this.value)">
                    <span style="position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94a3b8;">🔍</span>
                </div>
            </div>
            
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px;">
                <div id="u-explorer-tree" style="max-height: 600px; overflow:auto; border:1px solid #e2e8f0; border-radius:8px; padding:15px; background: white;">
                    ${uniformatData.filter(u => u.level === 'L1').map(l1 => `
                        <details class="u-explorer-branch L1" data-search-text="${(l1.code + ' ' + l1.title + ' ' + (l1.description || '')).toLowerCase()}" style="margin-bottom:8px;">
                            <summary style="color:${l1.color}; font-weight:bold; cursor:pointer; font-size:1.1em; padding:4px 0;">[${l1.code}] ${l1.title}</summary>
                            <div style="padding-left:18px; border-left: 2px solid ${l1.color}33; margin-left: 6px;">
                                <p style="color:#64748b; font-style:italic; margin: 4px 0 10px 0; font-size:0.85em;">${l1.description || ''}</p>
                                ${uniformatData.filter(u => u.parent === l1.code).map(l2 => `
                                    <details class="u-explorer-branch L2" data-search-text="${(l2.code + ' ' + l2.title).toLowerCase()}" style="margin-top:5px;">
                                        <summary style="cursor:pointer; font-weight:600; color:#334155;">[${l2.code}] ${l2.title}</summary>
                                        <div style="padding-left:15px; border-left: 1px dashed #e2e8f0; margin-left: 6px; margin-top:4px;">
                                            ${uniformatData.filter(u => u.parent === l2.code).map(l3 => `
                                                <details class="u-explorer-branch L3" data-search-text="${(l3.code + ' ' + l3.title).toLowerCase()}" style="margin-top:4px;">
                                                    <summary style="cursor:pointer; color:#475569;">[${l3.code}] ${l3.title}</summary>
                                                    <div style="padding-left:15px; border-left: 1px dashed #f1f5f9; margin-left: 6px; margin-top:2px;">
                                                        ${uniformatData.filter(u => u.parent === l3.code).map(l4 => `
                                                            <details class="u-explorer-branch L4" data-search-text="${(l4.code + ' ' + l4.title).toLowerCase()}" style="margin-top:3px;">
                                                                <summary style="cursor:pointer; font-size: 0.95em; color: #64748b;">[${l4.code}] ${l4.title}</summary>
                                                                <div style="padding-left:15px; border-left: 1px dotted #f8fafc; margin-left: 6px;">
                                                                    <ul style="margin:4px 0; padding-left:15px; list-style:disc; color: #71717a; font-size: 0.9em;">
                                                                        ${uniformatData.filter(u => u.parent === l4.code).map(l5 => `
                                                                            <li class="u-explorer-item L5" data-search-text="${(l5.code + ' ' + l5.title).toLowerCase()}" style="margin-bottom:3px;">
                                                                                <span style="font-weight:500; color: #0284c7;">[${l5.code}]</span> ${l5.title}
                                                                            </li>
                                                                        `).join('')}
                                                                    </ul>
                                                                </div>
                                                            </details>
                                                        `).join('')}
                                                    </div>
                                                </details>
                                            `).join('')}
                                        </div>
                                    </details>
                                `).join('')}
                            </div>
                        </details>
                    `).join('')}
                </div>
                <div style="padding:25px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; height:fit-content;">
                    <h5 style="margin-top:0; color:#0f172a; font-size:1.1em;">Standard UniFormat™ Hierarchy</h5>
                    <p style="color:#64748b; font-size:0.9em; line-height:1.6;">ASTM E1557 Standard for classifying building elements. This digital database covers <strong>Levels 1 to 5</strong> for high-precision construction estimation.</p>
                    <div style="display:flex; flex-direction:column; gap:10px; margin-top:20px;">
                        <div style="display:flex; align-items:center; gap:10px; font-size:0.85em;">
                            <span style="width:12px; height:12px; border-radius:3px; background:#1e293b;"></span>
                            <span style="color:#334155;"><strong>L1:</strong> Major Group Element</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:10px; font-size:0.85em;">
                            <span style="width:12px; height:12px; border-radius:3px; background:#475569;"></span>
                            <span style="color:#334155;"><strong>L2:</strong> Group Element</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:10px; font-size:0.85em;">
                            <span style="width:12px; height:12px; border-radius:3px; background:#64748b;"></span>
                            <span style="color:#334155;"><strong>L3:</strong> Individual Element</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:10px; font-size:0.85em;">
                            <span style="width:12px; height:12px; border-radius:3px; background:#94a3b8;"></span>
                            <span style="color:#334155;"><strong>L4:</strong> Sub-Element</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:10px; font-size:0.85em;">
                            <span style="width:12px; height:12px; border-radius:3px; background:#0284c7;"></span>
                            <span style="color:#334155;"><strong>L5:</strong> Detailed Item</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        </div>
        `;
        
        container.innerHTML = html;

        // --- Initialize Custom Dropdowns ---
        // 1. Bulk Select Dropdown
        const bulkContainer = container.querySelector('#bulk-uniformat-dropdown-container');
        if (bulkContainer) {
            UniFormatDropdownUtil.create(bulkContainer, {
                items: uniformatData,
                highlightCodes: bimCodes,
                highlightMode: true,
                placeholder: '-- Bulk Classification --',
                onSelect: (val) => {
                    // Internal logic for bulk apply if needed, 
                    // otherwise the applyBulkMapping button reads from here.
                    // Let's store the value in a hidden attribute
                    bulkContainer.dataset.value = val;
                }
            });
        }

        // 2. BOQ Item Dropdowns
        container.querySelectorAll('.boq-uniformat-dropdown-container').forEach(div => {
            const boqId = div.closest('.boq-uni-cell').dataset.id;
            UniFormatDropdownUtil.create(div, {
                items: uniformatData,
                highlightCodes: bimCodes,
                selectedValue: mappings[boqId],
                highlightMode: true,
                placeholder: '-- Classification --',
                onSelect: (val) => CbsWbsModule.updateMapping(boqId, val)
            });
        });

        // 3. Task Dropdowns
        container.querySelectorAll('.task-uniformat-dropdown-container').forEach(div => {
            const taskId = div.closest('.task-uni-cell').dataset.id;
            UniFormatDropdownUtil.create(div, {
                items: uniformatData,
                highlightCodes: bimCodes,
                selectedValue: mappings['task_' + taskId],
                highlightMode: true,
                placeholder: '-- Classification --',
                onSelect: (val) => CbsWbsModule.updateTaskMapping(taskId, val)
            });
        });

        // SYNC Dual Scrollbars (Top and Bottom) - Final Adjustments
        const topScroll = container.querySelector('.matrix-top-scroll');
        const mainScroll = container.querySelector('#matrix-merged-pane');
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
            
            // Initial sync
            topScroll.scrollLeft = mainScroll.scrollLeft;
        }
        container.dataset.links = JSON.stringify(links);
        container.dataset.mappings = JSON.stringify(mappings);
    },

    /**
     * Imports UniFormat codes from existing links.
     * If a task is linked to a BOQ item, and one has a code but not the other, it syncs them.
     */
    importCodesFromLinks: async (jobNo) => {
        if (!jobNo) return;
        const siteData = await window.DB.getSiteData(jobNo);
        const links = siteData.cbsWbsLinks || {};
        const mappings = siteData.boqUniformatMapping || {};
        const tasks = (await window.DB.getProject(jobNo)).schedule || [];
        const boq = siteData.boq || [];

        let count = 0;
        for (const taskId in links) {
            const boqIds = links[taskId];
            const taskMappingKey = 'task_' + taskId;
            const taskCode = mappings[taskMappingKey];

            boqIds.forEach(boqId => {
                const boqCode = mappings[boqId];

                if (taskCode && !boqCode) {
                    mappings[boqId] = taskCode;
                    count++;
                } else if (boqCode && !taskCode) {
                    mappings[taskMappingKey] = boqCode;
                    count++;
                }
            });
        }

        if (count > 0) {
            siteData.boqUniformatMapping = mappings;
            await window.DB.putSiteData(siteData);
            alert(`Successfully imported ${count} codes from existing links.`);
            CbsWbsModule.render(jobNo, document.getElementById('cbs-wbs-grid-container'));
        } else {
            alert("No new codes could be imported from existing links.");
        }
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
        const root = container.closest('#cbs-wbs-grid-container');
        if (!root) return;
        root.querySelectorAll('.cbs-subtab').forEach(t => t.style.display = 'none');
        const target = root.querySelector(`#cbs-subtab-${tabId}`);
        if (target) target.style.display = 'block';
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

        // Learning: Teach the AI this mapping
        const { BOQAutomatchLatent } = await import('../boq_automatch_latent.js');
        if (BOQAutomatchLatent) {
            const boqItems = siteData.boq || [];
            const manualItems = siteData.manualCbsItems || [];
            const item = [...boqItems, ...manualItems].find(b => b.id === boqId);
            if (item) {
                BOQAutomatchLatent.learn(item.description, uCode, null, { jobNo, rate: item.rate, unit: item.unit });
            }
        }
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

        // Learning: Teach the AI this task mapping
        const { BOQAutomatchLatent } = await import('../boq_automatch_latent.js');
        if (BOQAutomatchLatent) {
            const project = await window.DB.getProject(jobNo);
            const tasks = await window.getProjectSchedule(project, siteData);
            const manualTasks = siteData.manualWbsTasks || [];
            const task = [...tasks, ...manualTasks].find(t => t.id === taskId);
            if (task) {
                // For tasks, we treat description as task name
                BOQAutomatchLatent.learn(task.name, uCode, null, { jobNo, type: 'task' });
            }
        }
    },

    /**
     * Adds a manual item (Column)
     */
    addManualItem: async (jobNo) => {
        const id = prompt("Enter Item ID (e.g. CBS-001):");
        if (!id) return;
        const desc = prompt("Enter Item Description:");
        
        const siteData = await window.DB.getSiteData(jobNo) || { jobNo, manualCbsItems: [] };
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
        
        const siteData = await window.DB.getSiteData(jobNo) || { jobNo, manualWbsTasks: [] };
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
            const data = window.UniFormatDB ? window.UniFormatDB.data : [];
            const l1 = data.find(u => u.code === l1Code) || { color: '#888' };
            indicator.style.background = l1.color;
            cell.style.background = l1.color + '22';
        } else {
            links[taskId].splice(idx, 1);
            indicator.style.background = '';
            cell.style.background = '';
        }
        
        container.dataset.links = JSON.stringify(links);

        // Learning: Store the link in latent space
        if (indicator.style.background && window.DB) {
            const mappings = JSON.parse(container.dataset.mappings || '{}');
            const boqItem = document.querySelector(`th[style*="${boqId}"]`)?.textContent || boqId;
            const taskItem = document.querySelector(`tr[data-task-id="${taskId}"] div[title]`)?.title || taskId;
            
            import('../boq_automatch_latent.js').then(m => {
                m.BOQAutomatchLatent.learnConnection(boqItem, taskItem);
            });
        }
    },

    /**
     * Saves links and mappings to database
     */
    saveLinks: async (jobNo) => {
        if (!jobNo) return;
        const container = document.getElementById('cbs-wbs-grid-container');
        const links = JSON.parse(container.dataset.links || '{}');
        const mappings = JSON.parse(container.dataset.mappings || '{}');
        
        const siteData = await window.DB.getSiteData(jobNo) || { jobNo };
        siteData.cbsWbsLinks = links;
        siteData.boqUniformatMapping = mappings;
        await window.DB.putSiteData(siteData);
        
        alert("CBS-WBS Integration settings and links saved successfully.");
        // Re-render to update the matrix colors if mapping was changed
        CbsWbsModule.render(jobNo, container);
    },

    /**
     * Shows a list of CBS items (BOQ) to link to a specific WBS Task
     */
    showCbsPicker: async (jobNo, taskId) => {
        const siteData = await window.DB.getSiteData(jobNo) || { jobNo, boq: [], cbsWbsLinks: {} };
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
        const siteData = await window.DB.getSiteData(jobNo) || { jobNo, cbsWbsLinks: {} };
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
        
        // Learning: Store the link in latent space
        if (isLinked) {
            const siteData = await window.DB.getSiteData(jobNo) || { boq: [] };
            const boqItem = (siteData.boq || []).find(b => b.id === boqId)?.description || boqId;
            const project = await window.DB.getProject(jobNo);
            const tasks = await window.getProjectSchedule(project, siteData);
            const taskName = tasks.find(t => t.id === taskId)?.name || taskId;

            const { BOQAutomatchLatent } = await import('../boq_automatch_latent.js');
            BOQAutomatchLatent.learnConnection(boqItem, taskName);
        }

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
     * Power Search: Filters Mapping and Matrix simultaneously
     */
    handlePowerSearch: (term) => {
        const query = term.toLowerCase().trim();
        const container = document.getElementById('cbs-wbs-grid-container');
        if (!container) return;

        // 1. Mapping Tab Filtering
        const mappingRows = container.querySelectorAll('#cbs-subtab-mapping tbody tr');
        const mappingCheckThs = container.querySelectorAll('#cbs-subtab-mapping thead th:first-child');
        
        // Keep checkbox columns visible so user can select items during search
        mappingCheckThs.forEach(th => th.style.display = '');
        
        mappingRows.forEach(row => {
            const text = row.innerText.toLowerCase(); 
            const firstTd = row.querySelector('td:first-child');
            if (firstTd) firstTd.style.display = '';

            if (query === '' || text.includes(query)) {
                row.classList.remove('search-hidden');
                if (query !== '') row.classList.add('search-highlight');
                else row.classList.remove('search-highlight');
            } else {
                row.classList.add('search-hidden');
                row.classList.remove('search-highlight');
            }
        });

        // 2. Matrix Tab Filtering (Merged Table)
        const matrixRows = container.querySelectorAll('#matrix-merged-body tr');
        const matrixHeaders = container.querySelectorAll('#matrix-col-headers th');
        
        // Filter Rows
        matrixRows.forEach(row => {
            const taskText = row.innerText.toLowerCase();
            if (query === '' || taskText.includes(query)) {
                row.classList.remove('search-hidden');
                if (query !== '') row.classList.add('search-highlight');
                else row.classList.remove('search-highlight');
            } else {
                row.classList.add('search-hidden');
                row.classList.remove('search-highlight');
            }
        });

        // 3. Matrix Tab Filtering (Columns)
        matrixHeaders.forEach((th, colIdx) => {
            if (colIdx === 0) return; // Skip WBS header
            const boqText = th.innerText.toLowerCase();
            const shouldShow = query === '' || boqText.includes(query);
            
            if (shouldShow) {
                th.classList.remove('search-hidden');
                if (query !== '') th.classList.add('search-highlight');
                else th.classList.remove('search-highlight');
            } else {
                th.classList.add('search-hidden');
                th.classList.remove('search-highlight');
            }

            // Toggle cells in each row
            matrixRows.forEach(row => {
                const td = row.cells[colIdx];
                if (td) {
                    if (shouldShow) td.classList.remove('search-hidden');
                    else td.classList.add('search-hidden');
                }
            });
        });

        // Trigger height sync and top scrollbar width sync
        if (window.CbsWbsSyncHeights) {
            window.CbsWbsSyncHeights();
        }
    },

    /**
     * Toggles all checkboxes of a given type
     */
    toggleAll: (type, checked) => {
        const selector = type === 'boq' ? '.boq-checkbox' : '.task-checkbox';
        document.querySelectorAll(selector).forEach(cb => cb.checked = checked);
        CbsWbsModule.updateSelection();
    },

    /**
     * Tracks selection count and shows/hides the bulk action bar
     */
    updateSelection: () => {
        const boqSelected = document.querySelectorAll('.boq-checkbox:checked');
        const taskSelected = document.querySelectorAll('.task-checkbox:checked');
        const total = boqSelected.length + taskSelected.length;
        
        const bar = document.getElementById('bulk-mapping-bar');
        const countEl = document.getElementById('bulk-select-count');
        
        if (bar && countEl) {
            if (total > 0) {
                bar.classList.add('active');
                countEl.textContent = total;
            } else {
                bar.classList.remove('active');
            }
        }
    },

    /**
     * Clears all selections
     */
    clearSelection: () => {
        document.querySelectorAll('.boq-checkbox, .task-checkbox, thead input[type="checkbox"]').forEach(cb => cb.checked = false);
        CbsWbsModule.updateSelection();
    },

    /**
     * Applies a UniFormat code to all selected items
     */
    applyBulkMapping: async () => {
        const container = document.getElementById('cbs-wbs-grid-container');
        const bulkDropdown = document.getElementById('bulk-uniformat-dropdown-container');
        const uCode = bulkDropdown ? bulkDropdown.dataset.value : null;
        if (!uCode) return alert("Please select a UniFormat category first.");
        
        const boqSelected = [...document.querySelectorAll('.boq-checkbox:checked')].map(cb => cb.dataset.id);
        const taskSelected = [...document.querySelectorAll('.task-checkbox:checked')].map(cb => cb.dataset.id);
        const jobNo = window.AppState.currentJobNo;
        
        if (boqSelected.length > 0) {
            for (let id of boqSelected) {
                await CbsWbsModule.updateMapping(id, uCode);
            }
        }
        if (taskSelected.length > 0) {
            for (let id of taskSelected) {
                await CbsWbsModule.updateTaskMapping(id, uCode);
            }
        }
        
        alert(`Bulk Action: Applied [${uCode}] to ${boqSelected.length + taskSelected.length} items and improved AI latent memory.`);
        CbsWbsModule.clearSelection();
        CbsWbsModule.render(jobNo, document.getElementById('cbs-wbs-grid-container'));
    },

    /**
     * Propagates a mapping to similar items using AI
     */
    propagateWithAI: async () => {
        const uCode = document.getElementById('bulk-uniformat-select').value;
        if (!uCode) return alert("Select a UniFormat category in the dropdown to use as the baseline for AI propagation.");
        
        const jobNo = window.AppState.currentJobNo;
        const siteData = await window.DB.getSiteData(jobNo);
        const mappings = siteData.boqUniformatMapping || {};
        const boqItems = [...(siteData.boq || []), ...(siteData.manualCbsItems || [])];
        const project = await window.DB.getProject(jobNo);
        const schTasks = await window.getProjectSchedule(project, siteData);
        const tasks = [...schTasks, ...(siteData.manualWbsTasks || [])];
        
        const { BOQAutomatchLatent } = await import('../boq_automatch_latent.js');
        
        let propagatedCount = 0;
        
        // Propagate to BOQ
        for (let item of boqItems) {
            if (mappings[item.id]) continue;
            const match = await BOQAutomatchLatent.findBestMatch(item.description);
            if (match.code === uCode && match.confidence > 0.8) {
                await CbsWbsModule.updateMapping(item.id, uCode);
                propagatedCount++;
            }
        }
        
        // Propagate to Tasks
        for (let task of tasks) {
            const tid = 'task_' + task.id;
            if (mappings[tid]) continue;
            const match = await BOQAutomatchLatent.findBestMatch(task.name);
            if (match.code === uCode && match.confidence > 0.8) {
                await CbsWbsModule.updateTaskMapping(task.id, uCode);
                propagatedCount++;
            }
        }
        
        if (propagatedCount > 0) {
             alert(`AI Propagation: Identified ${propagatedCount} similar items and automatically mapped them to [${uCode}] based on latent space analysis.`);
             CbsWbsModule.render(jobNo, document.getElementById('cbs-wbs-grid-container'));
        } else {
             alert("AI Propagation: No high-confidence matches found for this category. The AI requires more manual mapping examples to improve its predictive model.");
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

        const siteData = await window.DB.getSiteData(jobNo) || { jobNo, boq: [], cbsWbsLinks: {} };
        const project = await window.DB.getProject(jobNo);
        const boqItems = (siteData && siteData.boq) ? siteData.boq : [];
        const tasks = await window.getProjectSchedule(project, siteData);
        const links = siteData.cbsWbsLinks || {};

        setStatus("Querying Latent Intelligence...", 40);
        const { BOQAutomatchLatent } = await import('../boq_automatch_latent.js');
        
        let matchesFound = 0;

        for (let i = 0; i < tasks.length; i++) {
            const task = tasks[i];
            const pct = 40 + (i / tasks.length) * 50;
            setStatus(`Analyzing Task: ${task.name}...`, pct);
            
            if (!links[task.id]) links[task.id] = [];

            // 1. Try Latent Space Match
            const latentMatch = BOQAutomatchLatent.findMatchForTask(task.name);
            if (latentMatch && latentMatch.confidence > 0.6) {
                // Find items that match the latent suggestion
                const boqMatches = boqItems.filter(item => 
                    BOQAutomatchLatent._tokenize(item.description).join(' ') === latentMatch.boqDescription
                );
                
                for (const item of boqMatches) {
                    if (!links[task.id].includes(item.id)) {
                        links[task.id].push(item.id);
                        matchesFound++;
                    }
                }
            }

            // 2. Fallback to token similarity
            const taskTokens = BOQAutomatchLatent._tokenize(task.name);
            for (const item of boqItems) {
                if (links[task.id].includes(item.id)) continue;
                
                const itemTokens = BOQAutomatchLatent._tokenize(item.description);
                const intersection = taskTokens.filter(t => itemTokens.includes(t)).length;
                const score = intersection / Math.max(taskTokens.length, itemTokens.length);

                if (score > 0.4) {
                    links[task.id].push(item.id);
                    matchesFound++;
                }
            }
        }

        setStatus("Cloud Verification Complete.", 100);
        await new Promise(r => setTimeout(r, 600));

        if (overlay) overlay.style.display = 'none';

        if (matchesFound > 0) {
            siteData.cbsWbsLinks = links;
            await window.DB.putSiteData(siteData);
            
            // Re-render
            const container = document.getElementById('cbs-wbs-grid-container');
            if (container) CbsWbsModule.render(jobNo, container);
            
            alert(`AI Automatch Complete: Established ${matchesFound} links using Latent Intelligence.`);
        } else {
            alert('Latent Memory Search: No definite matches found. Please link items manually.');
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
    },

    /**
     * AI Mapping for both BOQ and Tasks
     */
    handleAIMapping: async (jobNo) => {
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

        const thresholdSlider = document.getElementById('mapping-threshold-slider');
        const threshold = thresholdSlider ? parseInt(thresholdSlider.value) : 70;
        
        const siteData = await window.DB.getSiteData(jobNo) || { jobNo, boq: [], boqUniformatMapping: {} };
        const project = await window.DB.getProject(jobNo);
        const boqItems = siteData.boq || [];
        const tasks = await window.getProjectSchedule(project, siteData);
        
        if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};
        
        let updateCount = 0;
        let alreadyClassified = 0;
        let missedCount = 0;

        if (loggerLoaded) AIProcessLogger.show();
        
        // Match BOQ items
        for (const item of boqItems) {
            if (!siteData.boqUniformatMapping[item.id]) {
                const match = await BOQAutomatchLatent.findBestMatch(item.description, { 
                    threshold, 
                    log: (msg) => { if (loggerLoaded) AIProcessLogger.log(`[BOQ Scan] ${msg}`, 'info'); }
                });
                if (match && match.code) {
                    siteData.boqUniformatMapping[item.id] = match.code;
                    updateCount++;
                    if (loggerLoaded) AIProcessLogger.log(`[BOQ] "${item.description}" ➔ <strong>${match.code}</strong> Match Found!`, 'success');
                } else {
                    missedCount++;
                    if (loggerLoaded) AIProcessLogger.log(`[BOQ] "${item.description}" ➔ No match`, 'warning');
                }
            } else {
                alreadyClassified++;
            }
            if (loggerLoaded) await new Promise(r => setTimeout(r, 10)); // UI paint tick
        }
        
        // Match Tasks
        for (const task of tasks) {
            const taskId = 'task_' + task.id;
            if (!siteData.boqUniformatMapping[taskId]) {
                const match = await BOQAutomatchLatent.findBestMatch(task.name, { 
                    threshold,
                    log: (msg) => { if (loggerLoaded) AIProcessLogger.log(`[Sch Scan] ${msg}`, 'info'); }
                });
                if (match && match.code) {
                    siteData.boqUniformatMapping[taskId] = match.code;
                    updateCount++;
                    if (loggerLoaded) AIProcessLogger.log(`[Schedule] "${task.name}" ➔ <strong>${match.code}</strong> Match Found!`, 'success');
                } else {
                    missedCount++;
                    if (loggerLoaded) AIProcessLogger.log(`[Schedule] "${task.name}" ➔ No match`, 'warning');
                }
            } else {
                alreadyClassified++;
            }
            if (loggerLoaded) await new Promise(r => setTimeout(r, 10)); // UI paint tick
        }

        if (loggerLoaded) {
            AIProcessLogger.complete(`Mapping Complete! ✅ ${updateCount} mapped | ⚠️ ${missedCount} missed | ℹ️ ${alreadyClassified} existing.`);
            document.getElementById('ai-process-close-btn').addEventListener('click', async () => {
                if (updateCount > 0) {
                    await window.DB.putSiteData(siteData);
                    CbsWbsModule.render(jobNo, document.getElementById('cbs-wbs-grid-container'));
                    setTimeout(() => CbsWbsModule.showMappingReviewPanel(jobNo), 400);
                }
            }, { once: true });
        }
        
        if (!loggerLoaded) {
            if (updateCount > 0) {
                await window.DB.putSiteData(siteData);
                CbsWbsModule.render(jobNo, document.getElementById('cbs-wbs-grid-container'));
                setTimeout(() => CbsWbsModule.showMappingReviewPanel(jobNo), 400);
            } else {
                if (missedCount > 0) {
                    alert(`AI Mapping results:\n\nℹ️ All ${alreadyClassified} items were already classified.\n⚠️ ${missedCount} items could not be automatically matched due to low confidence.`);
                } else {
                    alert(`AI Mapping: All ${alreadyClassified} items are already classified.`);
                }
            }
        }
    },

    /**
     * Filters the CBS-WBS mapping tables by UniFormat L1 code.
     */
    filterByUniformat: (code, btn) => {
        // Update active chip styles
        document.querySelectorAll('#cbs-uniformat-filter-bar .uni-filter-chip').forEach(c => {
            c.classList.remove('active');
            c.style.fontWeight = '600';
            c.style.boxShadow = 'none';
        });
        if (btn) {
            btn.classList.add('active');
            btn.style.boxShadow = '0 0 0 2px ' + (btn.style.color || '#8b5cf6');
        }
        const container = document.getElementById('cbs-wbs-grid-container');
        if (!container) return;

        // Filter BOQ rows
        container.querySelectorAll('#cbs-subtab-mapping tbody tr').forEach(row => {
            if (!code) { row.style.display = ''; return; }
            const cell = row.querySelector('.boq-uni-cell, .task-uni-cell');
            const mappings = JSON.parse(container.dataset.mappings || '{}');
            const boqId = row.querySelector('.boq-checkbox')?.dataset.id;
            const taskId = row.querySelector('.task-checkbox')?.dataset.id;
            const uCode = boqId ? (mappings[boqId] || '') : (taskId ? (mappings['task_' + taskId] || '') : '');
            row.style.display = (uCode.startsWith(code)) ? '' : 'none';
        });
    },

    /**
     * Opens a modal review panel for all current UniFormat mappings,
     * allowing per-item manual override before saving.
     */
    showMappingReviewPanel: async (jobNo) => {
        const siteData = await window.DB.getSiteData(jobNo) || { boq: [], boqUniformatMapping: {} };
        const project = await window.DB.getProject(jobNo);
        const boqItems = [...(siteData.boq || []), ...(siteData.manualCbsItems || [])];
        const { getProjectSchedule } = await import('./schedule_module.js');
        const scheduleTasks = await getProjectSchedule(project, siteData);
        const tasks = [...scheduleTasks, ...(siteData.manualWbsTasks || [])];
        const mappings = siteData.boqUniformatMapping || {};
        const uniformatData = UniFormatDB.data;

        // Remove any existing review panel
        document.getElementById('uni-review-panel')?.remove();

        const panel = document.createElement('div');
        panel.id = 'uni-review-panel';
        panel.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.55); z-index:9999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(3px);';

        const renderRows = (items, isTask) => items.map(item => {
            const key = isTask ? 'task_' + item.id : item.id;
            const label = isTask ? item.name : `${item.id} — ${item.description}`;
            const currentCode = mappings[key] || '';
            return `<tr data-key="${key}" style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:8px 10px; font-size:0.8em; max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${label}">
                    ${isTask ? '📅' : '📦'} ${label}
                </td>
                <td style="padding:4px 8px; width:270px;"><div class="review-uni-dropdown" data-key="${key}" data-value="${currentCode}" style="width:260px;"></div></td>
                <td style="padding:4px 8px; width:90px; text-align:center;">
                    ${currentCode ? `<span style="font-size:0.7em; padding:2px 7px; border-radius:10px; background:#d1fae5; color:#065f46; font-weight:700;">${currentCode}</span>` : '<span style="color:#94a3b8; font-size:0.75em;">—unset—</span>'}
                </td>
            </tr>`;
        }).join('');

        panel.innerHTML = `
        <div style="background:#fff; border-radius:16px; box-shadow:0 20px 60px rgba(0,0,0,0.2); width:700px; max-width:96vw; max-height:88vh; display:flex; flex-direction:column; overflow:hidden;">
            <div style="padding:18px 24px; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; background:linear-gradient(135deg,#f8fafc,#f1f5f9);">
                <div>
                    <h3 style="margin:0; font-size:1.1em; color:#0f172a;">📋 UniFormat Mapping Review</h3>
                    <p style="margin:4px 0 0; font-size:0.8em; color:#64748b;">Verify and override auto-assigned codes before saving.</p>
                </div>
                <input type="text" id="review-filter-input" placeholder="🔍 Search items..." style="padding:6px 12px; border:1px solid #e2e8f0; border-radius:8px; font-size:0.82em; width:200px;" oninput="CbsWbsModule._filterReviewPanel(this.value)">
            </div>
            <div style="overflow-y:auto; flex:1; padding:0 24px;">
                ${boqItems.length > 0 ? `<h5 style="color:#1e40af; margin:14px 0 4px; font-size:0.85em;">📦 BOQ Items (${boqItems.length})</h5>
                <table style="width:100%; border-collapse:collapse;" id="review-boq-table">
                    <thead><tr style="background:#f8fafc; font-size:0.75em; color:#475569;">
                        <th style="padding:6px 10px; text-align:left;">Item</th><th style="padding:6px 8px;">UniFormat</th><th>Current</th>
                    </tr></thead>
                    <tbody>${renderRows(boqItems, false)}</tbody>
                </table>` : ''}
                ${tasks.length > 0 ? `<h5 style="color:#6d28d9; margin:14px 0 4px; font-size:0.85em;">📅 Schedule Tasks (${tasks.length})</h5>
                <table style="width:100%; border-collapse:collapse;" id="review-task-table">
                    <thead><tr style="background:#f8fafc; font-size:0.75em; color:#475569;">
                        <th style="padding:6px 10px; text-align:left;">Task</th><th style="padding:6px 8px;">UniFormat</th><th>Current</th>
                    </tr></thead>
                    <tbody>${renderRows(tasks, true)}</tbody>
                </table>` : ''}
            </div>
            <div style="padding:14px 24px; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end; gap:10px; background:#f8fafc;">
                <span id="review-changed-count" style="font-size:0.82em; color:#64748b; align-self:center;"></span>
                <button onclick="document.getElementById('uni-review-panel').remove()" style="padding:8px 18px; border-radius:8px; border:1px solid #e2e8f0; background:#fff; cursor:pointer; font-size:0.85em;">Cancel</button>
                <button onclick="CbsWbsModule._saveReviewPanel('${jobNo}')" style="padding:8px 20px; border-radius:8px; border:none; background:#4363d8; color:#fff; font-weight:700; cursor:pointer; font-size:0.85em;">💾 Save All Changes</button>
            </div>
        </div>`;

        document.body.appendChild(panel);

        // Initialize dropdowns for each row
        let changedCount = 0;
        panel.querySelectorAll('.review-uni-dropdown').forEach(div => {
            const key = div.dataset.key;
            UniFormatDropdownUtil.create(div, {
                items: uniformatData,
                selectedValue: div.dataset.value,
                highlightMode: false,
                placeholder: '— Select UniFormat —',
                onSelect: (val) => {
                    div.dataset.value = val;
                    // Update the badge in same row
                    const badge = div.closest('tr').querySelector('td:last-child');
                    if (badge) badge.innerHTML = val ? `<span style="font-size:0.7em; padding:2px 7px; border-radius:10px; background:#d1fae5; color:#065f46; font-weight:700;">${val}</span>` : '<span style="color:#94a3b8; font-size:0.75em;">—unset—</span>';
                    // Track changed count
                    changedCount++;
                    const el = document.getElementById('review-changed-count');
                    if (el) el.textContent = `${changedCount} change${changedCount !== 1 ? 's' : ''} pending`;
                }
            });
        });

        // Close on backdrop
        panel.addEventListener('click', (e) => { if (e.target === panel) panel.remove(); });
    },

    /** Saves review panel changes back to DB */
    _saveReviewPanel: async (jobNo) => {
        const panel = document.getElementById('uni-review-panel');
        if (!panel) return;
        const siteData = await window.DB.getSiteData(jobNo) || { boqUniformatMapping: {} };
        if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};

        panel.querySelectorAll('.review-uni-dropdown').forEach(div => {
            const key = div.dataset.key;
            const val = div.dataset.value;
            if (val) siteData.boqUniformatMapping[key] = val;
        });

        await window.DB.putSiteData(siteData);
        panel.remove();
        CbsWbsModule.render(jobNo, document.getElementById('cbs-wbs-grid-container'));
    },

    /** Filters rows in the review panel by text */
    _filterReviewPanel: (term) => {
        const q = term.toLowerCase();
        document.querySelectorAll('#uni-review-panel tr[data-key]').forEach(row => {
            const text = row.querySelector('td:first-child')?.innerText?.toLowerCase() || '';
            row.style.display = (q === '' || text.includes(q)) ? '' : 'none';
        });
    },

    /**
     * Real-time search/filter for UniFormat Explorer
     */
    filterExplorer: (query) => {
        const q = query.toLowerCase().trim();
        const branches = document.querySelectorAll('.u-explorer-branch, .u-explorer-item');
        
        if (!q) {
            branches.forEach(b => {
                b.style.display = '';
                if (b.tagName === 'DETAILS') b.open = false;
            });
            return;
        }

        branches.forEach(b => {
            const text = b.getAttribute('data-search-text') || '';
            const isMatch = text.includes(q);
            
            if (isMatch) {
                b.style.display = '';
                // Auto-open parent details
                let parent = b.parentElement.closest('details');
                while (parent) {
                    parent.style.display = '';
                    parent.open = true;
                    parent = parent.parentElement.closest('details');
                }
            } else {
                // If it's a branch, maybe its children match?
                // For now, hide it, and the isMatch logic will reveal parents.
                b.style.display = 'none';
            }
        });

        // Final pass: ensure if a branch was hidden but a child is visible, the branch stays visible
        document.querySelectorAll('.u-explorer-branch').forEach(b => {
            const hasVisibleChild = b.querySelector('.u-explorer-branch:not([style*="display: none"]), .u-explorer-item:not([style*="display: none"])');
            if (hasVisibleChild) {
                b.style.display = '';
                b.open = true;
            }
        });
    }
};

window.CbsWbsModule = CbsWbsModule;
