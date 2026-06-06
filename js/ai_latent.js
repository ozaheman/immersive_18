// AI_latent Feature - Generative Predictive Engine
export const AILatent = {
    memory: [], // Used for latent imported data
    chart: null,

    init: () => {
        const btn = document.getElementById('ai-latent-btn');
        if (btn) btn.addEventListener('click', AILatent.openModal);
        
        const closeBtn = document.getElementById('close-ai-latent-btn');
        if (closeBtn) closeBtn.addEventListener('click', AILatent.closeModal);
        
        const exportBtn = document.getElementById('export-memory-btn');
        if (exportBtn) exportBtn.addEventListener('click', AILatent.exportMemory);
        
        const importBtn = document.getElementById('import-memory-btn');
        if (importBtn) {
           importBtn.addEventListener('click', () => {
               document.getElementById('import-memory-input').click();
           });
        }
        
        const importInput = document.getElementById('import-memory-input');
        if (importInput) importInput.addEventListener('change', AILatent.importMemory);
        
        const predictBtn = document.getElementById('run-prediction-btn');
        if (predictBtn) predictBtn.addEventListener('click', AILatent.runPrediction);
    },
    
    openModal: async () => {
        document.getElementById('ai-latent-modal').style.display = 'flex';
        await AILatent.renderData();
        AILatent.initChart();
    },
    
    closeModal: () => {
        document.getElementById('ai-latent-modal').style.display = 'none';
    },

    initChart: () => {
        const ctx = document.getElementById('latent-space-chart');
        if (!ctx) return;

        if (AILatent.chart) {
            AILatent.chart.destroy();
        }

        const dataPoints = AILatent.allProjectsData.map(p => ({
            x: p.builtUpArea || 0,
            y: (p.totalFees / (p.builtUpArea || 1)).toFixed(2), // Fee per sqft
            label: p.jobNo,
            type: p.projectType
        })).filter(pt => pt.x > 0);

        const categories = [...new Set(dataPoints.map(p => p.type))];
        const colors = ['#3498db', '#e74c3c', '#2ecc71', '#f1c40f', '#9b59b6', '#1abc9c'];

        const datasets = categories.map((cat, i) => ({
            label: cat,
            data: dataPoints.filter(p => p.type === cat),
            backgroundColor: colors[i % colors.length] + '88', // Semi-transparent
            borderColor: colors[i % colors.length],
            borderWidth: 1,
            pointRadius: 6,
            pointHoverRadius: 10
        }));

        AILatent.chart = new Chart(ctx, {
            type: 'scatter',
            data: { datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { title: { display: true, text: 'Built-up Area (sq ft)' } },
                    y: { title: { display: true, text: 'Fee Density (AED / sq ft)' } }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `Job: ${ctx.raw.label} | Area: ${ctx.raw.x} | Density: ${ctx.raw.y}`
                        }
                    }
                }
            }
        });
    },
    
    exportMemory: async () => {
        const allProjects = await globalThis.DB.getAllProjects();
        // Richer export for latent learning
        const exportData = allProjects.map(p => {
            const totalFees = p.remunerationType === 'lumpSum' ? (p.lumpSumFee || 0) : ((p.builtUpArea || 0) * (p.constructionCostRate || 0)) * ((p.consultancyFeePercentage || 0) / 100);
            return {
                jobNo: p.jobNo,
                projectType: p.projectType || 'N/A',
                builtUpArea: p.builtUpArea || 0,
                designDuration: p.designDuration || 0,
                constructionDuration: p.constructionDuration || 0,
                totalFees: totalFees,
                location: p.plotNo || 'N/A',
                boqItems: p.boqItems || [],
                scrumTasks: p.scrumTasks || [],
                clientName: p.clientName || 'N/A',
                // New: High-fidelity mapping data
                boqUniformatMapping: siteData?.boqUniformatMapping || {},
                boqScheduleSynapses: siteData?.boqScheduleSynapses || []
            };
        });
        
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
        const anchor = document.createElement('a');
        anchor.setAttribute("href", dataStr);
        anchor.setAttribute("download", "ai_latent_memory_v3.json");
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
    },
    
    importMemory: (event) => {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = JSON.parse(e.target.result);
                AILatent.memory = Array.isArray(data) ? data : [];
                alert(`Imported ${AILatent.memory.length} projects into Latent Memory.`);
                await AILatent.renderData();
                AILatent.initChart();
            } catch (err) {
                alert("Failed to parse memory JSON file.");
            }
        };
        reader.readAsText(file);
    },

    runPrediction: () => {
        const targetArea = parseFloat(document.getElementById('predict-area').value);
        const targetCat = document.getElementById('predict-category').value;
        const complexity = parseFloat(document.getElementById('predict-complexity').value);

        if (!targetArea) {
            alert("Please enter a target area for prediction.");
            return;
        }

        // Logic: Find nearest neighbors in latent space
        const projects = AILatent.allProjectsData || [];
        if (projects.length === 0) {
            alert("No historical data found in latent memory to generate prediction.");
            return;
        }

        // Feature: Euclidean distance on Area & Correlation on Category
        const scoredProjects = projects.map(p => {
            let score = Math.abs((p.builtUpArea || 0) - targetArea);
            if (p.projectType !== targetCat) score *= 2; // Penalty for type mismatch
            return { ...p, latentScore: score };
        }).sort((a, b) => a.latentScore - b.latentScore);

        // Take top 3 nearest behaviors
        const neighbors = scoredProjects.slice(0, 3);
        
        // Linear Interpolation / Averaging
        const avgFeeDensity = neighbors.reduce((sum, n) => sum + (n.totalFees / (n.builtUpArea || 1)), 0) / neighbors.length;
        const avgDesign = neighbors.reduce((sum, n) => sum + (n.designDuration || 0), 0) / neighbors.length;
        const avgConst = neighbors.reduce((sum, n) => sum + (n.constructionDuration || 0), 0) / neighbors.length;

        const predictedFee = avgFeeDensity * targetArea * complexity;
        const predictedDesign = Math.round(avgDesign * complexity);
        const predictedConst = Math.round(avgConst * complexity);

        // Draft BOQ and Tasks from neighbors
        const draftedBOQ = AILatent.draftBOQ(neighbors, targetArea);
        const draftedTasks = AILatent.draftTasks(neighbors);

        AILatent.lastPrediction = {
            totalFees: predictedFee,
            designDuration: predictedDesign,
            constructionDuration: predictedConst,
            builtUpArea: targetArea,
            projectType: targetCat,
            boqItems: draftedBOQ,
            scrumTasks: draftedTasks
        };

        const resultsArea = document.getElementById('prediction-results-area');
        resultsArea.innerHTML = `
            <div style="background: #e8f4fd; padding: 15px; border-radius: 6px; border-left: 5px solid #3498db; scroll-behavior: smooth; max-height:250px; overflow-y:auto;">
                <div style="font-weight:bold; color:#2c3e50; font-size:1.1em; margin-bottom:10px;">Interpolated Project DNA:</div>
                <div style="display:flex; justify-content:space-between;"><span>Predicted Total Fee:</span> <strong>AED ${new Intl.NumberFormat().format(Math.round(predictedFee))}</strong></div>
                <div style="display:flex; justify-content:space-between;"><span>Design Span:</span> <strong>${predictedDesign} Months</strong></div>
                <div style="display:flex; justify-content:space-between;"><span>Construction Span:</span> <strong>${predictedConst} Months</strong></div>
                
                <div style="margin-top:15px; border-top: 1px solid #ddd; padding-top:10px;">
                    <div style="font-weight:bold; font-size:0.9em; margin-bottom:5px;">Drafted Deliverables:</div>
                    <div style="font-size:0.8em; color:#444;">
                        <i class="fas fa-list"></i> ${draftedBOQ.length} BOQ Items generated<br>
                        <i class="fas fa-tasks"></i> ${draftedTasks.length} Schedule tasks generated
                    </div>
                </div>

                <div style="margin-top:10px; font-size:0.8em; color:#666;">
                    <em>Based on ${neighbors.length} neighbors:<br> 
                    ${neighbors.map(n => `- ${n.jobNo} (${n.builtUpArea} sqft)`).join('<br>')}
                    </em>
                </div>
            </div>
            <button id="apply-prediction-btn" class="secondary-button" style="width:100%; margin-top:10px; font-size:0.8em; background:#2ecc71; color:white;">Apply DNA to Current Brief</button>
        `;

        document.getElementById('apply-prediction-btn').addEventListener('click', AILatent.applyPrediction);

        // Highlight predicted spot and draw Synapses on chart
        if (AILatent.chart) {
            const predX = targetArea;
            const predY = (predictedFee / targetArea).toFixed(2);
            
            // Clear old prediction datasets
            AILatent.chart.data.datasets = AILatent.chart.data.datasets.filter(d => !d.isPredictionExtra);

            // Add Synapses (dashed lines from prediction to neighbors)
            neighbors.forEach((n, i) => {
                const nX = n.builtUpArea || 0;
                const nY = (n.totalFees / (n.builtUpArea || 1)).toFixed(2);
                
                AILatent.chart.data.datasets.push({
                    label: `Synapse ${i+1}`,
                    data: [{x: predX, y: predY}, {x: nX, y: nY}],
                    type: 'line',
                    borderColor: '#3498db66',
                    borderWidth: 1,
                    borderDash: [4, 4],
                    pointRadius: 0,
                    isPredictionExtra: true,
                    showLine: true
                });
            });

            // Add Prediction Point
            AILatent.chart.data.datasets.push({
                label: 'Target Prediction',
                data: [{x: predX, y: predY, label: 'PREDICTION'}],
                backgroundColor: '#000',
                pointStyle: 'crossRot',
                pointRadius: 10,
                pointBorderWidth: 3,
                isPredictionExtra: true
            });
            
            AILatent.chart.update();
        }
    },

    draftBOQ: (neighbors, targetArea) => {
        // Simple heuristic: Take the neighbor with the closest area and scale its BOQ
        const primary = neighbors[0];
        const scale = targetArea / (primary.builtUpArea || 1);
        return (primary.boqItems || []).map(item => ({
            ...item,
            qty: (item.qty || item.quantity || 0) * scale,
            rate: item.rate || 0
        }));
    },

    draftTasks: (neighbors) => {
        // Average task durations across neighbors for common task descriptions
        const taskMap = {};
        neighbors.forEach(n => {
            (n.scrumTasks || []).forEach(t => {
                const desc = t.name || t.description;
                if (!desc) return;
                if (!taskMap[desc]) {
                    taskMap[desc] = { sum: 0, count: 0, data: t };
                }
                taskMap[desc].sum += parseFloat(t.duration) || 0;
                taskMap[desc].count++;
            });
        });

        return Object.values(taskMap).map((m, i) => ({
            ...m.data,
            id: `LATENT-T-${i}`,
            duration: Math.ceil(m.sum / m.count)
        }));
    },

    applyPrediction: async () => {
        const p = AILatent.lastPrediction;
        const jobNo = App.currentProjectJobNo;
        if (!p || !jobNo) return;

        // 1. Ensure we are in Project View
        const projectView = document.getElementById('project-view');
        if (projectView.style.display === 'none') {
            document.getElementById('new-project-btn').click();
        }

        // 2. Set Values in Main Tab
        if (App.DOMElements.builtUpArea) App.DOMElements.builtUpArea.value = p.builtUpArea;
        if (App.DOMElements.projectType) {
             const options = Array.from(App.DOMElements.projectType.options);
             const match = options.find(o => o.value.toLowerCase().includes(p.projectType.toLowerCase()));
             if (match) App.DOMElements.projectType.value = match.value;
        }

        // 3. Set Values in Fees Tab
        const lumpSumRadio = document.querySelector('input[name="remunerationType"][value="lumpSum"]');
        if (lumpSumRadio) {
            lumpSumRadio.checked = true;
            lumpSumRadio.dispatchEvent(new Event('change', { bubbles: true }));
        }
        if (App.DOMElements.lumpSumFee) App.DOMElements.lumpSumFee.value = Math.round(p.totalFees);
        if (App.DOMElements.designDuration) App.DOMElements.designDuration.value = p.designDuration;
        if (App.DOMElements.constructionDuration) App.DOMElements.constructionDuration.value = p.constructionDuration;

        // 4. Inject Generative Assets into Database
        const project = await globalThis.DB.getProject(jobNo);
        if (project) {
            project.scheduleTasks = p.scrumTasks;
            project.builtUpArea = p.builtUpArea;
            project.projectType = p.projectType;
            await globalThis.DB.putProject(project);
        }

        const siteData = await globalThis.DB.getSiteData(jobNo);
        if (siteData) {
            siteData.boq = p.boqItems;
            await globalThis.DB.putSiteData(siteData);
        }

        // Trigger updates
        if (typeof App.ProjectTabs.Fees.updateFinancialSummary === 'function') {
            App.ProjectTabs.Fees.updateFinancialSummary();
        }
        if (App.ProjectTabs.Schedule && App.ProjectTabs.Schedule.populateTabData) {
            App.ProjectTabs.Schedule.populateTabData(project);
        }

        AILatent.closeModal();
        alert("Generative DNA (Fees, Timelines, BOQ, and Schedule) applied successfully to project brief.");
    },
    
    renderData: async () => {
        const tbody = document.getElementById('ai-latent-table-body');
        if (!tbody) return;
        
        let allProjects = await globalThis.DB.getAllProjects();
        
        // Merge with memory
        const projectsToDisplay = [...allProjects];
        for (const m of AILatent.memory) {
            if (!projectsToDisplay.find(p => p.jobNo === m.jobNo)) {
                projectsToDisplay.push(m);
            }
        }
        
        // Calculate fees for each for sorting/mapping
        AILatent.allProjectsData = projectsToDisplay.map(p => {
             let totalFees = 0;
             if (p.remunerationType === 'lumpSum') {
                 totalFees = p.lumpSumFee || 0;
             } else {
                 totalFees = ((p.builtUpArea || 0) * (p.constructionCostRate || 0)) * ((p.consultancyFeePercentage || 0) / 100);
             }
             if (!totalFees && p.totalFees) totalFees = p.totalFees;
             return { ...p, totalFees };
        });

        tbody.innerHTML = AILatent.allProjectsData.map(p => `
            <tr>
                <td>${p.jobNo || 'N/A'}</td>
                <td>${p.projectType || 'N/A'}</td>
                <td>${p.builtUpArea || 0}</td>
                <td>${new Intl.NumberFormat('en-US').format(Math.round(p.totalFees))}</td>
                <td>${p.designDuration || 0}m</td>
                <td>${p.constructionDuration || 0}m</td>
                <td style="font-size:0.8em;">${p.plotNo || p.location || 'N/A'}</td>
            </tr>
        `).join('');
    }
};

setTimeout(() => AILatent.init(), 100);

