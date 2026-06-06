/* START OF FILE js/site_modules/schedule_module.js */
import { AppState } from '/js/site_index.js';
import { UniFormatDropdownUtil } from './uniformat_dropdown_util.js';

// let DOMElements = {};
export const ScheduleModule = {
    init: (context) => {
        // Any specific init logic if needed
    },

    render: async (jobNo, containerId = 'villa-schedule-preview1') => {
        if (!window.UrbanAxisSchedule || !jobNo) return null;
        
        const container = document.getElementById(containerId);
        if (!container) return null;

        const project = await window.DB.getProject(jobNo);
        let siteData = await window.DB.getSiteData(jobNo);
         console.log(`Schedule Module: Container `);
         console.log(siteData);
        if (!siteData) siteData = { jobNo, scheduleOverrides: [], customTasks: [] };

        const fullSchedule = await getProjectSchedule(project, siteData);
        let filteredSchedule = fullSchedule;
        if (AppState.currentFloorFilter && AppState.currentFloorFilter !== 'all') {
            filteredSchedule = fullSchedule.filter(t => t.floor === AppState.currentFloorFilter);
        }

        // Search Filter
        const searchInput = document.getElementById('site-schedule-search');
        const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
        if (searchTerm) {
            filteredSchedule = filteredSchedule.filter(t => t.name.toLowerCase().includes(searchTerm));
        }

        window.currentScheduleData = filteredSchedule; 

        container.innerHTML = '';
        if (container.offsetParent === null) return;

        // Add Search UI if not present
        if (!document.getElementById('site-schedule-search-container')) {
            const searchContainer = document.createElement('div');
            searchContainer.id = 'site-schedule-search-container';
            searchContainer.style.marginBottom = '10px';
            searchContainer.innerHTML = `
                <input type="text" id="site-schedule-search" placeholder="Search tasks..." 
                    style="padding: 8px 12px; border: 1px solid #ccc; border-radius: 4px; width: 250px;">
            `;
            container.parentNode.insertBefore(searchContainer, container);
            
            document.getElementById('site-schedule-search').addEventListener('input', () => {
                ScheduleModule.render(jobNo, containerId);
            });
        }

        window.UrbanAxisSchedule.render(filteredSchedule, async (update) => {
            await handleGanttUpdate(update, jobNo);
        }, containerId, {
            showBaseline: document.getElementById('show-baseline-toggle')?.checked !== false,
            showConnections: document.getElementById('show-connections-toggle')?.checked !== false,
            unifyBranches: document.getElementById('unify-branches-toggle')?.checked === true,
            showConnectionLabels: document.getElementById('show-connection-labels-toggle')?.checked === true,
            showBranchNames: document.getElementById('gantt-show-branch-names')?.checked || false,
            colorCodeFloors: document.getElementById('gantt-color-code-floors')?.checked || false,
            showVerticalGrid: document.getElementById('gantt-show-vertical-grid')?.checked || false,
            verticalLabels: document.getElementById('gantt-vertical-labels')?.checked || false,
            showTaskNoDetails: document.getElementById('gantt-show-details-task-no')?.checked || false,
            showDatesColumns: document.getElementById('gantt-show-dates-columns')?.checked || false,
            showTaskNameNextToBar: document.getElementById('gantt-show-task-name-bar')?.checked || false,
            showCurrentDate: document.getElementById('show-current-date-toggle')?.checked ?? true,
            show7DayLookahead: document.getElementById('show-7d-lookahead-toggle')?.checked || false,
            show14DayLookahead: document.getElementById('show-14d-lookahead-toggle')?.checked || false,
            zoom: document.getElementById('gantt-zoom-select')?.value || 'month'
        });

        // Bind baseline controls (they are in the HTML now)
        const setBaselineBtn = document.getElementById('set-baseline-btn');
        if (setBaselineBtn) {
            setBaselineBtn.onclick = () => ScheduleModule.setBaseline(jobNo);
        }
        const showBaselineToggle = document.getElementById('show-baseline-toggle');
        if (showBaselineToggle) {
            showBaselineToggle.onchange = () => ScheduleModule.render(jobNo);
        }

        const showConnectionsToggle = document.getElementById('show-connections-toggle');
        if (showConnectionsToggle) {
            showConnectionsToggle.onchange = () => ScheduleModule.render(jobNo);
        }

        const unifyBranchesToggle = document.getElementById('unify-branches-toggle');
        if (unifyBranchesToggle) {
            unifyBranchesToggle.onchange = () => ScheduleModule.render(jobNo);
        }

        const labelsToggle = document.getElementById('show-connection-labels-toggle');
        if (labelsToggle) {
            labelsToggle.onchange = () => ScheduleModule.render(jobNo);
        }

        const branchNamesToggle = document.getElementById('gantt-show-branch-names');
        if (branchNamesToggle) {
            branchNamesToggle.onchange = () => ScheduleModule.render(jobNo);
        }

        const floorColorsToggle = document.getElementById('gantt-color-code-floors');
        if (floorColorsToggle) {
            floorColorsToggle.onchange = () => ScheduleModule.render(jobNo);
        }

        const verticalGridToggle = document.getElementById('gantt-show-vertical-grid');
        if (verticalGridToggle) {
            verticalGridToggle.onchange = () => ScheduleModule.render(jobNo);
        }

        const verticalLabelsToggle = document.getElementById('gantt-vertical-labels');
        if (verticalLabelsToggle) {
            verticalLabelsToggle.onchange = () => ScheduleModule.render(jobNo);
        }

        const zoomSelect = document.getElementById('gantt-zoom-select');
        if (zoomSelect) {
            zoomSelect.onchange = () => ScheduleModule.render(jobNo);
        }

        ['gantt-show-details-task-no', 'gantt-show-dates-columns', 'gantt-show-task-name-bar'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.onchange = () => ScheduleModule.render(jobNo);
        });

        setupSimulationControls(fullSchedule);
        renderFloorSelector(project); 

        // Initialize BIM Viewer
        const bimContainer = document.getElementById('bim-viewer-container');
       // if (bimContainer && window.BIMViewer && typeof window.BIMViewer.init === 'function') {
       //     window.BIMViewer.init('bim-viewer-container', project.projectType || 'Villa');
      //  }
      
         if (bimContainer && window.BIMViewer && typeof window.BIMViewer.init === 'function') {
            window.BIMViewer.init('bim-viewer-container', project.projectType || 'Villa');
        }

        const printBtn = document.getElementById('print-schedule-btn');
        if (printBtn) {
            printBtn.onclick = () => ScheduleModule.printSchedule(jobNo);
        }
        
        return fullSchedule;
    },

    setBaseline: async (jobNo) => {
        if (!jobNo) return;
        const project = await DB.getProject(jobNo);
        if (!project) return;

        const currentTasks = await ScheduleModule.render(jobNo); 
        if (!currentTasks) return;

        project.scheduleTasks = project.scheduleTasks || [];
        
        currentTasks.forEach(ct => {
            let pt = project.scheduleTasks.find(t => t.id === ct.id);
            if (!pt) {
                pt = { 
                    id: ct.id, name: ct.name, 
                    start: ct.start, end: ct.end, 
                    duration: ct.duration, 
                    dependencies: ct.dependencies || [],
                    floor: ct.floor || ''
                };
                project.scheduleTasks.push(pt);
            }
            pt.baselineStart = ct.start;
            pt.baselineEnd = ct.end;
        });

        await DB.putProject(project);
        ScheduleModule.render(jobNo);
        alert("Baseline set for all project tasks.");
    },

    printSchedule: async (jobNo) => {
        // Ensure all tasks are rendered by showing all floors
        if (AppState.currentFloorFilter !== 'all') {
            AppState.currentFloorFilter = 'all';
            await ScheduleModule.render(jobNo);
        }

        // Trigger the professional multi-page print engine from UrbanAxisSchedule
        if (window.UrbanAxisSchedule && typeof window.UrbanAxisSchedule.printProfessional === 'function') {
            const paperSize = document.getElementById('gantt-print-size')?.value || 'A4-L';
            window.UrbanAxisSchedule.printProfessional('villa-schedule-preview1', {}, paperSize);
        } else {
            window.print(); // Fallback
        }
    },

    setBaseline: async (jobNo) => {
        if (!confirm("This will overwrite the current baseline with today's planned dates. Continue?")) return;
        let siteData = await window.DB.getSiteData(jobNo);
        if (!siteData) siteData = { jobNo, scheduleOverrides: [], customTasks: [] };
        
        const project = await window.DB.getProject(jobNo);
        const currentSchedule = await getProjectSchedule(project, siteData);
        
        siteData.baselineSchedule = currentSchedule.map(t => ({
            id: t.id,
            start: t.start,
            end: t.end
        }));
        
        await window.DB.putSiteData(siteData);
        alert("Baseline fixed!");
        ScheduleModule.render(jobNo);
    },

    setupSimulation: async (schedule) => {
        alert('sim');
        const playBtn = document.getElementById('play-simulation-btn');
        const slider = document.getElementById('simulation-slider');
        const dateDisplay = document.getElementById('simulation-date-display');
        const slider1 = document.getElementById('simulation-slider1');
        const dateDisplay1 = document.getElementById('simulation-date-display1');
        const activeTasksList2 = document.getElementById('active-tasks-list2');

        if (!schedule || schedule.length === 0 || !playBtn || !slider || !dateDisplay) return;

        const parseDate = window.UrbanAxisSchedule?.parseLocal || ((d) => new Date(d));
        const validTasks = schedule.filter(t => !isNaN(parseDate(t.start).getTime()));
        if (validTasks.length === 0) return;

        const startTimes = validTasks.map(t => parseDate(t.start).getTime());
        const endTimes = validTasks.map(t => parseDate(t.end).getTime());
        const minTime = Math.min(...startTimes);
        const maxTime = Math.max(...endTimes);
        const totalDays = Math.ceil((maxTime - minTime) / (1000 * 60 * 60 * 24)) + 5;

        slider.min = 0;
        slider.max = totalDays;
        slider.value = 0;
        if (slider1) {
            slider1.min = 0;
            slider1.max = totalDays;
            slider1.value = 0;
        }

        // Preload BOQ data for cost calculations
        let boqData = [];
        let boqMappings = {};
        try {
            const siteData = await window.DB.getSiteData(AppState.currentJobNo);
            if (siteData) {
                boqData = siteData.boq || [];
                boqMappings = siteData.boqUniformatMapping || {};
            }
        } catch (e) { console.warn('Could not load BOQ for simulation cost:', e); }

        // Helper: get cost for a task via Uniformat mapping
        const getTaskCost = (task) => {
            if (!task.uniformat) return 0;
            const mappedBoqIds = Object.entries(boqMappings)
                .filter(([, uniCode]) => uniCode === task.uniformat)
                .map(([boqId]) => boqId);
            if (mappedBoqIds.length === 0) return 0;
            return boqData
                .filter(item => mappedBoqIds.includes(item.id))
                .reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);
        };

        const updateViz = () => {
            const currentDays = parseInt(slider.value);
            const currentDate = new Date(minTime + (currentDays * 24 * 60 * 60 * 1000));
            const currentTime = currentDate.getTime();
            dateDisplay.textContent = currentDate.toDateString();
            if (dateDisplay1) dateDisplay1.textContent = dateDisplay.textContent;

            // Update BIM
            if (window.BIMViewer && typeof window.BIMViewer.updateSimulation === 'function') {
                window.BIMViewer.updateSimulation(currentDate);
            }

            // --- Live Active Tasks Panel ---
            if (activeTasksList2) {
                let completedCount = 0;
                let totalCostDone = 0;
                let activeHTML = '';
                let upcomingHTML = '';

                for (const task of validTasks) {
                    const tStart = parseDate(task.start).getTime();
                    const tEnd = parseDate(task.end).getTime();
                    const taskCost = getTaskCost(task);

                    if (currentTime >= tEnd) {
                        // Completed task
                        completedCount++;
                        totalCostDone += taskCost;
                    } else if (currentTime >= tStart && currentTime < tEnd) {
                        // Active task — calculate progress
                        const elapsed = currentTime - tStart;
                        const duration = tEnd - tStart;
                        const pct = Math.min(100, Math.round((elapsed / duration) * 100));
                        const costDone = taskCost * (pct / 100);
                        totalCostDone += costDone;

                        const barColor = pct > 75 ? '#28a745' : pct > 40 ? '#ffc107' : '#17a2b8';
                        activeHTML += `
                            <li style="margin-bottom:8px; padding:6px 8px; background:#f0f8ff; border-left:4px solid ${barColor}; border-radius:4px; font-size:12px;">
                                <div style="display:flex; justify-content:space-between; align-items:center;">
                                    <strong>${task.name}</strong>
                                    <span style="font-weight:bold; color:${barColor};">${pct}%</span>
                                </div>
                                <div style="background:#e9ecef; border-radius:3px; height:6px; margin:4px 0;">
                                    <div style="background:${barColor}; height:100%; width:${pct}%; border-radius:3px; transition:width 0.15s;"></div>
                                </div>
                                <div style="display:flex; justify-content:space-between; font-size:10px; color:#666;">
                                    <span>Floor: ${task.floor || '-'}</span>
                                    <span style="color:#28a745; font-weight:bold;">${taskCost > 0 ? 'AED ' + costDone.toLocaleString(undefined, {maximumFractionDigits:0}) : ''}</span>
                                </div>
                            </li>`;
                    } else if (tStart > currentTime && tStart - currentTime < 7 * 24 * 60 * 60 * 1000) {
                        // Upcoming (within 7 days)
                        const daysUntil = Math.ceil((tStart - currentTime) / (1000 * 60 * 60 * 24));
                        upcomingHTML += `
                            <li style="margin-bottom:4px; padding:4px 8px; background:#fff8e1; border-left:3px solid #ff9800; border-radius:3px; font-size:11px; color:#666;">
                                ⏳ <strong>${task.name}</strong> — starts in ${daysUntil} day${daysUntil > 1 ? 's' : ''}
                            </li>`;
                    }
                }

                const overallPct = validTasks.length > 0 ? Math.round((completedCount / validTasks.length) * 100) : 0;

                activeTasksList2.innerHTML = `
                    <div style="background:linear-gradient(135deg,#1a237e,#283593); color:white; padding:10px 12px; border-radius:6px; margin-bottom:10px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                            <h5 style="margin:0; font-size:13px;">📊 Project Progress</h5>
                            <span style="font-size:18px; font-weight:bold;">${overallPct}%</span>
                        </div>
                        <div style="background:rgba(255,255,255,0.2); border-radius:4px; height:8px;">
                            <div style="background:#4caf50; height:100%; width:${overallPct}%; border-radius:4px; transition:width 0.15s;"></div>
                        </div>
                        <div style="display:flex; justify-content:space-between; font-size:10px; margin-top:5px; opacity:0.85;">
                            <span>${completedCount}/${validTasks.length} tasks done</span>
                            <span>Cost: AED ${totalCostDone.toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                        </div>
                    </div>
                    ${activeHTML ? '<h6 style="margin:4px 0; font-size:11px; color:#1565c0;">🔨 Active Tasks</h6><ul style="list-style:none; padding:0; margin:0;">' + activeHTML + '</ul>' : ''}
                    ${upcomingHTML ? '<h6 style="margin:8px 0 4px; font-size:11px; color:#ef6c00;">⏳ Coming Up</h6><ul style="list-style:none; padding:0; margin:0;">' + upcomingHTML + '</ul>' : ''}
                    ${!activeHTML && !upcomingHTML ? '<p style="color:#999; font-size:12px; text-align:center;">No active tasks at this date.</p>' : ''}
                `;
            }
        };

        slider.oninput = updateViz;
        if (slider1) slider1.oninput = () => { slider.value = slider1.value; updateViz(); };
        
        if (playBtn._simulationInterval) clearInterval(playBtn._simulationInterval);

        const newPlayBtn = playBtn.cloneNode(true);
        playBtn.parentNode.replaceChild(newPlayBtn, playBtn);

        newPlayBtn.onclick = () => {
            if (newPlayBtn._simulationInterval) {
                clearInterval(newPlayBtn._simulationInterval);
                newPlayBtn._simulationInterval = null;
                newPlayBtn.textContent = "▶ Play";
            } else {
                newPlayBtn.textContent = "⏸ Pause";
                newPlayBtn._simulationInterval = setInterval(() => {
                    let val = parseInt(slider.value);
                    if (val >= slider.max) {
                        clearInterval(newPlayBtn._simulationInterval);
                        newPlayBtn._simulationInterval = null;
                        newPlayBtn.textContent = "▶ Play";
                    } else {
                        slider.value = val + 1;
                        updateViz();
                    }
                }, 100);
            }
        };
        updateViz();
    },

    // --- FLOATING TASK EDITOR ---
    openTaskEditor: async () => {
        const panel = document.getElementById('floating-task-editor');
        if (!panel || !window.currentScheduleData) return;
        panel.style.display = 'block';

        // Make panel draggable by header
        ScheduleModule._makePanelDraggable(panel, document.getElementById('floating-task-editor-header'));

        await ScheduleModule.renderTaskEditorRows(window.currentScheduleData);
    },

    renderTaskEditorRows: async (tasks, uniFilterCode) => {
        const tbody = document.getElementById('floating-task-body');
        if (!tbody) return;

        const siteData = await window.DB.getSiteData(AppState.currentJobNo);
        const boq = siteData?.boq || [];
        const mappings = siteData?.boqUniformatMapping || {};
        const uniformatData = window.UniFormatDB ? window.UniFormatDB.data : [];

        // --- UniFormat Filter Bar at top of panel ---
        let filterBar = document.getElementById('task-editor-uni-filter');
        if (!filterBar) {
            filterBar = document.createElement('div');
            filterBar.id = 'task-editor-uni-filter';
            filterBar.style.cssText = 'display:flex; flex-wrap:wrap; align-items:center; gap:5px; padding:6px 10px 8px; border-bottom:1px solid #e2e8f0; background:#f8fafc;';
            tbody.closest('table')?.before(filterBar);
        }
        // Collect used L1 codes from visible tasks
        const usedL1 = new Set(tasks.map(t => {
            const code = mappings['task_' + t.id] || t.uniformat || '';
            return code ? code.substring(0, 1) : '';
        }).filter(Boolean));
        const l1Items = uniformatData.filter(u => u.level === 'L1' && usedL1.has(u.code));
        const activeFilter = uniFilterCode || '';
        const chipSt = (active, color) => `padding:2px 9px; font-size:0.72em; border-radius:10px; border:1px solid ${color||'#cbd5e1'}; background:${active?(color+'22'):'#fff'}; color:${color||'#475569'}; cursor:pointer; font-weight:600; box-shadow:${active?'0 0 0 2px '+color:'none'};`;
        let filterHtml = `<span style="font-size:0.75em; font-weight:600; color:#64748b;">Filter:</span>`;
        filterHtml += `<button style="${chipSt(!activeFilter,'#8b5cf6')}" onclick="ScheduleModule.renderTaskEditorRows(window.currentScheduleData,'')" >All</button>`;
        l1Items.forEach(u => {
            const act = activeFilter === u.code;
            filterHtml += `<button style="${chipSt(act, u.color)}" onclick="ScheduleModule.renderTaskEditorRows(window.currentScheduleData,'${u.code}')">[${u.code}] ${u.title}</button>`;
        });
        filterBar.innerHTML = filterHtml;

        // Apply filter
        let filteredTasks = tasks;
        if (activeFilter) {
            filteredTasks = tasks.filter(t => {
                const code = mappings['task_' + t.id] || t.uniformat || '';
                return code.startsWith(activeFilter);
            });
        }

        tbody.innerHTML = '';

        for (let i = 0; i < filteredTasks.length; i++) {
            const task = filteredTasks[i];

            // Calculate task cost via Uniformat mapping
            let taskCost = 0;
            if (task.uniformat) {
                const mappedBoqIds = Object.entries(mappings)
                    .filter(([, uniCode]) => uniCode === task.uniformat)
                    .map(([boqId]) => boqId);
                if (mappedBoqIds.length > 0) {
                    const linkedItems = boq.filter(item => mappedBoqIds.includes(item.id));
                    taskCost = linkedItems.reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);
                }
            }

            const row = document.createElement('tr');
            row.draggable = true;
            row.dataset.id = task.id;
            row.dataset.index = i;
            row.className = 'task-editor-row';
            row.style.cssText = 'border-bottom:1px solid #eee; cursor:grab;';
            row.innerHTML = `
                <td style="text-align:center;cursor:grab;"><span class="drag-handle-row">⠿</span></td>
                <td><input type="number" class="edit-seq" value="${i + 1}" style="width:40px; padding:2px; font-size:11px;"></td>
                <td><input type="text" class="edit-name" value="${task.name}" style="width:100%; padding:2px; font-size:11px;"></td>
                <td><input type="date" class="edit-start" value="${task.start?.split('T')[0] || ''}" style="font-size:10px; padding:1px;"></td>
                <td><input type="date" class="edit-end" value="${task.end?.split('T')[0] || ''}" style="font-size:10px; padding:1px;"></td>
                <td><input type="number" class="edit-duration" value="${task.duration || ''}" style="width:40px; padding:2px; font-size:11px;"></td>
                <td class="uniformat-dropdown-cell"><div class="edit-uniformat-container" data-value="${task.uniformat || ''}" style="width:120px;"></div></td>
                <td style="font-size:11px; font-weight:bold; color:#28a745; text-align:right;">${taskCost > 0 ? taskCost.toLocaleString() : '-'}</td>
            `;

            // Application of UniFormatDropdownUtil
            const uniContainer = row.querySelector('.edit-uniformat-container');
            const dataToUse = uniformatData;
            let highlighted = new Set();
            try {
                if(window.BimDesignerModule && window.BimDesignerModule.getBimCodes) {
                    highlighted = window.BimDesignerModule.getBimCodes();
                }
            } catch (e) {
                console.warn(e);
            }

            if(uniContainer && dataToUse.length > 0) {
                UniFormatDropdownUtil.create(uniContainer, {
                    items: dataToUse,
                    highlightCodes: highlighted,
                    selectedValue: task.uniformat || '',
                    highlightMode: true,
                    placeholder: 'Type UniFormat...',
                    onSelect: (val) => {
                        uniContainer.dataset.value = val;
                    }
                });
            }

            // Drag events for reordering
            row.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', i);
                row.style.opacity = '0.4';
            });
            row.addEventListener('dragend', () => { row.style.opacity = '1'; });
            row.addEventListener('dragover', (e) => { e.preventDefault(); row.style.background = '#fff3e0'; });
            row.addEventListener('dragleave', () => { row.style.background = ''; });
            row.addEventListener('drop', (e) => {
                e.preventDefault();
                row.style.background = '';
                const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
                const toIndex = parseInt(row.dataset.index);
                if (fromIndex !== toIndex && window.currentScheduleData) {
                    const item = window.currentScheduleData.splice(fromIndex, 1)[0];
                    window.currentScheduleData.splice(toIndex, 0, item);
                    ScheduleModule.renderTaskEditorRows(window.currentScheduleData, activeFilter);
                }
            });

            tbody.appendChild(row);
        }

        const status = document.getElementById('task-editor-status');
        if (status) status.textContent = `${filteredTasks.length} of ${tasks.length} tasks shown.`;
    },

    saveTaskEdits: async () => {
        const tbody = document.getElementById('floating-task-body');
        if (!tbody || !AppState.currentJobNo) return;

        let siteData = await window.DB.getSiteData(AppState.currentJobNo);
        if (!siteData) siteData = { jobNo: AppState.currentJobNo, scheduleOverrides: [], customTasks: [] };
        if (!Array.isArray(siteData.scheduleOverrides)) siteData.scheduleOverrides = [];

        const rows = tbody.querySelectorAll('tr');
        rows.forEach(row => {
            const id = parseInt(row.dataset.id);
            const name = row.querySelector('.edit-name')?.value;
            const start = row.querySelector('.edit-start')?.value;
            const end = row.querySelector('.edit-end')?.value;
            const duration = parseInt(row.querySelector('.edit-duration')?.value);
            const uniformatContainer = row.querySelector('.edit-uniformat-container');
            const uniformat = uniformatContainer ? uniformatContainer.dataset.value : row.querySelector('.edit-uniformat')?.value;

            if (!id) return;

            const existing = siteData.scheduleOverrides.find(o => o.id === id);
            if (existing) {
                if (name) existing.name = name;
                if (start) existing.start = start;
                if (end) existing.end = end;
                if (!isNaN(duration)) existing.duration = duration;
                if (uniformat !== undefined) existing.uniformat = uniformat;
            } else {
                siteData.scheduleOverrides.push({ id, name, start, end, duration, uniformat });
            }
        });

        await window.DB.putSiteData(siteData);
        const status = document.getElementById('task-editor-status');
        if (status) status.textContent = '✅ Saved and Synced!';
        setTimeout(() => { if (status) status.textContent = ''; }, 2000);

        ScheduleModule.render(AppState.currentJobNo);
    },

    autoAssignUniFormat: () => {
        const tbody = document.getElementById('floating-task-body');
        if (!tbody || !window.UniFormatDB) {
            alert('UniFormat Database not loaded or Task Editor table not found.');
            return;
        }

        const rows = tbody.querySelectorAll('tr');
        let count = 0;
        rows.forEach(row => {
            const nameInput = row.querySelector('.edit-name');
            const uniContainer = row.querySelector('.edit-uniformat-container');

            // Only auto-assign if the container has no value set yet
            if (nameInput && uniContainer && !uniContainer.dataset.value?.trim()) {
                const result = window.UniFormatDB.autoClassify(nameInput.value);
                if (result) {
                    const code = typeof result === 'object' ? result.code : result;
                    if (code) {
                        uniContainer.dataset.value = code;
                        // Highlight the row to indicate auto-assignment
                        row.style.background = '#fef9c3';
                        row.title = `Auto-assigned: ${code}`;

                        // Re-create the dropdown to show the newly selected value
                        const highlighted = window.BimDesignerModule?.getBimCodes?.() ?? new Set();
                        UniFormatDropdownUtil.create(uniContainer, {
                            items: window.UniFormatDB.data,
                            highlightCodes: highlighted,
                            selectedValue: code,
                            highlightMode: true,
                            placeholder: 'Type UniFormat...',
                            onSelect: (val) => {
                                uniContainer.dataset.value = val;
                                row.style.background = ''; // Clear highlight on manual override
                            }
                        });
                        count++;
                    }
                }
            }
        });

        const status = document.getElementById('task-editor-status');
        if (status) status.textContent = `🤖 Auto-assigned ${count} UniFormat codes. Highlighted rows need review. Click Save when done.`;
    },

    _makePanelDraggable(panel, header) {
        if (!panel || !header) return; // Null check to prevent onmousedown error

        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        header.onmousedown = (e) => {
            if (e.target.tagName === 'BUTTON') return;
            e.preventDefault();
            pos3 = e.clientX; pos4 = e.clientY;
            document.onmouseup = () => { document.onmouseup = null; document.onmousemove = null; };
            document.onmousemove = (ev) => {
                ev.preventDefault();
                pos1 = pos3 - ev.clientX; pos2 = pos4 - ev.clientY;
                pos3 = ev.clientX; pos4 = ev.clientY;
                panel.style.top = (panel.offsetTop - pos2) + 'px';
                panel.style.left = (panel.offsetLeft - pos1) + 'px';
                panel.style.right = 'auto';
            };
        };
    }
};

// --- UI: Floor Selector ---

function getFloorGroupsFromConfig(configStr) {
    const levels = { basement: 0, ground: 0, podium: 0, mezzanine: 0, typical: 0, roof: 0 };
    if (!configStr) return [];

    const parts = configStr.split('+');
    parts.forEach(part => {
        const p = part.trim();
        const match = p.match(/^(\d*)([BGPMTR])$/i);
        if (match) {
            const count = match[1] === '' ? 1 : parseInt(match[1], 10);
            const type = match[2].toUpperCase();
            switch (type) {
                case 'B': levels.basement = count; break;
                case 'G': levels.ground = count; break;
                case 'P': levels.podium = count; break;
                case 'M': levels.mezzanine = count; break;
                case 'R': levels.roof = count; break;
            }
        } else if (/^\d+$/.test(p)) {
            levels.typical = parseInt(p, 10);
        }
    });

    const groups = [];
    for (let i = 0; i < levels.basement; i++) groups.push({ label: `B${levels.basement - i}`, id: `b${levels.basement - i}` });
    for (let i = 0; i < levels.ground; i++) groups.push({ label: 'GF', id: 'gf' });
    for (let i = 0; i < levels.podium; i++) groups.push({ label: `P${i + 1}`, id: `p${i + 1}` });
    for (let i = 0; i < levels.mezzanine; i++) groups.push({ label: 'MZ', id: 'm' });
    for (let i = 1; i <= levels.typical; i++) groups.push({ label: `F${i}`, id: `f${i}` });
    for (let i = 0; i < levels.roof; i++) groups.push({ label: 'RF', id: 'rf' });

    return groups;
}

export function renderFloorSelector(project) {
    const containers = [
        document.getElementById('floor-selector-container'),
        document.getElementById('floor-selector-container1')
    ].filter(Boolean);

    if (containers.length === 0) return;

    // Use dynamic floors from project config
    const dynamicFloors = project ? getFloorGroupsFromConfig(project.configStr) : [];
    
    const floors = [
        { id: 'all', label: 'All' },
        ...dynamicFloors,
        { id: 'ext', label: 'EXT' }
    ];

    containers.forEach(container => {
        let html = '';
        floors.forEach(f => {
            const active = AppState.currentFloorFilter === f.id ? 'active' : '';
            html += `<button class="floor-btn ${active}" data-floor="${f.id}" title="${f.label}">${f.label}</button>`;
        });
        container.innerHTML = html;
        
        // Ensure buttons wrap nicely and look like buttons
        container.style.display = 'flex';
        container.style.flexWrap = 'wrap';
        container.style.gap = '5px';
        container.style.marginBottom = '15px';
    });
}
export function renderFloorSelectorxx() {
    const container = document.getElementById('floor-selector-container');
    const container1 = document.getElementById('floor-selector-container1');
    if (!container) return;
    // cacheDomElements();
    const floors = [
        { id: 'all', label: 'All Levels' },
        { id: 'sub', label: 'Substructure' },
        { id: 'gf', label: 'Ground Floor' },
        { id: '1', label: 'First Floor' },
        { id: 'roof', label: 'Roof' },
        { id: 'ext', label: 'External' }
    ];
    let html = '';
    floors.forEach(f => {
        const active = AppState.currentFloorFilter === f.id ? 'active' : '';
        html += `<button class="floor-btn ${active}" data-floor="${f.id}">${f.label}</button>`;
    });
    if (DOMElements.floorSelectorContainer) {
        // alert('ggggggg');        
        DOMElements.floorSelectorContainer.innerHTML = html;

    }
}


export async function showNewTaskModal() {
    if (!AppState.currentJobNo) return alert("Select a project first.");

    if (!window.UrbanAxisSchedule) {
        console.error("Gantt Chart library not loaded.");
        return alert("Schedule module not fully loaded. Please try again later.");
    }

    const { newTaskDependency } = window.DOMElements;
    if (newTaskDependency) {
        newTaskDependency.innerHTML = '<option value="">-- No Dependency --</option>';
        const project = await window.DB.getProject(AppState.currentJobNo);
        let siteData = await window.DB.getSiteData(AppState.currentJobNo);

        // FIX: Handle undefined siteData
        if (!siteData) siteData = { scheduleOverrides: [], customTasks: [] };
        if (!Array.isArray(siteData.scheduleOverrides)) siteData.scheduleOverrides = [];

        const template = window.VILLA_SCHEDULE_TEMPLATE || [];
        const currentTasks = window.UrbanAxisSchedule.calculateDynamicSchedule(project, template, siteData.scheduleOverrides);

        currentTasks.forEach(t => {
            newTaskDependency.innerHTML += `<option value="${t.id}">${t.name}</option>`;
        });
    }

    if (window.DOMElements.newTaskModal) window.DOMElements.newTaskModal.style.display = 'flex';
}

export async function saveNewTask() {
    const { newTaskName, newTaskDuration, newTaskFloor, newTaskDependency, newTaskModal } = window.DOMElements;
    const name = newTaskName.value;
    const dur = parseInt(newTaskDuration.value) || 5;
    const floor = newTaskFloor.value;
    const dep = newTaskDependency.value;

    if (!name) return alert("Task Name is required");

    let siteData = await window.DB.getSiteData(AppState.currentJobNo);
    if (!siteData) siteData = { jobNo: AppState.currentJobNo, customTasks: [], scheduleOverrides: [] };
    if (!siteData.customTasks) siteData.customTasks = [];

    const newId = 10000 + siteData.customTasks.length + 1;
    const newTask = {
        id: newId, name, duration: dur, floor,
        dependencies: dep ? [parseInt(dep)] : [],
        startOffset: 0
    };

    siteData.customTasks.push(newTask);
    await window.DB.putSiteData(siteData);

    if (newTaskModal) newTaskModal.style.display = 'none';
    ScheduleModule.render(AppState.currentJobNo);
}
export async function showNewTaskModalxxx() {
    if (!AppState.currentJobNo) return alert("Select a project first.");
    // alert('fffff1');
    // FIX: Check if Schedule Library is loaded before using it
    if (!window.UrbanAxisSchedule) {
        // alert('fffff2');
        console.error("Gantt Chart library not loaded.");
        return alert("Schedule module not fully loaded. Please try again later.");
    }
    // alert('fffff3');

    if (DOMElements.newTaskDependency) {
        // alert('fffff4');
        DOMElements.newTaskDependency.innerHTML = '<option value="">-- No Dependency --</option>';
        const project = await window.DB.getProject(AppState.currentJobNo);
        let siteData = await window.DB.getSiteData(AppState.currentJobNo);
        // FIX: Ensure siteData and array exist
        if (!siteData) siteData = { scheduleOverrides: [], customTasks: [] };
        if (!Array.isArray(siteData.scheduleOverrides)) siteData.scheduleOverrides = [];
        const template = window.VILLA_SCHEDULE_TEMPLATE || [];
        const currentTasks = window.UrbanAxisSchedule.calculateDynamicSchedule(project, template, siteData.scheduleOverrides);

        currentTasks.forEach(t => {
            DOMElements.newTaskDependency.innerHTML += `<option value="${t.id}">${t.name}</option>`;
        });
    }
    // alert('fffff5');
    if (DOMElements.newTaskModal) DOMElements.newTaskModal.style.display = 'flex';
}

export async function saveNewTaskxxx() {
    const name = DOMElements.newTaskName.value;
    const dur = parseInt(DOMElements.newTaskDuration.value) || 5;
    const floor = DOMElements.newTaskFloor.value;
    const dep = DOMElements.newTaskDependency.value;

    if (!name) return alert("Task Name is required");

    let siteData = await window.DB.getSiteData(AppState.currentJobNo);
    if (!siteData) siteData = { jobNo: AppState.currentJobNo, customTasks: [], scheduleOverrides: [] };
    // alert('siteData');
    // alert(siteData);
    if (!siteData.customTasks) siteData.customTasks = [];

    const newId = 10000 + siteData.customTasks.length + 1;
    const newTask = {
        id: newId,
        name: name,
        duration: dur,
        floor: floor,
        dependencies: dep ? [parseInt(dep)] : [],
        startOffset: 0
    };

    siteData.customTasks.push(newTask);
    await window.DB.putSiteData(siteData);

    if (DOMElements.newTaskModal) DOMElements.newTaskModal.style.display = 'none';
    ScheduleModule.render(AppState.currentJobNo);
}

// --- GANTT & BIM ---
export async function getProjectSchedule(projectData, siteData) {


    const dateStr = projectData.agreementDate || new Date().toISOString().split('T')[0];
    const projectStartDate = new Date(dateStr);
    // alert('getProjectSchedule1:');
    // alert(getProjectSchedule);
    // Combine Template with Custom Tasks
    const customTasks = (siteData && siteData.customTasks) ? siteData.customTasks : [];
    
    // MODIFICATION: Use project-specific template if available, fallback to global Villa template
    let baseTemplate = [];
    const tName = String(projectData.scheduleTemplate || projectData.projectType || 'Villa').toLowerCase();
    if (window.ALL_PROJECT_TEMPLATES && window.ALL_PROJECT_TEMPLATES[tName]) {
        baseTemplate = window.ALL_PROJECT_TEMPLATES[tName];
    } else {
        baseTemplate = window.VILLA_SCHEDULE_TEMPLATE || [];
    }

    let allTemplates = [...baseTemplate, ...customTasks];
    console.log('allTemplates:');
    console.log(allTemplates);
    // FIX: Ensure array for calculation
    const overrides = (siteData && Array.isArray(siteData.scheduleOverrides)) ? siteData.scheduleOverrides : [];
    //Calculate schedule
    const schedule = window.UrbanAxisSchedule.calculateDynamicSchedule(projectData, allTemplates, overrides);
    
    // Attach UniFormat codes from CBS-WBS mapping
    const uMappings = (siteData && siteData.boqUniformatMapping) ? siteData.boqUniformatMapping : {};
    schedule.forEach(t => {
        let uCode = uMappings['task_' + t.id] || t.tenderCode || t.uniformat;
        // Append floor if missing and floor exists
        if (uCode && t.floor && t.floor !== 'all' && !String(uCode).includes('.')) {
            uCode = `${uCode}.${String(t.floor).toLowerCase()}`;
        }
        if (uCode) t.uniformat = uCode;
    });

    // Map baseline data if exists
    if (siteData && siteData.baselineSchedule) {
        const baselineMap = new Map(siteData.baselineSchedule.map(b => [b.id, b]));
        schedule.forEach(t => {
            const b = baselineMap.get(t.id);
            if (b) {
                t.baselineStart = b.start;
                t.baselineEnd = b.end;
            }
        });
    }
    return schedule;
}

export async function setupSimulationControls(schedule) {
    console.log('play simulation..');
    const playBtn = document.getElementById('play-simulation-btn');
    const slider = document.getElementById('simulation-slider');
    const dateDisplay = document.getElementById('simulation-date-display');
    const gotoCurrentDateBtn = document.getElementById('goto-current-date-btn');
    const playBtn1 = document.getElementById('play-simulation-btn1');
    const slider1 = document.getElementById('simulation-slider1');
    const dateDisplay1 = document.getElementById('simulation-date-display1');
    const gotoCurrentDateBtn1 = document.getElementById('goto-current-date-btn1');
    const activeTasksList2 = document.getElementById('active-tasks-list2');
    console.log('activeTasksList2 :' + activeTasksList2);
//alert ('hhhh');
    const sliders = [slider, slider1].filter(Boolean);
    const playBtns = [playBtn, playBtn1].filter(Boolean);
    const dateDisplays = [dateDisplay, dateDisplay1].filter(Boolean);
    const gotoBtns = [gotoCurrentDateBtn, gotoCurrentDateBtn1].filter(Boolean);

    if (!schedule || schedule.length === 0) return;

    const parseDate = window.UrbanAxisSchedule?.parseLocal || ((d) => new Date(d));
    const validTasks = schedule.filter(t => !isNaN(parseDate(t.start).getTime()));
    if (validTasks.length === 0) return;

    const startTimes = validTasks.map(t => parseDate(t.start).getTime());
    const endTimes = validTasks.map(t => parseDate(t.end).getTime());
    const minTime = Math.min(...startTimes);
    const maxTime = Math.max(...endTimes);
    const totalDays = Math.ceil((maxTime - minTime) / (1000 * 60 * 60 * 24)) + 5;

    sliders.forEach(slider => {
        slider.min = 0;
        slider.max = totalDays;
        slider.value = 0;
    });

    // Preload BOQ data and CBS-WBS links for cost calculations
    let boqData = [];
    let boqMappings = {};
    let cbsWbsLinks = {};
    let totalLinkedBudget = 0;
    try {
        if (AppState.currentJobNo) {
            const siteData = await window.DB.getSiteData(AppState.currentJobNo);
            if (siteData) {
                boqData = siteData.boq || [];
                boqMappings = siteData.boqUniformatMapping || {};
                cbsWbsLinks = siteData.cbsWbsLinks || {};
            }
        }
    } catch (e) { console.warn('Could not load BOQ for simulation cost:', e); }

    const getTaskCost = (task) => {
        // Method 1: via CBS-WBS direct links (highest priority)
        const directLinks = cbsWbsLinks[task.id] || [];
        if (directLinks.length > 0) {
            return boqData
                .filter(item => directLinks.includes(item.id))
                .reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);
        }
        // Method 2: via UniFormat code matching
        console.log('task.uniformat :' + task.uniformat);
           console.log('boqMappings :' );
           console.log(boqMappings);
        if (!task.uniformat) return 0;
        const mappedBoqIds = Object.entries(boqMappings)
            .filter(([, uniCode]) => uniCode === task.uniformat)
            .map(([boqId]) => boqId);
           console.log('mappedBoqIds :' + mappedBoqIds); 
        if (mappedBoqIds.length === 0) return 0;
        return boqData
            .filter(item => mappedBoqIds.includes(item.id))
            .reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);
    };

    // Pre-calculate total linked budget for burnout display
    validTasks.forEach(task => { totalLinkedBudget += getTaskCost(task); });

    const updateViz = () => {
        const currentDays = parseInt(sliders[0].value);
        const currentDate = new Date(minTime + (currentDays * 24 * 60 * 60 * 1000));
        const currentTime = currentDate.getTime();
        dateDisplays.forEach(display => display.textContent = currentDate.toDateString());

        if (window.BIMViewer && typeof window.BIMViewer.updateSimulation === 'function') {
            window.BIMViewer.updateSimulation(currentDate);
        }
        if (window.UrbanAxisSchedule && typeof window.UrbanAxisSchedule.updateSimulationDate === 'function') {
            window.UrbanAxisSchedule.updateSimulationDate(currentDate);
        }

        if (activeTasksList2) {
            let completedCount = 0;
            let totalCostDone = 0;
            let activeHTML = '';
            let upcomingHTML = '';

            for (const task of validTasks) {
                const tStart = parseDate(task.start).getTime();
                const tEnd = parseDate(task.end).getTime();
                const taskCost = getTaskCost(task);

                if (currentTime >= tEnd) {
                    completedCount++;
                    totalCostDone += taskCost;
                } else if (currentTime >= tStart && currentTime < tEnd) {
                    const elapsed = currentTime - tStart;
                    const duration = tEnd - tStart;
                    const pct = Math.min(100, Math.round((elapsed / duration) * 100));
                    const costDone = taskCost * (pct / 100);
                    totalCostDone += costDone;

                    const barColor = pct > 75 ? '#28a745' : pct > 40 ? '#ffc107' : '#17a2b8';
                    activeHTML += `
                        <li style="margin-bottom:8px; padding:6px 8px; background:#f0f8ff; border-left:4px solid ${barColor}; border-radius:4px; font-size:12px;">
                            <div style="display:flex; justify-content:space-between; align-items:center;">
                                <strong>${task.name}</strong>
                                <span style="font-weight:bold; color:${barColor};">${pct}%</span>
                            </div>
                            <div style="background:#e9ecef; border-radius:3px; height:6px; margin:4px 0;">
                                <div style="background:${barColor}; height:100%; width:${pct}%; border-radius:3px; transition:width 0.15s;"></div>
                            </div>
                            <div style="display:flex; justify-content:space-between; font-size:10px; color:#666;">
                                <span>Floor: ${task.floor || '-'}</span>
                                <span style="color:#28a745; font-weight:bold;">${taskCost > 0 ? 'AED ' + costDone.toLocaleString(undefined, {maximumFractionDigits:0}) : ''}</span>
                            </div>
                        </li>`;
                } else if (tStart > currentTime && tStart - currentTime < 7 * 24 * 60 * 60 * 1000) {
                    const daysUntil = Math.ceil((tStart - currentTime) / (1000 * 60 * 60 * 24));
                    upcomingHTML += `
                        <li style="margin-bottom:4px; padding:4px 8px; background:#fff8e1; border-left:3px solid #ff9800; border-radius:3px; font-size:11px; color:#666;">
                            ⏳ <strong>${task.name}</strong> — starts in ${daysUntil} day${daysUntil > 1 ? 's' : ''}
                        </li>`;
                }
            }

            const overallPct = validTasks.length > 0 ? Math.round((completedCount / validTasks.length) * 100) : 0;
            // Budget burnout calculation
            const burnoutPct = totalLinkedBudget > 0 ? Math.min(100, (totalCostDone / totalLinkedBudget) * 100) : 0;
            const burnoutColor = burnoutPct > 90 ? '#dc3545' : burnoutPct > 70 ? '#ffc107' : '#28a745';

            activeTasksList2.innerHTML = `
                <div style="background:linear-gradient(135deg,#1a237e,#283593); color:white; padding:10px 12px; border-radius:6px; margin-bottom:10px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                        <h5 style="margin:0; font-size:13px;">📊 Project Progress</h5>
                        <span style="font-size:18px; font-weight:bold;">${overallPct}%</span>
                    </div>
                    <div style="background:rgba(255,255,255,0.2); border-radius:4px; height:8px;">
                        <div style="background:#4caf50; height:100%; width:${overallPct}%; border-radius:4px; transition:width 0.15s;"></div>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:10px; margin-top:5px; opacity:0.85;">
                        <span>${completedCount}/${validTasks.length} tasks done</span>
                        <span>Cost: AED ${totalCostDone.toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                    </div>
                </div>
                ${totalLinkedBudget > 0 ? `
                <div style="background:#f8f9fa; border:1px solid #ddd; padding:8px 10px; border-radius:6px; margin-bottom:10px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                        <h6 style="margin:0; font-size:11px; color:#333;">💰 Budget Burnout</h6>
                        <span style="font-size:12px; font-weight:bold; color:${burnoutColor};">${burnoutPct.toFixed(1)}%</span>
                    </div>
                    <div style="background:#e9ecef; border-radius:3px; height:6px; margin-bottom:4px;">
                        <div style="background:${burnoutColor}; height:100%; width:${burnoutPct}%; border-radius:3px; transition:width 0.15s;"></div>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:9px; color:#666;">
                        <span>Spent: AED ${totalCostDone.toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                        <span>Budget: AED ${totalLinkedBudget.toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                    </div>
                </div>` : ''}
                ${activeHTML ? '<h6 style="margin:4px 0; font-size:11px; color:#1565c0;">🔨 Active Tasks</h6><ul style="list-style:none; padding:0; margin:0;">' + activeHTML + '</ul>' : ''}
                ${upcomingHTML ? '<h6 style="margin:8px 0 4px; font-size:11px; color:#ef6c00;">⏳ Coming Up</h6><ul style="list-style:none; padding:0; margin:0;">' + upcomingHTML + '</ul>' : ''}
                ${!activeHTML && !upcomingHTML ? '<p style="color:#999; font-size:12px; text-align:center;">No active tasks at this date.</p>' : ''}
            `;
        }
    };
console.log('updateViz :' + updateViz);
console.log('validTasks :' + validTasks);

    sliders.forEach((slider, index) => {
        slider.oninput = () => {
            const otherSlider = sliders[1 - index];
            if (otherSlider) otherSlider.value = slider.value;
            updateViz();
        };
    });

    const togglePlay = () => {
        if (AppState.simulationInterval) {
            clearInterval(AppState.simulationInterval);
            AppState.simulationInterval = null;
            playBtns.forEach(btn => btn.textContent = "▶ Play");
        } else {
            playBtns.forEach(btn => btn.textContent = "⏸ Pause");
            AppState.simulationInterval = setInterval(() => {
                let val = parseInt(sliders[0].value);
                if (val >= sliders[0].max) {
                    togglePlay();
                } else {
                    sliders.forEach(slider => slider.value = val + 1);
                    updateViz();
                }
            }, AppState.simulationSpeed || 100);
        }
    };

    const jumpToToday = () => {
        const today = new Date();
        const daysSinceStart = Math.ceil((today.getTime() - minTime) / (1000 * 60 * 60 * 24));
        const sliderValue = Math.max(0, Math.min(totalDays, daysSinceStart));
        sliders.forEach(slider => slider.value = sliderValue);
        updateViz();
    };

    playBtns.forEach(btn => btn.onclick = togglePlay);
    gotoBtns.forEach(btn => btn.onclick = jumpToToday);

    updateViz();
}

export async function handleGanttUpdate(update, currentJobNo) {
    if (!currentJobNo) return;
    try {
        let siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData) siteData = { jobNo: currentJobNo, scheduleOverrides: [], customTasks: [] };
        siteData.scheduleOverrides = siteData.scheduleOverrides || [];

        const project = await window.DB.getProject(currentJobNo);
        const currentSchedule = await getProjectSchedule(project, siteData);
        const targetTask = currentSchedule.find(t => t.id === update.id);
        
        if (!targetTask) return;

        const mode = document.getElementById('reschedule-mode-select')?.value || 'manual';

        if (mode === 'ripple') {
            // Ripple Effect: Push all successors by the same delta
            const oldStart = window.UrbanAxisSchedule.parseLocal(targetTask.start);
            const newStart = window.UrbanAxisSchedule.parseLocal(update.start);
            const deltaMs = newStart.getTime() - oldStart.getTime();
            const deltaDays = Math.round(deltaMs / (1000 * 60 * 60 * 24));

            if (deltaDays !== 0) {
                // Find all recursive successors
                const affectedIds = new Set();
                const findSuccessors = (id) => {
                    currentSchedule.filter(t => (t.dependencies || []).includes(id)).forEach(child => {
                        if (!affectedIds.has(child.id)) {
                            affectedIds.add(child.id);
                            findSuccessors(child.id);
                        }
                    });
                };
                findSuccessors(update.id);

                affectedIds.forEach(id => {
                    const task = currentSchedule.find(t => t.id === id);
                    if (task) {
                        const s = window.UrbanAxisSchedule.parseLocal(task.start);
                        const e = window.UrbanAxisSchedule.parseLocal(task.end);
                        s.setDate(s.getDate() + deltaDays);
                        e.setDate(e.getDate() + deltaDays);
                        
                        applyOverride(siteData, id, window.UrbanAxisSchedule.formatDateLocal(s), window.UrbanAxisSchedule.formatDateLocal(e));
                    }
                });
                
                if (affectedIds.size > 0) {
                    if (!confirm(`Ripple Effect: Shifting ${affectedIds.size} legacy/dependent tasks by ${deltaDays} days. Continue?`)) return;
                }
            }
        } else if (mode === 'squeeze') {
            // Squeeze Mode: Only update specific task
            console.log("Squeeze mode: Updating current task only.");
        }

        // Apply main update override
        applyOverride(siteData, update.id, update.start, update.end, update.dependencies);

        await window.DB.putSiteData(siteData);
        await ScheduleModule.render(currentJobNo);
    } catch (error) {
        console.error("Failed to update schedule override:", error);
    }
}

function applyOverride(siteData, id, start, end, dependencies) {
    let override = siteData.scheduleOverrides.find(o => o.id === id);
    if (override) {
        override.start = start;
        override.end = end;
        if (dependencies !== undefined) override.dependencies = dependencies;
    } else {
        siteData.scheduleOverrides.push({ id, start, end, dependencies });
    }
}

export async function renderGanttChart() {
    if (!AppState.currentJobNo) return;
    return await ScheduleModule.render(AppState.currentJobNo);
}