/* START OF FILE js/gantt_chart.js */

/**
 * @module UrbanAxisSchedule
 * Renders a dynamic Gantt chart with:
 * 1. Sticky Left Task Column (Editable via DblClick).
 * 2. Critical Path Calculation (Robust Cycle Detection).
 * 3. Dependency Arrows.
 * 4. Transparent Overlay Bars.
 * 5. Optimized for PDF Export (html2canvas compatible).
 */

window.UrbanAxisSchedule = (() => {

    // --- MODULE STATE ---
    let dragState = null;
    let currentScheduleData = [];
    let currentUpdateCallback = null;
    let activeContainerId = 'villa-schedule-preview1';

    let printProfessional; // Forward declaration for module export

    // --- CONFIGURATION ---
    const CONFIG = {
        headerHeight: 65,
        rowHeight: 32,
        barHeight: 16,
        //barOpacity: 0.5,
        //progressOpacity: 0.6,
        taskListWidth: 280,
        currentZoom: 'month',
        zoomLevels: {
            day: { dayWidth: 20 },
            week: { dayWidth: 5 },
            month: { dayWidth: 2 },
            year: { dayWidth: 1 },
            '2y': { dayWidth: 0.5 },
            '3y': { dayWidth: 0.3 },
            '6y': { dayWidth: 0.15 }
        },
        // Colors
        barColor: 'rgba(67, 99, 216, 0.6)',
        criticalColor: 'rgba(255, 77, 77, 0.6)',
        progressBarColor: 'rgba(60, 180, 75, 0.75)',
        gridLineColor: '#e0e0e0',
        dividerLineColor: '#b0b0b0',
        dependencyColor: '#999',
        criticalDependencyColor: '#ff0000',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        headerFontSize: '11px',
        barColor: '#4363d8',
        criticalColor: '#e6194b',
        progressBarColor: 'rgba(0,0,0,0.15)',
        baselineBarColor: 'rgba(120, 120, 120, 0.4)',
        delayIndicatorColor: '#f58231',
        handleWidth: 12,
        taskFontSize: '12px',
        floorColors: {
            'gf': '#3cb44b', 'f1': '#4363d8', 'f2': '#f58231', 'f3': '#911eb4', 'f4': '#42d4f4',
            'f5': '#f032e6', 'rf': '#bfef45', 'b1': '#fabed4', 'b2': '#469990', 'ext': '#dcbeff'
        }
    };

    // --- HELPERS ---
    const createSvgElement = (tag, attributes = {}) => {
        const el = document.createElementNS("http://www.w3.org/2000/svg", tag);

        // Explicitly set namespace for html2canvas compatibility
        if (tag === 'svg') {
            el.setAttribute('xmlns', "http://www.w3.org/2000/svg");
        }

        for (const key in attributes) {
            el.setAttribute(key, attributes[key]);
        }
        return el;
    };

    const parseLocal = (dateStr) => {
        if (!dateStr || typeof dateStr !== 'string') return new Date();
        if (dateStr.includes('T')) {
            const d = new Date(dateStr);
            return isNaN(d.getTime()) ? new Date() : d;
        }
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            const d = new Date(parts[0], parts[1] - 1, parts[2]);
            return isNaN(d.getTime()) ? new Date() : d;
        }
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? new Date() : d;
    };

    const formatDateLocal = (date) => {
        if (!date || isNaN(date.getTime())) return new Date().toISOString().split('T')[0];
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    // --- CPM LOGIC (Critical Path Method) ---
    const identifyCriticalPath = (schedule) => {
        const map = new Map();
        let projectEndDate = 0;

        // 1. Build Node Map (Sanitize Data)
        schedule.forEach(t => {
            const start = parseLocal(t.start).getTime();
            const end = parseLocal(t.end).getTime();
            if (end > projectEndDate) projectEndDate = end;

            // Remove self-dependencies
            let cleanDeps = t.dependencies || [];
            if (Array.isArray(cleanDeps)) {
                cleanDeps = cleanDeps.filter(dId => dId !== t.id);
            } else {
                cleanDeps = [];
            }

            map.set(t.id, {
                id: t.id,
                duration: end - start,
                start: start,
                end: end,
                predecessors: cleanDeps,
                successors: [],
                ls: null,
                lf: null,
                isCritical: false
            });
        });

        // 2. Map Successors
        map.forEach(node => {
            node.predecessors.forEach(depId => {
                const pred = map.get(depId);
                if (pred) {
                    if (!pred.successors.includes(node.id)) {
                        pred.successors.push(node.id);
                    }
                }
            });
        });

        // 3. Backward Pass with Cycle Detection
        const visiting = new Set();

        const getLateStart = (taskId) => {
            const node = map.get(taskId);
            if (!node) return 0;

            if (node.ls !== null) return node.ls;

            // CYCLE DETECTION
            if (visiting.has(taskId)) {
                console.warn(`Circular dependency detected at Task ${taskId}.`);
                return projectEndDate;
            }

            visiting.add(taskId);

            let lateFinish;
            if (node.successors.length === 0) {
                lateFinish = projectEndDate;
            } else {
                const successorLateStarts = node.successors.map(sId => getLateStart(sId));
                lateFinish = Math.min(...successorLateStarts);
            }

            visiting.delete(taskId);

            node.lf = lateFinish;
            node.ls = lateFinish - node.duration;
            return node.ls;
        };

        map.forEach(node => getLateStart(node.id));

        // 4. Identify Critical Path
        const oneDayMs = 86400000;
        const criticalSet = new Set();

        map.forEach(node => {
            if (node.ls !== null && node.start !== null) {
                const float = node.ls - node.start;
                if (float < oneDayMs) {
                    node.isCritical = true;
                    criticalSet.add(node.id);
                }
            }
        });

        return criticalSet;
    };

    const calculateDynamicSchedule = (projectData, scheduleTemplate, savedTasks) => {
        const dateStr = (projectData && (projectData.startDate || projectData.agreementDate)) ? (projectData.startDate || projectData.agreementDate) : new Date().toISOString().split('T')[0];
        const projectStartDate = parseLocal(dateStr);
        const constructionMonths = (projectData && parseFloat(projectData.constructionDuration)) || 14;

        if (!scheduleTemplate || !Array.isArray(scheduleTemplate)) return [];

        const templateTotalDays = Math.max(...scheduleTemplate.map(t => (t.startOffset || 0) + (t.duration || 1))) || 500;
        const scaleFactor = (constructionMonths * 30.4) / templateTotalDays;

        const validSavedTasks = Array.isArray(savedTasks) ? savedTasks : [];
        const savedTaskMap = new Map(validSavedTasks.map(t => [t.id, t]));

        // Create a working map of tasks with initial scaled values
        const tasks = scheduleTemplate.map(tpl => {
            const saved = savedTaskMap.get(tpl.id);
            const duration = saved ? (saved.duration || tpl.duration) : Math.max(1, Math.round((tpl.duration || 1) * scaleFactor));
            return {
                ...tpl,
                duration,
                _userStart: saved ? saved.start : null,
                calculated: false
            };
        });

        const taskMap = new Map(tasks.map(t => [t.id, t]));

        const calculateDates = (taskId, visited = new Set()) => {
            const task = taskMap.get(taskId);
            if (!task || task.calculated) return;

            if (visited.has(taskId)) {
                console.warn(`Circular dependency detected at task ${taskId}`);
                return;
            }
            visited.add(taskId);

            let earliestStart = projectStartDate.getTime();

            // 1. Initial Offset (scaled)
            if (task.startOffset !== undefined) {
                const newStartOffset = Math.round(task.startOffset * scaleFactor);
                const offsetDate = new Date(projectStartDate);
                offsetDate.setDate(offsetDate.getDate() + newStartOffset);
                earliestStart = Math.max(earliestStart, offsetDate.getTime());
            }

            // 2. Dependency Push
            if (task.dependencies && Array.isArray(task.dependencies)) {
                task.dependencies.forEach(depId => {
                    calculateDates(depId, visited);
                    const dep = taskMap.get(depId);
                    if (dep && dep.end) {
                        const depEnd = parseLocal(dep.end).getTime();
                        // Start next day
                        earliestStart = Math.max(earliestStart, depEnd + 86400000);
                    }
                });
            }

            // 3. Manual Override (if it's LATER than dependency push)
            if (task._userStart) {
                const userStart = parseLocal(task._userStart).getTime();
                earliestStart = Math.max(earliestStart, userStart);
            }

            task.start = formatDateLocal(new Date(earliestStart));
            const endDate = new Date(earliestStart);
            endDate.setDate(endDate.getDate() + (task.duration || 1) - 1);
            task.end = formatDateLocal(endDate);
            task.calculated = true;

            visited.delete(taskId);
        };

        tasks.forEach(t => calculateDates(t.id));

        // Final sort by start date
        tasks.sort((a, b) => parseLocal(a.start) - parseLocal(b.start));

        return tasks;
    };

    // --- DRAWING FUNCTIONS ---

    const drawHeader = (svg, ganttStartDate, totalDays) => {
        const zoom = CONFIG.zoomLevels[CONFIG.currentZoom];
        const dayWidth = zoom.dayWidth;
        //const width = totalDays * dayWidth;// hedit
        const width = svg.getAttribute('width'); // Use actual SVG width
        const height = CONFIG.headerHeight;

        const headerGroup = createSvgElement('g', { class: 'header-labels' });
        headerGroup.appendChild(createSvgElement('rect', { x: 0, y: 0, width: width, height: height, fill: '#f8f9fa' }));

        let lastYear = -1;
        let lastMonth = -1;

        for (let i = 0; i <= totalDays; i++) {
            const date = new Date(ganttStartDate);
            date.setDate(date.getDate() + i);
            const xPos = i * dayWidth;

            // Year
            if (date.getFullYear() !== lastYear) {
                lastYear = date.getFullYear();
                headerGroup.appendChild(createSvgElement('line', { x1: xPos, x2: xPos, y1: 0, y2: height / 3, stroke: '#ccc' }));
                const yearText = createSvgElement('text', { x: xPos + 5, y: 15, 'font-size': '12px', 'font-weight': 'bold', fill: '#333' });
                yearText.textContent = date.getFullYear();
                headerGroup.appendChild(yearText);
            }

            // Month
            if (date.getMonth() !== lastMonth) {
                lastMonth = date.getMonth();
                const yTop = height / 3;
                headerGroup.appendChild(createSvgElement('line', { x1: xPos, x2: xPos, y1: yTop, y2: (yTop * 2), stroke: '#ccc' }));
                if (dayWidth > 0.5) {
                    const monthText = createSvgElement('text', { x: xPos + 5, y: yTop + 14, 'font-size': '11px', fill: '#555' });
                    monthText.textContent = date.toLocaleString('default', { month: 'short' });
                    headerGroup.appendChild(monthText);
                }
            }

            // Days
            const yTop = (height / 3) * 2;
            if (CONFIG.currentZoom === 'week' && date.getDay() === 1 && i !== 0) {
                headerGroup.appendChild(createSvgElement('line', { x1: xPos, x2: xPos, y1: yTop, y2: height, stroke: '#ddd' }));
                const dayText = createSvgElement('text', { x: xPos + 3, y: height - 5, 'font-size': '10px', fill: '#777' });
                dayText.textContent = date.getDate();
                headerGroup.appendChild(dayText);
            } else if (CONFIG.currentZoom === 'day') {
                headerGroup.appendChild(createSvgElement('line', { x1: xPos, x2: xPos, y1: yTop, y2: height, stroke: '#eee' }));
                const dayText = createSvgElement('text', { x: xPos + 2, y: height - 5, 'font-size': '9px', fill: '#777' });
                dayText.textContent = date.getDate();
                headerGroup.appendChild(dayText);
            }
        }

        headerGroup.appendChild(createSvgElement('line', { x1: 0, x2: width, y1: height / 3, y2: height / 3, stroke: '#ddd' }));
        headerGroup.appendChild(createSvgElement('line', { x1: 0, x2: width, y1: (height / 3) * 2, y2: (height / 3) * 2, stroke: '#ddd' }));
        headerGroup.appendChild(createSvgElement('line', { x1: 0, x2: width, y1: height, y2: height, stroke: '#999' }));
        svg.appendChild(headerGroup);
    };

    const drawRowBackgrounds = (svg, totalTasks, chartWidth, chartHeight) => {
        const bgGroup = createSvgElement('g', { class: 'row-backgrounds' });
        const rowCount = Math.max(totalTasks, Math.floor(chartHeight / CONFIG.rowHeight));
        
        for (let i = 0; i < rowCount; i++) {
            const y = i * CONFIG.rowHeight;
            const rowFill = i % 2 === 0 ? '#fff' : '#fafafa';
            bgGroup.appendChild(createSvgElement('rect', { 
                x: 0, y: y, width: chartWidth, height: CONFIG.rowHeight, fill: rowFill 
            }));
            bgGroup.appendChild(createSvgElement('line', { 
                x1: 0, x2: chartWidth, y1: y + CONFIG.rowHeight, y2: y + CONFIG.rowHeight, 
                stroke: '#f0f0f0' 
            }));
        }
        svg.appendChild(bgGroup);
    };

    const drawGrid = (svg, ganttStartDate, totalDays, chartHeight, options = {}) => {
        const zoom = CONFIG.zoomLevels[CONFIG.currentZoom];
        const dayWidth = zoom.dayWidth;
        const gridGroup = createSvgElement('g', { class: 'grid-lines' });

        for (let i = 0; i <= totalDays; i++) {
            const date = new Date(ganttStartDate);
            date.setDate(date.getDate() + i);
            const xPos = i * dayWidth;
            let isLine = false;
            let color = CONFIG.gridLineColor;
            let strokeWidth = 1;
            let dashArray = '4,2';

            if (date.getDate() === 1) { 
                isLine = true; 
                color = CONFIG.dividerLineColor; 
                dashArray = '0';
            }
            else if (options.showVerticalGrid) {
                isLine = true;
                color = (date.getDay() === 1) ? '#ccc' : '#eee';
                dashArray = '0';
                if (date.getDay() === 1) strokeWidth = 1.2;
            }
            else if ((CONFIG.currentZoom === 'week' || CONFIG.currentZoom === 'month') && date.getDay() === 1) { isLine = true; }
            else if (CONFIG.currentZoom === 'day') { isLine = true; }

            if (isLine) {
                const drawHeight = Math.max(chartHeight, 1500); // Fill full background
                gridGroup.appendChild(createSvgElement('line', {
                    x1: xPos, x2: xPos, y1: 0, y2: drawHeight, 
                    stroke: color, 'stroke-width': strokeWidth,
                    'stroke-dasharray': dashArray
                }));
            }
        }
        svg.appendChild(gridGroup);
    };

    const drawIndicators = (svg, ganttStartDate, totalDays, chartHeight, options = {}) => {
        const zoom = CONFIG.zoomLevels[CONFIG.currentZoom];
        const dayWidth = zoom.dayWidth;
        const indicatorGroup = createSvgElement('g', { class: 'date-indicators' });
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const drawHeight = Math.max(chartHeight, 1500);
        
        const offsetDays = (today.getTime() - ganttStartDate.getTime()) / (1000 * 60 * 60 * 24);
        const xPos = offsetDays * dayWidth;

        // Draw Lookahead Bands (behind the lines, but on top of grid)
        if (options.show14DayLookahead && offsetDays >= 0 && offsetDays <= totalDays) {
            const width = 14 * dayWidth;
            indicatorGroup.appendChild(createSvgElement('rect', {
                x: xPos, y: 0, width: width, height: drawHeight,
                fill: 'rgba(255, 235, 153, 0.4)', 'pointer-events': 'none'
            }));
        } else if (options.show7DayLookahead && offsetDays >= 0 && offsetDays <= totalDays) {
            const width = 7 * dayWidth;
            indicatorGroup.appendChild(createSvgElement('rect', {
                x: xPos, y: 0, width: width, height: drawHeight,
                fill: 'rgba(255, 235, 153, 0.4)', 'pointer-events': 'none'
            }));
        }

        // Draw Current Date Line
        if (options.showCurrentDate !== false && offsetDays >= 0 && offsetDays <= totalDays) {
            indicatorGroup.appendChild(createSvgElement('line', {
                x1: xPos, x2: xPos, y1: 0, y2: drawHeight,
                stroke: 'red', 'stroke-width': 2, 'stroke-dasharray': '5,3'
            }));
            
            // Add label "Today"
            const labelBg = createSvgElement('rect', {
                x: xPos - 20, y: 5, width: 40, height: 16,
                fill: 'white', rx: 3, ry: 3, stroke: 'red', 'stroke-width': 1
            });
            const text = createSvgElement('text', {
                x: xPos, y: 17, fill: 'red', 'font-size': '10px', 'font-weight': 'bold', 'text-anchor': 'middle'
            });
            text.textContent = 'Today';
            indicatorGroup.appendChild(labelBg);
            indicatorGroup.appendChild(text);
        }
        
        svg.appendChild(indicatorGroup);
    };

    const drawTimelineBars = (svg, schedule, ganttStartDate, totalDays, onUpdate, options = {}) => {
        const showConnections = options.showConnections !== false;
        const unifyBranches = options.unifyBranches === true;
        const showLabels = options.showConnectionLabels === true;
        const showBaseline = options.showBaseline !== false;
        const zoom = CONFIG.zoomLevels[CONFIG.currentZoom];
        const dayWidth = zoom.dayWidth;
        const tasksGroup = createSvgElement('g', { 'font-family': CONFIG.fontFamily });
        const arrowGroup = createSvgElement('g', { class: 'dependency-arrows' });

        const defs = createSvgElement('defs');
        const marker = createSvgElement('marker', {
            id: 'arrowhead', markerWidth: '10', markerHeight: '7',
            refX: '9', refY: '3.5', orient: 'auto'
        });
        marker.appendChild(createSvgElement('polygon', { points: '0 0, 10 3.5, 0 7', fill: CONFIG.dependencyColor }));
        defs.appendChild(marker);

        const criticalMarker = createSvgElement('marker', {
            id: 'arrowhead-critical', markerWidth: '10', markerHeight: '7',
            refX: '9', refY: '3.5', orient: 'auto'
        });
        criticalMarker.appendChild(createSvgElement('polygon', { points: '0 0, 10 3.5, 0 7', fill: CONFIG.criticalDependencyColor }));
        defs.appendChild(criticalMarker);
        svg.appendChild(defs);

        const criticalSet = identifyCriticalPath(schedule);
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const taskCoords = {};

        // 1. Calculate Geometry
        schedule.forEach((task, index) => {
            const y = index * CONFIG.rowHeight;
            const taskStartDate = parseLocal(task.start);
            if (isNaN(taskStartDate.getTime())) return;

            const startOffsetDays = (taskStartDate - ganttStartDate) / (1000 * 60 * 60 * 24);
            const barX = Math.max(0, startOffsetDays * dayWidth);
            const taskDuration = parseFloat(task.duration) || 1;
            const barWidth = Math.max(dayWidth, taskDuration * dayWidth);
            const barCenterY = y + (CONFIG.rowHeight / 2);

            taskCoords[task.id] = {
                x: barX, y: barCenterY, width: barWidth, endX: barX + barWidth,
                isCritical: criticalSet.has(task.id)
            };

            // Baseline Geometry
            if (task.baselineStart && task.baselineEnd) {
                const bStart = parseLocal(task.baselineStart);
                const bEnd = parseLocal(task.baselineEnd);
                if (!isNaN(bStart.getTime())) {
                    const bOffset = (bStart - ganttStartDate) / (1000 * 60 * 60 * 24);
                    const bDur = Math.ceil((bEnd - bStart) / (1000 * 60 * 60 * 24)) + 1;
                    taskCoords[task.id].baseline = {
                        x: Math.max(0, bOffset * dayWidth),
                        width: Math.max(dayWidth, bDur * dayWidth)
                    };
                }
            }
        });

        // 2. Draw Dependencies
        const dependenciesToDraw = [];
        schedule.forEach(task => {
            if (task.dependencies && Array.isArray(task.dependencies)) {
                task.dependencies.forEach(depId => {
                    const targetInfo = taskCoords[task.id];
                    const sourceInfo = taskCoords[depId];
                    if (targetInfo && sourceInfo) {
                        const isLinkCritical = targetInfo.isCritical && sourceInfo.isCritical;
                        dependenciesToDraw.push({ source: sourceInfo, target: targetInfo, isCritical: isLinkCritical });
                    }
                });
            }
        });
        dependenciesToDraw.sort((a, b) => a.isCritical === b.isCritical ? 0 : a.isCritical ? 1 : -1);

        if (showConnections) {
            if (unifyBranches) {
                // Group by source to create "stems"
                const groups = new Map();
                dependenciesToDraw.forEach(link => {
                    const sourceId = link.source.id || Math.random(); // Fallback if no ID
                    if (!groups.has(sourceId)) groups.set(sourceId, []);
                    groups.get(sourceId).push(link);
                });

                groups.forEach((links, sourceId) => {
                    const source = links[0].source;
                    const anyCritical = links.some(l => l.isCritical);
                    const startX = source.endX;
                    const startY = source.y;
                    
                    // The "stem" extends 15px out
                    const stemEndX = startX + 10;
                    
                    // Draw horizontal stem
                    const stemPath = createSvgElement('path', {
                        d: `M ${startX} ${startY} L ${stemEndX} ${startY}`,
                        stroke: anyCritical ? CONFIG.criticalDependencyColor : CONFIG.dependencyColor,
                        'stroke-width': anyCritical ? '2' : '1.5',
                        fill: 'none'
                    });
                    arrowGroup.appendChild(stemPath);

                    // Draw vertical trunk and individual branches
                    links.forEach(link => {
                        const target = link.target;
                        const endX = target.x;
                        const endY = target.y;
                        
                        // Path from stem end to target: 
                        // Vertical to target Y, then horizontal to target X
                        const d = `M ${stemEndX} ${startY} L ${stemEndX} ${endY} L ${endX} ${endY}`;
                        
                        const branchPath = createSvgElement('path', {
                            d: d,
                            stroke: link.isCritical ? CONFIG.criticalDependencyColor : CONFIG.dependencyColor,
                            'stroke-width': link.isCritical ? '2' : '1.5',
                            fill: 'none',
                            'marker-end': link.isCritical ? 'url(#arrowhead-critical)' : 'url(#arrowhead)'
                        });
                        arrowGroup.appendChild(branchPath);
                    });
                });
            } else {
                // Classic individual curved lines
                dependenciesToDraw.forEach(link => {
                    const startX = link.source.endX;
                    const startY = link.source.y;
                    const endX = link.target.x;
                    const endY = link.target.y;

                    const cx1 = startX + 15;
                    const cy1 = startY;
                    const cx2 = endX - 15;
                    const cy2 = endY;
                    const d = `M ${startX} ${startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${endX} ${endY}`;

                    const path = createSvgElement('path', {
                        d: d,
                        stroke: link.isCritical ? CONFIG.criticalDependencyColor : CONFIG.dependencyColor,
                        'stroke-width': link.isCritical ? '2' : '1.5',
                        fill: 'none',
                        'marker-end': link.isCritical ? 'url(#arrowhead-critical)' : 'url(#arrowhead)'
                    });
                    arrowGroup.appendChild(path);
                });
            }
        }

        // 3. Draw Task Bars
        schedule.forEach((task, index) => {
            const y = index * CONFIG.rowHeight;
            const taskStartDate = parseLocal(task.start);
            if (isNaN(taskStartDate.getTime())) return;

            const coords = taskCoords[task.id];
            if (!coords) return;

            const barX = coords.x;
            const barWidth = coords.width;
            const isCritical = coords.isCritical;

            // Task Bar Group
            const barGroup = createSvgElement('g', { class: 'gantt-task-bar', 'data-task-id': task.id });
            const barY = y + (CONFIG.rowHeight - CONFIG.barHeight) / 2;
            
            // Baseline (Plan) Bar - rendered as a slightly thinner bar directly below the main bar
            if (coords.baseline && (options.showBaseline !== false)) {
                const baselineHeight = CONFIG.barHeight / 1.5;
                const baselineY = barY + CONFIG.barHeight + 2; // Directly below main bar
                
                const bBar = createSvgElement('rect', {
                    x: coords.baseline.x, y: baselineY, 
                    width: coords.baseline.width, height: baselineHeight,
                    fill: CONFIG.baselineBarColor || 'rgba(100, 100, 100, 0.3)', 
                    rx: 2, ry: 2, 'pointer-events': 'none',
                    class: 'gantt-baseline-bar'
                });
                barGroup.appendChild(bBar);

                // Add small prongs to mark baseline start/end clearly
                const tineHeight = baselineHeight + 4;
                const tineY = baselineY - 2;
                const startTine = createSvgElement('line', {
                    x1: coords.baseline.x, x2: coords.baseline.x,
                    y1: tineY, y2: tineY + tineHeight,
                    stroke: 'rgba(100, 100, 100, 0.5)', 'stroke-width': '1.5'
                });
                const endTine = createSvgElement('line', {
                    x1: coords.baseline.x + coords.baseline.width, x2: coords.baseline.x + coords.baseline.width,
                    y1: tineY, y2: tineY + tineHeight,
                    stroke: 'rgba(100, 100, 100, 0.5)', 'stroke-width': '1.5'
                });
                barGroup.append(startTine, endTine);
            }

            // Task Bar
            const fillColor = isCritical ? CONFIG.criticalColor : CONFIG.barColor;
            let barFill = fillColor;
            if (options.colorCodeFloors && task.floor) {
                const floorKey = task.floor.toLowerCase();
                barFill = CONFIG.floorColors[floorKey] || CONFIG.floorColors[Object.keys(CONFIG.floorColors).find(k => floorKey.includes(k))] || fillColor;
            }

            const bar = createSvgElement('rect', {
                x: barX, y: barY, width: barWidth, height: CONFIG.barHeight,
                fill: barFill,
                rx: 3, ry: 3, class: 'gantt-bar-main', style: 'cursor: move;'
            });

            // Delay Indicator
            const isDelayed = coords.baseline && (parseLocal(task.end).getTime() > parseLocal(task.baselineEnd).getTime());
            if (isDelayed) {
                bar.setAttribute('stroke', CONFIG.delayIndicatorColor);
                bar.setAttribute('stroke-width', '2');
            }

            // Progress Bar
            let progress = 0;
            const taskEndDate = parseLocal(task.end);
            const taskDuration = parseFloat(task.duration) || 1;
            if (today > taskEndDate) progress = 100;
            else if (today >= taskStartDate) {
                const elapsed = (today - taskStartDate) / (1000 * 60 * 60 * 24) + 1;
                const elapsedSafe = isNaN(elapsed) ? 0 : elapsed;
                progress = Math.min(100, (elapsedSafe / taskDuration) * 100);
                if (isNaN(progress)) progress = 0;
            }

            const progressBar = createSvgElement('rect', {
                x: barX, y: barY,
                width: Math.max(0, barWidth * (progress / 100)),
                height: CONFIG.barHeight,
                fill: CONFIG.progressBarColor, //'fill-opacity': CONFIG.progressOpacity,//hedit
                rx: 3, ry: 3, 'pointer-events': 'none'
            });

            // Handles & Interactions
            if (barWidth > 15) {
                const handleStart = createSvgElement('rect', { 
                    x: barX, y: barY, width: CONFIG.handleWidth, height: CONFIG.barHeight, 
                    fill: 'rgba(255,255,255,0.4)', rx: 2, ry: 2,
                    style: 'cursor: w-resize; stroke: rgba(0,0,0,0.3); stroke-width: 1;',
                    class: 'gantt-handle-start'
                });
                const handleEnd = createSvgElement('rect', { 
                    x: barX + barWidth - CONFIG.handleWidth, y: barY, 
                    width: CONFIG.handleWidth, height: CONFIG.barHeight, 
                    fill: 'rgba(0,0,0,0.25)', rx: 2, ry: 2,
                    style: 'cursor: e-resize; stroke: rgba(255,255,255,0.3); stroke-width: 1;',
                    class: 'gantt-handle-end'
                });

                // Add small gripper lines inside handles
                const startGripper = createSvgElement('line', {
                    x1: barX + CONFIG.handleWidth/2, x2: barX + CONFIG.handleWidth/2,
                    y1: barY + 4, y2: barY + CONFIG.barHeight - 4,
                    stroke: 'rgba(0,0,0,0.4)', 'stroke-width': 1.5, 'pointer-events': 'none'
                });
                const endGripper = createSvgElement('line', {
                    x1: barX + barWidth - CONFIG.handleWidth/2, x2: barX + barWidth - CONFIG.handleWidth/2,
                    y1: barY + 4, y2: barY + CONFIG.barHeight - 4,
                    stroke: 'rgba(255,255,255,0.5)', 'stroke-width': 1.5, 'pointer-events': 'none'
                });

                // We will append these later in the correct order
                const interactionElements = [handleStart, handleEnd, startGripper, endGripper];
                bar.interactionElements = interactionElements;

                handleStart.addEventListener('mousedown', (e) => startDrag(e, 'resize-start', barGroup, bar, dayWidth, ganttStartDate, task));
                handleEnd.addEventListener('mousedown', (e) => startDrag(e, 'resize-end', barGroup, bar, dayWidth, ganttStartDate, task));
            }

            bar.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                const newDurationStr = prompt(`Enter Duration for "${task.name}" (Days):`, task.duration);
                const newDuration = parseInt(newDurationStr);
                if (!isNaN(newDuration) && newDuration > 0) {
                    const start = parseLocal(task.start);
                    const newEnd = new Date(start);
                    newEnd.setDate(newEnd.getDate() + newDuration - 1);
                    if (typeof onUpdate === 'function') {
                        onUpdate({ id: task.id, start: task.start, end: formatDateLocal(newEnd) });
                    }
                }
            });

            bar.addEventListener('mousedown', (e) => startDrag(e, 'move', barGroup, bar, dayWidth, ganttStartDate, task));

            const title = createSvgElement('title');
            title.textContent = `${task.name}\nStart: ${task.start}\nEnd: ${task.end}\nDuration: ${task.duration} days${isCritical ? '\n[CRITICAL PATH]' : ''}`;

            barGroup.append(bar, progressBar);

            // Bar Label
            if (showLabels || options.showBranchNames || options.showTaskNameNextToBar) {
                const labelText = options.showTaskNameNextToBar ? task.name : (options.showBranchNames ? (task.floor || task.name) : `${task.id}. ${task.name}`);
                const isVertical = options.verticalLabels === true;
                
                const labelX = barX + barWidth + 8;
                const labelY = barY + CONFIG.barHeight / 2 + 4;
                
                const barLabel = createSvgElement('text', {
                    x: labelX, y: labelY,
                    'font-size': '11px', fill: '#333',
                    'font-weight': options.showBranchNames ? 'bold' : 'normal'
                });
                
                if (isVertical) {
                    // Rotate -90 degrees around the anchor point
                    barLabel.setAttribute('transform', `rotate(-90, ${labelX}, ${labelY})`);
                    barLabel.setAttribute('text-anchor', 'start');
                    barLabel.setAttribute('dy', '-5px'); // Shift slightly to the left to avoid overlapping the bar end
                }
                
                barLabel.textContent = labelText;
                barGroup.appendChild(barLabel);
            }

            if (bar.interactionElements) {
                barGroup.append(...bar.interactionElements);
            }
            barGroup.append(title);
            tasksGroup.append(barGroup);
        });

        svg.appendChild(tasksGroup);
        svg.appendChild(arrowGroup);
    };

    // --- INTERACTION LOGIC ---
    const startDrag = (e, type, group, bar, dayWidth, startDate, task) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        // Feature 1: capture how far from left edge of bar the mouse clicked
        // so dragging always snaps the bar's left edge to the start-date day boundary
        const barX = parseFloat(bar.getAttribute('x'));
        const svg = bar.ownerSVGElement;
        const svgRect = svg ? svg.getBoundingClientRect() : { left: 0 };
        const mouseXInSvg = e.clientX - svgRect.left;
        const mouseOffsetX = type === 'move' ? (mouseXInSvg - barX) : 0;

        dragState = {
            type, task, group, bar, dayWidth, startDate,
            startX: e.clientX,
            initialX: barX,
            initialWidth: parseFloat(bar.getAttribute('width')),
            originalStart: task.start,
            originalEnd: task.end,
            mouseOffsetX  // Feature 1: offset within bar at drag-start
        };

        group.classList.add('dragging');
        document.body.addEventListener('mousemove', handleMouseMove);
        document.body.addEventListener('mouseup', handleMouseUp);
    };

    const handleMouseMove = (e) => {
        if (!dragState) return;
        requestAnimationFrame(() => {
            if (!dragState) return;
            const dx = e.clientX - dragState.startX;
            const { type, dayWidth, task, startDate } = dragState;

            let newStartDate, newEndDate;

            if (type === 'move') {
                // Feature 1: compute position from current mouse X in SVG, snap to day grid
                const svg = dragState.bar.ownerSVGElement;
                const svgRect = svg ? svg.getBoundingClientRect() : { left: 0 };
                const mouseXInSvg = e.clientX - svgRect.left;
                // Subtract the intra-bar click offset so the bar left edge snaps to grid
                const snappedX = Math.max(0, mouseXInSvg - dragState.mouseOffsetX);
                const daysMoved = Math.round(snappedX / dayWidth);
                // startDate is a Date object (ganttStartDate) — use it directly
                const chartStart = (startDate instanceof Date) ? startDate : parseLocal(startDate);
                newStartDate = new Date(chartStart);
                newStartDate.setDate(newStartDate.getDate() + daysMoved);
                newEndDate = new Date(newStartDate);
                const originalDuration = Math.round((parseLocal(dragState.originalEnd) - parseLocal(dragState.originalStart)) / (1000 * 60 * 60 * 24)) + 1;
                newEndDate.setDate(newEndDate.getDate() + originalDuration - 1);
            } else if (type === 'resize-start') {
                const daysShifted = Math.round(dx / dayWidth);
                newStartDate = new Date(parseLocal(dragState.originalStart));
                newStartDate.setDate(newStartDate.getDate() + daysShifted);
                newEndDate = parseLocal(dragState.originalEnd);
                
                if (newStartDate >= newEndDate) {
                    newStartDate = new Date(newEndDate);
                    newStartDate.setDate(newStartDate.getDate() - 1);
                }
            } else if (type === 'resize-end') {
                const daysShifted = Math.round(dx / dayWidth);
                newStartDate = parseLocal(dragState.originalStart);
                newEndDate = new Date(parseLocal(dragState.originalEnd));
                newEndDate.setDate(newEndDate.getDate() + daysShifted);
                
                if (newEndDate <= newStartDate) {
                    newEndDate = new Date(newStartDate);
                    newEndDate.setDate(newEndDate.getDate() + 1);
                }
            }

            // Update task object for visual feedback
            task.start = newStartDate.toISOString().split('T')[0];
            task.end = newEndDate.toISOString().split('T')[0];
            task.duration = Math.round((newEndDate - newStartDate) / (1000 * 60 * 60 * 24)) + 1;
        
            // Visual feedback
            const chartStartDate = parseLocal(dragState.startDate);
            const x = Math.round((newStartDate.getTime() - chartStartDate.getTime()) / (1000 * 60 * 60 * 24)) * dayWidth;
            const width = Math.max(dayWidth, task.duration * dayWidth);

            const rect = dragState.group.querySelector('.task-bar-main') || dragState.bar;
            if (rect) {
                rect.setAttribute('x', x);
                rect.setAttribute('width', width);
            }
            
            // Update handles and grippers
            const handleStart = dragState.group.querySelector('.gantt-handle-start');
            const handleEnd = dragState.group.querySelector('.gantt-handle-end');
            if (handleStart) handleStart.setAttribute('x', x);
            if (handleEnd) handleEnd.setAttribute('x', x + width - CONFIG.handleWidth);
            const grippers = dragState.group.querySelectorAll('line[pointer-events="none"]');
            if (grippers.length === 2) {
                grippers[0].setAttribute('x1', x + 6); grippers[0].setAttribute('x2', x + 6);
                grippers[1].setAttribute('x1', x + width - 6); grippers[1].setAttribute('x2', x + width - 6);
            }
        });
    };

    const handleMouseUp = (e) => {
        if (!dragState) return;

        document.body.style.cursor = '';
        document.body.removeEventListener('mousemove', handleMouseMove);
        document.body.removeEventListener('mouseup', handleMouseUp);
        
        dragState.group.classList.remove('dragging');

        if (typeof currentUpdateCallback === 'function') {
            currentUpdateCallback({ 
                id: dragState.task.id, 
                start: dragState.task.start, 
                end: dragState.task.end,
                duration: dragState.task.duration
            });
        }

        dragState = null;
    };

    // --- MAIN RENDER ---
    let currentGanttStartDate = null;
    let currentChartWidth = null;

    const render = (scheduleData, onUpdate, containerId = 'villa-schedule-preview1', options = {}) => {
        // Apply zoom override if provided
        if (options.zoom && CONFIG.zoomLevels[options.zoom]) {
            CONFIG.currentZoom = options.zoom;
        }

        if (!Array.isArray(scheduleData)) {
            console.warn("Gantt Chart: scheduleData is not an array. Render aborted.", scheduleData);
            return;
        }

        currentScheduleData = scheduleData;
        currentUpdateCallback = onUpdate;
        activeContainerId = containerId;

        const rootContainer = document.getElementById(containerId);
        if (!rootContainer) {
            console.error(`Gantt Chart: Container #${containerId} not found.`);
            return;
        }

        rootContainer.innerHTML = '';
        rootContainer.style.display = 'flex';
        rootContainer.style.flexDirection = 'column';
        rootContainer.style.height = '100%';
        rootContainer.style.overflowX = 'hidden';
        rootContainer.style.overflowY = 'hidden';

        // 1. Zoom Controls
        const controlsDiv = document.createElement('div');
        controlsDiv.style.padding = '8px 10px';
        controlsDiv.style.borderBottom = '1px solid #ccc';
        controlsDiv.style.background = '#f5f5f5';
        controlsDiv.style.flexShrink = '0';
        controlsDiv.style.display = 'flex';
        controlsDiv.style.alignItems = 'center';
        controlsDiv.style.gap = '6px';
        controlsDiv.style.flexWrap = 'wrap';

        ['Day', 'Week', 'Month', 'Year'].forEach(level => {
            const btn = document.createElement('button');
            btn.textContent = level;
            btn.className = `zoom-btn ${CONFIG.currentZoom === level.toLowerCase() ? 'active' : ''}`;
            btn.style.padding = '4px 10px';
            btn.style.border = '1px solid #ccc';
            btn.style.borderRadius = '4px';
            btn.style.cursor = 'pointer';

            if (CONFIG.currentZoom === level.toLowerCase()) {
                btn.style.background = '#4363d8';
                btn.style.color = 'white';
            } else {
                btn.style.background = '#eee';
                btn.style.color = '#333';
            }

            btn.onclick = () => {
                CONFIG.currentZoom = level.toLowerCase();
                render(currentScheduleData, currentUpdateCallback, activeContainerId, options);
            };
            controlsDiv.appendChild(btn);
        });

        // Restore missing toggle listeners
        const fitTimelineToggle = document.getElementById('gantt-fit-timeline');
        if (fitTimelineToggle) {
            fitTimelineToggle.onchange = (e) => {
                options.fitTimeline = e.target.checked;
                render(currentScheduleData, currentUpdateCallback, containerId, options);
            };
            fitTimelineToggle.checked = !!options.fitTimeline;
        }

        const baselineToggle = document.getElementById('show-baseline-toggle');
        if (baselineToggle) {
            baselineToggle.onchange = () => render(currentScheduleData, currentUpdateCallback, containerId, options);
            baselineToggle.checked = !!options.showBaseline;
        }

        const showConnectionsToggle = document.getElementById('show-connections-toggle');
        if (showConnectionsToggle) {
            showConnectionsToggle.onchange = () => render(currentScheduleData, currentUpdateCallback, containerId, options);
            showConnectionsToggle.checked = !!options.showConnections;
        }

        ['unify-branches-toggle', 'show-connection-labels-toggle', 'gantt-show-branch-names', 
         'gantt-color-code-floors', 'gantt-show-vertical-grid', 'gantt-vertical-labels',
         'gantt-show-details-task-no', 'gantt-show-dates-columns', 'gantt-show-task-name-bar'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.onchange = () => render(currentScheduleData, currentUpdateCallback, containerId, options);
        });

        const zoomSelect = document.getElementById('gantt-zoom-select');
        if (zoomSelect) {
            zoomSelect.onchange = (e) => {
                options.zoom = e.target.value;
                render(currentScheduleData, currentUpdateCallback, containerId, options);
            };
        }

        // Feature 6: A2/A3 Print Settings
        const printSep = document.createElement('span');
        printSep.style.cssText = 'width:1px; height:24px; background:#ccc; display:inline-block; margin:0 4px;';
        controlsDiv.appendChild(printSep);

        const printLabel = document.createElement('span');
        printLabel.textContent = '🖨 Print:';
        printLabel.style.cssText = 'font-size:12px; color:#555; font-weight:500;';
        controlsDiv.appendChild(printLabel);

        const printSizeSelect = document.createElement('select');
        printSizeSelect.id = 'gantt-print-size';
        printSizeSelect.style.cssText = 'padding:4px 8px; border:1px solid #ccc; border-radius:4px; font-size:12px; cursor:pointer;';
        [['', '-- Size --'], ['A4-L', 'A4 Landscape'], ['A3-L', 'A3 Landscape'], ['A2-L', 'A2 Landscape'], ['A1-L', 'A1 Landscape']].forEach(([val, label]) => {
            const opt = document.createElement('option');
            opt.value = val;
            opt.textContent = label;
            printSizeSelect.appendChild(opt);
        });

        printProfessional = (containerId, options = {}, paperSize = 'A4-L') => {
            const sizeMap = { 'A4-L': 'A4 landscape', 'A3-L': 'A3 landscape', 'A2-L': 'A2 landscape', 'A1-L': 'A1 landscape' };
            const pageSize = sizeMap[paperSize] || 'A4 landscape';
            
            const repeatHeaders = document.getElementById('gantt-print-repeat-headers')?.checked ?? true;
            const rowsPerPage = parseInt(document.getElementById('gantt-print-rows-per-page')?.value || '35');
            const printFontSize = parseInt(document.getElementById('gantt-print-font-size')?.value || '11');
            const printRowH = parseInt(document.getElementById('gantt-print-row-height')?.value || '24');
            const printLogoH = parseInt(document.getElementById('gantt-print-logo-height')?.value || '50');
            const printHdrH = parseInt(document.getElementById('gantt-print-header-height')?.value || '70');
            const fitNames = document.getElementById('gantt-print-fit-names')?.checked ?? true;

            const ganttEl = document.getElementById(containerId);
            if (!ganttEl) return;

            const svgEls = ganttEl.querySelectorAll('svg');
            const headerSvgHtml = svgEls[0] ? svgEls[0].cloneNode(true).outerHTML : '';
            const bodySvgHtml = svgEls[1] ? svgEls[1].cloneNode(true).outerHTML : '';

            const taskRows = Array.from(ganttEl.querySelectorAll('.task-info'));
            const taskDatas = taskRows.map((r, i) => {
                const spans = r.querySelectorAll('span');
                const seq = spans[0]?.textContent || (i + 1).toString();
                const name = spans[1]?.textContent || '';
                const cbChecked = r.querySelector('input[type=checkbox]')?.checked || false;
                
                const details = { seq, name, checked: cbChecked };
                if (options.showDatesColumns && spans.length >= 5) {
                    details.start = spans[2]?.textContent || '';
                    details.end = spans[3]?.textContent || '';
                    details.dur = spans[4]?.textContent || '';
                }
                return details;
            });

            const pw = window.open('', '_blank', 'width=1200,height=900');
            if (!pw) { alert('Please allow popups to print.'); return; }

            const rowH = printRowH || CONFIG.rowHeight;
            
            let maxNameReq = 0;
            if (fitNames) {
                taskDatas.forEach(t => {
                    const charW = printFontSize * 0.6; 
                    const req = (t.name.length + t.seq.length + 10) * charW;
                    if (req > maxNameReq) maxNameReq = req;
                });
            }
            const baseTaskW = options.showDatesColumns ? (printFontSize < 10 ? 400 : 490) : (printFontSize < 10 ? 220 : 280);
            const taskW = Math.max(baseTaskW, maxNameReq);
            
            const totalRows = taskDatas.length;

            let pagesHtml = '';
            for (let i = 0; i < totalRows; i += rowsPerPage) {
                const chunk = taskDatas.slice(i, i + rowsPerPage);
                
                const labelRowsHtml = chunk.map((t, idx) => {
                    let cols = `
                        <span style="color:#888;font-size:10px;min-width:18px;text-align:right;">${t.seq}</span>
                        <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
                            ${t.checked ? 'text-decoration:line-through;opacity:0.55;' : ''}">${t.name}</span>
                    `;
                    if (options.showDatesColumns) {
                        cols += `
                            <span style="width:85px; flex-shrink:0; text-align:center; font-size:10px; border-left:1px solid #eee;">${t.start || ''}</span>
                            <span style="width:85px; flex-shrink:0; text-align:center; font-size:10px; border-left:1px solid #eee;">${t.end || ''}</span>
                            <span style="width:40px; flex-shrink:0; text-align:center; font-size:10px; border-left:1px solid #eee;">${t.dur || ''}</span>
                        `;
                    }
                    return `
                    <div style="display:flex;align-items:center;height:${rowH}px;padding:0 0 0 10px;
                        border-bottom:1px solid #f0f0f0;background:${(i+idx)%2===0?'#fff':'#fafafa'};
                        font-size:${printFontSize}px;gap:4px;overflow:hidden;">
                        <input type="checkbox" ${t.checked ? 'checked' : ''} style="flex-shrink:0; scale:0.8;" disabled>
                        ${cols}
                    </div>`;
                }).join('');

                const vScale = rowH / CONFIG.rowHeight;
                const originalSvgOffset = i * CONFIG.rowHeight;
                const pageBodyHeight = chunk.length * rowH;

                const logoSrc = (window.LOGO_BASE64 || 'logo/immersive-logo.png');

                pagesHtml += `
                <div class="print-page" style="page-break-after: always; display: flex; flex-direction: column; font-size: ${printFontSize}px;">
                    <div class="print-letterhead" style="height:${printHdrH}px; display:flex; align-items:center; padding:0 10px; border-bottom:1px solid #ccc; background:#fff; flex-shrink:0;">
                        <img src="${logoSrc}" style="height:${printLogoH}px; max-height:100%; object-fit:contain; margin-right:20px;">
                        <div style="flex:1; text-align:center; font-size:18px; font-weight:bold; color:#333; letter-spacing:1px;">PROJECT SCHEDULE</div>
                    </div>
                    <div class="print-header" style="display: flex; height: ${CONFIG.headerHeight}px; border-bottom: 2px solid #999; background: #f8f9fa; flex-shrink:0;">
                        <div class="print-header-label" style="width: ${taskW}px; flex-shrink:0; display:flex; align-items:center; padding:0 10px; font-weight:bold; font-size:${printFontSize}px; border-right:1px solid #ccc;">
                            <span style="width:30px; flex-shrink:0;">No.</span><span style="flex:1;">Task Name</span>
                            ${options.showDatesColumns ? `
                                <span style="width:85px; text-align:center; border-left:1px solid #ccc;">Start</span>
                                <span style="width:85px; text-align:center; border-left:1px solid #ccc;">End</span>
                                <span style="width:40px; text-align:center; border-left:1px solid #ccc;">Dur</span>
                            ` : ''}
                        </div>
                        <div class="print-header-timeline" style="flex:1; overflow:hidden;">${headerSvgHtml}</div>
                    </div>
                    <div class="print-body" style="display: flex; height:${pageBodyHeight}px; overflow:hidden;">
                        <div class="print-task-col" style="width:${taskW}px; flex-shrink:0; border-right:1px solid #ccc;">${labelRowsHtml}</div>
                        <div class="print-timeline-col" style="flex:1; position:relative; overflow:hidden;">
                            <div style="margin-top: -${originalSvgOffset}px; transform: scaleY(${vScale}); transform-origin: top left;">${bodySvgHtml}</div>
                        </div>
                    </div>
                </div>`;
            }

            pw.document.write(`<!DOCTYPE html>
<html>
<head>
<title>Schedule Print</title>
<style>
  @page { size: ${pageSize}; margin: 6mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background:#fff; }
  .print-page { width: 100%; border:0; }
  svg { display:block; }
  @media print {
    body { -webkit-print-color-adjust: exact; }
    .print-page { page-break-after: always; }
  }
</style>
</head>
<body>
${pagesHtml}
<script>window.onload = function(){ setTimeout(function(){ window.print(); window.onafterprint = function(){ window.close(); }; }, 500); };</script>
</body></html>`);
            pw.document.close();
        };

        printSizeSelect.addEventListener('change', () => {
            const val = printSizeSelect.value;
            if (!val) return;
            printSizeSelect.value = '';
            printProfessional(containerId, options, val);
        });
        controlsDiv.appendChild(printSizeSelect);

        rootContainer.appendChild(controlsDiv);
        
        // --- SCROLL ZOOM LOGIC ---
        rootContainer.onwheel = (e) => {
            if (e.ctrlKey) {
                e.preventDefault();
                const levels = ['day', 'week', 'month', 'year'];
                let idx = levels.indexOf(CONFIG.currentZoom);
                if (e.deltaY < 0) { // Zoom In
                    idx = Math.max(0, idx - 1);
                } else { // Zoom Out
                    idx = Math.min(levels.length - 1, idx + 1);
                }
                const newZoom = levels[idx];
                if (newZoom !== CONFIG.currentZoom) {
                    CONFIG.currentZoom = newZoom;
                    // Re-render
                    window.UrbanAxisSchedule.render(currentScheduleData, currentUpdateCallback, containerId, options);
                }
            }
        };

        // Feature 3: Frozen header — sticky inside bodyScroller.
        // Using position:sticky;top:0 inside an overflow:auto container achieves
        // frozen header while the task rows scroll underneath it.
        const ganttHeader = document.createElement('div');
        ganttHeader.className = 'gantt-header';
        ganttHeader.style.display = 'flex';
        ganttHeader.style.height = `${CONFIG.headerHeight}px`;
        ganttHeader.style.borderBottom = '1px solid #999';
        ganttHeader.style.background = '#f8f9fa';
        ganttHeader.style.width = 'fit-content';
        ganttHeader.style.minWidth = '100%';
        ganttHeader.style.position = 'sticky';
        ganttHeader.style.top = '0';
        ganttHeader.style.zIndex = '3';

        const taskListWidth = options.showDatesColumns ? 490 : 280;
        const ganttTaskListHeader = document.createElement('div');
        ganttTaskListHeader.className = 'gantt-task-list';
        ganttTaskListHeader.style.cssText = `width:${taskListWidth}px; flex-shrink:0; padding:0 10px; display:flex; align-items:center; font-weight:bold; font-size:12px; background:#f8f9fa; border-right:1px solid #ccc; position:sticky; left:0; z-index:4;`;
        
        let headerHtml = `<span style="width:30px; flex-shrink:0;">No.</span><span style="flex:1;">Task Name</span>`;
        if (options.showDatesColumns) {
            headerHtml += `<span style="width:85px; text-align:center; border-left:1px solid #ccc;">Start</span>`;
            headerHtml += `<span style="width:85px; text-align:center; border-left:1px solid #ccc;">End</span>`;
            headerHtml += `<span style="width:40px; text-align:center; border-left:1px solid #ccc;">Dur</span>`;
        }
        ganttTaskListHeader.innerHTML = headerHtml;
        ganttHeader.appendChild(ganttTaskListHeader);

        const ganttTimelineHeader = document.createElement('div');
        ganttTimelineHeader.className = 'gantt-timeline';
        ganttTimelineHeader.style.flex = '1';
        ganttHeader.appendChild(ganttTimelineHeader);

        // Main Body Scroller
        const bodyScroller = document.createElement('div');
        bodyScroller.className = 'gantt-body-scroller';
        bodyScroller.style.flex = '1';
        bodyScroller.style.overflow = 'auto';
        bodyScroller.style.display = 'flex';
        bodyScroller.style.flexDirection = 'column';
        rootContainer.appendChild(bodyScroller);
        bodyScroller.appendChild(ganttHeader); // header inside scroller → sticky works

        const ganttBody = document.createElement('div');
        ganttBody.className = 'gantt-body';
        ganttBody.style.width = 'fit-content';
        ganttBody.style.minWidth = '100%';
        ganttBody.style.position = 'relative';
        bodyScroller.appendChild(ganttBody);

        const validTasks = scheduleData.filter(t => !isNaN(parseLocal(t.start).getTime()) && !isNaN(parseLocal(t.end).getTime()));
        if (validTasks.length === 0) {
            ganttBody.innerHTML = '<div style="padding:20px;">No valid schedule data</div>';
            return;
        }

        // Timeline Setup
        const taskStarts = validTasks.map(t => parseLocal(t.start));
        const taskEnds = validTasks.map(t => parseLocal(t.end));
        const minStart = new Date(Math.min.apply(null, taskStarts));
        const maxEnd = new Date(Math.max.apply(null, taskEnds));

        let ganttStartDate, ganttEndDate;
        if (options.fitTimeline) {
            ganttStartDate = new Date(minStart);
            ganttStartDate.setDate(ganttStartDate.getDate() - 2); // 2 day buffer
            ganttEndDate = new Date(maxEnd);
            ganttEndDate.setDate(ganttEndDate.getDate() + 2); // 2 day buffer
        } else {
            ganttStartDate = new Date(minStart);
            ganttStartDate.setDate(ganttStartDate.getDate() - 7);
            const threeYearsLater = new Date(minStart);
            threeYearsLater.setFullYear(threeYearsLater.getFullYear() + 3);
            ganttEndDate = new Date(Math.max(maxEnd.getTime(), threeYearsLater.getTime()));
            ganttEndDate.setDate(ganttEndDate.getDate() + 30);
        }

        const totalDays = Math.ceil((ganttEndDate - ganttStartDate) / (1000 * 60 * 60 * 24));
        const dayWidth = CONFIG.zoomLevels[CONFIG.currentZoom].dayWidth;
        const chartWidth = Math.ceil(totalDays * dayWidth);
        const bodyHeight = validTasks.length * CONFIG.rowHeight;

        // Store for updateSimulationDate use
        currentGanttStartDate = ganttStartDate;
        currentChartWidth = chartWidth;

        // Draw Header labels SVG
        const headerSvg = createSvgElement('svg', { width: chartWidth, height: CONFIG.headerHeight, style: 'display:block;' });
        drawHeader(headerSvg, ganttStartDate, totalDays);
        ganttTimelineHeader.appendChild(headerSvg);

        // Single shared SVG for all bars and lines - lowered z-index so task-info stays on top
        const svgHeight = Math.max(bodyHeight, 1500);
        const bodySvg = createSvgElement('svg', { width: chartWidth, height: svgHeight, style: `display:block; position:absolute; left:${taskListWidth}px; top:0; z-index:1;` });
        
        // DRAW LAYERS IN ORDER: Backgrounds -> Grid -> Indicators -> Bars
        drawRowBackgrounds(bodySvg, validTasks.length, chartWidth, svgHeight);
        drawGrid(bodySvg, ganttStartDate, totalDays, bodyHeight, options);
        drawIndicators(bodySvg, ganttStartDate, totalDays, svgHeight, options);
        drawTimelineBars(bodySvg, validTasks, ganttStartDate, totalDays, onUpdate, options);
        ganttBody.appendChild(bodySvg);

        // Create Task Rows (Overlay)
        validTasks.forEach((task, index) => {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'task-row';
            rowDiv.style.display = 'flex';
            rowDiv.style.height = `${CONFIG.rowHeight}px`;
            rowDiv.style.borderBottom = '1px solid #f0f0f0';
            rowDiv.style.position = 'relative';
            rowDiv.style.zIndex = '10';
            rowDiv.style.pointerEvents = 'none';

            const taskInfo = document.createElement('div');
            taskInfo.className = 'task-info';
            taskInfo.style.width = `${taskListWidth}px`;
            taskInfo.style.flexShrink = '0';
            taskInfo.style.padding = '0 0 0 10px';
            taskInfo.style.display = 'flex';
            taskInfo.style.alignItems = 'center';
            taskInfo.style.gap = '4px';
            taskInfo.style.fontSize = CONFIG.taskFontSize;
            taskInfo.style.background = index % 2 === 0 ? '#fff' : '#fafafa';
            taskInfo.style.position = 'sticky';
            taskInfo.style.left = '0';
            taskInfo.style.zIndex = '20';
            taskInfo.style.borderRight = '1px solid #ccc';
            taskInfo.style.pointerEvents = 'auto';
            taskInfo.style.overflow = 'hidden';

            // Feature 2: Checkbox to mark task as done
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = !!task.completed;
            cb.title = 'Mark task complete';
            cb.style.cssText = 'flex-shrink:0; cursor:pointer; accent-color:#4363d8; width:13px; height:13px;';
            cb.addEventListener('change', (e) => {
                e.stopPropagation();
                if (typeof onUpdate === 'function') {
                    onUpdate({ id: task.id, start: task.start, end: task.end, name: task.name, completed: cb.checked });
                }
            });
            taskInfo.appendChild(cb);

            // Feature 5: Sequence number + task name
            const seqSpan = document.createElement('span');
            let seqText = `${task.sequence || (index + 1)}.`;
            if (options.showTaskNoDetails) {
                seqText = `${task.id} [${task.floor || 'EXT'}]`;
            }
            seqSpan.textContent = seqText;
            seqSpan.style.cssText = 'flex-shrink:0; color:#888; font-size:10px; min-width:30px; text-align:right;';
            taskInfo.appendChild(seqSpan);

            const nameSpan = document.createElement('span');
            nameSpan.textContent = task.name;
            nameSpan.style.cssText = 'flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; padding-right:5px;';
            if (task.completed) {
                nameSpan.style.textDecoration = 'line-through';
                nameSpan.style.opacity = '0.55';
            }
            taskInfo.appendChild(nameSpan);

            if (options.showDatesColumns) {
                const sSpan = document.createElement('span');
                sSpan.textContent = task.start;
                sSpan.style.cssText = 'width:85px; flex-shrink:0; text-align:center; font-size:10px; border-left:1px solid #eee;';
                taskInfo.appendChild(sSpan);

                const eSpan = document.createElement('span');
                eSpan.textContent = task.end;
                eSpan.style.cssText = 'width:85px; flex-shrink:0; text-align:center; font-size:10px; border-left:1px solid #eee;';
                taskInfo.appendChild(eSpan);

                const dSpan = document.createElement('span');
                dSpan.textContent = task.duration;
                dSpan.style.cssText = 'width:40px; flex-shrink:0; text-align:center; font-size:10px; border-left:1px solid #eee;';
                taskInfo.appendChild(dSpan);
            }

            const linkIcon = document.createElement('span');
            linkIcon.innerHTML = '🔗';
            linkIcon.style.cssText = 'cursor:pointer; opacity:0.4; flex-shrink:0; font-size:11px;';
            linkIcon.title = 'Edit Predecessors';
            linkIcon.onclick = (e) => {
                e.stopPropagation();
                const currentDeps = (task.dependencies || []).join(', ');
                const newDeps = prompt(`Predecessor IDs for "${task.name}":`, currentDeps);
                if (newDeps !== null && typeof onUpdate === 'function') {
                    onUpdate({ 
                        id: task.id, 
                        start: task.start, 
                        end: task.end, 
                        dependencies: newDeps.split(',').map(d => d.trim()).filter(d => d) 
                    });
                }
            };
            taskInfo.appendChild(linkIcon);

            taskInfo.style.cursor = 'pointer';

            // Interaction – dblclick to edit
            taskInfo.addEventListener('dblclick', () => {
                const newStartStr = prompt(`Edit Start Date for "${task.name}" (YYYY-MM-DD):`, task.start);
                if (!newStartStr) return;
                const newDurationStr = prompt(`Edit Duration for "${task.name}" (Days):`, task.duration);
                if (!newDurationStr) return;
                const newDuration = parseInt(newDurationStr);
                if (!isNaN(newDuration) && newDuration > 0) {
                    const start = parseLocal(newStartStr);
                    const newEnd = new Date(start);
                    newEnd.setDate(newEnd.getDate() + newDuration - 1);
                    if (typeof onUpdate === 'function') onUpdate({ id: task.id, start: formatDateLocal(start), end: formatDateLocal(newEnd) });
                }
            });

            const timelineArea = document.createElement('div');
            timelineArea.className = 'timeline-area';
            timelineArea.style.width = `${chartWidth}px`;
            timelineArea.style.flexShrink = '0';
            timelineArea.style.pointerEvents = 'none';

            rowDiv.appendChild(taskInfo);
            rowDiv.appendChild(timelineArea);
            ganttBody.appendChild(rowDiv);
        });
    };

    // --- Dynamic Simulation Indicator Overlay ---
    const updateSimulationDate = (dateStr, containerId = 'villa-schedule-preview1') => {
        const rootContainer = document.getElementById(containerId);
        if (!rootContainer) return;
        const bodyScroller = rootContainer.querySelector('.gantt-body-scroller');
        if (!bodyScroller) return;
        const ganttBody = bodyScroller.querySelector('.gantt-body');
        if (!ganttBody || !currentGanttStartDate) return;

        let simLine = ganttBody.querySelector('.gantt-simulation-line');
        if (!simLine) {
            simLine = document.createElement('div');
            simLine.className = 'gantt-simulation-line';
            simLine.style.position = 'absolute';
            simLine.style.top = '0';
            simLine.style.bottom = '0';
            simLine.style.width = '2px';
            simLine.style.backgroundColor = 'blue';
            simLine.style.zIndex = '50';
            simLine.style.pointerEvents = 'none';

            // Add label Box
            const labelBg = document.createElement('div');
            labelBg.style.position = 'absolute';
            labelBg.style.top = '25px';
            labelBg.style.left = '-25px';
            labelBg.style.width = '60px';
            labelBg.style.textAlign = 'center';
            labelBg.style.backgroundColor = 'white';
            labelBg.style.border = '1px solid blue';
            labelBg.style.borderRadius = '3px';
            labelBg.style.color = 'blue';
            labelBg.style.fontSize = '10px';
            labelBg.style.fontWeight = 'bold';
            labelBg.textContent = 'Sim Date';
            simLine.appendChild(labelBg);

            ganttBody.appendChild(simLine);
        }

        const simCurrentDate = new Date(dateStr);
        simCurrentDate.setHours(0, 0, 0, 0);
        const dayWidth = CONFIG.zoomLevels[CONFIG.currentZoom].dayWidth;
        const offsetDays = (simCurrentDate.getTime() - currentGanttStartDate.getTime()) / (1000 * 60 * 60 * 24);

        if (offsetDays >= 0 && (offsetDays * dayWidth) <= currentChartWidth) {
            simLine.style.display = 'block';
            const taskListWidth = document.querySelector('.gantt-task-list')?.offsetWidth || 280;
            // The SVG starts after taskListWidth. The simulation line should be offset relative to ganttBody
            simLine.style.left = `${taskListWidth + (offsetDays * dayWidth)}px`;
        } else {
            simLine.style.display = 'none';
        }
    };

    return { render, calculateDynamicSchedule, parseLocal, formatDateLocal, printProfessional, updateSimulationDate };
})();