/* START OF FILE js/site_modules/schedule_module.js */
import { AppState } from '/js/site_index.js';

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

    setupSimulation: (schedule) => {
        const playBtn = document.getElementById('play-simulation-btn');
        const slider = document.getElementById('simulation-slider');
        const dateDisplay = document.getElementById('simulation-date-display');
        const slider1 = document.getElementById('simulation-slider1');
        const dateDisplay1 = document.getElementById('simulation-date-display1');

        if (!schedule || schedule.length === 0 || !playBtn || !slider || !dateDisplay) return;

        const validTasks = schedule.filter(t => !isNaN(window.UrbanAxisSchedule.parseLocal(t.start).getTime()));
        if (validTasks.length === 0) return;

        const startTimes = validTasks.map(t => window.UrbanAxisSchedule.parseLocal(t.start).getTime());
        const endTimes = validTasks.map(t => window.UrbanAxisSchedule.parseLocal(t.end).getTime());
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

        const updateViz = () => {
            const currentDays = parseInt(slider.value);
            const currentDate = new Date(minTime + (currentDays * 24 * 60 * 60 * 1000));
            dateDisplay.textContent = currentDate.toDateString();
            if (dateDisplay1) dateDisplay1.textContent = dateDisplay.textContent;
            if (window.BIMViewer && typeof window.BIMViewer.updateSimulation === 'function') {
                window.BIMViewer.updateSimulation(currentDate);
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
    const templateName = projectData.scheduleTemplate || projectData.projectType || 'Villa';
    if (window.ALL_PROJECT_TEMPLATES && window.ALL_PROJECT_TEMPLATES[templateName.toLowerCase()]) {
        baseTemplate = window.ALL_PROJECT_TEMPLATES[templateName.toLowerCase()];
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

export function setupSimulationControls(schedule) {
    const playBtn = document.getElementById('play-simulation-btn');
    const slider = document.getElementById('simulation-slider');
    const dateDisplay = document.getElementById('simulation-date-display');
    const gotoCurrentDateBtn = document.getElementById('goto-current-date-btn');
    const playBtn1 = document.getElementById('play-simulation-btn1');
    const slider1 = document.getElementById('simulation-slider1');
    const dateDisplay1 = document.getElementById('simulation-date-display1');
    const gotoCurrentDateBtn1 = document.getElementById('goto-current-date-btn1');

    const sliders = [slider, slider1].filter(Boolean);
    const playBtns = [playBtn, playBtn1].filter(Boolean);
    const dateDisplays = [dateDisplay, dateDisplay1].filter(Boolean);
    const gotoBtns = [gotoCurrentDateBtn, gotoCurrentDateBtn1].filter(Boolean);

    if (!schedule || schedule.length === 0) return;
    // alert('fffff1');
    // Calculate Min and Max dates from schedule
    // Ensure valid dates only
    console.log('schedule:');
    console.log(schedule);
    const validTasks = schedule.filter(t => !isNaN(new Date(t.start).getTime()));
    if (validTasks.length === 0) return;
    // alert('validTasks');
    // alert(validTasks);
    const startTimes = validTasks.map(t => new Date(t.start).getTime());
    const endTimes = validTasks.map(t => new Date(t.end).getTime());
    //const startTimes = schedule.map(t => new Date(t.start).getTime());
    //const endTimes = schedule.map(t => new Date(t.end).getTime());
    const minTime = Math.min(...startTimes);
    const maxTime = Math.max(...endTimes);

    // Total duration in days + buffer
    const totalDays = Math.ceil((maxTime - minTime) / (1000 * 60 * 60 * 24)) + 5;

    sliders.forEach(slider => {
        slider.min = 0;
        slider.max = totalDays;
        slider.value = 0;
    });
    // alert('window.BIMViewer');
    // alert(window.BIMViewer);
    // alert('window.BIMViewer');
    // alert(window.BIMViewer);
    const updateViz = () => {
        const currentDays = parseInt(sliders[0].value);
        const currentDate = new Date(minTime + (currentDays * 24 * 60 * 60 * 1000));
        //dateDisplay.textContent = currentDate.toDateString();
        dateDisplays.forEach(display => display.textContent = currentDate.toDateString());

        //if(window.BIMViewer) {
        BIMViewer.updateSimulation(currentDate);
        //}
    };

    //slider.oninput = updateViz;
    sliders.forEach((slider, index) => {
        slider.oninput = () => {
            const otherSlider = sliders[1 - index];
            if (otherSlider) otherSlider.value = slider.value;
            updateViz();
        };
    });
    if (AppState.simulationInterval) clearInterval(AppState.simulationInterval);
    /* playBtn.onclick = () => {
        if (AppState.simulationInterval) {
            clearInterval(AppState.simulationInterval);
            AppState.simulationInterval = null;
            playBtn.textContent = "▶ Play Simulation";
        } else {
            playBtn.textContent = "⏸ Pause";
            AppState.simulationInterval = setInterval(() => {
                let val = parseInt(slider.value);
                if (val >= slider.max) {
                    clearInterval(AppState.simulationInterval);
                    AppState.simulationInterval = null;
                    playBtn.textContent = "▶ Play Simulation";
                } else {
                    slider.value = val + 1;
                    updateViz();
                }
            }, 50); 
        }
    }; */

    // Initial call to set state
    //updateViz();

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
                    togglePlay(); // Stops the simulation
                } else {
                    sliders.forEach(slider => slider.value = val + 1);
                    updateViz();
                }
            }, AppState.simulationSpeed);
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