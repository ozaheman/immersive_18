App.ProjectTabs.Schedule = (() => {
    let keynotesData = [];
    let uniformatMapping = {}; // keynote -> uniformat code map
    let uniformatAllData = []; // merged data from all uniformat/*.js files
    const DOM = {};

    // MODIFICATION: HTML for the tab is now stored here for self-containment.
    const TAB_STYLE = `
        <style>
            .output-table tr.drag-over {
                border-top: 2px solid var(--primary-color, #007bff);
                background: #f0f7ff;
            }
            /* Hide number spinners */
            input::-webkit-outer-spin-button,
            input::-webkit-inner-spin-button {
                -webkit-appearance: none;
                margin: 0;
            }
            input[type=number] {
                -moz-appearance: textfield;
            }
            .seq-input {
                width: 40px !important;
                border: 1px solid transparent !important;
                background: transparent !important;
                text-align: center;
                font-size: 13px;
                color: #333;
                cursor: pointer;
            }
            .seq-input:hover, .seq-input:focus {
                border: 1px solid #ccc !important;
                background: #fff !important;
                cursor: text;
            }
        </style>
    `;
    const TAB_HTML = TAB_STYLE + `
        <h3>Manage Schedule Tasks</h3>
        <p>Add tasks from the standard keynote list or create custom tasks. These will appear on the Gantt Chart preview.</p>
        <div class="schedule-controls" style="margin-bottom: 20px; display: flex; align-items: center; gap: 20px; flex-wrap: wrap; background: #f9f9f9; padding: 15px; border-radius: 8px; border: 1px solid #eee;">
            <div class="control-group">
                <label style="font-weight: bold; margin-right: 8px;">Project Start Date:</label>
                <input type="date" id="project-start-date" style="padding: 6px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px;">
            </div>
            <div class="control-group">
                <label style="font-weight: bold; margin-right: 8px;">Schedule Template:</label>
                <select id="project-schedule-template" style="padding: 6px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px;">
                    <option value="Villa">Villa Group</option>
                    <option value="Building">Residential Building (G+10)</option>
                    <option value="Tower">High-rise Tower (52F)</option>
                    <option value="Warehouse">Warehouse Complex</option>
                </select>
            </div>
            <div class="control-group">
                <label style="font-weight: bold; margin-right: 8px;">Filter by Floor:</label>
                <select id="project-floor-filter" style="padding: 6px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px;">
                    <option value="all">All Floors</option>
                </select>
            </div>
            <div class="control-group">
                <label style="font-weight: bold; margin-right: 8px;">Search Tasks:</label>
                <input type="text" id="project-task-search" placeholder="Search task name..." style="padding: 6px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; width: 200px;">
            </div>
            <div class="control-actions">
                <button id="generate-from-scope-btn" class="secondary-button" style="margin-right: 10px;">Generate from Scope</button>
                <button id="add-schedule-task-btn" class="primary-button" style="margin-right: 10px;">Add New Task</button>
                <button id="calculate-cpm-btn" class="secondary-button">Calculate Critical Path</button>
            </div>
            <style>
                .gantt-checkbox-container {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 12px;
                    padding: 10px;
                    background: #f8f9fa;
                    border-radius: 8px;
                    border: 1px solid #e0e0e0;
                    margin-top: 15px;
                    align-items: center;
                }
                .gantt-checkbox-label {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                    font-size: 13px;
                    font-weight: 500;
                    color: #444;
                    padding: 6px 10px;
                    border-radius: 6px;
                    transition: background 0.2s, box-shadow 0.2s;
                    border: 1px solid transparent;
                }
                .gantt-checkbox-label:hover {
                    background: #fff;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                    border-color: #ddd;
                }
                .gantt-checkbox-label input[type="checkbox"] {
                    width: 16px;
                    height: 16px;
                    cursor: pointer;
                    accent-color: #4363d8;
                }
                .gantt-divider {
                    width: 1px;
                    height: 24px;
                    background: #ddd;
                    margin: 0 5px;
                }
            </style>
            <div class="gantt-checkbox-container">
                <label class="gantt-checkbox-label"><input type="checkbox" id="show-baseline-toggle" checked> Show Baseline</label>
                <label class="gantt-checkbox-label"><input type="checkbox" id="show-connections-toggle" checked> Connections</label>
                <label class="gantt-checkbox-label"><input type="checkbox" id="unify-branches-toggle"> Unified Branches</label>
                <div class="gantt-divider"></div>
                <label class="gantt-checkbox-label"><input type="checkbox" id="show-branch-names-toggle"> Branch Names</label>
                <label class="gantt-checkbox-label"><input type="checkbox" id="color-code-floors-toggle"> Floor Colors</label>
                <div class="gantt-divider"></div>
                <label class="gantt-checkbox-label"><input type="checkbox" id="show-current-date-toggle" checked> Current Date</label>
                <label class="gantt-checkbox-label"><input type="checkbox" id="show-7d-lookahead-toggle"> 7D Lookahead</label>
                <label class="gantt-checkbox-label"><input type="checkbox" id="show-14d-lookahead-toggle"> 14D Lookahead</label>
                <div class="gantt-divider"></div>
                <div class="gantt-divider"></div>
                <label class="gantt-checkbox-label">Zoom Scale:
                    <select id="show-zoom-toggle" style="padding: 4px; border-radius: 4px; border: 1px solid #ccc; font-size: 12px;">
                        <option value="day">Day</option>
                        <option value="week">Week</option>
                        <option value="month" selected>Month</option>
                        <option value="year">Year</option>
                        <option value="2y">2 Year</option>
                        <option value="3y">3 Year</option>
                        <option value="6y">6 Year</option>
                    </select>
                </label>
            </div>
        </div>
        <div class="table-container" style="margin-top: 15px;">
            <table class="output-table">
                <thead>
                    <tr>
                        <th style="width: 50px;">Seq</th>
                        <th style="width: 80px;">ID</th>
                        <th>Task Name</th>
                        <th style="width: 100px;">Duration</th>
                        <th style="width: 120px;">Start Date</th>
                        <th>Dependencies</th>
                        <th style="width: 120px;">Actions</th>
                    </tr>
                </thead>
                <tbody id="schedule-tasks-list-body"></tbody>
            </table>
        </div>
    `;

    function cacheDOM() {
        DOM.container = document.getElementById('schedule-tab');
        DOM.generateBtn = document.getElementById('generate-from-scope-btn');
        DOM.addBtn = document.getElementById('add-schedule-task-btn');
        DOM.taskListBody = document.getElementById('schedule-tasks-list-body');
        DOM.projectStartDate = document.getElementById('project-start-date');
        DOM.scheduleTemplate = document.getElementById('project-schedule-template');
        DOM.calculateCpmBtn = document.getElementById('calculate-cpm-btn');
        DOM.floorFilter = document.getElementById('project-floor-filter');
        DOM.taskSearch = document.getElementById('project-task-search');
        
        // Modal elements
        DOM.modal = document.getElementById('schedule-task-modal');
        DOM.modalCloseBtn = document.getElementById('schedule-task-modal-close-btn');
        DOM.modalTitle = document.getElementById('schedule-task-modal-title');
        DOM.saveBtn = document.getElementById('save-schedule-task-btn');
        
        // Form fields
        DOM.editId = document.getElementById('edit-task-id');
        DOM.keynoteSearch = document.getElementById('new-task-keynote-search'); // MODIFICATION: Cache search input
        DOM.keynoteSelect = document.getElementById('new-task-keynote-select');
        DOM.taskCode = document.getElementById('new-task-code');
        DOM.taskName = document.getElementById('new-task-name');
        DOM.taskDuration = document.getElementById('new-task-duration');
        DOM.taskStartDate = document.getElementById('new-task-start-date');
        DOM.taskFloor = document.getElementById('new-task-floor');
        DOM.dependencySelect = document.getElementById('new-task-dependency-select');
        DOM.taskUniformat        = document.getElementById('new-task-uniformat');
        DOM.taskUniformatSearch   = document.getElementById('new-task-uniformat-search');
        DOM.uniformatDropdownList = document.getElementById('uniformat-dropdown-list');
    }

    async function loadKeynotes() {
        if (keynotesData.length > 0) return;
        try {
            const response = await fetch('js/keynotes.txt');
            const text = await response.text();
            const lines = text.split('\n').filter(line => line.trim() !== '');
            
            const divisions = {};
            let mainDivisions = {};

            lines.forEach(line => {
                const parts = line.split('\t').map(p => p.trim());
                if(parts.length >= 2 && parts[0].endsWith('000')) {
                    mainDivisions[parts[0]] = parts[1];
                }
            });

            lines.forEach(line => {
                const parts = line.split('\t').map(p => p.trim());
                if (parts.length >= 3) {
                    const [code, desc, parentCode] = parts;
                     // Find the main division for this parent code. e.g., for 01500, find 01000
                    const mainDivCode = Object.keys(mainDivisions).find(div => parentCode >= div && parentCode < String(parseInt(div) + 1000));
                    if(mainDivCode) {
                        if (!divisions[mainDivCode]) {
                            divisions[mainDivCode] = { name: mainDivisions[mainDivCode], items: [] };
                        }
                        divisions[mainDivCode].items.push({ code, desc });
                    }
                }
            });

            // Populate select
            DOM.keynoteSelect.innerHTML = '<option value="">-- Select a Standard Task or Type Custom --</option>';
            const sortedDivCodes = Object.keys(divisions).sort();

            for (const divCode of sortedDivCodes) {
                const division = divisions[divCode];
                if (division.items.length > 0) {
                    const optgroup = document.createElement('optgroup');
                    optgroup.label = `${division.name}`;
                    division.items.sort((a,b) => a.code.localeCompare(b.code)).forEach(item => {
                        const option = document.createElement('option');
                        option.value = item.code;
                        option.textContent = `${item.code} - ${item.desc}`;
                        option.dataset.name = item.desc;
                        optgroup.appendChild(option);
                    });
                    DOM.keynoteSelect.appendChild(optgroup);
                }
            }

        } catch (error) {
            console.error("Failed to load keynotes.txt", error);
            DOM.keynoteSelect.innerHTML = '<option value="">-- Error loading tasks --</option>';
        }
    }

    async function loadUniformatMapping() {
        if (Object.keys(uniformatMapping).length > 0) return;
        try {
            const res = await fetch('js/keynote_to_uniformat_mapping.json');
            uniformatMapping = await res.json();
        } catch (e) {
            console.warn('Could not load keynote_to_uniformat_mapping.json', e);
        }
    }

    // Load all uniformat section data (A.js … Z.js + intro.js) via dynamic import
    async function loadUniformatData() {
        if (uniformatAllData.length > 0) return;
        const files = ['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'Z'];
        const results = await Promise.allSettled(
            files.map(f => import(`../uniformat/${f}.js`))
        );
        results.forEach(r => {
            if (r.status === 'fulfilled' && Array.isArray(r.value.data)) {
                uniformatAllData = uniformatAllData.concat(r.value.data);
            }
        });
    }

    // Show/filter uniformat dropdown items based on search text
    function filterUniformatDropdown(query) {
        const list = DOM.uniformatDropdownList;
        if (!list) return;
        const q = query.trim().toLowerCase();
        if (!q) { list.style.display = 'none'; return; }

        const matches = uniformatAllData.filter(item =>
            item.code.toLowerCase().includes(q) ||
            item.title.toLowerCase().includes(q) ||
            (item.keywords || '').toLowerCase().includes(q)
        ).slice(0, 60); // cap to 60 results for performance

        if (matches.length === 0) { list.style.display = 'none'; return; }

        list.innerHTML = matches.map(item => `
            <div class="uniformat-option" data-code="${item.code}"
                 style="padding:8px 12px; cursor:pointer; border-bottom:1px solid #f1f5f9;
                        display:flex; gap:10px; align-items:baseline;
                        ${item.level === 'L1' ? 'font-weight:bold; background:#f8fafc;' : ''}"
                 onmouseover="this.style.background='#eff6ff'" onmouseout="this.style.background='${item.level === 'L1' ? '#f8fafc' : '#fff'}'">
                <span style="font-family:monospace; color:#3b82f6; flex-shrink:0;">${item.code}</span>
                <span style="color:#334155;">${item.title}</span>
                <span style="color:#94a3b8; font-size:0.8em; margin-left:auto; flex-shrink:0;">${item.level || ''}</span>
            </div>
        `).join('');
        list.style.display = 'block';

        list.querySelectorAll('.uniformat-option').forEach(el => {
            el.addEventListener('mousedown', (e) => {
                e.preventDefault(); // keep focus on input
                const code = el.dataset.code;
                const title = el.querySelector('span:nth-child(2)').textContent;
                // Set the code on the main uniformat field (persisted on save)
                if (DOM.taskUniformat) DOM.taskUniformat.value = code;
                // Show code+title in search box as confirmation
                if (DOM.taskUniformatSearch) DOM.taskUniformatSearch.value = `${code} — ${title}`;
                list.style.display = 'none';
            });
        });
    }
    // MODIFICATION START: New function to filter keynote select options
    function filterKeynoteSelect() {
        const searchTerm = DOM.keynoteSearch.value.toLowerCase();
        const optgroups = DOM.keynoteSelect.getElementsByTagName('optgroup');

        for (let i = 0; i < optgroups.length; i++) {
            const optgroup = optgroups[i];
            const options = optgroup.getElementsByTagName('option');
            let hasVisibleOption = false;

            for (let j = 0; j < options.length; j++) {
                const option = options[j];
                const optionText = option.textContent.toLowerCase();

                if (optionText.includes(searchTerm)) {
                    option.style.display = '';
                    hasVisibleOption = true;
                } else {
                    option.style.display = 'none';
                }
            }

            if (hasVisibleOption) {
                optgroup.style.display = '';
            } else {
                optgroup.style.display = 'none';
            }
        }
    }
    // MODIFICATION END
    function bindEvents() {
        DOM.addBtn.addEventListener('click', () => showTaskModal());
        DOM.generateBtn.addEventListener('click', handleGenerateFromScope); // Add listener for new button
        DOM.calculateCpmBtn.addEventListener('click', calculateCPM);
        DOM.modalCloseBtn.addEventListener('click', () => DOM.modal.style.display = 'none');
        DOM.saveBtn.addEventListener('click', saveTask);
        DOM.taskListBody.addEventListener('click', handleListClick);
        
        // Drag and Drop listeners
        DOM.taskListBody.addEventListener('dragstart', handleDragStart);
        DOM.taskListBody.addEventListener('dragover', handleDragOver);
        DOM.taskListBody.addEventListener('drop', handleDrop);
        
        DOM.projectStartDate.addEventListener('change', async () => {
            const project = await DB.getProject(App.currentProjectJobNo);
            if (project) {
                project.startDate = DOM.projectStartDate.value;
                await DB.putProject(project);
                populateTabData(project);
                App.refreshCurrentPreview();
            }
        });
        DOM.scheduleTemplate.addEventListener('change', async () => {
            const project = await DB.getProject(App.currentProjectJobNo);
            if (project) {
                project.scheduleTemplate = DOM.scheduleTemplate.value;
                await DB.putProject(project);
                populateTabData(project);
                App.refreshCurrentPreview();
            }
        });
        DOM.floorFilter.addEventListener('change', () => populateTabData());
        DOM.taskSearch.addEventListener('input', () => populateTabData());
         DOM.keynoteSearch.addEventListener('input', filterKeynoteSelect); // MODIFICATION: Add listener
        DOM.keynoteSelect.addEventListener('change', () => {
            const selectedOption = DOM.keynoteSelect.options[DOM.keynoteSelect.selectedIndex];
            if (selectedOption && selectedOption.value) {
                DOM.taskCode.value = selectedOption.value;
                DOM.taskName.value = selectedOption.dataset.name;
                // Auto-fill Uniformat from keynote mapping
                const mapped = uniformatMapping[selectedOption.value] || '';
                if (DOM.taskUniformat) DOM.taskUniformat.value = mapped;
                // Also clear search box so user can see auto-fill result
                if (DOM.taskUniformatSearch) {
                    DOM.taskUniformatSearch.value = mapped ? `${mapped} (auto)` : '';
                    if (DOM.uniformatDropdownList) DOM.uniformatDropdownList.style.display = 'none';
                }
            }
        });

        // Uniformat live-search dropdown
        if (DOM.taskUniformatSearch) {
            DOM.taskUniformatSearch.addEventListener('input', async () => {
                await loadUniformatData(); // lazy load once
                filterUniformatDropdown(DOM.taskUniformatSearch.value);
            });
            DOM.taskUniformatSearch.addEventListener('blur', () => {
                // Delay so mousedown on a list item fires first
                setTimeout(() => {
                    if (DOM.uniformatDropdownList) DOM.uniformatDropdownList.style.display = 'none';
                }, 180);
            });
            DOM.taskUniformatSearch.addEventListener('focus', async () => {
                if (DOM.taskUniformatSearch.value.trim()) {
                    await loadUniformatData();
                    filterUniformatDropdown(DOM.taskUniformatSearch.value);
                }
            });
        }

        // Gantt Preview Controls (in index.html)
        const setBaselineBtn = document.getElementById('set-baseline-btn');
        if (setBaselineBtn) {
            setBaselineBtn.onclick = async () => {
                const project = await DB.getProject(App.currentProjectJobNo);
                if (!project) return;
                
                // Get ALL current tasks (including generated ones)
                const currentTasks = getProcessedSchedule(project);
                if (!currentTasks || currentTasks.length === 0) return;

                project.scheduleTasks = project.scheduleTasks || [];
                
                currentTasks.forEach(ct => {
                    let pt = project.scheduleTasks.find(t => t.id === ct.id);
                    if (!pt) {
                        // Create a persistent override for the generated task
                        pt = { 
                            id: ct.id, name: ct.name, 
                            start: ct.start, end: ct.end, 
                            duration: ct.duration, 
                            dependencies: ct.dependencies || [],
                            floor: ct.floor || '',
                            sequence: ct.sequence || 0
                        };
                        project.scheduleTasks.push(pt);
                    }
                    pt.baselineStart = ct.start;
                    pt.baselineEnd = ct.end;
                });

                await DB.putProject(project);
                App.refreshCurrentPreview();
                alert("Baseline set for all project tasks.");
            };
        }

        ['show-baseline-toggle', 'show-connections-toggle', 'unify-branches-toggle', 'show-connection-labels-toggle', 
         'show-branch-names-toggle', 'color-code-floors-toggle', 'show-vertical-grid-toggle', 'vertical-labels-toggle', 'show-zoom-toggle',
         'show-current-date-toggle', 'show-7d-lookahead-toggle', 'show-14d-lookahead-toggle'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.onchange = () => App.refreshCurrentPreview();
        });
    }
    
    async function handleListClick(e) {
        const target = e.target;
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;

        if (target.classList.contains('edit-task-btn')) {
            const taskId = target.dataset.id;
            // First search in processed schedule (which includes generated tasks)
            const tasks = getProcessedSchedule(project);
            const task = tasks.find(t => t.id === taskId);
            if (task) showTaskModal(task);
        } else if (target.classList.contains('delete-task-btn')) {
            const taskId = target.dataset.id;
            if (confirm('Are you sure you want to delete this task?')) {
                deleteTask(taskId);
            }
        }
    }
    async function handleGenerateFromScope() {
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) {
            alert("Please save the project first.");
            return;
        }

        if (!confirm("This will overwrite the current schedule with tasks generated from the project's scope and productivity rates. Continue?")) {
            return;
        }

        const SP = (typeof SiteProductivity !== 'undefined' ? SiteProductivity : null) || window.SiteProductivity;
        if (!SP) {
            alert("SiteProductivity module not loaded. Please refresh the page and try again.");
            return;
        }
        const newTasks = SP.generateScheduleFromScope(project);
        if (!newTasks || newTasks.length === 0) {
            alert("Could not generate schedule. Ensure project has a Built-Up Area defined.");
            return;
        }

        project.scheduleTasks = newTasks;
        await DB.putProject(project);
        populateTabData(project);
        App.refreshCurrentPreview();
        alert(`Generated ${newTasks.length} tasks based on project scope.`);
    }

    async function calculateCPM() {
        if (!App.currentProjectJobNo) return;
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;
        
        const tasks = getProcessedSchedule(project);
        if (tasks.length === 0) return;

        // Reset all critical flags first
        tasks.forEach(t => t.isCritical = false);

        // Calculate Early Finish for all tasks to find project end
        const taskEndDates = new Map();
        tasks.forEach(t => {
            const start = UrbanAxisSchedule.parseLocal(t.start);
            const end = new Date(start.getTime() + (t.duration - 1) * 86400000);
            taskEndDates.set(t.id, end.getTime());
        });

        let maxDate = 0;
        taskEndDates.forEach(date => { if (date > maxDate) maxDate = date; });

        // Identify tasks that end at the project max date (Initial Critical Tasks)
        const criticalIds = new Set();
        tasks.forEach(t => {
            if (taskEndDates.get(t.id) === maxDate) {
                criticalIds.add(t.id);
            }
        });

        // Backward Pass: If a task has a critical dependent, it might be critical
        let changed = true;
        while (changed) {
            changed = false;
            for (const t of tasks) {
                if (criticalIds.has(t.id)) continue;
                
                // Find all tasks that depend on this task 't'
                const dependents = tasks.filter(d => (d.dependencies || []).includes(t.id));
                
                // If any dependent is critical AND starts right when 't' ends, then 't' is critical
                const hasCriticalSuccessor = dependents.some(d => {
                    if (!criticalIds.has(d.id)) return false;
                    const dStart = UrbanAxisSchedule.parseLocal(d.start).getTime();
                    const tEndPlusOne = taskEndDates.get(t.id) + 86400000;
                    return dStart === tEndPlusOne;
                });

                if (hasCriticalSuccessor) {
                    criticalIds.add(t.id);
                    changed = true;
                }
            }
        }

        // Apply to project data
        project.scheduleTasks = project.scheduleTasks || [];
        tasks.forEach(t => {
            if (t.id && typeof t.id === 'string' && t.id.startsWith('T-')) { // Only update custom tasks back to project if they exist there
                const pt = project.scheduleTasks.find(s => s.id === t.id);
                if (pt) pt.isCritical = criticalIds.has(t.id);
            } else {
                 // For generated tasks, we might need a way to store their critical status if we want it persistent
                 // For now, let's just update the objects in memory which will be reflected in re-render
                 t.isCritical = criticalIds.has(t.id);
            }
        });
        
        // Since getProcessedSchedule might have mixed generated/custom, 
        // we'll update populateTabData to handle the visual state
        await DB.putProject(project);
        populateTabData(project);
        App.refreshCurrentPreview();
        alert("Critical Path Calculated! Critical tasks are highlighted in the table.");
    }

    let draggedTaskId = null;

    function handleDragStart(e) {
        const tr = e.target.closest('tr');
        if (!tr) return;
        draggedTaskId = tr.dataset.id;
        e.dataTransfer.setData('text/plain', draggedTaskId);
        tr.style.opacity = '0.5';
    }

    function handleDragOver(e) {
        e.preventDefault();
        const tr = e.target.closest('tr');
        if (tr) tr.classList.add('drag-over');
    }

    async function handleDrop(e) {
        e.preventDefault();
        const tr = e.target.closest('tr');
        if (tr) tr.classList.remove('drag-over');
        
        const targetId = tr?.dataset.id;
        if (!targetId || targetId === draggedTaskId) return;

        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;

        const tasks = getProcessedSchedule(project);
        const draggedIndex = tasks.findIndex(t => t.id === draggedTaskId);
        const targetIndex = tasks.findIndex(t => t.id === targetId);

        if (draggedIndex === -1 || targetIndex === -1) return;

        const [movedTask] = tasks.splice(draggedIndex, 1);
        tasks.splice(targetIndex, 0, movedTask);

        // Update sequences
        tasks.forEach((t, i) => {
            t.sequence = i + 1;
        });

        // Persist all tasks to scheduleTasks to maintain order
        project.scheduleTasks = tasks.map(t => ({
            id: t.id,
            name: t.name,
            start: t.start,
            end: t.end,
            duration: t.duration,
            dependencies: t.dependencies || [],
            sequence: t.sequence,
            tenderCode: t.tenderCode || '',
            uniformatCode: t.uniformatCode || ''
        }));

        await DB.putProject(project);
        populateTabData(project);
        App.refreshCurrentPreview();
    }
    async function deleteTask(taskId) {
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;
        
        const existingTasks = Array.isArray(project.scheduleTasks) ? project.scheduleTasks : [];
        const isUserTask = existingTasks.some(t => t.id === taskId && !t._deleted);

        if (isUserTask) {
            // Remove user-defined task outright
            project.scheduleTasks = existingTasks.filter(t => t.id !== taskId);
        } else {
            // For generated (template) tasks, store a _deleted override so
            // getProcessedSchedule can filter them out on next render
            const override = existingTasks.find(t => t.id === taskId);
            if (override) {
                override._deleted = true;
            } else {
                existingTasks.push({ id: taskId, _deleted: true });
            }
            project.scheduleTasks = existingTasks;
        }

        // Remove this task from any dependencies
        (Array.isArray(project.scheduleTasks) ? project.scheduleTasks : []).forEach(t => {
            if (Array.isArray(t.dependencies)) {
                t.dependencies = t.dependencies.filter(depId => depId !== taskId);
            }
        });

        await DB.putProject(project);
        populateTabData(project);
        App.refreshCurrentPreview();
    }

    async function showTaskModal(task = null) {
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;

        // Reset form
        DOM.editId.value = '';
         DOM.keynoteSearch.value = '';
        filterKeynoteSelect(); // Reset filter view
        DOM.keynoteSelect.value = '';
        DOM.taskCode.value = '';
        DOM.taskName.value = '';
        DOM.taskDuration.value = '1';
        DOM.taskStartDate.value = new Date().toISOString().split('T')[0];
        DOM.taskFloor.value = '';
        if (DOM.taskUniformat) DOM.taskUniformat.value = '';
        if (DOM.taskUniformatSearch) {
            DOM.taskUniformatSearch.value = '';
            if (DOM.uniformatDropdownList) DOM.uniformatDropdownList.style.display = 'none';
        }
        
        // Populate dependencies
        DOM.dependencySelect.innerHTML = '<option value="">-- No Dependency --</option>';
        const tasks = Array.isArray(project.scheduleTasks) ? project.scheduleTasks : [];
        tasks.sort((a, b) => new Date(a.start) - new Date(b.start)).forEach(t => {
            if (!task || t.id !== task.id) { // Don't allow self-dependency
                const option = document.createElement('option');
                option.value = t.id;
                option.textContent = `${t.id} - ${t.name}`;
                DOM.dependencySelect.appendChild(option);
            }
        });

        if (task) {
            DOM.modalTitle.textContent = 'Edit Schedule Task';
            DOM.editId.value = task.id;
            DOM.taskCode.value = task.tenderCode || '';
            DOM.taskName.value = task.name || '';
            DOM.taskDuration.value = task.duration || '1';
            DOM.taskStartDate.value = task.start || new Date().toISOString().split('T')[0];
            DOM.taskFloor.value = task.floor || '';
            if (DOM.taskUniformat) DOM.taskUniformat.value = task.uniformatCode || '';
            // Restore browsed code in search box if it differs from auto-mapped value
            if (DOM.taskUniformatSearch) {
                const code = task.uniformatCode || '';
                const match = uniformatAllData.find(d => d.code === code);
                DOM.taskUniformatSearch.value = match ? `${code} — ${match.title}` : code;
            }
            DOM.dependencySelect.value = (task.dependencies && task.dependencies[0]) ? task.dependencies[0] : '';
        } else {
            DOM.modalTitle.textContent = 'Add New Schedule Task';
        }
        
        DOM.modal.style.display = 'flex';
    }

    async function saveTask() {
        const id = DOM.editId.value;
        const name = DOM.taskName.value.trim();
        const duration = parseInt(DOM.taskDuration.value, 10);
        const startDateStr = DOM.taskStartDate.value;
        
        if (!name || isNaN(duration) || duration <= 0 || !startDateStr) {
            alert('Please fill in a valid Task Name, Duration, and Start Date.');
            return;
        }

        const startDate = new Date(`${startDateStr}T00:00:00`);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + duration - 1);

        const taskData = {
            id: id || `T-${Date.now()}`,
            tenderCode: DOM.taskCode.value,
            uniformatCode: DOM.taskUniformat ? DOM.taskUniformat.value.trim() : '',
            name: name,
            start: startDate.toISOString().split('T')[0],
            end: endDate.toISOString().split('T')[0],
            duration: duration,
            floor: DOM.taskFloor.value.trim().toLowerCase(),
            dependencies: DOM.dependencySelect.value ? [DOM.dependencySelect.value] : []
        };
        
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;
        project.scheduleTasks = project.scheduleTasks || [];
        
        if (id) {
            // Update
            const index = project.scheduleTasks.findIndex(t => t.id === id);
            if (index > -1) {
                project.scheduleTasks[index] = { ...project.scheduleTasks[index], ...taskData };
            }
        } else {
            // Add new
            project.scheduleTasks.push(taskData);
        }
        
        await DB.putProject(project);
        DOM.modal.style.display = 'none';
        populateTabData(project); 
        App.refreshCurrentPreview();
    }

    /**
     * Helper to get the full processed schedule (Base + User Edits + Scaling)
     */
    function getProcessedSchedule(fullData, bypassFilter = false) {
        if (!fullData) return [];

        // Select the appropriate generator based on project type
        let baseSchedule = [];
        const projectType = String(fullData.scheduleTemplate || fullData.projectType || 'Villa').toLowerCase();
        
        if (projectType === 'tower') {
            baseSchedule = generateTowerSchedule(fullData.configStr || '5B+G+2P+60+R');
        } else if (projectType === 'building') {
            baseSchedule = generateBuildingSchedule(fullData.configStr || 'B+G+M+10+R');
        } else if (projectType === 'warehouse') {
            if (fullData.groupConfig) {
                baseSchedule = generateWarehouseComplexSchedule(fullData.groupConfig);
            } else {
                baseSchedule = generateWarehouseComplexSchedule({ count: 1, hasOffice: false });
            }
        } else if (projectType === 'villa') {
            if (fullData.groupConfig) {
                baseSchedule = generateVillaGroupSchedule(fullData.groupConfig);
            } else {
                baseSchedule = generateVillaGroupSchedule({ total: 1, types: { 'Default': 1 } });
            }
        } else {
            baseSchedule = generateVillaGroupSchedule({ total: 1, types: { 'Default': 1 } });
        }

        const userTasks = Array.isArray(fullData.scheduleTasks) ? fullData.scheduleTasks : [];
        const taskMap = new Map(baseSchedule.map(t => [t.id, t]));
        userTasks.forEach(userTask => {
            if (taskMap.has(userTask.id)) {
                taskMap.set(userTask.id, { ...taskMap.get(userTask.id), ...userTask });
            } else {
                taskMap.set(userTask.id, userTask);
            }
        });
        
        // Filter out any tasks marked as deleted (generated task deletions)
        const finalScheduleData = Array.from(taskMap.values()).filter(t => !t._deleted);
        let processedSchedule = UrbanAxisSchedule.calculateDynamicSchedule(fullData, finalScheduleData, userTasks);
        
        // Apply Floor Filter
        const selectedFloor = DOM.floorFilter ? DOM.floorFilter.value : 'all';
        if (!bypassFilter && selectedFloor !== 'all') {
            processedSchedule = processedSchedule.filter(t => t.floor === selectedFloor);
        }

        // Sort by sequence first, then by date
        processedSchedule.sort((a, b) => {
            const seqA = a.sequence || 0;
            const seqB = b.sequence || 0;
            if (seqA !== seqB) return seqA - seqB;
            return UrbanAxisSchedule.parseLocal(a.start) - UrbanAxisSchedule.parseLocal(b.start);
        });
        
        return processedSchedule;
    }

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
        for (let i = 0; i < levels.basement; i++) groups.push({ label: `Basement ${levels.basement - i}`, id: `b${levels.basement - i}` });
        for (let i = 0; i < levels.ground; i++) groups.push({ label: 'Ground Floor', id: 'gf' });
        for (let i = 0; i < levels.podium; i++) groups.push({ label: `Podium ${i + 1}`, id: `p${i + 1}` });
        for (let i = 0; i < levels.mezzanine; i++) groups.push({ label: 'Mezzanine', id: 'm' });
        for (let i = 1; i <= levels.typical; i++) groups.push({ label: `Floor ${i}`, id: `f${i}` });
        for (let i = 0; i < levels.roof; i++) groups.push({ label: 'Roof', id: 'rf' });

        return groups;
    }

    function populateFloorFilter(tasks, project) {
        if (!DOM.floorFilter) return;
        
        const currentValue = DOM.floorFilter.value;
        let floorOptions = [];

        // Try to generate from project config first (e.g. 2B+G+11+R)
        if (project && project.configStr) {
            floorOptions = getFloorGroupsFromConfig(project.configStr);
        }

        // If no config or results, fallback to scanning tasks
        if (floorOptions.length === 0) {
            const floors = new Set();
            tasks.forEach(t => {
                if (t.floor) floors.add(t.floor.toLowerCase());
            });

            if (floors.size === 0) {
                tasks.forEach(t => {
                    const match = t.name.match(/\((.*?)\)/);
                    if (match) {
                        const floorPart = match[1].split(' - ')[1] || match[1];
                        if (floorPart && floorPart.length < 15) floors.add(floorPart.toLowerCase());
                    }
                });
            }
            floorOptions = Array.from(floors).sort().map(f => ({ id: f, label: f.toUpperCase() }));
        }

        let html = '<option value="all">All Floors</option>';
        floorOptions.forEach(opt => {
            html += `<option value="${opt.id}">${opt.label}</option>`;
        });
        
        DOM.floorFilter.innerHTML = html;
        if (floorOptions.find(opt => opt.id === currentValue)) {
            DOM.floorFilter.value = currentValue;
        } else {
            DOM.floorFilter.value = 'all';
        }
    }

    async function populateTabData(project = null) {
        if (!DOM.taskListBody) return;

        if (!project) {
            project = await DB.getProject(App.currentProjectJobNo);
            if (!project) return;
        }

        if (DOM.projectStartDate) {
            DOM.projectStartDate.value = project.startDate || project.agreementDate || '';
        }
        if (DOM.scheduleTemplate) {
            DOM.scheduleTemplate.value = project.scheduleTemplate || project.projectType || 'Villa';
        }

        // 1. Get ALL tasks to populate floor filter dropdown
        const allTasks = getProcessedSchedule(project, true);
        populateFloorFilter(allTasks, project);

        // 2. Get FILTERED tasks for the table and Gantt
        const tasks = getProcessedSchedule(project);
        const searchTerm = DOM.taskSearch.value.toLowerCase().trim();
        
        const filteredTasks = tasks.filter(t => {
            return !searchTerm || (t.name && t.name.toLowerCase().includes(searchTerm));
        });

        DOM.taskListBody.innerHTML = '';
        filteredTasks.forEach(task => {
            const row = document.createElement('tr');
            
            // Highlight search matches
            let displayName = task.name || '';
            if (searchTerm && task.name) {
                const regex = new RegExp(`(${searchTerm})`, 'gi');
                displayName = task.name.replace(regex, '<mark>$1</mark>');
            }

            // Color coding for department and duration
            const deptColor = (window.DEPARTMENT_COLORS && task.department) ? (window.DEPARTMENT_COLORS[task.department] || '#ccc') : '#eee';
            let durColor = '#fff';
            if (window.DURATION_COLORS && window.DURATION_THRESHOLD) {
                const d = parseInt(task.duration) || 0;
                if (d < window.DURATION_THRESHOLD.SHORT) durColor = window.DURATION_COLORS.Short;
                else if (d < window.DURATION_THRESHOLD.MEDIUM) durColor = window.DURATION_COLORS.Medium;
                else durColor = window.DURATION_COLORS.Long;
            }

            const taskIdSafe = String(task.id || `UNKNOWN-${Math.random()}`);

            row.className = `${taskIdSafe.startsWith('T-') ? 'custom-task-row' : 'generated-task-row'} ${task.isCritical ? 'critical-task-row' : ''}`;
            row.draggable = true;
            row.dataset.id = taskIdSafe;
            row.style.cssText = `cursor: grab; ${task.isCritical ? 'border-left: 4px solid #e74c3c;' : ''}`;

            row.innerHTML = `
                <td><input type="number" class="seq-input" value="${task.sequence || 0}" data-id="${taskIdSafe}"></td>
                <td>${taskIdSafe}</td>
                <td class="task-name-cell" title="Double click to edit name" style="background-color: ${deptColor}15; border-left: 3px solid ${deptColor}">${displayName}</td>
                <td style="background-color: ${durColor}15;"><input type="number" class="duration-input" value="${task.duration}" style="width: 50px; border:none; background:transparent;" data-id="${task.id}"> days</td>
                <td>${task.start}</td>
                <td>${(Array.isArray(task.dependencies) ? task.dependencies : []).join(', ')}</td>
                <td>
                    <button class="small-button secondary edit-task-btn" data-id="${task.id}">Edit</button>
                    <button class="small-button danger delete-task-btn" data-id="${task.id}">Del</button>
                </td>
            `;
            
            // Add listeners for sequence change
            const seqInput = row.querySelector('.seq-input');
            seqInput.onchange = async (e) => {
                const newSeq = parseInt(e.target.value) || 0;
                await updateTaskProperty(task.id, 'sequence', newSeq);
                populateTabData(); // Re-render to resort
            };
            
            // Add listeners for duration change
            const durInput = row.querySelector('.duration-input');
            durInput.onchange = (e) => updateTaskProperty(task.id, 'duration', parseInt(e.target.value) || 1);

            row.querySelector('.edit-task-btn').onclick = (e) => { e.stopPropagation(); showTaskModal(task); };
            row.querySelector('.delete-task-btn').onclick = (e) => {
                e.stopPropagation(); // prevent bubbling to delegated handleListClick
                if (confirm(`Delete task "${task.name}"?`)) deleteTask(task.id);
            };
            
            // Double click to edit name quickly
            row.querySelector('.task-name-cell').ondblclick = async () => {
                const newName = prompt("Enter new task name:", task.name);
                if (newName !== null && newName.trim() !== task.name) {
                    await updateTaskProperty(task.id, 'name', newName.trim());
                }
            };

            DOM.taskListBody.appendChild(row);
        });
    }

    async function updateTaskProperty(taskId, property, value) {
        const project = App.State.getCurrentProject();
        if (!project) return;
        
        // Find the task in the project's scheduleTasks (user-defined tasks)
        let taskToUpdate = project.scheduleTasks.find(t => t.id === taskId);

        if (taskToUpdate) {
            // If it's a user-defined task, update it directly
            taskToUpdate[property] = value;
        } else {
            // If it's a generated task, we need to create an override for it
            // This assumes generated tasks are not directly in project.scheduleTasks
            // but are merged by getProcessedSchedule.
            // For simplicity, let's add it to scheduleTasks if it's not there,
            // or update if it is. This will effectively make it a user-defined override.
            const processedTasks = getProcessedSchedule(project);
            const originalGeneratedTask = processedTasks.find(t => t.id === taskId);

            if (originalGeneratedTask) {
                // Create a new task object for the override, copying relevant properties
                // and then applying the specific property change.
                const overrideTask = {
                    id: originalGeneratedTask.id,
                    name: originalGeneratedTask.name,
                    start: originalGeneratedTask.start,
                    end: originalGeneratedTask.end,
                    duration: originalGeneratedTask.duration,
                    dependencies: originalGeneratedTask.dependencies || [],
                    sequence: originalGeneratedTask.sequence,
                    tenderCode: originalGeneratedTask.tenderCode || '',
                    floor: originalGeneratedTask.floor || '',
                    // Copy other properties that might be relevant for an override
                };
                overrideTask[property] = value;
                project.scheduleTasks.push(overrideTask);
            } else {
                console.warn(`Task with ID ${taskId} not found in current project or generated schedule for update.`);
                return;
            }
        }
        
        await DB.putProject(project);
        populateTabData(project); // Re-render to show updated name/seq/duration
        App.refreshCurrentPreview(); // Refresh Gantt if duration/sequence affects it
    }

    function init() {
        const container = document.getElementById('schedule-tab');
        if (!container) return;
        
        container.innerHTML = TAB_HTML;

        cacheDOM();
        bindEvents();
        loadKeynotes();
        loadUniformatMapping();
    }
    
    // This is the function called by app.js to render the Gantt chart preview
    async function schrenderPreview(fullData) {
        const previewElementId = 'villa-schedule-preview1'; 
        
        const handleGanttUpdate = async (updatedTask) => {
            if (!App.currentProjectJobNo) return;
            const project = await DB.getProject(App.currentProjectJobNo);
            if (!project) return;
            
            project.scheduleTasks = project.scheduleTasks || [];
            const taskIndex = project.scheduleTasks.findIndex(t => t.id === updatedTask.id);

            if (taskIndex > -1) {
                project.scheduleTasks[taskIndex].start = updatedTask.start;
                project.scheduleTasks[taskIndex].end = updatedTask.end;
                const start = new Date(`${updatedTask.start}T00:00:00`);
                const end = new Date(`${updatedTask.end}T00:00:00`);
                project.scheduleTasks[taskIndex].duration = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
                // Feature 2: persist checkbox completed flag
                if (updatedTask.completed !== undefined) {
                    project.scheduleTasks[taskIndex].completed = updatedTask.completed;
                }
                // Persist dependency updates
                if (updatedTask.dependencies !== undefined) {
                    project.scheduleTasks[taskIndex].dependencies = updatedTask.dependencies;
                }
            } else {
                const start = new Date(`${updatedTask.start}T00:00:00`);
                const end = new Date(`${updatedTask.end}T00:00:00`);
                project.scheduleTasks.push({
                    id: updatedTask.id,
                    name: updatedTask.name,
                    start: updatedTask.start,
                    end: updatedTask.end,
                    duration: Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1,
                    dependencies: updatedTask.dependencies || [],
                    completed: updatedTask.completed || false
                });
            }
            
            await DB.putProject(project);
            populateTabData(project); 
            App.refreshCurrentPreview();
        };

        const processedSchedule = getProcessedSchedule(fullData);
        const options = {
            showBaseline: document.getElementById('show-baseline-toggle')?.checked !== false,
            showConnections: document.getElementById('show-connections-toggle')?.checked !== false,
            unifyBranches: document.getElementById('unify-branches-toggle')?.checked === true,
            showConnectionLabels: document.getElementById('show-connection-labels-toggle')?.checked === true,
            showBranchNames: document.getElementById('show-branch-names-toggle')?.checked === true,
            colorCodeFloors: document.getElementById('color-code-floors-toggle')?.checked === true,
            showVerticalGrid: document.getElementById('show-vertical-grid-toggle')?.checked === true,
            verticalLabels: document.getElementById('vertical-labels-toggle')?.checked === true,
            zoom: document.getElementById('show-zoom-toggle')?.value || 'month'
        };
        UrbanAxisSchedule.render(processedSchedule, handleGanttUpdate, previewElementId, options);
    }

    return { init, populateTabData, schrenderPreview };
})();