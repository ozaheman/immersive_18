export const MomModule = {
    init: (domElements, context) => {
        // Handle multiple new MoM buttons (site-docs and mom-tab)
        const newButtons = Array.isArray(domElements.newBtn) ? domElements.newBtn : [domElements.newBtn];
        newButtons.forEach(btn => {
            if (btn) {
                btn.onclick = () => {
                    const { currentJobNo } = context.getState();
                    if (!currentJobNo) return alert("Select a project first.");
                    MomModule.openModal(null, currentJobNo, domElements.modalElements);
                };
            }
        });

        if (domElements.listContainer) {
            domElements.listContainer.addEventListener('click', e => {
                const editBtn = e.target.closest('.edit-mom-btn');
                const previewBtn = e.target.closest('.preview-mom-btn');
                const deleteBtn = e.target.closest('.delete-mom-btn');
                const archiveBtn = e.target.closest('.archive-mom-btn');

                if (editBtn) {
                    const { jobNo, index } = editBtn.dataset;
                    MomModule.openModal(parseInt(index), jobNo, domElements.modalElements);
                } else if (previewBtn) {
                    const { jobNo, index } = previewBtn.dataset;
                    MomModule.renderPreview(jobNo, parseInt(index), domElements.previewElements, domElements.modalElements);
                } else if (archiveBtn) {
                    const { jobNo, index } = archiveBtn.dataset;
                    MomModule.handleArchive(parseInt(index), jobNo, context);
                } else if (deleteBtn) {
                    const { jobNo, index } = deleteBtn.dataset;
                    if (confirm("Are you sure you want to delete this MoM record?")) {
                        MomModule.deleteData(parseInt(index), jobNo, context);
                    }
                }
            });
        }

        const modalElements = domElements.modalElements;
        if (modalElements && modalElements.modal) {
            modalElements.closeBtn?.addEventListener('click', () => MomModule.closeModal(modalElements));
            modalElements.saveMomDataBtn?.addEventListener('click', () => MomModule.saveData(context, modalElements));
            modalElements.addAttendeeBtn?.addEventListener('click', () => MomModule.addAttendeeRow(modalElements.attendeesBody));
            modalElements.addActionBtn?.addEventListener('click', () => MomModule.addActionRow(modalElements.actionsBody));

            modalElements.fileUpload?.addEventListener('change', async (e) => {
                const { currentJobNo } = context.getState();
                if (!currentJobNo) return;
                for (const file of e.target.files) {
                    const reader = new FileReader();
                    reader.onload = async (event) => {
                        const fileData = {
                            jobNo: currentJobNo, source: 'site', type: 'mom_attachment', 
                            name: file.name, fileType: file.type, dataUrl: event.target.result, 
                            timestamp: new Date().toISOString(),
                            docDate: new Date().toISOString().split('T')[0]
                        };
                        const savedFile = await window.DB.addFile(fileData);
                        MomModule.addAttachmentRow(modalElements.attachmentList, savedFile, '', fileData.docDate);
                    };
                    reader.readAsDataURL(file);
                }
                e.target.value = ''; // Reset
            });
        }

        // Add search listener for MoM records
        const searchInput = document.getElementById('mom-search-input');
        const archiveCheckbox = document.getElementById('mom-show-archived');
        
        const triggerRender = () => {
            const { currentJobNo } = context.getState();
            MomModule.renderList(currentJobNo, domElements.listContainer, searchInput?.value || '');
        };

        if (searchInput) searchInput.oninput = triggerRender;
        if (archiveCheckbox) archiveCheckbox.onchange = triggerRender;

        // Add search listener for MoM attachments
        const attSearchInput = document.getElementById('mom-doc-search-tab') || document.getElementById('mom-doc-search');
        if (attSearchInput) {
            attSearchInput.oninput = () => {
                const { currentJobNo } = context.getState();
                const gallery = document.getElementById('mom-attachment-gallery-tab') || document.getElementById('mom-attachment-gallery');
                if (window.renderFileGallery) {
                    window.renderFileGallery(gallery, 'site', 'mom_attachment', true, attSearchInput.value);
                }
            };
        }
        const previewElements = domElements.previewElements;
        if (previewElements && previewElements.modal) {
            previewElements.closeBtn?.addEventListener('click', () => previewElements.modal.style.display = 'none');

            // Event delegation for preview modal footer buttons
            previewElements.footer?.addEventListener('click', async (e) => { // Make async
                const button = e.target.closest('button');
                if (!button) return;

                const { jobNo, index } = button.dataset;
                if (!jobNo || index === undefined) return;
                const momIndex = parseInt(index);

                if (button.id === 'edit-this-mom-btn') {
                    previewElements.modal.style.display = 'none';
                    MomModule.openModal(momIndex, jobNo, domElements.modalElements);
                } else if (button.id === 'copy-mom-btn') {
                    previewElements.modal.style.display = 'none';
                    await MomModule.copyToNew(jobNo, momIndex, domElements.modalElements);
                } else if (button.id === 'print-mom-btn') {
                    // FIX: Use PDF Generator instead of window.print()
                    const project = await window.DB.getProject(jobNo);
                    const siteData = await window.DB.getSiteData(jobNo);
                    const momData = siteData.mom[momIndex];

                    if (window.PDFGenerator) {
                        window.PDFGenerator.generate({
                            previewId: 'mom-preview-modal-body',
                            projectJobNo: jobNo,
                            pageSize: 'a4_portrait',
                            fileName: `MoM_${(momData.ref || 'Untitled').replace(/[\\/]/g, '-')}_${momData.date}`,
                            watermarkData: ['CONFIDENTIAL', project.projectDescription]
                        });
                    } else {
                        alert("PDF Generator is not available.");
                    }
                }
            });
        }
    },

    renderList: async (jobNo, containerElement, searchTerm = '') => {
        containerElement.innerHTML = '';
        if (!jobNo) return;

        const siteData = await window.DB.getSiteData(jobNo);
        let moms = (siteData && siteData.mom) ? siteData.mom : [];

        const showArchivedChecked = document.getElementById('mom-show-archived')?.checked || false;
        
        let filteredMoms = moms.filter((mom, index) => {
            mom._originalIndex = index; // Store original index before filtering
            // Automatically include archived items if searching, or if the toggle is checked
            return (searchTerm && searchTerm.trim() !== '') || showArchivedChecked || !mom.archived;
        });

        if (searchTerm) {
            const lowerSearchTerm = searchTerm.toLowerCase();
            filteredMoms = filteredMoms.filter(mom => {
                const inRef = mom.ref && mom.ref.toLowerCase().includes(lowerSearchTerm);
                const inDate = mom.date && mom.date.includes(lowerSearchTerm);
                const inSummary = mom.summary && mom.summary.toLowerCase().includes(lowerSearchTerm);
                const inLocation = mom.location && mom.location.toLowerCase().includes(lowerSearchTerm);
                const inLookAhead = mom.lookAhead && mom.lookAhead.toLowerCase().includes(lowerSearchTerm);
                const inActions = mom.actions && mom.actions.some(a => a.desc && a.desc.toLowerCase().includes(lowerSearchTerm));
                return inRef || inDate || inSummary || inLocation || inLookAhead || inActions;
            });
        }

        if (filteredMoms.length === 0) {
            containerElement.innerHTML = '<p>No MoM recorded.</p>';
            return;
        }

        const sortedMom = [...filteredMoms].sort((a, b) => new Date(b.date) - new Date(a.date));

        const listHtml = sortedMom.map(mom => {
            const originalIndex = mom._originalIndex;
            return `
                <li class="mom-list-item">
                    <span class="mom-list-info">
                        <strong>${new Date(mom.date).toLocaleDateString()} (Ref: ${mom.ref || 'N/A'}) - ${mom.progress || 0}%</strong>
                        <br><small>${(mom.summary || '').substring(0, 80)}...</small>
                    </span>
                    <div style="display: flex; gap: 5px;">
                        <button class="secondary-button small-button preview-mom-btn" data-index="${originalIndex}" data-job-no="${jobNo}">View</button>
                        <button class="secondary-button small-button edit-mom-btn" data-index="${originalIndex}" data-job-no="${jobNo}">Edit</button>
                        <button class="secondary-button small-button archive-mom-btn" data-index="${originalIndex}" data-job-no="${jobNo}">${mom.archived ? 'Unarchive' : 'Archive'}</button>
                        <button class="danger-button small-button delete-mom-btn" data-index="${originalIndex}" data-job-no="${jobNo}">Delete</button>
                    </div>
                </li>`;
        }).join('');

        containerElement.innerHTML = `<ul class="mom-history-list">${listHtml}</ul>`;
    },

    handleArchive: async (index, jobNo, context) => {
        try {
            const siteData = await window.DB.getSiteData(jobNo);
            if (!siteData || !siteData.mom) return;
            
            siteData.mom[index].archived = !siteData.mom[index].archived;
            await window.DB.putSiteData(siteData);
            
            if (context.onUpdate) context.onUpdate('mom');
            else {
                const container = document.getElementById('mom-tab-list') || document.getElementById('mom-list');
                const searchTerm = document.getElementById('mom-search-input')?.value || '';
                MomModule.renderList(jobNo, container, searchTerm);
            }
        } catch (e) {
            console.error("Error archiving MoM:", e);
        }
    },

    renderTaskFollowUp: async (jobNo, containerElement) => {
        if (!jobNo || !containerElement) return;
        const siteData = await window.DB.getSiteData(jobNo);
        let tasksHtml = '';
        let tasksFound = false;
        const siteMoms = (siteData && siteData.mom) ? siteData.mom : [];
        siteMoms.forEach((mom, momIdx) => {
            (mom.actions || []).forEach((action) => {
                if (action.by && action.status && action.desc && action.status.toLowerCase() !== 'closed') {
                    tasksFound = true;
                    tasksHtml += `
                        <div class="mom-list-item" style="background: #fff;">
                            <span class="mom-list-info">
                                <strong style="white-space: pre-wrap;">Action: ${action.desc}</strong>
                                <br><small>Due: ${action.date || 'N/A'} | By: ${action.by} | Status: ${action.status}</small>
                            </span>
                            <button class="secondary-button small-button preview-mom-btn" data-index="${momIdx}" data-job-no="${jobNo}">View MoM</button>
                        </div>`;
                }
            });
        });
        containerElement.innerHTML = tasksFound ? `<h5 style="margin-top:10px;">Action Item Follow-up</h5>${tasksHtml}` : '<p>No open action items found.</p>';
    },

    openModal: async (index, jobNo, domElements) => {
        const isNew = index === null;
        domElements.title.textContent = isNew ? "Create New MoM" : "Edit MoM";
        domElements.editIndex.value = isNew ? '' : index;
        domElements.deleteBtn.style.display = isNew ? 'none' : 'inline-block';

        ['ref', 'summary', 'nextDate', 'lookAhead', 'materials'].forEach(key => { if (domElements[key]) domElements[key].value = ''; });
        domElements.date.value = new Date().toISOString().split('T')[0];
        domElements.location.value = 'Site Office';
        domElements.attendeesBody.innerHTML = '';
        domElements.actionsBody.innerHTML = '';
        domElements.nextNotes.value = '(To be confirmed a day before)';
        if (domElements.attachmentList) domElements.attachmentList.innerHTML = '';

        const siteData = await window.DB.getSiteData(jobNo);

        if (isNew) {
            const newRef = `${jobNo}/MOM-${String((siteData.mom || []).length + 1).padStart(3, '0')}`;
            domElements.ref.value = newRef;
        }

        let momDataToLoad = null;
        if (domElements._prefillData) {
            momDataToLoad = domElements._prefillData;
            delete domElements._prefillData;
        } else if (!isNew) {
            momDataToLoad = siteData.mom[index];
        }

        if (momDataToLoad) {
            Object.keys(momDataToLoad).forEach(key => {
                if (domElements[key] && momDataToLoad[key]) domElements[key].value = momDataToLoad[key];
            });
            domElements.nextDate.value = momDataToLoad.nextMeeting || '';
            domElements.nextNotes.value = momDataToLoad.nextMeetingNotes || '';
            (momDataToLoad.attendees || []).forEach(p => MomModule.addAttendeeRow(domElements.attendeesBody, p.name, p.position, p.company));
            (momDataToLoad.actions || []).forEach(a => MomModule.addActionRow(domElements.actionsBody, a.desc, a.by, a.date, a.status, a.reason));
            if (domElements.attachmentList) {
                (momDataToLoad.attachments || []).forEach(async (att) => {
                    const fId = typeof att === 'string' ? att : att.id;
                    const file = await window.DB.getFile(fId);
                    if (file) {
                        MomModule.addAttachmentRow(domElements.attachmentList, file, att.description, att.date);
                    }
                });
            }
        }

        if (isNew || domElements._prefillData) {
            domElements.lookAhead.value = await MomModule.generateLookAhead(jobNo);
            domElements.progress.value = siteData.progress || 0;
        }

        domElements.modal.style.display = 'flex';
    },

    generateLookAhead: async (jobNo) => {
        if (!window.getProjectSchedule) return "Schedule logic not available.";
        try {
            const project = await window.DB.getProject(jobNo);
            const siteData = await window.DB.getSiteData(jobNo);
            const tasks = await window.getProjectSchedule(project, siteData);

            const today = new Date();
            const twoWeeksLater = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);

            const upcoming = tasks.filter(t => {
                if (!t.start || !t.end) return false;
                const start = new Date(t.start);
                const end = new Date(t.end);
                return (start <= twoWeeksLater && end >= today);
            });

            if (upcoming.length === 0) return "No scheduled tasks found for the next 2 weeks.";
            return upcoming.map((t, i) => `${i + 1}. ${t.name} (Ends: ${t.end})`).join('\n');
        } catch (e) {
            return "Could not load schedule data.";
        }
    },

    saveData: async (context, domElements) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return;

        let momData;
        try {
            momData = {
                ref: domElements.ref.value, date: domElements.date.value, location: domElements.location.value,
                progress: domElements.progress.value, lookAhead: domElements.lookAhead.value, materials: domElements.materials.value,
                summary: domElements.summary.value, nextMeeting: domElements.nextDate.value, nextMeetingNotes: domElements.nextNotes.value,
                attendees: Array.from(domElements.attendeesBody.rows).map(r => ({ name: r.cells[0].querySelector('input').value, position: r.cells[1].querySelector('input').value, company: r.cells[2].querySelector('input').value })),
                actions: Array.from(domElements.actionsBody.rows).map(r => ({ desc: r.cells[0].querySelector('textarea').value, by: r.cells[1].querySelector('input').value, date: r.cells[2].querySelector('input').value, status: r.cells[3].querySelector('select').value, reason: r.cells[4].querySelector('input').value })),
                attachments: domElements.attachmentList ? Array.from(domElements.attachmentList.querySelectorAll('li')).map(li => ({
                    id: li.dataset.id,
                    description: li.querySelector('.att-desc')?.value || '',
                    date: li.querySelector('.att-date')?.value || ''
                })) : []
            };
        } catch (e) {
            console.error("Error collecting MoM data from form:", e);
            alert("Could not save MoM. An error occurred while reading the form data. Please check the console for details.");
            return;
        }

        try {
            const siteData = await window.DB.getSiteData(currentJobNo);
            siteData.mom = siteData.mom || [];
            const index = domElements.editIndex.value;

            if (index === '') {
                siteData.mom.push(momData);
            } else {
                siteData.mom[parseInt(index)] = momData;
            }

            siteData.progress = domElements.progress.value;

            await window.DB.putSiteData(siteData);

            // Sync attachment metadata to global DB for cumulative search
            for (const att of momData.attachments) {
                const file = await window.DB.getFile(att.id);
                if (file) {
                    file.docDate = att.date;
                    file.name = att.description || file.name;
                    await window.DB.updateFile(file);
                }
            }

            domElements.modal.style.display = 'none';
            alert("Minutes of Meeting saved successfully.");
            if (context.onUpdate) context.onUpdate('mom');
        } catch (e) {
            console.error("Error saving MoM to database:", e);
            alert("Failed to save MoM to the database. Please check the console for details.");
        }
    },

    deleteData: async (index, jobNo, context) => {
        try {
            const siteData = await window.DB.getSiteData(jobNo);
            if (!siteData || !siteData.mom) return;
            
            siteData.mom.splice(index, 1);
            await window.DB.putSiteData(siteData);
            
            alert("Minutes of Meeting deleted successfully.");
            if (context.onUpdate) context.onUpdate('mom');
        } catch (e) {
            console.error("Error deleting MoM:", e);
            alert("Failed to delete MoM. Please check the console for details.");
        }
    },

    addAttendeeRow: (tbody, name = '', pos = '', comp = '') => {
        const row = tbody.insertRow();
        row.innerHTML = `<td><input type="text" value="${name}"></td><td><input type="text" value="${pos}"></td><td><input type="text" value="${comp}"></td><td><button class="small-button danger-button" onclick="this.closest('tr').remove()">✕</button></td>`;
    },

    addActionRow: (tbody, desc = '', by = '', date = '', status = '', reason = '') => {
        const row = tbody.insertRow();
        const options = ['Open', 'Pending', 'Hold', 'Closed'].map(opt => `<option value="${opt}" ${status.toLowerCase() === opt.toLowerCase() ? 'selected' : ''}>${opt}</option>`).join('');
        row.innerHTML = `<td><textarea>${desc}</textarea></td><td><input type="text" value="${by}"></td><td><input type="date" value="${date}"></td><td><select>${options}</select></td><td><input type="text" placeholder="Reason/Remarks" value="${reason}"></td><td><button class="small-button danger-button" onclick="this.closest('tr').remove()">✕</button></td>`;
    },
    addAttachmentRow: (ul, file, description = '', date = '') => {
        const li = document.createElement('li');
        li.dataset.id = file.id;
        li.style = "display: flex; flex-direction: column; gap: 5px; border-bottom: 1px solid #eee; padding: 10px 0;";
        li.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: bold;">${file.name}</span>
                <button class="small-button danger-button" onclick="this.closest('li').remove()">✕</button>
            </div>
            <div style="display: flex; gap: 5px;">
                <input type="text" class="att-desc" placeholder="Description/Name" value="${description}" style="flex: 2; font-size: 0.85em;">
                <input type="date" class="att-date" value="${date || new Date().toISOString().split('T')[0]}" style="flex: 1; font-size: 0.85em;">
            </div>
        `;
        ul.appendChild(li);
    },

    renderAttachmentGallery: async (jobNo, container, searchTerm = '') => {
        if (!jobNo || !container) return;
        const siteData = await window.DB.getSiteData(jobNo);
        const moms = siteData.mom || [];
        
        let allAttachments = [];
        moms.forEach(mom => {
            (mom.attachments || []).forEach(att => {
                allAttachments.push({ ...att, momRef: mom.ref, momDate: mom.date });
            });
        });

        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            allAttachments = allAttachments.filter(att => 
                (att.description && att.description.toLowerCase().includes(lowerSearch)) ||
                (att.date && att.date.includes(lowerSearch))
            );
        }

        if (allAttachments.length === 0) {
            container.innerHTML = '<p>No attachments found matching search.</p>';
            return;
        }

        container.innerHTML = '';
        const grid = document.createElement('div');
        grid.className = 'gallery-grid';
        
        for (const att of allAttachments) {
            const file = await window.DB.getFile(att.id);
            if (file) {
                const card = document.createElement('div');
                card.className = 'file-card';
                card.style = "border: 1px solid #ddd; padding: 10px; border-radius: 8px; cursor: pointer; background: white;";
                
                const isImg = file.fileType.startsWith('image/');
                card.innerHTML = `
                    <div style="height: 80px; display: flex; align-items: center; justify-content: center; background: #f8f9fa; border-radius: 4px; margin-bottom: 8px;">
                        ${isImg ? `<img src="${file.dataUrl}" style="max-height: 100%; max-width: 100%; object-fit: contain;">` : `<span style="font-size: 2em;">📄</span>`}
                    </div>
                    <div style="font-size: 0.85em;">
                        <strong>${att.description || file.name}</strong><br>
                        <span style="color: #666;">Date: ${att.date || 'N/A'}</span><br>
                        <small style="color: #999;">Ref: ${att.momRef}</small>
                    </div>
                `;
                card.onclick = () => window.handleFilePreviewClick(att.id);
                grid.appendChild(card);
            }
        }
        container.appendChild(grid);
    },

    renderPreview: async (jobNo, momIndex, previewElements, modalElements) => {
        if (!jobNo || momIndex === null) return;
        const project = await DB.getProject(jobNo);
        const siteData = await DB.getSiteData(jobNo);
        const momData = siteData.mom[momIndex];

        if (!project || !momData || !previewElements.body) return;

        let htmlContent = `
            <div class="printable-area">
                <h3>${project.projectDescription}</h3>
                <p><strong>Ref:</strong> ${momData.ref} | <strong>Date:</strong> ${momData.date} | <strong>Progress:</strong> ${momData.progress || 0}%</p>
                <hr>
                <h4>Attendees</h4>
                <ul>${(momData.attendees || []).map(a => `<li>${a.name} (${a.company || 'N/A'})</li>`).join('')}</ul>
                
                <div style="display:flex; gap:20px; margin-top:15px;">
                    <div style="flex:1;">
                        <h4>Summary / Status</h4>
                        <p style="white-space: pre-wrap;">${momData.summary || 'No summary.'}</p>
                    </div>
                    <div style="flex:1;">
                        <h4>Look Ahead</h4>
                        <p style="white-space: pre-wrap;">${momData.lookAhead || 'No look ahead provided.'}</p>
                        <h4>Required Materials</h4>
                        <p style="white-space: pre-wrap;">${momData.materials || 'None listed.'}</p>
                    </div>
                </div>

                <h4>Action Items</h4>
                <table class="mom-table" style="width:100%">
                    <thead><tr><th>Description</th><th>Action By</th><th>Due Date</th><th>Status</th><th>Reason/Remarks</th></tr></thead>
                    <tbody>${(momData.actions || []).map(a => `<tr><td style="white-space: pre-wrap;">${a.desc}</td><td>${a.by}</td><td>${a.date}</td><td>${a.status}</td><td>${a.reason || ''}</td></tr>`).join('')}</tbody>
                </table>
                
                <div id="mom-preview-attachments" style="margin-top:20px;">
                    <h4>Attachments</h4>
                    <div class="attachment-gallery" style="display:flex; gap:10px; flex-wrap:wrap;"></div>
                </div>
            </div>
        `;

        previewElements.body.innerHTML = htmlContent;
        
        // Load and render attachments
        const attGallery = previewElements.body.querySelector('.attachment-gallery');
        if (attGallery && momData.attachments) {
            for (const att of momData.attachments) {
                const fId = typeof att === 'string' ? att : att.id;
                const file = await window.DB.getFile(fId);
                if (file) {
                    const div = document.createElement('div');
                    div.style.border = '1px solid #ddd';
                    div.style.padding = '5px';
                    div.style.borderRadius = '4px';
                    div.style.cursor = 'pointer';
                    div.title = att.description || file.name;
                    div.innerHTML = (file.fileType.startsWith('image/') ? `<img src="${file.dataUrl}" style="height:50px; width:50px; object-fit:cover;">` : `📄`) + `<br><small style="display:block; max-width:60px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${att.description || file.name}</small>`;
                    div.onclick = () => window.handleFilePreviewClick(fId);
                    attGallery.appendChild(div);
                }
            }
        }
        previewElements.title.textContent = `Preview: MoM Ref ${momData.ref || 'N/A'}`;

        previewElements.footer.innerHTML = `
            <button id="edit-this-mom-btn" class="secondary-button" data-job-no="${jobNo}" data-index="${momIndex}">Edit</button>
            <button id="copy-mom-btn" class="secondary-button" data-job-no="${jobNo}" data-index="${momIndex}">Copy to New</button>
            <button id="print-mom-btn" class="primary-button" data-job-no="${jobNo}" data-index="${momIndex}">Print as PDF</button>
        `;

        previewElements.modal.style.display = 'flex';
    },

    copyToNew: async (jobNo, index, formDomElements) => {
        const siteData = await DB.getSiteData(jobNo);
        const oldMom = siteData.mom[index];
        if (!oldMom) return;

        // Carry over only open action items
        const openActions = (oldMom.actions || []).filter(a => a.status && a.status.toLowerCase() !== 'closed');

        const prefillData = {
            ...oldMom, // Copy all fields like attendees, location, etc.
            ref: '', // Will be generated in openModal
            date: new Date().toISOString().split('T')[0], // Set to today
            actions: openActions, // Only carry over open actions
            summary: '' // Clear the summary for the new meeting
        };

        // Use a temporary property to pass data to the modal opener
        formDomElements._prefillData = prefillData;
        MomModule.openModal(null, jobNo, formDomElements);
    },

    render: async (jobNo) => {
        if (!jobNo) return;
        
        // Populate the history list in the new tab
        const listContainer = document.getElementById('mom-tab-list');
        if (listContainer) {
            await MomModule.renderList(jobNo, listContainer);
        }

        // Populate the attachment gallery in the new tab
        const galleryContainer = document.getElementById('mom-attachment-gallery-tab');
        if (galleryContainer && window.renderFileGallery) {
            await window.renderFileGallery(galleryContainer, 'site', 'mom_attachment', true);
        }
        
        // Set default date for the new upload form if empty
        const docDateInput = document.getElementById('mom-upload-doc-date');
        if (docDateInput && !docDateInput.value) {
            docDateInput.value = new Date().toISOString().split('T')[0];
        }
    },

    closeModal: (domElements) => {
        if (domElements && domElements.modal) {
            domElements.modal.style.display = 'none';
        }
    }
};