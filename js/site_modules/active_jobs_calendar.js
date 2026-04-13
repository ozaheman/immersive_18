/**
 * @module ActiveJobsCalendarModule
 * Provides a global overview of all active jobs with task progress and color-coding.
 */

export const ActiveJobsCalendarModule = {
    appContext: null,

    init(context) {
        this.appContext = context;
    },

    async render(container) {
        if (!container) return;
        container.innerHTML = '<div class="loading">Loading Active Jobs...</div>';

        try {
            const projects = await window.DB.getAllProjects();
            const activeProjects = projects.filter(p => p.status !== 'Completed' && p.status !== 'Cancelled');

            if (activeProjects.length === 0) {
                container.innerHTML = '<p>No active projects found.</p>';
                return;
            }

            let html = `
                <div class="active-jobs-dashboard">
                    <div class="active-jobs-grid">
            `;

            for (const project of activeProjects) {
                const siteData = await window.DB.getSiteData(project.jobNo);
                const schedule = await window.getProjectSchedule(project, siteData || {});
                
                const totalTasks = schedule.length;
                const today = new Date();
                const doneTasks = schedule.filter(t => {
                    const endDate = new Date(t.end);
                    return !isNaN(endDate.getTime()) && today > endDate;
                }).length;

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
                                <span class="stat-label">Tasks</span>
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
                        
                        <button class="view-project-btn primary-button" data-job-no="${project.jobNo}">Open Dashboard</button>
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
                    if (window.selectProject) {
                        window.selectProject(jobNo);
                    }
                });
            });

        } catch (error) {
            console.error("Error rendering Active Jobs Calendar:", error);
            container.innerHTML = '<p class="error">Failed to load active jobs overview.</p>';
        }
    }
};
