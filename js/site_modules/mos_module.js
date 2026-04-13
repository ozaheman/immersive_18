/**
 * @module MosModule
 * Handles Method of Statements (MoS) documents.
 */

export const MosModule = {
    init: (domElements, context) => {
        if (domElements.uploadBtn) {
            domElements.uploadBtn.onclick = () => {
                if (window.handleMosUpload) window.handleMosUpload();
            };
        }

        if (domElements.searchInput || domElements.sourceFilter) {
            const handleSearch = () => {
                const { currentJobNo } = context.getState();
                MosModule.render(currentJobNo);
            };
            if (domElements.searchInput) domElements.searchInput.oninput = handleSearch;
            if (domElements.sourceFilter) domElements.sourceFilter.onchange = handleSearch;
        }
    },

    render: async (jobNo) => {
        const gallery = document.getElementById('mos-gallery');
        const searchInput = document.getElementById('mos-search-input');
        const sourceFilter = document.getElementById('mos-source-filter');
        
        if (!gallery) return;

        const searchTerm = searchInput ? searchInput.value : '';
        const sourceMode = sourceFilter ? sourceFilter.value : 'all';

        // Map filter values to renderFileGallery parameters
        // sourceMode: 'all', 'this_project', 'master', 'tender'
        
        let targetSource = 'site';
        let targetType = 'method_statement';
        let includeMaster = false;
        let masterTypes = null;

        if (sourceMode === 'master') {
            targetSource = 'master';
            targetType = ['client_details', 'noc_copies', 'letters', 'other_uploads', 'method_statement']; 
        } else if (sourceMode === 'tender') {
            targetSource = 'master';
            targetType = 'tender_documents';
        } else if (sourceMode === 'this_project') {
            targetSource = 'site';
            targetType = 'method_statement';
        } else if (sourceMode === 'all') {
            // Special Case: Cumulative search across Site and Master
            // We'll clear the gallery and render multiple sources
            gallery.innerHTML = '';
            if (window.renderFileGallery) {
                // Render project-specific MoS first
                await window.renderFileGallery(gallery, 'site', 'method_statement', true, searchTerm);
                // Then append master-db MoS documents
                const masterGalleryWrap = document.createElement('div');
                gallery.appendChild(masterGalleryWrap);
                await window.renderFileGallery(masterGalleryWrap, 'master', ['method_statement', 'other_uploads'], false, searchTerm);
                // Also append tender documents if they match
                const tenderGalleryWrap = document.createElement('div');
                gallery.appendChild(tenderGalleryWrap);
                await window.renderFileGallery(tenderGalleryWrap, 'master', 'tender_documents', false, searchTerm);
                return; // Early return as we handled rendering
            }
        }

        if (window.renderFileGallery) {
            await window.renderFileGallery(gallery, targetSource, targetType, true, searchTerm);
        }
        
        
        // --- ADDED: Auto-inject samples if none exist ---
        const siteData = await window.DB.getSiteData(jobNo);
        const existingDocs = (await window.DB.getFiles(jobNo, 'site')).filter(f => f.type === 'method_statement');
        if (existingDocs.length === 0 && !siteData?.mosSampleInjected) {
            await MosModule.injectSamples(jobNo);
            if (siteData) {
                siteData.mosSampleInjected = true;
                await window.DB.putSiteData(siteData);
            }
            // Re-render gallery after injection
            if (window.renderFileGallery) await window.renderFileGallery(gallery, targetSource, targetType, true, searchTerm);
        }

        // Default date if empty
        const dateInput = document.getElementById('mos-upload-date');
        if (dateInput && !dateInput.value) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }
    },

    injectSamples: async (jobNo) => {
        const samples = [
            { name: "MoS - Excavation and Shoring", desc: "Standard procedure for excavation works." },
            { name: "MoS - Substructure Waterproofing", desc: "Method for applying bituminous membrane." },
            { name: "MoS - Concrete Casting (Slabs)", desc: "Procedure for ready-mix concrete placement and curing." }
        ];

        for (const sample of samples) {
            const fileData = {
                jobNo, source: 'site', type: 'method_statement',
                name: sample.name, fileType: 'application/pdf',
                dataUrl: 'data:application/pdf;base64,JVBERi0xLjQKJ...placeholder', // Placeholder PDF
                timestamp: new Date().toISOString(),
                docDate: new Date().toISOString().split('T')[0],
                description: sample.desc
            };
            await window.DB.addFile(fileData);
        }
    }
};
