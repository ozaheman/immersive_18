/**
 * @module CalendarSyncModule
 * Provides utility functions for syncing design tasks with external calendars
 * (Google Calendar, Outlook/Microsoft Tasks, and universal ICS).
 */

export const CalendarSyncModule = {
    /**
     * Generates a Google Calendar "Create Event" template link.
     */
    generateGoogleLink(task, project = {}) {
        const title = encodeURIComponent(`Task: ${task.name} [Project: ${project.jobNo || task.jobNo || 'General'}]`);
        const details = encodeURIComponent(`Project: ${project.projectDescription || ''}\nPlot: ${project.plotNo || ''}\nStatus: ${task.status}\nDepartment: ${task.department}`);
        
        // Dates for Google: YYYYMMDDTHHMMSSZ (UTC preferred, but local works if formatted correctly)
        // For simplicity, we use full-day events if only a date is provided.
        const dateStr = task.dueDate ? task.dueDate.replace(/-/g, '') : new Date().toISOString().split('T')[0].replace(/-/g, '');
        const dates = `${dateStr}/${dateStr}`; // Start/End (Full Day)

        return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dates}`;
    },

    /**
     * Generates an Outlook.com / Office 365 calendar deep link.
     */
    generateOutlookLink(task, project = {}) {
        const subject = encodeURIComponent(`Task: ${task.name} [Project: ${project.jobNo || task.jobNo || 'General'}]`);
        const body = encodeURIComponent(`Project: ${project.projectDescription || ''}\nPlot: ${project.plotNo || ''}\nStatus: ${task.status}\nDepartment: ${task.department}`);
        const start = task.dueDate || new Date().toISOString().split('T')[0];
        
        return `https://outlook.office.com/calendar/0/deeplink/compose?subject=${subject}&body=${body}&startdt=${start}&enddt=${start}&allday=true`;
    },

    /**
     * Generates and downloads a universal .ics (iCalendar) file.
     * Can contain a single task or an array of tasks.
     */
    async downloadICS(tasks, project = {}, filename = 'tasks.ics') {
        const taskArray = Array.isArray(tasks) ? tasks : [tasks];
        let icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Urban Axis//Design Center//EN',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH'
        ];

        taskArray.forEach(task => {
            const dateStr = task.dueDate ? task.dueDate.replace(/-/g, '') : new Date().toISOString().split('T')[0].replace(/-/g, '');
            const uid = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}@urbanaxis.ae`;
            
            icsContent.push(
                'BEGIN:VEVENT',
                `UID:${uid}`,
                `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
                `DTSTART;VALUE=DATE:${dateStr}`,
                `DTEND;VALUE=DATE:${dateStr}`,
                `SUMMARY:${task.name} [${project.jobNo || task.jobNo || 'Design'}]`,
                `DESCRIPTION:Project: ${project.projectDescription || ''}\\nDepartment: ${task.department}\\nStatus: ${task.status}`,
                'STATUS:CONFIRMED',
                'SEQUENCE:0',
                'TRANSP:TRANSPARENT',
                'END:VEVENT'
            );
        });

        icsContent.push('END:VCALENDAR');

        const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};
