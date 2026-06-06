
//--- START OF FILE app.js ---
import { NotificationEngine } from './project_tabs/notification_engine.js';
import { NotificationAgent } from './project_tabs/notification_agent.js';
window.NotificationEngine = NotificationEngine;

// Global App object to hold shared state, DOM elements, and helper functions
// This MUST be defined before any of the tab modules are loaded.
const App = {
    currentProjectJobNo: null,
    currentInvoiceIndex: null,
    showAllInvoices: false,
    debugMode: false,
    DOMElements: {},
    ProjectTabs: {}, // To hold all the project tab modules
    formatCurrency: (num) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'AED' }).format(Math.round(num || 0)),
    formatDate: (dateString) => dateString ? new Date(dateString).toLocaleDateString('en-CA') : '',
    readFileAsDataURL: (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
            reader.readAsDataURL(file);
        });
    },
    setSelectOrOther: (selectEl, otherInputEl, value, otherValue) => {
        if (!selectEl || !otherInputEl) return;
        const optionExists = Array.from(selectEl.options).some(opt => opt.value === value);
        if (optionExists && value) {
            selectEl.value = value;
            otherInputEl.value = '';
            if (otherInputEl.parentElement) otherInputEl.parentElement.style.display = 'none';
        } else {
            selectEl.value = 'Other';
            otherInputEl.value = value || otherValue || '';
            if (otherInputEl.parentElement) otherInputEl.parentElement.style.display = 'block';
        }
    },
    formatDriveFileName: (filename, userRole, sizeInfo, category, subCategory, projectNo, projectType, expiryDate) => {
        const ext = filename.split('.').pop().toUpperCase();
        const sizeStr = typeof sizeInfo === 'number' ? Math.round(sizeInfo/1024) + 'KB' : sizeInfo || 'UnknownKB';
        const date = new Date().toLocaleDateString('en-CA');
        const expiry = expiryDate || 'none';
        return `${filename}|${userRole || 'User'}|${ext}|${sizeStr}|${date}|${category || 'None'}|${subCategory || 'None'}|${projectNo || 'none'}|${projectType || 'none'}|${expiry}`;
    }
};

// Explicitly expose App to globalThis
globalThis.App = App;

document.addEventListener('DOMContentLoaded', () => {
    let lastScrumCheck = new Date(); // For periodic checks

    // --- UI HELPER FOR PROGRESS MODALS ---
    const ProgressUI = {
        show: function(title) {
            let modal = document.getElementById('import-export-progress-modal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'import-export-progress-modal';
                modal.className = 'modal-overlay';
                modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px);';
                modal.innerHTML = `
                    <div style="background: white; padding: 25px; border-radius: 12px; width: 500px; max-width: 90%; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.2);">
                        <h3 id="progress-modal-title" style="margin-top: 0; margin-bottom: 20px; color: #1e293b; font-size: 1.3em;">...</h3>
                        <div style="width: 100%; height: 12px; background: #e2e8f0; border-radius: 10px; overflow: hidden; margin-bottom: 15px;">
                            <div id="progress-modal-bar" style="width: 0%; height: 100%; background: #3b82f6; transition: width 0.2s ease-out;"></div>
                        </div>
                        <p id="progress-modal-status" style="margin: 0 0 15px 0; color: #475569; font-weight: 600; font-size: 0.95em;">...</p>
                        <div id="progress-modal-log" style="text-align: left; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 12px; border-radius: 6px; font-size: 0.85em; color: #334155; max-height: 180px; overflow-y: auto; font-family: 'Courier New', Courier, monospace; line-height: 1.6;">
                        </div>
                    </div>
                `;
                document.body.appendChild(modal);
            }
            document.getElementById('progress-modal-title').textContent = title;
            document.getElementById('progress-modal-log').innerHTML = '';
            document.getElementById('progress-modal-bar').style.width = '0%';
            modal.style.display = 'flex';
        },
        update: async function(percent, statusMsg, logMsg) {
            document.getElementById('progress-modal-bar').style.width = percent + '%';
            if (statusMsg) document.getElementById('progress-modal-status').textContent = statusMsg;
            if (logMsg) {
                const logEl = document.getElementById('progress-modal-log');
                logEl.innerHTML += `<div><span style="color:#3b82f6; font-weight:bold;">&gt;</span> ${logMsg}</div>`;
                logEl.scrollTop = logEl.scrollHeight;
            }
            await new Promise(r => setTimeout(r, 60)); // Yield to let DOM paint
        },
        error: function(errMsg) {
            const logEl = document.getElementById('progress-modal-log');
            if (logEl) {
                logEl.innerHTML += `<div style="color:#ef4444; font-weight:bold; margin-top:5px;">❌ Error: ${errMsg}</div>`;
                logEl.scrollTop = logEl.scrollHeight;
            }
        },
        hide: function() {
            const modal = document.getElementById('import-export-progress-modal');
            if (modal) modal.style.display = 'none';
        }
    };

    // --- BULLETIN MODULE ---
    const Bulletin = (() => {
        async function log(title, body) {
            const newItem = { title, body, timestamp: new Date() };
            await DB.addBulletinItem(newItem);
            await render();
        }
        async function render() {
            const items = await DB.getBulletinItems(20);
            const container = App.DOMElements['bulletin-list'];
            if (!container) return;
            if (items.length === 0) {
                container.innerHTML = '<p style="color: #888; text-align: center; padding-top: 20px;">No recent activity.</p>';
            } else {
                container.innerHTML = items.map(item => `
            <div class="bulletin-item">
                <div class="bulletin-item-header">
                    <span class="bulletin-item-title">${item.title}</span>
                    <span class="bulletin-item-time">${new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div class="bulletin-item-body">${item.body}</div>
            </div>`).join('');
            }
        }
        return { log, render };
    })();
    App.Bulletin = Bulletin; // Make it globally accessible

     const DashboardCalendar = (() => {
        let calendarDate = new Date();
        function changeMonth(offset) {
            calendarDate.setMonth(calendarDate.getMonth() + offset);
            render();
        }
        async function render() {
            const allStaff = await DB.getAllHRData();
            const eventsByDate = {};
            if (Array.isArray(allStaff)) {
                allStaff.forEach(staff => {
                    let leaves = staff.leaves || [];
                    if (!Array.isArray(leaves)) {
                        leaves = leaves.item ? (Array.isArray(leaves.item) ? leaves.item : [leaves.item]) : [leaves];
                    }
                    leaves.forEach(leave => {
                        if (!leave || !leave.startDate || !leave.endDate) return;
                        let currentDate = new Date(leave.startDate);
                        const endDate = new Date(leave.endDate);
                        if (isNaN(currentDate.getTime()) || isNaN(endDate.getTime())) return;
                        
                        endDate.setDate(endDate.getDate() + 1);
                        while (currentDate < endDate) {
                            const dateKey = currentDate.toDateString();
                            if (!eventsByDate[dateKey]) {
                                eventsByDate[dateKey] = [];
                            }
                            eventsByDate[dateKey].push(staff.name);
                            currentDate.setDate(currentDate.getDate() + 1);
                        }
                    });
                });
            }
            App.DOMElements['dash-cal-month-year'].textContent = calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' });
            const gridBody = App.DOMElements['dash-cal-body'];
            gridBody.innerHTML = '';
            const year = calendarDate.getFullYear();
            const month = calendarDate.getMonth();
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const firstDayOfMonth = new Date(year, month, 1);
            const startDayOfWeek = firstDayOfMonth.getDay();
            const currentDay = new Date(firstDayOfMonth);
            currentDay.setDate(currentDay.getDate() - startDayOfWeek);
            for (let i = 0; i < 42; i++) {
                const dayCell = document.createElement('div');
                dayCell.className = 'dash-cal-day';
                const dayNum = document.createElement('span');
                dayNum.className = 'dash-cal-day-num';
                dayNum.textContent = currentDay.getDate();
                dayCell.appendChild(dayNum);
                if (currentDay.getMonth() !== month) dayCell.classList.add('other-month');
                if (currentDay.getTime() === today.getTime()) dayCell.classList.add('today');
                const dateKey = currentDay.toDateString();
                if (eventsByDate[dateKey]) {
                    dayCell.classList.add('on-leave');
                    dayCell.title = `On Leave:\n${eventsByDate[dateKey].join('\n')}`;
                }
                gridBody.appendChild(dayCell);
                currentDay.setDate(currentDay.getDate() + 1);
            }
        }
        return { render, changeMonth };
    })();

    // --- INITIALIZATION ---
    async function main() {
        try {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js';
            await DB.init();

            // Set initial debug mode if no projects exist
            const allProjects = await DB.getAllProjects();
            if (allProjects.length === 0) {
                App.debugMode = true;
            }

            cacheDOMElements();
            
            const initAllTabs = () => {
                // Main tab
                if (App.ProjectTabs.Main && App.ProjectTabs.Main.init) {
                    App.ProjectTabs.Main.init();
                } else if (window.ProjectTabsMain) {
                    window.ProjectTabsMain.init();
                }
                
                // Scope tab
                if (App.ProjectTabs.Scope && App.ProjectTabs.Scope.init) {
                    App.ProjectTabs.Scope.init();
                } else if (window.ProjectTabsScope) {
                    window.ProjectTabsScope.init();
                }
                
                // Fees tab
                if (App.ProjectTabs.Fees && App.ProjectTabs.Fees.init) {
                    App.ProjectTabs.Fees.init();
                } else if (window.ProjectTabsFees) {
                    window.ProjectTabsFees.init();
                }
                
                // Invoicing tab
                if (App.ProjectTabs.Invoicing && App.ProjectTabs.Invoicing.init) {
                    App.ProjectTabs.Invoicing.init();
                } else if (window.ProjectTabsInvoicing) {
                    window.ProjectTabsInvoicing.init();
                }
                
                // Documents tab
                if (App.ProjectTabs.Documents && App.ProjectTabs.Documents.init) {
                    App.ProjectTabs.Documents.init();
                } else if (window.ProjectTabsDocuments) {
                    window.ProjectTabsDocuments.init();
                }
                
                // Payment Cert tab
                if (App.ProjectTabs.PaymentCert && App.ProjectTabs.PaymentCert.init) {
                    App.ProjectTabs.PaymentCert.init();
                } else if (window.ProjectTabsPaymentCert) {
                    window.ProjectTabsPaymentCert.init();
                }
                
                // Schedule tab
                if (App.ProjectTabs.Schedule && App.ProjectTabs.Schedule.init) {
                    App.ProjectTabs.Schedule.init();
                } else if (window.ProjectTabsSchedule) {
                    window.ProjectTabsSchedule.init();
                }
                
                // Letters tab
                if (App.ProjectTabs.Letters && App.ProjectTabs.Letters.init) {
                    App.ProjectTabs.Letters.init();
                } else if (window.ProjectTabsLetters) {
                    window.ProjectTabsLetters.init();
                }
                
                // Tools tab
                if (App.ProjectTabs.Tools && App.ProjectTabs.Tools.init) {
                    App.ProjectTabs.Tools.init();
                } else if (window.ProjectTabsTools) {
                    window.ProjectTabsTools.init();
                }
            };

            initAllTabs();
            
            updateDebugModeVisibility();
            Object.values(App.ProjectTabs).forEach(module => module.init?.());
            
            initResizer();
            setupEventListeners();
            await renderDashboard();
            await DashboardCalendar.render();
            await Bulletin.render();
            
            // Legacy bulletin checks can still run periodically if needed, 
            // but the Agent handles major notifications.
            setInterval(checkForUpdates, 30 * 60 * 1000); 
            
            // Log procurement login details for quick access
            if (window.DEFAULT_CREDENTIALS) {
                console.log("%c PROCUREMENT LOGIN DETAILS %c", "background: #28a745; color: white; padding: 2px 5px; border-radius: 3px; font-weight: bold;", "");
                console.log("User:", window.DEFAULT_CREDENTIALS.contractor.user);
                console.log("Pass:", window.DEFAULT_CREDENTIALS.contractor.pass);
                console.log("----------------------------");
            }
        } catch (error) {
            console.error("Fatal Error initializing application:", error);
            const errDiv = document.createElement('div');
            errDiv.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; padding:40px; text-align:center; color:red; background:white; z-index:10000;';
            errDiv.innerHTML = `<h2>Application Failed to Start</h2><p>Could not initialize the database. Please try clearing your browser's cache and site data for this page and try again.</p><p><i>Error: ${error.message}</i></p>`;
            document.body.appendChild(errDiv);
        }
        // Initialize and start the background Notification Agent
        const agent = new NotificationAgent();
        window.notificationAgent = agent; // Global for debugging
        await agent.start();
    }

    // Helper to refresh Design Studio selector
    App.refreshDesignStudioSelector = async function () {
        const projects = await DB.getAllProjects();
        // Filter for projects that are typically design-focused
        const designProjects = projects.filter(p => !(p.scopeOfWorkTypes?.['Modification'] || p.scopeOfWorkTypes?.['AOR Service']));
        const selector = App.DOMElements['design-project-selector'];
        if (!selector) return;

        const currentValue = selector.value; // Save current selection
        selector.innerHTML = '<option value="">-- All Projects (Cumulative View) --</option>';
        designProjects.forEach(p => {
            const isSelected = p.jobNo === currentValue ? ' selected' : '';
            selector.innerHTML += `<option value="${p.jobNo}"${isSelected}>${p.jobNo} - ${p.projectDescription || p.clientName}</option>`;
        });
    };

    async function checkForUpdates() {
        console.log("Checking for updates...");
        const allScrumData = await DB.getAllScrumData();
        const now = new Date();
        for (const scrum of allScrumData) {
            for (const task of scrum.tasks) {
                const dueDate = new Date(task.dueDate);
                if (dueDate >= lastScrumCheck && dueDate < now && task.status !== 'Done') {
                    Bulletin.log('Task Nearing Due Date', `Task "<strong>${task.name}</strong>" for project <strong>${scrum.jobNo}</strong> is due today.`);
                }
            }
        }
        
        try {
             await NotificationEngine.processScheduledReminders();
         } catch (err) {
            console.error('Error running scheduled reminders:', err);
         }

        lastScrumCheck = now;
        console.log("Update check complete.");
    }

    // --- VIEW MANAGEMENT ---
    function showView(viewId) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const viewToShow = App.DOMElements[viewId];
        if (viewToShow) viewToShow.classList.add('active');
        updateDebugModeVisibility(); // Ensure button visibility is correct on view change
    }

    function showDashboard() {
        App.currentProjectJobNo = null;
        App.currentInvoiceIndex = null;
        App.ProjectTabs.PaymentCert.resetPreviewState?.(); // Reset payment cert preview state
        showView('dashboard-view');
        renderDashboard();
    }
    
    function showProjectView() {
        showView('project-view');
    }

    function generateScrumProgressBarHtml(scrumData) {
        if (!scrumData || !Array.isArray(scrumData.tasks) || scrumData.tasks.length === 0) {
            return '';
        }
        const totalTasks = scrumData.tasks.length;
        const completedTasksByDept = scrumData.tasks.reduce((acc, task) => {
            if (task.status === 'Done') {
                const dept = task.department || 'Default';
                if (!acc[dept]) acc[dept] = 0;
                acc[dept]++;
            }
            return acc;
        }, {});

        let segmentsHtml = '';
        let totalDone = 0;
        const departments = Object.keys(completedTasksByDept).sort();

        for (const dept of departments) {
            const doneCount = completedTasksByDept[dept];
            totalDone += doneCount;
            const percentage = (doneCount / totalTasks) * 100;
            const color = DEPARTMENT_COLORS[dept] || DEPARTMENT_COLORS['Default'];
            segmentsHtml += `<div class="scrum-progress-segment" style="width: ${percentage}%; background-color: ${color};" title="${dept}: ${doneCount} tasks"></div>`;
        }

        const overallProgress = totalTasks > 0 ? (totalDone / totalTasks) * 100 : 0;
        const overallTitle = `Overall Scrum Progress: ${totalDone}/${totalTasks} tasks completed (${overallProgress.toFixed(1)}%).`;
        return `<div class="scrum-progress-bar" title="${overallTitle}">${segmentsHtml}</div>`;
    }

    // --- DASHBOARD FUNCTIONS ---
    async function renderDashboard() {
        const allProjects = await DB.getAllProjects();
        const allSiteData = await DB.getAllSiteData();
        const siteDataMap = new Map(allSiteData.map(data => [data.jobNo, data]));

        await updateDashboardSummary(allProjects);

        const tbody = App.DOMElements['project-list-body'];
        tbody.innerHTML = '';
        if (allProjects.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 20px;">No projects found. Use "+ New Sample" to add a demo project or "Import Master" to add your own.</td></tr>';
            return;
        }

        const showArchived = document.getElementById('toggle-archived-projects-btn')?.checked;
        const archivedCount = allProjects.filter(p => p.archived).length;
        const archivedCountEl = document.getElementById('archived-projects-count');
        if(archivedCountEl) archivedCountEl.textContent = archivedCount;

        const searchTerm = App.DOMElements['search-box'].value.toLowerCase().trim();
        const searchWords = searchTerm.split(' ').filter(word => word.length > 0);

        const filteredProjects = allProjects.filter(p => {
            if (!showArchived && p.archived) return false;
            
            if (searchWords.length === 0) return true;
            const projectDataToSearch = [p.clientName, p.plotNo, p.jobNo, p.projectType, p.area, ...(p.invoices || []).map(inv => inv.no)].filter(Boolean).join(' ').toLowerCase();
            return searchWords.every(word => projectDataToSearch.includes(word));
        });

        for (const p of filteredProjects.sort((a, b) => b.jobNo.localeCompare(a.jobNo))) {
            const row = tbody.insertRow();
            row.dataset.jobNo = p.jobNo;
            const siteData = siteDataMap.get(p.jobNo) || {};
            const siteStatus = siteData.status || 'N/A';
            const progress = siteData.progress || 0;
            const revNo = p.revNo || 'R0';
            const officeStatusClass = String(p.projectStatus || 'pending').toLowerCase().replace(/ /g, '-');
            const siteStatusClass = String(siteStatus).toLowerCase().replace(/ /g, '-');

            const scrumData = await DB.getScrumData(p.jobNo);
            const scrumProgressHtml = generateScrumProgressBarHtml(scrumData);

            const statusHtml = `<div>Office: <span class="status-${officeStatusClass}">${p.projectStatus || 'Pending'}</span></div> <div style="margin-top:4px;">Site: <span class="status-${siteStatusClass}">${siteStatus}</span></div> <div class="progress-bar-container" style="height:14px; margin-top:4px;"><div class="progress-bar" style="width:${progress}%; height:14px; font-size:0.7em;">${progress}%</div></div>${scrumProgressHtml}`;

            const masterFiles = await DB.getFiles(p.jobNo, 'master');
            const affectionPlanFile = masterFiles.find(f => f.subCategory === 'affection_plan');
            const docHtml = affectionPlanFile ? `<a href="#" class="file-link" data-file-id="${affectionPlanFile.id}">Affection Plan</a>` : `<span class="file-link not-available">Affection Plan</span>`;

            const invoicesToDisplay = App.showAllInvoices ? (p.invoices || []) : (p.invoices || []).filter(inv => inv.status === 'Raised' || inv.status === 'Pending');
            const invoiceDetailsHtml = invoicesToDisplay.length > 0 ? invoicesToDisplay.map(inv => `<div class="invoice-row status-${String(inv.status || '').toLowerCase()}"><span><b>${inv.no}</b></span><span>${inv.date}</span><span style="font-weight:bold; text-align:right;">${App.formatCurrency(parseFloat(inv.total || 0))}</span><span>(${inv.status})</span></div>`).join('') : (App.showAllInvoices ? 'No invoices' : 'No pending invoices');

            let actionsHtml = `<button class="edit-btn">View/Edit</button>`;
            if (p.projectStatus === 'Under Supervision') {
                actionsHtml += `<button class="bill-monthly-btn secondary-button" data-job-no="${p.jobNo}">+ Monthly Inv</button>`;
            }
            if (!p.driveFolderId) {
                actionsHtml += `<button class="init-drive-btn secondary-button" data-job-no="${p.jobNo}" style="background: #e0f2fe; color: #0369a1; border-color: #bae6fd;">☁️ Init Drive</button>`;
            }
            actionsHtml += `<button class="archive-btn secondary-button" data-job-no="${p.jobNo}" style="margin-top: 5px;">${p.archived ? 'Unarchive' : 'Archive'}</button>`;

            row.innerHTML = `<td><b>${p.jobNo}</b><br><small style="color:#666">(${revNo})</small></td><td>${p.clientName}<br><small>${p.clientMobile || ''}</small></td><td>${p.plotNo}<br><small><b>${p.projectType || 'N/A'}</b> / ${p.agreementDate || ''}</small></td><td>${statusHtml}</td><td>${docHtml}</td><td><div class="invoice-container">${invoiceDetailsHtml}</div></td><td style="display: flex; flex-direction: column; gap: 5px;">${actionsHtml}</td>`;
        }
    }


    async function updateDashboardSummary(projects) {
        // --- Project Count Summary ---
        const totalProjects   = projects.filter(p => !p.archived).length;
        const completedProjects = projects.filter(p => p.projectStatus === 'Completed' && !p.archived).length;
        const runningProjects = projects.filter(p => !p.archived && p.projectStatus && !['Completed', 'Cancelled'].includes(p.projectStatus)).length;
        const elTotal = document.getElementById('proj-count-total');
        const elRun   = document.getElementById('proj-count-running');
        const elDone  = document.getElementById('proj-count-completed');
        if (elTotal) elTotal.textContent = totalProjects;
        if (elRun)   elRun.textContent   = runningProjects;
        if (elDone)  elDone.textContent  = completedProjects;

        let totalPendingAmount = 0, pendingInvoiceCount = 0, totalOnHoldAmount = 0, lastPaidInvoice = null; 
        let totalBUA = 0;
        let supervisionBUA = 0;
        let progressBUA = 0;

        projects.forEach(p => {
            const area = parseFloat(p.builtUpArea) || 0;
            const status = p.projectStatus || '';

            if (status === 'Under Supervision') supervisionBUA += area;
            if (status === 'In Progress' || status === 'Design Stage') progressBUA += area;

            if (status !== 'Completed' && status !== 'Cancelled') {
                totalBUA += area;
            }
        });

        document.getElementById('total-bua-display').textContent = `${totalBUA.toLocaleString()} sq.ft`;
        document.getElementById('bua-supervision').textContent = supervisionBUA.toLocaleString();
        document.getElementById('bua-progress').textContent = progressBUA.toLocaleString();
        
        projects.forEach(p => {
            (p.invoices || []).forEach(inv => {
                if (inv.status === 'Paid' && inv.paymentDetails) {
                    if (!lastPaidInvoice || new Date(inv.paymentDetails.date) > new Date(lastPaidInvoice.paymentDetails.date)) {
                        lastPaidInvoice = inv;
                    }
                } else if (inv.status === 'Raised' || inv.status === 'Pending') {
                    pendingInvoiceCount++;
                    totalPendingAmount += parseFloat(inv.total || 0);
                } else if (inv.status === 'On Hold') {
                    totalOnHoldAmount += parseFloat(inv.total || 0);
                }
            });
        });

        App.DOMElements['pending-invoices-count'].textContent = pendingInvoiceCount;
        App.DOMElements['pending-invoices-amount'].textContent = ` ${App.formatCurrency(totalPendingAmount)}`;
        App.DOMElements['last-paid-amount'].textContent = lastPaidInvoice ? ` ${App.formatCurrency(lastPaidInvoice.paymentDetails.amountPaid)}` : 'N/A';
        App.DOMElements['on-hold-amount'].textContent = ` ${App.formatCurrency(totalOnHoldAmount)}`;

        const allMasterFiles = await DB.getAllFiles('master');
        const now = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(now.getDate() + 30);
        const expiringDocs = allMasterFiles.filter(file => {
            if (!file.expiryDate) return false;
            const expiry = new Date(file.expiryDate);
            return expiry >= now && expiry <= thirtyDaysFromNow;
        });
        App.DOMElements['expiring-documents-count'].textContent = expiringDocs.length;

        // Calculate Monthly financial trackers
        const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
        let monthlyIncome = 0;
        projects.forEach(p => {
            (p.invoices || []).forEach(inv => {
                if (inv.status === 'Paid' && inv.paymentDetails && inv.paymentDetails.date.substring(0, 7) === currentMonth) {
                    monthlyIncome += parseFloat(inv.paymentDetails.amountPaid || inv.total || 0);
                }
            });
        });

        const staffList = await DB.getAllHRData();
        const officeExpenses = await DB.getOfficeExpenses();

        const monthlyStaffSalaries = staffList.reduce((sum, s) => sum + (parseFloat(s.grossSalary) || 0), 0);
        const annualOfficeExpenses = officeExpenses.filter(e => e.frequency === 'annual').reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
        const proratedMonthlyOfficeExpenses = annualOfficeExpenses / 12;

        const directMonthlyExpenses = officeExpenses.filter(e => e.frequency === 'monthly').reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

        const totalMonthlyExpense = monthlyStaffSalaries + proratedMonthlyOfficeExpenses + directMonthlyExpenses;
        const monthlyBalance = monthlyIncome - totalMonthlyExpense;

        if (App.DOMElements['monthly-expense-total']) App.DOMElements['monthly-expense-total'].textContent = App.formatCurrency(totalMonthlyExpense);
        if (App.DOMElements['monthly-income-total']) App.DOMElements['monthly-income-total'].textContent = App.formatCurrency(monthlyIncome);
        if (App.DOMElements['monthly-balance-total']) App.DOMElements['monthly-balance-total'].textContent = App.formatCurrency(monthlyBalance);
    }

    async function showPendingInvoicesModal() {
        const allProjects = await DB.getAllProjects();
        const pendingInvoices = allProjects.flatMap(p =>
            (p.invoices || [])
                .filter(inv => inv.status === 'Raised' || inv.status === 'Pending')
                .map(inv => ({ ...inv, jobNo: p.jobNo, clientName: p.clientName, projectDescription: p.projectDescription }))
        );

        const listEl = App.DOMElements['pending-invoice-list'];
        if (pendingInvoices.length === 0) {
            listEl.innerHTML = '<p>No pending invoices found.</p>';
        } else {
            let tableHtml = `<table class="output-table"><thead><tr><th>Inv No.</th><th>Project</th><th>Client</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead><tbody>`;
            pendingInvoices.sort((a, b) => new Date(b.date) - new Date(a.date));
            tableHtml += pendingInvoices.map(inv => `<tr>
                <td>${inv.no}</td><td>${inv.projectDescription || inv.jobNo}</td><td>${inv.clientName}</td>
                <td>${App.formatDate(inv.date)}</td><td style="text-align:right;">${App.formatCurrency(inv.total)}</td>
                <td><span class="status-${inv.status.toLowerCase()}">${inv.status}</span></td>
            </tr>`).join('');
            tableHtml += '</tbody></table>';
            listEl.innerHTML = tableHtml;
        }
        App.DOMElements['pending-invoice-modal'].style.display = 'flex';
    }

    async function showExpiringDocumentsModal() {
        const allFiles = await DB.getAllFiles();
        const allProjects = await DB.getAllProjects();
        const projectMap = new Map(allProjects.map(p => [p.jobNo, p]));

        const now = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(now.getDate() + 30);

        const expiringDocs = allFiles.filter(file => {
            if (!file.expiryDate) return false;
            const expiry = new Date(file.expiryDate);
            return expiry >= now && expiry <= thirtyDaysFromNow;
        });

        const listEl = App.DOMElements['expiring-documents-list'];
        if (expiringDocs.length === 0) {
            listEl.innerHTML = '<p>No documents are expiring in the next 30 days.</p>';
        } else {
            let tableHtml = `<table class="output-table"><thead><tr><th>Document</th><th>Project</th><th>Job No</th><th>Expiry Date</th><th>Days Left</th></tr></thead><tbody>`;
            expiringDocs.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
            tableHtml += expiringDocs.map(doc => {
                const expiry = new Date(doc.expiryDate);
                const daysLeft = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
                const daysLeftClass = daysLeft <= 7 ? 'danger' : (daysLeft <= 15 ? 'warning' : '');
                const project = projectMap.get(doc.jobNo);
                return `<tr>
                <td>${doc.name}</td><td>${project?.projectDescription || doc.jobNo}</td><td>${doc.jobNo}</td>
                <td>${App.formatDate(doc.expiryDate)}</td><td class="${daysLeftClass}">${daysLeft}</td>
            </tr>`;
            }).join('');
            tableHtml += '</tbody></table>';
            listEl.innerHTML = tableHtml;
        }
        App.DOMElements['expiring-documents-modal'].style.display = 'flex';
    }

    // --- All Projects Report Modal & Quick Billing ---
    async function showAllProjectsReportModal() {
        const allProjects = await DB.getAllProjects();
        const projectListContainer = App.DOMElements['all-projects-report-project-list'];
        projectListContainer.innerHTML = '';
        allProjects
            .sort((a, b) => b.jobNo.localeCompare(a.jobNo))
            .forEach(p => {
                projectListContainer.innerHTML += `
                <label><input type="checkbox" name="reportProject" value="${p.jobNo}"> ${p.jobNo} - ${p.projectDescription || p.clientName}</label>
            `;
            });
        App.DOMElements['all-projects-report-modal'].style.display = 'flex';
    }

    async function generateAndShowMultiReport() {
        const previewContainer = App.DOMElements['all-projects-report-preview-container'];
        previewContainer.innerHTML = '<h3>Generating Combined Report... Please Wait</h3>';

        const selectedProjectIds = Array.from(document.querySelectorAll('input[name="reportProject"]:checked')).map(cb => cb.value);
        const selectedSections = Array.from(document.querySelectorAll('input[name="multiReportSection"]:checked')).map(cb => cb.value);

        if (selectedProjectIds.length === 0) {
            previewContainer.innerHTML = '<p>Please select at least one project.</p>';
            return;
        }

        let combinedHtml = '';
        const allStaff = await DB.getAllHRData();

        for (const jobNo of selectedProjectIds) {
            const project = await DB.getProject(jobNo);
            const siteData = await DB.getSiteData(jobNo);
            const scrumData = await DB.getScrumData(jobNo);
            const feeDistribution = App.ProjectTabs.Fees.getFeeDistribution(project);

            const reportData = { project, siteData, scrumData, allStaff, feeDistribution, selectedSections };

            let singleReportHtml = PROJECT_DOCUMENT_TEMPLATES.projectReport(reportData);
            singleReportHtml = singleReportHtml
                .replace('<div class="document-preview a4">', `<div class="report-section" style="page-break-after: always;">`)
                .replace(/<\/div>$/, '</div>');

            combinedHtml += singleReportHtml;
        }

        previewContainer.innerHTML = combinedHtml;
        App.DOMElements['download-multi-report-pdf-btn'].style.display = 'block';
    }

    async function handleQuickBillMonthly(jobNo) {
        if (!confirm(`This will raise a new monthly supervision invoice for project ${jobNo}. Continue?`)) {
            return;
        }

        const project = await DB.getProject(jobNo);
        if (!project) {
            alert("Error: Project not found.");
            return;
        }

        // Fee distribution calculation
        const totalConsultancyFee = (project.remunerationType === 'lumpSum') ? (project.lumpSumFee || 0) : ((project.builtUpArea || 0) * (project.constructionCostRate || 0) * ((project.consultancyFeePercentage || 0) / 100));
        const designFeeSplit = project.designFeeSplit || 60;
        const supervisionFeePortion = totalConsultancyFee * ((100 - designFeeSplit) / 100);
        const monthlySupervisionFee = supervisionFeePortion / (project.constructionDuration || 1);

        // Determine the next month to bill
        const allInvoiceItems = (project.invoices || []).flatMap(inv => inv.items || []);
        const billedRegularMonths = allInvoiceItems.filter(item => item.type === 'supervision' && (item.supervisionType === 'regular' || !item.supervisionType)).length;
        const billedExtendedMonths = allInvoiceItems.filter(item => item.type === 'supervision' && item.supervisionType === 'extended').length;

        let newItem;
        if (billedRegularMonths < project.constructionDuration) {
            const nextMonthNumber = billedRegularMonths + 1;
            newItem = {
                type: 'supervision', supervisionType: 'regular',
                description: `${nextMonthNumber}st payment on Monthly Supervision fees (Month ${nextMonthNumber} of ${project.constructionDuration})`,
                amount: monthlySupervisionFee
            };
        } else {
            const nextExtendedMonthNumber = billedExtendedMonths + 1;
            newItem = {
                type: 'supervision', supervisionType: 'extended',
                description: `Extended Supervision Fee - Month ${nextExtendedMonthNumber}`,
                amount: project.extendedSupervisionFee
            };
        }

        // Create and save the new invoice
        const lastInvNo = (project.invoices || []).reduce((max, inv) => {
            const num = parseInt(inv.no.split('-').pop(), 10);
            return !isNaN(num) ? Math.max(max, num) : max;
        }, 0);
        const newInvoiceNo = `UA-${project.jobNo.split('/').pop()}-${String(lastInvNo + 1).padStart(2, '0')}`;

        const subtotal = newItem.amount;
        const vat = subtotal * ((project.vatRate || 5) / 100);
        const total = subtotal + vat;

        const newInvoice = {
            no: newInvoiceNo,
            date: new Date().toISOString().split('T')[0],
            type: 'Tax Invoice',
            status: 'Raised',
            items: [newItem],
            subtotal, vat, total
        };

        if (!project.invoices) project.invoices = [];
        project.invoices.push(newInvoice);
        await DB.putProject(project);

        alert(`Invoice ${newInvoiceNo} for ${App.formatCurrency(total)} has been raised successfully.`);
        Bulletin.log('Invoice Raised', `Quick-billed invoice <strong>${newInvoiceNo}</strong> for project <strong>${jobNo}</strong>.`);

        await renderDashboard();
    }

    async function handleInitDrive(jobNo) {
        const project = await DB.getProject(jobNo);
        if (!project) return;
        
        try {
            const settings = JSON.parse(localStorage.getItem('erp_drive_settings') || '{}');
            if (!settings.googleRootId) {
                alert("Please configure Google Drive Root ID in the Tools tab first.");
                return;
            }

            const btn = document.querySelector(`.init-drive-btn[data-job-no="${jobNo}"]`);
            if (btn) {
                btn.disabled = true;
                btn.textContent = '⌛ Creating...';
            }

            const results = await DriveManager.initializeProjectHierarchy(project);
            project.driveFolderId = results.google.id;
            if (results.oneDrive) project.oneDriveFolderId = results.oneDrive.id;
            
            // Upload Project Summary Doc
            const projectSummary = `
PROJECT DETAILS
=================
Job No: ${project.jobNo}
Client Name: ${project.clientName || 'N/A'}
Project Status: ${project.projectStatus || 'N/A'}
Agreement Date: ${project.agreementDate || 'N/A'}
Plot No: ${project.plotNo || 'N/A'}
Project Value: ${App.formatCurrency ? App.formatCurrency(project.projectValue || 0) : (project.projectValue || 0)}
Department: ${project.assignedDepartment || 'N/A'}
=================
Generated by Urban Axis ERP
            `.trim();
            
            try {
                await DriveManager.uploadGoogleDriveFile('Project_Summary.txt', 'text/plain', projectSummary, results.google.id);
            } catch (e) {
                console.warn("Folder created but failed to upload project summary:", e);
            }
            
            await DB.putProject(project);
            await renderDashboard();
            
            alert(`Cloud folders created and summary uploaded for project ${jobNo}`);
            Bulletin.log('Cloud Drive Initialized', `Created folder structure and uploaded summary for project <strong>${jobNo}</strong>.`);
        } catch (err) {
            console.error("Failed to initialize drive folders:", err);
            alert("Error: " + err.message);
            await renderDashboard();
        }
    }

    // --- DATA I/O ---
    async function handleProjectFileImport(event) {
        const file = event.target.files[0]; if (!file) return;
        let xmlString = await file.text();
        
        if (xmlString.includes('<encrypted_export>')) {
            if (typeof CryptoJS === 'undefined') {
                alert("CryptoJS is not loaded. Cannot decrypt this file.");
                return;
            }
            const pass = prompt("This export file is encrypted. Please enter the decryption password:");
            if (!pass) {
                event.target.value = '';
                return;
            }
            try {
                const match = xmlString.match(/<data>(.*?)<\/data>/s);
                if (match && match[1]) {
                    const decrypted = CryptoJS.AES.decrypt(match[1].trim(), pass).toString(CryptoJS.enc.Utf8);
                    if (!decrypted) throw new Error("Incorrect password or corrupted file.");
                    xmlString = decrypted;
                } else {
                    throw new Error("Invalid encrypted file format.");
                }
            } catch (e) {
                alert("Decryption failed: " + e.message);
                event.target.value = '';
                return;
            }
        }

        const parsedData = typeof loadProjectsFromXmlString === 'function' ? loadProjectsFromXmlString(xmlString) : window.loadProjectsFromXmlString(xmlString);
        
        if (parsedData && (parsedData.projects?.length || parsedData.systemSettings)) {
            const projectCount = parsedData.projects?.length || 0;
            if (confirm(`This will import/update ${projectCount} projects and restore system settings. Continue?`)) {
                
                ProgressUI.show('Importing Local Data');
                await ProgressUI.update(10, 'Initializing Import...', 'Reading XML payload...');

                // 1. Process System Settings
                if (parsedData.systemSettings) {
                    await ProgressUI.update(15, "Loading System Settings...", "Applying global configurations...");
                    App.ProjectTabs.Tools.populateTabData?.({ ...parsedData.systemSettings, jobNo: 'GLOBAL' });
                }

                // 2. Process Projects
                if (parsedData.projects) {
                    for (let i = 0; i < parsedData.projects.length; i++) {
                        const p = parsedData.projects[i];
                        const progress = 15 + Math.round((i / projectCount) * 75);
                        await ProgressUI.update(progress, `Importing project ${i + 1} of ${projectCount}...`, `Processing: ${p.jobNo}`);
                        await DB.processProjectImport(p);
                    }
                }
                
                await ProgressUI.update(95, "Finalizing Dashboard...", "Re-rendering UI views...");
                await renderDashboard();
                
                await ProgressUI.update(100, "Import Complete!", `✓ Successfully imported ${projectCount} projects.`);
                await new Promise(r => setTimeout(r, 1000));
                ProgressUI.hide();
                
                alert(`Imported ${projectCount} projects and applied system settings.`);
                Bulletin.log('Master File Import', `Imported <strong>${projectCount}</strong> projects and global settings.`);
            }
        } else { alert('Could not parse XML file.'); }
        event.target.value = '';
    }

    async function handleSiteUpdateImport(event) {
        const file = event.target.files[0]; if (!file) return;
        const xmlString = await file.text();
        const parsedUpdates = typeof loadProjectsFromXmlString === 'function' ? loadProjectsFromXmlString(xmlString) : window.loadProjectsFromXmlString(xmlString);
        if (parsedUpdates && parsedUpdates.projects && parsedUpdates.projects.length) {
            if (confirm(`This will import site updates for ${parsedUpdates.projects.length} projects. Continue?`)) {
                for (const update of parsedUpdates.projects) await DB.processSiteUpdateImport(update);
                await renderDashboard();
                alert(`Imported site updates for ${parsedUpdates.projects.length} projects.`);
                Bulletin.log('Site Data Import', `Imported updates for <strong>${parsedUpdates.projects.length}</strong> projects.`);
            }
        } else { alert('Could not parse site update XML file.'); }
        event.target.value = '';
    }

    function updateDebugModeVisibility() {
        const btn = document.getElementById('load-sample-xml-btn');
        if (btn) {
            btn.style.display = App.debugMode ? 'block' : 'none';
        }
        // Force update checkbox in tools tab if it exists
        const checkbox = document.getElementById('debug-mode-checkbox');
        if (checkbox) {
            checkbox.checked = App.debugMode;
        }
    }
    App.updateDebugModeVisibility = updateDebugModeVisibility;

    async function handleLoadSampleXml() {
        try {
            const response = await fetch('sample.xml');
            if (!response.ok) {
                // Fallback to UrbanAxisProjects.xml if sample.xml not found
                const fallback = await fetch('UrbanAxisProjects.xml');
                if (!fallback.ok) throw new Error('sample.xml not found.');
                const xmlString = await fallback.text();
                await processSampleImport(xmlString);
            } else {
                const xmlString = await response.text();
                await processSampleImport(xmlString);
            }
        } catch (error) {
            console.error("Error loading sample.xml:", error);
            alert("Failed to load sample.xml. Please ensure it exists in the root directory.");
        }
    }

    async function processSampleImport(xmlString) {
        const parsedData = typeof loadProjectsFromXmlString === 'function' ? loadProjectsFromXmlString(xmlString) : window.loadProjectsFromXmlString(xmlString);
        if (parsedData && (parsedData.projects?.length || parsedData.systemSettings)) {
            const projectCount = parsedData.projects?.length || 0;
            if (parsedData.systemSettings) {
                App.ProjectTabs.Tools.populateTabData?.({ ...parsedData.systemSettings, jobNo: 'GLOBAL' });
            }
            if (parsedData.projects) {
                for (const p of parsedData.projects) await DB.processProjectImport(p);
            }
            await renderDashboard();
            alert(`Imported ${projectCount} sample projects.`);
            Bulletin.log('Sample Data Loaded', `Loaded <strong>${projectCount}</strong> projects from sample.xml.`);
        }
    }

    async function handleFileExport() {
        const modal = document.getElementById('master-export-modal');
        if (modal) {
            modal.style.display = 'flex';
        } else {
            // Fallback to legacy export if modal not found
            await executeMasterExport(true, true, false); 
        }
    }

    async function executeMasterExport(includeProjects, includeScrum, includeHR) {
        const exportButton = document.getElementById('execute-master-export-btn') || document.getElementById('save-to-file-btn');
        const originalText = exportButton ? exportButton.textContent : '';
        if (exportButton) {
            exportButton.disabled = true;
            exportButton.textContent = 'Gathering...';
        }

        try {
            ProgressUI.show('Exporting Local Data');
            await ProgressUI.update(5, 'Initializing...', 'Starting data collection...');

            const exportData = {
                exportDate: new Date().toISOString(),
                software: 'UrbanAxis Unified Dashboard',
                version: '20-IMM'
            };

            const separateFiles = document.getElementById('export-separate-files')?.checked;
            const encryptData = document.getElementById('export-encrypt-data')?.checked;
            const encryptPass = document.getElementById('export-encrypt-pass')?.value;

            if (encryptData && !encryptPass) {
                alert("Please enter a password to encrypt data.");
                ProgressUI.hide();
                return;
            }

            const downloadFile = (fileName, content) => {
                let finalContent = content;
                let finalExt = '.xml';
                
                if (encryptData) {
                    if (typeof CryptoJS !== 'undefined') {
                        const encrypted = CryptoJS.AES.encrypt(content, encryptPass).toString();
                        finalContent = `<?xml version="1.0" encoding="UTF-8"?>\n<encrypted_export>\n<data>${encrypted}</data>\n</encrypted_export>`;
                    } else {
                        throw new Error("CryptoJS not loaded. Cannot encrypt data.");
                    }
                }

                const blob = new Blob([finalContent], { type: 'text/xml' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName + finalExt;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            };

            const date = new Date().toISOString().split('T')[0];

            if (includeProjects) {
                await ProgressUI.update(20, 'Gathering projects...', 'Scanning internal DB records...');
                exportData.projects = await DB.getAllProjects();
                await ProgressUI.update(30, `Scanned Projects`, `✓ Found ${exportData.projects.length} projects.`);
                
                await ProgressUI.update(40, 'Gathering Site Data...', 'Scanning site metrics & BOQs...');
                exportData.siteData = await DB.getAllSiteData();
                await ProgressUI.update(50, `Scanned Site Data`, `✓ Found ${exportData.siteData.length} records.`);
                
                if (separateFiles) {
                    downloadFile(`Project_Data_${date}`, `<?xml version="1.0" encoding="UTF-8"?>\n<master_export>\n${objectToXml({ projects: exportData.projects, siteData: exportData.siteData })}\n</master_export>`);
                }
            }

            if (includeScrum) {
                await ProgressUI.update(60, 'Gathering scrum board data...', 'Extracting Kanban configurations...');
                const scrumBoard = await DB.getScrumBoardData();
                exportData.designScrum = scrumBoard.scrumData;
                if (exportData.designScrum) {
                     await ProgressUI.update(65, `Scanned Scrum Data`, `✓ Collected design tasks.`);
                }
                
                if (separateFiles) {
                    downloadFile(`Scrum_Data_${date}`, `<?xml version="1.0" encoding="UTF-8"?>\n<master_export>\n${objectToXml({ designScrum: exportData.designScrum })}\n</master_export>`);
                }
            }

            if (includeHR) {
                await ProgressUI.update(75, 'Gathering HR resources...', 'Extracting staff profiles and ledger logs...');
                const staff = await DB.getAllHRData();
                const expenses = await DB.getOfficeExpenses();
                await ProgressUI.update(80, `Scanned HR/Office`, `✓ Gathered ${staff.length} staff records and ${expenses.length} expenses.`);

                exportData.hrModule = {
                    staff: staff,
                    expenses: expenses,
                    offerLetters: await DB.getAllOfferLetters(),
                    leaves: await DB.getAll(DB.STORES.STAFF_LEAVES)
                };
                
                if (separateFiles) {
                    downloadFile(`HR_Data_${date}`, `<?xml version="1.0" encoding="UTF-8"?>\n<master_export>\n${objectToXml({ hrModule: exportData.hrModule })}\n</master_export>`);
                }
            }

            await ProgressUI.update(90, 'Generating XML content...', 'Serializing payload to XML format...');
            if (exportButton) exportButton.textContent = 'Generating XML...';
            await new Promise(r => setTimeout(r, 100)); // Yield to paint

            if (!separateFiles) {
                const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n<master_export>\n${objectToXml(exportData)}\n</master_export>`;
                
                await ProgressUI.update(100, 'Preparing download...', 'Sending payload to browser...');
                downloadFile(`Master_Export_${date}`, xmlContent);
            } else {
                 await ProgressUI.update(100, 'Downloads initiated...', 'Triggering multi-part file downloads...');
            }

            Bulletin.log('Master Export Successful', `Exported selected modules as XML.`);
            
            const modal = document.getElementById('master-export-modal');
            if (modal) modal.style.display = 'none';
            await new Promise(r => setTimeout(r, 1500)); // Wait before closing modal

        } catch (error) {
            console.error("Export Error:", error);
            ProgressUI.error(error.message);
            alert("Export failed: " + error.message);
        } finally {
            ProgressUI.hide();
            if (exportButton) {
                exportButton.disabled = false;
                exportButton.textContent = originalText || 'Export Data';
            }
        }
    }

    // --- CLOUD BACKUP LOGIC ---

    function showDriveSettingsDialog(onConnected) {
        const existing = document.getElementById('drive-settings-prompt-modal');
        if (existing) existing.remove();

        const cfg = window.DriveManager?.config || {};
        const modal = document.createElement('div');
        modal.id = 'drive-settings-prompt-modal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:20000;display:flex;align-items:center;justify-content:center;';
        modal.innerHTML = `
            <div style="background:#fff;padding:28px 32px;border-radius:12px;width:440px;max-width:95%;box-shadow:0 8px 32px rgba(0,0,0,0.18);font-family:sans-serif;">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:18px;">
                    <span style="font-size:28px;">&#9729;</span>
                    <div>
                        <h3 style="margin:0;font-size:1.15em;">Google Drive Not Connected</h3>
                        <p style="margin:4px 0 0;color:#888;font-size:0.85em;">Enter your Google Drive credentials to save your backup to the cloud.</p>
                    </div>
                </div>
                <label style="display:block;margin-bottom:6px;font-size:0.9em;font-weight:600;">Google OAuth Client ID</label>
                <input id="ds-prompt-client-id" type="text" placeholder="xxxxxxxx.apps.googleusercontent.com"
                    value="${cfg.gdClientId || ''}"
                    style="width:100%;box-sizing:border-box;padding:9px 12px;border:1px solid #ccc;border-radius:6px;font-size:0.9em;margin-bottom:14px;"/>
                <label style="display:block;margin-bottom:6px;font-size:0.9em;font-weight:600;">Google Drive Root Folder ID <span style="font-weight:400;color:#aaa;">(optional)</span></label>
                <input id="ds-prompt-root-id" type="text" placeholder="Folder ID from Drive URL"
                    value="${cfg.gdRootId || ''}"
                    style="width:100%;box-sizing:border-box;padding:9px 12px;border:1px solid #ccc;border-radius:6px;font-size:0.9em;margin-bottom:20px;"/>
                <div id="ds-prompt-error" style="color:#e53e3e;font-size:0.85em;margin-bottom:10px;display:none;"></div>
                <div style="display:flex;gap:10px;justify-content:flex-end;">
                    <button id="ds-prompt-cancel" style="padding:9px 18px;border:1px solid #ccc;background:#f7f7f7;border-radius:6px;cursor:pointer;">Cancel</button>
                    <button id="ds-prompt-connect" style="padding:9px 18px;background:#3b82f6;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:600;">&#128279; Connect &amp; Save</button>
                </div>
            </div>`;
        document.body.appendChild(modal);

        document.getElementById('ds-prompt-cancel').onclick = () => modal.remove();
        document.getElementById('ds-prompt-connect').onclick = async () => {
            const clientId = document.getElementById('ds-prompt-client-id').value.trim();
            const rootId = document.getElementById('ds-prompt-root-id').value.trim();
            const errEl = document.getElementById('ds-prompt-error');
            if (!clientId) { errEl.style.display = 'block'; errEl.textContent = 'Google Client ID is required.'; return; }
            errEl.style.display = 'none';
            
            window.DriveManager.saveConfig({ gdClientId: clientId, gdRootId: rootId });
            
            try {
                await window.DriveManager.initGD();
                await window.DriveManager.gdSignIn();
                modal.remove();
                onConnected();
            } catch(e) {
                errEl.style.display = 'block';
                errEl.textContent = 'Connection failed: ' + e.message;
            }
        };
    }
async function handleGDriveSync() {
        if (!window.DriveManager) {
            alert('DriveManager is not loaded.');
            return;
        }

        if (!window.DriveManager.config.gdClientId || !window.DriveManager.config.gdRootId) {
            showDriveSettingsDialog(() => handleGDriveSync());
            return;
        }

        const syncBtn = document.getElementById('gdrive-sync-btn');
        const originalText = syncBtn ? syncBtn.textContent : '🔄 GDrive Sync';
        if (syncBtn) { syncBtn.disabled = true; syncBtn.textContent = 'Syncing...'; }

        try {
            ProgressUI.show('Syncing Documents to Google Drive');
            await ProgressUI.update(5, 'Authenticating...', 'Verifying Google Drive session token...');
            
            if (!window.DriveManager.gdToken) {
                await window.DriveManager.gdSignIn();
            }

            const rootId = window.DriveManager.config.gdRootId;
            
            await ProgressUI.update(10, 'Gathering Files...', 'Fetching files from local database...');
            const allFiles = await DB.getAllFiles(); // Master & Site files
            
            let hrDocs = [];
            if (DB.getAllHRDocuments) {
                const docs = await DB.getAllHRDocuments();
                hrDocs.push(...docs);
            }
            
            const staffList = await DB.getAllHRData();
            staffList.forEach(staff => {
                if (staff.passportCopyUrl) hrDocs.push({ fileName: `Passport_${staff.name}.pdf`, fileUrl: staff.passportCopyUrl });
                if (staff.cvUrl) hrDocs.push({ fileName: `CV_${staff.name}.pdf`, fileUrl: staff.cvUrl });
                if (staff.documents) {
                    staff.documents.forEach(doc => hrDocs.push({ fileName: doc.fileName || `${doc.category}_${staff.name}.pdf`, fileUrl: doc.fileUrl }));
                }
            });

            let vendorDocs = [];
            const vendors = await DB.getAll(DB.STORES.VENDORS);
            vendors.forEach(vendor => {
                if (vendor.documents) {
                    vendor.documents.forEach(doc => vendorDocs.push({ 
                        fileName: doc.fileName || `VendorDoc_${vendor.companyName}.pdf`, 
                        fileUrl: doc.fileUrl || doc.dataUrl 
                    }));
                }
            });

            const projects = await DB.getAllProjects();
            const projectMap = new Map(projects.map(p => [p.jobNo, p]));

            await ProgressUI.update(15, 'Preparing Folders...', 'Checking root folders in Google Drive...');
            const hrFolder = await window.DriveManager.findOrCreateGoogleFolder('02_HR_MANAGEMENT', rootId);
            const vendorFolder = await window.DriveManager.findOrCreateGoogleFolder('04_VENDOR_MANAGEMENT', rootId);

            const totalFiles = allFiles.length + hrDocs.length + vendorDocs.length;
            if (totalFiles === 0) {
                await ProgressUI.update(100, 'Sync Complete', 'No files to sync.');
                await new Promise(r => setTimeout(r, 1500));
                return;
            }

            let processed = 0;
            const updateProgress = async (fileName) => {
                processed++;
                const pct = 15 + Math.round((processed / totalFiles) * 85);
                await ProgressUI.update(pct, `Uploading (${processed}/${totalFiles})`, `Uploading: ${fileName}`);
            };

            const getMimeType = (dataUrl, fallback) => {
                if (dataUrl && dataUrl.startsWith('data:')) return dataUrl.split(';')[0].split(':')[1];
                return fallback;
            };

            for (const file of allFiles) {
                if (!file.dataUrl) { processed++; continue; }
                let targetFolderId = rootId; 
                let mimeType = getMimeType(file.dataUrl, file.fileType || 'application/octet-stream');

                if (file.source === 'master' || file.source === 'site') {
                    const project = projectMap.get(file.jobNo);
                    if (project && project.driveFolderId) {
                        targetFolderId = project.driveFolderId;
                    } else if (project) {
                        const folderName = `${project.jobNo}_${project.projectDescription || project.clientName}`.replace(/[/\\?%*:|"<>]/g, '-');
                        const pFolder = await window.DriveManager.findOrCreateGoogleFolder(folderName, rootId);
                        project.driveFolderId = pFolder.id;
                        await DB.putProject(project);
                        targetFolderId = pFolder.id;
                    }
                } else if (file.source === 'vendor') {
                    targetFolderId = vendorFolder.id;
                }

                // Parse the pipe-separated name for categorization
                const parts = file.name.split('|');
                if (parts.length >= 7) {
                    const category = parts[5];
                    const subCategory = parts[6];
                    if (category && category !== 'None') {
                        const catFolder = await window.DriveManager.findOrCreateGoogleFolder(category, targetFolderId);
                        targetFolderId = catFolder.id;
                        if (subCategory && subCategory !== 'None') {
                            const subFolder = await window.DriveManager.findOrCreateGoogleFolder(subCategory, targetFolderId);
                            targetFolderId = subFolder.id;
                        }
                    }
                }

                await window.DriveManager.uploadGoogleDriveFile(file.name, mimeType, file.dataUrl, targetFolderId);
                await updateProgress(file.name);
            }

            for (const doc of hrDocs) {
                if (!doc.fileUrl) { processed++; continue; }
                const mimeType = getMimeType(doc.fileUrl, doc.fileType || 'application/pdf');
                const fileName = doc.fileName || `HR_Doc_${doc.description || doc.category}.pdf`;
                await window.DriveManager.uploadGoogleDriveFile(fileName, mimeType, doc.fileUrl, hrFolder.id);
                await updateProgress(fileName);
            }

            for (const doc of vendorDocs) {
                if (!doc.fileUrl && !doc.dataUrl) { processed++; continue; }
                const url = doc.fileUrl || doc.dataUrl;
                const mimeType = getMimeType(url, doc.fileType || 'application/pdf');
                const fileName = doc.fileName || `Vendor_Doc.pdf`;
                await window.DriveManager.uploadGoogleDriveFile(fileName, mimeType, url, vendorFolder.id);
                await updateProgress(fileName);
            }

            await ProgressUI.update(100, 'Sync Complete!', `✅ Successfully synced ${processed} documents to Google Drive.`);
            if (window.App && window.App.Bulletin) {
                window.App.Bulletin.log('GDrive Document Sync', `Synced <strong>${processed}</strong> documents to Google Drive.`);
            }

            await new Promise(r => setTimeout(r, 2000));
        } catch (error) {
            console.error("GDrive Sync Error:", error);
            ProgressUI.error(error.message);
            alert("GDrive Sync failed: " + error.message);
        } finally {
            ProgressUI.hide();
            if (syncBtn) { syncBtn.disabled = false; syncBtn.textContent = originalText; }
        }
    }
    async function handleSaveToCloud() {
        if (!window.DriveManager) {
            alert('DriveManager is not loaded.');
            return;
        }

        // If Google Drive client ID not set, show settings dialog first
        if (!window.DriveManager.config.gdClientId) {
            showDriveSettingsDialog(() => handleSaveToCloud());
            return;
        }
        
        const saveBtn = document.getElementById('save-to-cloud-btn');
        const originalText = saveBtn ? saveBtn.textContent : 'Save to Cloud';
        if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Saving...'; }

        try {
            ProgressUI.show('Syncing Backup to Google Drive');
            await ProgressUI.update(5, 'Authenticating...', 'Verifying Google Drive session token...');
            
            // Ensure Signed IN — will pop up OAuth if token expired
            if (!window.DriveManager.gdToken) {
                await window.DriveManager.gdSignIn();
            }

            await ProgressUI.update(10, 'Initializing Backup...', 'Preparing system snapshot...');
            const exportData = {
                exportDate: new Date().toISOString(),
                software: 'UrbanAxis Unified Dashboard',
                version: '20-IMM'
            };
            
            await ProgressUI.update(20, 'Gathering Projects...', 'Extracting core project files...');
            exportData.projects = await DB.getAllProjects();
            await ProgressUI.update(30, `Gathered Projects`, `✓ Core DB: ${exportData.projects.length} projects.`);
            
            await ProgressUI.update(40, 'Gathering Site Data...', 'Extracting BOQs, RFIs & Progress...');
            exportData.siteData = await DB.getAllSiteData();
            await ProgressUI.update(50, `Gathered Site Data`, `✓ Site Module: ${exportData.siteData.length} records.`);
            
            await ProgressUI.update(60, 'Gathering Scrum Tasks...', 'Extracting Design Center Kanban boards...');
            const scrumBoard = await DB.getScrumBoardData();
            exportData.designScrum = scrumBoard.scrumData;
            await ProgressUI.update(65, 'Gathered Scrum Tasks', `✓ Kanban State stored.`);

            await ProgressUI.update(70, 'Gathering HR & Office Data...', 'Extracting staff profiles and ledger...');
            const staff = await DB.getAllHRData();
            const expenses = await DB.getOfficeExpenses();
            exportData.hrModule = {
                staff: staff,
                expenses: expenses,
                offerLetters: await DB.getAllOfferLetters(),
                leaves: await DB.getAll(DB.STORES.STAFF_LEAVES)
            };
            await ProgressUI.update(80, 'Gathered HR/Office Data', `✓ Administration Module: ${staff.length} staff.`);

            await ProgressUI.update(85, 'Generating XML Master File...', 'Serializing JSON to XML representation...');
            await new Promise(r => setTimeout(r, 100)); // Yield to paint
            const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n<master_export>\n${objectToXml(exportData)}\n</master_export>`;
            const date = new Date().toISOString().replace(/:/g, '-').split('.')[0];
            const fileName = `UrbanAxis_DB_Backup_${date}.xml`;
            
            const xmlSizeKB = (new Blob([xmlContent]).size / 1024).toFixed(1);
            await ProgressUI.update(90, 'Uploading to Google Drive...', `✓ XML compiled successfully (${xmlSizeKB} KB).`);
            await ProgressUI.update(92, `Uploading: ${fileName}...`, 'Establishing secure connection to Google Drive API...');

            // Identify or use the root ID
            let folderId = window.DriveManager.config.gdRootId || null;

            await window.DriveManager.uploadGoogleDriveFile(fileName, 'application/xml', xmlContent, folderId);

            await ProgressUI.update(100, 'Backup Complete!', `✅ File saved to Google Drive: ${fileName}`);
            Bulletin.log('Cloud Backup Successful', `Exported all data to Google Drive as <strong>${fileName}</strong>.`);
            
            await new Promise(r => setTimeout(r, 2000)); // Show completion before closing

        } catch (error) {
            console.error("Cloud Save Error:", error);
            ProgressUI.error(error.message);
            alert("Cloud Save failed: " + error.message);
        } finally {
            ProgressUI.hide();
            if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = originalText; }
        }
    }

    async function updateCloudUI() {
        const modal = document.getElementById('cloud-backup-modal');
        if (!modal) return;
        
        // Update credentials fields
        document.getElementById('cloud-gd-client-id').value = window.DriveManager.config.gdClientId || '';
        document.getElementById('cloud-gd-root-id').value = window.DriveManager.config.gdRootId || '';
        document.getElementById('cloud-od-client-id').value = window.DriveManager.config.msClientId || '';
        document.getElementById('cloud-od-tenant-id').value = window.DriveManager.config.msTenantId || 'common';
        document.getElementById('cloud-od-site-path').value = window.DriveManager.config.msSite || '';
        
        // Update dots
        document.getElementById('cloud-gd-status-dot').style.backgroundColor = window.DriveManager.gdToken ? '#10b981' : '#dc3545';
        document.getElementById('cloud-od-status-dot').style.backgroundColor = window.DriveManager.msAccessToken ? '#10b981' : '#dc3545';
        
        document.getElementById('cloud-fetch-backups-btn').disabled = !window.DriveManager.gdToken;
    }

    async function handleRestoreFromCloud() {
        if (!window.DriveManager) {
            alert('DriveManager is not loaded.');
            return;
        }

        if (!window.DriveManager.config.gdClientId) {
            showDriveSettingsDialog(() => handleRestoreFromCloud());
            return;
        }

        try {
            ProgressUI.show('Connecting to Cloud');
            await ProgressUI.update(10, 'Authenticating...', 'Verifying Google Drive session token...');
            
            if (!window.DriveManager.gdToken) {
                await window.DriveManager.gdSignIn();
            }

            await ProgressUI.update(40, 'Searching Backups...', 'Querying Google Drive for UrbanAxis backup files...');
            const response = await fetch('https://www.googleapis.com/drive/v3/files?q=name contains "UrbanAxis_DB_Backup" and mimeType="application/xml"&orderBy=createdTime desc&fields=files(id, name, createdTime)', {
                headers: {
                    'Authorization': `Bearer ${window.DriveManager.gdToken}`
                }
            });

            if (!response.ok) throw new Error('Failed to fetch from Drive: ' + await response.text());
            const data = await response.json();
            const files = data.files || [];

            ProgressUI.hide();

            if (files.length === 0) {
                alert('No backup files found on Google Drive.');
                return;
            }

            if (files.length === 1) {
                // Auto restore if only 1
                App.restoreCloudBackup(files[0].id);
            } else {
                // Show selection modal
                showBackupSelectionModal(files);
            }
        } catch (error) {
            console.error("Fetch Cloud Backups Error:", error);
            ProgressUI.hide();
            alert("Fetch failed: " + error.message);
        }
    }

    function showBackupSelectionModal(files) {
        let modal = document.getElementById('backup-selection-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'backup-selection-modal';
            modal.className = 'modal-overlay';
            modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:10001;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);';
            document.body.appendChild(modal);
        }
        
        const fileListHtml = files.map(f => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; border-bottom:1px solid #e2e8f0; background:#f8fafc; margin-bottom:8px; border-radius:6px;">
                <div>
                    <div style="font-weight:600; color:#1e293b;">${f.name}</div>
                    <div style="font-size:0.8em; color:#64748b;">${new Date(f.createdTime).toLocaleString()}</div>
                </div>
                <button class="primary-button" style="padding:6px 12px; font-size:0.85em;" onclick="document.getElementById('backup-selection-modal').style.display='none'; window.App.restoreCloudBackup('${f.id}')">Restore</button>
            </div>
        `).join('');

        modal.innerHTML = `
            <div style="background:#fff; padding:25px; border-radius:12px; width:500px; max-width:90%; box-shadow:0 10px 25px rgba(0,0,0,0.2); max-height:80vh; display:flex; flex-direction:column;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                    <h3 style="margin:0; color:#1e293b;">Select Backup to Restore</h3>
                    <button onclick="document.getElementById('backup-selection-modal').style.display='none'" style="background:none;border:none;font-size:1.5em;cursor:pointer;color:#64748b;">&times;</button>
                </div>
                <p style="font-size:0.9em; color:#475569; margin-bottom:20px;">Multiple backups found. Please select which file you want to restore from Google Drive. <br><strong style="color:#dc2626;">Warning: Restoring will overwrite current local data.</strong></p>
                <div style="overflow-y:auto; flex-grow:1; padding-right:5px;">
                    ${fileListHtml}
                </div>
            </div>
        `;
        modal.style.display = 'flex';
    }

    function handleCloudSaveSettings() {
        const newCfg = {
            gdClientId: document.getElementById('cloud-gd-client-id').value.trim(),
            gdRootId: document.getElementById('cloud-gd-root-id').value.trim(),
            msClientId: document.getElementById('cloud-od-client-id').value.trim(),
            msTenantId: document.getElementById('cloud-od-tenant-id').value.trim() || 'common',
            msSite: document.getElementById('cloud-od-site-path').value.trim()
        };
        window.DriveManager.saveConfig(newCfg);
        alert('Cloud settings saved.');
        updateCloudUI();
    }

    async function handleFetchCloudBackups() {
        if (!window.DriveManager.gdToken) {
            alert('Please connect to Google Drive first.');
            return;
        }

        const fetchBtn = document.getElementById('cloud-fetch-backups-btn');
        const originalText = fetchBtn.textContent;
        fetchBtn.disabled = true;
        fetchBtn.textContent = 'Fetching...';

        try {
            const response = await fetch('https://www.googleapis.com/drive/v3/files?q=name contains "UrbanAxis_DB_Backup" and mimeType="application/xml"&orderBy=createdTime desc&fields=files(id, name, createdTime)', {
                headers: {
                    'Authorization': `Bearer ${window.DriveManager.gdToken}`
                }
            });

            if (!response.ok) throw new Error('Failed to fetch from Drive: ' + await response.text());
            const data = await response.json();
            
            const listDiv = document.getElementById('cloud-backups-list');
            if (data.files && data.files.length > 0) {
                listDiv.innerHTML = data.files.map(f => `
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; padding: 10px 0;">
                        <div>
                            <div style="font-weight:bold; font-size: 0.95em;">${f.name}</div>
                            <div style="font-size:0.8em; color:#666;">${new Date(f.createdTime).toLocaleString()}</div>
                        </div>
                        <button class="secondary-button" onclick="window.App.restoreCloudBackup('${f.id}')" style="padding: 4px 8px; font-size: 0.85em;">Restore</button>
                    </div>
                `).join('');
            } else {
                listDiv.innerHTML = '<p style="text-align:center; color:#888;">No backups found.</p>';
            }
        } catch (error) {
            console.error("Fetch Cloud Backups Error:", error);
            alert("Fetch failed: " + error.message);
        } finally {
            fetchBtn.disabled = false;
            fetchBtn.textContent = originalText;
        }
    }

    App.restoreCloudBackup = async function(fileId) {
        if (!confirm('This will OVERWRITE all your local data with the backup from Google Drive. Are you sure you want to proceed?')) {
            return;
        }
        
        try {
            // hide any open modals just in case
            const bsm = document.getElementById('backup-selection-modal');
            if (bsm) bsm.style.display = 'none';
            const cbm = document.getElementById('cloud-backup-modal');
            if (cbm) cbm.style.display = 'none';

            ProgressUI.show('Restoring Cloud Backup');
            await ProgressUI.update(5, 'Downloading backup...', 'Fetching file contents from Google Drive API...');

            const req = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
                headers: { 'Authorization': `Bearer ${window.DriveManager.gdToken}` }
            });
            if (!req.ok) throw new Error("Could not download file.");
            
            await ProgressUI.update(15, 'Parsing Data...', 'Converting XML payload to local objects...');
            let xmlText = await req.text();
            
            // --- FIX: Add decryption support and correct XML parser ---
            if (xmlText.includes('<encrypted_export>')) {
                if (typeof CryptoJS === 'undefined') {
                    throw new Error("CryptoJS is not loaded. Cannot decrypt this file.");
                }
                const pass = prompt("This cloud backup is encrypted. Please enter the decryption password:");
                if (!pass) {
                    ProgressUI.hide();
                    return;
                }
                const match = xmlText.match(/<data>(.*?)<\/data>/s);
                if (match && match[1]) {
                    const decrypted = CryptoJS.AES.decrypt(match[1].trim(), pass).toString(CryptoJS.enc.Utf8);
                    if (!decrypted) throw new Error("Incorrect password or corrupted file.");
                    xmlText = decrypted;
                } else {
                    throw new Error("Invalid encrypted file format.");
                }
            }

            const parsedData = typeof loadProjectsFromXmlString === 'function' ? loadProjectsFromXmlString(xmlText) : window.loadProjectsFromXmlString(xmlText);
            
            if (!parsedData) throw new Error("Could not parse XML data properly.");
            // --- END FIX ---

            // 1. Restore System Settings
            if (parsedData.systemSettings) {
                await ProgressUI.update(20, "Restoring System Settings...", "Applying global configurations and templates...");
                if (App.ProjectTabs.Tools && App.ProjectTabs.Tools.populateTabData) {
                    App.ProjectTabs.Tools.populateTabData({ ...parsedData.systemSettings, jobNo: 'GLOBAL' });
                }
                await ProgressUI.update(25, "Restored Settings", "✓ System settings applied.");
            }

            // 2. Restore Projects
            let projectCount = 0;
            const totalProjects = parsedData.projects ? parsedData.projects.length : 0;
            await ProgressUI.update(30, 'Restoring Projects...', `Found ${totalProjects} projects. Applying to local IndexedDB...`);
            
            if (parsedData.projects) {
                for (let i = 0; i < totalProjects; i++) {
                    const p = parsedData.projects[i];
                    const progress = 30 + Math.round((i / totalProjects) * 20); // Scaled from 30% to 50%
                    await ProgressUI.update(progress, `Restoring project ${i + 1} of ${totalProjects}...`, `Processing Details: ${p.jobNo}`);
                    await DB.processProjectImport(p);
                    projectCount++;
                }
            }
            await ProgressUI.update(50, 'Restored Projects', `✓ Applied ${projectCount} project details.`);
            
            // 3. Restore Site Data
            await ProgressUI.update(55, 'Restoring Site Data...', 'Merging site BOQs, RFIs, and logs...');
            if (parsedData.siteData) {
                const totalSiteRecords = parsedData.siteData.length;
                for (let i = 0; i < totalSiteRecords; i++) {
                    const s = parsedData.siteData[i];
                    const progress = 55 + Math.round((i / totalSiteRecords) * 15); // Scaled from 55% to 70%
                    const refId = s.jobNo || s.projectRef;
                    await ProgressUI.update(progress, `Restoring Site Data ${i + 1} of ${totalSiteRecords}...`, `Processing Site: ${refId}`);
                    
                    const existing = refId ? await DB.getSiteData(refId) : null;
                    if (existing) {
                        const merged = { ...existing };
                        if (s.boqs) merged.boqs = { ...merged.boqs, ...s.boqs };
                        if (s.tasks) merged.tasks = { ...merged.tasks, ...s.tasks };
                        if (s.rfiLog) merged.rfiLog = [ ...merged.rfiLog, ...s.rfiLog ];
                        await DB.putSiteData(merged);
                    } else {
                        await DB.putSiteData(s);
                    }
                }
            }
            await ProgressUI.update(70, 'Restored Site Data', `✓ Site records updated.`);

            // 4. Restore Scrum Data
            await ProgressUI.update(75, 'Restoring Scrum Tasks...', 'Applying Design Center tasks...');
            if (parsedData.designScrum) {
                let scrumArray = Array.isArray(parsedData.designScrum) ? parsedData.designScrum : [];
                if (parsedData.designScrum.tasks && !Array.isArray(parsedData.designScrum)) {
                    const tasksByJob = {};
                    const tasksArr = Array.isArray(parsedData.designScrum.tasks) ? parsedData.designScrum.tasks : [parsedData.designScrum.tasks];
                    for (const task of tasksArr) {
                        const jn = task.jobNo || 'General';
                        if (!tasksByJob[jn]) tasksByJob[jn] = [];
                        tasksByJob[jn].push(task);
                    }
                    for (const jn in tasksByJob) {
                        scrumArray.push({ jobNo: jn, tasks: tasksByJob[jn] });
                    }
                }
                for (const sd of scrumArray) {
                    await DB.putScrumData(sd);
                }
            }
            await ProgressUI.update(85, 'Restored Scrum Tasks', `✓ Kanban boards updated.`);

            // 5. Restore HR & Office Data
            await ProgressUI.update(90, 'Restoring HR & Office Data...', 'Importing staff profiles and expenses...');
            if (parsedData.hrModule) {
                if (parsedData.hrModule.staff) {
                    const staffList = Array.isArray(parsedData.hrModule.staff) ? parsedData.hrModule.staff : [parsedData.hrModule.staff];
                    for(const st of staffList) await DB.putHRData(st);
                }
                if (parsedData.hrModule.expenses) {
                    const expensesList = Array.isArray(parsedData.hrModule.expenses) ? parsedData.hrModule.expenses : [parsedData.hrModule.expenses];
                    for (const ex of expensesList) await DB.put(DB.STORES.OFFICE_EXPENSES, ex);
                }
                if (parsedData.hrModule.offerLetters) {
                    const olList = Array.isArray(parsedData.hrModule.offerLetters) ? parsedData.hrModule.offerLetters : [parsedData.hrModule.offerLetters];
                    for (const ol of olList) await DB.put(DB.STORES.OFFER_LETTERS, ol);
                }
                if (parsedData.hrModule.leaves) {
                    const leavesList = Array.isArray(parsedData.hrModule.leaves) ? parsedData.hrModule.leaves : [parsedData.hrModule.leaves];
                    for (const lv of leavesList) await DB.put(DB.STORES.STAFF_LEAVES, lv);
                }
            }
            await ProgressUI.update(95, 'Restored HR Data', `✓ Staff and ledger synced.`);

            await ProgressUI.update(100, 'Finishing up...', 'Refreshing dashboard views...');
            Bulletin.log('Cloud Data Restored', `Loaded backup successfully from Google Drive.`);
            await renderDashboard();
            
            await new Promise(r => setTimeout(r, 1500));
        } catch(e) {
            console.error("Cloud Restore Error:", e);
            ProgressUI.error(e.message);
            alert("Restore failed: " + e.message);
        } finally {
            ProgressUI.hide();
        }
    };

    // --- PROJECT EDITOR ---
    async function handleEditProject(jobNo) {
        App.currentProjectJobNo = jobNo;
        App.currentInvoiceIndex = null;
        const project = await DB.getProject(jobNo);
        if (project) {
            Object.values(App.ProjectTabs).forEach(tabModule => tabModule.populateTabData?.(project));
            
            App.DOMElements['project-view-title'].textContent = `Editing Project: ${jobNo}`;
            showProjectView();
            
            App.ProjectTabs.Invoicing.renderInvoicingTab(project);
            App.ProjectTabs.PaymentCert.renderTab(project);
            App.ProjectTabs.Documents.renderAllGalleries(jobNo);
            App.ProjectTabs.Tools?.populateTabData?.(project);
            App.ProjectTabs.PaymentCert.init();
            refreshCurrentPreview();

        }
    }

    async function handleNewProject() {
        const allProjects = await DB.getAllProjects();
        const nextId = allProjects.length > 0 ? Math.max(...(allProjects.map(p => parseInt(p.jobNo.split('/').pop(), 10) || 0))) + 1 : 1;
        const jobNo = `RRC/${new Date().getFullYear()}/${String(nextId).padStart(3, '0')}`;
        const todayStr = new Date().toISOString().split('T')[0];

        let newProject = {
            jobNo, agreementDate: todayStr, scope: {}, notes: {}, invoices: [],
            remunerationType: 'percentage', vatRate: 5, designFeeSplit: 60, supervisionBillingMethod: 'monthly',
            feeMilestones: (CONTENT.FEE_MILESTONES || []).map(m => ({ id: m.id, text: m.text, percentage: m.defaultPercentage })),
            scheduleTasks: []
        };

        const scrumTasks = (window.DESIGN_SCRUM_TEMPLATE || []).map(task => ({
            ...task, status: 'Up Next', assigneeId: null, dueDate: null, startDate: null,
            completedDate: null, dateAdded: todayStr, plannedDuration: task.duration
        }));
        await DB.putScrumData({ jobNo: jobNo, tasks: scrumTasks });

        newProject.scheduleTasks = UrbanAxisSchedule.calculateDynamicSchedule(newProject, CONTENT.VILLA_SCHEDULE_TEMPLATE, []);

        newProject.revNo = 'R0'; // Initial revision
        newProject.revisions = [];

        App.currentProjectJobNo = jobNo;
        App.currentInvoiceIndex = null;

        Object.values(App.ProjectTabs).forEach(tabModule => tabModule.populateTabData?.(newProject));
        App.ProjectTabs.Invoicing.renderInvoicingTab(newProject);

        App.DOMElements['project-view-title'].textContent = `Creating New Project: ${jobNo}`;
        showView('project-view');
        App.DOMElements['documents-tab'].querySelectorAll('.gallery-grid').forEach(grid => { grid.innerHTML = '<p>Please save the project before uploading documents.</p>'; });
        Bulletin.log('New Project Created', `Project <strong>${jobNo}</strong> has been created.`);
        refreshCurrentPreview();
    }

    async function handleCreateSampleProject() {
        if (typeof SAMPLE_PROJECT_TEMPLATES === 'undefined') {
            alert("Sample project templates are not loaded.");
            return;
        }

        const selectEl = document.getElementById('sample-project-type');
        if (!selectEl) return;

        selectEl.innerHTML = `
            <option value="ALL">All Types (One of each)</option>
            ${Object.keys(SAMPLE_PROJECT_TEMPLATES).map(type => `
                <option value="${type}">${type} - ${SAMPLE_PROJECT_TEMPLATES[type].projectDescription || 'Sample'}</option>
            `).join('')}
        `;

        const modal = document.getElementById('new-sample-modal');
        if(modal) modal.style.display = 'flex';
    }

    App.createSampleProjects = async function() {
        const checkedTypes = Array.from(document.querySelectorAll('input[name="sample-types"]:checked')).map(cb => cb.value);
        if (checkedTypes.length === 0) { alert("Please select at least one project type."); return; }
        const countInput = document.getElementById('sample-project-count');
        const countPerType = parseInt(countInput?.value, 10) || 1;
        const confirmBtn = document.getElementById('confirm-sample-create-btn');

        if (confirmBtn) {
            confirmBtn.disabled = true;
            confirmBtn.textContent = 'Generating...';
        }

        try {
            let created = 0;
            for (const type of checkedTypes) {
                for (let i = 0; i < countPerType; i++) {
                    const template = window.SAMPLE_PROJECT_TEMPLATES[type];
                    if (!template) continue;
                    const allProjects = await DB.getAllProjects();
                    const nextId = allProjects.length > 0
                        ? Math.max(...allProjects.map(p => parseInt(p.jobNo.split('/').pop(), 10) || 0)) + 1 : 1;
                    const jobNo = `SMPL/${new Date().getFullYear()}/${String(nextId).padStart(3, '0')}`;
                    const newProject = {
                        ...template,
                        jobNo,
                        clientName: `${template.clientName || type} (${i + 1})`,
                        timestamp: new Date().toISOString()
                    };
                    await DB.processProjectImport(newProject);
                    created++;
                }
            }
            alert(`Successfully created ${created} sample project(s).`);
            const modal = document.getElementById('new-sample-modal');
            if (modal) modal.style.display = 'none';
            await renderDashboard();
            Bulletin.log('Sample Projects', `Created <strong>${created}</strong> sample project(s) across <strong>${checkedTypes.length}</strong> type(s).`);
        } catch (err) {
            console.error('Sample project creation error:', err);
            alert('Failed to create sample projects. See console for details.');
        } finally {
            if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.textContent = 'Create Projects';
            }
        }
    };

    async function saveCurrentProject() {
        if (!App.currentProjectJobNo) return;
        let uiData = {};
        Object.values(App.ProjectTabs).forEach(tabModule => {
            if (tabModule.getTabData) {
                Object.assign(uiData, tabModule.getTabData());
            }
        });
        const existingProject = await DB.getProject(App.currentProjectJobNo) || {};

        if (uiData.projectStatus === 'Under Supervision' && !existingProject.supervisionStartDate) {
            uiData.supervisionStartDate = new Date().toISOString().split('T')[0];
            Bulletin.log('Supervision Started', `Supervision phase for project <strong>${App.currentProjectJobNo}</strong> recorded.`);
        }

        if (existingProject.projectStatus !== uiData.projectStatus) {
            Bulletin.log('Project Status Changed', `Status for project <strong>${App.currentProjectJobNo}</strong> changed to <strong>${uiData.projectStatus}</strong>.`);
        }
        const projectToSave = { ...existingProject, ...uiData, jobNo: App.currentProjectJobNo };
        await DB.putProject(projectToSave);

        alert(`Project ${App.currentProjectJobNo} saved successfully.`);

        const savedProject = await DB.getProject(App.currentProjectJobNo);
        Object.values(App.ProjectTabs).forEach(tabModule => tabModule.populateTabData?.(savedProject));
        App.ProjectTabs.Invoicing.renderInvoicingTab(savedProject);

        await renderDashboard();
    }

    async function handleCreateRevision() {
        if (!App.currentProjectJobNo) return;
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;

        if (!confirm(`This will create a new revision (incrementing from ${project.revNo || 'R0'}). The current state will be archived as a PDF in the Documents section. Continue?`)) {
            return;
        }

        // 1. Snapshot current data from UI
        let uiData = {};
        Object.values(App.ProjectTabs).forEach(tabModule => {
            if (tabModule.getTabData) Object.assign(uiData, tabModule.getTabData());
        });
        const currentState = { ...project, ...uiData };

        // 2. Archive current state as PDF before incrementing
        const oldRev = project.revNo || 'R0';
        const revDate = App.DOMElements.revisionDate?.value || new Date().toISOString().split('T')[0];
        const activeTab = App.DOMElements.previewTabs?.querySelector('.tab-button.active');
        const previewId = activeTab ? activeTab.dataset.tab + "-preview" : "brief-proposal-preview";

        try {
            // Force refresh the preview to include latest UI changes and current revision
            if (activeTab) await updateActivePreview(activeTab.dataset.tab);

            const pdfDataUrl = await PDFGenerator.generateDataUrl(previewId);
            await DB.addFile({
                jobNo: project.jobNo,
                source: 'master',
                category: 'scope_and_agreements',
                subCategory: 'old_revision_pdf',
                name: `Project_${project.jobNo.replace(/\//g, '-')}_Rev_${oldRev}_${revDate}.pdf`,
                fileType: 'application/pdf',
                dataUrl: pdfDataUrl,
                timestamp: new Date().toISOString()
            });
        } catch (e) {
            console.error("Failed to archive revision PDF:", e);
            if (!confirm("Failed to generate archival PDF. Proceed with revision increment anyway?")) return;
        }

        // 3. Increment Revision Number
        const currentRevNum = parseInt(oldRev.substring(1), 10) || 0;
        const nextRev = `R${currentRevNum + 1}`;

        // 4. Update project object
        if (!project.revisions) project.revisions = [];
        project.revisions.push({
            revNo: oldRev,
            date: revDate,
            snapshot: JSON.parse(JSON.stringify(currentState))
        });
        project.revNo = nextRev;

        // Merge UI data into project
        Object.assign(project, uiData);
        project.revNo = nextRev; // Ensure it's the new one

        await DB.putProject(project);

        // 5. Update UI
        const revDisplay = document.getElementById('project-revision-display');
        if (revDisplay) revDisplay.textContent = `Rev: ${nextRev}`;

        App.ProjectTabs.Documents.renderAllGalleries(project.jobNo);
        alert(`Revision ${nextRev} created successfully. Previous state archived.`);
        Bulletin.log('Revision Created', `Project <strong>${project.jobNo}</strong> incremented to revision <strong>${nextRev}</strong>.`);
        refreshCurrentPreview(); // Show the new revision in the preview
        await renderDashboard();
    }


    // --- PREVIEW HANDLING ---
    function refreshCurrentPreview() {
        const activeTab = App.DOMElements.previewTabs?.querySelector('.tab-button.active');
        if (activeTab) updateActivePreview(activeTab.dataset.tab);
    }
    App.refreshCurrentPreview = refreshCurrentPreview;

    async function updateActivePreview(tabId) {
        if (typeof window.PROJECT_DOCUMENT_TEMPLATES === 'undefined' || typeof window.PROJECT_LETTER_TEMPLATES === 'undefined') {
            console.error("Template objects not found."); return;
        }
        if (!App.currentProjectJobNo) return;

        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;

        let uiData = {};
        Object.values(App.ProjectTabs).forEach(tabModule => {
            if (tabModule.getTabData) Object.assign(uiData, tabModule.getTabData());
        });

        const fullData = { ...project, ...uiData, masterFiles: await DB.getFiles(App.currentProjectJobNo, 'master') };
        const feeDistribution = App.ProjectTabs.Fees.getFeeDistribution(fullData);

        const renderMap = {
            'brief-proposal': () => PROJECT_DOCUMENT_TEMPLATES.briefProposal(fullData, feeDistribution),
            'full-agreement': () => PROJECT_DOCUMENT_TEMPLATES.fullAgreement(fullData, feeDistribution),
            'assignment-order': () => PROJECT_DOCUMENT_TEMPLATES.assignmentOrder(fullData),
            'proforma': () => App.ProjectTabs.Invoicing.renderInvoiceDocuments(fullData.invoices?.[App.currentInvoiceIndex]),
            'tax-invoice': () => App.ProjectTabs.Invoicing.renderInvoiceDocuments(fullData.invoices?.[App.currentInvoiceIndex]),
            'receipt': () => App.ProjectTabs.Invoicing.renderInvoiceDocuments(fullData.invoices?.[App.currentInvoiceIndex]),
            'tender-package': () => PROJECT_DOCUMENT_TEMPLATES.tenderPackage(fullData),
            'vendor-list': () => PROJECT_DOCUMENT_TEMPLATES.vendorList(fullData),
            'payment-certificate': () => App.ProjectTabs.PaymentCert.renderPreview(),
            'villa-schedule': () => App.ProjectTabs.Schedule.schrenderPreview(fullData),
            'project-letter': () => App.ProjectTabs.Letters.renderPreview(),
            'project-report': () => App.ProjectTabs.Tools?.renderPreview?.()
        };

        const renderFunc = renderMap[tabId];
        if (renderFunc) {
            // Auto-switch page size for schedule
            if (tabId === 'villa-schedule') {
                const selector = document.getElementById('page-size-selector');
                if (selector) selector.value = 'A3_landscape';
            }

            const content = await renderFunc();
            if (content !== undefined) {
                const previewEl = App.DOMElements[`${tabId}-preview`];
                if (previewEl) {
                    previewEl.innerHTML = content;
                    // Apply Sign & Stamp flags to dataset for PDFGenerator
                    previewEl.dataset.isSigned = fullData.isSigned ? 'true' : 'false';
                    previewEl.dataset.isStamped = fullData.isStamped ? 'true' : 'false';
                }
            }
        }
    }

    // --- DESIGN STUDIO ---
    async function showDesignStudio() {
        window.location.href = 'design+center.html';
    }

    // --- UI SETUP & EVENT LISTENERS ---
    function populateControlTabs() {
        Object.values(App.ProjectTabs).forEach(module => module.init?.());
    }

    function handleTabSwitch(event) {
        if (!event.target.matches('.tab-button')) return;
        const button = event.target;
        const tabsContainer = button.parentElement;
        tabsContainer.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        const isControlTab = tabsContainer.classList.contains('control-tabs');
        const contentSelector = isControlTab ? '.tab-content' : '.preview-tab-content';
        const parentContainer = button.closest('.controls') || button.closest('.preview-area');
        parentContainer.querySelectorAll(contentSelector).forEach(panel => panel.classList.remove('active'));
        const panelIdToShow = isControlTab ? `${button.dataset.tab}-tab` : `${button.dataset.tab}-preview`;
        document.getElementById(panelIdToShow)?.classList.add('active');
        if (tabsContainer.classList.contains('preview-tabs')) {
            updateActivePreview(button.dataset.tab);
            
            const wordExportTabs = ['brief-proposal', 'full-agreement'];
            const exportWordBtn = App.DOMElements['export-word-btn'];
            if (exportWordBtn) {
                exportWordBtn.style.display = wordExportTabs.includes(button.dataset.tab) ? 'block' : 'none';
            }
        }
    }

    async function handleExportWord() {
        if (!App.currentProjectJobNo) return;
        const activeTab = App.DOMElements.previewTabs?.querySelector('.tab-button.active');
        if (!activeTab) {
            alert('Please select a preview tab first.');
            return;
        }

        const tabId = activeTab.dataset.tab;
        const previewId = `${tabId}-preview`;
        const project = await DB.getProject(App.currentProjectJobNo);
        const fileName = `${project.jobNo.replace(/\//g, '-')}_${tabId}`;

        if (window.WordGenerator) {
            await window.WordGenerator.export({ previewId, fileName });
        } else {
            alert('Word export module is not loaded.');
        }
    }

    async function handleGeneratePdf() {
        if (!App.currentProjectJobNo) return;
        const activePreviewTab = App.DOMElements.previewTabs.querySelector('.tab-button.active');
        if (!activePreviewTab) { alert('Could not determine active preview tab.'); return; }
        const previewId = activePreviewTab.dataset.tab + "-preview";

        const project = await DB.getProject(App.currentProjectJobNo);
        const previewElement = document.getElementById(previewId);

        // Watermark logic
        let watermarkText = null;
        const activeTabKey = activePreviewTab.dataset.tab;
        if (['tax-invoice', 'proforma', 'receipt'].includes(activeTabKey)) {
            const invoiceNo = previewElement ? previewElement.dataset.invoiceNo : '';
            const isPaid = previewElement ? previewElement.dataset.isPaid === 'true' : false;
            watermarkText = isPaid ? ['PAID', invoiceNo] : invoiceNo;
        } else if (activeTabKey === 'payment-certificate') {
            const certNoEl = document.getElementById('payment-cert-no');
            watermarkText = certNoEl ? `Cert No: ${certNoEl.value}` : null;
        }

        const fileName = `${project.jobNo.replace(/\//g, '-')}_${activeTabKey}`;

        const scaleContent = document.getElementById('preview-scale-content');
        const oldTransform = scaleContent ? scaleContent.style.transform : '';
        if (scaleContent) scaleContent.style.transform = 'none';

        try {
            await PDFGenerator.generate({
                previewId,
                projectJobNo: App.currentProjectJobNo,
                pageSize: App.DOMElements['page-size-selector'].value,
                fileName,
                watermarkData: watermarkText // Use watermarkData property
            });
        } finally {
            if (scaleContent) scaleContent.style.transform = oldTransform;
        }

        // --- Automated Archival ---
        const archiveMap = {
            'tax-invoice': 'tax_invoice',
            'proforma': 'invoice',
            'receipt': 'receipt',
            'payment-certificate': 'payment_certificate'
        };

        if (archiveMap[activeTabKey]) {
            try {
                const scaleContent = document.getElementById('preview-scale-content');
                const oldTransform = scaleContent ? scaleContent.style.transform : '';
                if (scaleContent) scaleContent.style.transform = 'none';
                
                let pdfDataUrl;
                try {
                    pdfDataUrl = await PDFGenerator.generateDataUrl(previewId, App.DOMElements['page-size-selector'].value);
                } finally {
                    if (scaleContent) scaleContent.style.transform = oldTransform;
                }
                await DB.addFile({
                    jobNo: App.currentProjectJobNo,
                    source: 'master',
                    category: 'financial_docs',
                    subCategory: archiveMap[activeTabKey],
                    name: `${fileName}_${new Date().toISOString().split('T')[0]}.pdf`,
                    fileType: 'application/pdf',
                    dataUrl: pdfDataUrl,
                    timestamp: new Date().toISOString()
                });
                App.ProjectTabs.Documents.renderAllGalleries(App.currentProjectJobNo);
                Bulletin.log('Document Archived', `<strong>${archiveMap[activeTabKey].replace(/_/g, ' ')}</strong> archived to Documents gallery.`);
            } catch (e) {
                console.error("Automated archival failed:", e);
            }
        }

        // --- Notification Engine Hook ---
        if (window.NotificationEngine) {
            let notifyType = null;
            if (activeTabKey === 'brief-proposal' || activeTabKey === 'full-agreement') notifyType = 'SOW';
            else if (['tax-invoice', 'proforma', 'payment-certificate'].includes(activeTabKey)) notifyType = 'Invoice';

            if (notifyType) {
                try {
                    const scaleContent = document.getElementById('preview-scale-content');
                    const oldTransform = scaleContent ? scaleContent.style.transform : '';
                    if (scaleContent) scaleContent.style.transform = 'none';
                    
                    let notifyDataUrl = await PDFGenerator.generateDataUrl(previewId, App.DOMElements['page-size-selector'].value);
                    if (scaleContent) scaleContent.style.transform = oldTransform;
                    
                    // Convert Data URL to Blob for EmailClient
                    const res = await fetch(notifyDataUrl);
                    const blob = await res.blob();
                    
                    await window.NotificationEngine.notifyDocumentGenerated(project, notifyType, blob);
                } catch (e) {
                    console.error("NotificationEngine hook failed for PDF:", e);
                }
            }
        }

        if (activePreviewTab === 'payment-certificate' && App.ProjectTabs.PaymentCert?.afterPDFGeneration) {
            await App.ProjectTabs.PaymentCert.afterPDFGeneration();
        }
    }

    async function handleGeneratePdfFromPreview() {
        if (!App.currentProjectJobNo) return;
        const activePreviewTab = App.DOMElements.previewTabs.querySelector('.tab-button.active');
        if (!activePreviewTab) { alert('Could not determine active preview tab.'); return; }
        const previewId = activePreviewTab.dataset.tab + "-preview";

        const project = await DB.getProject(App.currentProjectJobNo);
        const activeTabKey = activePreviewTab.dataset.tab;
        const fileName = `${project.jobNo.replace(/[\/\\]/g, '-')}_${activeTabKey}`;

        try {
            await PDFGeneratorFromPreview.generate({
                previewId,
                projectJobNo: App.currentProjectJobNo,
                pageSize: App.DOMElements['page-size-selector'].value,
                fileName
            });
        } catch (e) {
            console.error("PDF from preview generation failed:", e);
        }
    }

    async function handleExportWord() {
        if (!App.currentProjectJobNo) return;
        const activePreviewTab = App.DOMElements.previewTabs.querySelector('.tab-button.active');
        if (!activePreviewTab) { alert('Could not determine active preview tab.'); return; }
        const previewId = activePreviewTab.dataset.tab + "-preview";

        const project = await DB.getProject(App.currentProjectJobNo);
        const activeTabKey = activePreviewTab.dataset.tab;
        const fileName = `${project.jobNo.replace(/[\/\\]/g, '-')}_${activeTabKey}`;

        try {
            await window.WordGenerator.export({
                previewId,
                fileName
            });
        } catch (e) {
            console.error("Export to Word failed:", e);
        }
    }

    function initResizer() {
        const resizer = App.DOMElements.resizer;
        if (!resizer) return;
        const container = resizer.parentElement;
        const leftPanel = container.querySelector('.controls');
        let isResizing = false;
        let startX = 0;
        let startWidth = 0;

        resizer.addEventListener('mousedown', (e) => {
            e.preventDefault();
            isResizing = true;
            startX = e.clientX;
            startWidth = leftPanel.getBoundingClientRect().width;
            
            resizer.classList.add('dragging');
            document.body.classList.add('resizing-active');

            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', stopResize);
        });

        function handleMouseMove(e) {
            if (!isResizing) return;
            const newWidth = startWidth + (e.clientX - startX);
            // Bounds check: left pane min 300px, right pane min 300px
            if (newWidth >= 300 && newWidth <= (container.offsetWidth - 300)) {
                leftPanel.style.width = newWidth + 'px';
                leftPanel.style.flexBasis = newWidth + 'px';
                
                // Trigger zoom auto-fit if we're in "auto" mode or just to keep it responsive
                if (App.autoFitPreview) App.autoFitPreview();
                
                // Fire window resize event to force Gantt chart and other canvas/grid components to redraw
                window.dispatchEvent(new Event('resize'));
            }
        }

        function stopResize() {
            if (!isResizing) return;
            isResizing = false;
            resizer.classList.remove('dragging');
            document.body.classList.remove('resizing-active');
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', stopResize);
        }
    }

    // --- PREVIEW ZOOM LOGIC ---
    function initPreviewZoom() {
        const slider = App.DOMElements['preview-zoom-slider'];
        const valueDisplay = App.DOMElements['preview-zoom-value'];
        const fitBtn = App.DOMElements['preview-zoom-fit-btn'];
        const wrapper = document.getElementById('preview-scale-wrapper');
        const content = document.getElementById('preview-scale-content');

        if (!slider || !wrapper || !content) return;

        function applyZoom(scale) {
            content.style.transform = `scale(${scale})`;
            valueDisplay.textContent = Math.round(scale * 100) + '%';
            slider.value = scale;
            App.currentZoom = scale;
        }

        slider.addEventListener('input', (e) => {
            applyZoom(parseFloat(e.target.value));
        });

        fitBtn.addEventListener('click', () => {
            App.autoFitPreview();
        });

        App.autoFitPreview = function() {
            const containerWidth = wrapper.offsetWidth - 40; // padding buffer
            const paperWidthPx = 210 * 3.7795; // 210mm in pixels (96dpi approx)
            let scale = containerWidth / paperWidthPx;
            scale = Math.min(Math.max(scale, 0.3), 1.5); // Clamp scale
            applyZoom(scale);
        };

        // Initial zoom (respects 90% default in HTML or previously set value)
        applyZoom(parseFloat(slider.value) || 0.9);
    }

    function setupEventListeners() {
        // --- MODIFICATION START: Options Dropdown Menu Logic ---
        App.DOMElements['more-actions-btn']?.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevents the window click listener from immediately closing it
            const menu = App.DOMElements['more-actions-menu'];
            if (menu) menu.classList.toggle('show');
        });

        // Close the dropdown if the user clicks outside of it
        window.addEventListener('click', (e) => {
            if (!e.target.closest('#more-actions-btn')) {
                const menu = App.DOMElements['more-actions-menu'];
                if (menu && menu.classList.contains('show')) {
                    menu.classList.remove('show');
                }
            }
        });

        // Close the dropdown automatically when a menu item is clicked
        App.DOMElements['more-actions-menu']?.addEventListener('click', (e) => {
            if (e.target.classList.contains('dropdown-item')) {
                App.DOMElements['more-actions-menu'].classList.remove('show');
            }
        });
        // --- MODIFICATION END ---

        App.DOMElements['design-studio-btn']?.addEventListener('click', showDesignStudio);
        App.DOMElements['back-to-dashboard-btn']?.addEventListener('click', showDashboard);
        App.DOMElements['design-studio-btn']?.addEventListener('click', showDesignStudio);
        App.DOMElements['back-to-dashboard-btn']?.addEventListener('click', showDashboard);
        App.DOMElements['save-project-btn']?.addEventListener('click', saveCurrentProject);
        App.DOMElements['create-revision-btn']?.addEventListener('click', handleCreateRevision);
        App.DOMElements['load-from-file-btn']?.addEventListener('click', () => App.DOMElements['xml-file-input']?.click());
        App.DOMElements['xml-file-input']?.addEventListener('change', handleProjectFileImport);
        App.DOMElements['load-site-update-btn']?.addEventListener('click', () => App.DOMElements['site-update-file-input']?.click());
        App.DOMElements['site-update-file-input']?.addEventListener('change', handleSiteUpdateImport);
        App.DOMElements['save-to-file-btn']?.addEventListener('click', handleFileExport);
        
        App.DOMElements['save-to-cloud-btn']?.addEventListener('click', handleSaveToCloud);
        App.DOMElements['gdrive-sync-btn']?.addEventListener('click', handleGDriveSync);
        App.DOMElements['restore-from-cloud-btn']?.addEventListener('click', handleRestoreFromCloud);
        App.DOMElements['cloud-modal-close-btn']?.addEventListener('click', () => { document.getElementById('cloud-backup-modal').style.display = 'none'; });
        
        App.DOMElements['cloud-save-settings-btn']?.addEventListener('click', handleCloudSaveSettings);
        App.DOMElements['cloud-fetch-backups-btn']?.addEventListener('click', handleFetchCloudBackups);

        App.DOMElements['cloud-gd-connect-btn']?.addEventListener('click', async () => {
            if (window.DriveManager) {
                try {
                    await window.DriveManager.gdSignIn();
                    updateCloudUI();
                } catch (e) {
                    alert('Google Drive connection fail: ' + e.message);
                }
            }
        });

        App.DOMElements['cloud-od-connect-btn']?.addEventListener('click', async () => {
            if (window.DriveManager) {
                try {
                    await window.DriveManager.msSignIn();
                    updateCloudUI();
                } catch (e) {
                    alert('OneDrive connection fail: ' + e.message);
                }
            }
        });

        App.DOMElements['load-sample-xml-btn']?.addEventListener('click', handleLoadSampleXml);
        App.DOMElements['new-project-btn']?.addEventListener('click', handleNewProject);
        App.DOMElements['new-sample-project-btn']?.addEventListener('click', handleCreateSampleProject);
        App.DOMElements['confirm-sample-create-btn']?.addEventListener('click', App.createSampleProjects);
        App.DOMElements.controlTabs?.addEventListener('click', handleTabSwitch);
        App.DOMElements.previewTabs?.addEventListener('click', handleTabSwitch);
        App.DOMElements['generate-pdf-btn']?.addEventListener('click', handleGeneratePdf);
        App.DOMElements['generate-pdf-from-preview-btn']?.addEventListener('click', handleGeneratePdfFromPreview);
        App.DOMElements['export-word-btn']?.addEventListener('click', handleExportWord);
        App.DOMElements['update-preview-btn']?.addEventListener('click', refreshCurrentPreview);
        
        App.DOMElements['pdf-paging-mode']?.addEventListener('change', (e) => {
            const container = document.querySelector('.preview-content-container');
            if (container) container.setAttribute('data-paging-mode', e.target.value);
        });

        initPreviewZoom();
        App.DOMElements['search-box']?.addEventListener('input', renderDashboard);
        App.DOMElements['toggle-invoices-btn']?.addEventListener('click', () => {
            App.showAllInvoices = !App.showAllInvoices;
            App.DOMElements['toggle-invoices-btn'].textContent = App.showAllInvoices ? 'Show Pending Invoices' : 'Show All Invoices';
            renderDashboard();
        });


        App.DOMElements['project-list-body']?.addEventListener('click', async (e) => {
            const row = e.target.closest('tr');
            if (!row?.dataset?.jobNo && !e.target.matches('.bill-monthly-btn') && !e.target.matches('.archive-btn')) return;

            if (e.target.matches('.edit-btn')) handleEditProject(row.dataset.jobNo);
            else if (e.target.matches('.file-link:not(.not-available)')) {
                e.preventDefault();
                const fileId = parseInt(e.target.dataset.fileId, 10);
                const file = await DB.getFileById(fileId);
                if (file) App.ProjectTabs.Documents.showFilePreviewModal(file);
            } else if (e.target.matches('.bill-monthly-btn')) {
                e.preventDefault();
                const jobNo = e.target.dataset.jobNo;
                handleQuickBillMonthly(jobNo);
            } else if (e.target.matches('.archive-btn')) {
                e.preventDefault();
                const jobNo = e.target.dataset.jobNo;
                const project = await DB.getProject(jobNo);
                if (project) {
                    project.archived = !project.archived;
                    await DB.putProject(project);
                    Bulletin.log(project.archived ? 'Project Archived' : 'Project Unarchived', `Project <strong>${jobNo}</strong> has been ${project.archived ? 'archived' : 'unarchived'}.`);
                    await renderDashboard();
                }
            } else if (e.target.matches('.init-drive-btn')) {
                e.preventDefault();
                handleInitDrive(e.target.dataset.jobNo);
            }
        });
        
        document.getElementById('toggle-archived-projects-btn')?.addEventListener('change', renderDashboard);
        
        App.DOMElements['dash-cal-prev-btn']?.addEventListener('click', () => DashboardCalendar.changeMonth(-1));
        App.DOMElements['dash-cal-next-btn']?.addEventListener('click', () => DashboardCalendar.changeMonth(1));
        App.DOMElements['pending-invoices-summary']?.addEventListener('click', showPendingInvoicesModal);
        App.DOMElements['expiring-documents-summary']?.addEventListener('click', showExpiringDocumentsModal);
        App.DOMElements['pending-modal-close-btn']?.addEventListener('click', () => App.DOMElements['pending-invoice-modal'].style.display = 'none');
        App.DOMElements['expiring-modal-close-btn']?.addEventListener('click', () => App.DOMElements['expiring-documents-modal'].style.display = 'none');
        App.DOMElements['site-files-modal-close-btn']?.addEventListener('click', () => App.DOMElements['site-files-modal'].style.display = 'none');

        const filePreviewModal = App.DOMElements['file-preview-modal'];
        filePreviewModal?.addEventListener('click', (e) => {
            if (e.target === filePreviewModal) {
                filePreviewModal.style.display = 'none';
            }
        });
        App.DOMElements['file-modal-close']?.addEventListener('click', () => filePreviewModal.style.display = 'none');

        App.DOMElements['payment-modal-close-btn']?.addEventListener('click', () => App.DOMElements['record-payment-modal'].style.display = 'none');

        const sampleModal = document.getElementById('new-sample-modal');
        document.getElementById('close-sample-btn')?.addEventListener('click', () => { if(sampleModal) sampleModal.style.display = 'none'; });
        document.getElementById('confirm-sample-create-btn')?.addEventListener('click', App.createSampleProjects);
        sampleModal?.addEventListener('click', (e) => {
            if (e.target === sampleModal) sampleModal.style.display = 'none';
        });

        // Listeners for All Projects Report Modal
        App.DOMElements['generate-all-projects-report-btn']?.addEventListener('click', showAllProjectsReportModal);
        App.DOMElements['all-projects-report-modal-close-btn']?.addEventListener('click', () => App.DOMElements['all-projects-report-modal'].style.display = 'none');
        App.DOMElements['all-projects-report-select-all-btn']?.addEventListener('click', () => {
            App.DOMElements['all-projects-report-project-list'].querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = true);
        });
        App.DOMElements['generate-multi-report-btn']?.addEventListener('click', generateAndShowMultiReport);
        App.DOMElements['download-multi-report-pdf-btn']?.addEventListener('click', () => {
            PDFGenerator.generate({
                previewId: 'all-projects-report-preview-container',
                projectJobNo: 'All_Projects_Report',
                pageSize: 'A4_portrait',
                fileName: 'All_Projects_Status_Report'
            });
        });
        
        // Master Export Modal Listeners
        const masterExportModal = document.getElementById('master-export-modal');
        document.getElementById('master-export-modal-close-btn')?.addEventListener('click', () => {
            if (masterExportModal) masterExportModal.style.display = 'none';
        });
        document.getElementById('close-master-export-modal-btn')?.addEventListener('click', () => {
            if (masterExportModal) masterExportModal.style.display = 'none';
        });
        document.getElementById('execute-master-export-btn')?.addEventListener('click', () => {
            const includeProjects = document.getElementById('export-projects-data').checked;
            const includeScrum = document.getElementById('export-scrum-tasks').checked;
            const includeHR = document.getElementById('export-hr-data').checked;
            executeMasterExport(includeProjects, includeScrum, includeHR);
        });
        if (masterExportModal) {
            masterExportModal.addEventListener('click', (e) => {
                if (e.target === masterExportModal) masterExportModal.style.display = 'none';
            });
        }
    }

    function cacheDOMElements() {
        const ids = [
            'app-container', 'dashboard-view', 'project-view', 'resizer',
            'design-studio-btn',
            'more-actions-btn', 'more-actions-menu', // <--- ADDED HERE
            'vendor-master-search', 'vendor-search-results-body', 'project-vendor-list-body',
            'new-project-btn', 'search-box', 'new-sample-project-btn', 'load-sample-xml-btn', 'project-list-body', 'load-from-file-btn', 'save-to-file-btn', 'xml-file-input', 'load-site-update-btn', 'site-update-file-input', 'toggle-invoices-btn',
            'pending-invoices-summary', 'pending-invoices-count', 'pending-invoices-amount', 'last-paid-amount', 'on-hold-amount', 'expiring-documents-summary', 'expiring-documents-count',
            'back-to-dashboard-btn', 'save-project-btn', 'create-revision-btn', 'project-view-title', 'page-size-selector', 'generate-pdf-btn', 'generate-pdf-from-preview-btn',
            'main-tab', 'scope-tab', 'fees-tab', 'invoicing-tab', 'swimming-pool-tab', 
            'documents-tab', 'tender-tab', 'vendors-tab', 'payment-cert-tab', 'schedule-tab', 'tools-tab', 'project-letters-tab',
            'brief-proposal-preview', 'full-agreement-preview', 'assignment-order-preview', 'tax-invoice-preview', 'tender-package-preview', 'vendor-list-preview', 'payment-certificate-preview', 'villa-schedule-preview', 'project-letter-preview',
            'proforma-preview', 'receipt-preview',
            'project-letter-type', 'project-letter-authority', 'project-letter-dynamic-fields', 'generate-project-letter-btn',
            'jobNo', 'agreementDate', 'projectStatus', 'clientName', 'clientMobile', 'clientEmail', 'clientPOBox', 'clientTrn', 'projectDescription', 'plotNo', 'area',
            'authority', 'otherAuthority', 'otherAuthorityContainer', 'projectType', 'builtUpArea', 'scope-selection-container', 'vatRate', 'lump-sum-group', 'lumpSumFee', 'percentage-group', 'constructionCostRate',
            'total-construction-cost-display', 'consultancyFeePercentage', 'designFeeSplit', 'supervisionFeeSplitDisplay', 'financial-summary-container', 'fee-milestone-group',
            'designDuration', 'constructionDuration', 'extendedSupervisionFee', 'notes-group', 'invoice-history-body', 'newInvoiceNo', 'milestone-billing-body',
            'supervision-billing-monthly-container',
            'current-invoice-items-body', 'raise-invoice-btn',
            'payment-cert-no', 'generate-new-cert-btn', 'cert-history-body',
            'pending-invoice-modal', 'pending-modal-close-btn', 'pending-invoice-list', 'expiring-documents-modal', 'expiring-modal-close-btn', 'expiring-documents-list',
            'site-files-modal', 'site-files-modal-close-btn', 'site-files-modal-title', 'site-photos-gallery', 'site-docs-gallery',
            'file-preview-modal', 'file-modal-close', 'file-preview-container',
            'bulletin-list', 'dash-cal-prev-btn', 'dash-cal-next-btn', 'dash-cal-month-year', 'dash-cal-body',
            'record-payment-modal', 'payment-modal-close-btn', 'payment-modal-inv-no', 'payment-modal-jobno', 'payment-modal-inv-index',
            'payment-method', 'payment-amount', 'payment-date', 'cheque-details-group', 'payment-cheque-no', 'payment-cheque-date',
            'payment-cheque-bank', 'save-payment-btn',
            'project-report-preview', 'toggle-report-options-btn', 'report-options-container', 'generate-report-preview-btn',
            'generate-all-projects-report-btn', 'all-projects-report-modal', 'all-projects-report-modal-close-btn', 'all-projects-report-project-list',
            'all-projects-report-select-all-btn', 'generate-multi-report-btn', 'all-projects-report-preview-container', 'download-multi-report-pdf-btn',
            'monthly-expense-total', 'monthly-income-total', 'monthly-balance-total',
            'new-sample-modal', 'sample-type-grid',
            'preview-zoom-slider', 'preview-zoom-value', 'preview-zoom-fit-btn',
            'update-preview-btn', 'export-word-btn', 'pdf-paging-mode',
            'save-to-cloud-btn', 'restore-from-cloud-btn', 
            'gdrive-sync-btn', 
            'cloud-modal-close-btn', 'cloud-save-settings-btn', 
            'cloud-fetch-backups-btn', 'cloud-gd-connect-btn', 'cloud-od-connect-btn'
        ];
        ids.forEach(id => {
            const el = document.getElementById(id);
            if (el) App.DOMElements[id] = el;
        });
        App.DOMElements.controlTabs = App.DOMElements['project-view']?.querySelector('.control-tabs');
        App.DOMElements.previewTabs = App.DOMElements['project-view']?.querySelector('.preview-tabs');
    }

    main();
    App.showDashboard = showDashboard;
    App.handleEditProject = handleEditProject;
});
