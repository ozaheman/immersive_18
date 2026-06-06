/**
 * @module TokenizedMatch
 * Frontend wrapper for the UniFormat matching worker.
 */

export const TokenizedMatch = {
    worker: null,
    isReady: false,
    onProgress: null,
    onResults: null,
    onError: null,

    init() {
        if (this.worker) return;
        
        console.log("[TokenizedMatch] Initializing worker...");
        this.worker = new Worker('js/site_modules/uniformat_worker.js', { type: 'module' });
        
        this.worker.onmessage = (e) => {
            const { action, payload } = e.data;
            
            switch (action) {
                case 'progress':
                    if (this.onProgress) this.onProgress(payload);
                    break;
                case 'ready':
                    this.isReady = true;
                    console.log("[TokenizedMatch] Worker ready.");
                    break;
                case 'match-results':
                    if (this.onResults) this.onResults(payload.results);
                    break;
                case 'error':
                    console.error("[TokenizedMatch] Worker Error:", payload);
                    if (this.onError) this.onError(payload);
                    break;
            }
        };

        this.worker.postMessage({ action: 'init' });
    },

    /**
     * Run matching for a list of items.
     * @param {Array<{id: string, description: string}>} items 
     * @param {Function} onProgress - Callback for loading progress
     * @param {Function} onResults - Callback for matching results
     */
    async matchItems(items, onProgress, onResults) {
        if (!this.worker) this.init();
        
        this.onProgress = onProgress;
        this.onResults = onResults;

        // If not ready yet, results will come back eventually after the worker inits and processes the message queue
        this.worker.postMessage({ action: 'match', payload: { items } });
    },

    /**
     * Helper to show matching progress in the UI
     */
    showProgressUI(payload) {
        const statusEl = document.getElementById('boq-matching-status');
        if (statusEl) {
            statusEl.style.display = 'block';
            statusEl.textContent = `Loading UniFormat Data: ${payload.percent}% (${payload.loaded})`;
            if (payload.percent === 100) {
                setTimeout(() => {
                    statusEl.textContent = "UniFormat Matching in progress...";
                }, 1000);
            }
        }
    },

    hideProgressUI() {
        const statusEl = document.getElementById('boq-matching-status');
        if (statusEl) {
            statusEl.style.display = 'none';
        }
    }
};
