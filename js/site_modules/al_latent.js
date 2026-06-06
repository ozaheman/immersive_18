export const AlLatent = {
    runTokeniseMatching: async (jobNo) => {
        if (!jobNo) return alert("Select a project first.");
        
        const siteData = await window.DB.getSiteData(jobNo) || { jobNo, boq: [], cbsWbsLinks: {} };
        const project = await window.DB.getProject(jobNo);
        
        let boqItems = siteData.boq || [];
        if (siteData.manualCbsItems) boqItems = [...boqItems, ...siteData.manualCbsItems];
        
        let tasks = [];
        try {
            const { getProjectSchedule } = await import('./schedule_module.js');
            tasks = await getProjectSchedule(project, siteData);
        } catch (e) {
            console.warn("Could not load full schedule, using manual tasks only", e);
        }
        if (siteData.manualWbsTasks) tasks = [...tasks, ...siteData.manualWbsTasks];

        // Create or show a processing overlay
        let overlay = document.getElementById('ai-process-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'ai-process-overlay';
            overlay.style.cssText = 'position:fixed; top:20px; right:20px; width:380px; background:#fff; border-radius:12px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; padding:20px; border:1px solid #e2e8f0; font-family:sans-serif; display:flex; flex-direction:column; max-height:450px;';
            document.body.appendChild(overlay);
        }
        overlay.style.display = 'flex';
        overlay.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                <h3 style="margin:0; font-size:1.1em; color:#1a202c;">⚡ CBS-WBS Intelligent Linking</h3>
                <span style="font-size:0.8em; color:#4363d8; font-weight:600;" id="ai-match-count">0 links created</span>
            </div>
            <div id="ai-process-log" style="font-size:0.8em; color:#4a5568; overflow-y:auto; flex:1; margin-bottom:10px; line-height:1.4; font-family: 'Courier New', Courier, monospace; background: #f8fafc; padding: 10px; border-radius: 6px; border: 1px solid #edf2f7;">
                Scanning project structure...
            </div>
            <div style="width:100%; height:8px; background:#edf2f7; border-radius:4px; overflow:hidden;">
                <div id="ai-match-progress" style="width:0%; height:100%; background:linear-gradient(90deg, #4363d8, #7c3aed); transition:width 0.2s;"></div>
            </div>
        `;

        const logEl = document.getElementById('ai-process-log');
        const progressEl = document.getElementById('ai-match-progress');
        const countEl = document.getElementById('ai-match-count');
        const addLog = (msg) => {
            const div = document.createElement('div');
            div.style.marginBottom = '4px';
            div.textContent = msg;
            logEl.appendChild(div);
            logEl.scrollTop = logEl.scrollHeight;
        };

        const stopWords = ["the", "and", "for", "with", "installation", "of", "to", "in", "site", "works", "work", "all", "building", "floor", "supply", "providing", "fixing"];
        const tokenize = (text) => text.toLowerCase().split(/\W+/).filter(w => w.length > 2 && !stopWords.includes(w));
        let latentMemory = JSON.parse(localStorage.getItem('boq_latent_memory') || '{}');
        const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

        let newMatches = 0;
        const mainScroll = document.getElementById('matrix-merged-pane');

        for (let i = 0; i < tasks.length; i++) {
            const task = tasks[i];
            const progress = ((i + 1) / tasks.length) * 100;
            progressEl.style.width = `${progress}%`;

            const taskTokens = tokenize(task.name);
            if (taskTokens.length === 0) continue;
            
            addLog(`📝 Task: "${task.name.substring(0, 25)}..."`);

            for (const boq of boqItems) {
                const boqTokens = tokenize(boq.description);
                if (boqTokens.length === 0) continue;
                
                let overlap = 0;
                taskTokens.forEach(t => {
                    if (boqTokens.includes(t)) overlap++;
                });
                
                const memKey = `${task.name.toLowerCase()}::${boq.description.toLowerCase()}`;
                const memoryScore = latentMemory[memKey] ? (latentMemory[memKey].relevance || 0) : 0;
                const score = (overlap / Math.min(taskTokens.length, boqTokens.length)) + memoryScore;

                if (score > 0.6) { // Adjusted Threshold
                    const cell = document.querySelector(`.link-cell[data-task-id="${task.id}"][data-boq-id="${boq.id}"]`);
                    
                    if (cell && !cell.querySelector('.link-indicator').style.background && !cell.classList.contains('active')) {
                        addLog(`🔗 Link: "${boq.description.substring(0, 20)}..."`);
                        
                        if (mainScroll) {
                            const topPos = cell.offsetTop;
                            const leftPos = cell.offsetLeft;
                            
                            mainScroll.scrollTo({
                                top: Math.max(0, topPos - 150),
                                left: Math.max(0, leftPos - 300),
                                behavior: 'smooth'
                            });
                            
                            await sleep(150); 
                            cell.classList.add('match-flash');
                            cell.click();
                            newMatches++;
                            countEl.textContent = `${newMatches} links created`;
                        }
                        
                        if (!latentMemory[memKey]) latentMemory[memKey] = { relevance: 0, occurrences: 0 };
                        latentMemory[memKey].occurrences++;
                        latentMemory[memKey].relevance += 0.05; 
                    }
                }
            }
        }

        addLog(`✨ Process complete! Found ${newMatches} links.`);
        overlay.innerHTML += `<button onclick="this.parentElement.style.display='none'" style="margin-top:15px; width:100%; padding:8px; background:#4363d8; color:#fff; border:none; border-radius:6px; cursor:pointer; font-weight:600;">Finish</button>`;

        localStorage.setItem('boq_latent_memory', JSON.stringify(latentMemory));
        
        if (newMatches > 0) {
            import('./cbs_wbs_integration.js').then(m => {
                m.CbsWbsModule.saveLinks(jobNo);
                setTimeout(() => m.CbsWbsModule.showMappingReviewPanel(jobNo), 400);
            });
        }
    },
    runUniFormatMatching: async (jobNo) => {
        if (!jobNo) return alert("Select a project first.");
        
        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData || !siteData.boq || siteData.boq.length === 0) return alert("No BOQ items to match.");

        const { UniFormatDB } = await import('../uniformat_database.js');
        if (!UniFormatDB) return alert("UniFormat database not loaded.");

        // Create or show a processing overlay
        let overlay = document.getElementById('ai-process-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'ai-process-overlay';
            overlay.style.cssText = 'position:fixed; top:20px; right:20px; width:350px; background:#fff; border-radius:12px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; padding:20px; border:1px solid #e2e8f0; font-family:sans-serif; overlow:hidden; max-height:400px; display:flex; flex-direction:column;';
            document.body.appendChild(overlay);
        }
        overlay.style.display = 'flex';
        overlay.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                <h3 style="margin:0; font-size:1.1em; color:#1a202c;">🧠 AI UniFormat Matching</h3>
                <span style="font-size:0.8em; color:#718096;" id="ai-match-count">0 matches found</span>
            </div>
            <div id="ai-process-log" style="font-size:0.85em; color:#4a5568; overflow-y:auto; flex:1; margin-bottom:10px; line-height:1.5;">
                Initializing matching engine...
            </div>
            <div style="width:100%; height:6px; background:#edf2f7; border-radius:3px; overflow:hidden;">
                <div id="ai-match-progress" style="width:0%; height:100%; background:#4363d8; transition:width 0.2s;"></div>
            </div>
        `;

        const logEl = document.getElementById('ai-process-log');
        const progressEl = document.getElementById('ai-match-progress');
        const countEl = document.getElementById('ai-match-count');
        const addLog = (msg) => {
            const div = document.createElement('div');
            div.textContent = msg;
            logEl.appendChild(div);
            logEl.scrollTop = logEl.scrollHeight;
        };

        const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

        let matchedCount = 0;
        const mappings = siteData.boqUniformatMapping || {};
        const boqItems = siteData.boq;
        
        const stopWords = ["the", "and", "for", "with", "of", "to", "in", "work", "works", "all", "fixing", "supply", "installation", "providing", "fixing"];
        const tokenize = (text) => text.toLowerCase().split(/\W+/).filter(w => w.length > 2 && !stopWords.includes(w));

        for (let i = 0; i < boqItems.length; i++) {
            const item = boqItems[i];
            const progress = ((i + 1) / boqItems.length) * 100;
            progressEl.style.width = `${progress}%`;

            // Only match if no code exists
            if (!item.uniFormat && !mappings[item.id]) {
                const tokens = tokenize(item.description);
                addLog(`🔍 Tokenizing: "${item.description.substring(0, 30)}..."`);
                await sleep(50);

                const results = UniFormatDB.find(item.description, { limit: 1, minScore: 5 });
                if (results.length > 0) {
                    const best = results[0];
                    item.uniFormat = best.code;
                    mappings[item.id] = best.code;
                    matchedCount++;
                    countEl.textContent = `${matchedCount} matches found`;
                    addLog(`✅ Matched: [${best.code}] ${best.title}`);
                    await sleep(100);
                }
            }
        }

        addLog(`✨ Process complete! Finalizing...`);
        await sleep(500);

        if (matchedCount > 0) {
            siteData.boqUniformatMapping = mappings;
            await window.DB.putSiteData(siteData);
        }

        overlay.innerHTML += `<button onclick="this.parentElement.style.display='none'" style="margin-top:15px; width:100%; padding:8px; background:#4363d8; color:#fff; border:none; border-radius:6px; cursor:pointer; font-weight:600;">Close Process Log</button>`;
        
        if (matchedCount > 0) {
            if (window.BoqModule) {
                window.BoqModule.render(jobNo, window.BoqModule.domElements);
                setTimeout(() => window.BoqModule.showMappingReviewPanel(jobNo), 400);
            }
        }
    }
};
