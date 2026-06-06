/**
 * Scrum Drive UI Module
 * Handles the display and interaction with project folders on the main dashboard.
 */

import { DriveManager } from './drive_manager.js';

export const ScrumDriveUI = {
    init: function() {
        this.cacheDOMElements();
        this.setupEventListeners();
        this.render();
    },

    cacheDOMElements: function() {
        this.listContainer = document.getElementById('scrum-drive-list');
        this.refreshBtn = document.getElementById('refresh-scrum-drive-btn');
    },

    setupEventListeners: function() {
        this.refreshBtn?.addEventListener('click', () => this.render(true));
        
        // Listen for project selection to refresh if needed
        document.addEventListener('projectSelected', (e) => {
            // We could auto-refresh or highlight the project folder
        });
    },

    render: async function(forceRefresh = false) {
        if (!this.listContainer) return;

        if (forceRefresh) {
            this.listContainer.innerHTML = '<div class="drive-empty-state"><p>Refreshing...</p></div>';
        }

        try {
            // Check if connected
            const settings = JSON.parse(localStorage.getItem('erp_drive_settings') || '{}');
            if (!settings.googleRootId) {
                this.listContainer.innerHTML = '<div class="drive-empty-state"><p>Connect Google Drive in Tools to view project folders here.</p></div>';
                return;
            }

            // Fetch folders from DriveManager (using listFolders with root)
            // Note: We need a way to list folders from the root ID specifically.
            // I'll add a listFoldersByRoot method to DriveManager if needed, 
            // but for now let's assume listProjectFolders filters correctly.
            
            const projects = await DB.getAllProjects();
            const projectFolders = projects.filter(p => p.driveFolderId);

            if (projectFolders.length === 0) {
                this.listContainer.innerHTML = '<div class="drive-empty-state"><p>No project folders found. Initialize them in the Tools tab.</p></div>';
                return;
            }

            let html = '';
            projectFolders.sort((a, b) => b.jobNo.localeCompare(a.jobNo)).forEach(project => {
                html += `
                    <div class="drive-item" onclick="window.open('https://drive.google.com/drive/folders/${project.driveFolderId}', '_blank')">
                        <i class="folder-icon">📁</i>
                        <span class="drive-item-name">${project.jobNo} - ${project.projectDescription || project.clientName}</span>
                    </div>
                `;
            });

            this.listContainer.innerHTML = html;

        } catch (err) {
            console.error("Failed to render Scrum Drive:", err);
            this.listContainer.innerHTML = `<div class="drive-empty-state"><p style="color:red;">Error: ${err.message}</p></div>`;
        }
    }
};

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    ScrumDriveUI.init();
});

globalThis.ScrumDriveUI = ScrumDriveUI;
