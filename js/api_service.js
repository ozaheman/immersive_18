/**
 * API Service
 * Handles all backend communications with the Spring Boot ERP backend.
 * Provides generic wrappers around HTTP methods.
 */

(function () {
    const API_BASE_URL = 'http://localhost:8080/api';

    async function request(endpoint, method = 'GET', body = null) {
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };

        const config = {
            method,
            headers
        };

        if (body) {
            config.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            if (!response.ok) {
                console.error(`API Error: [${method}] ${endpoint} returned ${response.status}`);
                return null;
            }
            if (response.status === 204) return true; // No content but success
            return await response.json();
        } catch (error) {
            console.error(`Network Error: [${method}] ${endpoint}`, error);
            // Non-blocking for offline reliability: we return null to signify no backend response
            // without breaking the local UI flow. 
            return null;
        }
    }

    const ApiService = {
        // ---- STORE TO ENDPOINT MAPPING ----
        // This maps IndexedDB store names to the corresponding Java REST endpoint
        endpoints: {
            'projects': '/projects',
            'invoices': '/finance/invoices',
            'paymentCertificates': '/finance/certificates',
            'officeExpenses': '/finance/expenses',
            'rfis': '/site/rfis',
            'schedules': '/site/schedules',
            'boq_items': '/site/boq',
            'material_approvals': '/site/materials',
            'hr_staff': '/hr/staff',
            'hr_documents': '/hr/documents',
            'letters': '/hr/letters'
        },

        // Sync Hook function called by database.js when a write occurs
        syncToCloud: async function (storeName, action, data, id) {
            const endpoint = this.endpoints[storeName];
            if (!endpoint) {
                // If it's a store not replicated in the backend yet, skip syncing gracefully.
                return;
            }

            console.log(`[API Snc] Dispatching ${action} for ${storeName} to ${endpoint}`);

            try {
                if (action === 'put' || action === 'add') {
                    // Send to backend
                    await request(endpoint, 'POST', data);
                } else if (action === 'delete') {
                    // Send delete request
                    await request(`${endpoint}/${id}`, 'DELETE');
                }
            } catch (e) {
                console.warn("Cloud sync failed, data remains in local DB.", e);
            }
        }
    };

    window.ApiService = ApiService;
})();
