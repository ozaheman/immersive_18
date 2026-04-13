/**
 * Parses building description strings (e.g., "2B+G+2P+11+R")
 */
export function parseBuildingConfig(configStr) {
    const levels = {
        basement: 0,
        ground: 0,
        podium: 0,
        mezzanine: 0,
        typical: 0,
        roof: 0
    };
    
    if (!configStr) return levels;

    // Handle string like "2B+G+2P+11+R"
    const parts = configStr.split('+');
    parts.forEach(part => {
        const p = part.trim();
        // Match numbers and type letters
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
            // If it's just a number, assume it's typical floors
            levels.typical = parseInt(p, 10);
        }
    });

    return levels;
}

/**
 * Expands tasks based on building levels (Supports Typical Floors)
 */
export function expandByLevels(baseTasks, levels) {
    const expanded = [];
    const floorGroups = [];

    // Define floor sequence
    for (let i = 0; i < levels.basement; i++) floorGroups.push({ type: 'basement', label: `Basement ${levels.basement - i}`, id: `B${levels.basement - i}` });
    for (let i = 0; i < levels.ground; i++) floorGroups.push({ type: 'ground', label: 'Ground Floor', id: 'GF' });
    for (let i = 0; i < levels.podium; i++) floorGroups.push({ type: 'podium', label: `Podium ${i + 1}`, id: `P${i + 1}` });
    for (let i = 0; i < levels.mezzanine; i++) floorGroups.push({ type: 'mezzanine', label: 'Mezzanine', id: 'M' });
    
    for (let i = 1; i <= levels.typical; i++) {
        floorGroups.push({ type: 'typical', label: `Floor ${i}`, id: `F${i}` });
    }
    
    for (let i = 0; i < levels.roof; i++) floorGroups.push({ type: 'roof', label: 'Roof', id: 'RF' });

    // 1. Add Preliminary tasks (Mobilization, etc.)
    const prelimTasks = baseTasks.filter(t => t.floorType === 'prelim' || t.id.startsWith('CM-00'));
    prelimTasks.forEach(t => {
        if (!expanded.find(et => et.id === t.id)) {
            expanded.push({ ...t, uniqueId: t.id });
        }
    });

    // 2. Expand repeatable tasks per floor with sequencing
    let lastFloorTaskIdMap = {}; // Maps original task ID to the instance in the last floor

    floorGroups.forEach((floor, floorIdx) => {
        // Find tasks applicable to this floor type OR general finish tasks that are repeatable
        const floorTasks = baseTasks.filter(t => t.floorType === floor.type || (t.floorType === 'finish' && t.repeatable));
        
        floorTasks.forEach(t => {
            const instanceId = `${t.id}-${floor.id}`;
            const newDeps = t.dependencies.map(depId => {
                // If dependency is within the same floor (e.g. CM-011 depends on CM-010)
                if (floorTasks.find(ft => ft.id === depId)) {
                    return `${depId}-${floor.id}`;
                }
                // If it's a fixed preliminary task (e.g. depends on CM-001)
                return depId;
            });

            // Vertical constraint: Tasks on this floor depend on the same task on the floor below
            if (floorIdx > 0 && lastFloorTaskIdMap[t.id]) {
                newDeps.push(lastFloorTaskIdMap[t.id]);
            }

            expanded.push({
                ...t,
                id: instanceId,
                name: `${t.name} (${floor.label})`,
                dependencies: [...new Set(newDeps)],
                floor: floor.id.toLowerCase()
            });

            lastFloorTaskIdMap[t.id] = instanceId;
        });
    });

    // 3. Add non-repeatable specialized tasks (External, Handover)
    // These only occur once, but usually depend on the completion of certain floor sequences (like the roof)
    const nonRepeatable = baseTasks.filter(t => (t.floorType === 'ext' || !t.repeatable) && !expanded.find(et => et.id === t.id));
    nonRepeatable.forEach(t => {
        const newDeps = t.dependencies.map(depId => {
            // Map dependencies to their last instances (e.g., depends on last typical floor or roof)
            return lastFloorTaskIdMap[depId] || depId;
        });
        expanded.push({ ...t, uniqueId: t.id, dependencies: [...new Set(newDeps)] });
    });

    return expanded;
}

/**
 * Generate full schedule for a building project
 */
export function generateBuildingSchedule(configStr) {
    const levels = parseBuildingConfig(configStr);
    const baseTasks = globalThis.COMMON_TASKS ? [...globalThis.COMMON_TASKS, ...globalThis.BUILDING_SPECIFIC_TASKS] : [];
    return expandByLevels(baseTasks, levels);
}

/**
 * Generate full schedule for a tower project
 */
export function generateTowerSchedule(configStr) {
    const levels = parseBuildingConfig(configStr);
    const baseTasks = globalThis.COMMON_TASKS ? [...globalThis.COMMON_TASKS, ...globalThis.TOWER_SPECIFIC_TASKS] : [];
    return expandByLevels(baseTasks, levels);
}

/**
 * Generate schedule for warehouse complex (Handles Unit Replication)
 */
export function generateWarehouseComplexSchedule(config) {
    const { count, hasOffice } = config;
    let allTasks = [];
    
    // Preliminary (Site-wide)
    const prelim = (globalThis.COMMON_TASKS || []).filter(t => t.floorType === 'prelim');
    allTasks.push(...prelim);

    for (let i = 1; i <= count; i++) {
        const prefix = `WH${i}`;
        const unitLabel = `Warehouse ${i}`;
        
        // Replicate warehouse-specific tasks
        const whTasks = (globalThis.WAREHOUSE_SPECIFIC_TASKS || []).map(t => ({
            ...t,
            id: `${prefix}-${t.id}`,
            name: `${t.name} (${unitLabel})`,
            dependencies: t.dependencies.map(d => d.startsWith('CM-00') ? d : `${prefix}-${d}`)
        }));
        
        // Add common tasks applicable to the warehouse shell (Ground, etc.)
        const whSingleLevels = { ground: 1, roof: 1 };
        const whBaseTasks = globalThis.COMMON_TASKS ? [...globalThis.COMMON_TASKS, ...globalThis.WAREHOUSE_SPECIFIC_TASKS] : [];
        const whSingleSchedule = expandByLevels(whBaseTasks, whSingleLevels);

        whSingleSchedule.forEach(t => {
            if (t.floorType !== 'prelim' && t.floorType !== 'ext') {
                allTasks.push({
                    ...t,
                    id: `${prefix}-${t.id}`,
                    name: `${t.name.split(' (')[0]} (${unitLabel} - ${t.floor || 'shell'})`,
                    dependencies: t.dependencies.map(d => d.startsWith('CM-00') ? d : `${prefix}-${d}`)
                });
            }
        });
    }

    if (hasOffice) {
        const officeTasks = generateBuildingSchedule('G+1');
        officeTasks.forEach(t => {
            if (t.floorType !== 'prelim') {
                t.id = `OFFICE-${t.id}`;
                t.name = `${t.name.split(' (')[0]} (Office Block - ${t.floor || 'shell'})`;
                allTasks.push(t);
            }
        });
    }

    // Site-wide External / Handover
    const extTasks = (globalThis.COMMON_TASKS || []).filter(t => t.floorType === 'ext' || t.id === 'CM-072');
    allTasks.push(...extTasks);

    return allTasks;
}

/**
 * Generate schedule for villa group (Handles complex prototype sets)
 * Example config: { total: 198, types: { A: 72, B: 32, C: 94 } }
 */
export function generateVillaGroupSchedule(config) {
    const { total, types } = config;
    let allTasks = [];

    // Preliminary (Site-wide)
    allTasks.push(...(globalThis.COMMON_TASKS || []).filter(t => t.floorType === 'prelim'));

    Object.entries(types).forEach(([typeName, count]) => {
        for (let i = 1; i <= count; i++) {
            const prefix = `V-${typeName}${i}`;
            const unitLabel = `Villa ${typeName} ${i}`;
            
            // Replicate floor-by-floor logic per villa
            // Villas usually have G+1 or G+Roof
            const villaLevels = { ground: 1, typical: 1, roof: 1 }; 
            const villaBaseTasks = globalThis.COMMON_TASKS ? [...globalThis.COMMON_TASKS, ...globalThis.VILLA_SPECIFIC_TASKS] : [];
            const singleVillaSchedule = expandByLevels(villaBaseTasks, villaLevels);
            
            singleVillaSchedule.forEach(t => {
                if (t.floorType !== 'prelim' && t.floorType !== 'ext') {
                    allTasks.push({
                        ...t,
                        id: `${prefix}-${t.id}`,
                        name: `${t.name.split(' (')[0]} (${unitLabel} - ${t.floor || 'ext'})`,
                        dependencies: t.dependencies.map(d => d.startsWith('CM-00') ? d : `${prefix}-${d}`)
                    });
                }
            });
        }
    });

    // Site-wide External / Handover
    allTasks.push(...(globalThis.COMMON_TASKS || []).filter(t => t.floorType === 'ext' || t.id === 'CM-072'));

    return allTasks;
}

// Attach to globalThis for access from other scripts
globalThis.parseBuildingConfig = parseBuildingConfig;
globalThis.generateBuildingSchedule = generateBuildingSchedule;
globalThis.generateTowerSchedule = generateTowerSchedule;
globalThis.generateWarehouseComplexSchedule = generateWarehouseComplexSchedule;
globalThis.generateVillaGroupSchedule = generateVillaGroupSchedule;
