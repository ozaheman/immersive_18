App.ProjectTabs.PaymentCert = (() => {
    let activeCertDataForPreview = null; // State variable to hold the current certificate for preview
    let activeContractorFilter = 'all'; 

    function init() {
        const container = document.getElementById('payment-cert-tab');
        if (!container) return;

        Object.assign(App.DOMElements, {
            paymentCertSummary: document.getElementById('payment-cert-summary'),
            generateNewCertBtn: document.getElementById('generate-new-cert-btn'),
            certHistoryBody: document.getElementById('cert-history-body'),
            paymentCertBoqBody: document.getElementById('payment-cert-boq-body'),
            certContractorFilter: document.getElementById('payment-cert-contractor-filter'),
        });
        setupEventListeners();
    }

    function setupEventListeners() {
        const tab = document.getElementById('payment-cert-tab');
        if (!tab) return;
        
        tab.addEventListener('click', async (e) => {
            if (!App.currentProjectJobNo) return;
            
            if (e.target.id === 'generate-new-cert-btn') {
                await generateAndSavePaymentCertificate();
            } else if (e.target.matches('.view-cert-btn')) {
                const index = e.target.dataset.index;
                const project = await DB.getProject(App.currentProjectJobNo);
                const certData = project?.paymentCertificates?.[index];
                if (certData) {
                    activeCertDataForPreview = certData; // Set the active certificate data
                    await renderPreview(); // Render the preview from the new state
                    App.DOMElements.previewTabs.querySelector(`[data-tab="payment-certificate"]`).click();
                }
            }
        });

        if (App.DOMElements.certContractorFilter) {
            App.DOMElements.certContractorFilter.addEventListener('change', (e) => {
                activeContractorFilter = e.target.value;
                DB.getProject(App.currentProjectJobNo).then(p => renderTab(p));
            });
        }
    }

    async function renderTab(project) {
        if (!project || !App.DOMElements.certHistoryBody || !App.DOMElements.paymentCertBoqBody) return;

        const siteData = await DB.getSiteData(project.jobNo) || {};
        let certs = Array.isArray(project.paymentCertificates) ? project.paymentCertificates : [];
        let boq = siteData.boq || [];

        // --- Populate Filter Dropdown (Once) ---
        if (App.DOMElements.certContractorFilter && App.DOMElements.certContractorFilter.options.length <= 1) {
            const mainContractor = project?.contractorInfo?.name || 'Main Contractor';
            const subs = siteData.subcontractors || [];
            const vendors = siteData.selectedVendors || [];
            
            App.DOMElements.certContractorFilter.innerHTML = '<option value="all">Overall Project / All Entities</option>';

            const optGroupRoles = document.createElement('optgroup');
            optGroupRoles.label = "Filter by Role";
            ['Main Contractor', 'Subcontractor', 'Vendor', 'Supplier'].forEach(r => {
                const opt = document.createElement('option');
                opt.value = `ROLE:${r}`;
                opt.textContent = `[Role] ${r}`;
                optGroupRoles.appendChild(opt);
            });
            App.DOMElements.certContractorFilter.appendChild(optGroupRoles);

            const optGroupNames = document.createElement('optgroup');
            optGroupNames.label = "Filter by Name";
            
            const entities = [mainContractor, ...subs.map(s => s.company || s.name), ...vendors.map(v => v.manufacturer || v.company || v.name)].filter(Boolean);
            const uniqueEntities = [...new Set(entities)].sort();
            
            uniqueEntities.forEach(name => {
                const opt = document.createElement('option');
                opt.value = `NAME:${name}`;
                opt.textContent = name;
                optGroupNames.appendChild(opt);
            });
            App.DOMElements.certContractorFilter.appendChild(optGroupNames);
            
            App.DOMElements.certContractorFilter.value = activeContractorFilter;
        }

        // --- Apply Filter ---
        if (activeContractorFilter !== 'all') {
            if (activeContractorFilter.startsWith('ROLE:')) {
                const targetRole = activeContractorFilter.replace('ROLE:', '');
                boq = boq.filter(item => item.role === targetRole || (targetRole === 'Main Contractor' && (!item.role || item.role === 'Main Contractor')));
                certs = certs.filter(c => c.contractorRole === targetRole || (!c.contractorRole && c.contractor === targetRole));
            } else if (activeContractorFilter.startsWith('NAME:')) {
                const targetName = activeContractorFilter.replace('NAME:', '');
                boq = boq.filter(item => item.contractor === targetName || (targetName === 'Main Contractor' && (!item.contractor || item.contractor === 'Main Contractor')));
                certs = certs.filter(c => c.contractor === targetName);
            }
        }

        // --- Render Summary based on Site Data & Filter ---
        const summaryContainer = App.DOMElements.paymentCertSummary;
        
        // Calculate totals for active group
        const totalContractValue = boq.reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);
        const currentWorkValue = boq.reduce((sum, i) => sum + ((i.qty || 0) * (i.rate || 0) * ((i.curr_perc || 0) / 100)), 0);
        const previousCertValue = (Array.isArray(certs) ? certs : []).reduce((sum, c) => sum + (c.totalForInvoice || 0), 0);
        
        let activeLabel = 'Overall Project';
        if (activeContractorFilter.startsWith('ROLE:')) activeLabel = `[Role] ${activeContractorFilter.replace('ROLE:', '')}`;
        else if (activeContractorFilter.startsWith('NAME:')) activeLabel = activeContractorFilter.replace('NAME:', '');

        if (currentWorkValue > 0) {
            const prevPercentage = totalContractValue > 0 ? (previousCertValue / totalContractValue) * 100 : 0;
            const currentTotalPercentage = totalContractValue > 0 ? ((previousCertValue + currentWorkValue) / totalContractValue) * 100 : 0;
            const percentageChange = currentTotalPercentage - prevPercentage;

            summaryContainer.innerHTML = `
                <p style="margin: 0; font-weight: bold; color: #0d6efd;">
                    <strong>${activeLabel}</strong> has finalized new work valued at ${App.formatCurrency(currentWorkValue)}.
                </p>
                <p style="margin: 5px 0 0 0; font-size: 0.9em; color: #555;">
                    Progress increased by <strong>${percentageChange.toFixed(2)}%</strong> 
                    (from ${prevPercentage.toFixed(2)}% to ${currentTotalPercentage.toFixed(2)}%).
                </p>
            `;
            App.DOMElements.generateNewCertBtn.disabled = false;
        } else {
            summaryContainer.innerHTML = `
                <p style="margin: 0;">No NEW work progress has been finalized for <strong>${activeLabel}</strong>.</p>
                <p style="margin: 5px 0 0 0; font-size: 0.85em; color: #888;">Awaiting site engineer or contractor to submit "Raise Bill" request from the site dashboard.</p>
            `;
            App.DOMElements.generateNewCertBtn.disabled = true;
        }

        // --- Render BOQ Verification Table ---
        const boqBody = App.DOMElements.paymentCertBoqBody;
        boqBody.innerHTML = '';
        if(boq.length === 0){
             boqBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No relevant BOQ items found for this filter.</td></tr>';
        } else {
            boq.forEach(item => {
                const isNewWork = (item.curr_perc || 0) > 0;
                const oldProgress = item.prev_perc || 0;
                const totalProgress = oldProgress + (item.curr_perc || 0);
                const row = boqBody.insertRow();
                if(isNewWork) {
                    row.classList.add('boq-highlight');
                    row.style.background = '#f0f9ff';
                }
                
                row.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.description}</td>
                    <td style="text-align:right;">${oldProgress.toFixed(2)}%</td>
                    <td style="text-align:right;">${item.curr_perc > 0 ? `+${item.curr_perc.toFixed(2)}%` : '0.00%'}</td>
                    <td style="text-align:right;">${totalProgress.toFixed(2)}%</td>
                `;
            });
        }

        // --- Render Certificate History ---
        const tbody = App.DOMElements.certHistoryBody;
        tbody.innerHTML = '';
        if (certs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No certificates issued yet.</td></tr>';
        } else {
            certs.forEach((cert, index) => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${cert.certNo}</td>
                    <td>${App.formatDate(cert.date)}</td>
                    <td style="text-align:right;">${App.formatCurrency(cert.netPayable)}</td>
                    <td><button class="view-cert-btn secondary-button small-button" data-index="${index}">View</button></td>
                `;
            });
        }
    }

    async function generateAndSavePaymentCertificate() {
        const project = await DB.getProject(App.currentProjectJobNo);
        const siteData = await DB.getSiteData(App.currentProjectJobNo);

        if (!siteData || !siteData.boq) return;

        if (activeContractorFilter === 'all') {
            if (!confirm(`Generate individual payment certificates for ALL entities with pending progress?`)) return;
            
            const pendingItems = siteData.boq.filter(i => (i.curr_perc || 0) > 0);
            if (pendingItems.length === 0) {
                alert("Nothing to certify for the current project.");
                return;
            }
            
            const entities = [...new Set(pendingItems.map(i => i.contractor || 'Main Contractor'))];
            let generatedCount = 0;
            const newCerts = [];
            let sumTotalForInvoice = 0;
            
            for (const entityName of entities) {
                const eItems = pendingItems.filter(i => (i.contractor || 'Main Contractor') === entityName);
                const eWorkValue = eItems.reduce((sum, i) => sum + ((i.qty || 0) * (i.rate || 0) * ((i.curr_perc || 0) / 100)), 0);
                if (eWorkValue <= 0) continue;
                
                const eTotalValue = siteData.boq.filter(i => (i.contractor || 'Main Contractor') === entityName)
                                            .reduce((sum, i) => sum + ((i.qty || 0) * (i.rate || 0)), 0);
                                            
                const previousCerts = (project.paymentCertificates || []).filter(c => c.contractor === entityName);
                const previouslyCertifiedValue = previousCerts.reduce((sum, cert) => sum + cert.totalForInvoice, 0);
                
                const workDoneValue = previouslyCertifiedValue + eWorkValue;
                const totalProgress = eTotalValue > 0 ? (workDoneValue / eTotalValue) * 100 : 0;
                
                const retention = workDoneValue * 0.10;
                const advanceDeduction = workDoneValue * 0.10;
                const totalForInvoice = eWorkValue;
                const vatRate = project.vatRate || 5;
                const vat = totalForInvoice > 0 ? totalForInvoice * (vatRate / 100) : 0;
                let netPayable = totalForInvoice + vat;
                const roundOff = Math.round(netPayable) - netPayable;
                netPayable = Math.round(netPayable);
                
                const certCode = entityName === 'Main Contractor' ? 'MAIN' : `SUB-${entityName.substring(0,3).toUpperCase()}`;
                const certCount = previousCerts.length;
                const newCertNo = `PC-${certCode}-${String(certCount + 1).padStart(2, '0')}`;
                
                const newCert = {
                    certNo: newCertNo, 
                    contractor: entityName,
                    contractorRole: eItems[0].role || '',
                    date: new Date().toISOString(), 
                    totalContractValue: eTotalValue, 
                    workDoneValue,
                    workDonePercentage: totalProgress.toFixed(2), 
                    retention, 
                    advanceDeduction,
                    previouslyCertified: previouslyCertifiedValue, 
                    totalForInvoice, 
                    vat, 
                    roundOff, 
                    netPayable
                };
                newCerts.push(newCert);
                generatedCount++;
                sumTotalForInvoice += totalForInvoice;
                
                // Finalize BOQ specifically for this entity
                siteData.boq.forEach(item => {
                    if ((item.contractor || 'Main Contractor') === entityName && (item.curr_perc || 0) > 0) {
                        item.prev_perc = (item.prev_perc || 0) + item.curr_perc;
                        item.curr_perc = 0;
                    }
                });
            }
            
            if (generatedCount > 0) {
                if (!project.paymentCertificates) project.paymentCertificates = [];
                project.paymentCertificates.push(...newCerts);
                await DB.putProject(project);
                
                siteData.totalPreviousCertified = (siteData.totalPreviousCertified || 0) + sumTotalForInvoice;
                siteData.totalCurrentCertified = 0;
                await DB.putSiteData(siteData);
                
                App.Bulletin.log('Batch Payment Certificates', `Generated <strong>${generatedCount}</strong> certificates for pending entities.`);
                alert(`Batch Generation Complete: ${generatedCount} certificates created.`);
                activeCertDataForPreview = newCerts[newCerts.length - 1]; 
                await renderTab(project);
                await renderPreview();
                if (App.DOMElements.previewTabs && App.DOMElements.previewTabs.querySelector) {
                   const pt = App.DOMElements.previewTabs.querySelector(`[data-tab="payment-certificate"]`);
                   if(pt) pt.click();
                }
            } else {
                alert("Nothing new to certify.");
            }
            return;
        }

        // ORIGINAL LOGIC FALLBACK FOR SPECIFIC FILTER
        let filteredBoq = siteData.boq;
        let filteredCerts = project.paymentCertificates || [];
        
        let targetRole = '';
        let targetName = '';

        if (activeContractorFilter.startsWith('ROLE:')) {
            targetRole = activeContractorFilter.replace('ROLE:', '');
            filteredBoq = filteredBoq.filter(item => item.role === targetRole || (targetRole === 'Main Contractor' && (!item.role || item.role === 'Main Contractor')));
            filteredCerts = filteredCerts.filter(c => c.contractorRole === targetRole || (!c.contractorRole && c.contractor === targetRole));
        } else if (activeContractorFilter.startsWith('NAME:')) {
            targetName = activeContractorFilter.replace('NAME:', '');
            filteredBoq = filteredBoq.filter(item => item.contractor === targetName || (targetName === 'Main Contractor' && (!item.contractor || item.contractor === 'Main Contractor')));
            filteredCerts = filteredCerts.filter(c => c.contractor === targetName);
        }

        const currentWorkValue = filteredBoq.reduce((sum, i) => sum + ((i.qty || 0) * (i.rate || 0) * ((i.curr_perc || 0) / 100)), 0);
        if (currentWorkValue <= 0) {
            alert("Nothing to certify for the current selection.");
            return;
        }
        
        const certCount = filteredCerts.length;
        const contractorCode = targetRole ? `ROLE-${targetRole.substring(0,3).toUpperCase()}` : (targetName ? `SUB-${targetName.substring(0,3).toUpperCase()}` : 'MAIN');
        const certNo = `PC-${contractorCode}-${String(certCount + 1).padStart(2, '0')}`;
        
        const previouslyCertifiedValue = filteredCerts.reduce((sum, cert) => sum + cert.totalForInvoice, 0);
        const workDoneValue = previouslyCertifiedValue + currentWorkValue;
        const totalContractValue = filteredBoq.reduce((sum, item) => sum + ((item.qty || 0) * (item.rate || 0)), 0);
        const totalProgress = totalContractValue > 0 ? (workDoneValue / totalContractValue) * 100 : 0;
        
        const retention = workDoneValue * 0.10;
        const advanceDeduction = workDoneValue * 0.10;
        const totalForInvoice = currentWorkValue;
        const vat = totalForInvoice > 0 ? totalForInvoice * ((project.vatRate || 5) / 100) : 0;
        const netPayable = totalForInvoice + vat;
        const roundOff = Math.round(netPayable) - netPayable;

        const newCertData = {
            certNo, 
            contractor: targetName || 'Multiple',
            contractorRole: targetRole || '',
            date: new Date().toISOString(), 
            totalContractValue, 
            workDoneValue,
            workDonePercentage: totalProgress.toFixed(2), 
            retention, 
            advanceDeduction,
            previouslyCertified: previouslyCertifiedValue, 
            totalForInvoice, 
            vat, 
            roundOff, 
            netPayable: Math.round(netPayable)
        };

        if (!project.paymentCertificates) project.paymentCertificates = [];
        project.paymentCertificates.push(newCertData);
        await DB.putProject(project);

        filteredBoq.forEach(item => {
            if (item.curr_perc > 0) {
                item.prev_perc = (item.prev_perc || 0) + item.curr_perc;
                item.curr_perc = 0;
            }
        });
        
        siteData.totalPreviousCertified = (siteData.totalPreviousCertified || 0) + currentWorkValue;
        siteData.totalCurrentCertified = 0;
        
        await DB.putSiteData(siteData);

        activeCertDataForPreview = newCertData;
        await renderTab(project);
        await renderPreview();
        if (App.DOMElements.previewTabs && App.DOMElements.previewTabs.querySelector) {
           const pt = App.DOMElements.previewTabs.querySelector(`[data-tab="payment-certificate"]`);
           if(pt) pt.click();
        }
        
        App.Bulletin.log('Payment Certificate Generated', `Cert <strong>${certNo}</strong> for <strong>${activeContractorFilter}</strong> was generated.`);
        alert(`Payment Certificate ${certNo} for ${activeContractorFilter} has been generated and saved.`);
    }

    async function renderPreview() {
        const container = App.DOMElements['payment-certificate-preview'];
        if (!container) return;
        
        if (!activeCertDataForPreview) {
            container.innerHTML = `<div class="document-preview a4"><p style="text-align: center; padding: 50px;">Generate or select a certificate from the history to view its preview.</p></div>`;
            return;
        }
        const project = await DB.getProject(App.currentProjectJobNo);
        container.innerHTML = window.PROJECT_DOCUMENT_TEMPLATES.paymentCertificate(activeCertDataForPreview, project);
    }
    
    function resetPreviewState() {
        activeCertDataForPreview = null;
    }

    return {
        init,
        renderTab,
        renderPreview,
        resetPreviewState,
    };

})();