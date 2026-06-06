import { getProjectSchedule } from './schedule_module.js';
import { LongLeadModule } from './long_lead_module.js';

export const ReportingModule = {
    init: (context) => {
//alert(context);
        // The main event listener will be in site_index.js
        const reportModalCloseBtn = document.getElementById('report-modal-close-btn');
        
        if (reportModalCloseBtn) {
            reportModalCloseBtn.addEventListener('click', () => {
                document.getElementById('report-modal').style.display = 'none';
            });
        }

        const printReportBtn = document.getElementById('print-report-btn');
        if (printReportBtn) {
            printReportBtn.addEventListener('click', ReportingModule.handlePrint);
        }
    },

    showReportModal: (title, htmlContent) => {
//alert('ok1');
        const modal = document.getElementById('report-modal');
        const titleEl = document.getElementById('report-modal-title');
        const bodyEl = document.getElementById('report-modal-body');
const printBtn = document.getElementById('print-report-btn');
        titleEl.textContent = title;
        //bodyEl.innerHTML = htmlContent;
        // MODIFICATION: Wrap content in a standard A4 preview container for consistent printing.
        bodyEl.innerHTML = `
            <div class="document-preview a4" id="report-print-area">
                ${htmlContent}
            </div>
        `;
         printBtn.style.display = 'block'; // Show print button when showing a report
        modal.style.display = 'flex';
    },

    handlePrint: () => {
        const modalTitle = document.getElementById('report-modal-title').textContent;
        if (window.PDFGenerator) {
           window.PDFGenerator.generate({
               // previewId: 'report-modal-body',
               // fileName: modalTitle.replace(/ /g, '_'),
              //  pageSize: 'a4_portrait'
              
              
               previewId: 'report-print-area', // Target the new wrapper
                fileName: modalTitle.replace(/[\s/]/g, '_'), // Sanitize filename
                pageSize: 'A4_portrait'
            });
        }
    },

    // --- HTML Generation Functions ---
// --- MODIFICATION: New function for Project Status Report Configuration ---
    showProjectStatusReportConfig: async (jobNo) => {
        const modal = document.getElementById('report-modal');
        const titleEl = document.getElementById('report-modal-title');
        const bodyEl = document.getElementById('report-modal-body');
         const printBtn = document.getElementById('print-report-btn');
        
        titleEl.textContent = `Generate Site Status Report for Project ${jobNo}`;
        printBtn.style.display = 'none'; // Hide print button during configuration
        
        bodyEl.innerHTML = `
            <div id="report-config-container">
                <h4>Select Sections to Include in the Report</h4>
                <div class="checkbox-group" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                    <label><input type="checkbox" name="reportSection" value="header" checked> Project Details & Logos</label>
                    <label><input type="checkbox" name="reportSection" value="summary" checked> Progress Summary</label>
                    <label><input type="checkbox" name="reportSection" value="schedule" checked> Schedule Overview (Table)</label>
                    <label><input type="checkbox" name="reportSection" value="lookAhead" checked> Look Ahead Program</label>
                    <label><input type="checkbox" name="reportSection" value="longLead" checked> Long Lead Items</label>
                    <label><input type="checkbox" name="reportSection" value="rfi" checked> RFI Log Summary</label>
                    <label><input type="checkbox" name="reportSection" value="materials" checked> Material Submittal Summary</label>
                    <label><input type="checkbox" name="reportSection" value="photos" checked> Recent Site Photos</label>
                </div>
                <button id="generate-status-report-preview" class="primary-button" style="width: 100%; margin-top: 20px;">Generate Preview</button>
            </div>
        `;

        modal.style.display = 'flex';

        document.getElementById('generate-status-report-preview').addEventListener('click', async () => {
            bodyEl.innerHTML = '<p>Generating report, please wait...</p>';
            const reportHtml = await ReportingModule.generateProjectStatusReportHtml(jobNo);
              
            // **THE FIX**: Update the current modal instead of calling showReportModal again.
            titleEl.textContent = `Site Status Report - ${jobNo}`;
            bodyEl.innerHTML = `
                <div class="document-preview a4" id="report-print-area">
                    ${reportHtml}
                </div>
            `;
//alert('full report');
            printBtn.style.display = 'block'; // Now show the print button
        });
    },

    // --- MODIFICATION: New function to generate the full status report ---
    generateProjectStatusReportHtml: async (jobNo) => {
        const options = {};
        document.querySelectorAll('#report-config-container input[name="reportSection"]:checked').forEach(cb => {
            options[cb.value] = true;
        });

        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);
        if (!project || !siteData) return '<p>Could not load project data.</p>';

        const schedule = await getProjectSchedule(project, siteData);
        let reportHtml = '';

        // Section 1: Header
        if (options.header) {
            const consultantLogo = window.LOGO_svgBASE64 ? `<img src="${window.LOGO_svgBASE64}" style="max-height:60px; max-width:200px;">` : `<h5>Urban Axis</h5>`;
            const clientLogo = project.clientInfo?.logo1 ? `<img src="${project.clientInfo.logo1}" style="max-height:60px; max-width:200px;">` : `<h5>${project.clientName}</h5>`;
            const contractorLogo = project.contractorInfo?.logo1 ? `<img src="${project.contractorInfo.logo1}" style="max-height:60px; max-width:200px;">` : `<h5>${project.contractorInfo?.name || 'Main Contractor'}</h5>`;
            reportHtml += `
                <div style="page-break-inside: avoid;">
                    <h1 style="text-align: center;">Site Status Report</h1>
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px;">
                        <div style="flex: 1; text-align: left;">${clientLogo}</div>
                        <div style="flex: 1; text-align: center;">${consultantLogo}</div>
                        <div style="flex: 1; text-align: right;">${contractorLogo}</div>
                    </div>
                    <table class="output-table">
                        <tr><th>Project</th><td>${project.projectDescription}</td><th>Job No.</th><td>${project.jobNo}</td></tr>
                        <tr><th>Client</th><td>${project.clientName}</td><th>Plot No.</th><td>${project.plotNo}</td></tr>
                        <tr><th>Contractor</th><td>${project.contractorInfo?.name || 'N/A'}</td><th>Report Date</th><td>${new Date().toLocaleDateString('en-CA')}</td></tr>
                    </table>
                </div>`;
        }
//alert(reportHtml);
        // Section 2: Summary
        if (options.summary) {
            const startDate = new Date(project.agreementDate || siteData.startDate || Date.now());
            const totalDuration = (project.constructionDuration || 12) * 30; // in days
            const elapsedDays = Math.floor((new Date() - startDate) / (1000 * 60 * 60 * 24));
            const timeElapsedPercent = Math.min(100, (elapsedDays / totalDuration) * 100).toFixed(1);

            reportHtml += `<div style="page-break-inside: avoid; margin-top: 20px;">
                <h2>Project Summary</h2>
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div><strong>Start Date:</strong> ${startDate.toLocaleDateString('en-CA')}</div>
                    <div><strong>Total Duration:</strong> ${project.constructionDuration || 'N/A'} months</div>
                    <div><strong>Time Elapsed:</strong> ${elapsedDays} days (${timeElapsedPercent}%)</div>
                    <div><strong>Work Done (from BOQ):</strong> ${siteData.progress || 0}%</div>
                </div>
            </div>`;
        }
//alert(reportHtml);
        // Section 3: Schedule
        if (options.schedule) {
            reportHtml += `<div style="margin-top: 20px;"><h2>Schedule Overview</h2>`;
            if (schedule && schedule.length > 0) {
                reportHtml += ReportingModule.generateSimpleListReport('', schedule,
                    ['Task', 'Start', 'End', 'Duration (Days)'],
                    (task) => `<tr>
                        <td>${task.name}</td>
                        <td>${task.start}</td>
                        <td>${task.end}</td>
                        <td style="text-align:center;">${task.duration}</td>
                    </tr>`
                );
            } else {
                reportHtml += `<p>No schedule data available.</p>`;
            }
            reportHtml += `</div>`;
        }
//alert(reportHtml);
        // Section 4: Look Ahead
        if (options.lookAhead && siteData.mom && siteData.mom.length > 0) {
            const latestMom = siteData.mom.sort((a, b) => new Date(b.date) - new Date(a.date))[0];
            if (latestMom.lookAhead) {
                reportHtml += `<div style="page-break-inside: avoid; margin-top: 20px;">
                    <h2>Look Ahead Program (from MoM of ${latestMom.date})</h2>
                    <p style="white-space: pre-wrap;">${latestMom.lookAhead}</p>
                </div>`;
            }
        }
//alert(reportHtml);
        // Section 5: Long Lead Items
        if (options.longLead) {
            const longLeadItems = LongLeadModule.getReportData(schedule, siteData.boq, siteData.longLeadLog);
            reportHtml += `<div style="margin-top: 20px;"><h2>Long Lead Items</h2>`;
            if (longLeadItems && longLeadItems.length > 0) {
                 reportHtml += ReportingModule.generateLongLeadReportHtml(longLeadItems).replace('<h1>Long Lead Items Report</h1>', '');
            } else {
                reportHtml += `<p>No long lead items tracked.</p>`;
            }
            reportHtml += `</div>`;
        }
//alert(reportHtml);
        // Section 6 & 7: RFI & Materials Summary
        if (options.rfi) {
             reportHtml += `<div style="margin-top: 20px;">${ReportingModule.generateRfiReportHtml(siteData.rfiLog || [])}</div>`;
        }
//alert(reportHtml);
        if (options.materials) {
             reportHtml += `<div style="margin-top: 20px;">${ReportingModule.generateMaterialsReportHtml(siteData.materialLog || [])}</div>`;
        }
//alert(reportHtml);
        // Section 8: Photos
        if (options.photos) {
            const sitePhotos = await window.DB.getFiles(jobNo, 'site', 'photo');
            const recentPhotos = sitePhotos.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 6); // Get latest 6
            reportHtml += `<div style="margin-top: 20px; page-break-before: auto;"><h2>Recent Site Photos</h2>`;
            if (recentPhotos.length > 0) {
                reportHtml += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">`;
                recentPhotos.forEach(photo => {
                    reportHtml += `<div style="page-break-inside: avoid; border: 1px solid #eee; padding: 5px; text-align: center;">
                        <img src="${photo.dataUrl}" style="width: 100%; height: 200px; object-fit: cover;">
                        <p style="font-size: 0.8em; margin: 5px 0 0 0;">${photo.name}</p>
                    </div>`;
                });
                reportHtml += `</div>`;
            } else {
                reportHtml += `<p>No recent photos found.</p>`;
            }
            reportHtml += `</div>`;
        }
//alert(reportHtml);
        return reportHtml;
    },
    generateSimpleListReport: (title, items, headers, rowGenerator) => {
        let tableBody = `<tr><td colspan="${headers.length}">No data available.</td></tr>`;
        if (items && items.length > 0) {
            tableBody = items.map(rowGenerator).join('');
        }
        return `
            <h1>${title}</h1>
           <table class="output-table" style="width: 100%;">
                <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
                <tbody>${tableBody}</tbody>
            </table>`;
    },

    generateRfiReportHtml: (items) => {
        return ReportingModule.generateSimpleListReport('RFI Log Report', items,
            ['Ref No', 'Subject', 'Date', 'Status', 'Response'],
            (item) => `<tr>
                <td>${item.refNo || 'N/A'}</td>
                <td>${item.subject || 'N/A'}</td>
                <td>${item.date || 'N/A'}</td>
                <td>${item.status || 'N/A'}</td>
                <td>${item.response || 'N/A'}</td>
            </tr>`
        );
    },

    generateMaterialsReportHtml: (items) => {
        return ReportingModule.generateSimpleListReport('Material Submittal Report', items,
            ['Ref No', 'Item', 'Supplier', 'Date', 'Status'],
            (item) => `<tr>
                 <td>${item.ref || 'N/A'}</td>
                <td>${item.item || 'N/A'}</td>
                <td>${item.supplier || 'N/A'}</td>
                <td>${item.date || 'N/A'}</td>
                <td>${item.status || 'N/A'}</td>
            </tr>`
        );
    },
    
    generateMomReportHtml: (items) => {
        let content = '<h1>Minutes of Meeting Report</h1>';
        if (!items || items.length === 0) {
            content += '<p>No Meetings on Record.</p>';
            return content;
        }
        items.forEach(mom => {
            content += `
                <div style="border: 1px solid #ccc; padding: 10px; margin-bottom: 15px; page-break-inside: avoid;">
                    <h3>Ref: ${mom.ref || 'N/A'} (${mom.date || 'N/A'})</h3>
                    <p><strong>Summary:</strong> ${mom.summary || 'N/A'}</p>
                    <h4>Action Items</h4>
                     <table class="output-table" style="width: 100%;">
                         <thead><tr><th>Description</th><th>By</th><th>Due</th><th>Status</th></tr></thead>
                         <tbody>
                            ${(mom.actions && mom.actions.length > 0) ? mom.actions.map(a => `<tr><td>${a.desc}</td><td>${a.by}</td><td>${a.date}</td><td>${a.status}</td></tr>`).join('') : '<tr><td colspan="4">No action items.</td></tr>'}
                         </tbody>
                    </table>
                </div>
            `;
        });
        return content;
    },

    generateVendorManagementReportHtml: (items) => {
        return ReportingModule.generateSimpleListReport('Assigned Vendors Report', items,
            ['Category', 'Item', 'Manufacturer/Supplier'],
            (item) => `<tr>
               <td>${item.category || 'N/A'}</td>
                <td>${item.item || 'N/A'}</td>
                <td>${item.manufacturer || 'N/A'}</td>
            </tr>`
        );
    },
     generateBoqReportHtml: (items) => {
        return ReportingModule.generateSimpleListReport('BOQ Report', items,
            ['ID', 'Description', 'Unit', 'Qty', 'Rate', 'Amount', 'Total %', 'Work Done'],
            (item) => {
                const amount = (item.qty || 0) * (item.rate || 0);
                const totalPerc = (item.prev_perc || 0) + (item.curr_perc || 0);
                const workDone = amount * (totalPerc / 100);
                return `<tr>
                    <td>${item.id || 'N/A'}</td>
                    <td>${item.description || 'N/A'}</td>
                    <td>${item.unit || 'N/A'}</td>
                    <td style="text-align:right;">${item.qty || 0}</td>
                    <td style="text-align:right;">${(item.rate || 0).toFixed(2)}</td>
                    <td style="text-align:right;">${amount.toFixed(2)}</td>
                    <td style="text-align:center;">${totalPerc.toFixed(0)}%</td>
                    <td style="text-align:right;">${workDone.toFixed(2)}</td>
                </tr>`
            }
        );
    },

    generateLongLeadReportHtml: (items) => {
         return ReportingModule.generateSimpleListReport('Long Lead Items Report', items,
            ['Item', 'Procurement (Days)', 'Submittal', 'Approval', 'Delivery', 'Required On-Site'],
            (item) => {
                // This logic needs to be self-contained for the report
                const log = item.log || {};
                const procurementDays = log.procurementDays || 90;
                let procurementStart = 'N/A';
                if(item.requiredOnSite !== 'N/A') {
                    const requiredDate = new Date(item.requiredOnSite);
                    requiredDate.setDate(requiredDate.getDate() - procurementDays);
                    procurementStart = requiredDate.toISOString().split('T')[0];
                }
                return `<tr>
                    <td>${item.name || 'N/A'}</td>
                    <td style="text-align:center;">${procurementDays}</td>
                    <td>${log.submittalDate || ''}</td>
                    <td>${log.approvalDate || ''}</td>
                    <td>${log.deliveryDate || ''}</td>
                    <td>${item.requiredOnSite || 'N/A'}</td>
                </tr>`
            }
        );
    },

    generateNocReportHtml: (items) => {
         return ReportingModule.generateSimpleListReport('NOC & Permit Report', items,
            ['NOC/Permit', 'Authority', 'Submission Date', 'Status'],
            (item) => `<tr>
                 <td>${item.name || 'N/A'}</td>
                <td>${item.authority || 'N/A'}</td>
                <td>${item.submissionDate || 'N/A'}</td>
                <td>${item.status || 'N/A'}</td>
            </tr>`
        );
    },

    generateBulletinReportHtml: (items) => {
         return ReportingModule.generateSimpleListReport('Site Bulletin Report', items,
            ['Date', 'Author', 'Subject', 'Details', 'Assigned To'],
            (item) => `<tr>
                <td>${item.timestamp ? new Date(item.timestamp).toLocaleDateString() : 'N/A'}</td>
                <td>${item.author || 'N/A'}</td>
                <td>${item.subject || 'N/A'}</td>
                <td>${item.details || 'N/A'}</td>
                <td>${item.assignedTo || 'N/A'}</td>
            </tr>`
        );
        },

    // --- NEW: Report Generators for Added Modules ---

    generateSnagListReportHtml: (items) => {
        return ReportingModule.generateSimpleListReport('Snag List Report', items,
            ['Item', 'Date Spotted', 'Description', 'Status', 'Resolved By'],
            (item) => `<tr>
                <td>${item.item || 'N/A'}</td>
                <td>${item.dateSpotted || 'N/A'}</td>
                <td>${item.description || 'N/A'}</td>
                <td>${item.status || 'Open'}</td>
                <td>${item.byEng || 'N/A'}</td>
            </tr>`
        );
    },

    generatePaymentReportHtml: (masterInvoices, sitePayments) => {
        let content = '<h1>Payment Report</h1>';
        content += '<h2>Master Invoice Summary</h2>';
        content += ReportingModule.generateSimpleListReport('', masterInvoices,
            ['Invoice #', 'Date', 'Amount', 'Status'],
            (item) => `<tr>
                <td>${item.no}</td>
                <td>${item.date}</td>
                <td style="text-align:right;">${(item.total || 0).toFixed(2)} AED</td>
                <td>${item.status}</td>
            </tr>`
        );
        content += '<h2 style="margin-top: 20px;">Site Payments Log</h2>';
        content += ReportingModule.generateSimpleListReport('', sitePayments,
            ['Description', 'To', 'Amount', 'Date', 'Ref #'],
            (item) => `<tr>
               <td>${item.description}</td>
                <td>${item.toWhom}</td>
                <td style="text-align:right;">${(item.amount || 0).toFixed(2)} AED</td>
                <td>${item.date}</td>
                <td>${item.refNo}</td>
            </tr>`
        );
        return content;
    },

    generateInventoryReportHtml: (items) => {
        return ReportingModule.generateSimpleListReport('Inventory & Warranty Report', items,
            ['Item', 'Type', 'Supplier', 'Warranty Start', 'Warranty End'],
            (item) => `<tr>
                 <td>${item.item || 'N/A'}</td>
                <td>${item.type || 'N/A'}</td>
                <td>${item.supplier || 'N/A'}</td>
                <td>${item.dateStart || 'N/A'}</td>
                <td>${item.dateEnd || 'N/A'}</td>
            </tr>`
        );
    },

    generateBudgetReportHtml: (jobNo, project, siteData, tenderValue, variations, psItems, revisedValue, totalPaid, balance, paymentsByCategory) => {
        const consultantLogo = window.LOGO_svgBASE64 ? `<img src="${window.LOGO_svgBASE64}" style="max-height:60px; max-width:200px;">` : `<h5>Urban Axis</h5>`;
        const clientLogo = project.clientInfo?.logo1 ? `<img src="${project.clientInfo.logo1}" style="max-height:60px; max-width:200px;">` : `<h5>${project.clientName}</h5>`;
        
        const formatCurrency = (num) => (num || 0).toLocaleString('en-AE', { style: 'currency', currency: 'AED' });

        return `
            <div style="page-break-inside: avoid;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px;">
                    <div style="flex: 1; text-align: left;">${clientLogo}</div>
                    <div style="flex: 1; text-align: center;">${consultantLogo}</div>
                    <div style="flex: 1; text-align: right;"><h5>Financial Status Report</h5></div>
                </div>
                <table class="output-table">
                    <tr><th>Project</th><td>${project.projectDescription}</td><th>Job No.</th><td>${project.jobNo}</td></tr>
                    <tr><th>Client</th><td>${project.clientName}</td><th>Date</th><td>${new Date().toLocaleDateString('en-CA')}</td></tr>
                </table>

                <div style="margin-top:20px;">
                    <h2>Financial Summary</h2>
                    <table class="output-table">
                        <tr><td>Original Tender Value</td><td style="text-align:right;">${formatCurrency(tenderValue)}</td></tr>
                        <tr><td>Approved Variations</td><td style="text-align:right;">${formatCurrency(variations)}</td></tr>
                        <tr><td>Provisional Sums (P.S.)</td><td style="text-align:right;">${formatCurrency(psItems)}</td></tr>
                        <tr style="background:#f0f0f0; font-weight:bold;"><td>Revised Contract Value</td><td style="text-align:right;">${formatCurrency(revisedValue)}</td></tr>
                        <tr style="color:green;"><td>Total Paid / Certified</td><td style="text-align:right;">${formatCurrency(totalPaid)}</td></tr>
                        <tr style="color:red; font-weight:bold;"><td>Balance to Pay</td><td style="text-align:right;">${formatCurrency(balance)}</td></tr>
                    </table>
                </div>

                <div style="margin-top:20px;">
                    <h2>Category Breakdown</h2>
                    <table class="output-table">
                        <thead><tr><th>Category</th><th>Amount Paid</th></tr></thead>
                        <tbody>
                            ${Object.entries(paymentsByCategory).map(([cat, amt]) => `<tr><td>${cat}</td><td style="text-align:right;">${formatCurrency(amt)}</td></tr>`).join('')}
                        </tbody>
                    </table>
                </div>

            </div>`;
    },

    generateVariationRegisterReportHtml: (jobNo, project, variations) => {
        const consultantLogo = window.LOGO_svgBASE64 ? `<img src="${window.LOGO_svgBASE64}" style="max-height:60px; max-width:200px;">` : `<h5>Urban Axis</h5>`;
        const clientLogo = project.clientInfo?.logo1 ? `<img src="${project.clientInfo.logo1}" style="max-height:60px; max-width:200px;">` : `<h5>${project.clientName}</h5>`;
        
        let totalAdditions = 0;
        let totalOmissions = 0;
        
        const rows = variations.filter(v => !v.archived).map(v => {
            const amt = parseFloat(v.amount) || 0;
            if (v.status === 'Approved') {
                if (v.type === 'Omission') totalOmissions += amt;
                else totalAdditions += amt;
            }
            return `
                <tr>
                    <td>${v.voNo}</td>
                    <td>${v.description}<br><small style="color:#666;">${v.category} | ${v.requestedBy}</small></td>
                    <td>${v.date}</td>
                    <td style="text-align:center;">${v.status}</td>
                    <td style="text-align:right; font-weight:bold; color: ${v.type === 'Omission' ? '#dc3545' : '#28a745'}">
                        ${v.type === 'Omission' ? '-' : ''}${amt.toLocaleString(undefined, {minimumFractionDigits:2})}
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="page-break-inside: avoid;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px;">
                    <div style="flex: 1; text-align: left;">${clientLogo}</div>
                    <div style="flex: 1; text-align: center;">${consultantLogo}</div>
                    <div style="flex: 1; text-align: right;"><h5>Variation Register</h5></div>
                </div>
                <div style="display: flex; gap: 20px; margin-bottom: 20px;">
                    <div style="flex:1; padding:10px; border:1px solid #ddd; border-radius:4px; background:#f8fff9;">
                        <small>Total Approved Additions</small><br><strong>${totalAdditions.toLocaleString()} AED</strong>
                    </div>
                    <div style="flex:1; padding:10px; border:1px solid #ddd; border-radius:4px; background:#fff8f8;">
                        <small>Total Approved Omissions</small><br><strong>${totalOmissions.toLocaleString()} AED</strong>
                    </div>
                    <div style="flex:1; padding:10px; border:1px solid #ddd; border-radius:4px; background:#f8faff;">
                        <small>Net Variation Value</small><br><strong>${(totalAdditions - totalOmissions).toLocaleString()} AED</strong>
                    </div>
                </div>
                <table class="output-table">
                    <thead>
                        <tr><th>VO No.</th><th>Description & Discipline</th><th>Date</th><th>Status</th><th>Amount (AED)</th></tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>`;
    },

    generateCbsWbsReportHtml: (jobNo, project, boqItems, tasks, links, mappings, uniformatData) => {
        let rows = '';
        let linkedCount = 0;
        let totalWorkDone = 0;
        let totalBoqValue = 0;

        boqItems.forEach(item => {
            const uCode = mappings[item.id] || item.id.substring(0, 1);
            const l1Code = uCode.substring(0, 1);
            const l1 = uniformatData.find(u => u.code === l1Code) || { title: 'Unknown', color: '#888' };
            const taskLinks = tasks.filter(t => (links[t.id] || []).includes(item.id));
            const isLinked = taskLinks.length > 0;
            if (isLinked) linkedCount++;

            const itemValue = (item.qty || 0) * (item.rate || 0);
            totalBoqValue += itemValue;

            // Calculate progress based on linked tasks
            let progress = 0;
            if (isLinked) {
                const totalProgress = taskLinks.reduce((sum, t) => sum + (t.progress || 0), 0);
                progress = totalProgress / taskLinks.length;
            }
            const workDone = itemValue * (progress / 100);
            totalWorkDone += workDone;

            rows += `
                <tr>
                    <td><strong>${uCode}</strong></td>
                    <td>
                        <div style="font-weight:bold; color:${l1.color};">${item.description}</div>
                        <div style="font-size:10px; color:#666;">Category: ${l1.title} | Value: ${itemValue.toLocaleString()} AED</div>
                    </td>
                    <td>
                        ${isLinked ? taskLinks.map(t => `
                            <div style="margin-bottom:4px; padding:2px 5px; background:#f0f7ff; border-radius:3px; display:flex; justify-content:space-between;">
                                <span>${t.name}</span>
                                <span style="font-weight:bold; color:#4363d8;">${t.progress || 0}%</span>
                            </div>
                        `).join('') : '<span style="color:#999;">No activities mapped</span>'}
                    </td>
                    <td style="text-align:right;">
                        <div style="font-weight:bold;">${workDone.toLocaleString(undefined, {minimumFractionDigits:2})}</div>
                        <div style="font-size:9px; color:#666;">(${progress.toFixed(1)}% Comp.)</div>
                    </td>
                </tr>
            `;
        });

        const coverage = boqItems.length > 0 ? Math.round((linkedCount / boqItems.length) * 100) : 0;
        const financialProgress = totalBoqValue > 0 ? ((totalWorkDone / totalBoqValue) * 100).toFixed(1) : 0;

        return `
            <div class="document-header">
                <div class="logo-container" style="background: white; border:none; display:flex; align-items:center; justify-content:center;">
                    <img src="${window.LOGO_BASE64 || ''}" style="max-height: 50px; max-width: 180px;">
                </div>
                <div class="project-info">
                    <strong>Project:</strong> ${project.projectDescription || project.name}<br>
                    <strong>Job Number:</strong> ${jobNo}<br>
                    <strong>Date:</strong> ${new Date().toLocaleDateString()}
                </div>
            </div>
            <div class="document-title">CBS-WBS INTEGRATION LOG (UNIFORMAT)</div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-top: 20px;">
                <div style="border: 1px solid #ddd; padding: 10px; border-radius: 6px; text-align: center;">
                    <div style="font-size: 16px; font-weight: bold; color: #1e6f5c;">${coverage}%</div>
                    <div style="font-size: 9px; color: #666; text-transform: uppercase;">Integration Coverage</div>
                </div>
                <div style="border: 1px solid #ddd; padding: 10px; border-radius: 6px; text-align: center;">
                    <div style="font-size: 16px; font-weight: bold; color: #1e6f5c;">${financialProgress}%</div>
                    <div style="font-size: 9px; color: #666; text-transform: uppercase;">Overall Progress</div>
                </div>
                <div style="border: 1px solid #ddd; padding: 10px; border-radius: 6px; text-align: center;">
                    <div style="font-size: 16px; font-weight: bold; color: #1e6f5c;">${totalWorkDone.toLocaleString(undefined, {maximumFractionDigits:0})}</div>
                    <div style="font-size: 9px; color: #666; text-transform: uppercase;">Work Done (AED)</div>
                </div>
                <div style="border: 1px solid #ddd; padding: 10px; border-radius: 6px; text-align: center;">
                    <div style="font-size: 16px; font-weight: bold; color: #1e6f5c;">${totalBoqValue.toLocaleString(undefined, {maximumFractionDigits:0})}</div>
                    <div style="font-size: 9px; color: #666; text-transform: uppercase;">Total Budget (AED)</div>
                </div>
            </div>
            <table class="output-table">
                <thead>
                    <tr>
                        <th style="width: 12%;">UniFormat</th>
                        <th style="width: 33%;">Item Description & Value</th>
                        <th style="width: 40%;">Matched Activities & Progress</th>
                        <th style="width: 15%; text-align:right;">Work Done</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
            <div style="margin-top: 40px; border-top: 1px solid #eee; padding-top: 20px; display: flex; justify-content: space-between; align-items: flex-end;">
                <div style="font-size: 10px; color: #999;">
                    <strong>Verification Date:</strong> ${new Date().toLocaleString()}<br>
                    <strong>Log ID:</strong> ${btoa(jobNo + '|INT|' + linkedCount).substring(0, 12)}
                </div>
                <div id="integration-qr-code" style="width: 70px; height: 70px;"></div>
            </div>
        `;
    }
};

window.ReportingModule = ReportingModule;