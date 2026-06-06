import { getProjectSchedule } from './schedule_module.js';
import { uniformatData } from '../uniformat_database.js';
export const BudgetModule = {
    init: (context) => {
        // Initialization logic if needed in the future
    },

    calculate: async (jobNo) => {
        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);

        const tenderValue = parseFloat(project.tenderValue) || 0;

        // Calculate Variations from BOQ
        const boqVariations = ((siteData && siteData.boq) ? siteData.boq : [])
            .filter(item => item.id && String(item.id).toUpperCase().startsWith('V.O'))
            .reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);

        // Calculate Variations from New Register
        const registerVariations = (siteData && siteData.variations ? siteData.variations : [])
            .filter(v => v.status === 'Approved')
            .reduce((sum, v) => {
                const amt = parseFloat(v.amount) || 0;
                return v.type === 'Omission' ? sum - amt : sum + amt;
            }, 0);

        const variations = boqVariations + registerVariations;
        const revisedContractValue = tenderValue + variations;

        // Calculate P.S. Items (Provisional Sums) from BOQ
        const psItems = ((siteData && siteData.boq) ? siteData.boq : [])
            .filter(item => item.id && (String(item.id).toUpperCase().includes('P.S') || String(item.description || '').toUpperCase().includes('PROVISIONAL')))
            .reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);

        // Calculate Payments Made
        const manualPayments = (siteData && siteData.paymentLog) ? siteData.paymentLog : [];
        const certificates = project.paymentCertificates || [];

        const allPayments = [
            ...certificates.map(cert => ({ to: 'Contractor (Certified)', amount: parseFloat(cert.netPayable) || 0 })),
            ...manualPayments.map(p => ({ to: p.toWhom, amount: parseFloat(p.amount) || 0 }))
        ];

        const paymentsByCategory = allPayments.reduce((acc, payment) => {
            const category = payment.to || 'General';
            acc[category] = (acc[category] || 0) + payment.amount;
            return acc;
        }, {});

        const totalPaid = Object.values(paymentsByCategory).reduce((sum, amount) => sum + amount, 0);
        const balance = revisedContractValue - totalPaid;

        // Burnout percentage
        const burnoutPercentage = revisedContractValue > 0 ? (totalPaid / revisedContractValue) * 100 : 0;

        // Budget Divisions (Now using UniFormat L1)
        const boqItems = (siteData && siteData.boq) ? siteData.boq : [];
        const mappings = siteData.boqUniformatMapping || {};
        
        const divAmounts = {};
        const contractorAmounts = {}; // NEW
        const l1Categories = uniformatData.filter(u => u.level === 'L1');
        l1Categories.forEach(u => divAmounts[u.title] = 0);
        divAmounts['Unclassified / Other'] = 0;

        boqItems.forEach(item => {
            const amount = (item.qty || 0) * (item.rate || 0);
            
            // UniFormat Grouping
            const uCode = mappings[item.id];
            const l1Code = uCode ? uCode.substring(0, 1) : null;
            const l1 = uniformatData.find(u => u.code === l1Code);
            if (l1) divAmounts[l1.title] += amount;
            else divAmounts['Unclassified / Other'] += amount;

            // Contractor Grouping (NEW)
            const cont = item.contractor || 'Other';
            contractorAmounts[cont] = (contractorAmounts[cont] || 0) + amount;
        });

        // Add Approved Variations to their respective UniFormat categories if possible
        const variationsList = (siteData && siteData.variations ? siteData.variations : [])
            .filter(v => v.status === 'Approved');
            
        variationsList.forEach(v => {
            const amt = parseFloat(v.amount) || 0;
            const netAmt = v.type === 'Omission' ? -amt : amt;
            
            // Map Variation Categories to UniFormat L1
            let targetL1Code = '';
            if (v.category === 'Civil and Structure') targetL1Code = 'B'; // Shell
            else if (v.category === 'Architecture') targetL1Code = 'C';     // Interiors/Finishing
            else if (v.category === 'Mechanical') targetL1Code = 'D';      // Services
            else if (v.category === 'Electrical') targetL1Code = 'D';      // Services
            else if (['Client', 'Others'].includes(v.category)) targetL1Code = 'Z'; // General
            
            const l1 = uniformatData.find(u => u.code === targetL1Code);
            if (l1) divAmounts[l1.title] += netAmt;
            else divAmounts['Unclassified / Other'] += netAmt;

            // Update Contractor Amounts with Variations (NEW)
            const cont = v.contractor || 'Other';
            contractorAmounts[cont] = (contractorAmounts[cont] || 0) + netAmt;
        });

        // Upcoming Costs
        const validSiteData = siteData || { jobNo: jobNo, boq: [], paymentLog: [], customTasks: [], scheduleOverrides: [] };
        const schedule = await getProjectSchedule(project, validSiteData);
        const boqMap = new Map(((validSiteData && validSiteData.boq) ? validSiteData.boq : []).map(item => [String(item.id), item]));
        const today = new Date();
        const upcomingCosts = { '1w': 0, '1m': 0, '2m': 0, '3m': 0 };

        schedule.forEach(task => {
            const startDate = new Date(task.start);
            const boqItem = boqMap.get(String(task.id));
            if (boqItem && startDate > today) {
                const amount = (boqItem.qty || 0) * (boqItem.rate || 0);
                if (startDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)) upcomingCosts['1w'] += amount;
                if (startDate <= new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)) upcomingCosts['1m'] += amount;
                if (startDate <= new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000)) upcomingCosts['2m'] += amount;
                if (startDate <= new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000)) upcomingCosts['3m'] += amount;
            }
        });

        // Material Approval Stats
        const mats = siteData.materialLog || [];
        const matStats = {};
        mats.forEach(mat => {
            const uCode = mat.category || '';
            const l1Code = uCode.substring(0, 1);
            const l1 = l1Code ? uniformatData.find(u => u.code === l1Code) : null;
            if (l1) {
                if (!matStats[l1.title]) matStats[l1.title] = { total: 0, approved: 0 };
                matStats[l1.title].total++;
                if (mat.status === 'Approved') matStats[l1.title].approved++;
            }
        });

        // Material-Schedule Intelligence (MSI) Risk Analysis
        const todayRisk = new Date();
        const riskHorizon = new Date(todayRisk.getTime() + 14 * 24 * 60 * 60 * 1000);
        const riskMilestones = [];
        const cbsLinks = siteData.cbsWbsLinks || {};
        const boqMappings = siteData.boqUniformatMapping || {};
        const matLog = siteData.materialLog || [];

        schedule.forEach(task => {
            const start = new Date(task.start);
            if (start > todayRisk && start <= riskHorizon) {
                const linkedBoqs = cbsLinks[task.id] || [];
                let hasPendingMats = false;
                
                linkedBoqs.forEach(bid => {
                    const uCode = boqMappings[bid];
                    if (uCode) {
                        const mats = matLog.filter(m => m.category === uCode);
                        if (mats.length > 0 && !mats.every(m => m.status === 'Approved')) {
                            hasPendingMats = true;
                        }
                    }
                });

                if (hasPendingMats) {
                    riskMilestones.push({
                        id: task.id,
                        name: task.name,
                        start: task.start,
                        days: Math.ceil((start - todayRisk) / (86400000))
                    });
                }
            }
        });

        return {
            project,
            siteData,
            tenderValue,
            variations,
            psItems,
            revisedContractValue,
            totalPaid,
            balance,
            burnoutPercentage,
            paymentsByCategory,
            divAmounts,
            contractorAmounts,
            upcomingCosts,
            matStats,
            riskMilestones
        };
    },

    render: async (jobNo, container) => {
        if (!jobNo || !container) return;
        container.innerHTML = `<p>Calculating budget...</p>`;

        const data = await BudgetModule.calculate(jobNo);
        const { tenderValue, variations, psItems, revisedContractValue, totalPaid, balance, burnoutPercentage, paymentsByCategory, upcomingCosts, matStats, riskMilestones } = data;


        let html = `
            <div class="stat-card" style="text-align:left; margin-bottom: 20px;">
                <h3>Financial Summary</h3>
                <div style="display: flex; gap: 20px; align-items: flex-start; justify-content: space-between; flex-wrap: wrap;">
                    <div style="flex: 1; min-width: 300px;">
                        <p>Original Tender Value: <strong>${tenderValue.toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</strong></p>
                        <p>Approved Variations: <strong>${variations.toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</strong></p>
                        <p>Provisional Sums (P.S): <strong>${psItems.toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</strong></p>
                        <p>Revised Contract Value: <strong>${revisedContractValue.toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</strong></p>
                        <hr>
                        <p>Total Paid / Certified: <strong>${totalPaid.toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</strong></p>
                        <p>Balance to Pay: <strong>${balance.toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</strong></p>
                        <h4>Budget Burnout</h4>
                        <div class="progress-bar-container"><div class="progress-bar" style="width:${burnoutPercentage.toFixed(1)}%;">${burnoutPercentage.toFixed(1)}%</div></div>
                    </div>
                    <div style="flex: 1; min-width: 400px; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative;">
                        <div style="width: 100%; height: 350px;">
                            <canvas id="budgetMultiRingChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>

            <!-- BOQ Division Segmented Bar (Apple Style) -->
            <div class="stat-card" style="margin-bottom: 20px;">
                <h4>BOQ Division Breakdown (Consolidated)</h4>
                <div id="boq-segmented-bar" style="height: 35px; width: 100%; display: flex; border-radius: 8px; overflow: hidden; background: #eee; margin: 15px 0;"></div>
                <div id="boq-segmented-legend" style="display: flex; flex-wrap: wrap; gap: 15px; font-size: 11px;"></div>
            </div>

            <div class="input-group-grid" style="grid-template-columns: 1fr 1fr; gap: 20px;">
                <div>
                    <h4>Budget Allocation per Contractor/Supplier</h4>
                    <table class="output-table">
                        <thead><tr><th>Contractor/Supplier</th><th>Allocated Budget</th></tr></thead>
                        <tbody>
                            ${Object.entries(data.contractorAmounts).map(([cont, amt]) => `<tr><td>${cont}</td><td>${amt.toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</td></tr>`).join('')}
                        </tbody>
                    </table>
                    
                    <h4 style="margin-top: 30px;">Payments by Category</h4>
                    <table class="output-table">
                        <thead><tr><th>Category</th><th>Amount Paid / Certified</th></tr></thead>
                        <tbody>
                            ${Object.entries(paymentsByCategory).map(([cat, amt]) => `<tr><td>${cat}</td><td>${amt.toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</td></tr>`).join('')}
                        </tbody>
                    </table>
                </div>
                <div>
                    <h4>Estimated Upcoming Costs (from Schedule)</h4>
                     <table class="output-table">
                        <thead><tr><th>Period</th><th>Estimated Cost</th></tr></thead>
                        <tbody>
                            <tr><td>Next 1 Week</td><td>${upcomingCosts['1w'].toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</td></tr>
                            <tr><td>Next 1 Month</td><td>${upcomingCosts['1m'].toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</td></tr>
                            <tr><td>Next 2 Months</td><td>${upcomingCosts['2m'].toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</td></tr>
                            <tr><td>Next 3 Months</td><td>${upcomingCosts['3m'].toLocaleString('en-AE', { style: 'currency', currency: 'AED' })}</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            ${riskMilestones.length > 0 ? `
                <div style="margin-top: 25px; border: 1px solid #dc3545; border-radius: 8px; overflow: hidden; background: #fff5f5;">
                    <div style="background: #dc3545; color: #fff; padding: 10px; font-weight: bold; display: flex; align-items: center; gap: 10px;">
                        <span>⚠️ Milestone Risk Alerts (Procurement)</span>
                        <span style="font-size: 0.8em; font-weight: normal;">— Missing material approvals for upcoming tasks</span>
                    </div>
                    <div style="padding: 15px;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                            <thead>
                                <tr style="text-align: left; color: #666; border-bottom: 2px solid #edafaf;">
                                    <th style="padding: 5px;">Upcoming Task</th>
                                    <th style="padding: 5px;">Start Date</th>
                                    <th style="padding: 5px;">Horizon</th>
                                    <th style="padding: 5px;">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${riskMilestones.map(m => `
                                    <tr style="border-bottom: 1px solid #edafaf;">
                                        <td style="padding: 8px 5px; font-weight:bold;">${m.name}</td>
                                        <td style="padding: 8px 5px;">${new Date(m.start).toLocaleDateString()}</td>
                                        <td style="padding: 8px 5px; color: #dc3545; font-weight:bold;">In ${m.days} days</td>
                                        <td style="padding: 8px 5px;"><span style="background:#dc3545; color:#fff; padding:2px 6px; border-radius:10px; font-size:10px;">CRITICAL</span></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            ` : ''}

            <div style="margin-top: 25px;">
                <h4>Procurement Readiness (by UniFormat)</h4>
                <table class="output-table">
                    <thead><tr><th>Division</th><th>Material Submittals</th><th>Approved</th><th>Readiness (%)</th></tr></thead>
                    <tbody>
                        ${Object.keys(matStats).length === 0 ? '<tr><td colspan="4" style="text-align:center; padding:20px; color:#888;">No materials logged for UniFormat categories.</td></tr>' : 
                            Object.entries(matStats).map(([div, stats]) => `
                                <tr>
                                    <td><strong>${div}</strong></td>
                                    <td>${stats.total}</td>
                                    <td style="color:${stats.approved === stats.total ? '#28a745' : '#e67e22'}; font-weight:bold;">${stats.approved} / ${stats.total}</td>
                                    <td>
                                        <div style="display:flex; align-items:center; gap:10px;">
                                            <div style="flex:1; background:#eee; height:8px; border-radius:4px; overflow:hidden;">
                                                <div style="width:${(stats.approved/stats.total*100)}%; background:#28a745; height:100%;"></div>
                                            </div>
                                            <span>${(stats.approved/stats.total*100).toFixed(0)}%</span>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        container.innerHTML = html;

        // Render Chart.js Multi-Ring Doughnut Chart
        const ctx = document.getElementById('budgetMultiRingChart');
        if (ctx && window.Chart) {
            const up3m = upcomingCosts['3m'];
            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Budget', 'Paid', 'Category Breakdown', 'Upcoming (3M)', 'P.S. Items'],
                    datasets: [
                        // Inner: Total Project Value
                        {
                            label: 'Total Value',
                            data: [revisedContractValue],
                            backgroundColor: ['#e9ecef'],
                            weight: 0.5
                        },
                        // Ring 1: Payment Status
                        {
                            label: 'Payment Status',
                            data: [totalPaid, Math.max(0, revisedContractValue - totalPaid)],
                            backgroundColor: ['#28a745', '#ffc107'],
                            weight: 1
                        },
                        // Ring 2: Categories
                        {
                            label: 'Categories',
                            data: Object.values(paymentsByCategory),
                            backgroundColor: ['#4363d8', '#911eb4', '#42d4f4', '#f032e6', '#f58231', '#ffe119'],
                            weight: 1
                        },
                        // Ring 3: Upcoming
                        {
                            label: 'Upcoming (3M)',
                            data: [up3m, Math.max(0, revisedContractValue - up3m)],
                            backgroundColor: ['#dc3545', 'rgba(0,0,0,0.05)'],
                            weight: 0.8
                        },
                        // Ring 4: P.S Items
                        {
                            label: 'P.S items',
                            data: [psItems, Math.max(0, revisedContractValue - psItems)],
                            backgroundColor: ['#3cb44b', 'rgba(0,0,0,0.05)'],
                            weight: 0.8
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        title: { display: true, text: 'Advanced Financial Lifecycle' },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return context.dataset.label + ': ' + context.raw.toLocaleString('en-AE', { style: 'currency', currency: 'AED' });
                                }
                            }
                        }
                    }
                }
            });
        }

        // --- Render Segmented BOQ Bar ---
        const divAmounts = data.divAmounts;

        const barContainer = document.getElementById('boq-segmented-bar');
        const legendContainer = document.getElementById('boq-segmented-legend');
        const colors = [
            '#4363d8', '#3cb44b', '#ffe119', '#e6194b', '#f58231', 
            '#911eb4', '#42d4f4', '#f032e6', '#bfef45', '#fabed4'
        ];

        if (barContainer && legendContainer) {
            barContainer.innerHTML = '';
            legendContainer.innerHTML = '';
            const total = Object.values(divAmounts).reduce((a, b) => a + b, 0);
            
            Object.entries(divAmounts).forEach(([name, amt], i) => {
                if (amt <= 0) return;
                const percent = (amt / total) * 100;
                const color = colors[i % colors.length];

                // Add bar segment
                const segment = document.createElement('div');
                segment.style.width = `${percent}%`;
                segment.style.height = '100%';
                segment.style.backgroundColor = color;
                segment.title = `${name}: ${amt.toLocaleString()} (${percent.toFixed(1)}%)`;
                barContainer.appendChild(segment);

                // Add legend item
                const legend = document.createElement('div');
                legend.style.display = 'flex';
                legend.style.alignItems = 'center';
                legend.style.gap = '5px';
                legend.innerHTML = `<span style="width:10px; height:10px; background:${color}; border-radius:2px;"></span> <span>${name}</span>`;
                legendContainer.appendChild(legend);
            });
        }
    },
};