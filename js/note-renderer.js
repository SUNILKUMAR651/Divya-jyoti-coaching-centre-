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

    function fmtRichInline(rawText) {
        let html = global.DJCCData && global.DJCCData.formatScienceText
            ? global.DJCCData.formatScienceText(rawText)
            : esc(rawText);

        // Bold: **text**
        html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

        // Exam year tags like [2019] or [2014, 2022]
        html = html.replace(/\[((?:\d{4}\s*,?\s*)+)\]/g, '<span class="tb-exam-tag">[$1]</span>');

        // Highlight dates/years like "1789 ई०", "1815 ई.", "25 जुलाई 1830"
        html = html.replace(/\b((?:1[5-9]|20)\d{2}\s*(?:ई०|ई\.|ईस्वी)?)/g, '<span class="tb-year-hl">$1</span>');

        // Highlight key leading label like "यूरोप :-", "परिणाम :-", "नोट :-", "उत्तर:-"
        html = html.replace(/^([^<:\-]{2,28}?\s*:\-?)\s*/, function (full, lbl) {
            const isAns = /^(?:उत्तर|ans(?:wer)?)\s*:/i.test(lbl.trim());
            return `<span class="tb-key-label${isAns ? ' ans-label' : ''}">${lbl}</span> `;
        });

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

    function renderPageContentHtml(pageText, startColorIndex) {
        const lines = String(pageText || '').replace(/\r\n/g, '\n').split('\n');
        let html = '';
        let colorIdx = startColorIndex || 0;
        let headingCount = 0;
        let i = 0;

        while (i < lines.length) {
            const raw = lines[i];
            const trimmed = raw.trim();

            if (!trimmed) {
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

            // Answer line: "उत्तर:- ..." or "Ans: ..."
            if (/^(?:उत्तर|Ans(?:wer)?)\s*[:\-]/i.test(trimmed)) {
                html += `<div class="tb-qa-a">${fmtRichInline(trimmed)}</div>`;
                i++;
                continue;
            }

            // Question line in Q&A section: "Q1. ..." or ends with "?" and next line starts with उत्तर/Ans
            const nextTrimmed = (i + 1 < lines.length) ? lines[i + 1].trim() : '';
            if (/^(?:Q\s*\d+|प्रश्न\s*\d+)\s*[.):\-]/i.test(trimmed) ||
                (/\?\s*(?:\[[\d,\s]+\])?$/.test(trimmed) && /^(?:उत्तर|Ans(?:wer)?)\s*[:\-]/i.test(nextTrimmed))) {
                html += `<div class="tb-qa-q">${fmtRichInline(trimmed)}</div>`;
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
     * Supports note.meta: { instituteName, subjectLabel, classLabel, chapterNo, chapterTitle, columns, showWatermark }
     */
    function buildTextbookHtml(note) {
        const meta = note.meta || {};
        const institute = meta.instituteName || 'दिव्य ज्योति कोचिंग सेंटर';
        const subjectLabel = meta.subjectLabel || note.badge || 'Notes';
        const classLabel = meta.classLabel || 'Class - 10th';
        const chapterNo = String(meta.chapterNo || '').trim();
        const chapterTitle = meta.chapterTitle || note.title || '';
        const columns = meta.columns === 1 ? 'cols-1' : 'cols-2';
        const showWatermark = meta.showWatermark !== false;

        // Split pages by explicit marker: ---page--- or ===PAGE=== or ---
        const rawPages = String(note.contentText || '')
            .split(/\n\s*(?:---page---|===page===|\[page\])\s*\n/i)
            .map(p => p.trim())
            .filter(Boolean);

        const pages = rawPages.length ? rawPages : [''];
        let runningColorIdx = 0;

        const pagesHtml = pages.map((pageText, pIdx) => {
            const pageNum = pIdx + 1;
            const rendered = renderPageContentHtml(pageText, runningColorIdx);
            runningColorIdx = rendered.nextColorIndex;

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

            const wmHtml = showWatermark ? `
                <div class="tb-watermark">
                    <img src="images/djcc-logo.jpg" alt="">
                </div>
            ` : '';

            return `
                <article class="tb-page">
                    ${wmHtml}
                    <div class="tb-page-header">
                        <div class="tb-header-left">${esc(subjectLabel)}</div>
                        <div class="tb-header-center">${esc(institute)}</div>
                        <div class="tb-header-right">${esc(classLabel)}</div>
                    </div>
                    ${bannerHtml}
                    <div class="tb-page-body ${columns}">
                        ${rendered.html || '<p class="tb-para" style="color:#64748b;">यहाँ आपका नोट्स दिखाई देगा...</p>'}
                    </div>
                    <div class="tb-page-footer">
                        <span>${esc(institute)} • ${esc(classLabel)}</span>
                        <span class="tb-footer-num">${pageNum}</span>
                    </div>
                </article>
            `;
        }).join('');

        return `<div class="tb-pages-wrapper">${pagesHtml}</div>`;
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
        buildTextbookHtml,
        SAMPLE_CHAPTER_TEXT
    };
})(window);
