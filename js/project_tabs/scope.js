App.ProjectTabs.Scope = (() => {

    // Helper function to render grouped formatting controls consistently
    const getFormatActionsHtml = (targetId, includeCopy = false) => `
        <div class="format-actions" style="display: flex !important; flex-direction: column !important; gap: 4px !important; align-items: flex-end !important; margin-left: 5px !important; flex-shrink: 0 !important; float: none !important; position: static !important; width: auto !important; height: auto !important;">
            <div class="format-group list-group" style="display: flex !important; gap: 2px !important; float: none !important; position: static !important; width: auto !important; height: auto !important; margin-bottom: 2px !important;">
                <button type="button" class="format-btn" data-action="bullet" data-target="${targetId}" title="Bullet List" style="display: inline-block !important; width: auto !important; height: auto !important; padding: 2px 8px !important; font-size: 11px !important; line-height: 1.2 !important; cursor: pointer !important; margin: 0 !important; font-weight: bold !important; border: 1px solid #ccc !important; background: #fff !important; border-radius: 3px !important;">•</button>
                <button type="button" class="format-btn" data-action="number" data-target="${targetId}" title="Numbered List" style="display: inline-block !important; width: auto !important; height: auto !important; padding: 2px 6px !important; font-size: 11px !important; line-height: 1.2 !important; cursor: pointer !important; margin: 0 !important; font-weight: bold !important; border: 1px solid #ccc !important; background: #fff !important; border-radius: 3px !important;">1.</button>
                <button type="button" class="format-btn" data-action="alpha" data-target="${targetId}" title="Alphabetical List" style="display: inline-block !important; width: auto !important; height: auto !important; padding: 2px 6px !important; font-size: 11px !important; line-height: 1.2 !important; cursor: pointer !important; margin: 0 !important; font-weight: bold !important; border: 1px solid #ccc !important; background: #fff !important; border-radius: 3px !important;">a.</button>
            </div>
            <div class="format-group case-group" style="display: flex !important; gap: 2px !important; float: none !important; position: static !important; width: auto !important; height: auto !important;">
                <button type="button" class="format-btn" data-action="upper" data-target="${targetId}" style="display: inline-block !important; width: auto !important; height: auto !important; padding: 2px 6px !important; font-size: 11px !important; line-height: 1.2 !important; cursor: pointer !important; margin: 0 !important; border: 1px solid #ccc !important; background: #fff !important; border-radius: 3px !important;">U</button>
                <button type="button" class="format-btn" data-action="lower" data-target="${targetId}" style="display: inline-block !important; width: auto !important; height: auto !important; padding: 2px 6px !important; font-size: 11px !important; line-height: 1.2 !important; cursor: pointer !important; margin: 0 !important; border: 1px solid #ccc !important; background: #fff !important; border-radius: 3px !important;">l</button>
                <button type="button" class="format-btn" data-action="proper" data-target="${targetId}" style="display: inline-block !important; width: auto !important; height: auto !important; padding: 2px 6px !important; font-size: 11px !important; line-height: 1.2 !important; cursor: pointer !important; margin: 0 !important; border: 1px solid #ccc !important; background: #fff !important; border-radius: 3px !important;">P</button>
                ${includeCopy ? `<button type="button" id="copy-from-preview-btn" class="format-btn" title="Copy from Preview" style="display: inline-block !important; width: auto !important; height: auto !important; padding: 2px 6px !important; font-size: 11px !important; line-height: 1.2 !important; cursor: pointer !important; margin: 0 !important; border: 1px solid #ccc !important; background: #fff !important; border-radius: 3px !important;">📄</button>` : ''}
            </div>
        </div>
    `;

    const ARCH_MOD_TEMPLATES = {
        residential: {
            baseRate: 800,
            fixedItems: [
                { id: 'pool', label: 'Swimming Pool Modification', value: 10000, checked: true },
                { id: 'pergola', label: 'Pergola/Gazebo Construction', value: 8000, checked: true },
                { id: 'base', label: 'Base Consultancy Fee', value: 10000, checked: true }
            ],
            rooms: [
                { id: 'master', label: 'Master Bedroom Suite', defaultArea: 300 },
                { id: 'guest', label: 'Guest Rooms', defaultArea: 200 },
                { id: 'cinema', label: 'Cinema Hall / Home Theater', defaultArea: 250 },
                { id: 'gym', label: 'Gym & Yoga Area', defaultArea: 200 },
                { id: 'bathrooms', label: 'Bathrooms & Wet Areas', defaultArea: 120 },
                { id: 'maid', label: 'Maid Room & Utility', defaultArea: 100 },
                { id: 'parking', label: 'Parking Garage & Carport', defaultArea: 400 },
                { id: 'service', label: 'Service Block (Kitchen/Pantry/Laundry)', defaultArea: 350 }
            ]
        },
        hotel: {
            baseRate: 1000,
            fixedItems: [
                { id: 'chiller', label: 'Central HVAC Chiller Plant Integration', value: 55000, checked: true },
                { id: 'pool_spa', label: 'Swimming Pool, Water Features & Spa Facilities', value: 25000, checked: true },
                { id: 'base', label: 'Base Consultancy Fee', value: 30000, checked: true }
            ],
            rooms: [
                { id: 'guest_standard', label: 'Standard Guest Rooms Block', defaultArea: 4000 },
                { id: 'guest_suites', label: 'Deluxe & Executive Suites', defaultArea: 2500 },
                { id: 'lobby', label: 'Main Lobby & Reception Area', defaultArea: 1500 },
                { id: 'restaurant', label: 'All-Day Dining Restaurant Space', defaultArea: 1800 },
                { id: 'banquet', label: 'Conference & Banquet Halls', defaultArea: 3000 },
                { id: 'kitchen_service', label: 'Main Commercial Kitchen & Room Service Block', defaultArea: 1200 },
                { id: 'spa_gym', label: 'Spa, Gym & Wellness Facilities', defaultArea: 1500 },
                { id: 'back_house', label: 'Back of House (Staff Lockers, Laundry, Admin)', defaultArea: 2000 }
            ]
        },
        hospital: {
            baseRate: 1200,
            fixedItems: [
                { id: 'gas', label: 'Medical Gas Distribution Network', value: 45000, checked: true },
                { id: 'hvac', label: 'HEPA Sterile HVAC Filter Integration', value: 60000, checked: true },
                { id: 'gen', label: 'Emergency Backup Generator System', value: 40000, checked: true },
                { id: 'base', label: 'Base Consultancy Fee', value: 35000, checked: true }
            ],
            rooms: [
                { id: 'wards', label: 'Patient Wards & Private Rooms', defaultArea: 4500 },
                { id: 'operating', label: 'Operating Theaters (OT)', defaultArea: 1500 },
                { id: 'icu', label: 'ICU / CCU Isolation Rooms', defaultArea: 1000 },
                { id: 'er', label: 'Emergency Room (ER) & Triage Area', defaultArea: 1200 },
                { id: 'radiology', label: 'Radiology & Imaging Suite (MRI/X-Ray)', defaultArea: 1800 },
                { id: 'lab', label: 'Central Laboratory & Blood Bank', defaultArea: 1200 },
                { id: 'nurse', label: 'Nurse Stations', defaultArea: 400 },
                { id: 'bathrooms', label: 'Specialized Medical/ADA Wet Units', defaultArea: 600 },
                { id: 'service', label: 'Service Block (Pharmacy & Sterile Prep)', defaultArea: 1000 }
            ]
        },
        clinic: {
            baseRate: 750,
            fixedItems: [
                { id: 'medical_waste', label: 'Medical Waste Storage & Disposal Setup', value: 12000, checked: true },
                { id: 'radiation_shielding', label: 'Lead Shielding for X-Ray/Diagnostics Room', value: 15000, checked: false },
                { id: 'base', label: 'Base Consultancy Fee', value: 15000, checked: true }
            ],
            rooms: [
                { id: 'consultation', label: 'Consultation & Examination Rooms', defaultArea: 1200 },
                { id: 'treatment', label: 'Treatment & Day Procedure Rooms', defaultArea: 800 },
                { id: 'reception', label: 'Reception & Waiting Lounge', defaultArea: 600 },
                { id: 'sterilization', label: 'Sterilization & Instrument Prep Room', defaultArea: 250 },
                { id: 'pharmacy_counter', label: 'Dispensing Pharmacy Counter', defaultArea: 300 },
                { id: 'staff_lounge', label: 'Staff Lounge & Pantry Block', defaultArea: 400 },
                { id: 'bathrooms_medical', label: 'DDA-Compliant Patient Restrooms', defaultArea: 300 }
            ]
        },
        labour_camp: {
            baseRate: 300,
            fixedItems: [
                { id: 'stp', label: 'Sewage Treatment Plant (STP) Integration/Upgrade', value: 25000, checked: true },
                { id: 'kitchen_eq', label: 'Commercial Central Kitchen Equipment Installation', value: 18000, checked: true },
                { id: 'base', label: 'Base Consultancy Fee', value: 12000, checked: true }
            ],
            rooms: [
                { id: 'dormitory', label: 'Shared Dormitories', defaultArea: 5000 },
                { id: 'ablution', label: 'Common Bathrooms / Ablution Blocks', defaultArea: 1200 },
                { id: 'mess_hall', label: 'Mess Hall & Dining Area', defaultArea: 1500 },
                { id: 'common_kitchen', label: 'Common Cooking Block', defaultArea: 800 },
                { id: 'camp_clinic', label: 'First Aid & Camp Clinic Room', defaultArea: 300 },
                { id: 'laundry', label: 'Common Laundry Facilities', defaultArea: 400 },
                { id: 'rec_room', label: 'Recreation & Common TV Rooms', defaultArea: 600 }
            ]
        },
        warehouse: {
            baseRate: 250,
            fixedItems: [
                { id: 'fire', label: 'Fire Fighting System Approval Integration', value: 15000, checked: true },
                { id: 'dock', label: 'Concrete Loading Bay Ramps', value: 12000, checked: false },
                { id: 'base', label: 'Base Consultancy Fee', value: 15000, checked: true }
            ],
            rooms: [
                { id: 'storage', label: 'Main Storage & Racking Hall', defaultArea: 8000 },
                { id: 'office', label: 'Administrative Office Space', defaultArea: 1200 },
                { id: 'loading', label: 'Loading Dock Area', defaultArea: 800 },
                { id: 'service_block', label: 'Service Block (Staff Lockers & Toilets)', defaultArea: 350 },
                { id: 'security', label: 'Security Cabins & Guard Room', defaultArea: 150 }
            ]
        },
        school: {
            baseRate: 550,
            fixedItems: [
                { id: 'court', label: 'Outdoor Multi-Sports Court', value: 25000, checked: false },
                { id: 'pa', label: 'PA & Bell Automation System', value: 9000, checked: true },
                { id: 'base', label: 'Base Consultancy Fee', value: 20000, checked: true }
            ],
            rooms: [
                { id: 'classrooms', label: 'General Classrooms Block', defaultArea: 6000 },
                { id: 'labs', label: 'Science & Computer Labs', defaultArea: 1800 },
                { id: 'admin', label: 'Administrative Office Wing', defaultArea: 1200 },
                { id: 'library', label: 'Library & Multimedia Hall', defaultArea: 2000 },
                { id: 'bathrooms', label: 'Student & Staff Restrooms', defaultArea: 800 },
                { id: 'service', label: 'Service Block (Cafeteria & Pantry)', defaultArea: 1200 }
            ]
        }
    };
    function init() {
        const container = document.getElementById('scope-tab');
        if (!container) return;

        // Build the dynamic UI for the scope tab
        container.innerHTML = `
        <div class="scope-controls">
            <label>View Mode:</label>
            <button id="scope-view-brief" class="secondary-button active">Brief</button>
            <button id="scope-view-detailed" class="secondary-button">Detailed</button>
            <label style="margin-left: 20px;">Supervision Visits:</label>
            <input type="number" id="scope-supervision-visits" value="4" style="width: 60px;">
            <label style="margin-left: 10px;">Extra Fee (AED):</label>
            <input type="number" id="scope-additional-fee" value="1000" style="width: 80px;">
            <label style="margin-left: 20px; font-weight: bold; color: #428bca;">
                <input type="checkbox" id="brief-use-bullets"> Use Bullets for Brief
            </label>
            <label style="margin-left: 20px; font-weight: bold; color: #d9534f;">
                <input type="checkbox" id="is-not-new-construction"> Not New Construction
            </label>
            <label style="margin-left: 20px;">Scope Date:</label>
            <input type="date" id="scope-date-override" style="width: 120px;" title="Override the date shown on the Scope of Work document">
        </div>

        <div id="architectural-modification-proposal-panel" class="document-category" style="display: none; background-color: #f7f9fc; border-left: 4px solid #4a90e2; margin-top: 15px; margin-bottom: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: center; cursor: pointer;" onclick="document.getElementById('arch-mod-content').style.display = document.getElementById('arch-mod-content').style.display === 'none' ? 'block' : 'none';">
                <h4 style="margin: 0; display: flex; align-items: center; gap: 8px;">Architectural Modification Proposal Calculator</h4>
                <span>[-] Toggle</span>
            </div>
            <div id="arch-mod-content" style="display: none; margin-top: 15px;">
                <p style="font-size: 0.9em; color: #666; margin-bottom: 15px;">Adjust building type, rates, and parameters to generate a comprehensive fee estimate.</p>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                    <div class="input-group">
                        <label>Building Type</label>
                        <select id="arch-mod-type">
                            <option value="residential">Residential Villa</option>
                            <option value="hotel">Hotel / Hospitality</option>
                            <option value="hospital">Hospital / Healthcare Facility</option>
                            <option value="clinic">Clinic / Outpatient Facility</option>
                            <option value="labour_camp">Labour Camp / Staff Accommodation</option>
                            <option value="warehouse">Warehouse / Industrial</option>
                            <option value="school">School / Educational</option>
                        </select>
                    </div>
                    <div class="input-group">
                        <label>Complexity Factor (%)</label>
                        <input type="number" id="arch-mod-complexity" value="8" step="0.5">
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                    <div class="input-group">
                        <label>Base Consult Rate (AED / sq.ft)</label>
                        <input type="number" id="arch-mod-base-rate" value="800">
                    </div>
                    <div class="input-group">
                        <label>Site Supervision Rate (AED / hr)</label>
                        <input type="number" id="arch-mod-sup-rate" value="400">
                    </div>
                </div>

                <div class="input-group" style="margin-bottom: 15px;">
                    <label style="font-weight: bold;">Fixed Scope Items</label>
                    <div id="arch-mod-fixed-items" style="display: flex; flex-direction: column; gap: 8px; margin-top: 5px; background: #fff; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                        <!-- Checkboxes injected via JS -->
                    </div>
                </div>

                <div class="input-group" style="margin-bottom: 15px;">
                    <label style="font-weight: bold;">Variable Area Modifications</label>
                    <div style="font-size: 0.85em; color: #718096; background: #f7fafc; padding: 8px 12px; border-radius: 4px; border-left: 3px solid #3498db; margin-top: 5px; margin-bottom: 5px;">
                        Fee Calculation: Area (sq.ft) × Base Rate × Complexity Factor
                    </div>
                    <table class="data-table" style="width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #ddd; border-radius: 4px;">
                        <thead style="background: #f1f5f9;">
                            <tr>
                                <th style="padding: 8px; border-bottom: 1px solid #ddd; text-align: left;">Modifiable Area / Room</th>
                                <th style="padding: 8px; border-bottom: 1px solid #ddd; width: 120px;">Area (sq.ft)</th>
                                <th style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center; width: 80px;">Include</th>
                            </tr>
                        </thead>
                        <tbody id="arch-mod-rooms-body">
                            <!-- Rows injected via JS -->
                        </tbody>
                    </table>
                </div>

                <div class="input-group" style="margin-bottom: 15px; max-width: 400px;">
                    <label style="font-weight: bold;">Management & Supervision Services</label>
                    <div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">
                        <label>Site Supervision Hours:</label>
                        <input type="number" id="arch-mod-hours" value="20" style="width: 100px;">
                    </div>
                </div>

                <div class="input-group">
                    <label>Total Estimated Fee (AED)</label>
                    <input type="text" id="arch-mod-estimated-fee" placeholder="0.00" readonly style="background-color: #e2e8f0; font-weight: bold; color: #0f172a; font-size: 1.2em;">
                </div>
                <div class="input-group">
                    <label>Modification Notes</label>
                    <textarea id="arch-mod-notes" rows="2" placeholder="e.g. Master bedroom suite modification including structural wall relocation..."></textarea>
                </div>
            </div>
        </div>

        <div id="scope-selection-container"></div>
        
        <div class="document-category">
            <h4>Paste Scope Content</h4>
            <p>Paste text from external documents here to include it in the generated Scope of Work.</p>
            <div class="input-group">
                <div class="input-with-actions">
                    <textarea id="scope-pasted-text" rows="5" placeholder="Paste scope text here..."></textarea>
                    ${getFormatActionsHtml('scope-pasted-text', true)}
                </div>
                <button type="button" id="update-preview-from-text-btn" class="secondary-button" style="width: 100%; margin-top: 10px;">Update Preview from Editor</button>
            </div>
        </div>

        <div class="document-category" style="background-color: #fff9db; border-left: 4px solid #fcc419;">
            <h4>Sign & Stamp Settings</h4>
            <p>Configure signature appearance for Brief/Details Agreement and Scope of Work.</p>
            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 500; margin-bottom: 10px;">
                <input type="checkbox" id="scope-include-signature" style="width: auto;"> Include IMMERSIVE Signature Section
            </label>
            <div class="input-group" style="margin-top: 10px;">
                <label for="scope-signature-final-note" style="font-weight: bold;">Final Note / Closing Remarks (Before Signature)</label>
                <div class="input-with-actions">
                    <textarea id="scope-signature-final-note" rows="3" placeholder="Enter any final notes or closing remarks to show before the signature section..."></textarea>
                    ${getFormatActionsHtml('scope-signature-final-note')}
                </div>
            </div>
        </div>

        <div class="document-category">
            <h4>Brief Proposal Terms & Conditions</h4>
            <p>Select which terms to include in the Brief Proposal document.</p>
            <div id="brief-terms-container" class="checkbox-group"></div>
            <!-- MODIFICATION START -->
            <div class="input-group" style="margin-top: 10px;">
                <label for="custom-brief-terms">Additional Terms & Conditions</label>
                <div class="input-with-actions">
                    <textarea id="custom-brief-terms" rows="3" placeholder="Enter any custom terms to be added to the brief proposal..."></textarea>
                    ${getFormatActionsHtml('custom-brief-terms')}
                </div>
            </div>
            <!-- MODIFICATION END -->
        </div>
    `;

        const scopeContainer = document.getElementById('scope-selection-container');
        // MODIFICATION: Add new section titles
        const sectionTitles = { '1': 'Study and Design Stage', '2': 'Preliminary Design Stage', '3': 'Final Stage', '7': 'Interior Design Stage', '4': 'Tender Documents Stage', '5': 'Supervision Works', '6': "Consultant's Duties", '12': 'BIM Services', '13': 'BIM - Level of Detail (LOD)', '14': 'Structural Review & Assessment', '8': 'Principles of Calculation', '9': "The Owner's Obligations", '10': 'Amendments', '11': 'Extension of Completion' };
        const renderScopeItem = (item, parentId) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'scope-item';
            
            const detailedContent = item.detailed ? getFormattedText(item.detailed) : getFormattedText(item.brief);
            const isOthers = item.brief.toLowerCase().includes('others');
            
            let othersHtml = '';
            if (isOthers) {
                othersHtml = `
                    <div class="input-group others-text-container" style="display:none; margin-top: 5px; margin-bottom: 5px; margin-left: 20px;">
                        <div class="input-with-actions">
                            <textarea id="scope-others-${item.id}" rows="1" placeholder="Define other scope..."></textarea>
                            ${getFormatActionsHtml(`scope-others-${item.id}`)}
                        </div>
                    </div>
                `;
            }

            const detailsHtml = `
                <div class="input-group details-text-container" style="display:none; margin-top: 5px; margin-bottom: 5px; margin-left: 20px;">
                    <div class="input-with-actions">
                        <textarea id="scope-details-${item.id}" rows="2" placeholder="Enter details..."></textarea>
                        ${getFormatActionsHtml(`scope-details-${item.id}`)}
                    </div>
                </div>
            `;

            itemDiv.innerHTML = `
                <div class="scope-item-header">
                    <label style="display:flex; align-items:flex-start;">
                        <input type="checkbox" id="scope-${item.id}" data-section-id="${parentId}" data-item-id="${item.id}" style="margin-top: 5px; margin-right: 8px; width: auto; margin-left: 0;">
                        <div style="flex: 1;">
                            <strong class="brief" data-item-id="${item.id}" data-section-id="${parentId}" title="Click to edit when in Brief view">${getFormattedText(item.brief)}</strong>
                            <div class="detailed" data-item-id="${item.id}" data-section-id="${parentId}" style="display:none; margin-top: 5px;" title="Click to edit when in Detailed view">${detailedContent}</div>
                            <span class="clear-override-btn" data-item-id="${item.id}" data-section-id="${parentId}" style="display:none; cursor:pointer; color:#d9534f; font-weight:bold; margin-left:10px; font-size:0.9em;" title="Clear Override">↺ Reset</span>
                        </div>
                    </label>
                </div>
                ${othersHtml}
                ${detailsHtml}
            `;

            if (CONTENT.SCOPE_DEFINITIONS[item.id]) {
                const subGroupDiv = document.createElement('div');
                subGroupDiv.className = 'checkbox-group nested-group';
                subGroupDiv.style.marginLeft = '24px';
                CONTENT.SCOPE_DEFINITIONS[item.id].forEach(subItem => {
                    subGroupDiv.appendChild(renderScopeItem(subItem, item.id));
                });
                itemDiv.appendChild(subGroupDiv);
            }
            return itemDiv;
        };

        for (const sectionId in sectionTitles) {
            if (!CONTENT.SCOPE_DEFINITIONS[sectionId]) continue;

            const sectionDiv = document.createElement('div');
            sectionDiv.className = 'scope-section document-category';

            const sectionHeader = document.createElement('h4');
            sectionHeader.style.display = 'flex';
            sectionHeader.style.justifyContent = 'space-between';
            sectionHeader.style.alignItems = 'center';
            sectionHeader.innerHTML = `
                <span>${sectionTitles[sectionId]}</span>
                <label style="font-size: 0.75em; color: #666; font-weight: normal; cursor: pointer;">
                    <input type="checkbox" class="section-page-break" data-section-id="${sectionId}" style="vertical-align: middle; margin-right: 4px;"> Page Break Before
                </label>
            `;
            sectionDiv.appendChild(sectionHeader);

            const groupDiv = document.createElement('div');
            groupDiv.className = 'scope-item-group checkbox-group';

            CONTENT.SCOPE_DEFINITIONS[sectionId].forEach(item => {
                groupDiv.appendChild(renderScopeItem(item, sectionId));
            });

            sectionDiv.appendChild(groupDiv);
            
            const addScopeDiv = document.createElement('div');
            addScopeDiv.className = 'input-group';
            addScopeDiv.style.cssText = 'margin-top: 15px; border-top: 1px dashed #ccc; padding-top: 10px;';
            addScopeDiv.innerHTML = `
                <label for="additional-scope-${sectionId}">Additional Scope for this Section:</label>
                <div class="input-with-actions">
                    <textarea id="additional-scope-${sectionId}" rows="2" placeholder="Enter any custom scope items..."></textarea>
                    ${getFormatActionsHtml(`additional-scope-${sectionId}`)}
                </div>
            `;
            sectionDiv.appendChild(addScopeDiv);
            scopeContainer.appendChild(sectionDiv);
        }

        const briefTermsContainer = document.getElementById('brief-terms-container');
        if (CONTENT.BRIEF_PROPOSAL_TERMS) {
            CONTENT.BRIEF_PROPOSAL_TERMS.forEach(term => {
                briefTermsContainer.innerHTML += `
                <div style="display:flex; align-items:flex-start; margin-bottom: 5px;">
                    <input type="checkbox" name="briefTerm" value="${term.id}" style="margin-top: 4px;"> 
                    <span class="term-text" data-term-id="${term.id}" contenteditable="true" style="margin-left: 8px; flex: 1; border-bottom: 1px dashed #ccc; padding: 2px;">${term.text}</span>
                    <span class="clear-term-override-btn" data-term-id="${term.id}" style="display:none; cursor:pointer; color:#d9534f; margin-left:8px; font-weight:bold; font-size:0.9em;" title="Clear Override">↺ Reset</span>
                </div>`;
            });
        }

        // Add additional page break toggles for document-level sections
        const extraBreaksDiv = document.createElement('div');
        extraBreaksDiv.className = 'document-category';
        extraBreaksDiv.style.cssText = 'background-color: #f8fafc; border-left: 4px solid #64748b; margin-top: 20px;';
        extraBreaksDiv.innerHTML = `
            <h4 style="margin-bottom: 5px;">Manual Document Page Breaks</h4>
            <p style="font-size: 0.85em; color: #64748b; margin-bottom: 15px;">Force specific document sections to start on a new page in the generated PDF.</p>
            <div class="checkbox-group" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px;">
                <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer;">
                    <input type="checkbox" class="section-page-break" data-section-id="timeSpan" style="width:16px; height:16px;"> Before "Time Span"
                </label>
                <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer;">
                    <input type="checkbox" class="section-page-break" data-section-id="feeProposal" style="width:16px; height:16px;"> Before "Fee Proposal"
                </label>
                <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer;">
                    <input type="checkbox" class="section-page-break" data-section-id="paymentTerms" style="width:16px; height:16px;"> Before "Payment Terms"
                </label>
                <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer;">
                    <input type="checkbox" class="section-page-break" data-section-id="termsConditions" style="width:16px; height:16px;"> Before "Terms & Conditions"
                </label>
                <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer;">
                    <input type="checkbox" class="section-page-break" data-section-id="signatures" style="width:16px; height:16px;"> Before "Signatures"
                </label>
            </div>
        `;
        container.appendChild(extraBreaksDiv);
setupEventListeners();
        // Setup event listeners for new Architectural Modification Proposal mini calculator
        setupModificationCalculatorListeners();

        toggleViewMode('brief'); // Set initial view
    }

    function setupModificationCalculatorListeners() {
        const typeSelect = document.getElementById('arch-mod-type');
        const rateInput = document.getElementById('arch-mod-base-rate');
        const compInput = document.getElementById('arch-mod-complexity');
        const supRateInput = document.getElementById('arch-mod-sup-rate');
        const hoursInput = document.getElementById('arch-mod-hours');
        const estFeeInput = document.getElementById('arch-mod-estimated-fee');

        if (!typeSelect) return;

        const calculateTotal = () => {
            const baseRate = parseFloat(rateInput.value) || 0;
            const complexity = parseFloat(compInput.value) / 100 || 0;
            const supRate = parseFloat(supRateInput.value) || 0;
            const hours = parseFloat(hoursInput.value) || 0;

            let total = 0;

            // 1. Fixed Items
            document.querySelectorAll('#arch-mod-fixed-items input[type="checkbox"]').forEach(cb => {
                if (cb.checked) {
                    total += parseFloat(cb.value) || 0;
                }
            });

            // 2. Variable Room Areas
            document.querySelectorAll('#arch-mod-rooms-body tr').forEach(row => {
                const cb = row.querySelector('.room-check');
                const areaInput = row.querySelector('.room-area');
                if (cb && cb.checked) {
                    const area = parseFloat(areaInput.value) || 0;
                    total += (area * baseRate * complexity);
                }
            });

            // 3. Supervision Services
            total += (hours * supRate);

            estFeeInput.value = "AED " + total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            estFeeInput.setAttribute('data-raw-fee', total); // Save raw number
            estFeeInput.dispatchEvent(new Event('input', { bubbles: true }));
        };

        const renderDynamicFields = (saveState = null) => {
            const t = ARCH_MOD_TEMPLATES[typeSelect.value];
            if (!t) return;
            
            // Render Fixed Items
            const fixedContainer = document.getElementById('arch-mod-fixed-items');
            fixedContainer.innerHTML = t.fixedItems ? t.fixedItems.map((fi, i) => `
                <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                    <input type="checkbox" name="fixed_item" class="fixed-item-check" value="${fi.value}" id="fixed-item-${fi.id}" ${fi.checked ? 'checked' : ''}>
                    ${fi.label} (AED ${fi.value.toLocaleString()})
                </label>
            `).join('') : '';

            // Render Rooms Table
            const roomsBody = document.getElementById('arch-mod-rooms-body');
            roomsBody.innerHTML = t.rooms ? t.rooms.map((r, i) => `
                <tr>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd;">${r.label}</td>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd;">
                        <input type="number" class="room-area" id="room-area-${r.id}" value="${r.defaultArea}" style="width: 100%; box-sizing: border-box; padding: 4px;">
                    </td>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">
                        <input type="checkbox" class="room-check" id="room-check-${r.id}">
                    </td>
                </tr>
            `).join('') : '';

            rateInput.value = t.baseRate;
            
            if (saveState && saveState.fixedSelections) {
                Object.keys(saveState.fixedSelections).forEach(k => {
                    const cb = document.getElementById('fixed-item-' + k);
                    if (cb) cb.checked = saveState.fixedSelections[k];
                });
            }
            if (saveState && saveState.roomSelections) {
                Object.keys(saveState.roomSelections).forEach(k => {
                    const cb = document.getElementById('room-check-' + k);
                    const areaInp = document.getElementById('room-area-' + k);
                    if (cb) cb.checked = saveState.roomSelections[k].checked;
                    if (areaInp && saveState.roomSelections[k].area) areaInp.value = saveState.roomSelections[k].area;
                });
            }

            // Bind Events
            document.querySelectorAll('#arch-mod-fixed-items input, #arch-mod-rooms-body input').forEach(el => {
                el.addEventListener('change', calculateTotal);
                el.addEventListener('input', calculateTotal);
            });

            calculateTotal();
        };

        typeSelect.addEventListener('change', () => renderDynamicFields());
        [rateInput, compInput, supRateInput, hoursInput].forEach(el => el.addEventListener('input', calculateTotal));
        
        // Export to App scope for reloading state:
        App.ProjectTabs.Scope.renderDynamicModificationFields = renderDynamicFields;
        App.ProjectTabs.Scope.calculateModificationTotal = calculateTotal;

        setTimeout(() => {
            if (document.getElementById('arch-mod-rooms-body').innerHTML.trim() === '') renderDynamicFields();
        }, 100);
        //setupEventListeners();
    }

    function getFormattedText(templateString = '') {
        const visits = document.getElementById('scope-supervision-visits')?.value || '4';
        const fee = document.getElementById('scope-additional-fee')?.value || '1000';
        const area = App.DOMElements.area?.value.toLowerCase() || 'dubai';

        let authoritySet = CONTENT.AREA_AUTHORITY_NAMES.default;
        for (const key in CONTENT.AREA_AUTHORITY_NAMES) {
            if (area.includes(key)) {
                authoritySet = CONTENT.AREA_AUTHORITY_NAMES[key];
                break;
            }
        }

        return templateString
            .replace(/{supervisionVisits}/g, visits)
            .replace(/{additionalSupervisionFee}/g, fee)
            .replace(/{main_authority_short}/g, authoritySet.main_authority_short)
            .replace(/{main_authority_long}/g, authoritySet.main_authority_long)
            .replace(/{civil_defense}/g, authoritySet.civil_defense)
            .replace(/{electricity_water}/g, authoritySet.electricity_water);
    }

    function refreshDynamicTexts() {
        document.querySelectorAll('.scope-item .brief, .scope-item .detailed').forEach(el => {
            const checkbox = el.closest('label').querySelector('input[type="checkbox"]');
            if (!checkbox) return;

            const sectionId = checkbox.dataset.sectionId;
            const itemId = checkbox.dataset.itemId;
            const definition = CONTENT.SCOPE_DEFINITIONS[sectionId]?.find(i => i.id === itemId);

            if (definition) {
                if (el.classList.contains('brief')) {
                    if (!el.hasAttribute('data-manually-edited')) {
                        el.innerHTML = getFormattedText(definition.brief);
                    }
                } else {
                    el.innerHTML = getFormattedText(definition.detailed);
                }
            }
        });
    }

    function toggleViewMode(mode) {
        document.getElementById('scope-view-brief').classList.toggle('active', mode === 'brief');
        document.getElementById('scope-view-detailed').classList.toggle('active', mode === 'detailed');
        document.querySelectorAll('.scope-item .brief').forEach(el => {
            el.style.display = (mode === 'brief') ? 'inline' : 'none';
            if (mode === 'brief') {
                el.setAttribute('contenteditable', 'true');
                el.style.borderBottom = '1px dashed #ccc';
                el.style.padding = '2px';
            } else {
                el.removeAttribute('contenteditable');
                el.style.borderBottom = 'none';
                el.style.padding = '0';
            }
        });
        document.querySelectorAll('.scope-item .detailed').forEach(el => {
            el.style.display = (mode === 'detailed') ? 'block' : 'none';
            if (mode === 'detailed') {
                el.setAttribute('contenteditable', 'true');
                el.style.borderBottom = '1px dashed #ccc';
                el.style.padding = '2px';
            } else {
                el.removeAttribute('contenteditable');
                el.style.borderBottom = 'none';
                el.style.padding = '0';
            }
        });
    }

    function setupEventListeners() {
        const container = document.getElementById('scope-tab');
        if (!container) return;

        // Prevent duplicate registration if setupEventListeners is run multiple times
        if (container.dataset.listenersBound) return;
        container.dataset.listenersBound = "true";

        container.addEventListener('input', (e) => {
            // 1. Top controls supervision / fees / final note / scope date
            if (e.target.id === 'scope-supervision-visits' || e.target.id === 'scope-additional-fee' || e.target.id === 'scope-signature-final-note' || e.target.id === 'scope-date-override') {
                refreshDynamicTexts();
                if ((e.target.id === 'scope-signature-final-note' || e.target.id === 'scope-date-override') && typeof App.refreshCurrentPreview === 'function') {
                    App.refreshCurrentPreview();
                }
            }

            // 2. Editable brief/detailed overrides
            const briefContainer = e.target.closest('.brief');
            const detailedContainer = e.target.closest('.detailed');
            const editableContainer = briefContainer || detailedContainer;

            if (editableContainer && editableContainer.isContentEditable) {
                editableContainer.setAttribute('data-manually-edited', 'true'); // mark as manually edited
                const parent = editableContainer.closest('.scope-item-header') || editableContainer.parentElement;
                const btn = parent ? parent.querySelector('.clear-override-btn') : null;
                if (btn) btn.style.display = 'inline-block';
            }

            // 3. Brief terms overrides
            const termText = e.target.closest('.term-text');
            if (termText && termText.isContentEditable) {
                termText.setAttribute('data-manually-edited', 'true');
                const parent = termText.closest('div');
                const btn = parent ? parent.querySelector('.clear-term-override-btn') : null;
                if (btn) btn.style.display = 'inline-block';
            }
        });

        container.addEventListener('change', (e) => {
            // Handle top settings change
            if (e.target.id === 'scope-include-signature' || e.target.id === 'brief-use-bullets') {
                if (typeof App.refreshCurrentPreview === 'function') App.refreshCurrentPreview();
                return;
            }

            if (e.target.matches('input[type="checkbox"]')) {
                const itemDiv = e.target.closest('.scope-item');
                if (itemDiv) {
                    itemDiv.classList.toggle('selected', e.target.checked);

                    // Cascade selection to all child checkboxes
                    const nestedGroup = itemDiv.querySelector('.nested-group');
                    if (nestedGroup) {
                        const childCheckboxes = nestedGroup.querySelectorAll('input[type="checkbox"]');
                        childCheckboxes.forEach(cb => {
                            cb.checked = e.target.checked;
                            cb.closest('.scope-item')?.classList.toggle('selected', cb.checked);
                        });
                    }

                    // Toggle "Others" Textarea visibility
                    const textareaContainer = itemDiv.querySelector('.others-text-container');
                    if (textareaContainer) {
                        textareaContainer.style.display = e.target.checked ? 'block' : 'none';
                    }

                    // Toggle "Details" Textarea visibility
                    const detailsContainer = itemDiv.querySelector('.details-text-container');
                    if (detailsContainer) {
                        detailsContainer.style.display = e.target.checked ? 'block' : 'none';
                    }
                }
                if (typeof App.refreshCurrentPreview === 'function') App.refreshCurrentPreview();
            }
        });

        container.addEventListener('click', (e) => {
            // Handle view mode clicks
            if (e.target.id === 'scope-view-brief') {
                toggleViewMode('brief');
                return;
            }
            if (e.target.id === 'scope-view-detailed') {
                toggleViewMode('detailed');
                return;
            }

            const resetBtn = e.target.closest('.clear-override-btn');
            if (resetBtn) {
                const itemId = resetBtn.dataset.itemId;
                const sectionId = resetBtn.dataset.sectionId;
                const definition = CONTENT.SCOPE_DEFINITIONS[sectionId]?.find(i => i.id === itemId);
                if (definition) {
                    const parentContainer = resetBtn.closest('.scope-item-header') || resetBtn.closest('div');
                    const briefEl = parentContainer ? parentContainer.querySelector('.brief') : null;
                    if (briefEl) {
                        briefEl.innerHTML = getFormattedText(definition.brief);
                        briefEl.removeAttribute('data-manually-edited');
                    }
                    const detailedEl = parentContainer ? parentContainer.querySelector('.detailed') : null;
                    if (detailedEl) {
                        detailedEl.innerHTML = getFormattedText(definition.detailed || definition.brief);
                        detailedEl.removeAttribute('data-manually-edited');
                    }
                    resetBtn.style.display = 'none';
                }
                
                // Clear its children if it has any nested definitions
                if (CONTENT.SCOPE_DEFINITIONS[itemId]) {
                    CONTENT.SCOPE_DEFINITIONS[itemId].forEach(childDef => {
                        const childBtn = document.querySelector(`.clear-override-btn[data-item-id="${childDef.id}"]`);
                        if (childBtn) {
                            const childContainer = childBtn.closest('.scope-item-header') || childBtn.closest('div');
                            const childBrief = childContainer ? childContainer.querySelector('.brief') : null;
                            if (childBrief) {
                                childBrief.innerHTML = getFormattedText(childDef.brief);
                                childBrief.removeAttribute('data-manually-edited');
                            }
                            const childDetailed = childContainer ? childContainer.querySelector('.detailed') : null;
                            if (childDetailed) {
                                childDetailed.innerHTML = getFormattedText(childDef.detailed || childDef.brief);
                                childDetailed.removeAttribute('data-manually-edited');
                            }
                            childBtn.style.display = 'none';
                        }
                    });
                }
                
                if (typeof App.refreshCurrentPreview === 'function') App.refreshCurrentPreview();
                return; // Stop processing other click events
            }

            const termResetBtn = e.target.closest('.clear-term-override-btn');
            if (termResetBtn) {
                const termId = termResetBtn.dataset.termId;
                const definition = CONTENT.BRIEF_PROPOSAL_TERMS?.find(t => t.id === termId);
                if (definition) {
                    const termEl = termResetBtn.closest('div').querySelector('.term-text');
                    if (termEl) {
                        termEl.innerHTML = definition.text;
                        termEl.removeAttribute('data-manually-edited');
                        termResetBtn.style.display = 'none';
                        if (typeof App.refreshCurrentPreview === 'function') App.refreshCurrentPreview();
                    }
                }
                return;
            }

            const btn = e.target.closest('.format-btn');
            if (btn) {
                const targetId = btn.dataset.target;
                const action = btn.dataset.action;
                const input = document.getElementById(targetId);
                if (input) {
                    let val = input.value;
                    const lines = val.replace(/\r\n/g, '\n').split('\n');

                    if (action === 'upper') {
                        input.value = val.toUpperCase();
                    } else if (action === 'lower') {
                        input.value = val.toLowerCase();
                    } else if (action === 'proper') {
                        input.value = val.toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                    } else {
                        let listIndex = 1;
                        const updatedLines = lines.map(line => {
                            if (line.trim() === '') return line;

                            // Flawless matching of spaces, bullets/digits/alphabetic list markers, and pure text
                            const match = line.match(/^(\s*)([•\-\*]\s*|[A-Za-z][\.\)]\s*|\d+[\.\)]\s*)?(.*)$/);
                            const indent = match ? match[1] : '';
                            const existingPrefix = match ? match[2] : '';
                            const content = match ? match[3] : line;

                            if (action === 'bullet') {
                                if (existingPrefix && (existingPrefix.includes('•') || existingPrefix.includes('*') || existingPrefix.includes('-'))) {
                                    return indent + content;
                                }
                                return indent + '• ' + content;
                            } 
                            else if (action === 'number') {
                                if (existingPrefix && /^\d+[\.\)]\s*$/.test(existingPrefix)) {
                                    return indent + content;
                                }
                                return indent + (listIndex++) + '. ' + content;
                            } 
                            else if (action === 'alpha') {
                                const getAlphaChar = (idx) => {
                                    let temp = idx;
                                    let charStr = '';
                                    while (temp >= 0) {
                                        charStr = String.fromCharCode((temp % 26) + 97) + charStr;
                                        temp = Math.floor(temp / 26) - 1;
                                    }
                                    return charStr;
                                };
                                if (existingPrefix && /^[A-Za-z][\.\)]\s*$/.test(existingPrefix)) {
                                    return indent + content;
                                }
                                return indent + getAlphaChar(listIndex++ - 1) + '. ' + content;
                            }
                            return line;
                        });

                        input.value = updatedLines.join('\n');
                    }
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
            if (e.target.id === 'copy-from-preview-btn') {
                const activePreview = document.querySelector('.preview-tab-content.active');
                if (activePreview) {
                    const text = activePreview.textContent || activePreview.innerText;
                    document.getElementById('scope-pasted-text').value = text.trim();
                } else {
                    alert('No active preview found.');
                }
            }
            if (e.target.id === 'update-preview-from-text-btn') {
                const btn = e.target;
                if (btn.textContent.includes('Update Preview')) {
                    const briefPreview = document.getElementById('brief-proposal-preview');
                    let textToCopy = '';
                    if (briefPreview && briefPreview.innerText.trim()) {
                        textToCopy = briefPreview.innerText.trim();
                    } else {
                        const activePreview = document.querySelector('.preview-tab-content.active');
                        if (activePreview) textToCopy = activePreview.innerText.trim();
                    }
                    document.getElementById('scope-pasted-text').value = textToCopy;
                    btn.textContent = 'Save to Brief Tab';
                    btn.style.backgroundColor = '#1e6f5c'; // visually make it primary color
                    btn.style.color = '#fff';
                } else {
                    handleUpdatePreviewFromText().then(() => {
                        btn.textContent = 'Update Preview from Editor';
                        btn.style.backgroundColor = '';
                        btn.style.color = '';
                    });
                }
            }
        });
    }

    async function handleUpdatePreviewFromText() {
        const text = document.getElementById('scope-pasted-text').value.trim();
        if (!App.currentProjectJobNo) return;
        
        const project = await DB.getProject(App.currentProjectJobNo);
        if (project) {
            if (!project.scope) project.scope = {};
            project.scope.pastedText = text;
            await DB.putProject(project);
            
            if (typeof App.refreshCurrentPreview === 'function') {
                App.refreshCurrentPreview();
                App.Bulletin.log('Scope Updated', 'Scope content updated from editor.');
            } else {
                alert('Preview updated. Please refresh the preview tab.');
            }
        }
    }

    function populateTabData(project) {
        document.querySelectorAll('#scope-selection-container input[type="checkbox"]').forEach(cb => {
            const sectionId = cb.dataset.sectionId;
            const itemId = cb.dataset.itemId;
            cb.checked = project.scope?.[sectionId]?.[itemId] || false;

            const itemDiv = cb.closest('.scope-item');
            if (itemDiv) {
                itemDiv.classList.toggle('selected', cb.checked);
                
                // Handle "others" text visibility and population
                const textareaContainer = itemDiv.querySelector('.others-text-container');
                if (textareaContainer) {
                    textareaContainer.style.display = cb.checked ? 'block' : 'none';
                    const textarea = textareaContainer.querySelector('textarea');
                    if (textarea && project.scope?.[sectionId]?.othersData?.[itemId]) {
                        textarea.value = project.scope[sectionId].othersData[itemId];
                    }
                }

                // Handle "details" text visibility and population
                const detailsContainer = itemDiv.querySelector('.details-text-container');
                if (detailsContainer) {
                    detailsContainer.style.display = cb.checked ? 'block' : 'none';
                    const textarea = detailsContainer.querySelector('textarea');
                    if (textarea && project.scope?.[sectionId]?.detailsData?.[itemId]) {
                        textarea.value = project.scope[sectionId].detailsData[itemId];
                    }
                }

                // Handle exact brief overrides
                const briefEl = itemDiv.querySelector('.brief');
                if (briefEl && project.scope?.[sectionId]?.overridesData?.[itemId]) {
                    briefEl.innerHTML = project.scope[sectionId].overridesData[itemId];
                    briefEl.setAttribute('data-manually-edited', 'true');
                    const btn = itemDiv.querySelector('.clear-override-btn');
                    if (btn) btn.style.display = 'inline-block';
                }

                // Handle detailed overrides
                const detailedEl = itemDiv.querySelector('.detailed');
                if (detailedEl && project.scope?.[sectionId]?.detailedOverridesData?.[itemId]) {
                    detailedEl.innerHTML = project.scope[sectionId].detailedOverridesData[itemId];
                    detailedEl.setAttribute('data-manually-edited', 'true');
                    const btn = itemDiv.querySelector('.clear-override-btn');
                    if (btn) btn.style.display = 'inline-block';
                }
            }
        });

        for (const sectionId in (project.scope || {})) {
            if (project.scope[sectionId]?.additional) {
                const textarea = document.getElementById(`additional-scope-${sectionId}`);
                if (textarea) textarea.value = project.scope[sectionId].additional;
            }
        }

        document.getElementById('scope-supervision-visits').value = project.scope?.supervisionVisits || 4;
        document.getElementById('scope-additional-fee').value = project.scope?.additionalSupervisionFee || 1000;
        document.getElementById('is-not-new-construction').checked = project.isNotNewConstruction || false;
        if (document.getElementById('scope-date-override')) {
            document.getElementById('scope-date-override').value = project.scope?.dateOverride || '';
        }
        if (document.getElementById('brief-use-bullets')) {
            document.getElementById('brief-use-bullets').checked = project.scope?.useBulletsForBrief || false;
        }

        document.querySelectorAll('.section-page-break').forEach(cb => {
            cb.checked = project.pageBreaks?.[cb.dataset.sectionId] || false;
        });

        // MODIFICATION: Populate the brief terms checkboxes
        const briefTerms = project.briefTerms || {};
        const briefTermsOverrides = project.briefTermsOverrides || {};
        document.querySelectorAll('input[name="briefTerm"]').forEach(cb => {
            cb.checked = briefTerms[cb.value] !== undefined ? briefTerms[cb.value] : true; // Default to checked if not defined
            const termEl = cb.closest('div').querySelector('.term-text');
            if (termEl && briefTermsOverrides[cb.value]) {
                termEl.innerHTML = briefTermsOverrides[cb.value];
                termEl.setAttribute('data-manually-edited', 'true');
                const btn = cb.closest('div').querySelector('.clear-term-override-btn');
                if (btn) btn.style.display = 'inline-block';
            }
        });
        // MODIFICATION START
        document.getElementById('custom-brief-terms').value = project.customBriefTerms || '';
        document.getElementById('scope-pasted-text').value = project.scope?.pastedText || '';
        document.getElementById('scope-include-signature').checked = project.scope?.includeSignature || false;
        
        if (document.getElementById('scope-signature-final-note')) {
            document.getElementById('scope-signature-final-note').value = project.scope?.signatureFinalNote || '';
        }

        if (project.scope && project.scope.modificationType) {
            document.getElementById('arch-mod-type').value = project.scope.modificationType;
        } else {
            // Automatically select derived main project type if possible
            const pType = document.getElementById('projectType')?.value?.toLowerCase();
            if (pType) {
                const map = { 
                    'residential': ['villa', 'townhouse', 'residential', 'palace'], 
                    'hotel': ['resort', 'hotel', 'resturant', 'commercial', 'office', 'mall', 'auditorium', 'museum', 'temple', 'masque'], 
                    'warehouse': ['warehouse', 'factory', 'car parking'], 
                    'school': ['school', 'nursary', 'university'], 
                    'hospital': ['hospital'], 
                    'clinic': ['clinic'],
                    'labour_camp': ['labour camp', 'staff accommodation'] 
                };
                for (const [tKey, keywords] of Object.entries(map)) {
                    if (keywords.some(k => pType.includes(k))) {
                        document.getElementById('arch-mod-type').value = tKey;
                        break;
                    }
                }
            }
        }
        
        if (project.scope && project.scope.modificationSupRate) document.getElementById('arch-mod-sup-rate').value = project.scope.modificationSupRate;
        if (project.scope && project.scope.modificationHours) document.getElementById('arch-mod-hours').value = project.scope.modificationHours;

        if (App.ProjectTabs.Scope.renderDynamicModificationFields) {
            App.ProjectTabs.Scope.renderDynamicModificationFields(project.scope || null);
        }

        if (project.scope && project.scope.modificationBaseRate) {
            document.getElementById('arch-mod-base-rate').value = project.scope.modificationBaseRate;
        }
        if (project.scope && project.scope.modificationComp) {
            document.getElementById('arch-mod-complexity').value = project.scope.modificationComp;
        }
        if (project.scope && project.scope.modificationFee) {
            document.getElementById('arch-mod-estimated-fee').value = project.scope.modificationFee;
            if (App.ProjectTabs.Scope.calculateModificationTotal) App.ProjectTabs.Scope.calculateModificationTotal();
        }
        if (project.scope && project.scope.modificationNotes) {
            document.getElementById('arch-mod-notes').value = project.scope.modificationNotes;
        }
        
        // Evaluate modification scope visibility
        let isModificationScopeSelected = false;
        const mainCheckboxes = document.querySelectorAll('input[name="scopeOfWorkType"]:checked');
        mainCheckboxes.forEach(cb => {
            const val = (cb.value === 'Other') ? document.getElementById('otherScopeType')?.value : cb.value;
            if (val && val.toLowerCase().includes('modification')) {
                isModificationScopeSelected = true;
            }
        });
        const modPanel = document.getElementById('architectural-modification-proposal-panel');
        if (modPanel) {
            modPanel.style.display = isModificationScopeSelected ? 'block' : 'none';
        }

        // MODIFICATION END
        refreshDynamicTexts();
    }

    function getTabData() {
        const data = { scope: {}, briefTerms: {} };

        document.querySelectorAll('#scope-selection-container input[type="checkbox"]').forEach(cb => {
            const sectionId = cb.dataset.sectionId;
            if (!data.scope[sectionId]) data.scope[sectionId] = {};
            data.scope[sectionId][cb.dataset.itemId] = cb.checked;
        });

        document.querySelectorAll('.others-text-container textarea').forEach(textarea => {
            const itemId = textarea.id.replace('scope-others-', '');
            const parentId = document.getElementById(`scope-${itemId}`)?.dataset.sectionId;
            if (textarea.value.trim() && parentId) {
                if (!data.scope[parentId].othersData) data.scope[parentId].othersData = {};
                data.scope[parentId].othersData[itemId] = textarea.value.trim() ;
            }
        });

        document.querySelectorAll('#scope-selection-container textarea').forEach(textarea => {
            if (textarea.id.startsWith('scope-others-')) return; // handled separately above
            const sectionId = textarea.id.replace('additional-scope-', '');
            if (textarea.value.trim()) {
                if (!data.scope[sectionId]) data.scope[sectionId] = {};
                data.scope[sectionId].additional = textarea.value.trim();
            }
        });

        data.scope.supervisionVisits = document.getElementById('scope-supervision-visits').value;
        data.scope.additionalSupervisionFee = document.getElementById('scope-additional-fee').value;
        data.isNotNewConstruction = document.getElementById('is-not-new-construction').checked;
        data.scope.useBulletsForBrief = document.getElementById('brief-use-bullets')?.checked || false;
        data.scope.dateOverride = document.getElementById('scope-date-override')?.value || '';

        data.pageBreaks = {};
        document.querySelectorAll('.section-page-break').forEach(cb => {
            data.pageBreaks[cb.dataset.sectionId] = cb.checked;
        });

        document.querySelectorAll('#scope-selection-container .brief[data-manually-edited="true"]').forEach(el => {
            const itemId = el.dataset.itemId;
            const parentId = el.dataset.sectionId;
            if (parentId && el.innerText.trim()) {
                if (!data.scope[parentId].overridesData) data.scope[parentId].overridesData = {};
                data.scope[parentId].overridesData[itemId] = el.innerHTML;
            }
        });

        document.querySelectorAll('#scope-selection-container .detailed[data-manually-edited="true"]').forEach(el => {
            const itemId = el.dataset.itemId;
            const parentId = el.dataset.sectionId;
            if (parentId && el.innerText.trim()) {
                if (!data.scope[parentId].detailedOverridesData) data.scope[parentId].detailedOverridesData = {};
                data.scope[parentId].detailedOverridesData[itemId] = el.innerHTML;
            }
        });

        // MODIFICATION: Get data from brief terms checkboxes
        data.briefTermsOverrides = {};
        document.querySelectorAll('input[name="briefTerm"]').forEach(cb => {
            data.briefTerms[cb.value] = cb.checked;
            const termEl = cb.closest('div')?.querySelector('.term-text');
            if (termEl && termEl.hasAttribute('data-manually-edited')) {
                data.briefTermsOverrides[cb.value] = termEl.innerHTML;
            }
        });
        // MODIFICATION START
        data.customBriefTerms = document.getElementById('custom-brief-terms').value.trim();
        data.scope.pastedText = document.getElementById('scope-pasted-text').value.trim();
        data.scope.includeSignature = document.getElementById('scope-include-signature').checked;
        
        data.scope.signatureFinalNote = document.getElementById('scope-signature-final-note')?.value.trim() || '';

        data.scope.modificationType = document.getElementById('arch-mod-type')?.value || 'residential';
        data.scope.modificationBaseRate = parseFloat(document.getElementById('arch-mod-base-rate')?.value) || 0;
        data.scope.modificationComp = parseFloat(document.getElementById('arch-mod-complexity')?.value) || 8;
        data.scope.modificationSupRate = parseFloat(document.getElementById('arch-mod-sup-rate')?.value) || 400;
        data.scope.modificationHours = parseFloat(document.getElementById('arch-mod-hours')?.value) || 20;
        
        data.scope.modificationFee = document.getElementById('arch-mod-estimated-fee')?.value || '';
        data.scope.modificationNotes = document.getElementById('arch-mod-notes')?.value || '';

        data.scope.fixedSelections = {};
        document.querySelectorAll('.fixed-item-check').forEach(cb => {
            const id = cb.id.replace('fixed-item-', '');
            data.scope.fixedSelections[id] = cb.checked;
        });

        data.scope.roomSelections = {};
        document.querySelectorAll('.room-check').forEach(cb => {
            const id = cb.id.replace('room-check-', '');
            const areaInp = document.getElementById('room-area-' + id);
            data.scope.roomSelections[id] = {
                checked: cb.checked,
                area: areaInp ? parseFloat(areaInp.value) || 0 : 0
            };
        });
        // MODIFICATION END

        // Capture Details Data
        document.querySelectorAll('.details-text-container textarea').forEach(textarea => {
            const itemId = textarea.id.replace('scope-details-', '');
            const parentId = document.getElementById(`scope-${itemId}`)?.dataset.sectionId;
            if (textarea.value.trim() && parentId) {
                if (!data.scope[parentId].detailsData) data.scope[parentId].detailsData = {};
                data.scope[parentId].detailsData[itemId] = textarea.value.trim();
            }
        });

        return data;
    }

    // MODIFICATION: New function to sync scope sections from Main tab
    function syncScopeSections(activeSectionIds) {
        document.querySelectorAll('#scope-selection-container input[type="checkbox"]').forEach(cb => {
            const sectionId = cb.dataset.sectionId;
            if (!sectionId) return;

            const ids = sectionId.split('.');
            let shouldBeChecked = false;
            let currentId = '';
            for (let i = 0; i < ids.length; i++) {
                currentId = currentId ? `${currentId}.${ids[i]}` : ids[i];
                if (activeSectionIds.has(currentId)) {
                    shouldBeChecked = true;
                    break;
                }
            }
            cb.checked = shouldBeChecked;

            const itemDiv = cb.closest('.scope-item');
            if (itemDiv) itemDiv.classList.toggle('selected', cb.checked);
        });

        // Toggle modification proposal panel visibility based on main tab selections
        let isModificationScopeSelected = false;
        const mainCheckboxes = document.querySelectorAll('input[name="scopeOfWorkType"]:checked');
        mainCheckboxes.forEach(cb => {
            const val = (cb.value === 'Other') ? document.getElementById('otherScopeType')?.value : cb.value;
            if (val && val.toLowerCase().includes('modification')) {
                isModificationScopeSelected = true;
            }
        });
        const modPanel = document.getElementById('architectural-modification-proposal-panel');
        if (modPanel) {
            modPanel.style.display = isModificationScopeSelected ? 'block' : 'none';
        }
    }

    return { init, populateTabData, getTabData, syncScopeSections, refreshDynamicTexts };

})();