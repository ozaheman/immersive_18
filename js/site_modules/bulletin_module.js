export const BulletinModule = {
    init: (domElements, context) => {
        if(domElements.postBtn) {
            domElements.postBtn.addEventListener('click', () => BulletinModule.handlePost(domElements, context));
        }

        // Add modal listeners
        const closeBtn = document.getElementById('bulletin-detail-close-btn');
        const closeBtnBottom = document.getElementById('bulletin-detail-close-btn-bottom');
        const modal = document.getElementById('bulletin-detail-modal');

        if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
        if (closeBtnBottom) closeBtnBottom.onclick = () => modal.style.display = 'none';
        
        window.onclick = (event) => {
            if (event.target === modal) modal.style.display = 'none';
        };

        const searchInput = document.getElementById('bulletin-search-input');
        const archiveCheckbox = document.getElementById('bulletin-show-archived');
        
        const triggerRender = () => {
            const { currentJobNo } = context.getState();
            BulletinModule.render(currentJobNo, domElements.feedContainer || document.getElementById('bulletin-feed'), context, searchInput?.value || '');
        };

        if (searchInput) searchInput.addEventListener('input', triggerRender);
        if (archiveCheckbox) archiveCheckbox.addEventListener('change', triggerRender);
    },

    render: async (jobNo, containerElement, context, searchTerm = '') => {
        if(!jobNo || !containerElement) return;
        
        containerElement.innerHTML = '<p>Loading bulletins...</p>';
        const bulletins = await window.DB.getBulletinItems(); 
        
        const showArchivedChecked = document.getElementById('bulletin-show-archived')?.checked || false;
        
        let allProjectBulletins = bulletins.filter(b => b.jobNo === jobNo).sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
        let projectBulletins = [...allProjectBulletins].reverse(); // Show latest first
        
        projectBulletins = projectBulletins.filter(b => showArchivedChecked || !b.archived);
        
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            projectBulletins = projectBulletins.filter(b => 
                (b.subject && b.subject.toLowerCase().includes(lowerTerm)) ||
                (b.details && b.details.toLowerCase().includes(lowerTerm)) ||
                (b.author && b.author.toLowerCase().includes(lowerTerm))
            );
        }
        
        // NEW: Populate attachment selector
        const docSelector = document.getElementById('bulletin-doc-link-select');
        if (docSelector) {
            const allFiles = await window.DB.getFiles(jobNo, 'site');
            docSelector.innerHTML = allFiles.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
        }

        if(projectBulletins.length === 0) {
            containerElement.innerHTML = '<p>No bulletins posted for this project.</p>';
            return;
        }

        let html = '<ul style="list-style:none; padding:0;">';
        for (const b of projectBulletins) {
             const status = b.status || 'Open';
             const postNo = allProjectBulletins.indexOf(b) + 1;
             const isNew = !b.isRead && (new Date() - new Date(b.timestamp) < 2*24*60*60*1000); // 48h window for "NEW" if unread
             
             html += `
                <li style="border-bottom: 1px solid #eee; padding: 12px 0; position: relative; cursor: pointer;" data-id="${b.id}" class="bulletin-item">
                    ${isNew ? `<span class="badge" style="background:var(--accent-color); color:white; font-size:10px; padding:2px 6px; border-radius:10px; position:absolute; top:0; right:0;">NEW #${postNo}</span>` : `<span style="position:absolute; top:0; right:0; font-size:10px; color:#999;">#${postNo}</span>`}
                    <strong>${b.subject}</strong> ${b.attachments?.length ? '<span title="Has Attachments">📎</span>' : ''} <small>(From: ${b.author || 'System'} on ${new Date(b.timestamp).toLocaleString()})</small>
                    <div style="float:right; position: relative; z-index: 10;">
                        <select class="bulletin-status-select" style="font-size: 11px; padding: 2px; border-radius: 4px; margin-bottom: 5px;">
                            <option value="Open" ${status === 'Open' ? 'selected' : ''}>Open</option>
                            <option value="In Progress" ${status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Resolved" ${status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                            <option value="Closed" ${status === 'Closed' ? 'selected' : ''}>Closed</option>
                        </select><br>
                        <button class="secondary-button small-button archive-bulletin-btn" data-id="${b.id}" style="font-size: 11px; padding: 2px 6px;">${b.archived ? 'Unarchive' : 'Archive'}</button>
                    </div>
                    <br><div style="white-space: pre-wrap; margin-top:5px; max-height: 3em; overflow: hidden; text-overflow: ellipsis;">${b.details}</div>
                    ${b.assignedTo ? `<br><span style="background:#fff3cd; padding:2px 5px; border-radius:3px; font-size:0.8em; display:inline-block; margin-top:5px;">To: ${b.assignedTo}</span>` : ''}
                    <div class="attachment-links" style="margin-top:10px; display: flex; flex-wrap: wrap; gap: 8px;"></div>
                </li>`;
        }
        html += '</ul>';
        containerElement.innerHTML = html;

        // Add event listeners for status changes
        containerElement.querySelectorAll('.bulletin-status-select').forEach(select => {
            select.addEventListener('change', async (e) => {
                const li = e.target.closest('li');
                const bId = parseInt(li.dataset.id);
                const newStatus = e.target.value;
                const bulletin = bulletins.find(x => x.id === bId);
                if (bulletin) {
                    bulletin.status = newStatus;
                    await window.DB.put(window.DB.STORES.BULLETIN, bulletin);
                    if(context.onUpdate) context.onUpdate('bulletin');
                }
            });
        });

        // Click listener for details
        containerElement.querySelectorAll('.bulletin-item').forEach(item => {
            item.addEventListener('click', async (e) => {
                if (e.target.tagName === 'SELECT' || e.target.tagName === 'A' || e.target.closest('.attachment-links')) return;
                
                const bId = parseInt(item.dataset.id);
                
                if (e.target.classList.contains('archive-bulletin-btn')) {
                    const bulletin = bulletins.find(x => x.id === bId);
                    if (bulletin) {
                        bulletin.archived = !bulletin.archived;
                        await window.DB.put(window.DB.STORES.BULLETIN, bulletin);
                        if(context.onUpdate) context.onUpdate('bulletin');
                    }
                    return;
                }
                
                const bulletin = bulletins.find(x => x.id === bId);
                if (bulletin) {
                    await BulletinModule.showDetailModal(bulletin, context);
                }
            });
        });

        // Render attachment links for each bulletin
        const listItems = containerElement.querySelectorAll('li');
        projectBulletins.forEach(async (b, idx) => {
            if (b.attachments && b.attachments.length > 0) {
                const attDiv = listItems[idx].querySelector('.attachment-links');
                if (!attDiv) return;
                for (const fId of b.attachments) {
                    const file = await window.DB.getFileById(fId);
                    if (file) {
                        const chip = document.createElement('span');
                        chip.style = "background: #e9ecef; padding: 2px 8px; border-radius: 12px; font-size: 11px; cursor: pointer; color: #495057; border: 1px solid #dee2e6; display: flex; align-items: center; gap: 4px;";
                        chip.innerHTML = `<span>📎</span> ${file.name}`;
                        chip.onclick = (e) => { e.stopPropagation(); window.handleFilePreviewClick(fId); };
                        attDiv.appendChild(chip);
                    }
                }
            }
        });
    },

    handlePost: async (domElements, context) => {
        const { currentJobNo, currentUserRole } = context.getState();
        if (!currentJobNo) return alert("Select a project first.");

        const subject = domElements.subjectInput.value.trim();
        const details = domElements.detailsInput.value.trim();
        const assignedTo = domElements.assignedToInput.value.trim();
        const attachments = domElements.docLinkSelect ? Array.from(domElements.docLinkSelect.selectedOptions).map(opt => {
            const val = opt.value;
            return isNaN(parseInt(val)) || String(parseInt(val)) !== val ? val : parseInt(val);
        }) : [];
        
        if (!subject || !details) { 
            alert("Subject and Details are required."); 
            return; 
        }

        const sendEmailChecked = document.getElementById('bulletin-send-email')?.checked || false;

        await window.DB.addBulletinItem({
            jobNo: currentJobNo,
            timestamp: new Date().toISOString(),
            author: currentUserRole || 'Staff', 
            subject: subject,
            details: details,
            assignedTo: assignedTo || 'Project Team',
            attachments: attachments,
            status: 'Open',
            isRead: false
        });

        // NEW: Send Email Notification
        if (sendEmailChecked && window.emailClient) {
            try {
                // Get project info for recipient emails
                const project = await window.DB.getProject(currentJobNo);
                const projectTeamEmails = [
                    project.pmEmail, 
                    project.clientEmail, 
                    project.strEngEmail, 
                    project.mepEngEmail,
                    project.contractorEmail
                ].filter(e => e).join(', ');

                if (projectTeamEmails) {
                    const emailBody = `A new bulletin has been posted for Project: ${currentJobNo}\n\nSubject: ${subject}\nAssigned To: ${assignedTo || 'Project Team'}\n\nDetails:\n${details}\n\nPlease log in to the ERP system for more details and attachments.`;
                    
                    if (window.emailClient.isBackendConnected) {
                         await window.emailClient.sendDirect(projectTeamEmails, `NEW BULLETIN: ${subject}`, emailBody);
                    } else {
                         window.emailClient.addToQueue(projectTeamEmails, `NEW BULLETIN: ${subject}`, emailBody, [], '', '', { type: 'bulletin', jobNo: currentJobNo });
                    }
                }
            } catch (err) {
                console.error('Failed to send bulletin email:', err);
            }
        }

        domElements.subjectInput.value = '';
        domElements.detailsInput.value = '';
        domElements.assignedToInput.value = '';
        if (domElements.docLinkSelect) domElements.docLinkSelect.value = '';
        const emailCheckbox = document.getElementById('bulletin-send-email');
        if (emailCheckbox) emailCheckbox.checked = false;

        if(context.onUpdate) context.onUpdate('bulletin');
        alert('Bulletin posted' + (sendEmailChecked ? ' and notification email sent.' : '.'));
    },

    showDetailModal: async (bulletin, context) => {
        const modal = document.getElementById('bulletin-detail-modal');
        const titleEl = document.getElementById('bulletin-detail-title');
        const metaEl = document.getElementById('bulletin-detail-meta');
        const textEl = document.getElementById('bulletin-detail-text');
        const attachmentsList = document.getElementById('bulletin-detail-attachments-list');

        if (!modal) return;

        titleEl.textContent = bulletin.subject;
        metaEl.innerHTML = `
            <strong>Posted by:</strong> ${bulletin.author || 'System'} <br>
            <strong>Date:</strong> ${new Date(bulletin.timestamp).toLocaleString()} <br>
            <strong>Assigned To:</strong> ${bulletin.assignedTo || 'N/A'} <br>
            <strong>Status:</strong> ${bulletin.status || 'Open'}
        `;
        textEl.textContent = bulletin.details;

        // Render attachments in modal
        attachmentsList.innerHTML = '';
        if (bulletin.attachments && bulletin.attachments.length > 0) {
            for (const fId of bulletin.attachments) {
                const file = await window.DB.getFileById(fId);
                if (file) {
                    const chip = document.createElement('div');
                    chip.style = "background: #eee; padding: 5px 10px; border-radius: 4px; border: 1px solid #ddd; cursor: pointer; font-size: 0.9em;";
                    chip.textContent = file.name;
                    chip.onclick = () => window.handleFilePreviewClick(fId);
                    attachmentsList.appendChild(chip);
                }
            }
        } else {
            attachmentsList.innerHTML = '<em>No attachments linked.</em>';
        }

        modal.style.display = 'flex';

        // Mark as read
        if (!bulletin.isRead) {
            bulletin.isRead = true;
            await window.DB.put(window.DB.STORES.BULLETIN, bulletin);
            if (context.onUpdate) context.onUpdate('bulletin'); 
        }
    }
};