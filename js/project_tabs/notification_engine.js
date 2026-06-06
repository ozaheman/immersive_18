/**
 * NotificationEngine.js
 * Centralized logic for automated project notifications and reminders.
 */

export const NotificationEngine = {
    _config: {},
    _lastCheck: null,

    init: async () => {
        // Load global settings for notifications
        const saved = localStorage.getItem('global_notification_settings');
        if (saved) {
            NotificationEngine._config = JSON.parse(saved);
        } else {
            NotificationEngine._config = {
                enableSowNotify: true,
                enableInvoiceNotify: true,
                enableExpiringDocsNotify: true,
                enableScrumNotify: true,
                reminderIntervals: ['3m', '2m', '1m', '2w', '1w', '2d', '1d'],
                overdueDays: 5
            };
        }
        console.log('Notification Engine Initialized');
    },

    /**
     * Periodic check hook (called from app.js checkForUpdates)
     */
    processScheduledReminders: async () => {
        const now = new Date();
        // Prevent too frequent checks if called manually
        if (NotificationEngine._lastCheck && (now - NotificationEngine._lastCheck < 60000)) return;
        NotificationEngine._lastCheck = now;

        console.log('NotificationEngine: Checking scheduled reminders...');
        
        await NotificationEngine.checkExpiringDocuments();
        await NotificationEngine.checkOverdueInvoices();
        await NotificationEngine.processWeeklyCron();
    },

    /**
     * Check for expiring staff documents and project documents
     */
    checkExpiringDocuments: async () => {
        if (!NotificationEngine._config.enableExpiringDocsNotify) return;

        const allProjects = await DB.getAllProjects();
        const allHR = await DB.getAllHRData();
        const now = new Date();

        // 1. Staff Documents
        for (const staff of allHR) {
            // Logic for staff doc expiry (passport, visa, emirates ID etc.)
            // Assuming staff documents have expiry dates
            if (staff.expiryDates) {
                for (const [docType, expiryDate] of Object.entries(staff.expiryDates)) {
                    await NotificationEngine._evaluateExpiry(expiryDate, `Staff Doc: ${docType} (${staff.name})`, 'HR');
                }
            }
        }

        // 2. Project Documents (Master Files)
        const allFiles = await DB.getAllFiles('master');
        for (const file of allFiles) {
            if (file.expiryDate) {
                await NotificationEngine._evaluateExpiry(file.expiryDate, `Project Doc: ${file.name} (Job: ${file.jobNo})`, 'Project');
            }
        }
    },

    _evaluateExpiry: async (expiryDate, label, context) => {
        const expiry = new Date(expiryDate);
        const diffMs = expiry - new Date();
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        const diffMonths = Math.floor(diffDays / 30);

        const intervals = NotificationEngine._config.reminderIntervals;
        let trigger = false;

        // Check against requested intervals
        if (intervals.includes('3m') && diffMonths === 3 && diffDays % 30 === 0) trigger = true;
        if (intervals.includes('2m') && diffMonths === 2 && diffDays % 30 === 0) trigger = true;
        if (intervals.includes('1m') && diffMonths === 1 && diffDays % 30 === 0) trigger = true;
        if (intervals.includes('2w') && diffDays === 14) trigger = true;
        if (intervals.includes('1w') && diffDays === 7) trigger = true;
        if (intervals.includes('2d') && diffDays === 2) trigger = true;
        if (intervals.includes('1d') && diffDays === 1) trigger = true;

        if (trigger) {
            await NotificationEngine._sendNotification({
                subject: `REMINDER: Expiring ${label}`,
                body: `The following ${context} document is expiring in ${diffDays} days (${expiryDate}).`,
                recipientType: context === 'HR' ? 'HR_MANAGER' : 'CLIENT'
            });
        }
    },

    /**
     * Check for invoices unpaid for more than X days
     */
    checkOverdueInvoices: async () => {
        if (!NotificationEngine._config.enableInvoiceNotify) return;

        const allProjects = await DB.getAllProjects();
        const now = new Date();
        const overdueDays = NotificationEngine._config.overdueDays || 5;

        for (const project of allProjects) {
            if (!project.invoices) continue;

            for (const inv of project.invoices) {
                if (inv.status === 'Raised' || inv.status === 'Pending') {
                    const invDate = new Date(inv.date);
                    const diffDays = Math.floor((now - invDate) / (1000 * 60 * 60 * 24));

                    if (diffDays === overdueDays) {
                        await NotificationEngine._sendNotification({
                            subject: `PAYMENT REMINDER: Invoice ${inv.no}`,
                            body: `Invoice ${inv.no} for project ${project.jobNo} is outstanding for ${diffDays} days. Please arrange payment of ${inv.total} AED.`,
                            recipientType: 'CLIENT_AND_HR',
                            project: project,
                            invoice: inv
                        });
                    }
                }
            }
        }
    },

    /**
     * Real-time trigger for Scope of Work or Invoice generation
     */
    notifyDocumentGenerated: async (project, docType, pdfBlob) => {
        const enabled = docType === 'SOW' ? NotificationEngine._config.enableSowNotify : NotificationEngine._config.enableInvoiceNotify;
        if (!enabled) return;

        const template = await NotificationEngine._getTemplate(docType);
        
        await NotificationEngine._sendNotification({
            subject: `${docType} Generated: ${project.jobNo}`,
            body: template.body.replace('[JOB_NO]', project.jobNo).replace('[CLIENT_NAME]', project.clientName),
            recipientType: 'CLIENT',
            project: project,
            attachments: [{ name: `${docType}_${project.jobNo}.pdf`, data: pdfBlob }]
        });
    },

    /**
     * Real-time trigger for Scrum task updates
     */
    notifyScrumUpdate: async (jobNo, task, status) => {
        if (!NotificationEngine._config.enableScrumNotify) return;

        const project = await DB.getProject(jobNo);
        const icsData = NotificationEngine._generateICS(task, project);

        let subjectPrefix = 'New Task Assigned';
        if (status === 'In Progress') subjectPrefix = 'Task In Progress';
        if (status === 'Done') subjectPrefix = 'Task Completed';

        await NotificationEngine._sendNotification({
            subject: `${subjectPrefix}: ${task.name} (${jobNo})`,
            body: `Project: ${project.projectDescription || jobNo}\nTask: ${task.name}\nStatus: ${status}\nPlanned Time: ${task.plannedDuration || 'N/A'} hours.`,
            recipientType: 'DESIGN_TEAM',
            project: project,
            attachments: [{ name: 'task_schedule.ics', data: icsData, type: 'text/calendar' }]
        });
    },

    /**
     * Weekly Cron for task completion reports
     */
    processWeeklyCron: async () => {
        const now = new Date();
        // Only run on Sundays (0) at a specific check
        if (now.getDay() !== 0) return;
        
        const lastCron = localStorage.getItem('last_notification_cron_date');
        const todayStr = now.toISOString().split('T')[0];
        if (lastCron === todayStr) return;

        console.log('NotificationEngine: Running Weekly Task Completion Cron...');

        const scrumData = await DB.getAllScrumData();
        const report = {}; // By team member

        scrumData.forEach(pScrum => {
            pScrum.tasks.forEach(task => {
                if (task.assigneeId) {
                    if (!report[task.assigneeId]) report[task.assigneeId] = { done: 0, total: 0 };
                    report[task.assigneeId].total++;
                    if (task.status === 'Done') report[task.assigneeId].done++;
                }
            });
        });

        // Send report to HR/Management
        await NotificationEngine._sendNotification({
            subject: `Weekly Design Progress Report - ${todayStr}`,
            body: `Summary of task completion across the design team:\n\n` + 
                  Object.entries(report).map(([id, stats]) => `- Member ${id}: ${stats.done}/${stats.total} tasks completed.`).join('\n'),
            recipientType: 'HR_MANAGER'
        });

        localStorage.setItem('last_notification_cron_date', todayStr);
    },

    /**
     * Internal: Resolve recipients and dispatch via EmailClient
     */
    _sendNotification: async (opts) => {
        const { subject, body, recipientType, project, attachments } = opts;
        let to = '', cc = '', bcc = '';

        if (recipientType === 'CLIENT' || recipientType === 'CLIENT_AND_HR') {
            // Check Comm Groups first
            const commGroups = project?.emailGroups || [];
            const clientGroup = commGroups.find(g => g.name === 'Client');
            if (clientGroup) {
                to = clientGroup.to;
                cc = clientGroup.cc;
                bcc = clientGroup.bcc;
            } else {
                to = project?.clientEmail || '';
            }
            if (recipientType === 'CLIENT_AND_HR') {
                bcc += (bcc ? ',' : '') + 'hr@immersive.ae'; // Fallback HR email
            }
        } else if (recipientType === 'HR_MANAGER') {
            to = 'hr@immersive.ae';
        } else if (recipientType === 'DESIGN_TEAM') {
            to = 'design@immersive.ae';
        }

        if (!to && !cc) {
            console.warn(`NotificationEngine: No recipient found for ${recipientType}`);
            return;
        }

        console.log(`NotificationEngine: Dispatching email to ${to}...`);

        // Hook into globally available emailClient or similar
        if (window.emailClient) {
            const success = await window.emailClient.sendAutomatedEmail({
                to, cc, bcc, subject, body, attachments
            });

            // Log to Outgoing Letters
            if (success && project) {
                await DB.addSentLetter({
                    jobNo: project.jobNo,
                    recipientName: recipientType,
                    subject: subject,
                    method: 'Automated Email',
                    timestamp: new Date().toISOString(),
                    source: 'automation'
                });
            }
        }
    },

    _getTemplate: async (type) => {
        // Mock template resolution
        return {
            body: `Dear Client,\n\nPlease find the attached [JOB_NO] - [DOC_TYPE].\n\nRegards,\nManagement`
        };
    },

    _generateICS: (task, project) => {
        const start = new Date(task.startDate || new Date()).toISOString().replace(/-|:|\.\d+/g, '');
        const end = new Date(task.dueDate || new Date()).toISOString().replace(/-|:|\.\d+/g, '');
        return [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'BEGIN:VEVENT',
            `SUMMARY:${task.name} (${project.jobNo})`,
            `DTSTART:${start}`,
            `DTEND:${end}`,
            `DESCRIPTION:Project: ${project.projectDescription}`,
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');
    }
};
