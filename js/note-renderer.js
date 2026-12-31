/**
 * DIVYA JYOTI COACHING CENTRE - Textbook Notes Renderer
 * Converts plain/structured Hindi & English text into beautiful,
 * multi-page, print-ready coaching notes with:
 * - Navy Header + Yellow Institute Pill + Subject & Class
 * - Chapter Banner (अध्याय 01 >> Title)
 * - 2-Column Textbook Layout (responsive 1-col on mobile)
 * - Watermark Coaching Logo
 * - Colored Heading Pills, Star Sub-boxes, Yellow Key Labels, Orange Arrows
 * - Auto-highlighted Dates/Years & Exam Tags ([2019], [2022, 2024])
 * - Styled Q&A / PYQ Objective blocks & Markdown Tables
 * - Explicit page breaks via `---page---` or `===PAGE===`
 * - Science notations (10^8, H2O, sqrt(2), ->) via DJCCData.formatScienceText()
 */

(function (global) {
    function esc(str) {
        return global.DJCCData
            ? global.DJCCData.escapeHtml(str)
            : String(str == null ? '' : str)
                .replace(/&/g, '&amp;').replace(/</g, '&lt;')
                .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    /**
     * Finds the matching closing brace `}` starting at index `openPos` (where str[openPos] === '{').
     */
    function findMatchingBrace(str, openPos) {
        let depth = 0;
        for (let i = openPos; i < str.length; i++) {
            if (str[i] === '{') depth++;
            else if (str[i] === '}') {
                depth--;
                if (depth === 0) return i;
            }
        }
        return -1;
    }

    /**
     * Converts LaTeX math/text expressions (including Hindi inside \text{}) into clean,
     * print-ready textbook HTML with stacked fractions, square roots, powers, and symbols.
     */
    function renderLatexExpr(rawLatex) {
        let s = String(rawLatex || '').trim();

        const cmdMap = {
            '\\times': '×', '\\div': '÷', '\\cdot': '·', '\\pm': '±', '\\mp': '∓',
            '\\neq': '≠', '\\ne': '≠', '\\leq': '≤', '\\le': '≤', '\\geq': '≥', '\\ge': '≥',
            '\\approx': '≈', '\\equiv': '≡', '\\propto': '∝', '\\infty': '∞',
            '\\rightarrow': '→', '\\to': '→', '\\leftarrow': '←', '\\Rightarrow': '⇒',
            '\\Leftrightarrow': '⇔', '\\rightleftharpoons': '⇌',
            '\\circ': '°', '\\degree': '°', '\\angle': '∠', '\\triangle': '△',
            '\\perp': '⊥', '\\parallel': '∥', '\\therefore': '∴', '\\because': '∵',
            '\\pi': 'π', '\\theta': 'θ', '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ',
            '\\delta': 'δ', '\\Delta': 'Δ', '\\lambda': 'λ', '\\mu': 'μ', '\\omega': 'ω',
            '\\Omega': 'Ω', '\\sigma': 'σ', '\\phi': 'φ', '\\rho': 'ρ', '\\eta': 'η',
            '\\sum': '∑', '\\int': '∫', '\\partial': '∂',
            '\\sin': 'sin', '\\cos': 'cos', '\\tan': 'tan', '\\cot': 'cot',
            '\\sec': 'sec', '\\csc': 'csc', '\\log': 'log', '\\ln': 'ln',
            '\\left': '', '\\right': '', '\\quad': ' &nbsp; ', '\\qquad': ' &nbsp;&nbsp; ',
            '\\,': ' ', '\\;': ' ', '\\!': ''
        };

        s = esc(s);

        function processStructured(input) {
            let out = '';
            let i = 0;
            while (i < input.length) {
                if (input.startsWith('\\frac{', i) || input.startsWith('\\dfrac{', i) || input.startsWith('\\tfrac{', i)) {
                    const brace1 = input.indexOf('{', i);
                    const end1 = findMatchingBrace(input, brace1);
                    if (end1 !== -1 && input[end1 + 1] === '{') {
                        const brace2 = end1 + 1;
                        const end2 = findMatchingBrace(input, brace2);
                        if (end2 !== -1) {
                            const num = processStructured(input.slice(brace1 + 1, end1));
                            const den = processStructured(input.slice(brace2 + 1, end2));
                            out += `<span class="tb-frac"><span class="tb-frac-num">${num}</span><span class="tb-frac-den">${den}</span></span>`;
                            i = end2 + 1;
                            continue;
                        }
                    }
                }
                if (input.startsWith('\\sqrt[', i)) {
                    const brEnd = input.indexOf(']', i + 6);
                    if (brEnd !== -1 && input[brEnd + 1] === '{') {
                        const brace = brEnd + 1;
                        const end = findMatchingBrace(input, brace);
                        if (end !== -1) {
                            const rootIdx = processStructured(input.slice(i + 6, brEnd));
                            const body = processStructured(input.slice(brace + 1, end));
                            out += `<span class="tb-sqrt"><sup class="tb-sqrt-idx">${rootIdx}</sup><span class="tb-sqrt-rad">√</span><span class="tb-sqrt-body">${body}</span></span>`;
                            i = end + 1;
                            continue;
                        }
                    }
                }
                if (input.startsWith('\\sqrt{', i)) {
                    const brace = input.indexOf('{', i);
                    const end = findMatchingBrace(input, brace);
                    if (end !== -1) {
                        const body = processStructured(input.slice(brace + 1, end));
                        out += `<span class="tb-sqrt"><span class="tb-sqrt-rad">√</span><span class="tb-sqrt-body">${body}</span></span>`;
                        i = end + 1;
                        continue;
                    }
                }
                if (input.startsWith('\\text{', i) || input.startsWith('\\mathrm{', i) || input.startsWith('\\operatorname{', i)) {
                    const brace = input.indexOf('{', i);
                    const end = findMatchingBrace(input, brace);
                    if (end !== -1) {
                        const inner = processStructured(input.slice(brace + 1, end));
                        out += `<span class="tb-math-text">${inner}</span>`;
                        i = end + 1;
                        continue;
                    }
                }
                if (input.startsWith('\\textbf{', i) || input.startsWith('\\mathbf{', i)) {
                    const brace = input.indexOf('{', i);
                    const end = findMatchingBrace(input, brace);
                    if (end !== -1) {
                        const inner = processStructured(input.slice(brace + 1, end));
                        out += `<strong>${inner}</strong>`;
                        i = end + 1;
                        continue;
                    }
                }
                if ((input[i] === '^' || input[i] === '_') && input[i + 1] === '{') {
                    const tag = input[i] === '^' ? 'sup' : 'sub';
                    const end = findMatchingBrace(input, i + 1);
                    if (end !== -1) {
                        const inner = processStructured(input.slice(i + 2, end));
                        out += `<${tag}>${inner}</${tag}>`;
                        i = end + 1;
                        continue;
                    }
                }
                out += input[i];
                i++;
            }
            return out;
        }

        s = processStructured(s);

        const keys = Object.keys(cmdMap).sort((a, b) => b.length - a.length);
        for (let k = 0; k < keys.length; k++) {
            const cmd = keys[k];
            if (s.includes(cmd)) {
                s = s.split(cmd).join(cmdMap[cmd]);
            }
        }

        s = s.replace(/\^(-?[a-zA-Z0-9°]+)/g, '<sup>$1</sup>');
        s = s.replace(/_([a-zA-Z0-9]+)/g, '<sub>$1</sub>');
        s = s.replace(/\\%/g, '%').replace(/\\\$/g, '$');

        return s;
    }

    function fmtRichInline(rawText) {
        const str = String(rawText == null ? '' : rawText);

        // Extract $$...$$ and $...$ math segments into safe placeholders (NO underscores/letters that formatScienceText touches!)
        const mathTokens = [];
        let withTokens = str.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
            const id = mathTokens.length;
            mathTokens.push(`<span class="tb-formula-inline">${renderLatexExpr(expr)}</span>`);
            return `\uE000${id}\uE001`;
        });
        withTokens = withTokens.replace(/\$([^$\n]+?)\$/g, (_, expr) => {
            const id = mathTokens.length;
            mathTokens.push(`<span class="tb-formula-inline">${renderLatexExpr(expr)}</span>`);
            return `\uE000${id}\uE001`;
        });

        // Also render naked LaTeX commands (e.g. \frac{...}{...}, \sqrt{...}, \text{...}) if pasted without $
        if (/\\(?:frac|dfrac|tfrac|sqrt|text|mathbf|mathrm|textbf)\{/.test(withTokens)) {
            withTokens = withTokens.replace(/([^$\uE000\uE001]*\\(?:frac|dfrac|tfrac|sqrt|text|mathbf|mathrm|textbf)\{[^\n]*)/g, (expr) => {
                const id = mathTokens.length;
                mathTokens.push(`<span class="tb-formula-inline">${renderLatexExpr(expr)}</span>`);
                return `\uE000${id}\uE001`;
            });
        }

        let html = global.DJCCData && global.DJCCData.formatScienceText
            ? global.DJCCData.formatScienceText(withTokens)
            : esc(withTokens);

        // Bold: **text**
        html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

        // Exam year tags like [2019] or [2014, 2022]
        html = html.replace(/\[((?:\d{4}\s*,?\s*)+)\]/g, '<span class="tb-exam-tag">[$1]</span>');

        // Highlight dates/years like "1789 ई०", "1815 ई.", "25 जुलाई 1830"
        html = html.replace(/\b((?:1[5-9]|20)\d{2}\s*(?:ई०|ई\.|ईस्वी)?)/g, '<span class="tb-year-hl">$1</span>');

        // Highlight key leading label like "यूरोप :-", "परिणाम :-", "नोट :-", "उत्तर:-", "हल:-"
        html = html.replace(/^([^<:\-]{2,28}?\s*:\-?)\s*/, function (full, lbl) {
            const cleanLbl = lbl.trim();
            if (/^(?:उत्तर|ans(?:wer)?)\s*:/i.test(cleanLbl)) {
                return `<span class="tb-key-label ans-label">${lbl}</span> `;
            }
            if (/^(?:हल|sol(?:ution)?|व्याख्या|exp(?:lanation)?)\s*:/i.test(cleanLbl)) {
                return `<span class="tb-key-label sol-label">${lbl}</span> `;
            }
            if (/^(?:सूत्र|formula|परिभाषा|definition)\s*:/i.test(cleanLbl)) {
                return `<span class="tb-key-label kl-purple">${lbl}</span> `;
            }
            if (/^(?:उदाहरण|example|e\.g\.)\s*:/i.test(cleanLbl)) {
                return `<span class="tb-key-label kl-blue">${lbl}</span> `;
            }
            if (/^(?:परिणाम|निष्कर्ष|result|लाभ|विशेषता|प्रभाव)\s*:/i.test(cleanLbl)) {
                return `<span class="tb-key-label kl-green">${lbl}</span> `;
            }
            if (/^(?:नोट|note|महत्वपूर्ण|vvi|कारण)\s*:/i.test(cleanLbl)) {
                return `<span class="tb-key-label kl-pink">${lbl}</span> `;
            }
            return `<span class="tb-key-label">${lbl}</span> `;
        });

        // Restore rendered math HTML placeholders
        html = html.replace(/\uE000(\d+)\uE001/g, (_, idx) => mathTokens[Number(idx)] || '');

        return html;
    }

    function parseTableBlock(tableLines) {
        const rows = tableLines.map(ln =>
            ln.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim())
        );
        if (!rows.length) return '';
        const header = rows[0];
        let bodyStart = 1;
        if (rows[1] && rows[1].every(c => /^[:\-]+$/.test(c))) {
            bodyStart = 2;
        }
        const bodyRows = rows.slice(bodyStart);
        const thHtml = header.map(h => `<th>${fmtRichInline(h)}</th>`).join('');
        const trHtml = bodyRows.map(r =>
            `<tr>${r.map(c => `<td>${fmtRichInline(c)}</td>`).join('')}</tr>`
        ).join('');
        return `<table class="tb-table"><thead><tr>${thHtml}</tr></thead><tbody>${trHtml}</tbody></table>`;
    }

    const FONT_OPTIONS = [
        { id: 'noto', label: 'Noto Sans Hindi (Modern)' },
        { id: 'hind', label: 'Hind (Clean Textbook)' },
        { id: 'tiro', label: 'Tiro Devanagari (Classic Book)' },
        { id: 'baloo', label: 'Baloo 2 (Bold Stylish)' },
        { id: 'poppins', label: 'Poppins (English / Bilingual)' },
        { id: 'serif', label: 'Georgia Serif (Print Classic)' }
    ];

    const SIZE_OPTIONS = [
        { id: 'xs', label: 'Small (11.5px)', px: 11.5 },
        { id: 'sm', label: 'Normal (13px)', px: 13 },
        { id: 'md', label: 'Medium (14.8px)', px: 14.8 },
        { id: 'lg', label: 'Large (17px)', px: 17 },
        { id: 'xl', label: 'Largest (19.5px)', px: 19.5 }
    ];

    const HEADING_STYLES = [
        { id: 'yellow-pill', label: 'Yellow Pill (Classic)' },
        { id: '3d-gold', label: '3D Gold Royal' },
        { id: '3d-ember', label: '3D Saffron Glow' },
        { id: '3d-royal', label: '3D Blue Metallic' },
        { id: '3d-emerald', label: '3D Emerald' },
        { id: '3d-classic', label: '3D Classic Shadow' },
        { id: 'clean', label: 'Clean Flat White' }
    ];

    const DEFAULT_BRANDING = {
        instituteName: 'दिव्य ज्योति कोचिंग सेंटर',
        headingStyle: '3d-gold',
        fontFamily: 'noto',
        textSize: 'sm',
        logoSrc: 'images/djcc-logo.jpg',
        showLogo: true,
        showWatermark: true,
        watermarkText: 'DIVYA JYOTI COACHING',
        watermarkUseLogo: true,
        watermarkImgSrc: '',
        watermarkOpacity: 0.09,
        watermarkAngle: -28,
        topBannerSrc: '',
        bottomBannerSrc: '',
        footerLink: 'https://divyajyoticoaching.com',
        footerContact: '9931922883 / 7856094083',
        footerPicSrc: ''
    };

    function safeSrc(url) {
        const s = String(url || '').trim();
        if (!s) return '';
        if (/^(https?:\/\/|data:image\/|images\/|\.\/images\/)/i.test(s)) return s;
        return '';
    }

    function safeHref(url) {
        const s = String(url || '').trim();
        if (!s) return '';
        if (/^https?:\/\//i.test(s)) return s;
        if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(s)) return 'https://' + s;
        return '';
    }

    function mergeMeta(baseBranding, noteMeta, overrides) {
        const out = Object.assign({}, DEFAULT_BRANDING);
        if (baseBranding && typeof baseBranding === 'object') {
            Object.keys(baseBranding).forEach(function (k) {
                if (baseBranding[k] !== undefined && baseBranding[k] !== null) out[k] = baseBranding[k];
            });
        }
        if (noteMeta && typeof noteMeta === 'object') {
            Object.keys(noteMeta).forEach(function (k) {
                if (noteMeta[k] !== undefined && noteMeta[k] !== null) out[k] = noteMeta[k];
            });
        }
        if (overrides && typeof overrides === 'object') {
            Object.keys(overrides).forEach(function (k) {
                if (overrides[k] !== undefined && overrides[k] !== null) out[k] = overrides[k];
            });
        }
        const op = Number(out.watermarkOpacity);
        out.watermarkOpacity = isNaN(op) ? 0.09 : Math.max(0.03, Math.min(0.28, op));
        const ang = Number(out.watermarkAngle);
        out.watermarkAngle = isNaN(ang) ? -28 : ang;
        return out;
    }

    function buildFigureHtml(imgObj, layoutOverride, captionOverride) {
        if (!imgObj || !imgObj.src) return '';
        const src = safeSrc(imgObj.src);
        if (!src) return '';
        let lay = String(layoutOverride || imgObj.layout || 'below').toLowerCase();
        if (lay !== 'left' && lay !== 'right') lay = 'below';
        const cap = captionOverride != null ? String(captionOverride).trim() : String(imgObj.caption || '').trim();
        return `<figure class="tb-figure tb-fig-${lay}">` +
            `<img src="${esc(src)}" alt="${esc(cap || 'Note Illustration')}">` +
            (cap ? `<figcaption>${fmtRichInline(cap)}</figcaption>` : '') +
            `</figure>`;
    }

    function renderPageContentHtml(pageText, startColorIndex, imgById, usedIds) {
        const lines = String(pageText || '').replace(/\r\n/g, '\n').split('\n');
        let html = '';
        let colorIdx = startColorIndex || 0;
        let qaIdx = 0;
        let headingCount = 0;
        let i = 0;

        while (i < lines.length) {
            const raw = lines[i];
            const trimmed = raw.trim();

            if (!trimmed) {
                i++;
                continue;
            }

            // Standalone Display Formula Box: $$...$$ (single line or multi-line!)
            if (trimmed.startsWith('$$')) {
                let formulaRaw = '';
                if (trimmed.endsWith('$$') && trimmed.length > 4) {
                    formulaRaw = trimmed.slice(2, -2);
                    i++;
                } else {
                    formulaRaw = trimmed.slice(2) + '\n';
                    i++;
                    while (i < lines.length && !lines[i].trim().endsWith('$$')) {
                        formulaRaw += lines[i] + '\n';
                        i++;
                    }
                    if (i < lines.length) {
                        formulaRaw += lines[i].trim().slice(0, -2);
                        i++;
                    }
                }
                html += `<div class="tb-formula-box">${renderLatexExpr(formulaRaw)}</div>`;
                continue;
            }

            // Topic Image token: [[IMG:imgId|below|optional caption]]
            const imgMatch = trimmed.match(/^\[\[IMG:([^|\]]+)(?:\|([^|\]]*))?(?:\|([^\]]*))?\]\]$/i);
            if (imgMatch) {
                const imgId = imgMatch[1].trim();
                const lay = (imgMatch[2] || '').trim();
                const cap = imgMatch[3] != null ? imgMatch[3].trim() : null;
                if (imgById && imgById[imgId]) {
                    if (usedIds) usedIds[imgId] = true;
                    html += buildFigureHtml(imgById[imgId], lay || undefined, cap !== '' ? cap : undefined);
                }
                i++;
                continue;
            }

            // Markdown table block (lines containing |)
            if (trimmed.includes('|') && (trimmed.startsWith('|') || (i + 1 < lines.length && lines[i + 1].trim().includes('|')))) {
                const tableLines = [];
                while (i < lines.length && lines[i].trim().includes('|')) {
                    tableLines.push(lines[i]);
                    i++;
                }
                html += parseTableBlock(tableLines);
                continue;
            }

            // Part Divider: e.g. "भाग 2 :- महत्वपूर्ण वस्तुनिष्ठ प्रश्न" or "## भाग 2 :- ..."
            const partMatch = trimmed.match(/^(?:#{1,3}\s*)?(भाग\s*\d+\s*:\-?)\s*(.+)$/);
            if (partMatch) {
                html += `<div class="tb-part-divider"><span class="tb-part-tag">${esc(partMatch[1])}</span><span>${fmtRichInline(partMatch[2])}</span></div>`;
                i++;
                continue;
            }

            // Star / Dark Subheading Box: "★ प्रमुख निर्णय :" or "*** ..."
            if (/^[★⭐]/.test(trimmed)) {
                html += `<div class="tb-star-box">${fmtRichInline(trimmed)}</div>`;
                i++;
                continue;
            }

            // Colored Section Heading Pill: "# Heading" or "⇒ Heading" or "=> Heading"
            if (/^#{1,3}\s+/.test(trimmed) || /^[⇒➔]\s*/.test(trimmed) || /^=>\s*/.test(trimmed)) {
                const clean = trimmed
                    .replace(/^#{1,3}\s+/, '')
                    .replace(/^[⇒➔]\s*/, '')
                    .replace(/^=>\s*/, '')
                    .trim();
                const cls = `tb-heading-pill tb-color-${colorIdx % 6}${headingCount === 0 ? ' first' : ''}`;
                html += `<div class="${cls}">⇒ ${esc(clean)}</div>`;
                colorIdx++;
                headingCount++;
                i++;
                continue;
            }

            // Blockquote / Important statement: "> text"
            if (/^>\s+/.test(trimmed)) {
                const qText = trimmed.replace(/^>\s+/, '');
                html += `<div class="tb-quote">${fmtRichInline(qText)}</div>`;
                i++;
                continue;
            }

            // Answer / Solution line: "उत्तर:- ...", "Ans: ...", "हल:- ...", "Solution: ...", "व्याख्या:- ..."
            if (/^(?:हल|Sol(?:ution)?|व्याख्या|Exp(?:lanation)?)\s*[:\-]/i.test(trimmed)) {
                html += `<div class="tb-sol-a">${fmtRichInline(trimmed)}</div>`;
                i++;
                continue;
            }
            if (/^(?:उत्तर|Ans(?:wer)?)\s*[:\-]/i.test(trimmed)) {
                html += `<div class="tb-qa-a">${fmtRichInline(trimmed)}</div>`;
                i++;
                continue;
            }

            // Question line in Q&A section: "Q1. ...", "8. ...?", or ends with "?" followed by उत्तर/Ans/हल/Solution
            const nextTrimmed = (i + 1 < lines.length) ? lines[i + 1].trim() : '';
            if (/^(?:Q\s*\d+|प्रश्न\s*\d+)\s*[.):\-]/i.test(trimmed) ||
                (/^\d+\s*[.):\-]\s+/.test(trimmed) && /^(?:उत्तर|Ans(?:wer)?|हल|Sol(?:ution)?)\s*[:\-]/i.test(nextTrimmed)) ||
                (/\?\s*(?:\[[\d,\s]+\])?$/.test(trimmed) && /^(?:उत्तर|Ans(?:wer)?|हल|Sol(?:ution)?)\s*[:\-]/i.test(nextTrimmed))) {
                html += `<div class="tb-qa-q tb-q-${qaIdx % 6}">${fmtRichInline(trimmed)}</div>`;
                qaIdx++;
                i++;
                continue;
            }

            // Bullet line: "- text", "* text", "• text", "➤ text"
            if (/^(?:[\-*•➤▶]|>\s*)\s*/.test(trimmed) && !/^>\s+/.test(trimmed)) {
                const bText = trimmed.replace(/^(?:[\-*•➤▶])\s*/, '');
                html += `<div class="tb-bullet">${fmtRichInline(bText)}</div>`;
                i++;
                continue;
            }

            // Normal paragraph
            html += `<p class="tb-para">${fmtRichInline(trimmed)}</p>`;
            i++;
        }

        return { html, nextColorIndex: colorIdx };
    }

    /**
     * Builds full multi-page textbook HTML from a note object.
     * Backward-compatible with buildTextbookHtml(note) and supports optional baseBranding + overrides.
     */
    function buildTextbookHtml(note, baseBranding, overrides) {
        const meta = mergeMeta(baseBranding, note && note.meta ? note.meta : null, overrides);
        const institute = meta.instituteName || 'दिव्य ज्योति कोचिंग सेंटर';
        const subjectLabel = meta.subjectLabel || (note && note.badge) || 'Notes';
        const classLabel = meta.classLabel || 'Class - 10th';
        const chapterNo = String(meta.chapterNo || '').trim();
        const chapterTitle = meta.chapterTitle || (note && note.title) || '';
        const columns = Number(meta.columns) === 1 ? 'cols-1' : 'cols-2';
        const showWatermark = meta.showWatermark !== false;
        const logoSrc = meta.showLogo !== false ? safeSrc(meta.logoSrc) : '';
        const topBanner = safeSrc(meta.topBannerSrc);
        const bottomBanner = safeSrc(meta.bottomBannerSrc);
        const footerPic = safeSrc(meta.footerPicSrc);
        const footerHref = safeHref(meta.footerLink);
        const displayUrl = String(meta.footerLink || '').trim().replace(/^https?:\/\//i, '');
        const headingCls = 'tb-hs-' + (meta.headingStyle || '3d-gold');
        const fontCls = 'tb-font-' + (meta.fontFamily || 'noto');
        const sizeCls = 'tb-size-' + (meta.textSize || 'sm');

        const mediaImgs = (note && Array.isArray(note.mediaImages)) ? note.mediaImages : [];
        const imgById = {};
        const usedIds = {};
        mediaImgs.forEach(function (m) {
            if (m && m.id) imgById[m.id] = m;
        });

        // Split pages by explicit marker: ---page--- or ===PAGE=== or [page]
        const rawPages = String((note && note.contentText) || '')
            .split(/\n\s*(?:---page---|===page===|\[page\])\s*\n/i)
            .map(function (p) { return p.trim(); })
            .filter(Boolean);

        const pages = rawPages.length ? rawPages : [''];
        let runningColorIdx = 0;

        const pagesHtml = pages.map(function (pageText, pIdx) {
            const pageNum = pIdx + 1;
            const rendered = renderPageContentHtml(pageText, runningColorIdx, imgById, usedIds);
            runningColorIdx = rendered.nextColorIndex;
            let bodyContent = rendered.html;

            // Append any unplaced uploaded topic images onto the last page so nothing is lost
            if (pIdx === pages.length - 1) {
                mediaImgs.forEach(function (m) {
                    if (m && m.id && !usedIds[m.id] && m.src) {
                        bodyContent += buildFigureHtml(m);
                    }
                });
            }

            const topBannerHtml = (pIdx === 0 && topBanner)
                ? `<div class="tb-banner-strip tb-top-banner"><img src="${esc(topBanner)}" alt="First Page Top Banner"></div>`
                : '';
            const bottomBannerHtml = (pIdx === pages.length - 1 && bottomBanner)
                ? `<div class="tb-banner-strip tb-bottom-banner"><img src="${esc(bottomBanner)}" alt="Last Page Bottom Banner"></div>`
                : '';

            const bannerHtml = pIdx === 0 && chapterTitle ? `
                <div class="tb-chapter-banner">
                    <div class="tb-chapter-circle">
                        <small>अध्याय</small>
                        <strong>${esc(chapterNo || '01')}</strong>
                    </div>
                    <span class="tb-chapter-chevron">»</span>
                    <div class="tb-chapter-title-pill">${esc(chapterTitle)}</div>
                </div>
            ` : '';

            let wmHtml = '';
            if (showWatermark) {
                const wmImg = safeSrc(meta.watermarkImgSrc) || (meta.watermarkUseLogo !== false ? safeSrc(meta.logoSrc) : '');
                const wmText = String(meta.watermarkText || '').trim();
                if (wmImg || wmText) {
                    wmHtml = `<div class="tb-watermark-custom">` +
                        `<div class="tb-watermark-inner" style="opacity:${meta.watermarkOpacity};transform:rotate(${meta.watermarkAngle}deg);">` +
                        (wmImg ? `<img src="${esc(wmImg)}" alt="">` : '') +
                        (wmText ? `<span>${esc(wmText)}</span>` : '') +
                        `</div></div>`;
                }
            }

            return `
                <article class="tb-page">
                    ${wmHtml}
                    ${topBannerHtml}
                    <div class="tb-page-header">
                        <div class="tb-header-left">${esc(subjectLabel)}</div>
                        <div class="tb-header-center-wrap">
                            ${logoSrc ? `<img class="tb-header-logo" src="${esc(logoSrc)}" alt="Logo">` : ''}
                            <div class="tb-header-center ${esc(headingCls)}">${esc(institute)}</div>
                        </div>
                        <div class="tb-header-right">${esc(classLabel)}</div>
                    </div>
                    ${bannerHtml}
                    <div class="tb-page-body ${columns}">
                        ${bodyContent || '<p class="tb-para" style="color:#64748b;">यहाँ आपका नोट्स दिखाई देगा...</p>'}
                    </div>
                    ${bottomBannerHtml}
                    <div class="tb-page-footer">
                        <div class="tb-footer-brand">
                            ${footerPic ? `<img class="tb-footer-pic" src="${esc(footerPic)}" alt="Institute Footer">` : ''}
                            <div class="tb-footer-text">
                                <span>${esc(institute)} • ${esc(classLabel)}</span>
                                ${meta.footerContact ? `<span class="tb-footer-contact">${esc(meta.footerContact)}</span>` : ''}
                            </div>
                        </div>
                        <div class="tb-footer-right-group">
                            ${footerHref ? `<a class="tb-footer-link" href="${esc(footerHref)}" target="_blank" rel="noopener noreferrer">🌐 ${esc(displayUrl || footerHref)}</a>` : ''}
                            <span class="tb-footer-num">${pageNum}</span>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        return `<div class="tb-pages-wrapper ${esc(fontCls + ' ' + sizeCls)}">${pagesHtml}</div>`;
    }

    function compressImageFile(file, opts) {
        const cfg = opts || {};
        const maxWidth = Number(cfg.maxWidth || 720);
        const maxHeight = Number(cfg.maxHeight || 720);
        const quality = Number(cfg.quality || 0.72);
        const keepPng = Boolean(cfg.keepPng && file && /png$/i.test(file.type || file.name || ''));

        return new Promise(function (resolve, reject) {
            if (!file) {
                reject(new Error('No file selected'));
                return;
            }
            const reader = new FileReader();
            reader.onload = function (ev) {
                const img = new Image();
                img.onload = function () {
                    const w = img.width || 1;
                    const h = img.height || 1;
                    const scale = Math.min(1, maxWidth / w, maxHeight / h);
                    const tw = Math.max(1, Math.round(w * scale));
                    const th = Math.max(1, Math.round(h * scale));
                    const canvas = global.document.createElement('canvas');
                    canvas.width = tw;
                    canvas.height = th;
                    const ctx = canvas.getContext('2d');
                    if (!keepPng) {
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, tw, th);
                    }
                    ctx.drawImage(img, 0, 0, tw, th);
                    const mime = keepPng ? 'image/png' : 'image/jpeg';
                    const dataUrl = canvas.toDataURL(mime, quality);
                    resolve({
                        dataUrl: dataUrl,
                        width: tw,
                        height: th,
                        approxKb: Math.round((dataUrl.length * 3) / 4 / 1024)
                    });
                };
                img.onerror = function () { reject(new Error('Invalid image file')); };
                img.src = ev.target.result;
            };
            reader.onerror = function () { reject(new Error('Could not read file')); };
            reader.readAsDataURL(file);
        });
    }

    const SAMPLE_CHAPTER_TEXT = `# यूरोप एवं राष्ट्रवाद का अर्थ :-
- यूरोप :- यूरोप एक महादेश है, जिसके अंतर्गत फ्रांस, इटली, जर्मनी, यूनान, ऑस्ट्रिया, प्रशा, इंग्लैंड, पोलैंड आदि देश आते हैं।
- राष्ट्रवाद :- राष्ट्रवाद एक ऐसी भावना है जो किसी विशेष भौगोलिक, सांस्कृतिक या सामाजिक परिवेश में रहने वाले लोगों में प्रेम, निष्ठा और एकता की वाहक बनती है।
- आधुनिक विश्व में राजनीतिक पुनर्जागरण का सबसे बड़ा परिणाम राष्ट्रवाद है।

# 1789 ई० की फ्रांसीसी क्रांति :-
- 1774 ई० में लुई 16वाँ (बूर्बो राजवंश) फ्रांस का शासक बना।
- 1789 ई० की फ्रांसीसी क्रांति लुई 16वाँ के निरंकुश शासनकाल में हुई।
- क्रांति का प्रमुख नारा 'स्वतंत्रता, समानता और बंधुत्व' था।

# नेपोलियन बोनापार्ट और राष्ट्रवाद :-
- नेपोलियन ने 1804 ई० में नागरिक संहिता (नेपोलियन कोड) लागू की।
- 1815 ई० में वाटरलू के युद्ध में नेपोलियन की अंतिम हार हुई।

★ प्रमुख निर्णय :
फ्रांस में पुनः बूर्बो वंश की स्थापना हुई और लुई 18वाँ राजा बना।
- 1815 से 1848 ई० तक का समय 'मेटरनिख युग' कहलाता है।
> मेटरनिख का कथन :- "यदि फ्रांस छींकता है तो पूरे यूरोप को जुकाम हो जाता है।"

# इटली का एकीकरण (Unification of Italy) :-
| राज्य | शासक वंश / नियंत्रण | मुख्य विशेषता |
| --- | --- | --- |
| सार्डिनिया-पीडमॉन्ट | सेवॉय वंश | एकीकरण का नेतृत्वकर्ता राज्य |
| लोम्बार्डी-वेनेशिया | ऑस्ट्रिया | सीधा विदेशी नियंत्रण |
| मध्य इटली के राज्य | पोप | धार्मिक सत्ता का केंद्र |

---page---

# जर्मनी का एकीकरण (Unification of Germany) :-
- जर्मनी लगभग 300 छोटे-बड़े राज्यों में बँटा था, जिनमें प्रशा सबसे शक्तिशाली था।
- 1834 ई० में व्यापारियों की आर्थिक संस्था 'ज़ॉलवेराइन' की स्थापना हुई।
- 1862 ई० में बिस्मार्क ने 'रक्त एवं लौह' की नीति अपनाई।

भाग 2 :- महत्वपूर्ण वस्तुनिष्ठ प्रश्न (PYQ • VVI)
इटली एवं जर्मनी वर्तमान में किस महादेश के अंतर्गत आते हैं? [2019]
उत्तर:- यूरोप

फ्रांस में किस शासन वंश की पुनर्स्थापना वियना कांग्रेस द्वारा की गई थी? [2014, 2022]
उत्तर:- बूर्बो वंश

'रक्त एवं लौह' की नीति का अवलंबन किसने किया था? [2011, 2017, 2020]
उत्तर:- बिस्मार्क`;

    global.DJCCNoteRenderer = {
        FONT_OPTIONS,
        SIZE_OPTIONS,
        HEADING_STYLES,
        DEFAULT_BRANDING,
        mergeMeta,
        compressImageFile,
        buildTextbookHtml,
        SAMPLE_CHAPTER_TEXT
    };
})(window);
