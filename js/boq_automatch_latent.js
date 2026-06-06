/**
 * boq_automatch_latent.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Advanced cross-project Latent Space engine for BOQ-UniFormat-Schedule mapping.
 * Handles topological similarity, web fallbacks, and global memory persistence.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const BOQAutomatchLatent = {
    globalMemory: {
        boqToUni: {}, // { "description_tokens": { code, rate, unit, jobNo } }
        boqToSch: {}, // { "boq_desc_tokens": ["sch_name_tokens"] }
        synapses: [],  // Relationships for neural visualization
        itemMemory: [] // Rich construction item records
    },

    init: async () => {
        console.log("🧠 BOQ Automatch Latent Space initialized.");
        await BOQAutomatchLatent.loadGlobalMemory();
    },

    findBestMatch: async (description, context = {}) => {
        if (!description) return { code: null, source: 'empty', confidence: 0 };
        const threshold = (context.threshold || 70) / 100;
        const log = context.log || (() => {});

        // 0. Preliminary: Handle potential multiple descriptions in one string
        const parts = description.split(/[;|\n]|\,\s/).map(p => p.trim()).filter(p => p.length > 3);

        if (parts.length > 1) {
            log(`Parsing complex description into ${parts.length} segments...`);
            let bestMatch = { code: null, confidence: 0 };
            for (const part of parts) {
                const m = await BOQAutomatchLatent._findSingleMatch(part, threshold, log);
                if (m.confidence > bestMatch.confidence) {
                    bestMatch = m;
                }
                if (bestMatch.confidence >= 0.99) break; 
            }
            if (bestMatch.code) return bestMatch;
        }

        return await BOQAutomatchLatent._findSingleMatch(description, threshold, log);
    },

    _findSingleMatch: async (description, threshold, log = () => {}) => {
        // --- MODE A: REGEX / EXACT MATCH ---
        log(`[Regex Mode] Scanning for explicit code patterns...`);
        const codeMatch = description.match(/\b([A-H]\d{2,6})\b/i);
        if (codeMatch && window.UniFormatDB && typeof window.UniFormatDB.get === 'function') {
            const rawCode = codeMatch[1].toUpperCase();
            const exactItem = window.UniFormatDB.get(rawCode);
            if (exactItem) {
                log(`[Regex Mode] 🎯 Explicit code found: ${rawCode}`);
                return { code: exactItem.code, source: 'Regex-Exact', confidence: 1.0, level: exactItem.level };
            }
        }

        // --- MODE B: TOKENIZED / FUZZY MATCH (Expanded to 50 Tokens) ---
        log(`[Regex Mode] No explicit code found. Flipping to Tokenized Mode...`);
        const tokens = BOQAutomatchLatent._tokenize(description, 50);
        if (tokens.length === 0) return { code: null, source: 'invalid_desc', confidence: 0 };

        log(`[Tokenized Mode] Analyzing ${tokens.length} context tokens (Top 50)...`);

        // 1. Precise Match via UniFormatDB (includes Title & Keyword scan)
        if (window.UniFormatDB) {
            const results = window.UniFormatDB.find(description, { limit: 3 });
            if (results.length > 0) {
                const best = results[0];
                const score = Math.min(best.score / 10, 0.98); // More lenient divisor (10 instead of 12)
                if (score >= threshold) {
                    log(`[Tokenized Mode] DB Match: ${best.code} (${(score*100).toFixed(0)}%)`);
                    return { code: best.code, source: 'Tokenized-DB', confidence: score, level: best.level };
                }
            }
        }

        // 2. Try Global Latent Memory (Historical Projects)
        const memoryMatch = BOQAutomatchLatent._findInMemory(tokens);
        if (memoryMatch && memoryMatch.confidence >= threshold) {
            log(`[Tokenized Mode] Historical Match: ${memoryMatch.code} (${(memoryMatch.confidence*100).toFixed(0)}%)`);
            return { ...memoryMatch, source: 'Tokenized-Latent' };
        }

        // 3. Fallback to Level 1 broad categorization
        if (window.UniFormatDB) {
            for (let t of tokens) {
                const broad = window.UniFormatDB.find(t, { limit: 1, level: 'L1' });
                if (broad.length > 0 && threshold < 0.4) {
                    log(`[Tokenized Mode] Broad Fallback (L1): ${broad[0].code}`);
                    return { code: broad[0].code, source: 'Tokenized-L1', confidence: 0.3, level: 'L1' };
                }
            }
        }

        return { code: null, source: 'unmatched', tokens };
    },

    /**
     * Analyzes an entire BOQ and builds synapses for visualization.
     */
    analyzeBOQ: async (boqItems, jobNo) => {
        const results = [];
        const synapses = [];

        for (const item of boqItems) {
            const match = await BOQAutomatchLatent.findBestMatch(item.description);
            results.push({ item, match });
            
            const boqTokens = BOQAutomatchLatent._tokenize(item.description).join(' ');

            if (match.code) {
                synapses.push({
                    from: item.description,
                    to: match.code,
                    strength: match.confidence,
                    type: 'boq-uni'
                });
            }

            // Cross-module: Look for historical Schedule connections
            if (BOQAutomatchLatent.globalMemory.boqToSch[boqTokens]) {
                BOQAutomatchLatent.globalMemory.boqToSch[boqTokens].forEach(schKey => {
                    synapses.push({
                        from: item.description,
                        to: schKey.toUpperCase(), // Display name tokens
                        strength: 0.8,
                        type: 'boq-sch',
                        rate: item.rate,
                        unit: item.unit
                    });
                });
            }
        }

        return { results, synapses };
    },

    /**
     * Stores a rich construction item record into itemMemory.
     * Fields: description, unit, rate, location (internal/external),
     *         floor, thickness, manHours, subItems[], uniformatItem,
     *         uniformatCode, scope, scheduleCode, scheduleItems, vendor,
     *         modelRef, date, jobNo
     */
    learnItem: (itemData = {}) => {
        if (!itemData.description) return;
        const mem = BOQAutomatchLatent.globalMemory;
        if (!mem.itemMemory) mem.itemMemory = [];

        // Check if updating an existing item explicitly via ID, or deduplicate by desc+job+date
        let exists = null;
        if (itemData.id) {
            exists = mem.itemMemory.find(i => i.id === itemData.id);
        } else {
            exists = mem.itemMemory.find(i =>
                i.description === itemData.description &&
                i.jobNo === itemData.jobNo &&
                i.date === itemData.date
            );
        }

        if (exists) {
            // Update in place
            Object.assign(exists, itemData, { updatedAt: Date.now() });
            // Ensure ID is not accidentally overwritten if somehow passed differently
            if (!itemData.id) itemData.id = exists.id; 
        } else {
            mem.itemMemory.push({
                id: 'LI-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
                description:   itemData.description   || '',
                quantity:      parseFloat(itemData.quantity) || 0,
                unit:          itemData.unit           || '',
                rate:          parseFloat(itemData.rate) || 0,         // Total Rate
                unitRate:      parseFloat(itemData.unitRate) || 0,     // Unit Rate
                location:      itemData.location       || 'external', // 'internal' | 'external'
                floor:         itemData.floor          || '',
                thickness:     itemData.thickness      || '',
                manHours:      parseFloat(itemData.manHours) || 0,
                subItems:      Array.isArray(itemData.subItems) ? itemData.subItems : [],
                uniformatItem: itemData.uniformatItem  || '',   // e.g. "200mm Block wall"
                uniformatCode: itemData.uniformatCode  || '',   // e.g. "B2010"
                scope:         itemData.scope          || '',   // e.g. "Main Contractor"
                scheduleCode:  itemData.scheduleCode   || '',
                scheduleItems: itemData.scheduleItems  || '',
                vendor:        itemData.vendor         || '',
                modelRef:      itemData.modelRef       || '',   // 3D model file/layer ref
                date:          itemData.date           || new Date().toISOString().slice(0, 10),
                jobNo:         itemData.jobNo          || 'MANUAL',
                createdAt:     Date.now()
            });
        }

        // Also learn into token graph for AI matching, passing all rich item properties
        if (itemData.uniformatCode) {
            BOQAutomatchLatent.learn(
                itemData.description,
                itemData.uniformatCode,
                null,
                {
                    description:   itemData.description,
                    quantity:      itemData.quantity,
                    unit:          itemData.unit,
                    rate:          itemData.rate,
                    unitRate:      itemData.unitRate,
                    location:      itemData.location,
                    floor:         itemData.floor,
                    thickness:     itemData.thickness,
                    manHours:      itemData.manHours,
                    subItems:      itemData.subItems,
                    uniformatItem: itemData.uniformatItem,
                    scope:         itemData.scope,
                    scheduleCode:  itemData.scheduleCode,
                    scheduleItems: itemData.scheduleItems,
                    vendor:        itemData.vendor,
                    modelRef:      itemData.modelRef,
                    date:          itemData.date,
                    jobNo:         itemData.jobNo
                }
            );
        } else {
            BOQAutomatchLatent.saveGlobalMemory();
        }
    },

    /**
     * Returns all item memory records, optionally filtered by jobNo.
     */
    getItems: (jobNo = null) => {
        const items = BOQAutomatchLatent.globalMemory.itemMemory || [];
        return jobNo ? items.filter(i => i.jobNo === jobNo) : items;
    },

    /**
     * Removes an item from itemMemory by id.
     */
    removeItem: (id) => {
        const mem = BOQAutomatchLatent.globalMemory;
        if (!mem.itemMemory) return;
        mem.itemMemory = mem.itemMemory.filter(i => i.id !== id);
        BOQAutomatchLatent.saveGlobalMemory();
    },

    /**
     * Learning function: Adds a verified link to global memory.
     */
    learn: (boqDesc, uniCode, schName = null, metadata = {}) => {
        const tokens = BOQAutomatchLatent._tokenize(boqDesc);
        if (tokens.length === 0) return;
        const tokenKey = tokens.join(' ');
        
        BOQAutomatchLatent.globalMemory.boqToUni[tokenKey] = {
            code: uniCode,
            rate: metadata.rate || 0,
            unit: metadata.unit || '',
            jobNo: metadata.jobNo || 'MANUAL',
            timestamp: Date.now()
        };

        if (schName) {
            if (!BOQAutomatchLatent.globalMemory.boqToSch[tokenKey]) {
                BOQAutomatchLatent.globalMemory.boqToSch[tokenKey] = [];
            }
            const schTokens = BOQAutomatchLatent._tokenize(schName).join(' ');
            if (!BOQAutomatchLatent.globalMemory.boqToSch[tokenKey].includes(schTokens)) {
                BOQAutomatchLatent.globalMemory.boqToSch[tokenKey].push(schTokens);
            }
        }
        
        BOQAutomatchLatent.saveGlobalMemory();
    },

    /**
     * Exports the entire latent brain to a JSON file.
     */
    exportBrain: () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(BOQAutomatchLatent.globalMemory, null, 2));
        const anchor = document.createElement('a');
        anchor.setAttribute("href", dataStr);
        anchor.setAttribute("download", "boq_latent_brain.json");
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
    },

    /**
     * Imports a latent brain from a JSON file.
     */
    importBrain: (jsonFile) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    BOQAutomatchLatent.globalMemory = data;
                    BOQAutomatchLatent.saveGlobalMemory();
                    resolve(data);
                } catch (err) {
                    reject(err);
                }
            };
            reader.readAsText(jsonFile);
        });
    },

    saveGlobalMemory: () => {
        localStorage.setItem('boq_latent_memory_v1', JSON.stringify(BOQAutomatchLatent.globalMemory));
    },

    loadGlobalMemory: () => {
        const saved = localStorage.getItem('boq_latent_memory_v1');
        if (saved) {
            BOQAutomatchLatent.globalMemory = JSON.parse(saved);
        }
    },

    _tokenize: (text, limit = 50) => {
        if (!text) return [];
        return text.toLowerCase()
            .replace(/[^a-z0-9 ]/g, '')
            .split(/\s+/)
            .filter(t => t.length >= 2)
            .slice(0, limit); // Keep up to 50 tokens for deep context
    },

    _findInMemory: (tokens) => {
        let bestMatch = null;
        let maxOverlap = 0;

        for (const [key, data] of Object.entries(BOQAutomatchLatent.globalMemory.boqToUni)) {
            const keyTokens = key.split(' ');
            const overlap = tokens.filter(t => keyTokens.includes(t)).length;
            const score = overlap / Math.max(tokens.length, keyTokens.length);

            if (score > maxOverlap) {
                maxOverlap = score;
                // Support both old string format and new object format
                if (typeof data === 'string') {
                    bestMatch = { code: data, confidence: score };
                } else {
                    bestMatch = { ...data, confidence: score };
                }
            }
        }

        return bestMatch;
    },

    /**
     * Learns a link between a BOQ item and a Schedule task.
     */
    learnConnection: (boqDesc, schName) => {
        const boqTokens = BOQAutomatchLatent._tokenize(boqDesc).join(' ');
        const schTokens = BOQAutomatchLatent._tokenize(schName).join(' ');

        if (!BOQAutomatchLatent.globalMemory.boqToSch[boqTokens]) {
            BOQAutomatchLatent.globalMemory.boqToSch[boqTokens] = [];
        }
        if (!BOQAutomatchLatent.globalMemory.boqToSch[boqTokens].includes(schTokens)) {
            BOQAutomatchLatent.globalMemory.boqToSch[boqTokens].push(schTokens);
            
            // Record synapse for visualization
            BOQAutomatchLatent.globalMemory.synapses.push({
                from: boqDesc,
                to: schName,
                strength: 1.0,
                type: 'boq-sch',
                timestamp: Date.now()
            });
            
            BOQAutomatchLatent.saveGlobalMemory();
        }
    },

    /**
     * Find likely BOQ items for a Schedule task based on historical connections.
     */
    findMatchForTask: (taskName) => {
        const taskTokens = BOQAutomatchLatent._tokenize(taskName);
        let bestMatch = null;
        let maxOverlap = 0;

        for (const [boqKey, schList] of Object.entries(BOQAutomatchLatent.globalMemory.boqToSch)) {
            for (const schKey of schList) {
                const schTokens = schKey.split(' ');
                const overlap = taskTokens.filter(t => schTokens.includes(t)).length;
                const score = overlap / Math.max(taskTokens.length, schTokens.length);

                if (score > maxOverlap) {
                    maxOverlap = score;
                    bestMatch = { boqDescription: boqKey, confidence: score };
                }
            }
        }
        return bestMatch;
    }
};

// Initialize on load
BOQAutomatchLatent.init();
if (typeof window !== 'undefined') window.BOQAutomatchLatent = BOQAutomatchLatent;
