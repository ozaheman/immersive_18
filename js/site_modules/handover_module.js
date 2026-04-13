export const HandoverArchiveModule = {
    init: () => {
        const genBtn = document.getElementById('generate-handover-archive-btn');
        if (genBtn) {
            genBtn.addEventListener('click', async () => {
                try {
                    await HandoverArchiveModule.generateArchive();
                } catch(e) {
                    console.error("Handover Error:", e);
                    alert("Error packing archive. Please check console.");
                }
            });
        }
    },

    generateArchive: async () => {
        if (typeof JSZip === 'undefined') {
            alert("JSZip library not loaded yet.");
            return;
        }

        const jobNo = window.App?.getState()?.currentJobNo;
        if (!jobNo) {
            alert("Please select a project to archive.");
            return;
        }

        const btn = document.getElementById('generate-handover-archive-btn');
        const origText = btn.innerText;
        btn.innerText = 'Packaging Archive... Please Wait...';
        btn.disabled = true;

        const zip = new JSZip();
        
        // Ensure data retrieval
        const siteData = await window.DB.getSiteData(jobNo);
        const project = await window.DB.getProject(jobNo);
        const files = await window.DB.getFiles(jobNo, 'site');

        const doRfi = document.getElementById('archive-cat-rfi').checked;
        const doDrawings = document.getElementById('archive-cat-drawings').checked;
        const doSnags = document.getElementById('archive-cat-snags').checked;
        const doVendors = document.getElementById('archive-cat-vendors').checked;
        const doPhotos = document.getElementById('archive-cat-photos').checked;
        const doDocs = document.getElementById('archive-cat-docs').checked;

        // 1. Setup Data Folder JSON
        const dataFolder = zip.folder("Project_Data");
        
        const exportJSON = {
             Project_Details: project || {},
             Site_Data: {
                  ...siteData,
                  budgetUpdates: doDocs ? siteData.budgetUpdates : [], // filter
             }
        };
        dataFolder.file("project_export.json", JSON.stringify(exportJSON, null, 2));

        // 2. Add Vendor List
        if (doVendors && siteData.selectedVendors) {
            const vendorFolder = zip.folder("Vendors");
            const vendorList = siteData.selectedVendors.map(v => 
                 `Item: ${v.item}\nManufacturer: ${v.manufacturer}\nSupplier: ${v.supplier}\nContact: ${v.contact}`
            ).join('\n\n---\n\n');
            vendorFolder.file("Approved_Vendors.txt", vendorList || "No vendor data.");
        }

        // 3. Add Snag Lists
        if (doSnags && siteData.snags) {
             const snagFolder = zip.folder("Snags");
             const snagList = siteData.snags.map(s =>
                  `Item: ${s.item}\nLocation: ${s.location}\nAssigned To: ${s.assignedTo}\nDate: ${s.date}\nStatus: ${s.status}`
             ).join('\n\n---\n\n');
             snagFolder.file("Snag_List_Archive.txt", snagList || "No snags logged.");
        }

        // 4. Add RFIs & Materials as text/markdown for now since PDF stream is complex
        if (doRfi) {
             const approvalFolder = zip.folder("Approvals");
             
             let rfiStr = "RFI LOG:\n\n";
             if (siteData.rfiLog) {
                  siteData.rfiLog.forEach(r => {
                      rfiStr += `[${r.ref}] ${r.subject} - ${r.status}\nDesc: ${r.desc}\nResponse: ${r.response || 'N/A'}\n\n`;
                  });
             }
             approvalFolder.file("RFI_Log.txt", rfiStr);

             let matStr = "MATERIAL SUBMITTAL LOG:\n\n";
             if (siteData.materialLog) {
                  siteData.materialLog.forEach(m => {
                      matStr += `[${m.ref}] ${m.item} - ${m.status}\nVendor: ${m.supplier}\n`;
                  });
             }
             approvalFolder.file("Material_Submittals.txt", matStr);
        }

        // Helper to grab base64 data and append to zip
        const processFiles = (folderName, typeFilter) => {
             const folder = zip.folder(folderName);
             const targetFiles = files.filter(f => typeFilter(f));
             
             targetFiles.forEach(f => {
                  if (f.dataUrl && f.dataUrl.includes(',')) {
                      // format is 'data:image/png;base64,...'
                      const base64Data = f.dataUrl.split(',')[1];
                      // Use filename if provided, else generate
                      let fName = f.name || `file_${f.id || Math.random()}.bin`;
                      folder.file(fName, base64Data, {base64: true});
                  }
             });
        };

        // 5. Pack Photos
        if (doPhotos) {
             processFiles("Photos", f => f.type === 'photo');
        }

        // 6. Pack Docs & Drawings
        if (doDocs || doDrawings) {
             processFiles("Documents", f => f.type === 'document');
        }

        // 7. Master Documents (if selected)
        if (doDrawings) {
             const masterDocs = await window.DB.getFiles(jobNo, 'master');
             if (masterDocs && masterDocs.length > 0) {
                 const masterFolder = zip.folder("Master_Tender_Docs");
                 masterDocs.forEach(f => {
                     if (f.dataUrl && f.dataUrl.includes(',')) {
                         const base64Data = f.dataUrl.split(',')[1];
                         masterFolder.file(f.name, base64Data, {base64: true});
                     }
                 });
             }
        }

        // Finally Generate Zip and trigger download
        zip.generateAsync({type:"blob"}).then(function(content) {
            const tempLink = document.createElement('a');
            tempLink.href = URL.createObjectURL(content);
            tempLink.download = `${project.jobNo || jobNo}_Handover_Archive.zip`;
            document.body.appendChild(tempLink);
            tempLink.click();
            document.body.removeChild(tempLink);
            
            btn.innerText = origText;
            btn.disabled = false;
        }).catch(err => {
            console.error(err);
            alert("Error generating zip");
            btn.innerText = origText;
            btn.disabled = false;
        });
    }
};
