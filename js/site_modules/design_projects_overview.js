/**
 * @module DesignProjectsOverviewModule
 * Provides a global overview of all design projects with Scrum task progress.
 */

export const DesignProjectsOverviewModule = {
    init() {
        console.log("DesignProjectsOverviewModule initialized");
    },

    async render(container, onSelectProject) {
        if (!container) return;
        container.innerHTML = '<div class="loading">Loading Design Projects...</div>';

        try {
            const projects = await window.DB.getAllProjects();
            // Filter: Standard Design Center projects (Exclude Modifications/AOR)
            const designProjects = projects.filter(p => 
                p.status !== 'Completed' && 
                p.status !== 'Cancelled' &&
                !(p.scopeOfWorkTypes?.['Modification'] || p.scopeOfWorkTypes?.['AOR Service'])
            );

            if (designProjects.length === 0) {
                container.innerHTML = '<p class="placeholder-text">No active design projects found.</p>';
                return;
            }

            let html = `
                <div class="active-jobs-dashboard">
                    <div class="active-jobs-grid">
            `;

            for (const project of designProjects) {
                const scrumData = await window.DB.getScrumData(project.jobNo) || { tasks: [] };
                
                const totalTasks = scrumData.tasks.length;
                const doneTasks = scrumData.tasks.filter(t => t.status === 'Done').length;

                const progressPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
                const statusClass = progressPercent < 30 ? 'progress-low' : (progressPercent < 70 ? 'progress-mid' : 'progress-high');

                html += `
                    <div class="active-job-card" data-job-no="${project.jobNo}">
                        <div class="job-card-header">
                            <span class="job-no">${project.jobNo}</span>
                            <span class="job-status badge ${project.status?.toLowerCase().replace(/\s+/g, '-')}">${project.status || 'Active'}</span>
                        </div>
                        <h4>${project.projectDescription || project.clientName || 'Unnamed Project'}</h4>
                        <p class="job-location">${project.location || project.plotNo || ''}</p>
                        
                        <div class="job-stats">
                            <div class="stat-item">
                                <span class="stat-label">Scrum Tasks</span>
                                <span class="stat-value">${doneTasks} / ${totalTasks}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">Progress</span>
                                <span class="stat-value">${progressPercent}%</span>
                            </div>
                        </div>

                        <div class="job-progress-container">
                            <div class="job-progress-bar ${statusClass}" style="width: ${progressPercent}%"></div>
                        </div>
                        
                        <div class="job-card-actions" style="display: flex; gap: 10px; margin-top: auto;">
                            <button class="view-project-btn primary-button" data-job-no="${project.jobNo}" style="flex-grow: 1;">Open Board</button>
                            <button class="sync-project-btn secondary-button" data-job-no="${project.jobNo}" title="Sync Project to Calendar">📅</button>
                        </div>
                    </div>
                `;
            }

            html += `
                    </div>
                </div>
            `;

            container.innerHTML = html;

            // Add event listeners
            container.querySelectorAll('.view-project-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const jobNo = e.target.dataset.jobNo;
                    if (onSelectProject) {
                        onSelectProject(jobNo);
                    }
                });
            });

            container.querySelectorAll('.sync-project-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const jobNo = e.currentTarget.dataset.jobNo;
                    const scrumData = await window.DB.getScrumData(jobNo);
                    const project = await window.DB.getProject(jobNo);
                    
                    if (scrumData && scrumData.tasks && scrumData.tasks.length > 0) {
                        await window.CalendarSyncModule.downloadICS(
                            scrumData.tasks, 
                            project, 
                            `Project_${jobNo}_Timeline.ics`
                        );
                    } else {
                        alert("No tasks found to sync for this project.");
                    }
                });
            });

        } catch (error) {
            console.error("Error rendering Design Project Overview:", error);
            container.innerHTML = '<p class="error">Failed to load design projects overview.</p>';
        }
    }
};
