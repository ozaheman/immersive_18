export const ToolsModule = {
    _headerElements: {},
    _config: {},

    init: (domElements) => {
        // Resource Calculator init
        if(domElements.resourceDayRate && domElements.resourceCalculatorBody) {
            domElements.resourceDayRate.addEventListener('input', () => ToolsModule.calculateTotals(domElements));
            domElements.resourceCalculatorBody.addEventListener('input', (e) => {
                if(e.target.matches('.man-days-input')) ToolsModule.calculateTotals(domElements);
            });
        }

        // Header Configuration init
        ToolsModule._cacheHeaderElements();
        ToolsModule._bindHeaderEvents();
        
        // WhatsApp Widget init
        ToolsModule._cacheWaElements();
        ToolsModule._bindWaEvents();
    },

    _waElements: {},
    _cacheWaElements: () => {
        ToolsModule._waElements = {
            history: document.getElementById('wa-chat-history'),
            input: document.getElementById('wa-message-input'),
            sendBtn: document.getElementById('wa-send-demo-btn'),
            quickBtns: document.querySelectorAll('.wa-quick-reply-btn')
        };
    },

    _bindWaEvents: () => {
        const els = ToolsModule._waElements;
        if (!els.history || !els.sendBtn) return;

        const addMessage = (text, isUser = true) => {
            const bubble = document.createElement('div');
            bubble.style.cssText = isUser 
                ? 'align-self: flex-end; background: #dcf8c6; padding: 8px 12px; border-radius: 8px; max-width: 80%; font-size: 0.9em; box-shadow: 0 1px 2px rgba(0,0,0,0.1); word-break: break-word;'
                : 'align-self: flex-start; background: white; padding: 8px 12px; border-radius: 8px; max-width: 80%; font-size: 0.9em; box-shadow: 0 1px 2px rgba(0,0,0,0.1); word-break: break-word;';
            bubble.textContent = text;
            els.history.appendChild(bubble);
            els.history.scrollTop = els.history.scrollHeight;
        };

        const handleSend = async (textOverride) => {
            const text = (typeof textOverride === 'string') ? textOverride : els.input.value.trim();
            if (!text) return;
            
            addMessage(text, true);
            if(els.input.value) els.input.value = '';

            // 1) Check for Live Meta Credentials
            try {
                const configData = window.DB && window.DB.getSetting ? await window.DB.getSetting('whatsapp_api_config') : null;
                const phoneInput = document.getElementById('wa-phone-input')?.value;

                if (configData && configData.config && configData.config.token && configData.config.phoneId && phoneInput) {
                    const { token, phoneId } = configData.config;
                    addMessage("Sending live message to " + phoneInput + "...", false);
                    
                    const payload = {
                        messaging_product: "whatsapp",
                        to: phoneInput,
                        type: "text",
                        text: { body: text }
                    };

                    const response = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(payload)
                    });

                    const resData = await response.json();
                    if (response.ok && !resData.error) {
                        addMessage("✅ Message delivered via Meta Graph API!", false);
                    } else {
                        addMessage("❌ Live Meta Delivery Failed: " + (resData.error ? resData.error.message : "Unknown error"), false);
                    }
                    return; // Exit here, do not run simulation
                }
            } catch (e) {
                console.error("WhatsApp Integration Error:", e);
            }

            // 2) Fallback to Engine Sandbox Simulation
            setTimeout(() => {
                const lower = text.toLowerCase();
                let reply = "[Sandbox Mode] Logged securely to your active project feed.";
                if (lower.includes('rfi')) reply = "[Sandbox Mode] Fetching RFI metrics via backend... You have 3 pending RFIs.";
                else if (lower.includes('mos') || lower.includes('approve')) reply = "[Sandbox Mode] Success: The MOS has been marked as approved in system logs.";
                else if (lower.includes('update')) reply = "[Sandbox Mode] Daily update broadcasted to Project Stakeholders.";
                
                addMessage(reply, false);
            }, 800);
        };

        els.sendBtn.onclick = handleSend;
        els.input.onkeypress = (e) => { if (e.key === 'Enter') handleSend(); };

        els.quickBtns.forEach(btn => {
            btn.onclick = () => handleSend(btn.dataset.text);
        });
    },

    _cacheHeaderElements: () => {
        const ids = [
            'header-autofill-btn', 'save-header-config-btn', 'header-use-perspective', 'header-include-client', 'header-include-consultant', 'header-include-contractor',
            'header-client-logo-input', 'header-client-logo-preview', 'header-client-name', 'header-client-addr', 'header-client-contact', 'header-client-phone',
            'header-consultant-logo-input', 'header-consultant-logo-preview', 'header-consultant-name', 'header-consultant-addr', 'header-consultant-contact', 'header-consultant-phone',
            'header-contractor-logo-input', 'header-contractor-logo-preview', 'header-contractor-name', 'header-contractor-addr', 'header-contractor-contact', 'header-contractor-phone'
        ];
        ids.forEach(id => {
            const camelKey = id.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
            ToolsModule._headerElements[camelKey] = document.getElementById(id);
        });
    },

    _bindHeaderEvents: () => {
        const els = ToolsModule._headerElements;
        if (els.saveHeaderConfigBtn) {
            els.saveHeaderConfigBtn.onclick = () => ToolsModule.saveHeaderConfig();
        }
        if (els.headerAutofillBtn) {
            els.headerAutofillBtn.onclick = () => ToolsModule.autoFillFromProject();
        }

        // Logo Uploads
        ['client', 'consultant', 'contractor'].forEach(entity => {
            const input = els[`header${entity.charAt(0).toUpperCase() + entity.slice(1)}LogoInput`];
            const preview = els[`header${entity.charAt(0).toUpperCase() + entity.slice(1)}LogoPreview`];
            if (input && preview) {
                input.onchange = (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        preview.src = ev.target.result;
                        ToolsModule._config[`${entity}Logo`] = ev.target.result;
                    };
                    reader.readAsDataURL(file);
                };
            }
        });
    },

    renderHeaderConfig: async (jobNo) => {
        if (!jobNo) return;
        const configKey = `header_config_${jobNo}`;
        const saved = localStorage.getItem(configKey);
        if (saved) {
            ToolsModule._config = JSON.parse(saved);
        } else {
            ToolsModule._config = {
                usePerspective: true,
                perspective: '1',
                includeClient: true,
                includeConsultant: true,
                includeContractor: true
            };
        }
        ToolsModule._applyConfigToUI();
    },

    _applyConfigToUI: () => {
        const els = ToolsModule._headerElements;
        const cfg = ToolsModule._config;

        // Perspective
        const radios = document.getElementsByName('header-perspective');
        radios.forEach(r => {
            if (r.value === cfg.perspective) r.checked = true;
        });

        // Use Perspective Checkbox
        if (els.headerUsePerspective) els.headerUsePerspective.checked = cfg.usePerspective !== false;

        // Toggles
        if (els.headerIncludeClient) els.headerIncludeClient.checked = cfg.includeClient !== false;
        if (els.headerIncludeConsultant) els.headerIncludeConsultant.checked = cfg.includeConsultant !== false;
        if (els.headerIncludeContractor) els.headerIncludeContractor.checked = cfg.includeContractor !== false;

        // Fields
        ['client', 'consultant', 'contractor'].forEach(ent => {
            if (els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Name`]) 
                els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Name`].value = cfg[`${ent}Name`] || '';
            if (els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Addr`]) 
                els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Addr`].value = cfg[`${ent}Addr`] || '';
            if (els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Contact`]) 
                els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Contact`].value = cfg[`${ent}Contact`] || '';
            if (els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Phone`]) 
                els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Phone`].value = cfg[`${ent}Phone`] || '';
            
            const preview = els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}LogoPreview`];
            if (preview) preview.src = cfg[`${ent}Logo`] || '';
        });
    },

    saveHeaderConfig: () => {
        const jobNo = window.AppState.currentJobNo;
        if (!jobNo) return alert('No active project found.');

        const els = ToolsModule._headerElements;
        const cfg = ToolsModule._config;

        // Radios
        const radios = document.getElementsByName('header-perspective');
        radios.forEach(r => { if (r.checked) cfg.perspective = r.value; });

        cfg.usePerspective = els.headerUsePerspective.checked;
        cfg.includeClient = els.headerIncludeClient.checked;
        cfg.includeConsultant = els.headerIncludeConsultant.checked;
        cfg.includeContractor = els.headerIncludeContractor.checked;

        ['client', 'consultant', 'contractor'].forEach(ent => {
            cfg[`${ent}Name`] = els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Name`].value;
            cfg[`${ent}Addr`] = els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Addr`].value;
            cfg[`${ent}Contact`] = els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Contact`].value;
            cfg[`${ent}Phone`] = els[`header${ent.charAt(0).toUpperCase() + ent.slice(1)}Phone`].value;
            // Logo is already in _config via onchange
        });

        localStorage.setItem(`header_config_${jobNo}`, JSON.stringify(cfg));
        alert('Report Header Configuration saved successfully!');
    },

    autoFillFromProject: async () => {
        const jobNo = window.AppState.currentJobNo;
        if (!jobNo) return;
        const project = await window.DB.getProject(jobNo);
        if (!project) return;

        const els = ToolsModule._headerElements;
        
        // Client Fill
        if (project.clientInfo) {
            const ci = project.clientInfo;
            if (els.headerClientName) els.headerClientName.value = ci.name || '';
            if (els.headerClientAddr) els.headerClientAddr.value = ci.address || '';
            if (els.headerClientContact) els.headerClientContact.value = ci.contactPerson || '';
            if (els.headerClientPhone) els.headerClientPhone.value = (ci.phone1 || ci.mobile || '') + (ci.email1 ? ` / ${ci.email1}` : '');
            if (els.headerClientLogoPreview && ci.logo1) {
                els.headerClientLogoPreview.src = ci.logo1;
                ToolsModule._config.clientLogo = ci.logo1;
            }
        }

        // Contractor Fill
        if (project.contractorInfo) {
            const co = project.contractorInfo;
            if (els.headerContractorName) els.headerContractorName.value = co.name || '';
            if (els.headerContractorAddr) els.headerContractorAddr.value = co.address || '';
            if (els.headerContractorContact) els.headerContractorContact.value = co.contactPerson || '';
            if (els.headerContractorPhone) els.headerContractorPhone.value = (co.phone1 || co.mobile || '') + (co.email1 ? ` / ${co.email1}` : '');
            if (els.headerContractorLogoPreview && co.logo1) {
                els.headerContractorLogoPreview.src = co.logo1;
                ToolsModule._config.contractorLogo = co.logo1;
                // If it came from DB, we might want to flag it or visually differentiate, 
                // but user says "able to upload if not available", so we just fill it if available.
            }
        }

        alert('Header fields populated from project details. Don\'t forget to Save!');
    },

    getHeaderConfig: (jobNo) => {
        const saved = localStorage.getItem(`header_config_${jobNo}`);
        return saved ? JSON.parse(saved) : null;
    },

    renderResourceCalculator: async (jobNo, domElements, schedule) => {
        if (!jobNo || !domElements.resourceCalculatorBody) return;
        domElements.resourceCalculatorBody.innerHTML = '';
        if (!schedule || schedule.length === 0) return;
        schedule.forEach(task => {
            const row = domElements.resourceCalculatorBody.insertRow();
            row.innerHTML = `<td>${task.name}</td><td style="text-align: right;">${task.duration}</td><td><input type="number" class="man-days-input" value="0" min="0"></td><td class="task-cost" style="text-align: right;">0.00</td>`;
        });
        domElements.resourceCalculatorBody.innerHTML += `<tr class="resource-total-row"><td colspan="2">Total Estimated Labor Cost</td><td id="total-man-days" style="text-align: right;">0</td><td id="total-resource-cost" style="text-align: right;">0.00</td></tr>`;
    },

    calculateTotals: (domElements) => {
        const dayRate = parseFloat(domElements.resourceDayRate.value) || 0;
        let totalManDays = 0, totalCost = 0;
        domElements.resourceCalculatorBody.querySelectorAll('tr:not(.resource-total-row)').forEach(row => {
            const manDays = parseFloat(row.querySelector('.man-days-input').value) || 0;
            const taskCost = manDays * dayRate;
            row.querySelector('.task-cost').textContent = taskCost.toFixed(2);
            totalManDays += manDays;
            totalCost += taskCost;
        });
        const totalDaysEl = document.getElementById('total-man-days');
        const totalCostEl = document.getElementById('total-resource-cost');
        if(totalDaysEl) totalDaysEl.textContent = totalManDays;
        if(totalCostEl) totalCostEl.textContent = totalCost.toFixed(2);
    }
};