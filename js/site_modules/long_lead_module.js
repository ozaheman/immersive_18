/* START OF FILE js/site_modules/long_lead_module.js */

export const LongLeadModule = {
    
    init: (context) => {
        // No specific init needed for this version
         const container = document.getElementById('long-lead-table-body');
        if(container) {
            container.addEventListener('blur', (e) => {
                if(e.target.hasAttribute('contenteditable')) {
                    LongLeadModule.handleEdit(e, context);
                }
            }, true);
            container.addEventListener('click', (e) => {
                if(e.target.classList.contains('archive-ll-btn')) {
                    LongLeadModule.handleArchive(e.target.dataset.id, context);
                }
            });
        }
        // Listener for the new "Add Item" button
        document.getElementById('ll-add-btn')?.addEventListener('click', () => LongLeadModule.handleAddLongLeadItem(context));

        const searchInput = document.getElementById('long-lead-search-input');
        const archiveCheckbox = document.getElementById('long-lead-show-archived');
        
        const triggerRender = () => { if (context.onUpdate) context.onUpdate('long-lead-items'); };
        
        if (searchInput) searchInput.addEventListener('input', triggerRender);
        if (archiveCheckbox) archiveCheckbox.addEventListener('change', triggerRender);
    },
getReportData: (schedule, boq, longLeadLog = {}) => {
        const keywords = ['marble', 'tile', 'joinery', 'sanitary', 'kitchen', 'facade', 'cladding', 'glazing', 'paint', 'doors', 'windows', 'ac', 'hvac', 'pergola', 'lift', 'elevator'];
        const longLeadItems = new Map();
// Add manually logged items first
        Object.entries(longLeadLog).forEach(([id, logEntry]) => {
             if (logEntry.source === 'Manual') {
                 longLeadItems.set(id, {
                     id,
                     name: logEntry.name,
                     requiredOnSite: logEntry.requiredOnSite || 'N/A',
                     source: 'Manual',
                     log: logEntry
                 });
             }
        });
        if (schedule) {
            schedule.forEach(task => {
                if (keywords.some(kw => task.name.toLowerCase().includes(kw))) {
                    const id = `task-${task.id}`;
                    if (!longLeadItems.has(id)) {
                        longLeadItems.set(id, { id, name: task.name, requiredOnSite: task.start, source: 'Schedule', log: longLeadLog[id] || {} });
                    }
                }
            });
        }

        if (boq) {
            boq.forEach(item => {
                if (keywords.some(kw => item.description.toLowerCase().includes(kw))) {
                    const id = `boq-${item.id || item.description.slice(0, 10)}`;
                    if (!longLeadItems.has(id)) {
                         longLeadItems.set(id, { id, name: item.description, requiredOnSite: 'N/A', source: 'BOQ', log: longLeadLog[id] || {} });
                    }
                }
            });
        }
        return Array.from(longLeadItems.values());
    },
    render: async (schedule, boq, context) => {
        const container = document.getElementById('long-lead-table-body');
        if (!container) return;

        const { currentJobNo } = context.getState();
        const siteData = await window.DB.getSiteData(currentJobNo);
        const longLeadLog = siteData.longLeadLog || {};

        // Merge sources to get items
        let itemsArray = LongLeadModule.getReportData(schedule, boq, longLeadLog);

        const showArchivedChecked = document.getElementById('long-lead-show-archived')?.checked || false;
        itemsArray = itemsArray.filter(item => {
            const logEntry = longLeadLog[item.id] || {};
            return showArchivedChecked || !logEntry.archived;
        });

        const searchInput = document.getElementById('long-lead-search-input');
        if (searchInput && searchInput.value) {
            const term = searchInput.value.toLowerCase();
            itemsArray = itemsArray.filter(item => 
                (item.name && item.name.toLowerCase().includes(term)) ||
                (item.requiredOnSite && String(item.requiredOnSite).toLowerCase().includes(term))
            );
        }

        if (itemsArray.length === 0) {
            container.innerHTML = '<tr><td colspan="9" style="text-align:center; padding: 20px; color: #666;">No long-lead items identified from schedule, BOQ, or manual entries.</td></tr>';
            return;
        }

        const today = new Date();

        container.innerHTML = itemsArray.map(item => {
            const log = item.log || {};
            const procurementDays = parseInt(log.procurementDays) || 90;
            
            let procurementStart = 'N/A';
            let statusClass = 'status-ontrack';
            let statusText = 'On Track';

            if (item.requiredOnSite && item.requiredOnSite !== 'N/A') {
                const requiredDate = new Date(item.requiredOnSite);
                const startDate = new Date(requiredDate);
                startDate.setDate(startDate.getDate() - procurementDays);
                procurementStart = startDate.toISOString().split('T')[0];

                // Calculate Status
                if (today > requiredDate) {
                    statusClass = 'status-delayed';
                    statusText = 'OVERDUE SITE';
                } else if (!log.approvalDate) {
                    if (today > startDate) {
                        statusClass = 'status-delayed';
                        statusText = 'DELAYED ORDER';
                    } else {
                        const daysLeft = Math.ceil((startDate - today) / (1000 * 60 * 60 * 24));
                        if (daysLeft < 14) {
                            statusClass = 'status-urgent';
                            statusText = 'ORDER SOON';
                        }
                    }
                } else if (log.approvalDate && !log.deliveryDate) {
                     statusText = 'APPROVED/ORDERED';
                     statusClass = 'status-ontrack';
                }
            }

            return `
                <tr data-id="${item.id}">
                    <td style="font-weight:600;">${item.name}</td>
                    <td data-field="procurementDays" contenteditable="true" style="text-align:center; background:#fff8e1;">${procurementDays}</td>
                    <td style="color:#666;">${procurementStart}</td>
                    <td data-field="submittalDate" contenteditable="true" class="editable-cell">${log.submittalDate || ''}</td>
                    <td data-field="approvalDate" contenteditable="true" class="editable-cell">${log.approvalDate || ''}</td>
                    <td data-field="deliveryDate" contenteditable="true" class="editable-cell">${log.deliveryDate || ''}</td>
                    <td style="font-weight:500;">${item.requiredOnSite}</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td>
                        <small style="color:#888; display:block; margin-bottom:4px;">${item.source}</small>
                        <button class="secondary-button small-button archive-ll-btn" data-id="${item.id}" style="font-size: 10px; padding: 2px 4px;">${log.archived ? 'Unarchive' : 'Archive'}</button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    

    handleArchive: async (id, context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData.longLeadLog) siteData.longLeadLog = {};
        if (!siteData.longLeadLog[id]) siteData.longLeadLog[id] = {};

        siteData.longLeadLog[id].archived = !siteData.longLeadLog[id].archived;
        await window.DB.putSiteData(siteData);
        
        if (context.onUpdate) context.onUpdate('long-lead-items');
    },

    handleEdit: async (e, context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;
        
        const cell = e.target;
        const row = cell.closest('tr');
        const id = row.dataset.id;
        const field = cell.dataset.field;
        const value = cell.textContent.trim();

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData.longLeadLog) siteData.longLeadLog = {};
        if (!siteData.longLeadLog[id]) siteData.longLeadLog[id] = {};

        siteData.longLeadLog[id][field] = value;
        
        await window.DB.putSiteData(siteData);
        
        // Re-render to update calculated fields if necessary
        if (field === 'procurementDays') {
            if (context.onUpdate) context.onUpdate('long-lead-items');
        }
    },
    handleAddLongLeadItem: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        const nameInput = document.getElementById('ll-new-name');
        const daysInput = document.getElementById('ll-new-days');
        const requiredInput = document.getElementById('ll-new-required');

        const name = nameInput.value.trim();
        const days = parseInt(daysInput.value) || 90;
        const requiredDate = requiredInput.value;

        if (!name) {
            alert("Please enter an item name.");
            return;
        }

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData.longLeadLog) siteData.longLeadLog = {};
        
        const newId = `manual-${Date.now()}`;
        siteData.longLeadLog[newId] = {
            name: name,
            procurementDays: days,
            requiredOnSite: requiredDate,
            source: 'Manual'
        };

        await window.DB.putSiteData(siteData);
        
        // Clear inputs and re-render
        nameInput.value = '';
        daysInput.value = '90';
        requiredInput.value = '';
        await context.onUpdate('long-lead-items');
    }
    /*
    handleEditxx: async (e, context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;
        
        const cell = e.target;
        const row = cell.closest('tr');
        const id = row.dataset.id;
        const field = cell.dataset.field;
        const value = cell.textContent.trim();

        const siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData.longLeadLog) siteData.longLeadLog = {};
        if (!siteData.longLeadLog[id]) siteData.longLeadLog[id] = {};

        siteData.longLeadLog[id][field] = value;
        
        await window.DB.putSiteData(siteData);
        
            const procurementDays = log.procurementDays || 90;
            let procurementStart = 'N/A';
            if(item.requiredOnSite !== 'N/A') {
                const requiredDate = new Date(item.requiredOnSite);
                requiredDate.setDate(requiredDate.getDate() - procurementDays);
                procurementStart = requiredDate.toISOString().split('T')[0];
            }

            return `
                <tr data-id="${item.id}">
                    <td>${item.name}</td>
                    <td data-field="procurementDays" contenteditable="true">${procurementDays}</td>
                    <td>${procurementStart}</td>
                    <td data-field="submittalDate" contenteditable="true">${log.submittalDate || ''}</td>
                    <td data-field="approvalDate" contenteditable="true">${log.approvalDate || ''}</td>
                    <td data-field="deliveryDate" contenteditable="true">${log.deliveryDate || ''}</td>
                    <td>${item.requiredOnSite}</td>
                    <td><small>${item.source}</small></td>
                </tr>
            `;
        
    }
    */

};