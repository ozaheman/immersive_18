/* START OF FILE js/pdf_generator.js */

// Configure PDF.js worker
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js';
}

/**
 * @module PDFGenerator
 * Accessible globally via window.PDFGenerator
 */
/* window.PDFGeneratorx = (() => {
    const element = document.getElementById("pdf-wrapper");

    // A4 exact pixel size at 96 DPI
    const a4 = { width: 794, height: 1123 };

    const opt = {
        margin:       [0, 0, 0, 0],
        filename:     "document.pdf",
        image:        { type: "jpeg", quality: 0.98 },
        html2canvas:  {
            scale: 2,
            useCORS: true,
            allowTaint: false,
            logging: false,
            letterRendering: true,
            dpi: 192,
            width: a4.width,
            windowWidth: a4.width
        },
        jsPDF:        {
            unit: "px",
            format: [a4.width, a4.height],
            orientation: "portrait"
        },
        pagebreak: {
            mode: ["css", "legacy"],
            avoid: [
                "tr", "td", "th",
                ".signature-area",
                ".preview-footer"
            ]
        }
    };

    await html2pdf().set(opt).from(element).save();
}
 )(); */
 
 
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
        let injectedStyle = null;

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
            
            // Keep references to restore later if needed
            logoElementToHide = logoElements[0]; 
            footerElementToHide = footerElements[0];
            
            // Hide common UI controls in individual tabs
            controlsToHide = Array.from(sourceElement.querySelectorAll('.tab-controls, .form-btn, .modal-footer, input[type="file"], .search-input, .button-group, .pdf-exclude'));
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
            
            // Margins
            let projectMargins = { top: 22, bottom: 20, left: 10, right: 15 };
            let pdfTextAlignment = 'left';
            
            if (window.App && App.ProjectTabs && App.ProjectTabs.Tools && typeof App.ProjectTabs.Tools.getTabData === 'function') {
                const uiMargins = App.ProjectTabs.Tools.getTabData().pdfMargins;
                if (uiMargins) projectMargins = uiMargins;
                const uiAlign = App.ProjectTabs.Tools.getTabData().pdfTextAlignment;
                if (uiAlign) pdfTextAlignment = uiAlign;
            } else {
                const project = await window.DB.getProject(projectJobNo);
                if (project) {
                    if (project.pdfMargins) projectMargins = project.pdfMargins;
                    if (project.pdfTextAlignment) pdfTextAlignment = project.pdfTextAlignment;
                }
            }

            let TOP_MARGIN = projectMargins.top;
            const BOTTOM_MARGIN = projectMargins.bottom;
            let LEFT_MARGIN = projectMargins.left;
            let RIGHT_MARGIN = projectMargins.right;

            if (isSchedule) {
                LEFT_MARGIN = 1;
                RIGHT_MARGIN = 1;
                TOP_MARGIN = 60;
            }

            const CONTENT_WIDTH = PAGE_WIDTH - LEFT_MARGIN - RIGHT_MARGIN;

            // Watermark setup
            const watermarkGState = new doc.GState({ opacity: 0.08 });
            const textWatermarkGState = new doc.GState({ opacity: 0.05 });
            const normalGState = new doc.GState({ opacity: 1.0 });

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

                for (let i = 1; i <= pageCount; i++) {
                    doc.setPage(i);

                    // 1. Image Watermark
                    if (wmImg) {
                        doc.setGState(watermarkGState);
                        const wmScale = targetFormat === 'a3' ? 0.5 : 1;
                        const watermarkImgWidth = (PAGE_WIDTH - 40) * wmScale;
                        const watermarkImgHeight = watermarkImgWidth * 1; 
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

                    // 2b. Stamps
                    const isPaidDoc = sourceElement.dataset.isPaid === 'true' || sourceElement.querySelector('.document-preview')?.dataset?.isPaid === 'true';
                    if (isPaidDoc && paidimg) {
                        doc.saveGraphicsState();
                        const pGState = new doc.GState({ opacity: 0.6 });
                        doc.setGState(pGState);
                        const stampWidth = 60; 
                        const stampHeight = 25; 
                        const stampX = (PAGE_WIDTH - stampWidth) / 2;
                        const stampY = PAGE_HEIGHT * 0.35;
                        doc.addImage(paidimg, 'PNG', stampX, stampY, stampWidth, stampHeight, undefined, 'FAST', -15);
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

                    // 3. Header Logo
                    if (logoImg) {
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

                    // 6. Footer Text
                    doc.setFontSize(8);
                    doc.setTextColor(100, 100, 100);
                    const footerText1 = "P.O. BOX 341763, DUBAI, U.A.E. Tel. 04262336, E-mail: projects@immersive.ae";
                    const footerText2 = "Website: www.immersiveec.ae";
                    doc.text(footerText1, PAGE_WIDTH / 2, PAGE_HEIGHT - 13, { align: 'center' });
                    doc.text(footerText2, PAGE_WIDTH / 2, PAGE_HEIGHT - 9, { align: 'center' });
                }
            };

            if (isSchedule) {
                // ── SCHEDULE PROCESSING (UNCHANGED) ──────────────
                const TASK_COL_W = 280;
                const ROW_H = 32;
                const HEADER_H = 55;
                const BG_EVEN = '#ffffff';
                const BG_ODD = '#fafafa';

                const liveTaskInfos = Array.from(sourceElement.querySelectorAll('.task-info'));
                const taskLabels = liveTaskInfos.map((el, i) => ({
                    text: el.textContent.trim(),
                    bg: i % 2 === 0 ? BG_EVEN : BG_ODD
                }));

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
                const bodyW = bodySvgEl.clientWidth || parseInt(bodySvgEl.getAttribute('width') || '2266');
                const bodyH = bodySvgEl.clientHeight || parseInt(bodySvgEl.getAttribute('height') || String(taskLabels.length * ROW_H));

                const headerDataUrl = svgToDataUrl(headerSvgEl);
                const bodyDataUrl = svgToDataUrl(bodySvgEl);

                const schedulePreview1 = document.getElementById('villa-schedule-preview1');
                const controlsBarEl = schedulePreview1 ? schedulePreview1.querySelector(':scope > div:first-child') : null;
                const controlsH = controlsBarEl ? controlsBarEl.offsetHeight : 0;

                const totalW = TASK_COL_W + Math.max(headerW, bodyW);
                const totalH = controlsH + HEADER_H + bodyH;

                const container = document.createElement('div');
                container.style.cssText = `position: absolute; top: -99999px; left: 0; width: ${totalW}px; background: #ffffff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;`;

                const h1El = sourceElement.querySelector('h1');
                if (h1El) {
                    const titleDiv = document.createElement('div');
                    titleDiv.style.cssText = `width: 100%; padding: 12px 16px 8px 16px; font-size: 22px; font-weight: bold; color: #1a1a2e; border-bottom: 2px solid #ccc; margin-bottom: 4px; box-sizing: border-box; letter-spacing: 0.5px;`;
                    titleDiv.textContent = h1El.textContent.trim();
                    container.appendChild(titleDiv);
                }

                if (controlsBarEl) {
                    const controlsClone = document.createElement('div');
                    controlsClone.style.cssText = `width: 100%; padding: 8px 10px; border-bottom: 1px solid #ccc; background: #f5f5f5; box-sizing: border-box; display: flex; flex-wrap: wrap; gap: 4px; min-height: ${controlsH}px;`;
                    Array.from(controlsBarEl.querySelectorAll('button')).forEach(btn => {
                        const b = document.createElement('button');
                        b.textContent = btn.textContent.trim();
                        const isActive = btn.classList.contains('active');
                        b.style.cssText = `padding: 4px 10px; border: 1px solid #ccc; border-radius: 4px; cursor: default; font-size: 12px; background: ${isActive ? '#4363d8' : '#eee'}; color: ${isActive ? '#fff' : '#333'}; font-weight: ${isActive ? 'bold' : 'normal'};`;
                        controlsClone.appendChild(b);
                    });
                    container.appendChild(controlsClone);
                }

                const headerRow = document.createElement('div');
                headerRow.style.cssText = `display: flex; height: ${HEADER_H}px; border-bottom: 2px solid #999; background: #f8f9fa; width: ${totalW}px;`;

                const headerLabel = document.createElement('div');
                headerLabel.style.cssText = `width: ${TASK_COL_W}px; flex-shrink: 0; padding: 0 10px; display: flex; align-items: center; font-weight: bold; font-size: 12px; border-right: 2px solid #ccc; background: #f8f9fa; box-sizing: border-box;`;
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

                const bodyArea = document.createElement('div');
                bodyArea.style.cssText = `position: relative; width: ${totalW}px; height: ${bodyH}px;`;

                const bodyImgWrap = document.createElement('div');
                bodyImgWrap.style.cssText = `position: absolute; left: ${TASK_COL_W}px; top: 0; width: ${bodyW}px; height: ${bodyH}px; overflow: visible;`;
                const bodyImg = new Image(bodyW, bodyH);
                bodyImg.style.cssText = `display:block; width:${bodyW}px; height:${bodyH}px;`;
                bodyImg.src = bodyDataUrl;
                bodyImgWrap.appendChild(bodyImg);
                bodyArea.appendChild(bodyImgWrap);

                const taskCol = document.createElement('div');
                taskCol.style.cssText = `position: absolute; left: 0; top: 0; width: ${TASK_COL_W}px; height: ${bodyH}px; border-right: 2px solid #ccc; background: #fff; box-sizing: border-box;`;

                taskLabels.forEach(({ text, bg }) => {
                    const cell = document.createElement('div');
                    cell.style.cssText = `width: ${TASK_COL_W}px; height: ${ROW_H}px; padding: 0 10px; display: flex; align-items: center; font-size: 11px; background: ${bg}; border-bottom: 1px solid #f0f0f0; box-sizing: border-box; overflow: hidden; white-space: nowrap;`;
                    cell.textContent = text;
                    taskCol.appendChild(cell);
                });

                bodyArea.appendChild(taskCol);
                container.appendChild(bodyArea);
                document.body.appendChild(container);

                await Promise.all([headerImg, bodyImg].map(img =>
                    new Promise(res => { if (img.complete) res(); else { img.onload = res; img.onerror = res; } })
                ));
                await new Promise(r => setTimeout(r, 300));

                let captureScale = 2;
                const MAX_CANVAS_DIM = 14000;
                if (totalW * captureScale > MAX_CANVAS_DIM || totalH * captureScale > MAX_CANVAS_DIM) {
                    captureScale = Math.min(MAX_CANVAS_DIM / totalW, MAX_CANVAS_DIM / totalH, 2); console.warn(`PDF Generation: Schedule dimensions (${totalW}x${totalH}) are large. Adjusting capture scale to ${captureScale.toFixed(2)} to avoid canvas overflow.`);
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

                const imgData = canvas.toDataURL('image/jpeg', 0.92);
                const pdfContentW = PAGE_WIDTH - LEFT_MARGIN - RIGHT_MARGIN;
                const pdfContentH = PAGE_HEIGHT - TOP_MARGIN - BOTTOM_MARGIN;
                const scale = Math.min(pdfContentW / totalW, pdfContentH / totalH);
                doc.addImage(imgData, 'JPEG', LEFT_MARGIN, TOP_MARGIN, totalW * scale, totalH * scale);
                addHeaderFooterWatermark();

                const fileName = (customFileName ? `${customFileName}.pdf` : `${(projectJobNo || 'document').replace(/[\\/]/g, '-')}_${previewId || 'schedule'}.pdf`).replace(/\.pdf\.pdf$/i, '.pdf');
                doc.save(fileName);

            } else {
                // ── NORMAL TEXT DOCUMENTS ──────────────
                
                // 1. INJECT GLOBAL STRICT BASELINE CSS
                // This is infinitely more powerful than inline styles and prevents html2canvas from 
                // miscalculating bounding boxes for sub-elements.
                injectedStyle = document.createElement('style');
                injectedStyle.innerHTML = `
                    /* ── BASELINE FIX: uniform font stack for all nodes ── */
                    .pdf-capture, .pdf-capture * {
                        font-family: Helvetica, Arial, sans-serif !important;
                        -webkit-font-smoothing: antialiased !important;
                    }

                    /* ── CORE FIX: prevent inline bold/italic/span from
                       shifting the baseline relative to surrounding text.
                       jsPDF html() uses the DOM bounding-rect of every node,
                       so any descender/ascender difference between a bold
                       span and its sibling text node causes the "sinking"
                       artefact at the bottom of lines.
                       The fix: force identical line-height AND font-size on
                       ALL inline elements so jsPDF sees the same box height
                       whether the node is bold or normal weight. ── */
                    .pdf-capture b,
                    .pdf-capture strong,
                    .pdf-capture i,
                    .pdf-capture em,
                    .pdf-capture span,
                    .pdf-capture a {
                        display: inline !important;
                        vertical-align: baseline !important;
                        /* Inherit every metric from the parent block so the
                           measured height never deviates from the line box. */
                        line-height: inherit !important;
                        font-size: inherit !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-sizing: content-box !important;
                        /* Prevent any sub/superscript shift */
                        position: static !important;
                        top: auto !important;
                        bottom: auto !important;
                    }

                    /* ── BLOCK ELEMENTS: consistent leading across the
                       whole document so page-break math stays predictable ── */
                    .pdf-capture p,
                    .pdf-capture li,
                    .pdf-capture td,
                    .pdf-capture th {
                        line-height: 1.6 !important;
                        /* Keep top/bottom margins modest and symmetric so
                           bold text inside a <p> doesn't push the block taller
                           than a plain <p>. */
                        margin-top: 4px !important;
                        margin-bottom: 4px !important;
                        /* Prevent orphan descender clipping at bottom of cells */
                        overflow: visible !important;
                    }

                    /* Table cells need explicit height:auto so the row
                       doesn't collapse when only some cells are bold. */
                    .pdf-capture td,
                    .pdf-capture th {
                        height: auto !important;
                        vertical-align: top !important;
                    }

                    .pdf-capture h1,
                    .pdf-capture h2,
                    .pdf-capture h3,
                    .pdf-capture h4 {
                        font-weight: bold !important;
                        line-height: 1.3 !important;
                        margin-top: 14px !important;
                        margin-bottom: 6px !important;
                    }

                    /* ── LIST items: the bullet/number marker sits on its
                       own anonymous inline box; align it with the first
                       line of text content. ── */
                    .pdf-capture ol,
                    .pdf-capture ul {
                        margin-top: 4px !important;
                        margin-bottom: 4px !important;
                        padding-left: 20px !important;
                    }
                    .pdf-capture li {
                        margin-bottom: 4px !important;
                    }

                    .pdf-capture .auto-page-break {
                        color: transparent !important;
                        border-top: none !important;
                    }

                    .pdf-capture table {
                        table-layout: auto !important;
                        width: 100% !important;
                        border-collapse: collapse !important;
                    }

                    /* Signature / footer areas */
                    .pdf-capture .signature-area,
                    .pdf-capture .preview-footer {
                        line-height: 1.6 !important;
                    }

                    /* Force uniform font family to prevent baseline divergence between font weights */
                    .pdf-capture, .pdf-capture * {
                        font-family: 'Inter', sans-serif !important;
                    }
                `;
                injectedStyle.innerHTML = `.pdf-capture,
.pdf-capture * {
    font-family: 'Inter', sans-serif !important;
    -webkit-font-smoothing: antialiased !important;
}

.pdf-capture b,
.pdf-capture strong,
.pdf-capture i,
.pdf-capture em,
.pdf-capture span,
.pdf-capture a {
    display: inline !important;
    vertical-align: baseline !important;
    line-height: inherit !important;
    font-size: inherit !important;
    margin: 0 !important;
    padding: 0 !important;
    box-sizing: content-box !important;
    position: static !important;
}

.pdf-capture p,
.pdf-capture li,
.pdf-capture td,
.pdf-capture th {
    line-height: 1.6 !important;
    margin-top: 4px !important;
    margin-bottom: 4px !important;
    overflow: visible !important;
}

.pdf-capture table {
    table-layout: auto !important;
    width: 100% !important;
    border-collapse: collapse !important;
}

.pdf-capture .auto-page-break {
    page-break-before: always !important;
    border-top: 1px dashed #2196F3;
    margin: 20px 0;
    padding-top: 5px;
    color: #2196F3;
    font-size: 10px;
    text-align: center;
}

`;
          
                document.head.appendChild(injectedStyle);

                const originalStyles = {
                    width: sourceElement.style.width,
                    maxWidth: sourceElement.style.maxWidth,
                    height: sourceElement.style.height,
                    maxHeight: sourceElement.style.maxHeight,
                    overflow: sourceElement.style.overflow,
                    position: sourceElement.style.position
                };

                sourceElement.style.setProperty('overflow', 'visible', 'important');
                sourceElement.style.setProperty('height', 'auto', 'important');
                sourceElement.style.setProperty('max-height', 'none', 'important');
                sourceElement.classList.add('pdf-capture');

                const elementsToRestore = []; 
                const allDescendants = sourceElement.querySelectorAll('*');

                // Apply structural overrides (layout bounds, wrapping)
                allDescendants.forEach(el => {
                    const style = window.getComputedStyle(el);
                    const restoreItem = { el: el, styles: {} };

                    if (style.overflow === 'hidden' || style.overflow === 'auto' || style.overflow === 'scroll' || el.scrollWidth > el.clientWidth || style.position === 'sticky') {
                        restoreItem.styles.overflow = el.style.overflow;
                        restoreItem.styles.width = el.style.width;
                        restoreItem.styles.maxWidth = el.style.maxWidth;
                        restoreItem.styles.minWidth = el.style.minWidth;
                        restoreItem.styles.maxHeight = el.style.maxHeight;
                        restoreItem.styles.position = el.style.position;

                        el.style.setProperty('overflow', 'visible', 'important');
                        el.style.setProperty('width', 'auto', 'important');
                        el.style.setProperty('max-width', '100%', 'important');
                        el.style.setProperty('min-width', '0px', 'important');
                        el.style.setProperty('max-height', 'none', 'important');
                        el.style.setProperty('position', style.position === 'sticky' ? 'relative' : style.position, 'important');
                          el.style.setProperty('z-index', 'auto', 'important');//added
                    }

                    if (el.childNodes.length > 0) {
                        restoreItem.styles.wordBreak = el.style.wordBreak;
                        restoreItem.styles.overflowWrap = el.style.overflowWrap;
                         restoreItem.styles.whiteSpace = el.style.whiteSpace;//added
                        el.style.setProperty('word-break', 'normal', 'important');
                        el.style.setProperty('overflow-wrap', 'break-word', 'important');
                          if (style.whiteSpace === 'nowrap') {
                            el.style.setProperty('white-space', 'pre-wrap', 'important');
                        }//added
                    }
// 2b. GLOBAL LINE-HEIGHT for all text-bearing containers
                    const textTags = ['DIV', 'SPAN', 'TD', 'TH', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'LABEL'];//added
                    // A4 Paper Margins stripping
                    if (el.classList && el.classList.contains('a4-paper-preview')) {
                        restoreItem.styles.padding = el.style.padding;
                        el.style.setProperty('padding', '0px', 'important');
                    }

                    if (pdfTextAlignment && (el.tagName === 'P' || el.tagName === 'LI')) {
                        restoreItem.styles.textAlign = el.style.textAlign;
                        el.style.setProperty('text-align', pdfTextAlignment, 'important');
                    }

                    if (el.tagName === 'B' || el.tagName === 'STRONG' || style.fontWeight > 400 || style.fontWeight === 'bold') {
                        restoreItem.styles.fontWeight = el.style.fontWeight;
                        restoreItem.styles.webkitTextStroke = el.style.webkitTextStroke;
                        
                        // Fake bold text for accurate html2canvas bounding boxes without baseline shifts
                        el.style.setProperty('font-weight', 'normal', 'important');
                        el.style.setProperty('-webkit-text-stroke', '0.4px currentColor', 'important');
                        
                        restoreItem.styles.verticalAlign = el.style.verticalAlign;
                        restoreItem.styles.display = el.style.display;
                        restoreItem.styles.lineHeight = el.style.lineHeight;

                        el.style.setProperty('vertical-align', 'baseline', 'important');
                        el.style.setProperty('display', 'inline', 'important');
                        el.style.setProperty('line-height', 'inherit', 'important');
                    }

                    if (Object.keys(restoreItem.styles).length > 0) {
                        elementsToRestore.push(restoreItem);
                    }
                });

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

                // SVG purification
                const svgs = Array.from(sourceElement.querySelectorAll('svg'));
                const imageSwaps = [];
                const imgPromises = [];

                for (const svg of svgs) {
                    try {
                        const svgClone = svg.cloneNode(true);
                        svgClone.querySelectorAll('*').forEach(item => {
                            const style = item.getAttribute('style');
                            if (style) item.setAttribute('style', style.replace(/var\(--[^)]+\)/g, '#000').replace(/!important/g, ''));
                        });

                        const svgData = new XMLSerializer().serializeToString(svgClone);
                        const svgBase64 = btoa(unescape(encodeURIComponent(svgData)));
                        const dataUrl = `data:image/svg+xml;base64,${svgBase64}`;

                        const img = new Image();
                        const svgStyle = window.getComputedStyle(svg);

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
                        console.error("Error processing SVG for PDF DataURL:", e);
                    }
                }

                await Promise.all(imgPromises);

                sourceElement.offsetHeight;
                await new Promise(r => setTimeout(r, 200));

                sourceElement.style.setProperty('padding-right', (RIGHT_MARGIN * mmToPx) + 'px', 'important');
                sourceElement.style.setProperty('box-sizing', 'border-box', 'important');

                await doc.html(sourceElement, {
                    callback: function (doc) {
                        // RESTORATION Logic
                        imageSwaps.forEach(swap => {
                            swap.svg.style.display = 'block';
                            if (swap.img.parentNode) swap.img.parentNode.removeChild(swap.img);
                        });

                        elementsToRestore.forEach(item => {
                            if (item.el && item.styles) {
                                for (const [prop, value] of Object.entries(item.styles)) {
                                    item.el.style[prop] = value;
                                }
                            }
                        });

                        sourceElement.classList.remove('pdf-capture');
                        Object.assign(sourceElement.style, originalStyles);
                        
                        // REMOVE INJECTED STYLES
                        if (injectedStyle && injectedStyle.parentNode) {
                            injectedStyle.parentNode.removeChild(injectedStyle);
                        }

                        addHeaderFooterWatermark();
                        const fileName = (customFileName ? `${customFileName}.pdf` : `${(projectJobNo || 'document').replace(/[\\/]/g, '-')}_${previewId || 'preview'}.pdf`).replace(/\.pdf\.pdf$/i, '.pdf');
                        doc.save(fileName);
                    },
                    margin: [TOP_MARGIN + 15, RIGHT_MARGIN, BOTTOM_MARGIN, LEFT_MARGIN],
                    width: CONTENT_WIDTH,
                    windowWidth: capturedWidth,
                    autoPaging: 'text',
                });
            }

        } catch (e) {
            console.error("PDF Generation Failed:", e);
            alert("Error generating PDF. Please try again.");
            if (injectedStyle && injectedStyle.parentNode) injectedStyle.parentNode.removeChild(injectedStyle);
        } finally {
            if (logoElementToHide) logoElementToHide.style.display = 'block';
            if (footerElementToHide) footerElementToHide.style.display = 'block';
            if (controlsToHide.length > 0) {
                controlsToHide.forEach(el => el.style.display = '');
            }
        }
    };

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

        const logoElements = sourceElement.querySelectorAll('.preview-header-image');
        const footerElements = sourceElement.querySelectorAll('.preview-footer');
        let controlsToHide = [];
        let injectedStyle = null;

        try {
            logoElements.forEach(el => el.style.display = 'none');
            footerElements.forEach(el => el.style.display = 'none');
            
            controlsToHide = Array.from(sourceElement.querySelectorAll('.tab-controls, .form-btn, .modal-footer, input[type="file"], .search-input'));
            controlsToHide.forEach(el => el.style.display = 'none');

            injectedStyle = document.createElement('style');
            injectedStyle.innerHTML = `
                .pdf-capture, .pdf-capture * { font-family: Helvetica, Arial, sans-serif !important; -webkit-font-smoothing: antialiased !important; }
                .pdf-capture b, .pdf-capture strong, .pdf-capture i, .pdf-capture em, .pdf-capture span, .pdf-capture a {
                    display: inline !important;
                    vertical-align: baseline !important;
                    line-height: inherit !important;
                    font-size: inherit !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    box-sizing: content-box !important;
                    position: static !important;
                    top: auto !important;
                    bottom: auto !important;
                }
                .pdf-capture p, .pdf-capture li, .pdf-capture td, .pdf-capture th {
                    line-height: 1.6 !important;
                    margin-top: 4px !important;
                    margin-bottom: 4px !important;
                    overflow: visible !important;
                }
                .pdf-capture td, .pdf-capture th { height: auto !important; vertical-align: top !important; }
                .pdf-capture h1, .pdf-capture h2, .pdf-capture h3, .pdf-capture h4 { line-height: 1.3 !important; font-weight: bold !important; }
                .pdf-capture table { table-layout: auto !important; width: 100% !important; border-collapse: collapse !important; }
            `;
            document.head.appendChild(injectedStyle);

            sourceElement.style.setProperty('overflow', 'visible', 'important');
            sourceElement.style.setProperty('height', 'auto', 'important');
            sourceElement.classList.add('pdf-capture');

            const [format, orientation] = pageSize.toLowerCase().split('_');
            const doc = new jsPDF({
                orientation: orientation === 'landscape' ? 'l' : 'p',
                unit: 'mm',
                format: format
            });
// Fetch active project margins and text alignment
            const projectJobNo = window.App && App.currentProjectJobNo;
            let projectMargins = { top: 22, bottom: 20, left: 10, right: 15 };
            let pdfTextAlignment = 'justify';
            
            if (window.App && App.ProjectTabs && App.ProjectTabs.Tools && typeof App.ProjectTabs.Tools.getTabData === 'function') {
                const uiMargins = App.ProjectTabs.Tools.getTabData().pdfMargins;
                if (uiMargins) projectMargins = uiMargins;
                const uiAlign = App.ProjectTabs.Tools.getTabData().pdfTextAlignment;
                if (uiAlign) pdfTextAlignment = uiAlign;
            } else {
                const project = projectJobNo ? await DB.getProject(projectJobNo) : null;
                if (project) {
                    if (project.pdfMargins) projectMargins = project.pdfMargins;
                    if (project.pdfTextAlignment) pdfTextAlignment = project.pdfTextAlignment;
                }
            }

            const TOP_MARGIN = projectMargins.top;
            const BOTTOM_MARGIN = projectMargins.bottom;
            const LEFT_MARGIN = projectMargins.left;
            const RIGHT_MARGIN = projectMargins.right;
            const PAGE_WIDTH = doc.internal.pageSize.getWidth();
          const CONTENT_WIDTH = PAGE_WIDTH - LEFT_MARGIN - RIGHT_MARGIN;
            const mmToPx = 3.7795;
            const capturedWidth = Math.max(CONTENT_WIDTH * mmToPx, sourceElement.scrollWidth);

            sourceElement.style.setProperty('width', capturedWidth + 'px', 'important');
            sourceElement.style.setProperty('max-width', capturedWidth + 'px', 'important');

            return new Promise((resolve, reject) => {
                doc.html(sourceElement, {
                    callback: function (doc) {
                        Object.assign(sourceElement.style, originalStyles);
                        if (injectedStyle && injectedStyle.parentNode) injectedStyle.parentNode.removeChild(injectedStyle);
                        logoElements.forEach(el => el.style.display = '');
                        footerElements.forEach(el => el.style.display = '');
                        controlsToHide.forEach(el => el.style.display = '');
                        resolve(doc.output('dataurlstring'));
                    },
                    margin: [20, 10, 20, 10],
                    autoPaging: 'text',
                    width: CONTENT_WIDTH,
                    windowWidth: capturedWidth,
                });
            });
        } catch (e) {
            Object.assign(sourceElement.style, originalStyles);
            if (injectedStyle && injectedStyle.parentNode) injectedStyle.parentNode.removeChild(injectedStyle);
            return Promise.reject(e);
        }
    };

    return {
        generate,
        renderPdfThumbnail,
        generateDataUrl
    };

})();