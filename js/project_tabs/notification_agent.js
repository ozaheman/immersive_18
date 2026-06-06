/**
 * NotificationAgent.js
 * A decoupled background service for identifying and dispatching project notifications.
 * Operates like a service worker within the main thread, managing a prioritized task queue.
 */

import { NotificationEngine } from './notification_engine.js';

export class NotificationAgent {
    constructor() {
        this.taskQueue = [];
        this.isRunning = false;
        this.pollInterval = 300000; // 5 minutes
        this.processInterval = 5000; // 5 seconds for queue processing
        this.lastPoll = null;
        this.isProcessing = false;
        this.stats = { tasksIdentified: 0, tasksExecuted: 0, errors: 0 };
    }

    /**
     * Start the background service
     */
    async start() {
        if (this.isRunning) return;
        this.isRunning = true;
        console.log('%c[NotificationAgent] Background Service Started', 'color: #3182ce; font-weight: bold;');
        
        // Initial scan
        this.identifyTasks();
        
        // Set up intervals
        this.pollTimer = setInterval(() => this.identifyTasks(), this.pollInterval);
        this.processTimer = setInterval(() => this.processQueue(), this.processInterval);
    }

    /**
     * Stop the background service
     */
    stop() {
        this.isRunning = false;
        clearInterval(this.pollTimer);
        clearInterval(this.processTimer);
        console.log('[NotificationAgent] Service stopped.');
    }

    /**
     * Identify tasks by scanning the database via NotificationEngine rules
     */
    async identifyTasks() {
        if (!this.isRunning) return;
        this.lastPoll = new Date();
        
        try {
            console.log('[NotificationAgent] Scanning for notification triggers...');
            
            // The logic here identifies specific events and pushes them to the queue
            // We reuse the logic from NotificationEngine but decouple identification from execution
            
            // 1. Check Expiring Documents
            const expTasks = await this._identifyExpiryTasks();
            this.enqueueTasks(expTasks);
            
            // 2. Check Overdue Invoices
            const invTasks = await this._identifyInvoiceTasks();
            this.enqueueTasks(invTasks);
            
            // 3. Weekly Cron Tasks
            const cronTasks = await this._identifyCronTasks();
            this.enqueueTasks(cronTasks);

            this.stats.tasksIdentified += expTasks.length + invTasks.length + cronTasks.length;

        } catch (error) {
            console.error('[NotificationAgent] Identification Error:', error);
            this.stats.errors++;
        }
    }

    /**
     * Add tasks to the queue with priority
     */
    enqueueTasks(tasks) {
        tasks.forEach(task => {
            // Prevent duplicates (simple check by unique hash/id)
            const exists = this.taskQueue.some(t => t.id === task.id);
            if (!exists) {
                this.taskQueue.push(task);
                console.log(`[NotificationAgent] Enqueued: ${task.description}`);
            }
        });
        
        // Sort queue by priority (low number = high priority)
        this.taskQueue.sort((a, b) => (a.priority || 10) - (b.priority || 10));
    }

    /**
     * Process the queue sequentially to avoid overloading the SMTP client/backend
     */
    async processQueue() {
        if (this.isProcessing || this.taskQueue.length === 0) return;
        this.isProcessing = true;

        const task = this.taskQueue[0]; // Peek
        try {
            await this.executeTask(task);
            this.taskQueue.shift(); // Remove on success
            this.stats.tasksExecuted++;
        } catch (error) {
            console.error(`[NotificationAgent] Task Execution Failed: ${task.id}`, error);
            // Handle retry logic if needed, or move to a failed state
            task.retries = (task.retries || 0) + 1;
            if (task.retries > 3) {
                this.taskQueue.shift(); // Drop after 3 retries
                console.warn(`[NotificationAgent] Dropping task ${task.id} after 3 failed attempts.`);
            }
        } finally {
            this.isProcessing = false;
        }
    }

    /**
     * Execute a specific task type
     */
    async executeTask(task) {
        console.log(`[NotificationAgent] Executing: ${task.description}`);
        
        switch (task.type) {
            case 'SEND_EMAIL':
                if (window.emailClient) {
                    await window.emailClient.sendAutomatedEmail(task.data);
                } else {
                    throw new Error('EmailClient not initialized');
                }
                break;
            case 'BULLETIN_LOG':
                if (window.Bulletin) {
                    window.Bulletin.log(task.data.title, task.data.body);
                }
                break;
            default:
                console.warn(`[NotificationAgent] Unknown task type: ${task.type}`);
        }
    }

    // --- Identification Sub-methods (Refactored logic from NotificationEngine) ---

    async _identifyExpiryTasks() {
        const tasks = [];
        // Implementation logic similar to NotificationEngine.checkExpiringDocuments
        // but it returns Task objects instead of calling _sendNotification directly
        
        const allHR = await window.DB.getAllHRData?.() || [];
        for (const staff of allHR) {
            if (staff.expiryDates) {
                for (const [docType, expiryDate] of Object.entries(staff.expiryDates)) {
                    const task = await this._evaluateExpiryTask(expiryDate, `Staff: ${staff.name} (${docType})`, 'HR');
                    if (task) tasks.push(task);
                }
            }
        }
        return tasks;
    }

    async _evaluateExpiryTask(expiryDate, label, context) {
        const expiry = new Date(expiryDate);
        const diffDays = Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24));
        
        const intervals = ['3m', '2m', '1m', '2w', '1w', '2d', '1d'];
        let trigger = false;
        if (diffDays === 90 || diffDays === 60 || diffDays === 30 || diffDays === 14 || diffDays === 7 || diffDays === 2 || diffDays === 1) {
            trigger = true;
        }

        if (trigger) {
            const id = `EXP-${label}-${new Date().toDateString()}`;
            return {
                id,
                type: 'SEND_EMAIL',
                description: `Expiry Reminder: ${label}`,
                priority: 2,
                data: {
                    to: context === 'HR' ? 'hr@immersive.ae' : 'client@example.com',
                    subject: `REMINDER: Expiring ${label}`,
                    body: `${label} is expiring in ${diffDays} days (${expiryDate}).`
                }
            };
        }
        return null;
    }

    async _identifyInvoiceTasks() {
        const tasks = [];
        const projects = await window.DB.getAllProjects?.() || [];
        const overdueDays = 5;

        for (const project of projects) {
            if (!project.invoices) continue;
            for (const inv of project.invoices) {
                if (inv.status === 'Raised' || inv.status === 'Pending') {
                    const invDate = new Date(inv.date);
                    const diffDays = Math.floor((new Date() - invDate) / (1000 * 60 * 60 * 24));
                    if (diffDays === overdueDays) {
                        tasks.push({
                            id: `INV-${project.jobNo}-${inv.no}`,
                            type: 'SEND_EMAIL',
                            description: `Overdue Invoice: ${project.jobNo} / ${inv.no}`,
                            priority: 1,
                            data: {
                                to: project.clientEmail || 'finance@immersive.ae',
                                bcc: 'hr@immersive.ae',
                                subject: `PAYMENT REMINDER: Invoice ${inv.no}`,
                                body: `Invoice ${inv.no} for project ${project.jobNo} is outstanding for ${diffDays} days.`
                            }
                        });
                    }
                }
            }
        }
        return tasks;
    }

    async _identifyCronTasks() {
        const tasks = [];
        const now = new Date();
        if (now.getDay() !== 0) return []; // Only Sunday
        
        const todayStr = now.toISOString().split('T')[0];
        if (localStorage.getItem('last_agent_cron_date') === todayStr) return [];

        tasks.push({
            id: `CRON-WEEKLY-${todayStr}`,
            type: 'SEND_EMAIL',
            description: 'Weekly Progress Reports',
            priority: 3,
            data: {
                to: 'hr@immersive.ae',
                subject: `Weekly Performance Summary - ${todayStr}`,
                body: 'Detailed report generation in progress...'
            }
        });
        
        localStorage.setItem('last_agent_cron_date', todayStr);
        return tasks;
    }
}

// Global exposure for non-module script access if needed
window.NotificationAgent = NotificationAgent;
