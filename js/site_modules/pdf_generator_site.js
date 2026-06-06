/* START OF FILE js/pdf_generator.js */

// Configure PDF.js worker
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js';
}

/**
 * @module PDFGenerator
 * Accessible globally via window.PDFGenerator
 */
window.PDFGenerator = (() => {

    /**
     * The primary PDF generation function.
     */
    const generate = async ({ previewId, sourceElement: passedElement, projectJobNo, pageSize = 'a4_portrait', fileName: customFileName, watermarkData }) => {
        if (!previewId && !passedElement) {
            console.error("PDF Generation Error: 'previewId' or 'sourceElement' is missing.");
            alert("Could not generate PDF: No content source was specified.");
            return;
        }

        const { jsPDF } = window.jspdf;
        const sourceElement = passedElement || document.getElementById(previewId);

        let logoElementToHide = null;
        let footerElementToHide = null;
        let controlsToHide = [];

        if (!sourceElement) {
            console.error(`PDF generation error: Source element could not be found.`);
            alert(`Could not find content to generate PDF. Check console for details.`);
            return;
        }

        alert('Generating PDF... This may take a moment.');

        try {
            // Hide existing visual headers/footers in the HTML to replace with clean PDF ones
            const logoElements = sourceElement.querySelectorAll('.preview-header-image');
            const footerElements = sourceElement.querySelectorAll('.preview-footer');
            logoElements.forEach(el => el.style.display = 'none');
            footerElements.forEach(el => el.style.display = 'none');
            
            // Keep references to restore later if needed (though we usually just re-render)
            logoElementToHide = logoElements[0]; 
            footerElementToHide = footerElements[0];
            
            // NEW: Hide common UI controls in individual tabs
            controlsToHide = Array.from(sourceElement.querySelectorAll('.tab-controls, .form-btn, .modal-footer, input[type="file"], .search-input'));
            controlsToHide.forEach(el => el.style.display = 'none');

            // Parse page size
            const [format, orientation] = pageSize.toLowerCase().split('_');

            // Detect schedule early so we can force A3 landscape
            const isSchedule = previewId === 'villa-schedule-preview';
            const targetFormat = isSchedule ? 'a3' : format;
            const targetOrientation = isSchedule ? 'l' : (orientation === 'landscape' ? 'l' : 'p');

            // Create jsPDF instance (A3 landscape for schedule)
            const doc = new jsPDF({
                orientation: targetOrientation,
                unit: 'mm',
                format: targetFormat
            });

            const PAGE_WIDTH = doc.internal.pageSize.getWidth();
            const PAGE_HEIGHT = doc.internal.pageSize.getHeight();
            
            // Priority 1: Take margins from Live UI (Tools Tab) if available
            // Priority 2: Take from DB
            // Priority 3: Defaults
            let projectMargins = { top: 22, bottom: 20, left: 10, right: 15 };
            
            if (window.App && App.ProjectTabs && App.ProjectTabs.Tools && typeof App.ProjectTabs.Tools.getTabData === 'function') {
                const uiMargins = App.ProjectTabs.Tools.getTabData().pdfMargins;
                if (uiMargins) projectMargins = uiMargins;
            } else {
                const jobNoForMargins = projectJobNo || window.AppState?.currentJobNo;
                const project = jobNoForMargins ? await window.DB.getProject(jobNoForMargins) : null;
                if (project && project.pdfMargins) projectMargins = project.pdfMargins;
            }

            let TOP_MARGIN = projectMargins.top;
            const jobNoForConfig = projectJobNo || window.AppState?.currentJobNo;
            const hConfig = (window.ToolsModule && jobNoForConfig) ? window.ToolsModule.getHeaderConfig(jobNoForConfig) : null;
            if (hConfig) {
                TOP_MARGIN = Math.max(TOP_MARGIN, 42); 
            }
            const BOTTOM_MARGIN = projectMargins.bottom;
            let LEFT_MARGIN = projectMargins.left;
            let RIGHT_MARGIN = projectMargins.right;

            // Smaller side margins for landscape schedules to maximize content area
            if (isSchedule) {
                LEFT_MARGIN = 1;
                RIGHT_MARGIN = 1;
                TOP_MARGIN = 60;
            }

            // Determine content width for scaling
            const CONTENT_WIDTH = PAGE_WIDTH - LEFT_MARGIN - RIGHT_MARGIN;

            // Watermark setup
            const watermarkGState = new doc.GState({ opacity: 0.08 });
            const textWatermarkGState = new doc.GState({ opacity: 0.05 });
            const normalGState = new doc.GState({ opacity: 1.0 });

            // Ensure constants exist (loaded from constants.js/logo_base64.js)
            const wmImg = (typeof WM_BASE64 !== 'undefined') ? WM_BASE64 : (window.WM_BASE64 || '');
            const logoImg = (typeof LOGO_BASE64 !== 'undefined') ? LOGO_BASE64 : (window.LOGO_BASE64 || '');
            const paidimg = (typeof PAID_BASE64 !== 'undefined') ? PAID_BASE64 : (window.PAID_BASE64 || '');
            const signImg = (typeof SIGN_BASE64 !== 'undefined') ? SIGN_BASE64 : (window.SIGN_BASE64 || '');
            const stampImg = (typeof STAMP_BASE64 !== 'undefined') ? STAMP_BASE64 : (window.STAMP_BASE64 || '');
            const addHeaderFooterWatermark = () => {
                const pageCount = doc.internal.getNumberOfPages();

                let watermarkTexts = [];
                if (typeof watermarkData === 'string' && watermarkData) {
                    watermarkTexts = [watermarkData];
                } else if (Array.isArray(watermarkData) && watermarkData.length > 0) {
                    watermarkTexts = watermarkData;
                }

                // Fetch Header Config
                const jobNo = projectJobNo || window.AppState?.currentJobNo;
                const hConfig = (window.ToolsModule && jobNo) ? window.ToolsModule.getHeaderConfig(jobNo) : null;

                for (let i = 1; i <= pageCount; i++) {
                    doc.setPage(i);

                    // 1. Image Watermark (Center Logo)
                    if (wmImg) {
                        doc.setGState(watermarkGState);
                        const wmScale = targetFormat === 'a3' ? 0.5 : 1;
                        const watermarkImgWidth = (PAGE_WIDTH - 40) * wmScale;
                        const watermarkImgHeight = watermarkImgWidth * 1; // Square aspect
                        doc.addImage(wmImg, 'PNG', (PAGE_WIDTH - watermarkImgWidth) / 2, (PAGE_HEIGHT - watermarkImgHeight) / 2, watermarkImgWidth, watermarkImgHeight);
                        doc.setGState(normalGState);
                    }

                    // 2. Text Grid Watermark
                    if (watermarkTexts.length > 0) {
                        doc.saveGraphicsState();
                        doc.setGState(textWatermarkGState);
                        doc.setFont('helvetica', 'bold');
                        doc.setFontSize(targetFormat === 'a3' ? 42 : 32);
                        doc.setTextColor(150, 150, 150);
                        let textIndex = 0;
                        for (let y = 20; y < PAGE_HEIGHT; y += 80) {
                            for (let x = 20; x < PAGE_WIDTH; x += 120) {
                                const currentWatermark = watermarkTexts[textIndex % watermarkTexts.length];
                                doc.text(currentWatermark, x, y, { angle: -45, align: 'center' });
                                textIndex++;
                            }
                        }
                        doc.restoreGraphicsState();
                    }

                    // 2b. Paid Stamp, Signature, Stamp (Existing logic kept)
                    const isPaidDoc = sourceElement.dataset.isPaid === 'true' || sourceElement.querySelector('.document-preview')?.dataset?.isPaid === 'true';
                    if (isPaidDoc && paidimg) {
                        doc.saveGraphicsState();
                        const pGState = new doc.GState({ opacity: 0.6 });
                        doc.setGState(pGState);
                        const stampX = (PAGE_WIDTH - 60) / 2;
                        const stampY = PAGE_HEIGHT * 0.35;
                        doc.addImage(paidimg, 'PNG', stampX, stampY, 60, 25, undefined, 'FAST', -15);
                        doc.restoreGraphicsState();
                    }

                    const isSigned = sourceElement.dataset.isSigned === 'true' || sourceElement.querySelector('.document-preview')?.dataset?.isSigned === 'true';
                    const isStamped = sourceElement.dataset.isStamped === 'true' || sourceElement.querySelector('.document-preview')?.dataset?.isStamped === 'true';
                    if (isSigned && signImg) {
                        doc.saveGraphicsState();
                        doc.setGState(new doc.GState({ opacity: 1.0 }));
                        doc.addImage(signImg, 'PNG', PAGE_WIDTH - RIGHT_MARGIN - 50, PAGE_HEIGHT - 60, 40, 20);
                        doc.restoreGraphicsState();
                    }
                    if (isStamped && stampImg) {
                        doc.saveGraphicsState();
                        doc.setGState(new doc.GState({ opacity: 0.8 }));
                        doc.addImage(stampImg, 'PNG', PAGE_WIDTH - RIGHT_MARGIN - 50, PAGE_HEIGHT - 65, 45, 20);
                        doc.restoreGraphicsState();
                    }

                    // 3. DYNAMIC HEADER LOGIC
                    if (hConfig) {
                        doc.setGState(normalGState);
                        
                        // Determine which entities to show
                        let entitiesToShow = [];
                        if (hConfig.includeClient) entitiesToShow.push('client');
                        if (hConfig.includeConsultant) entitiesToShow.push('consultant');
                        if (hConfig.includeContractor) entitiesToShow.push('contractor');

                        // Perspective Order (P2 swaps order, but only if usePerspective is enabled)
                        if (hConfig.usePerspective !== false && hConfig.perspective === '2') {
                            entitiesToShow.reverse();
                        }

                        const count = entitiesToShow.length;
                        if (count > 0) {
                            const availWidth = PAGE_WIDTH - LEFT_MARGIN - RIGHT_MARGIN;
                            const colWidth = availWidth / count;
                            let startY = 8;
                            const textLineHeight = 3.5;

                            entitiesToShow.forEach((ent, idx) => {
                                const xOffset = LEFT_MARGIN + (idx * colWidth);
                                let currentY = startY;

                                // Logo
                                const logo = hConfig[`${ent}Logo`];
                                if (logo) {
                                    const logoW = 35;
                                    const logoH = 12;
                                    try {
                                        doc.addImage(logo, 'PNG', xOffset + (colWidth - logoW) / 2, currentY, logoW, logoH);
                                    } catch (e) {
                                        console.warn(`Could not add ${ent} logo to PDF:`, e);
                                    }
                                    currentY += logoH + 2;
                                }

                                // Details
                                doc.setFontSize(8);
                                doc.setFont('helvetica', 'bold');
                                const name = hConfig[`${ent}Name`];
                                if (name) {
                                    doc.text(name, xOffset + colWidth / 2, currentY, { align: 'center', maxWidth: colWidth - 5 });
                                    currentY += textLineHeight + 0.5;
                                }
                                
                                doc.setFont('helvetica', 'normal');
                                doc.setFontSize(6.5);
                                doc.setTextColor(80, 80, 80);
                                ['Addr', 'Contact', 'Phone'].forEach(key => {
                                    const val = hConfig[`${ent}${key}`];
                                    if (val) {
                                        doc.text(val, xOffset + colWidth / 2, currentY, { align: 'center', maxWidth: colWidth - 5 });
                                        currentY += textLineHeight;
                                    }
                                });
                                doc.setTextColor(0, 0, 0);

                                // Divider line (Pipe) between columns
                                if (idx < count - 1) {
                                    doc.setDrawColor(220, 220, 220);
                                    doc.setLineWidth(0.2);
                                    doc.line(xOffset + colWidth, startY, xOffset + colWidth, 35);
                                }
                            });
                        }

                        // Draw a subtle line under the entire header
                        doc.setDrawColor(200, 200, 200);
                        doc.setLineWidth(0.3);
                        doc.line(LEFT_MARGIN, 38, PAGE_WIDTH - RIGHT_MARGIN, 38);
                    } else if (logoImg) {
                        // Legacy Fallback Header
                        doc.setGState(normalGState);
                        const headerImgWidth = PAGE_WIDTH - LEFT_MARGIN - RIGHT_MARGIN;
                        const headerImgHeight = headerImgWidth * (20.00 / 150.0);
                        doc.addImage(logoImg, 'PNG', LEFT_MARGIN, 8, headerImgWidth, headerImgHeight);
                    }

                    // 4. Page Number
                    doc.setFontSize(9);
                    doc.setTextColor(150, 150, 150);
                    doc.text(`Page ${i} of ${pageCount}`, PAGE_WIDTH - RIGHT_MARGIN - 10, PAGE_HEIGHT - 10);
                    doc.setTextColor(0, 0, 0);

                    // 5. Footer Text
                    doc.setFontSize(8);
                    doc.setTextColor(100, 100, 100);
                    const footerText1 = hConfig?.perspective === '2' ? "PROMOTING CONSTRUCTION EXCELLENCE & PROFESSIONAL MANAGEMENT" : "P.O. BOX 341763, DUBAI, U.A.E. Tel. 04262336, E-mail: projects@immersive.ae";
                    const footerText2 = hConfig?.perspective === '2' ? "Professional Construction Management Services | www.immersiveec.ae" : "Website: www.immersiveec.ae";
                    doc.text(footerText1, PAGE_WIDTH / 2, PAGE_HEIGHT - 13, { align: 'center' });
                    doc.text(footerText2, PAGE_WIDTH / 2, PAGE_HEIGHT - 9, { align: 'center' });
                }
            };

            if (isSchedule) {
                // ── SCHEDULE: Build a fresh flat grid from live DOM data ──────────────
                // The original layout uses position:absolute SVG + sticky task-info which
                // html2canvas cannot capture together. We build a clean flat structure instead.

                const TASK_COL_W = 280;
                const ROW_H = 32;
                const HEADER_H = 55;
                const BG_EVEN = '#ffffff';
                const BG_ODD = '#fafafa';

                // ── A. Read task names from live .task-info cells ─────────────────────
                const liveTaskInfos = Array.from(sourceElement.querySelectorAll('.task-info'));
                const taskLabels = liveTaskInfos.map((el, i) => ({
                    text: el.textContent.trim(),
                    bg: i % 2 === 0 ? BG_EVEN : BG_ODD
                }));

                // ── B. Convert HEADER SVG to data URL ────────────────────────────────
                const headerSvgEl = sourceElement.querySelector('.gantt-timeline svg');
                const bodySvgEl = sourceElement.querySelector('.gantt-body > svg');

                if (!headerSvgEl || !bodySvgEl) {
                    alert('Gantt SVG elements not found. Please load the Schedule tab first.');
                    return;
                }

                const svgToDataUrl = (svg) => {
                    const clone = svg.cloneNode(true);
                    clone.querySelectorAll('*').forEach(el => {
                        const s = el.getAttribute('style');
                        if (s) el.setAttribute('style', s.replace(/var\(--[^)]+\)/g, '#000').replace(/!important/g, ''));
                    });
                    const xml = new XMLSerializer().serializeToString(clone);
                    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(xml)))}`;
                };

                const headerW = headerSvgEl.clientWidth || parseInt(headerSvgEl.getAttribute('width') || '2266');
                const headerH = HEADER_H;
                //const headerH = 300;
                const bodyW = bodySvgEl.clientWidth || parseInt(bodySvgEl.getAttribute('width') || '2266');
                const bodyH = bodySvgEl.clientHeight || parseInt(bodySvgEl.getAttribute('height') || String(taskLabels.length * ROW_H));

                const headerDataUrl = svgToDataUrl(headerSvgEl);
                const bodyDataUrl = svgToDataUrl(bodySvgEl);

                // ── C. Build fresh flat container ─────────────────────────────────────
                // Read the controls bar height from live DOM
                const schedulePreview1 = document.getElementById('villa-schedule-preview1');
                const controlsBarEl = schedulePreview1 ? schedulePreview1.querySelector(':scope > div:first-child') : null;
                const controlsH = controlsBarEl ? controlsBarEl.offsetHeight : 0;

                const totalW = TASK_COL_W + Math.max(headerW, bodyW);
                const totalH = controlsH + HEADER_H + bodyH;

                const container = document.createElement('div');
                container.style.cssText = `
                    position: absolute;
                    top: -99999px;
                    left: 0;
                    width: ${totalW}px;
                    background: #ffffff;
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                `;

                // ── C0. Title row ─────────────────────────────────────────────────────
                const h1El = sourceElement.querySelector('h1');
                if (h1El) {
                    const titleDiv = document.createElement('div');
                    titleDiv.style.cssText = `
                        width: 100%;
                        padding: 12px 16px 8px 16px;
                        font-size: 22px;
                        font-weight: bold;
                        color: #1a1a2e;
                        border-bottom: 2px solid #ccc;
                        margin-bottom: 4px;
                        box-sizing: border-box;
                        letter-spacing: 0.5px;
                    `;
                    titleDiv.textContent = h1El.textContent.trim();
                    container.appendChild(titleDiv);
                }

                // ── C0b. Zoom controls bar ────────────────────────────────────────────
                if (controlsBarEl) {
                    const controlsClone = document.createElement('div');
                    controlsClone.style.cssText = `
                        width: 100%;
                        padding: 8px 10px;
                        border-bottom: 1px solid #ccc;
                        background: #f5f5f5;
                        box-sizing: border-box;
                        display: flex;
                        flex-wrap: wrap;
                        gap: 4px;
                        min-height: ${controlsH}px;
                    `;
                    // Clone each button
                    Array.from(controlsBarEl.querySelectorAll('button')).forEach(btn => {
                        const b = document.createElement('button');
                        b.textContent = btn.textContent.trim();
                        const isActive = btn.classList.contains('active');
                        b.style.cssText = `
                            padding: 4px 10px;
                            border: 1px solid #ccc;
                            border-radius: 4px;
                            cursor: default;
                            font-size: 12px;
                            background: ${isActive ? '#4363d8' : '#eee'};
                            color: ${isActive ? '#fff' : '#333'};
                            font-weight: ${isActive ? 'bold' : 'normal'};
                        `;
                        controlsClone.appendChild(b);
                    });
                    container.appendChild(controlsClone);
                }

                const headerRow = document.createElement('div');
                headerRow.style.cssText = `
                    display: flex;
                    height: ${HEADER_H}px;
                    border-bottom: 2px solid #999;
                    background: #f8f9fa;
                    width: ${totalW}px;
                `;

                const headerLabel = document.createElement('div');
                headerLabel.style.cssText = `
                    width: ${TASK_COL_W}px;
                    flex-shrink: 0;
                    padding: 0 10px;
                    display: flex;
                    align-items: center;
                    font-weight: bold;
                    font-size: 12px;
                    border-right: 2px solid #ccc;
                    background: #f8f9fa;
                    box-sizing: border-box;
                `;
                headerLabel.textContent = 'Task (duration)';

                const headerImgWrap = document.createElement('div');
                headerImgWrap.style.cssText = `width:${headerW}px; height:${HEADER_H}px; flex-shrink:0; overflow:hidden;`;
                const headerImg = new Image(headerW, HEADER_H);
                headerImg.style.cssText = `display:block; width:${headerW}px; height:${HEADER_H}px;`;
                headerImg.src = headerDataUrl;
                headerImgWrap.appendChild(headerImg);

                headerRow.appendChild(headerLabel);
                headerRow.appendChild(headerImgWrap);
                container.appendChild(headerRow);

                // ── C2. Body area (task rows on left + SVG on right) ─────────────────
                const bodyArea = document.createElement('div');
                bodyArea.style.cssText = `
                    position: relative;
                    width: ${totalW}px;
                    height: ${bodyH}px;
                `;

                // Body SVG image (right side, position absolute so it lines up with rows)
                const bodyImgWrap = document.createElement('div');
                bodyImgWrap.style.cssText = `
                    position: absolute;
                    left: ${TASK_COL_W}px;
                    top: 0;
                    width: ${bodyW}px;
                    height: ${bodyH}px;
                    overflow: visible;
                `;
                const bodyImg = new Image(bodyW, bodyH);
                bodyImg.style.cssText = `display:block; width:${bodyW}px; height:${bodyH}px;`;
                bodyImg.src = bodyDataUrl;
                bodyImgWrap.appendChild(bodyImg);
                bodyArea.appendChild(bodyImgWrap);

                // Task name column (left side on top of body SVG)
                const taskCol = document.createElement('div');
                taskCol.style.cssText = `
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: ${TASK_COL_W}px;
                    height: ${bodyH}px;
                    border-right: 2px solid #ccc;
                    background: #fff;
                    box-sizing: border-box;
                `;

                taskLabels.forEach(({ text, bg }) => {
                    const cell = document.createElement('div');
                    cell.style.cssText = `
                        width: ${TASK_COL_W}px;
                        height: ${ROW_H}px;
                        padding: 0 10px;
                        display: flex;
                        align-items: center;
                        font-size: 11px;
                        background: ${bg};
                        border-bottom: 1px solid #f0f0f0;
                        box-sizing: border-box;
                        overflow: hidden;
                        white-space: nowrap;
                    `;
                    cell.textContent = text;
                    taskCol.appendChild(cell);
                });

                bodyArea.appendChild(taskCol);
                container.appendChild(bodyArea);

                document.body.appendChild(container);

                // ── D. Wait for images to load ────────────────────────────────────────
                await Promise.all([headerImg, bodyImg].map(img =>
                    new Promise(res => { if (img.complete) res(); else { img.onload = res; img.onerror = res; } })
                ));
                await new Promise(r => setTimeout(r, 300));

                // ── E. Capture with html2canvas ───────────────────────────────────────
                // Dynamic scaling to prevent "Canvas exceeds max size" error
                let captureScale = 2;
                const MAX_CANVAS_DIM = 14000; // Safe limit for most browsers
                if (totalW * captureScale > MAX_CANVAS_DIM || totalH * captureScale > MAX_CANVAS_DIM) {
                    captureScale = Math.min(MAX_CANVAS_DIM / totalW, MAX_CANVAS_DIM / totalH, 2);
                    console.warn(`PDF Generation: Schedule dimensions (${totalW}x${totalH}) are large. Adjusting capture scale to ${captureScale.toFixed(2)} to avoid canvas overflow.`);
                }

                const canvas = await html2canvas(container, {
                    scale: captureScale,
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    width: totalW,
                    height: totalH,
                    imageTimeout: 35000,
                });

                document.body.removeChild(container);

                // ── F. Embed in A3 landscape PDF ──────────────────────────────────────
                const imgData = canvas.toDataURL('image/jpeg', 0.92);
                const pdfContentW = PAGE_WIDTH - LEFT_MARGIN - RIGHT_MARGIN;
                const pdfContentH = PAGE_HEIGHT - TOP_MARGIN - BOTTOM_MARGIN;
                const scale = Math.min(pdfContentW / totalW, pdfContentH / totalH);
                const pdfImgW = totalW * scale;
                const pdfImgH = totalH * scale;
                doc.addImage(imgData, 'JPEG', LEFT_MARGIN, TOP_MARGIN, pdfImgW, pdfImgH);
                addHeaderFooterWatermark();

                const fileName = (customFileName
                    ? `${customFileName}.pdf`
                    : `${(projectJobNo || 'document').replace(/[\\/]/g, '-')}_${previewId || 'schedule'}.pdf`
                ).replace(/\.pdf\.pdf$/i, '.pdf');
                doc.save(fileName);



            } else {
                const originalStyles = {
                    width: sourceElement.style.width,
                    maxWidth: sourceElement.style.maxWidth,
                    height: sourceElement.style.height,
                    maxHeight: sourceElement.style.maxHeight,
                    overflow: sourceElement.style.overflow,
                    position: sourceElement.style.position
                };

                // 2. Expand Live Element for Capture
                sourceElement.style.setProperty('overflow', 'visible', 'important');
                sourceElement.style.setProperty('height', 'auto', 'important');

                // Expand all nested containers & Normalize Formatting
                const elementsToRestore = []; // This array will be used for restoration
                const allDescendants = sourceElement.querySelectorAll('*');

                // 2a. Force expansion, neutralize sticky/z-index, and FIX WORD WRAPPING
                allDescendants.forEach(el => {
                    const style = window.getComputedStyle(el);
                    const restoreItem = { el: el, styles: {} };

                    // Force uniform font family to prevent baseline divergence between fonts
                    restoreItem.styles.fontFamily = el.style.fontFamily;
                    el.style.setProperty('font-family', "'Inter', sans-serif", 'important');

                    // 1. NEUTRALIZE OVERFLOW & FIXED WIDTHS
                    if (style.overflow === 'hidden' || style.overflow === 'auto' || style.overflow === 'scroll' || el.scrollWidth > el.clientWidth || style.position === 'sticky') {
                        restoreItem.styles.overflow = el.style.overflow;
                        restoreItem.styles.width = el.style.width;
                        restoreItem.styles.maxWidth = el.style.maxWidth;
                        restoreItem.styles.minWidth = el.style.minWidth;
                        restoreItem.styles.position = el.style.position;
                        restoreItem.styles.zIndex = el.style.zIndex;

                        el.style.setProperty('overflow', 'visible', 'important');
                        el.style.setProperty('width', 'auto', 'important');
                        el.style.setProperty('max-width', '100%', 'important');
                        el.style.setProperty('min-width', '0px', 'important');
                        el.style.setProperty('position', style.position === 'sticky' ? 'relative' : style.position, 'important');
                        el.style.setProperty('z-index', 'auto', 'important');
                    }

                    // 2. ENSURE PROPER WORD WRAPPING (no mid-word breaks)
                    if (el.childNodes.length > 0) {
                        restoreItem.styles.wordBreak = el.style.wordBreak;
                        restoreItem.styles.overflowWrap = el.style.overflowWrap;
                        restoreItem.styles.whiteSpace = el.style.whiteSpace;
                        
                        // Use 'normal' to avoid cutting words mid-character.
                        // overflow-wrap: break-word will handle truly long URLs/strings.
                        el.style.setProperty('word-break', 'normal', 'important');
                        el.style.setProperty('overflow-wrap', 'break-word', 'important');
                        if (style.whiteSpace === 'nowrap') {
                            el.style.setProperty('white-space', 'pre-wrap', 'important');
                        }
                    }

                    // 2b. GLOBAL LINE-HEIGHT for all text-bearing containers
                    // Exclude STRONG/B — they get line-height:inherit in section 5 to avoid baseline shift.
                    const textTags = ['DIV', 'SPAN', 'TD', 'TH', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'LABEL'];
                    if (textTags.includes(el.tagName)) {
                        const currentLH = parseFloat(style.lineHeight);
                        const fontSize = parseFloat(style.fontSize) || 16;
                        // currentLH is in px; convert to ratio. Override only if ratio < 1.4 or 'normal'.
                        const lineHeightRatio = currentLH / fontSize;
                        if (style.lineHeight === 'normal' || isNaN(currentLH) || lineHeightRatio < 1.4) {
                            restoreItem.styles.lineHeight = el.style.lineHeight;
                            el.style.setProperty('line-height', '1.6', 'important');
                        }
                    }

                    // 3. NORMALIZE TABLES
                    if (el.tagName === 'TABLE') {
                        restoreItem.styles.tableLayout = el.style.tableLayout;
                        restoreItem.styles.width = el.style.width;
                        el.style.setProperty('table-layout', 'auto', 'important');
                        el.style.setProperty('width', '100%', 'important');
                    }

                    // 4. LIST ALIGNMENT & SPACING
                    if (el.tagName === 'UL' || el.tagName === 'OL') {
                        restoreItem.styles.listStylePosition = el.style.listStylePosition;
                        restoreItem.styles.listStyleType = el.style.listStyleType;
                        restoreItem.styles.lineHeight = el.style.lineHeight;
                        restoreItem.styles.paddingLeft = el.style.paddingLeft;
                        restoreItem.styles.marginLeft = el.style.marginLeft;
                        restoreItem.styles.marginTop = el.style.marginTop;
                        restoreItem.styles.marginBottom = el.style.marginBottom;

                        el.style.setProperty('list-style-position', 'outside', 'important');
                        // Preserve disc for UL, decimal for OL
                        if (el.tagName === 'UL') el.style.setProperty('list-style-type', 'disc', 'important');
                        else el.style.setProperty('list-style-type', 'decimal', 'important');
                        el.style.setProperty('line-height', '1.6', 'important');
                        
                        // FIX: Only set padding-left if not already set (to allow template overrides)
                        if (!el.style.paddingLeft || el.style.paddingLeft === '0px' || el.style.paddingLeft === '0') {
                            el.style.setProperty('padding-left', '2em', 'important');
                        }
                        
                        // FIX: Only set margin-left: 0 if not already set (to allow template overrides)
                        if (!el.style.marginLeft || el.style.marginLeft === '0px' || el.style.marginLeft === '0') {
                            el.style.setProperty('margin-left', '0', 'important');
                        }

                        el.style.setProperty('margin-top', '8px', 'important');
                        el.style.setProperty('margin-bottom', '8px', 'important');
                    }
                    if (el.tagName === 'LI') {
                        restoreItem.styles.display = el.style.display;
                        restoreItem.styles.marginBottom = el.style.marginBottom;
                        restoreItem.styles.paddingLeft = el.style.paddingLeft;
                        restoreItem.styles.lineHeight = el.style.lineHeight;
                        restoreItem.styles.listStyleType = el.style.listStyleType;
                        el.style.setProperty('display', 'list-item', 'important');
                        el.style.setProperty('margin-bottom', '10px', 'important');
                        el.style.setProperty('padding-left', '4px', 'important');
                        el.style.setProperty('line-height', '1.65', 'important');
                        el.style.setProperty('vertical-align', 'top', 'important');
                        // Ensure nested UL/OL inside LI show bullet symbols
                        el.querySelectorAll('ul').forEach(nested => {
                            nested.style.setProperty('list-style-type', 'circle', 'important');
                            nested.style.setProperty('padding-left', '1.5em', 'important');
                        });
                        el.querySelectorAll('ol').forEach(nested => {
                            nested.style.setProperty('list-style-type', 'lower-alpha', 'important');
                            nested.style.setProperty('padding-left', '1.5em', 'important');
                        });
                    }

                    // 5. BOLD INLINE ELEMENTS — Permanent Baseline-Alignment Fix
                    // Forces vertical-align:baseline + display:inline + line-height:inherit on all
                    // bold inline elements so html2canvas does not compute a taller line-box for
                    // bold glyphs, which causes bold and normal text to appear on different baselines.
                    const isBoldInline = (el.tagName === 'STRONG' || el.tagName === 'B') ||
                        (el.tagName === 'SPAN' && (style.fontWeight === 'bold' || parseInt(style.fontWeight, 10) >= 700));
                    if (isBoldInline) {
                        restoreItem.styles.fontWeight = el.style.fontWeight;
                        restoreItem.styles.webkitTextStroke = el.style.webkitTextStroke;
                        
                        el.style.setProperty('font-weight', 'normal', 'important');
                        el.style.setProperty('-webkit-text-stroke', '0.4px currentColor', 'important');
                        
                        restoreItem.styles.verticalAlign = el.style.verticalAlign;
                        restoreItem.styles.display = el.style.display;
                        restoreItem.styles.lineHeight = el.style.lineHeight;

                        el.style.setProperty('vertical-align', 'baseline', 'important');
                        el.style.setProperty('display', 'inline', 'important');
                        el.style.setProperty('line-height', 'inherit', 'important');
                    }
                    if (el.tagName === 'H1' || el.tagName === 'H2' || el.tagName === 'H3' || el.tagName === 'H4') {
                        restoreItem.styles.fontWeight = el.style.fontWeight;
                        restoreItem.styles.marginTop = el.style.marginTop;
                        restoreItem.styles.marginBottom = el.style.marginBottom;
                        el.style.setProperty('font-weight', '700', 'important');
                        el.style.setProperty('margin-top', '14px', 'important');
                        el.style.setProperty('margin-bottom', '6px', 'important');
                    }

                    // 6. PARAGRAPH SPACING
                    if (el.tagName === 'P') {
                        restoreItem.styles.marginTop = el.style.marginTop;
                        restoreItem.styles.marginBottom = el.style.marginBottom;
                        restoreItem.styles.lineHeight = el.style.lineHeight;
                        el.style.setProperty('margin-top', '4px', 'important');
                        el.style.setProperty('margin-bottom', '8px', 'important');
                        el.style.setProperty('line-height', '1.6', 'important');
                    }

                    // 7. SPECIFIC FIX FOR "LEFT PAN" AND "A4 PREVIEW" PAPER
                    if (el.classList && (el.classList.contains('document-preview') || el.classList.contains('a4-paper-preview'))) {
                        restoreItem.styles.paddingLeft = el.style.paddingLeft;
                        restoreItem.styles.paddingRight = el.style.paddingRight;
                        restoreItem.styles.paddingTop = el.style.paddingTop;
                        restoreItem.styles.paddingBottom = el.style.paddingBottom;

                        if (el.classList.contains('a4-paper-preview')) {
                            // Strip visual padding from the UI container so jsPDF pure margins can take over accurately
                            el.style.setProperty('padding', '0px', 'important');
                        } else {
                            const currentPL = parseFloat(style.paddingLeft) || 0;
                            // Add a small 2mm buffer to prevent edge clipping in capture
                            el.style.setProperty('padding-left', (currentPL + 5) + 'px', 'important');
                        }
                    }

                    // 8. HIDE AUTO-PAGE-BREAK BORDERS IN PDF
                    if (el.classList && el.classList.contains('auto-page-break')) {
                        restoreItem.styles.color = el.style.color;
                        restoreItem.styles.borderTop = el.style.borderTop;
                        // hide visually but keep layout behavior
                        el.style.setProperty('color', 'transparent', 'important');
                        el.style.setProperty('border-top', 'none', 'important');
                    }

                    if (Object.keys(restoreItem.styles).length > 0) {
                        elementsToRestore.push(restoreItem);
                    }
                });

                // capturedWidth: match the scale jsPDF will use (CONTENT_WIDTH mm -> px at 96dpi approx)
                // 1mm ≈ 3.7795px. Keep in sync with doc.html() 'width' so jsPDF doesn't scale text out of bounds.
                const mmToPx = 3.7795;
                const capturedWidth = Math.max(CONTENT_WIDTH * mmToPx, sourceElement.scrollWidth);
                sourceElement.style.setProperty('width', capturedWidth + 'px', 'important');
                sourceElement.style.setProperty('max-width', capturedWidth + 'px', 'important');

                // Force browser to paint off-screen content (Scroll & Wait)
                const scrollableParents = [];
                let p = sourceElement;
                while (p && p !== document.body) {
                    if (p.scrollHeight > p.clientHeight || p.scrollWidth > p.clientWidth) {
                        scrollableParents.push(p);
                    }
                    p = p.parentElement;
                }
                scrollableParents.forEach(el => { el.scrollLeft = el.scrollWidth; el.scrollTop = el.scrollHeight; });
                await new Promise(r => setTimeout(r, 100));
                scrollableParents.forEach(el => { el.scrollLeft = 0; el.scrollTop = 0; });

                // 3. Purified SVG-to-Image Temporary Swap
                const svgs = Array.from(sourceElement.querySelectorAll('svg'));
                const imageSwaps = [];
                const imgPromises = [];

                for (const svg of svgs) {
                    try {
                        // Clone SVG for purification
                        const svgClone = svg.cloneNode(true);

                        const allSvgElements = svgClone.querySelectorAll('*');
                        allSvgElements.forEach(item => {
                            const style = item.getAttribute('style');
                            if (style) {
                                const cleanStyle = style.replace(/var\(--[^)]+\)/g, '#000').replace(/!important/g, '');
                                item.setAttribute('style', cleanStyle);
                            }
                        });

                        // Convert to Data URL (Base64) to avoid Security Errors with blob: urls
                        const svgData = new XMLSerializer().serializeToString(svgClone);
                        const svgBase64 = btoa(unescape(encodeURIComponent(svgData)));
                        const dataUrl = `data:image/svg+xml;base64,${svgBase64}`;

                        const img = new Image();
                        const svgStyle = window.getComputedStyle(svg);

                        // CRITICAL: Inherit positioning to prevent Gantt bar displacement
                        img.style.position = svgStyle.position;
                        img.style.left = svgStyle.left;
                        img.style.top = svgStyle.top;
                        img.style.zIndex = svgStyle.zIndex;
                        img.style.width = svg.clientWidth + 'px';
                        img.style.height = svg.clientHeight + 'px';
                        img.style.display = 'block';

                        const promise = new Promise((resolve) => {
                            img.onload = resolve;
                            img.onerror = resolve;
                        });
                        imgPromises.push(promise);
                        img.src = dataUrl;

                        svg.parentNode.insertBefore(img, svg);
                        svg.style.display = 'none';
                        imageSwaps.push({ svg, img });
                    } catch (e) {
                        console.error("Error processing SVG for PDF:", e);
                    }
                }

                // Wait for all assets to be ready
                await Promise.all(imgPromises);

                // Force a reflow and buffer
                sourceElement.offsetHeight;
                await new Promise(r => setTimeout(r, 200));

                // Add explicit right-side padding buffer so text stays away from the edge
                sourceElement.style.setProperty('padding-right', (RIGHT_MARGIN * mmToPx) + 'px', 'important');
                sourceElement.style.setProperty('box-sizing', 'border-box', 'important');

                // Generate PDF using high-resolution fitting
                await doc.html(sourceElement, {
                    callback: function (doc) {
                        // RESTORATION Logic
                        imageSwaps.forEach(swap => {
                            swap.svg.style.display = 'block';
                            if (swap.img.parentNode) swap.img.parentNode.removeChild(swap.img);
                        });

                        // Restore element styles
                        elementsToRestore.forEach(item => {
                            if (item.el && item.styles) {
                                for (const [prop, value] of Object.entries(item.styles)) {
                                    item.el.style[prop] = value;
                                }
                            }
                        });

                        Object.assign(sourceElement.style, originalStyles);

                        addHeaderFooterWatermark();
                        const fileName = (customFileName ? `${customFileName}.pdf` : `${(projectJobNo || 'document').replace(/[\\/]/g, '-')}_${previewId || 'preview'}.pdf`).replace(/\.pdf\.pdf$/i, '.pdf');
                        doc.save(fileName);
                    },
                    // Use object form for unambiguous margin definition
                    // jsPDF html() margin array: [top, right, bottom, left]
                    margin: [TOP_MARGIN + 15, RIGHT_MARGIN, BOTTOM_MARGIN, LEFT_MARGIN],
                    width: CONTENT_WIDTH,
                    windowWidth: capturedWidth,
                    autoPaging: 'text',
                });
            }

        } catch (e) {
            console.error("PDF Generation Failed:", e);
            alert("Error generating PDF. Please try again.");
        } finally {
            if (logoElementToHide) logoElementToHide.style.display = 'block';
            if (footerElementToHide) footerElementToHide.style.display = 'block';
            if (controlsToHide.length > 0) {
                controlsToHide.forEach(el => el.style.display = '');
            }
        }
    };

    /**
     * Renders the first page of a PDF from a dataUrl onto a canvas element.
     */
    const renderPdfThumbnail = (canvas, dataUrl) => {
        try {
            const base64Data = atob(dataUrl.substring(dataUrl.indexOf(',') + 1));
            pdfjsLib.getDocument({ data: base64Data }).promise.then(pdf => pdf.getPage(1))
                .then(page => {
                    const desiredWidth = canvas.clientWidth;
                    const viewport = page.getViewport({ scale: 1 });
                    const scale = desiredWidth / viewport.width;
                    const scaledViewport = page.getViewport({ scale: scale });

                    const context = canvas.getContext('2d');
                    canvas.height = scaledViewport.height;
                    canvas.width = scaledViewport.width;

                    page.render({ canvasContext: context, viewport: scaledViewport });
                }).catch(err => {
                    console.error('Error rendering PDF thumbnail:', err);
                    const fallbackIcon = document.createElement('div');
                    fallbackIcon.className = 'file-icon';
                    fallbackIcon.textContent = 'PDF';
                    canvas.parentNode.replaceChild(fallbackIcon, canvas);
                });
        } catch (e) {
            console.error('Error decoding base64 data for PDF thumbnail:', e);
        }
    };

    /**
     * Generates a PDF and returns it as a Data URL string.
     */
    const generateDataUrl = async (previewId, pageSize = 'a4_portrait') => {
        const { jsPDF } = window.jspdf;
        const sourceElement = document.getElementById(previewId);
        if (!sourceElement) return Promise.reject("Source element not found");

        const originalStyles = {
            width: sourceElement.style.width,
            maxWidth: sourceElement.style.maxWidth,
            height: sourceElement.style.height,
            maxHeight: sourceElement.style.maxHeight,
            overflow: sourceElement.style.overflow,
            position: sourceElement.style.position
        };

        try {
            // Expand Live Element for Capture
            sourceElement.style.setProperty('overflow', 'visible', 'important');
            sourceElement.style.setProperty('height', 'auto', 'important');

            const [format, orientation] = pageSize.toLowerCase().split('_');
            const doc = new jsPDF({
                orientation: orientation === 'landscape' ? 'l' : 'p',
                unit: 'mm',
                format: format
            });

            const PAGE_WIDTH = doc.internal.pageSize.getWidth();
            const CONTENT_WIDTH = PAGE_WIDTH - 20; // 10mm margins
            const mmToPx = 3.7795;
            const capturedWidth = Math.max(CONTENT_WIDTH * mmToPx, sourceElement.scrollWidth);

            sourceElement.style.setProperty('width', capturedWidth + 'px', 'important');
            sourceElement.style.setProperty('max-width', capturedWidth + 'px', 'important');

            return new Promise((resolve, reject) => {
                doc.html(sourceElement, {
                    callback: function (doc) {
                        Object.assign(sourceElement.style, originalStyles);
                        resolve(doc.output('dataurlstring'));
                    },
                    margin: [20, 10, 20, 10],
                    autoPaging: 'text',
                    x: 10,
                    y: 20,
                    width: CONTENT_WIDTH,
                    windowWidth: capturedWidth,
                });
            });
        } catch (e) {
            Object.assign(sourceElement.style, originalStyles);
            return Promise.reject(e);
        }
    };

    return {
        generate,
        renderPdfThumbnail,
        generateDataUrl
    };

})();