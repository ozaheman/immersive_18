import { BOQAutomatchLatent } from '../boq_automatch_latent.js';

export const BoqAnalysisModule = {
    render: async (jobNo, container) => {
        container.innerHTML = `
            <div class="tab-controls">
                <h4>AI Latent Space Prediction (BOQ)</h4>
                <p style="color:#666; font-size: 0.9em; margin-bottom: 15px;">Enter a description to query the historical database and predict rates based on existing similar items.</p>
            </div>
            
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 20px;">
                <div class="input-group" style="display: flex; gap: 10px; align-items: flex-end;">
                    <div style="flex: 1;">
                        <label>Item Description (Tokenized Input)</label>
                        <input type="text" id="analysis-query-input" placeholder="e.g. Concrete slab on grade 150mm thick..." class="search-input" style="width: 100%; border: 1px solid #cbd5e1;">
                    </div>
                    <div>
                        <label>Target Unit (Optional)</label>
                        <input type="text" id="analysis-unit-input" placeholder="e.g. M3" class="search-input" style="width: 120px;">
                    </div>
                    <button id="run-analysis-btn" class="primary-button" style="padding: 10px 20px;">Predict Rate</button>
                </div>
            </div>

            <div id="analysis-prediction-results" style="display: none; margin-bottom: 30px;">
                <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 20px;">
                    <!-- Prediction Summary Card -->
                    <div style="background: white; border: 1px solid #bae6fd; border-left: 4px solid #0284c7; padding: 20px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                        <h4 style="margin-top: 0; color: #0f172a;">Generated Prediction</h4>
                        <div style="margin: 15px 0;">
                            <span style="font-size: 0.85em; color: #64748b; text-transform: uppercase; font-weight: 600;">Predicted Rate</span>
                            <div id="analysis-predicted-rate" style="font-size: 2.5em; font-weight: bold; color: #0284c7; margin-top: 5px;">0.00</div>
                        </div>
                        <div style="margin: 15px 0;">
                            <span style="font-size: 0.85em; color: #64748b; text-transform: uppercase; font-weight: 600;">Confidence Score</span>
                            <div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">
                                <div style="flex: 1; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden;">
                                    <div id="analysis-confidence-bar" style="height: 100%; background: #10b981; width: 0%;"></div>
                                </div>
                                <span id="analysis-confidence-text" style="font-weight: bold; color: #10b981;">0%</span>
                            </div>
                        </div>
                        <hr style="margin: 20px 0;">
                        <ul id="analysis-token-insights" style="font-size: 0.85em; color: #475569; padding-left: 20px; margin-bottom: 0;">
                            <!-- Insights populated dynamically -->
                        </ul>
                        <div id="analysis-web-fallback" style="display: none; margin-top: 15px; padding: 12px; background: #fff7ed; border: 1px solid #ffedd5; border-radius: 6px;">
                            <p style="font-size: 0.8em; color: #9a3412; margin: 0 0 8px 0;">Confidence is low. Try searching for this item in our online database or global standards.</p>
                            <button id="analysis-web-search-btn" class="secondary-button" style="width:100%; border-color: #f97316; color: #c2410c; font-size: 0.85em;">🔍 Search Web for Classification</button>
                        </div>
                    </div>
                    
                    <!-- Similar Historical Matches -->
                    <div style="background: white; border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; display: flex; flex-direction: column;">
                        <h4 style="margin-top: 0; color: #0f172a;">Latent Space Nearest Neighbors</h4>
                        <div id="neural-space-viz" style="width: 100%; height: 350px; background: #0b0f19; border-radius: 8px; margin-bottom: 15px; position: relative; overflow: hidden; border: 1px solid #1e293b; box-shadow: inset 0 0 40px rgba(0,0,0,0.5);">
                            <div style="position: absolute; top: 10px; left: 10px; color: #38bdf8; font-size: 10px; font-weight: bold; pointer-events: none; z-index: 5;">NEURAL LATENT CLOUD v2.0</div>
                            <div id="viz-loading-overlay" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(11, 15, 25, 0.8); color: #fff; font-size: 0.9em; z-index: 10;">
                                <div style="text-align: center;">
                                    <div class="spinner" style="margin: 0 auto 10px;"></div>
                                    Initializing Neural Space...
                                </div>
                            </div>
                            <!-- Three.js Canvas will be injected here -->
                        </div>
                        <p style="font-size: 0.85em; color: #64748b; margin-bottom: 10px;">The algorithm matched these highest-similarity items from past projects:</p>
                        
                        <div class="table-container" style="flex: 1; max-height: 250px; overflow-y: auto;">
                            <table class="output-table">
                                <thead style="position: sticky; top: 0; z-index: 10;">
                                    <tr>
                                        <th>Similarity</th>
                                        <th>Description</th>
                                        <th>Unit</th>
                                        <th style="text-align: right;">Rate</th>
                                        <th>Source Job</th>
                                    </tr>
                                </thead>
                                <tbody id="analysis-matches-body">
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <hr style="margin: 30px 0; border: 0; border-top: 2px solid #e2e8f0;">

            <div class="tab-controls" style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4 style="margin: 0; color: #0f172a;">Latent Space Memory Review</h4>
                    <p style="color:#64748b; font-size: 0.85em; margin: 5px 0 0 0;">Rich construction item database learned by the AI mapping engine across all projects.</p>
                </div>
                <div style="display:flex;gap:8px;">
                    <button id="latent-add-item-toggle" class="secondary-button" style="background:#0284c7;color:#fff;border-color:#0284c7;">&#43; Add Item</button>
                    <button id="latent-evaluate-btn" class="primary-button">Tokenize &amp; Build Graph</button>
                    <button id="latent-export-btn" class="secondary-button">&#128190; Export Brain (JSON)</button>
                </div>
            </div>

            <!-- Add Item Form -->
            <div id="latent-add-item-form" style="display:none; background:#f0f9ff; border:1px solid #bae6fd; border-radius:10px; padding:20px; margin-top:16px;">
                <input type="hidden" id="li-id" value="">
                <h5 style="margin:0 0 14px; color:#0284c7;">&#128230; Add / Edit Construction Item</h5>
                <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(220px,1fr)); gap:12px;">
                    <div class="input-group" style="margin:0;"><label>Item Description *</label><input type="text" id="li-description" placeholder="e.g. 200mm External Block Wall" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Quantity</label><input type="number" id="li-qty" placeholder="0.00" step="0.01" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Unit</label><input type="text" id="li-unit" placeholder="e.g. m2" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Unit Rate (AED)</label><input type="number" id="li-unit-rate" placeholder="0.00" step="0.01" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Total Amount (AED)</label><input type="number" id="li-rate" placeholder="0.00" step="0.01" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Location</label><select id="li-location" style="width:100%;"><option value="external">External</option><option value="internal">Internal</option></select></div>
                    <div class="input-group" style="margin:0;"><label>Floor / Level</label><input type="text" id="li-floor" placeholder="e.g. Ground Floor, Level 2" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Item Thickness</label><input type="text" id="li-thickness" placeholder="e.g. 200mm" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Man Hours (per unit)</label><input type="number" id="li-manhours" placeholder="0.00" step="0.01" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>UniFormat Item Label</label><input type="text" id="li-ufi-label" placeholder="e.g. 200mm Block Wall" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>UniFormat Code</label><select id="li-ufi-code" style="width:100%;"><option value="">-- Select Code --</option></select></div>
                    <div class="input-group" style="margin:0;"><label>Scope</label><input type="text" id="li-scope" placeholder="e.g. Main Contractor" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Schedule Code</label><input type="text" id="li-sch-code" placeholder="e.g. SCH-01" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Sch. Items / Rate</label><input type="text" id="li-sch-items" placeholder="e.g. Item A / 2.50" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Vendor</label><input type="text" id="li-vendor" placeholder="e.g. ABC Trading" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>3D Model Reference</label><input type="text" id="li-modelref" placeholder="e.g. Layer: EXT_WALLS_200" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Date</label><input type="date" id="li-date" style="width:100%;"></div>
                    <div class="input-group" style="margin:0;"><label>Job No.</label><input type="text" id="li-jobno" placeholder="e.g. IMM-2024-001" style="width:100%;"></div>
                    <div class="input-group" style="grid-column:1/-1; margin:0;"><label>Sub-Items (comma separated)</label><input type="text" id="li-subitems" placeholder="e.g. Block, Mortar, Render, Paint" style="width:100%;"></div>
                </div>
                <div style="margin-top:14px; display:flex; gap:10px; justify-content:flex-end;">
                    <button id="li-save-btn" class="primary-button" style="background:#0284c7;border-color:#0284c7;">&#128190; Save to Memory</button>
                    <button id="li-cancel-btn" class="secondary-button">Cancel</button>
                </div>
            </div>

            <!-- Item Memory Table -->
            <div style="margin-top:20px; background:white; border:1px solid #e2e8f0; border-radius:10px; overflow:hidden;">
                <div style="background:#f8f9fa; padding:10px 16px; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
                    <h5 style="margin:0; color:#334155;">&#128203; Item Memory (<span id="latent-item-count">0</span> records)</h5>
                    <input type="text" id="latent-item-search" placeholder="Filter items..." style="font-size:0.82em; padding:4px 10px; border:1px solid #cbd5e1; border-radius:6px; width:220px;">
                </div>
                <div style="overflow-x:auto; max-height:380px; overflow-y:auto;">
                    <table class="output-table" style="margin:0; min-width:1100px; font-size:0.82em;">
                        <thead style="position:sticky; top:0; z-index:10;">
                            <tr>
                                <th style="width: 70px;">Actions</th>
                                <th>Description</th><th>Qty</th><th>Unit</th><th style="text-align:right;">Unit Rate</th><th style="text-align:right;">Total Amt</th>
                                <th>Location</th><th>Floor</th><th>Thickness</th>
                                <th style="text-align:right;">Man Hrs</th><th>UniFormat Item</th>
                                <th>Code</th><th>Scope</th><th>Sch. Code</th><th>Sch. Items</th>
                                <th>Vendor</th><th>3D Model Ref</th>
                                <th>Date</th><th>Job No.</th><th>Sub-Items</th>
                            </tr>
                        </thead>
                        <tbody id="latent-item-body">
                            <tr><td colspan="19" style="text-align:center; color:#94a3b8; padding:20px;">No items in memory yet.</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Token Graph Panels -->
            <div style="display: flex; flex-direction: column; gap: 20px; margin-top: 20px;">
                <!-- UniFormat Memory -->
                <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; display: flex; flex-direction: column; overflow: hidden;">
                    <div style="background: #f8f9fa; padding: 12px 15px; border-bottom: 1px solid #e2e8f0;">
                        <h5 style="margin: 0; color: #334155;">BOQ Tokens &#8594; Learned Item Properties</h5>
                    </div>
                    <div class="table-container" style="max-height: 400px; overflow-y: auto;">
                        <table class="output-table" style="margin: 0; min-width:1400px;">
                            <thead style="position: sticky; top: 0; z-index: 10;">
                                <tr>
                                    <th style="width: 70px;">Actions</th>
                                    <th>Token Sequence</th>
                                    <th>Description</th><th>Qty</th><th>Unit</th><th style="text-align:right;">Unit Rate</th><th style="text-align:right;">Total Amt</th>
                                    <th>Location</th><th>Floor</th><th>Thickness</th>
                                    <th style="text-align:right;">Man Hrs</th><th>UniFormat Item</th>
                                    <th>Code</th><th>Scope</th><th>Sch. Code</th><th>Sch. Items</th>
                                    <th>Vendor</th><th>3D Model Ref</th>
                                    <th>Date</th><th>Job No.</th><th>Sub-Items</th>
                                </tr>
                            </thead>
                            <tbody id="latent-uni-body">
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Schedule Memory -->
                <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; display: flex; flex-direction: column; overflow: hidden;">
                    <div style="background: #f8f9fa; padding: 12px 15px; border-bottom: 1px solid #e2e8f0;">
                        <h5 style="margin: 0; color: #334155;">BOQ Tokens → Schedule Tokens</h5>
                    </div>
                    <div class="table-container" style="max-height: 300px; overflow-y: auto;">
                        <table class="output-table" style="margin: 0;">
                            <thead style="position: sticky; top: 0; z-index: 10;">
                                <tr>
                                    <th>BOQ Token Sequence</th>
                                    <th>Learned Schedule Tokens</th>
                                </tr>
                            </thead>
                            <tbody id="latent-sch-body">
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        // ---- Add Item form toggle ----
        const addToggle = document.getElementById('latent-add-item-toggle');
        const addForm   = document.getElementById('latent-add-item-form');
        const cancelBtn = document.getElementById('li-cancel-btn');
        const saveBtn   = document.getElementById('li-save-btn');

        // Pre-fill today's date
        const dateInput = document.getElementById('li-date');
        if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);

        if (addToggle) addToggle.addEventListener('click', () => {
            addForm.style.display = addForm.style.display === 'none' ? 'block' : 'none';
        });
        if (cancelBtn) cancelBtn.addEventListener('click', () => { addForm.style.display = 'none'; });

        if (saveBtn) saveBtn.addEventListener('click', () => {
            const desc = document.getElementById('li-description').value.trim();
            if (!desc) { alert('Item description is required.'); return; }
            const subRaw = document.getElementById('li-subitems').value;
            const subItems = subRaw ? subRaw.split(',').map(s => s.trim()).filter(Boolean) : [];

            BOQAutomatchLatent.learnItem({
                id:            document.getElementById('li-id').value,
                description:   desc,
                quantity:      document.getElementById('li-qty').value,
                unit:          document.getElementById('li-unit').value.trim(),
                unitRate:      document.getElementById('li-unit-rate').value,
                rate:          document.getElementById('li-rate').value,
                location:      document.getElementById('li-location').value,
                floor:         document.getElementById('li-floor').value.trim(),
                thickness:     document.getElementById('li-thickness').value.trim(),
                manHours:      document.getElementById('li-manhours').value,
                uniformatItem: document.getElementById('li-ufi-label').value.trim(),
                uniformatCode: document.getElementById('li-ufi-code').value.trim(),

                scope:         document.getElementById('li-scope').value.trim(),
                scheduleCode:  document.getElementById('li-sch-code').value.trim(),
                scheduleItems: document.getElementById('li-sch-items').value.trim(),
                vendor:        document.getElementById('li-vendor').value.trim(),
                modelRef:      document.getElementById('li-modelref').value.trim(),
                date:          document.getElementById('li-date').value,
                jobNo:         document.getElementById('li-jobno').value.trim() || 'MANUAL',
                subItems
            });

            // Clear form
            ['li-id','li-description','li-qty','li-unit','li-unit-rate','li-rate','li-floor','li-thickness',
             'li-manhours','li-ufi-label','li-ufi-code','li-scope',
             'li-sch-code','li-sch-items','li-vendor',
             'li-modelref','li-jobno','li-subitems']
             .forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
            document.getElementById('li-location').value = 'external';
            document.getElementById('li-date').value = new Date().toISOString().slice(0,10);
            addForm.style.display = 'none';

            BoqAnalysisModule._renderLatentMemory();
        });

        // Form autocalc
        const calcRate = () => {
            const qty = parseFloat(document.getElementById('li-qty').value) || 0;
            const uRate = parseFloat(document.getElementById('li-unit-rate').value) || 0;
            if (qty > 0 && uRate > 0) document.getElementById('li-rate').value = (qty * uRate).toFixed(2);
        };
        const qtyEl = document.getElementById('li-qty');
        const urEl = document.getElementById('li-unit-rate');
        if (qtyEl) qtyEl.addEventListener('input', calcRate);
        if (urEl) urEl.addEventListener('input', calcRate);

        // Populate UniFormat Select
        setTimeout(() => {
            const ufiSelect = document.getElementById('li-ufi-code');
            if (ufiSelect && window.UniFormatDB && typeof window.UniFormatDB.getAll === 'function') {
                const allCodes = window.UniFormatDB.getAll();
                if (allCodes && Object.keys(allCodes).length > 0) {
                     ufiSelect.innerHTML = '<option value="">-- Select UniFormat --</option>';
                     Object.keys(allCodes).sort().forEach(code => {
                         ufiSelect.innerHTML += `<option value="${code}">${code} - ${allCodes[code].title}</option>`;
                     });
                }
            }
        }, 1500); // Give UniFormat JS a moment to load if needed

        // ---- Item search filter ----
        const searchInput = document.getElementById('latent-item-search');
        if (searchInput) {
            searchInput.addEventListener('input', () => BoqAnalysisModule._renderLatentMemory(searchInput.value));
        }

        // Wait a small tick for DOM and external scripts to settle
        setTimeout(() => {
            BoqAnalysisModule._renderLatentMemory();
            BoqAnalysisModule._init3DScene();
        }, 300);

        document.getElementById('latent-export-btn').addEventListener('click', () => {
            if (BOQAutomatchLatent && typeof BOQAutomatchLatent.exportBrain === 'function') {
                BOQAutomatchLatent.exportBrain();
            } else {
                alert("Neural Engine not fully loaded yet.");
            }
        });

        document.getElementById('latent-evaluate-btn').addEventListener('click', async () => {
            if (!BOQAutomatchLatent) {
                alert("Neural Engine not loaded."); return;
            }
            const btn = document.getElementById('latent-evaluate-btn');
            const orig = btn.textContent;
            btn.textContent = "⚙️ Scanning Databases...";
            btn.disabled = true;
            try {
                const allProjects = await window.DB.getAllProjects();
                let count = 0;
                for (const p of allProjects) {
                    const siteData = await window.DB.getSiteData(p.jobNo);
                    if (siteData && siteData.boq) {
                        let tasks = siteData.manualWbsTasks || [];
                        try {
                            const schMod = await import('./schedule_module.js');
                            if (schMod && schMod.getProjectSchedule) {
                                const fullSch = await schMod.getProjectSchedule(p, siteData);
                                tasks = [...fullSch, ...tasks];
                            }
                        } catch(e) {}
                        
                        const links = siteData.cbsWbsLinks || {};
                        const mappings = siteData.boqUniformatMapping || {};

                        // 1. BOQ -> UniFormat Code
                        siteData.boq.forEach(item => {
                            const code = item.uniFormat || mappings[item.id];
                            if (code) {
                                BOQAutomatchLatent.learn(item.description, code, null, { rate: item.rate, unit: item.unit, jobNo: p.jobNo });
                                count++;
                            }
                        });

                        // 2. Schedule Task -> Classification Code
                        tasks.forEach(task => {
                            const uCode = mappings['task_' + task.id];
                            if (uCode) {
                                // Treat task name as a tokenizable string to map to UniFormat/MF code
                                BOQAutomatchLatent.learn(task.name, uCode, null, { jobNo: p.jobNo });
                                count++;
                            }
                        });

                        // 3. BOQ -> Schedule Task
                        Object.entries(links).forEach(([taskId, boqIds]) => {
                            const task = tasks.find(t => String(t.id) === String(taskId));
                            if (task) {
                                boqIds.forEach(boqId => {
                                    const item = siteData.boq.find(b => b.id === boqId);
                                    if (item) {
                                        BOQAutomatchLatent.learnConnection(item.description, task.name);
                                        count++;
                                    }
                                });
                            }
                        });
                    }
                }
                alert(`Graph built! Processed ${count} historical assignments into Latent Memory.`);
                BoqAnalysisModule._renderLatentMemory();
                BoqAnalysisModule._init3DScene();
            } catch (e) {
                console.error(e);
                alert("Error building graph.");
            } finally {
                btn.textContent = orig;
                btn.disabled = false;
            }
        });

        document.getElementById('run-analysis-btn').addEventListener('click', async () => {
            const query = document.getElementById('analysis-query-input').value.trim();
            const unit = document.getElementById('analysis-unit-input').value.trim();
            if (!query) {
                alert("Please enter a description to predict.");
                return;
            }
            const btn = document.getElementById('run-analysis-btn');
            const originalText = btn.textContent;
            btn.textContent = "Analyzing...";
            btn.disabled = true;

            try {
                await BoqAnalysisModule._performAnalysis(query, unit);
            } catch (error) {
                console.error("Prediction failed", error);
                alert("An error occurred during prediction.");
            } finally {
                btn.textContent = originalText;
                btn.disabled = false;
            }
        });
    },

    _tokenize: (text) => {
        if (!text) return [];
        let clean = text.toString().toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
        let words = clean.split(/\s+/).filter(w => w.length > 2);
        const stopwords = ['and', 'for', 'the', 'with', 'all', 'any', 'supply', 'installation', 'install', 'work', 'works', 'including', 'included'];
        return [...new Set(words.filter(w => !stopwords.includes(w)))];
    },

    _performAnalysis: async (query, unitFilter) => {
        const queryTokens = BoqAnalysisModule._tokenize(query);
        if (queryTokens.length === 0) {
            alert("Query did not produce meaningful tokens. Please use more descriptive keywords.");
            return;
        }

        // 1. Check Global Engine First
        const latentMatch = await BOQAutomatchLatent.findBestMatch(query);
        
        // 2. Fetch all project items for "Nearest Neighbors" but prioritize Engine results
        const matches = [];
        const allProjects = await window.DB.getAllProjects();
        const querySet = new Set(queryTokens);

        for (const p of allProjects) {
            const siteData = await window.DB.getSiteData(p.jobNo);
            if (siteData && siteData.boq) {
                for (const item of siteData.boq) {
                    if (!item.description || !parseFloat(item.rate)) continue;
                    if (unitFilter && item.unit?.toLowerCase() !== unitFilter.toLowerCase()) continue;

                    const itemTokens = BoqAnalysisModule._tokenize(item.description);
                    const intersection = itemTokens.filter(t => querySet.has(t));
                    const union = new Set([...queryTokens, ...itemTokens]).size;
                    const score = intersection.length / union;

                    if (score > 0) {
                        matches.push({
                            item: { ...item, sourceJobNo: p.jobNo },
                            score: score,
                            matchCount: intersection.length
                        });
                    }
                }
            }
        }

        // 3. Merge with Global Memory which might have historical data not in current local DB
        Object.entries(BOQAutomatchLatent.globalMemory.boqToUni).forEach(([tokenKey, data]) => {
            if (typeof data === 'string') return; // ignore legacy
            const memTokens = tokenKey.split(' ');
            const intersection = memTokens.filter(t => querySet.has(t));
            const union = new Set([...queryTokens, ...memTokens]).size;
            const score = intersection.length / union;

            if (score > 0) {
                // Prevent duplicates if already in matches from current DB
                if (!matches.find(m => m.item.description === tokenKey)) {
                    matches.push({
                        item: { description: tokenKey, rate: data.rate, unit: data.unit, sourceJobNo: data.jobNo, code: data.code },
                        score: score,
                        matchCount: intersection.length,
                        isFromGlobalMemory: true
                    });
                }
            }
        });

        matches.sort((a, b) => b.score - a.score);
        const topMatches = matches.slice(0, 10);

        const resultsArea = document.getElementById('analysis-prediction-results');
        const matchesBody = document.getElementById('analysis-matches-body');
        const insightsList = document.getElementById('analysis-token-insights');
        
        matchesBody.innerHTML = '';
        insightsList.innerHTML = '';

        if (topMatches.length === 0) {
            document.getElementById('analysis-predicted-rate').textContent = "N/A";
            document.getElementById('analysis-confidence-bar').style.width = "0%";
            document.getElementById('analysis-confidence-text').textContent = "0%";
            document.getElementById('analysis-confidence-text').style.color = "#ef4444";
            document.getElementById('analysis-confidence-bar').style.background = "#ef4444";
            insightsList.innerHTML = "<li>No overlapping features found in historical items.</li>";
            resultsArea.style.display = 'block';
            return;
        }

        // Weighted average prediction
        let weightSum = 0;
        let weightedRateSum = 0;

        topMatches.forEach((m, idx) => {
            const rate = parseFloat(m.item.rate);
            const w = m.score * m.score; // Emphasize high similarity heavily
            weightSum += w;
            weightedRateSum += rate * w;

            const tr = document.createElement('tr');
            if (idx === 0) tr.style.background = '#f0fdf4'; // highlighting best match
            tr.innerHTML = `
                <td><span style="display:inline-block; padding: 2px 6px; background: ${m.isFromGlobalMemory ? '#fef3c7' : '#e0f2fe'}; color: ${m.isFromGlobalMemory ? '#92400e' : '#0369a1'}; border-radius: 4px; font-weight: bold; font-size: 0.85em;">${(m.score * 100).toFixed(1)}% ${m.isFromGlobalMemory ? '🧠' : ''}</span></td>
                <td>${m.item.description}</td>
                <td>${m.item.unit || '-'}</td>
                <td style="text-align: right; font-weight: bold;">${rate.toFixed(2)}</td>
                <td><span style="font-size: 0.85em; color: #64748b;">${m.item.sourceJobNo}</span></td>
            `;
            matchesBody.appendChild(tr);
        });

        const predictedRate = weightedRateSum / Math.max(weightSum, 0.0001);
        const bestScore = topMatches[0].score;
        
        // Render Summary
        document.getElementById('analysis-predicted-rate').textContent = predictedRate.toFixed(2);
        
        let confColor = '#ef4444'; // Red
        if (bestScore > 0.6) confColor = '#10b981'; // Green
        else if (bestScore > 0.3) confColor = '#f59e0b'; // Yellow

        const webFallback = document.getElementById('analysis-web-fallback');
        if (bestScore < 0.3) {
            webFallback.style.display = 'block';
            document.getElementById('analysis-web-search-btn').onclick = () => {
                const searchUrl = `https://www.google.com/search?q=uniformat+classification+for+${encodeURIComponent(query)}`;
                window.open(searchUrl, '_blank');
            };
        } else {
            webFallback.style.display = 'none';
        }

        document.getElementById('analysis-confidence-bar').style.width = Math.min((bestScore * 100), 100) + '%';
        document.getElementById('analysis-confidence-bar').style.background = confColor;
        document.getElementById('analysis-confidence-text').textContent = (bestScore * 100).toFixed(1) + '%';
        document.getElementById('analysis-confidence-text').style.color = confColor;

        insightsList.innerHTML += `<li>Extracted Tokens: <strong style="color: #0284c7;">${queryTokens.join(', ')}</strong></li>`;
        insightsList.innerHTML += `<li>Matched Memory: <strong>${topMatches.length}</strong> near neighbors found.</li>`;
        if (unitFilter) {
            insightsList.innerHTML += `<li>Unit Restriction: Space isolated to items matching unit: <strong>${unitFilter}</strong></li>`;
        }

        // Action: Apply prediction
        const applyBtnHtml = `<button id="apply-prediction-to-boq-btn" class="primary-button" style="width:100%; margin-top:15px; background: #10b981; border:none; box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.3);">Apply Rate & Classification (UniFormat: ${latentMatch.code || 'N/A'})</button>`;
        insightsList.innerHTML += `<div style="margin-top:10px;">${applyBtnHtml}</div>`;

        resultsArea.style.display = 'block';

        const applyBtn = document.getElementById('apply-prediction-to-boq-btn');
        if (applyBtn) {
            applyBtn.onclick = () => {
                const descInput = document.getElementById('analysis-query-input');
                const rateOutput = document.getElementById('analysis-predicted-rate');
                // Custom event to communicate back to boq module or just alert for now
                alert(`Applying Rate AED ${rateOutput.textContent} and UniFormat ${latentMatch.code} to work buffer.`);
                if (window.BoqModule && typeof window.BoqModule.applyPrediction === 'function') {
                    window.BoqModule.applyPrediction(query, parseFloat(rateOutput.textContent), latentMatch.code);
                }
            };
        }
        
        // Draw Neural Space
        BoqAnalysisModule._drawNeuralSpace(queryTokens, topMatches);
    },

    _renderLatentMemory: (filter = '') => {
        const uniBody  = document.getElementById('latent-uni-body');
        const schBody  = document.getElementById('latent-sch-body');
        const itemBody = document.getElementById('latent-item-body');
        const itemCount= document.getElementById('latent-item-count');
        if (!uniBody || !schBody) return;

        uniBody.innerHTML  = '';
        schBody.innerHTML  = '';
        if (itemBody) itemBody.innerHTML = '';

        if (!BOQAutomatchLatent || !BOQAutomatchLatent.globalMemory) {
            const msg = '<tr><td colspan="15" style="text-align:center;color:#64748b;">Neural Engine not loaded yet.</td></tr>';
            if (uniBody)  uniBody.innerHTML  = '<tr><td colspan="2" style="text-align:center;color:#64748b;">Neural Engine not loaded yet.</td></tr>';
            if (schBody)  schBody.innerHTML  = '<tr><td colspan="2" style="text-align:center;color:#64748b;">Neural Engine not loaded yet.</td></tr>';
            if (itemBody) itemBody.innerHTML = msg;
            return;
        }

        const mem = BOQAutomatchLatent.globalMemory;

        // ---------- Item Memory Table ----------
        const allItems = (mem.itemMemory || []);
        const lcFilter = filter.toLowerCase();
        const filtered = lcFilter
            ? allItems.filter(it =>
                [it.description, it.unit, it.uniformatCode, it.uniformatItem,
                 it.scope, it.floor, it.jobNo, it.location, it.modelRef]
                .some(v => (v||'').toLowerCase().includes(lcFilter)))
            : allItems;

        if (itemCount) itemCount.textContent = allItems.length;

        if (filtered.length === 0) {
            if (itemBody) itemBody.innerHTML = `<tr><td colspan="19" style="text-align:center;color:#94a3b8;padding:20px;">${
                lcFilter ? 'No items match your filter.' : 'No items in memory yet. Add items above or run Tokenize &amp; Build Graph.'
            }</td></tr>`;
        } else {
            filtered.slice().reverse().forEach(it => {
                const locBadge = it.location === 'internal'
                    ? `<span style="background:#dbeafe;color:#1d4ed8;border-radius:4px;padding:2px 6px;font-size:0.8em;">Internal</span>`
                    : `<span style="background:#dcfce7;color:#15803d;border-radius:4px;padding:2px 6px;font-size:0.8em;">External</span>`;
                const subHtml = (it.subItems||[]).length
                    ? `<span title="${(it.subItems||[]).join(', ')}" style="cursor:help;color:#6366f1;">📎 ${it.subItems.length} sub-item${it.subItems.length>1?'s':''}</span>`
                    : '<span style="color:#cbd5e1;">—</span>';
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td style="white-space:nowrap; padding: 4px;">
                        <button class="li-edit-btn" data-id="${it.id}" style="background:#e0f2fe;color:#0284c7;border:none;border-radius:4px;padding:4px 8px;margin-right:4px;cursor:pointer;font-size:0.85em;" title="Edit">✎ Edit</button>
                        <button class="li-del-btn" data-id="${it.id}" style="background:#fee2e2;color:#dc2626;border:none;border-radius:4px;padding:4px 8px;cursor:pointer;font-weight:bold;font-size:0.85em;" title="Delete">×</button>
                    </td>
                    <td style="max-width:180px;word-break:break-word;font-weight:500;">${it.description || '—'}</td>
                    <td style="text-align:right;">${it.quantity ? parseFloat(it.quantity).toFixed(2) : '—'}</td>
                    <td>${it.unit || '—'}</td>
                    <td style="text-align:right;font-weight:bold;color:#475569;">${it.unitRate ? parseFloat(it.unitRate).toFixed(2) : '—'}</td>
                    <td style="text-align:right;font-weight:bold;">${it.rate ? parseFloat(it.rate).toFixed(2) : '—'}</td>
                    <td>${locBadge}</td>
                    <td>${it.floor || '—'}</td>
                    <td>${it.thickness || '—'}</td>
                    <td style="text-align:right;">${it.manHours ? parseFloat(it.manHours).toFixed(1) : '—'}</td>
                    <td style="color:#0369a1;font-size:0.85em;">${it.uniformatItem || '—'}</td>
                    <td><span style="background:#f0fdf4;color:#15803d;font-weight:bold;border-radius:4px;padding:2px 6px;font-size:0.85em;">${it.uniformatCode || '—'}</span></td>
                    <td style="font-size:0.85em;color:#64748b;">${it.scope || '—'}</td>
                    <td style="font-size:0.85em;color:#64748b;">${it.scheduleCode || '—'}</td>
                    <td style="font-size:0.85em;color:#64748b;">${it.scheduleItems || '—'}</td>
                    <td style="font-size:0.85em;color:#64748b;">${it.vendor || '—'}</td>
                    <td style="font-size:0.8em;color:#6366f1;max-width:140px;word-break:break-word;" title="${it.modelRef||''}">📐 ${it.modelRef || '—'}</td>
                    <td style="white-space:nowrap;font-size:0.82em;">${it.date || '—'}</td>
                    <td style="font-size:0.82em;color:#64748b;">${it.jobNo || '—'}</td>
                    <td>${subHtml}</td>
                `;
                if (itemBody) itemBody.appendChild(tr);
            });


            // Action handlers
            if (itemBody) {
                // Delete
                itemBody.querySelectorAll('.li-del-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (!confirm('Remove this item from memory?')) return;
                        BOQAutomatchLatent.removeItem(btn.dataset.id);
                        BoqAnalysisModule._renderLatentMemory(
                            document.getElementById('latent-item-search')?.value || ''
                        );
                    });
                });
                // Edit
                itemBody.querySelectorAll('.li-edit-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.dataset.id;
                        const it = mem.itemMemory.find(i => i.id === id);
                        if (!it) return;
                        
                        document.getElementById('li-id').value = it.id;
                        document.getElementById('li-description').value = it.description || '';
                        document.getElementById('li-qty').value = it.quantity || '';
                        document.getElementById('li-unit').value = it.unit || '';
                        document.getElementById('li-unit-rate').value = it.unitRate || '';
                        document.getElementById('li-rate').value = it.rate || '';
                        document.getElementById('li-location').value = it.location || 'external';
                        document.getElementById('li-floor').value = it.floor || '';
                        document.getElementById('li-thickness').value = it.thickness || '';
                        document.getElementById('li-manhours').value = it.manHours || '';
                        document.getElementById('li-ufi-label').value = it.uniformatItem || '';
                        document.getElementById('li-ufi-code').value = it.uniformatCode || '';
                        document.getElementById('li-scope').value = it.scope || '';
                        document.getElementById('li-sch-code').value = it.scheduleCode || '';
                        document.getElementById('li-sch-items').value = it.scheduleItems || '';
                        document.getElementById('li-vendor').value = it.vendor || '';
                        document.getElementById('li-modelref').value = it.modelRef || '';
                        document.getElementById('li-date').value = it.date || new Date().toISOString().slice(0, 10);
                        document.getElementById('li-jobno').value = it.jobNo || '';
                        document.getElementById('li-subitems').value = (it.subItems || []).join(', ');

                        const addForm = document.getElementById('latent-add-item-form');
                        if (addForm) {
                            addForm.style.display = 'block';
                            addForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                    });
                });
            }
        }

        // ---------- Token Graph: BOQ -> Properties ----------
        const uniKeys = Object.keys(mem.boqToUni || {});
        if (uniKeys.length === 0) {
            uniBody.innerHTML = '<tr><td colspan="18" style="text-align:center;color:#64748b;">No property mapping connections learned yet. Process a project or add items first.</td></tr>';
        } else {
            uniKeys.sort((a, b) => b.length - a.length).forEach(tokenStr => {
                const data = mem.boqToUni[tokenStr];
                if (typeof data === 'string') return; // Legacy fallback handling

                const code = data.code || data.uniformatCode || '';
                let title = '';
                if (code && window.UniFormatDB && typeof window.UniFormatDB.get === 'function') {
                    const uInfo = window.UniFormatDB.get(code);
                    if (uInfo) title = `<br><span style="font-size:0.8em;color:#64748b;">${uInfo.title}</span>`;
                }

                const locBadge = data.location === 'internal'
                    ? `<span style="background:#dbeafe;color:#1d4ed8;border-radius:4px;padding:2px 6px;font-size:0.8em;">Internal</span>`
                    : (data.location === 'external' ? `<span style="background:#dcfce7;color:#15803d;border-radius:4px;padding:2px 6px;font-size:0.8em;">External</span>` : '—');

                const subHtml = (data.subItems||[]).length
                    ? `<span title="${(data.subItems||[]).join(', ')}" style="cursor:help;color:#6366f1;">📎 ${data.subItems.length} items</span>`
                    : '<span style="color:#cbd5e1;">—</span>';

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td style="white-space:nowrap; padding: 4px; vertical-align: top;">
                        <button class="uni-del-btn" data-token="${tokenStr}" style="background:#fee2e2;color:#dc2626;border:none;border-radius:4px;padding:4px 8px;cursor:pointer;font-weight:bold;font-size:0.85em;" title="Delete">×</button>
                    </td>
                    <td style="font-family:monospace;color:#0369a1;background:#f0f9ff;border-radius:4px;padding:4px 8px;font-size:0.9em;display:inline-block;margin:4px;">${tokenStr}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="description" style="max-width:180px;word-break:break-word;font-weight:500;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.description || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="quantity" style="text-align:right;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.quantity || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="unit" style="border-bottom:1px dashed #cbd5e1;cursor:text;">${data.unit || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="unitRate" style="text-align:right;font-weight:bold;color:#475569;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.unitRate || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="rate" style="text-align:right;font-weight:bold;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.rate || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="location" style="border-bottom:1px dashed #cbd5e1;cursor:text;">${data.location || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="floor" style="border-bottom:1px dashed #cbd5e1;cursor:text;">${data.floor || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="thickness" style="border-bottom:1px dashed #cbd5e1;cursor:text;">${data.thickness || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="manHours" style="text-align:right;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.manHours || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="uniformatItem" style="color:#0369a1;font-size:0.85em;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.uniformatItem || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="code" style="background:#f0fdf4;color:#15803d;font-weight:bold;font-size:0.85em;border-bottom:1px dashed #cbd5e1;cursor:text;">${code || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="scope" style="font-size:0.85em;color:#64748b;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.scope || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="scheduleCode" style="font-size:0.85em;color:#64748b;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.scheduleCode || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="scheduleItems" style="font-size:0.85em;color:#64748b;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.scheduleItems || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="vendor" style="font-size:0.85em;color:#64748b;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.vendor || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="modelRef" style="font-size:0.8em;color:#6366f1;max-width:140px;word-break:break-word;border-bottom:1px dashed #cbd5e1;cursor:text;" title="${data.modelRef||''}">${data.modelRef || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="date" style="white-space:nowrap;font-size:0.82em;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.date || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="jobNo" style="font-size:0.82em;color:#64748b;border-bottom:1px dashed #cbd5e1;cursor:text;">${data.jobNo || ''}</td>
                    <td contenteditable="true" class="u-edit" data-token="${tokenStr}" data-field="subItems" style="border-bottom:1px dashed #cbd5e1;cursor:text;">${(data.subItems||[]).join(', ')}</td>
                `;
                uniBody.appendChild(tr);
            });
            
            // Add listeners for delete and inline edit on uniBody table
            if (uniBody) {
                uniBody.querySelectorAll('.uni-del-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (!confirm('Remove this token mapping from memory?')) return;
                        delete BOQAutomatchLatent.globalMemory.boqToUni[btn.dataset.token];
                        BOQAutomatchLatent.saveGlobalMemory();
                        BoqAnalysisModule._renderLatentMemory();
                    });
                });

                uniBody.querySelectorAll('.u-edit').forEach(td => {
                    td.addEventListener('blur', (e) => {
                        const token = e.target.dataset.token;
                        const field = e.target.dataset.field;
                        const val = e.target.textContent.trim();
                        if(BOQAutomatchLatent.globalMemory.boqToUni[token]) {
                            let obj = BOQAutomatchLatent.globalMemory.boqToUni[token];
                            if(typeof obj === 'string') {
                                obj = { code: obj };
                                BOQAutomatchLatent.globalMemory.boqToUni[token] = obj;
                            }
                            if (field === 'subItems') {
                                obj[field] = val ? val.split(',').map(s => s.trim()).filter(Boolean) : [];
                            } else if (field === 'code') {
                                obj.uniformatCode = val;
                                obj.code = val;
                            } else {
                                obj[field] = val;
                            }
                            BOQAutomatchLatent.saveGlobalMemory();
                        }
                    });
                    td.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            e.target.blur();
                        }
                    });
                });
            }
        }

        // ---------- Schedule Token Map ----------
        const schKeys = Object.keys(mem.boqToSch || {});
        if (schKeys.length === 0) {
            schBody.innerHTML = '<tr><td colspan="2" style="text-align:center;color:#64748b;">No Schedule mappings learned yet. Process a project first.</td></tr>';
        } else {
            schKeys.sort((a, b) => b.length - a.length).forEach(tokenStr => {
                const schTokens = mem.boqToSch[tokenStr].join(', ');
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td style="font-family:monospace;color:#0369a1;background:#f0f9ff;border-radius:4px;padding:4px 8px;font-size:0.9em;display:inline-block;margin:4px;">${tokenStr}</td>
                    <td style="font-family:monospace;color:#15803d;background:#f0fdf4;border-radius:4px;padding:4px 8px;font-size:0.9em;display:inline-block;margin:4px;">${schTokens}</td>
                `;
                schBody.appendChild(tr);
            });
        }
    },

    _three: {
        scene: null, camera: null, renderer: null, controls: null, frameId: null,
        nodes: [], links: []
    },

    _init3DScene: () => {
        const container = document.getElementById('neural-space-viz');
        if (!container || !window.THREE || !window.THREE.OrbitControls) return;

        // Cleanup previous
        if (BoqAnalysisModule._three.frameId) cancelAnimationFrame(BoqAnalysisModule._three.frameId);
        
        // Clear canvas but keep overlays
        const canvas = container.querySelector('canvas');
        if (canvas) canvas.remove();
        
        const overlay = document.getElementById('viz-loading-overlay');

        const width = container.clientWidth;
        const height = container.clientHeight;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0b0f19);
        scene.fog = new THREE.FogExp2(0x0b0f19, 0.002);

        const camera = new THREE.PerspectiveCamera(60, width / height, 1, 2000);
        camera.position.set(0, 0, 400);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.5;

        BoqAnalysisModule._three = { scene, camera, renderer, controls };

        let tooltip = document.getElementById('neural-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'neural-tooltip';
            tooltip.style.position = 'absolute';
            tooltip.style.display = 'none';
            tooltip.style.background = 'rgba(15, 23, 42, 0.95)';
            tooltip.style.color = 'white';
            tooltip.style.padding = '12px';
            tooltip.style.borderRadius = '8px';
            tooltip.style.fontSize = '12px';
            tooltip.style.pointerEvents = 'none';
            tooltip.style.zIndex = '1000';
            tooltip.style.border = '1px solid #38bdf8';
            tooltip.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.5)';
            document.body.appendChild(tooltip);
        }

        const raycaster = new THREE.Raycaster();
        raycaster.params.Points.threshold = 10; 
        const mouse = new THREE.Vector2();

        container.addEventListener('mousemove', (e) => {
            const rect = container.getBoundingClientRect();
            mouse.x = ((e.clientX - rect.left) / width) * 2 - 1;
            mouse.y = -((e.clientY - rect.top) / height) * 2 + 1;

            if (BoqAnalysisModule._three.pointsCloud) {
                raycaster.setFromCamera(mouse, camera);
                const intersects = raycaster.intersectObject(BoqAnalysisModule._three.pointsCloud);
                if (intersects.length > 0) {
                    const idx = intersects[0].index;
                    const node = BoqAnalysisModule._three.uniqueNodes[idx];
                    if (node) {
                        tooltip.style.display = 'block';
                        tooltip.style.left = (e.pageX + 15) + 'px';
                        tooltip.style.top = (e.pageY + 15) + 'px';
                        
                        let typeColor = '#0ea5e9';
                        let typeName = 'BOQ ITEM';
                        if (node.type === 'uni') { typeColor = '#10b981'; typeName = 'UNIFORMAT CODE'; }
                        else if (node.type === 'sch') { typeColor = '#8b5cf6'; typeName = 'SCHEDULE TASK'; }
                        
                        let propHtml = `<strong style="color:${typeColor}">${typeName}</strong><hr style="margin:5px 0;border-color:#334155;">`;
                        propHtml += `<div style="max-width: 250px; font-weight: bold; margin-bottom: 5px;">${node.id}</div>`;
                        if(node.rate) propHtml += `<div><span style="color:#94a3b8">Rate:</span> AED ${parseFloat(node.rate).toFixed(2)} ${node.unit || ''}</div>`;
                        if(node.jobNo) propHtml += `<div><span style="color:#94a3b8">Source:</span> ${node.jobNo}</div>`;
                        
                        tooltip.innerHTML = propHtml;
                        container.style.cursor = 'pointer';
                        BoqAnalysisModule._highlightConnections(node.id);
                    }
                } else {
                    tooltip.style.display = 'none';
                    container.style.cursor = 'default';
                    BoqAnalysisModule._resetHighlights();
                }
            }
        });
        
        container.addEventListener('mouseleave', () => {
            if (tooltip) tooltip.style.display = 'none';
            BoqAnalysisModule._resetHighlights();
        });

        // Initial background cloud (Global Memory)
        BoqAnalysisModule._drawGlobalCloud();

        function animate() {
            BoqAnalysisModule._three.frameId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        }
        animate();

        if (overlay) overlay.style.display = 'none';

        window.addEventListener('resize', () => {
            if (!BoqAnalysisModule._three.renderer) return;
            const w = container.clientWidth;
            const h = container.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        });
    },

    _drawGlobalCloud: () => {
        const { scene } = BoqAnalysisModule._three;
        if (!scene) return;

        // Clear existing objects (except lights)
        const toRemove = [];
        scene.children.forEach(child => {
            if (!(child instanceof THREE.AmbientLight || child instanceof THREE.PointLight)) {
                toRemove.push(child);
            }
        });
        toRemove.forEach(child => scene.remove(child));

        const mem = BOQAutomatchLatent.globalMemory;
        const nodes = []; 
        const links = []; 

        // 1. Collect Nodes from UniFormat Map
        Object.entries(mem.boqToUni || {}).forEach(([tokenKey, data]) => {
            const code = (typeof data === 'string') ? data : data.code;
            nodes.push({ id: tokenKey, type: 'boq', rate: data.rate, unit: data.unit, jobNo: data.jobNo });
            nodes.push({ id: code, type: 'uni' });
            links.push({ source: tokenKey, target: code, type: 'boq-uni' });
        });

        // 2. Collect Nodes from Schedule Map
        Object.entries(mem.boqToSch || {}).forEach(([tokenKey, schList]) => {
            nodes.push({ id: tokenKey, type: 'boq' });
            schList.forEach(sch => {
                nodes.push({ id: sch, type: 'sch' });
                links.push({ source: tokenKey, target: sch, type: 'boq-sch' });
            });
        });

        // 3. Collect from Synapses explicitly
        (mem.synapses || []).forEach(s => {
            nodes.push({ id: s.from, type: 'boq' });
            nodes.push({ id: s.to, type: s.type === 'boq-uni' ? 'uni' : 'sch' });
            links.push({ source: s.from, target: s.to, type: s.type });
        });

        // De-duplicate nodes by ID
        const uniqueNodesMap = new Map();
        nodes.forEach((n, idx) => {
            if (!uniqueNodesMap.has(n.id)) {
                const radius = 200;
                // Fibonacci sphere-ish distribution
                const phi = Math.acos(-1 + (2 * uniqueNodesMap.size) / Math.max(50, nodes.length));
                const theta = Math.sqrt(Math.max(50, nodes.length) * Math.PI) * phi;
                
                n.pos = new THREE.Vector3(
                    radius * Math.sin(phi) * Math.cos(theta) + (Math.random() - 0.5) * 50,
                    radius * Math.sin(phi) * Math.sin(theta) + (Math.random() - 0.5) * 50,
                    radius * Math.cos(phi) + (Math.random() - 0.5) * 50
                );
                uniqueNodesMap.set(n.id, n);
            }
        });

        const uniqueNodes = Array.from(uniqueNodesMap.values());
        if (uniqueNodes.length === 0) return;

        // Draw Nodes
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];
        const colorObj = new THREE.Color();

        uniqueNodes.forEach(n => {
            positions.push(n.pos.x, n.pos.y, n.pos.z);
            if (n.type === 'boq') colorObj.set(0x0ea5e9); 
            else if (n.type === 'uni') colorObj.set(0x10b981); 
            else colorObj.set(0x8b5cf6); 
            colors.push(colorObj.r, colorObj.g, colorObj.b);
        });

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 8,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending
        });

        const points = new THREE.Points(geometry, material);
        scene.add(points);

        BoqAnalysisModule._three.pointsCloud = points;
        BoqAnalysisModule._three.uniqueNodes = uniqueNodes;

        // Draw Links (Lines)
        const lineObjects = [];
        links.forEach(l => {
            const n1 = uniqueNodesMap.get(l.source);
            const n2 = uniqueNodesMap.get(l.target);
            if (n1 && n2) {
                const lineGeom = new THREE.BufferGeometry().setFromPoints([n1.pos, n2.pos]);
                let lineColor = 0x334155;
                if (l.type === 'boq-uni') lineColor = 0x0ea5e9;
                else if (l.type === 'boq-sch') lineColor = 0x8b5cf6;

                const lineMat = new THREE.LineBasicMaterial({ 
                    color: lineColor, 
                    transparent: true, 
                    opacity: 0.2 
                });
                const line = new THREE.Line(lineGeom, lineMat);
                line.userData = { source: l.source, target: l.target, originalColor: lineColor };
                scene.add(line);
                lineObjects.push(line);
            }
        });

        BoqAnalysisModule._three.lineObjects = lineObjects;

        // Add some ambient light if not exists
        if (!scene.getObjectByName('ambient-light')) {
            const ambient = new THREE.AmbientLight(0xffffff, 0.5);
            ambient.name = 'ambient-light';
            scene.add(ambient);
        }
    },

    _highlightConnections: (nodeId) => {
        const { lineObjects } = BoqAnalysisModule._three;
        if (!lineObjects) return;
        lineObjects.forEach(line => {
            if (line.userData.source === nodeId || line.userData.target === nodeId) {
                line.material.opacity = 0.9;
                line.material.color.setHex(0xffffff); // Highlight in white
            } else {
                line.material.opacity = 0.05;
                line.material.color.setHex(line.userData.originalColor);
            }
        });
    },

    _resetHighlights: () => {
        const { lineObjects } = BoqAnalysisModule._three;
        if (!lineObjects) return;
        lineObjects.forEach(line => {
            line.material.opacity = 0.2;
            line.material.color.setHex(line.userData.originalColor);
        });
    },

    _drawNeuralSpace: (queryTokens, matches) => {
        const { scene, controls } = BoqAnalysisModule._three;
        if (!scene) return;

        // Re-draw global to refresh
        BoqAnalysisModule._drawGlobalCloud();

        // Create a central "Probe" pulse
        const probeGeom = new THREE.SphereGeometry(15, 32, 32);
        const probeMat = new THREE.MeshBasicMaterial({ 
            color: 0x38bdf8, 
            transparent: true, 
            opacity: 0.4,
            wireframe: true 
        });
        const probe = new THREE.Mesh(probeGeom, probeMat);
        probe.name = "probe";
        scene.add(probe);

        // Visual flash for the probe
        const light = new THREE.PointLight(0x38bdf8, 5, 600);
        light.position.set(0, 0, 0);
        scene.add(light);

        if (controls) {
            controls.autoRotateSpeed = 2.0; // Speed up rotation during analysis
            setTimeout(() => { if(controls) controls.autoRotateSpeed = 0.5; }, 2000);
        }
    }
};

if (typeof window !== 'undefined') window.BoqAnalysisModule = BoqAnalysisModule;
