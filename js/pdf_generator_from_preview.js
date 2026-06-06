/**
 * @module PDFGeneratorFromPreview
 * Professional PDF Generation with:
 * 1. Image Scaling: Reflows HTML with a safety buffer to prevent right-side trimming.
 * 2. Smart Splitting: Searches for white gutters between lines of text.
 * 3. Overlap Calculation: If no gutter is found, repeats 25px of content on the next page.
 */
window.PDFGeneratorFromPreview = (() => {

    const isRowEmpty = (data, width) => {
        for (let x = 0; x < width; x++) {
            const pixelIndex = x * 4;
            // Sensitivity threshold (252 = nearly pure white)
            if (data[pixelIndex] < 252 || data[pixelIndex + 1] < 252 || data[pixelIndex + 2] < 252) {
                return false;
            }
        }
        return true;
    };

    const generate = async ({ previewId, sourceElement: passedElement, projectJobNo, pageSize = 'a4_portrait', fileName: customFileName, watermarkData }) => {
        const { jsPDF } = window.jspdf;
        const sourceElement = passedElement || document.getElementById(previewId);
        if (!sourceElement) return;

        alert('Optimizing PDF layout and calculating overlaps... Please wait.');

        let injectedStyle = null;

        try {
            const [format, orientation] = pageSize.toLowerCase().split('_');
            const doc = new jsPDF({
                orientation: orientation === 'landscape' ? 'l' : 'p',
                unit: 'mm',
                format: format
            });

            const PAGE_WIDTH = doc.internal.pageSize.getWidth();
            const PAGE_HEIGHT = doc.internal.pageSize.getHeight();

            // 1. MARGINS & SCALING (Safety Buffer to prevent right-side trimming)
            const margins = { top: 45, bottom: 35, left: 15, right: 15 };
            const safetyBuffer = 1.1; // Use 98% of width to ensure text doesn't touch the edge
            const CONTENT_WIDTH = PAGE_WIDTH - margins.left - margins.right;
            const IDEAL_CONTENT_HEIGHT_MM = PAGE_HEIGHT - margins.top - margins.bottom;
            const mmToPx = 3.7795; 

            const originalStyles = {
                width: sourceElement.style.width,
                maxWidth: sourceElement.style.maxWidth,
                height: sourceElement.style.height,
                overflow: sourceElement.style.overflow
            };

            injectedStyle = document.createElement('style');
            injectedStyle.innerHTML = `
                .pdf-export-mode .preview-header-image, 
                .pdf-export-mode .preview-footer,
                .pdf-export-mode .tab-controls,
                .pdf-export-mode .zoom-controls,
                .pdf-export-mode .pdf-exclude { display: none !important; }
                .pdf-export-mode { background: white !important; box-shadow: none !important; border: none !important; padding: 0 !important; margin: 0 !important; }
                .pdf-export-mode * { box-sizing: border-box !important; }
                ::-webkit-scrollbar { display: none; }
            `;
            document.head.appendChild(injectedStyle);
            sourceElement.classList.add('pdf-export-mode');

            // Reflow width calculation
            const captureWidthPx = Math.floor(CONTENT_WIDTH * mmToPx * safetyBuffer);
            sourceElement.style.setProperty('width', captureWidthPx + 'px', 'important');
            sourceElement.style.setProperty('max-width', captureWidthPx + 'px', 'important');
            sourceElement.style.setProperty('height', 'auto', 'important');
            sourceElement.style.setProperty('overflow', 'visible', 'important');

            await new Promise(r => setTimeout(r, 600)); 

            // 2. HIGH-RES CAPTURE
            const CAPTURE_SCALE = 2; 
            const masterCanvas = await html2canvas(sourceElement, {
                scale: CAPTURE_SCALE,
                useCORS: true,
                backgroundColor: '#ffffff',
                width: captureWidthPx,
                windowWidth: captureWidthPx
            });

            sourceElement.classList.remove('pdf-export-mode');
            Object.assign(sourceElement.style, originalStyles);
            if (injectedStyle) injectedStyle.remove();

            // 3. SMART SPLITTING & OVERLAP CALCULATION
            const ctx = masterCanvas.getContext('2d');
            const totalH = masterCanvas.height;
            const pxScale = masterCanvas.width / captureWidthPx;
            const targetSliceH_px = Math.floor(IDEAL_CONTENT_HEIGHT_MM * mmToPx * pxScale);
            
            // Overlap settings (approx 20px / 5mm overlap if no white space found)
            const overlapAmountPx = Math.floor(20 * pxScale); 

            let currentY = 0;
            let pageIdx = 0;

            while (currentY < totalH) {
                if (pageIdx > 0) doc.addPage();

                let sliceHeight = Math.min(targetSliceH_px, totalH - currentY);
                let moveForwardBy = sliceHeight;

                // Attempt to find white space to avoid overlap entirely
                if (currentY + sliceHeight < totalH) {
                    const searchRange = Math.floor(40 * pxScale); // Search range for gutter
                    let foundGutter = false;

                    for (let yOffset = 0; yOffset < searchRange; yOffset++) {
                        const testY = Math.floor(currentY + sliceHeight - yOffset);
                        const rowData = ctx.getImageData(0, testY, masterCanvas.width, 1).data;
                        
                        if (isRowEmpty(rowData, masterCanvas.width)) {
                            sliceHeight -= yOffset;
                            moveForwardBy = sliceHeight;
                            foundGutter = true;
                            break;
                        }
                    }

                    // FALLBACK: If no gutter is found, apply Overlap
                    if (!foundGutter) {
                        // Keep the full sliceHeight for this page
                        // But on the NEXT page, start a bit earlier to repeat content
                        moveForwardBy = sliceHeight - overlapAmountPx;
                    }
                }

                const pageCanvas = document.createElement('canvas');
                pageCanvas.width = masterCanvas.width;
                pageCanvas.height = sliceHeight;
                pageCanvas.getContext('2d').drawImage(
                    masterCanvas, 0, currentY, masterCanvas.width, sliceHeight, 0, 0, masterCanvas.width, sliceHeight
                );

                const imgData = pageCanvas.toDataURL('image/jpeg', 0.98);
                const mmH = sliceHeight / pxScale / mmToPx;

                // Center logic for safety buffer
                const horizontalOffset = (CONTENT_WIDTH - (CONTENT_WIDTH * safetyBuffer)) / 2;

                doc.addImage(
                    imgData, 'JPEG', 
                    margins.left + horizontalOffset, 
                    margins.top, 
                    CONTENT_WIDTH * safetyBuffer, 
                    mmH, 
                    undefined, 'FAST'
                );

                currentY += moveForwardBy;
                pageIdx++;
            }

            // 4. BRANDING OVERLAY
            const totalPages = doc.internal.getNumberOfPages();
            const logo = (typeof LOGO_BASE64 !== 'undefined') ? LOGO_BASE64 : null;
            const watermark = (typeof WM_BASE64 !== 'undefined') ? WM_BASE64 : null;

            for (let i = 1; i <= totalPages; i++) {
                doc.setPage(i);

                if (watermark) {
                    doc.saveGraphicsState();
                    doc.setGState(new doc.GState({ opacity: 0.08 }));
                    const wmSize = PAGE_WIDTH * 0.7;
                    doc.addImage(watermark, 'PNG', (PAGE_WIDTH - wmSize)/2, (PAGE_HEIGHT - wmSize)/2, wmSize, wmSize);
                    doc.restoreGraphicsState();
                }

                if (logo) {
                    const hW = PAGE_WIDTH - margins.left - margins.right;
                    doc.addImage(logo, 'PNG', margins.left, 10, hW, hW * 0.13);
                }

                doc.setFontSize(8);
                doc.setTextColor(110);
                doc.text("P.O. BOX 341763, DUBAI, U.A.E. Tel. 04262336, E-mail: projects@immersive.ae", PAGE_WIDTH/2, PAGE_HEIGHT - 12, { align: 'center' });
                doc.text("Website: www.immersiveec.ae", PAGE_WIDTH/2, PAGE_HEIGHT - 8, { align: 'center' });
                doc.text(`Page ${i} of ${totalPages}`, PAGE_WIDTH - margins.right, PAGE_HEIGHT - 10, { align: 'right' });
            }

            doc.save(`${(customFileName || projectJobNo || 'document')}.pdf`);

        } catch (error) {
            console.error("PDF Smart Generation Error:", error);
        }
    };

    return { generate };
})();