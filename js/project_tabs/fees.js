App.ProjectTabs.Fees = (() => {

function init() {
    const container = document.getElementById('fees-tab');
    if (!container) return;
    container.innerHTML = `
        <h3>Financials</h3>
        <div class="input-group-grid" style="grid-template-columns: repeat(4, 1fr);">
            <div class="input-group"><label for="vatRate">VAT Rate (%)</label><input type="text" id="vatRate" value="5"></div>
        </div>
        <div style="display: flex; gap: 20px; flex-wrap: wrap; margin-bottom: 20px;">
            <div class="input-group checkbox-group"><label><input type="checkbox" id="showFeePercentages" checked> Include % in documents</label></div>
            <div class="input-group checkbox-group"><label><input type="checkbox" id="showDiscount"> Display Discount</label></div>
            <div class="input-group checkbox-group"><label><input type="checkbox" id="showConstPeriodScope"> Show Cons. Period in Scope</label></div>
        </div><hr>
        <h3>Fee Calculation</h3>
        <div class="input-group"><label>Remuneration Type</label><div id="remuneration-type-selector"><label><input type="radio" name="remunerationType" value="lumpSum"> Lumpsum</label><label><input type="radio" name="remunerationType" value="percentage" checked> Percentage</label></div></div>
        <div id="lump-sum-group" class="input-group" style="display: none;"><label>Lumpsum Fee (AED)</label><input type="text" id="lumpSumFee" value="122500"></div>
        <div id="percentage-group">
            <div class="input-group"><label for="constructionCostRate">Cost/sq ft (AED)</label><input type="text" id="constructionCostRate" value="350"></div>
            <div class="input-group"><label>Est. Construction Cost</label><strong id="total-construction-cost-display">...</strong></div>
            <div class="input-group"><label for="consultancyFeePercentage">Fee (%)</label><input type="text" id="consultancyFeePercentage" value="3.5"></div>
        </div>
        <h3>Fee Split</h3>
        <div class="input-group-grid">
            <div class="input-group"><label for="designFeeSplit">Design Fee (%)</label><input type="text" id="designFeeSplit" value="60"></div>
            <div class="input-group"><label>Supervision Fee (%)</label><strong id="supervisionFeeSplitDisplay">40%</strong></div>
        </div>
        <div id="discount-group" class="input-group" style="display: none;">
            <label for="discountAmount">Overall Discount (AED)</label>
            <input type="text" id="discountAmount" value="0">
        </div>
        <div id="financial-summary-container" class="financial-summary"></div><hr>
        <div class="milestone-header">
            <h3>Design Fee Milestones (Editable)</h3>
            <span id="milestone-total-percentage" class="cumulative-total"></span>
        </div>
        <div class="input-group checkbox-group" style="margin-bottom: 10px;"><label><input type="checkbox" id="lockDesignMilestones"> Lock Design Fee Milestones (Prevent automatic recalculations)</label></div>
        <div id="fee-milestone-group"></div>
        <button id="add-milestone-btn" class="secondary-button" style="width: 100%; margin-top: 10px;">+ Add Milestone</button>
        <hr>
        <h3>Supervision Fee</h3>
        <div class="input-group"><label>Billing Method</label><div id="supervision-billing-method-selector"><label><input type="radio" name="supervisionBillingMethod" value="monthly" checked> Monthly</label><label><input type="radio" name="supervisionBillingMethod" value="progress"> Progress</label></div></div>
        <h3>Timeline</h3>
        <div class="input-group-grid">
            <div class="input-group"><label>Design (Months)</label><input type="text" id="designDuration" value="4"></div>
            <div id="constructionDurationGroup" class="input-group"><label>Construction (Months)</label><input type="text" id="constructionDuration" value="14"></div>
        </div>
        <div class="input-group"><label>Extended Fee (AED/month)</label><input type="text" id="extendedSupervisionFee" value="7500"></div>
        <h4>Notes & Exclusions</h4>
        <div class="checkbox-group" id="notes-group"></div>
         <!-- MODIFICATION START -->
        <div class="input-group" style="margin-top: 10px;">
            <label for="custom-notes">Additional Notes & Exclusions</label>
            <textarea id="custom-notes" rows="3" placeholder="Enter any custom notes or exclusions to be added to the agreement..."></textarea>
        </div>
        <!-- MODIFICATION END -->
    `;
    
    Object.assign(App.DOMElements, {
        vatRate: document.getElementById('vatRate'),
        lumpSumFee: document.getElementById('lumpSumFee'),
        constructionCostRate: document.getElementById('constructionCostRate'),
        consultancyFeePercentage: document.getElementById('consultancyFeePercentage'),
        designFeeSplit: document.getElementById('designFeeSplit'),
        designDuration: document.getElementById('designDuration'),
        constructionDuration: document.getElementById('constructionDuration'),
        extendedSupervisionFee: document.getElementById('extendedSupervisionFee'),
        showFeePercentages: document.getElementById('showFeePercentages'),
        showDiscount: document.getElementById('showDiscount'),
        showConstPeriodScope: document.getElementById('showConstPeriodScope'),
        lockDesignMilestones: document.getElementById('lockDesignMilestones'),
        discountAmount: document.getElementById('discountAmount'),
        discountGroup: document.getElementById('discount-group'),
        feeMilestoneGroup: document.getElementById('fee-milestone-group'),
        financialSummaryContainer: document.getElementById('financial-summary-container'),
        totalConstructionCostDisplay: document.getElementById('total-construction-cost-display'),
        supervisionFeeSplitDisplay: document.getElementById('supervisionFeeSplitDisplay'),
        lumpSumGroup: document.getElementById('lump-sum-group'),
        percentageGroup: document.getElementById('percentage-group'),
        notesGroup: document.getElementById('notes-group'),
        addMilestoneBtn: document.getElementById('add-milestone-btn'),
        // MODIFICATION START
        customNotes: document.getElementById('custom-notes')
        // MODIFICATION END
    });

    const notesContainer = App.DOMElements.notesGroup;
    CONTENT.NOTES.forEach(item => {
        const div = document.createElement('div');
        div.style.cssText = 'display:flex; align-items:flex-start; margin-bottom:5px;';
        div.innerHTML = `
            <input type="checkbox" id="${item.id}" style="margin-top: 4px; margin-right: 8px;">
            <span class="note-text" data-note-id="${item.id}" contenteditable="true" style="flex:1; border-bottom:1px dashed #ccc; padding:2px;">${item.text}</span>
            <span class="clear-note-override-btn" data-note-id="${item.id}" style="display:none; cursor:pointer; color:#d9534f; margin-left:8px; font-weight:bold; font-size:0.9em;" title="Clear Override">↺ Reset</span>
        `;
        notesContainer.appendChild(div);
    });
    
    setupEventListeners();
}

function setupEventListeners() {
    const container = document.getElementById('fees-tab');
    container.addEventListener('input', (e) => {
        if (e.target.name === 'remunerationType') updateRemunerationView();
        if (e.target.id === 'designFeeSplit') App.DOMElements.supervisionFeeSplitDisplay.textContent = `${100 - (parseFloat(e.target.value) || 0)}%`;
        if (e.target.id === 'showDiscount') updateDiscountView();
        if (e.target.classList.contains('milestone-percentage-input')) {
            updateCumulativePercentages();
            if (App.DOMElements.lockDesignMilestones?.checked) {
                const designFeePortion = getFeeDistribution().designFeePortion;
                const row = e.target.closest('.milestone-percent-group');
                row.dataset.lockedAmount = (designFeePortion * (parseFloat(e.target.value) || 0) / 100).toFixed(2);
            }
        }
        if(['builtUpArea', 'vatRate', 'lumpSumFee', 'constructionCostRate', 'consultancyFeePercentage', 'designFeeSplit', 'discountAmount'].includes(e.target.id)) {
            updateFinancialSummary();
        }
    });

        container.addEventListener('input', (e) => {
            if (e.target.classList.contains('note-text') && e.target.isContentEditable) {
                e.target.setAttribute('data-manually-edited', 'true');
                const btn = e.target.closest('div').querySelector('.clear-note-override-btn');
                if (btn) btn.style.display = 'inline-block';
            }
        });

        container.addEventListener('click', (e) => {
             if (e.target.classList.contains('clear-note-override-btn')) {
                 const noteId = e.target.dataset.noteId;
                 const definition = CONTENT.NOTES?.find(t => t.id === noteId);
                 if (definition) {
                     const noteEl = e.target.closest('div').querySelector('.note-text');
                     if (noteEl) {
                         noteEl.innerHTML = definition.text;
                         noteEl.removeAttribute('data-manually-edited');
                         e.target.style.display = 'none';
                         if (typeof App.refreshCurrentPreview === 'function') App.refreshCurrentPreview();
                     }
                 }
             }
        });

        App.DOMElements.lockDesignMilestones?.addEventListener('change', (e) => {
            // Checkbox solely handles drag locking now - calculation bypasses it!
        });

    App.DOMElements.addMilestoneBtn.addEventListener('click', () => {
        const newMilestone = { id: `custom_${Date.now()}`, text: 'New Milestone', percentage: 0 };
        renderMilestoneRow(newMilestone);
        updateCumulativePercentages();
    });

    App.DOMElements.feeMilestoneGroup.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-milestone-btn')) {
            e.target.closest('.milestone-percent-group').remove();
            updateCumulativePercentages();
            updateFinancialSummary();
        }
    });

    const handleMathEval = (input) => {
        const val = input.value;
        if (/[+\-*/]/.test(val)) {
            try {
                let result = Function('"use strict";return (' + val + ')')();
                if (!isNaN(result)) {
                    // Specific logic for old milestone parsing
                    if (input.classList.contains('milestone-percentage-input') && result < 1.0) {
                        result = result * 100;
                    }
                    input.value = result;
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                }
            } catch (err) {
                console.error("Calculation error:", err);
            }
        }
    };

    container.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' && e.target.type === 'text' && e.key === 'Enter') {
            handleMathEval(e.target);
            e.target.blur(); // Trigger formatting on blur
        }
    });
    
    container.addEventListener('blur', (e) => {
        if (e.target.tagName === 'INPUT' && e.target.type === 'text') {
            handleMathEval(e.target);
            // Some specific formatting requires input event triggers if math wasn't evaluated
            if (['builtUpArea', 'vatRate', 'lumpSumFee', 'constructionCostRate', 'consultancyFeePercentage', 'designFeeSplit', 'discountAmount', 'extendedSupervisionFee'].includes(e.target.id)) {
                 updateFinancialSummary();
            }
        }
    }, true); // Capture mode so blur gets handled without issues

    App.DOMElements.builtUpArea?.addEventListener('input', updateFinancialSummary);

    const formatDurationInput = (e) => {
        const val = parseFloat(e.target.value);
        if (!isNaN(val) && val > 0 && val < 1.0) {
            e.target.value = Math.ceil(val * 30) + ' days';
        }
    };
    App.DOMElements.designDuration?.addEventListener('blur', formatDurationInput);
    App.DOMElements.constructionDuration?.addEventListener('blur', formatDurationInput);

    // --- DRAG AND DROP REORDERING ---
    let draggedItem = null;
    App.DOMElements.feeMilestoneGroup.addEventListener('dragstart', (e) => {
        if (App.DOMElements.lockDesignMilestones?.checked) {
            e.preventDefault();
            return;
        }
        draggedItem = e.target.closest('.milestone-percent-group');
        if (draggedItem) {
            e.dataTransfer.effectAllowed = 'move';
            draggedItem.style.opacity = '0.5';
            // Firefox needs this
            e.dataTransfer.setData('text/plain', '');
        }
    });

    App.DOMElements.feeMilestoneGroup.addEventListener('dragover', (e) => {
        if (!draggedItem) return;
        e.preventDefault();
        const overItem = e.target.closest('.milestone-percent-group');
        if (overItem && overItem !== draggedItem) {
            const rect = overItem.getBoundingClientRect();
            const midpoint = rect.top + rect.height / 2;
            if (e.clientY < midpoint) {
                overItem.parentNode.insertBefore(draggedItem, overItem);
            } else {
                overItem.parentNode.insertBefore(draggedItem, overItem.nextSibling);
            }
        }
    });

    App.DOMElements.feeMilestoneGroup.addEventListener('dragend', (e) => {
        if (draggedItem) {
            draggedItem.style.opacity = '1';
            draggedItem = null;
            // Immediate refresh of cumulative totals and summaries based on new order
            updateCumulativePercentages();
            updateFinancialSummary();
        }
    });
}

function renderMilestoneRow(milestone) {
    const group = App.DOMElements.feeMilestoneGroup;
    const div = document.createElement('div');
    div.className = 'milestone-percent-group';
    div.dataset.id = milestone.id;
    div.draggable = true;
    div.innerHTML = `
        <span class="drag-handle" style="cursor: grab; padding: 0 8px; color: #aaa; font-size: 1.2em; user-select: none;">⋮⋮</span>
        <input type="text" class="milestone-label-input" value="${milestone.text}">
        <input type="text" class="milestone-percentage-input" value="${milestone.percentage}" placeholder="0.0">
        <span>%</span>
        <button class="delete-milestone-btn" title="Delete Milestone">×</button>
    `;
    group.appendChild(div);
}

function renderMilestones(milestones = []) {
    App.DOMElements.feeMilestoneGroup.innerHTML = '';
    milestones.forEach(renderMilestoneRow);
    updateCumulativePercentages();
}

function populateTabData(project) {
    const floatFields = ['vatRate', 'lumpSumFee', 'constructionCostRate', 'consultancyFeePercentage', 'designFeeSplit', 'extendedSupervisionFee'];
    floatFields.forEach(id => { if (App.DOMElements[id]) App.DOMElements[id].value = project[id] || 0; });
    if (App.DOMElements.showFeePercentages) App.DOMElements.showFeePercentages.checked = project.showFeePercentages !== undefined ? project.showFeePercentages : true;
    if (App.DOMElements.showDiscount) App.DOMElements.showDiscount.checked = project.showDiscount || false;
    if (App.DOMElements.showConstPeriodScope) App.DOMElements.showConstPeriodScope.checked = project.showConstructionPeriodInScope || false;
    if (App.DOMElements.lockDesignMilestones) App.DOMElements.lockDesignMilestones.checked = project.lockMilestones || false;
    if (App.DOMElements.discountAmount) App.DOMElements.discountAmount.value = project.discountAmount || 0;
    
    // Format duration fields on load
    ['designDuration', 'constructionDuration'].forEach(id => {
        if (App.DOMElements[id]) {
            const val = parseFloat(project[id]) || 0;
            App.DOMElements[id].value = (val > 0 && val < 1.0) ? Math.ceil(val * 30) + ' days' : val;
        }
    });
    
    const remTypeEl = document.querySelector(`input[name="remunerationType"][value="${project.remunerationType || 'percentage'}"]`);
    if (remTypeEl) remTypeEl.checked = true;
    
    const supBillingEl = document.querySelector(`input[name="supervisionBillingMethod"][value="${project.supervisionBillingMethod || 'monthly'}"]`);
    if (supBillingEl) supBillingEl.checked = true;

    const notesOverrides = project.notesOverrides || {};
    CONTENT.NOTES.forEach(item => { 
        const cb = document.getElementById(item.id); 
        if (cb) {
            cb.checked = project.notes?.[item.id] || false; 
            const noteEl = cb.closest('div')?.querySelector('.note-text');
            if (noteEl && notesOverrides[item.id]) {
                noteEl.innerHTML = notesOverrides[item.id];
                noteEl.setAttribute('data-manually-edited', 'true');
                const btn = cb.closest('div').querySelector('.clear-note-override-btn');
                if (btn) btn.style.display = 'inline-block';
            }
        }
    });
      // MODIFICATION START
    if (App.DOMElements.customNotes) App.DOMElements.customNotes.value = project.customNotes || '';
    // MODIFICATION END
    const milestones = (project.feeMilestones && project.feeMilestones.length > 0)
        ? project.feeMilestones
        : CONTENT.FEE_MILESTONES.map(m => ({ id: m.id, text: m.text, percentage: m.defaultPercentage }));
    
    renderMilestones(milestones);
    updateDiscountView(); // Ensure visibility is correct on load
    updateRemunerationView();
}

function getTabData() {
    const data = { notes: {}, feeMilestones: [] };
    const floatFields = ['vatRate', 'lumpSumFee', 'constructionCostRate', 'consultancyFeePercentage', 'designFeeSplit', 'extendedSupervisionFee'];
    floatFields.forEach(id => data[id] = parseFloat(App.DOMElements[id]?.value) || 0);

    data.showFeePercentages = App.DOMElements.showFeePercentages?.checked ?? true;
    data.showDiscount = App.DOMElements.showDiscount?.checked ?? false;
    data.showConstructionPeriodInScope = App.DOMElements.showConstPeriodScope?.checked ?? false;
    data.lockMilestones = App.DOMElements.lockDesignMilestones?.checked ?? false;
    data.discountAmount = parseFloat(App.DOMElements.discountAmount?.value) || 0;

    const parseDuration = (val) => {
        const str = String(val).trim().toLowerCase();
        if (str.includes('day')) {
            return (parseFloat(str) || 0) / 30;
        }
        if (str.includes('/')) {
            const parts = str.split('/');
            return (parseFloat(parts[0]) / parseFloat(parts[1])) || 0;
        }
        return parseFloat(str) || 0;
    };
    data.designDuration = parseDuration(App.DOMElements.designDuration?.value);
    data.constructionDuration = parseDuration(App.DOMElements.constructionDuration?.value);
    
    data.remunerationType = document.querySelector('input[name="remunerationType"]:checked')?.value;
    data.supervisionBillingMethod = document.querySelector('input[name="supervisionBillingMethod"]:checked')?.value;
    
    CONTENT.NOTES.forEach(item => { const cb = document.getElementById(item.id); if(cb) data.notes[item.id] = cb.checked; });
    data.notesOverrides = {};
    App.DOMElements.notesGroup?.querySelectorAll('.note-text').forEach(el => {
        if (el.hasAttribute('data-manually-edited')) {
            data.notesOverrides[el.dataset.noteId] = el.innerHTML;
        }
    });
     // MODIFICATION START
    data.customNotes = App.DOMElements.customNotes?.value.trim();
    // MODIFICATION END
    App.DOMElements.feeMilestoneGroup.querySelectorAll('.milestone-percent-group').forEach(row => {
        data.feeMilestones.push({
            id: row.dataset.id,
            text: row.querySelector('.milestone-label-input').value.trim(),
            percentage: parseFloat(row.querySelector('.milestone-percentage-input').value) || 0
        });
    });
    
    return data;
}

function getFeeDistribution(projectData) {
    const data = projectData || { ...App.ProjectTabs.Main.getTabData(), ...getTabData() };
    const totalConsultancyFee = (data.remunerationType === 'lumpSum') ? (data.lumpSumFee || 0) : ((data.builtUpArea || 0) * (data.constructionCostRate || 0) * ((data.consultancyFeePercentage || 0) / 100));
    const designFeeSplit = data.designFeeSplit || 0;
    const designFeePortion = totalConsultancyFee * (designFeeSplit / 100);
    const supervisionFeePortion = totalConsultancyFee * ((100 - designFeeSplit) / 100);
    const constructionMonths = data.constructionDuration || 1;
    const monthlySupervisionFee = supervisionFeePortion / constructionMonths;
    
    // FIX: Defensively ensure feeMilestones is a proper array. It might be an array-like object from older data.
    const feeMilestonesArray = Array.isArray(data.feeMilestones) 
        ? data.feeMilestones 
        : (data.feeMilestones && typeof data.feeMilestones === 'object' ? Object.values(data.feeMilestones) : []);

    const feeBreakdown = feeMilestonesArray.map(item => ({
        id: item.id,
        text: item.text,
        percentage: item.percentage,
        amount: designFeePortion * (item.percentage / 100)
    })).filter(item => item.percentage > 0);

    return { totalConsultancyFee, designFeePortion, supervisionFeePortion, monthlySupervisionFee, fees: feeBreakdown };
}

function updateFinancialSummary() {
    const area = parseFloat(App.DOMElements.builtUpArea.value) || 0;
    const costRate = parseFloat(App.DOMElements.constructionCostRate.value) || 0;
    App.DOMElements.totalConstructionCostDisplay.textContent = `AED ${App.formatCurrency(area * costRate)}`;
    const distribution = getFeeDistribution();
    
    // Milestone logic bypasses percentage recalculation block. Drag lock relies solely on checkbox state in event handler.
    App.DOMElements.feeMilestoneGroup.dataset.lastDesignFeePortion = distribution.designFeePortion;

    // MODIFICATION START: Handle AOR specific visibility
    const mainData = App.ProjectTabs.Main?.getTabData() || {};
    const isAOR = mainData.scopeOfWorkTypes && mainData.scopeOfWorkTypes['AOR Service'];
    
    const feeSplitSection = document.querySelector('#fees-tab h3:nth-of-type(3)'); // "Fee Split" header
    const feeSplitInputs = document.querySelector('#fees-tab .input-group-grid:nth-of-type(2)'); // Split inputs
    const supFeeSection = document.querySelector('#fees-tab h3:nth-of-type(4)'); // "Supervision Fee" header
    const supBillingSelector = document.querySelector('#fees-tab .input-group:nth-of-type(5)'); // Billing method
    
    if (isAOR) {
        if (feeSplitSection) feeSplitSection.style.display = 'none';
        if (feeSplitInputs) feeSplitInputs.style.display = 'none';
        if (supFeeSection) supFeeSection.style.display = 'none';
        if (supBillingSelector) supBillingSelector.style.display = 'none';
    } else {
        if (feeSplitSection) feeSplitSection.style.display = 'block';
        if (feeSplitInputs) feeSplitInputs.style.display = 'grid';
        if (supFeeSection) supFeeSection.style.display = 'block';
        if (supBillingSelector) supBillingSelector.style.display = 'block';
    }
    // MODIFICATION END

    const isSupervisionZero = distribution.supervisionFeePortion <= 0 || isAOR;

    const constDurationGroup = document.getElementById('constructionDurationGroup');
    if (constDurationGroup) {
        constDurationGroup.style.display = isSupervisionZero ? 'none' : 'block';
    }

    let summaryHtml = `
        <div class="summary-line"><span>Total Consultancy Fee</span><span>AED ${App.formatCurrency(distribution.totalConsultancyFee)}</span></div>
        <div class="summary-line"><span>- Design Fee Portion</span><span>AED ${App.formatCurrency(distribution.designFeePortion)}</span></div>
        <div class="summary-line"><span>- Supervision Fee Portion</span><span>AED ${App.formatCurrency(distribution.supervisionFeePortion)}</span></div>`;
    
    if (!isSupervisionZero) {
        summaryHtml += `<div class="summary-line" style="font-size: 9pt; color: #666; padding-top: 5px;"><span>(Monthly Supervision Rate)</span><span>(AED ${App.formatCurrency(distribution.monthlySupervisionFee)}/month)</span></div>`;
    }

    if (App.DOMElements.showDiscount.checked) {
        const discount = parseFloat(App.DOMElements.discountAmount.value) || 0;
        const netTotal = distribution.totalConsultancyFee - discount;
        summaryHtml += `<div class="summary-line" style="color: #d63031; margin-top: 10px; border-top: 1px dashed #ccc;"><span>Overall Discount</span><span>- AED ${App.formatCurrency(discount)}</span></div>
                        <div class="summary-line" style="font-weight: bold; background-color: #f8f9fa;"><span>Net Total Consultancy Fee</span><span>AED ${App.formatCurrency(netTotal)}</span></div>`;
    }

    App.DOMElements.financialSummaryContainer.innerHTML = summaryHtml;
    
    if (App.ProjectTabs.Invoicing && App.ProjectTabs.Invoicing.renderInvoicingTab) {
        App.ProjectTabs.Invoicing.renderInvoicingTab();
    }
    
    App.refreshCurrentPreview();
}

function updateRemunerationView() {
    const selectedType = document.querySelector('input[name="remunerationType"]:checked')?.value;
    App.DOMElements.lumpSumGroup.style.display = (selectedType === 'lumpSum') ? 'block' : 'none';
    App.DOMElements.percentageGroup.style.display = (selectedType === 'percentage') ? 'block' : 'none';
    updateFinancialSummary();
}

function updateDiscountView() {
    const show = App.DOMElements.showDiscount.checked;
    App.DOMElements.discountGroup.style.display = show ? 'block' : 'none';
    updateFinancialSummary();
}

function updateCumulativePercentages() {
    const totalDisplay = document.getElementById('milestone-total-percentage');
    let cumulativeTotal = 0;
    const milestoneInputs = App.DOMElements.feeMilestoneGroup.querySelectorAll('.milestone-percentage-input');
    milestoneInputs.forEach(input => cumulativeTotal += parseFloat(input.value) || 0);
    totalDisplay.textContent = `Total: ${cumulativeTotal.toFixed(1)}%`;
    totalDisplay.className = `cumulative-total ${Math.abs(cumulativeTotal - 100) < 0.01 ? 'valid' : 'invalid'}`;
}

return { init, populateTabData, getTabData, getFeeDistribution, updateFinancialSummary };

})();