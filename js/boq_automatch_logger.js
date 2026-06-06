/**
 * boq_automatch_logger.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Real-time logging overlay for AI Mapping execution.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const AIProcessLogger = {
    _containerId: 'ai-process-logger-overlay',

    _init: () => {
        let container = document.getElementById(AIProcessLogger._containerId);
        if (!container) {
            container = document.createElement('div');
            container.id = AIProcessLogger._containerId;
            container.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                background: rgba(15, 23, 42, 0.85); z-index: 10000;
                display: none; align-items: center; justify-content: center;
                backdrop-filter: blur(4px);
            `;

            container.innerHTML = `
                <div style="background: #1e293b; width: 800px; max-width: 90%; height: 600px; max-height: 90vh; border-radius: 12px; border: 1px solid #334155; display: flex; flex-direction: column; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);">
                    <div style="padding: 15px 20px; border-bottom: 1px solid #334155; display: flex; justify-content: space-between; align-items: center;">
                        <h3 style="margin: 0; color: #f8fafc; font-family: monospace; display: flex; align-items: center; gap: 10px;">
                            <div class="loader-spinner" style="width: 14px; height: 14px; border: 2px solid #38bdf8; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                            AI Intelligence Engine
                        </h3>
                        <span id="ai-process-status" style="color: #38bdf8; font-size: 0.85em; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Processing...</span>
                    </div>
                    <div id="ai-process-log-window" style="flex: 1; padding: 15px 20px; overflow-y: auto; background: #0f172a; color: #e2e8f0; font-family: 'Consolas', 'Courier New', monospace; font-size: 0.85em; line-height: 1.5;">
                        <!-- Logs inject here -->
                    </div>
                    <div style="padding: 15px 20px; border-top: 1px solid #334155; background: #1e293b; border-radius: 0 0 12px 12px; display: flex; justify-content: flex-end;">
                        <button id="ai-process-close-btn" style="background: #38bdf8; color: #0f172a; border: none; padding: 8px 20px; border-radius: 6px; font-weight: bold; cursor: pointer; display: none;">Close & Apply</button>
                    </div>
                </div>
                <style>
                    @keyframes spin { 100% { transform: rotate(360deg); } }
                    .ai-log-entry { margin-bottom: 5px; border-bottom: 1px solid #1e293b; padding-bottom: 5px; display: flex; gap: 10px;}
                    .ai-log-time { color: #64748b; width: 60px; flex-shrink: 0; }
                    .ai-log-body { flex: 1; }
                    .ai-log-success { color: #10b981; }
                    .ai-log-warning { color: #f59e0b; }
                    .ai-log-error { color: #ef4444; }
                    .ai-log-info { color: #38bdf8; }
                </style>
            `;
            document.body.appendChild(container);

            document.getElementById('ai-process-close-btn').addEventListener('click', () => {
                AIProcessLogger.hide();
            });
        }
    },

    show: () => {
        AIProcessLogger._init();
        document.getElementById(AIProcessLogger._containerId).style.display = 'flex';
        document.getElementById('ai-process-log-window').innerHTML = '';
        document.getElementById('ai-process-close-btn').style.display = 'none';
        document.getElementById('ai-process-status').textContent = 'Processing...';
        document.getElementById('ai-process-status').style.color = '#38bdf8';
        const spinner = document.querySelector(`#${AIProcessLogger._containerId} .loader-spinner`);
        if (spinner) spinner.style.display = 'block';
        AIProcessLogger.log('Initializing Deep Semantic Engine...', 'info');
        AIProcessLogger.log('Loading UniFormat topologies and structural weights...', 'info');
    },

    log: (message, type = 'info') => {
        const win = document.getElementById('ai-process-log-window');
        if (!win) return;

        const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 2 }).split('.')[0];
        
        const entry = document.createElement('div');
        entry.className = 'ai-log-entry';
        
        let colorClass = 'ai-log-info';
        if (type === 'success') colorClass = 'ai-log-success';
        if (type === 'warning') colorClass = 'ai-log-warning';
        if (type === 'error') colorClass = 'ai-log-error';

        entry.innerHTML = `
            <div class="ai-log-time">${time}</div>
            <div class="ai-log-body ${colorClass}">${message}</div>
        `;
        
        win.appendChild(entry);
        win.scrollTop = win.scrollHeight;
    },

    complete: (summaryMessage) => {
        const spinner = document.querySelector(`#${AIProcessLogger._containerId} .loader-spinner`);
        if (spinner) spinner.style.display = 'none';
        
        document.getElementById('ai-process-status').textContent = 'Completed';
        document.getElementById('ai-process-status').style.color = '#10b981';
        document.getElementById('ai-process-close-btn').style.display = 'block';
        
        if (summaryMessage) {
            AIProcessLogger.log('------------------------------------------------', 'info');
            AIProcessLogger.log(summaryMessage, 'success');
        }
    },

    hide: () => {
        const container = document.getElementById(AIProcessLogger._containerId);
        if (container) container.style.display = 'none';
    }
};
