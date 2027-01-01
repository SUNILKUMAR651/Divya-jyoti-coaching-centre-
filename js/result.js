/**
 * DIVYA JYOTI COACHING CENTRE - Official Result Portal Logic
 * - Lists all published Result Notices & Exams
 * - Roll Number (or Name) instant lookup
 * - Real Official Board-Style Marksheet Card (Subject-wise, Grade, Division, Rank, Percentile)
 * - PDF / DOC / DOCX / Google Drive viewer & download fallback
 * - Print / Save as PDF & WhatsApp Result Share
 */

document.addEventListener("DOMContentLoaded", async function () {
    var D = window.DJCCData;
    var esc = function (s) { return D.escapeHtml(s); };
    var params = new URLSearchParams(window.location.search);
    var requestedId = params.get("id") || "";
    var requestedRoll = params.get("roll") || "";

    var examSelect = document.getElementById("rp-exam-select");
    var searchForm = document.getElementById("rp-search-form");
    var rollInput = document.getElementById("rp-roll-input");
    var statsStrip = document.getElementById("rp-exam-stats-strip");
    var errorMsg = document.getElementById("rp-error-msg");
    var loadingBox = document.getElementById("rp-loading-box");
    var emptyBox = document.getElementById("rp-empty-box");
    var marksheetWrap = document.getElementById("rp-marksheet-wrap");
    var attachmentCard = document.getElementById("rp-attachment-card");
    var meritCard = document.getElementById("rp-merit-card");
    var meritTbody = document.getElementById("rp-merit-tbody");
    var meritToggleBtn = document.getElementById("rp-merit-toggle");
    var meritPrintBtn = document.getElementById("rp-merit-print-btn");
    var meritSearchInput = document.getElementById("rp-merit-search");
    var meritFilterSelect = document.getElementById("rp-merit-filter");
    var meritSortSelect = document.getElementById("rp-merit-sort");
    var meritCountEl = document.getElementById("rp-merit-count");
    var viewAllBtn = document.getElementById("rp-view-all-btn");
    var seeAllFromCardBtn = document.getElementById("rp-btn-see-all");

    var allNotices = [];
    var resultNotices = [];
    var activeNotice = null;
    var activeParsed = null;
    var activeStudent = null;
    var meritShowAll = true;

    function fmtNum(n) {
        var num = Number(n || 0);
        return Math.floor(num) === num ? String(num) : String(Math.round(num * 100) / 100);
    }

    function medalHtml(rank) {
        if (rank === 1) return "🥇 #1";
        if (rank === 2) return "🥈 #2";
        if (rank === 3) return "🥉 #3";
        return "#" + rank;
    }

    function getDrivePreviewUrl(url) {
        var raw = String(url || "").trim();
        var m = raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (m) return "https://drive.google.com/file/d/" + m[1] + "/preview";
        var m2 = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        if (raw.indexOf("drive.google.com") !== -1 && m2) return "https://drive.google.com/file/d/" + m2[1] + "/preview";
        return raw;
    }

    function getDriveDownloadUrl(url) {
        var raw = String(url || "").trim();
        var m = raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (m) return "https://drive.google.com/uc?export=download&id=" + m[1];
        return raw;
    }

    function showError(msg) {
        if (!errorMsg) return;
        if (!msg) {
            errorMsg.style.display = "none";
            errorMsg.textContent = "";
        } else {
            errorMsg.style.display = "block";
            errorMsg.textContent = msg;
        }
    }

    function getParsedForNotice(notice) {
        if (!notice) return null;
        if (notice.resultData && Array.isArray(notice.resultData.students) && notice.resultData.students.length) {
            return notice.resultData;
        }
        if (notice.resultText && String(notice.resultText).trim()) {
            return D.parsePublishedResultsText(notice.resultText, {
                className: notice.classLabel || "",
                defaultSubject: notice.defaultSubject || "Total Marks",
                defaultMaxMarks: Number(notice.defaultMaxMarks || 100),
                passingPercent: Number(notice.passingPercent || 33)
            });
        }
        return null;
    }

    function renderAttachmentSection(notice) {
        if (!notice || !notice.attachmentUrl) {
            attachmentCard.style.display = "none";
            return;
        }
        var url = String(notice.attachmentUrl || "").trim();
        var fileType = String(notice.attachmentType || "pdf").toLowerCase();
        var fileName = notice.attachmentName || (notice.title + (fileType === "doc" ? ".doc" : ".pdf"));
        var isDataUrl = /^data:/i.test(url);
        var isDoc = fileType === "doc" || /\.(docx?|rtf)(\?|$)/i.test(url) || /^data:application\/(msword|vnd\.openxmlformats)/i.test(url);
        var isPdf = !isDoc && (fileType === "pdf" || /\.pdf(\?|$)/i.test(url) || /^data:application\/pdf/i.test(url) || url.indexOf("drive.google.com") !== -1);

        var badge = document.getElementById("rp-att-badge");
        badge.className = isDoc ? "rp-att-badge doc" : "rp-att-badge";
        badge.innerHTML = isDoc
            ? '<i class="fas fa-file-word"></i> Official DOC / DOCX File'
            : '<i class="fas fa-file-pdf"></i> Official PDF / Document';

        document.getElementById("rp-att-title").textContent = notice.attachmentName || notice.title;
        document.getElementById("rp-att-desc").textContent = notice.description || "नीचे आधिकारिक फ़ाइल देखें या डाउनलोड करें।";

        var openBtn = document.getElementById("rp-att-open");
        var dlBtn = document.getElementById("rp-att-download");
        var dlUrl = isDataUrl ? url : getDriveDownloadUrl(url);
        dlBtn.href = dlUrl;
        if (isDataUrl) {
            dlBtn.setAttribute("download", fileName);
            dlBtn.removeAttribute("target");
            openBtn.style.display = isPdf ? "inline-flex" : "none";
        } else {
            dlBtn.removeAttribute("download");
            dlBtn.setAttribute("target", "_blank");
            dlBtn.setAttribute("rel", "noopener noreferrer");
            openBtn.style.display = "inline-flex";
        }
        openBtn.href = isDataUrl ? url : url;

        var preview = document.getElementById("rp-att-preview");
        if (isPdf) {
            var src = isDataUrl ? url : getDrivePreviewUrl(url);
            preview.innerHTML = '<iframe src="' + esc(src) + '" title="Result Document Preview"></iframe>';
        } else {
            preview.innerHTML =
                '<div class="rp-doc-box">' +
                    '<i class="fas fa-file-word"></i>' +
                    '<h4>' + esc(fileName) + '</h4>' +
                    '<p style="margin:6px 0 14px; font-size:0.86rem;">DOC/DOCX फ़ाइल को देखने के लिए नीचे Download बटन दबाकर अपने फ़ोन/कंप्यूटर में खोलें।</p>' +
                '</div>';
        }
        attachmentCard.style.display = "block";
    }

    function isObjSubjMode(notice) {
        return Boolean(notice && notice.displayMode === "obj-subj");
    }

    function renderResultPoster(notice, parsed) {
        // Red/Gold poster hidden per user preference — keep Official Marksheet & Logo table layout
        var posterWrap = document.getElementById("rp-poster-wrap");
        var posterRoot = document.getElementById("rp-poster-root");
        if (posterWrap) posterWrap.style.display = "none";
        if (posterRoot) posterRoot.innerHTML = "";
    }

    function renderMeritList() {
        if (!activeParsed || !activeParsed.students || !activeParsed.students.length) {
            meritCard.style.display = "none";
            return;
        }
        var objSubj = isObjSubjMode(activeNotice);
        var hasAnyObj = false;
        var hasAnySubj = false;
        if (objSubj) {
            for (var hi = 0; hi < activeParsed.students.length; hi++) {
                var hs = activeParsed.students[hi];
                if (hs && hs.objective !== null && hs.objective !== undefined) hasAnyObj = true;
                if (hs && hs.subjective !== null && hs.subjective !== undefined) hasAnySubj = true;
                if (hasAnyObj && hasAnySubj) break;
            }
        }
        var showObjCol = objSubj && hasAnyObj;
        var showSubjCol = objSubj && hasAnySubj;
        var showFormulaCol = showObjCol && showSubjCol;
        var nObjMaxHead = activeNotice && activeNotice.objMax ? Number(activeNotice.objMax) : 0;
        var nSubjMaxHead = activeNotice && activeNotice.subjMax ? Number(activeNotice.subjMax) : 0;

        var theadEl = document.getElementById("rp-merit-thead");
        if (theadEl) {
            if (objSubj) {
                theadEl.innerHTML =
                    '<tr>' +
                        '<th class="col-rank">Rank</th>' +
                        '<th class="left col-name"><span class="lbl-desk">Student Name</span><span class="lbl-mob">Name</span></th>' +
                        (showObjCol ? ('<th class="col-num"><span class="lbl-desk">Objective</span><span class="lbl-mob">Obj' + (nObjMaxHead > 0 ? '<br><small>/' + fmtNum(nObjMaxHead) + '</small>' : '') + '</span></th>') : '') +
                        (showSubjCol ? ('<th class="col-num"><span class="lbl-desk">Subjective</span><span class="lbl-mob">Subj' + (nSubjMaxHead > 0 ? '<br><small>/' + fmtNum(nSubjMaxHead) + '</small>' : '') + '</span></th>') : '') +
                        (showFormulaCol ? '<th class="col-hide-mobile">Formula</th>' : '') +
                        '<th class="col-total">Total</th>' +
                        '<th class="no-print col-act"><span class="lbl-desk">Action</span><span class="lbl-mob">Card</span></th>' +
                    '</tr>';
            } else {
                theadEl.innerHTML =
                    '<tr>' +
                        '<th class="col-rank">Rank</th>' +
                        '<th class="col-hide-mobile">Roll No.</th>' +
                        '<th class="left col-name"><span class="lbl-desk">Student Name</span><span class="lbl-mob">Student</span></th>' +
                        '<th class="col-total"><span class="lbl-desk">Marks</span><span class="lbl-mob">Marks</span></th>' +
                        '<th class="col-hide-mobile">Percent</th>' +
                        '<th class="col-hide-mobile">Grade / Status</th>' +
                        '<th class="no-print col-act"><span class="lbl-desk">Action</span><span class="lbl-mob">Card</span></th>' +
                    '</tr>';
            }
        }
        var total = activeParsed.students.length;
        var q = meritSearchInput ? meritSearchInput.value.trim().toLowerCase() : "";
        var statusFilter = meritFilterSelect ? meritFilterSelect.value : "all";
        var sortBy = meritSortSelect ? meritSortSelect.value : "rank";

        var list = activeParsed.students.filter(function (s) {
            if (statusFilter === "pass" && !s.passed) return false;
            if (statusFilter === "fail" && s.passed) return false;
            if (q) {
                var hay = (String(s.roll || "") + " " + String(s.name || "") + " " + String(s.father || "")).toLowerCase();
                if (hay.indexOf(q) === -1) return false;
            }
            return true;
        }).slice();

        if (sortBy === "roll") {
            list.sort(function (a, b) {
                var na = parseFloat(String(a.roll || "").replace(/[^\d.]/g, ""));
                var nb = parseFloat(String(b.roll || "").replace(/[^\d.]/g, ""));
                if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
                return String(a.roll || "").localeCompare(String(b.roll || ""));
            });
        } else if (sortBy === "name") {
            list.sort(function (a, b) {
                return String(a.name || "").localeCompare(String(b.name || ""));
            });
        } else {
            list.sort(function (a, b) {
                if (a.rank !== b.rank) return a.rank - b.rank;
                return String(a.name || "").localeCompare(String(b.name || ""));
            });
        }

        if (meritCountEl) {
            meritCountEl.textContent = list.length === total
                ? (total + " Students")
                : (list.length + " / " + total + " Shown");
        }

        var limit = meritShowAll ? list.length : Math.min(10, list.length);
        var slice = list.slice(0, limit);

        if (objSubj) {
            var nObjMax = nObjMaxHead;
            var nSubjMax = nSubjMaxHead;
            var nTotMax = (nObjMax > 0 && nSubjMax > 0) ? (nObjMax + nSubjMax) : (activeNotice && activeNotice.defaultMaxMarks ? Number(activeNotice.defaultMaxMarks) : 80);
            var osColSpan = 4 + (showObjCol ? 1 : 0) + (showSubjCol ? 1 : 0) + (showFormulaCol ? 1 : 0);
            meritTbody.innerHTML = slice.length ? slice.map(function (s, idx) {
                var displayRank = s.rank || (idx + 1);
                var objFull = (s.objective !== null && s.objective !== undefined) ? (nObjMax > 0 ? (fmtNum(s.objective) + "/" + fmtNum(nObjMax)) : fmtNum(s.objective)) : "—";
                var objShort = (s.objective !== null && s.objective !== undefined) ? fmtNum(s.objective) : "—";
                var subjFull = (s.subjective !== null && s.subjective !== undefined) ? (nSubjMax > 0 ? (fmtNum(s.subjective) + "/" + fmtNum(nSubjMax)) : fmtNum(s.subjective)) : "—";
                var subjShort = (s.subjective !== null && s.subjective !== undefined) ? fmtNum(s.subjective) : "—";
                var formula = (s.hasObjSubj && s.objective !== null && s.subjective !== null)
                    ? (fmtNum(s.objective) + " + " + fmtNum(s.subjective) + " = " + fmtNum(s.totalObtained))
                    : fmtNum(s.totalObtained);
                var tierCls = displayRank <= 3 ? "os-row-gold" : (displayRank <= 10 ? "os-row-green" : "");
                var statusCls = s.passed ? "pass" : "fail";
                return (
                    '<tr class="rp-merit-row ' + tierCls + '" data-roll="' + esc(s.roll) + '">' +
                        '<td class="col-rank"><strong>' + (displayRank <= 3 ? ('★' + displayRank) : displayRank) + '</strong></td>' +
                        '<td class="left col-name"><strong>' + esc(s.name) + '</strong>' +
                            '<span class="mob-subline">' +
                                (s.roll ? ('Roll ' + esc(s.roll) + ' • ') : '') +
                                esc(s.percent) + '% • <span class="mob-st ' + statusCls + '">' + (s.passed ? 'PASS' : 'FAIL') + '</span>' +
                            '</span>' +
                        '</td>' +
                        (showObjCol ? ('<td class="col-num"><span class="lbl-desk">' + esc(objFull) + '</span><span class="lbl-mob">' + esc(objShort) + '</span></td>') : '') +
                        (showSubjCol ? ('<td class="col-num"><span class="lbl-desk">' + esc(subjFull) + '</span><span class="lbl-mob">' + esc(subjShort) + '</span></td>') : '') +
                        (showFormulaCol ? ('<td class="col-hide-mobile" style="font-weight:700;color:#1e3a8a;">' + esc(formula) + '</td>') : '') +
                        '<td class="col-total"><strong class="tot-val">' + fmtNum(s.totalObtained) + '<span class="tot-max">/' + fmtNum(nTotMax) + '</span></strong></td>' +
                        '<td class="no-print col-act"><button type="button" class="rp-mini-btn" data-roll="' + esc(s.roll) + '" title="View Marksheet"><span class="lbl-desk">View Card</span><i class="fas fa-id-card lbl-mob"></i></button></td>' +
                    '</tr>'
                );
            }).join("") : '<tr><td colspan="' + osColSpan + '" style="text-align:center;color:#64748b;padding:18px;">इस फ़िल्टर से कोई छात्र नहीं मिला।</td></tr>';
        } else {
            meritTbody.innerHTML = slice.length ? slice.map(function (s) {
                var isSel = activeStudent && activeStudent.rollKey === s.rollKey;
                var statusCls = s.passed ? "pass" : "fail";
                return (
                    '<tr class="rp-merit-row ' + (isSel ? 'is-selected' : '') + '" data-roll="' + esc(s.roll) + '">' +
                        '<td class="col-rank"><strong>' + medalHtml(s.rank) + '</strong></td>' +
                        '<td class="col-hide-mobile">' + esc(s.roll) + '</td>' +
                        '<td class="left col-name"><strong>' + esc(s.name) + '</strong>' +
                            (s.father ? ' <small class="lbl-desk" style="color:#64748b;">(S/O ' + esc(s.father) + ')</small>' : '') +
                            '<span class="mob-subline">Roll ' + esc(s.roll) + ' • ' + esc(s.percent) + '% • <span class="mob-st ' + statusCls + '">' + esc(s.grade) + ' ' + (s.passed ? 'PASS' : 'FAIL') + '</span></span>' +
                        '</td>' +
                        '<td class="col-total"><strong class="tot-val">' + fmtNum(s.totalObtained) + '<span class="tot-max">/' + fmtNum(s.totalMax) + '</span></strong></td>' +
                        '<td class="col-hide-mobile"><strong>' + s.percent + '%</strong></td>' +
                        '<td class="col-hide-mobile"><span class="ms-pill ' + statusCls + '">' + esc(s.grade) + ' • ' + (s.passed ? 'PASS' : 'FAIL') + '</span></td>' +
                        '<td class="no-print col-act"><button type="button" class="rp-mini-btn" data-roll="' + esc(s.roll) + '" title="View Marksheet"><span class="lbl-desk">View Card</span><i class="fas fa-id-card lbl-mob"></i></button></td>' +
                    '</tr>'
                );
            }).join("") : '<tr><td colspan="7" style="text-align:center;color:#64748b;padding:18px;">इस फ़िल्टर से कोई छात्र नहीं मिला।</td></tr>';
        }

        meritTbody.querySelectorAll(".rp-mini-btn").forEach(function (btn) {
            btn.addEventListener("click", function (ev) {
                ev.stopPropagation();
                var r = btn.getAttribute("data-roll");
                rollInput.value = r;
                lookupAndRender(r, true);
            });
        });
        meritTbody.querySelectorAll(".rp-merit-row").forEach(function (row) {
            row.addEventListener("click", function () {
                var r = row.getAttribute("data-roll");
                if (!r) return;
                rollInput.value = r;
                lookupAndRender(r, true);
            });
        });

        if (meritToggleBtn) {
            if (list.length > 10) {
                meritToggleBtn.style.display = "inline-flex";
                meritToggleBtn.innerHTML = meritShowAll
                    ? '<i class="fas fa-compress"></i> Show Top 10'
                    : '<i class="fas fa-list"></i> Show All (' + list.length + ')';
            } else {
                meritToggleBtn.style.display = "none";
            }
        }
        var printSub = document.getElementById("rp-merit-print-sub");
        if (printSub && activeNotice) {
            printSub.textContent = activeNotice.title + (activeNotice.classLabel ? (" • " + activeNotice.classLabel) : "") +
                " • Total: " + total + " Students • Pass Rate: " + activeParsed.passRate + "% • Date: " + (activeNotice.date || "");
        }
        meritCard.style.display = "block";
    }

    function renderMarksheet(student) {
        activeStudent = student;
        var notice = activeNotice;
        var parsed = activeParsed;

        var seal = document.getElementById("ms-status-seal");
        seal.textContent = student.passed ? "PASS" : "FAIL";
        seal.className = student.passed ? "ms-status-seal" : "ms-status-seal fail";

        document.getElementById("ms-exam-title").textContent = notice.title;
        document.getElementById("ms-exam-meta").textContent =
            (notice.classLabel ? (notice.classLabel + " • ") : "") +
            "Exam / Notice Date: " + (notice.date || notice.createdAt.slice(0, 10));

        // Candidate Info Grid
        var cells = [
            { label: "Roll Number (रोल नं.)", value: student.roll, cls: "highlight" },
            { label: "Student Name (छात्र का नाम)", value: student.name, cls: "" },
            { label: "Rank / Position (रैंक)", value: "#" + student.rank + " of " + parsed.totalStudents, cls: "highlight" }
        ];
        if (student.father) cells.push({ label: "Father's Name (पिता का नाम)", value: student.father, cls: "" });
        if (student.mother) cells.push({ label: "Mother's Name (माता का नाम)", value: student.mother, cls: "" });
        cells.push({ label: "Class / Batch (कक्षा)", value: student.className || notice.classLabel || "—", cls: "" });
        if (student.attendance) cells.push({ label: "Attendance (उपस्थिति)", value: student.attendance, cls: "" });
        cells.push({ label: "Percentile", value: student.percentile + "%", cls: "" });

        document.getElementById("ms-candidate-grid").innerHTML = cells.map(function (c) {
            return '<div class="ms-info-cell ' + c.cls + '"><span>' + esc(c.label) + '</span><strong>' + esc(c.value) + '</strong></div>';
        }).join("");

        // Recompute subject percent/passMarks/status dynamically so even older saved notices show accurate % and PASS/FAIL!
        var passPct = Math.min(100, Math.max(1, Number(notice.passingPercent || 33)));
        var cfgObjMax = Number(notice.objMax || 0);
        var cfgSubjMax = Number(notice.subjMax || 0);
        var cfgObjPass = (notice.objPass !== undefined && notice.objPass !== null && notice.objPass !== "") ? Number(notice.objPass) : null;
        var cfgSubjPass = (notice.subjPass !== undefined && notice.subjPass !== null && notice.subjPass !== "") ? Number(notice.subjPass) : null;

        var rawSubjects = student.subjects || [];
        var hasObjAndSubj = rawSubjects.some(function (s) { return /^(?:obj|objective|वस्तुनिष्ठ)/i.test(String(s.name || "")); }) &&
                            rawSubjects.some(function (s) { return /^(?:subj|subjective|विषयनिष्ठ|सब्जेक्टिव)/i.test(String(s.name || "")); });
        var allPass = true;
        var calcTotalObt = 0;
        var calcTotalMax = 0;
        var subjects = rawSubjects.map(function (sb) {
            var nm = String(sb.name || "").toLowerCase();
            var mx = Number(sb.maxMarks || 100);
            var obt = Number(sb.obtained || 0);
            var pm = null;
            if (/^(?:obj|objective|वस्तुनिष्ठ)/.test(nm)) {
                if (cfgObjMax > 0) mx = cfgObjMax;
                pm = cfgObjPass !== null ? cfgObjPass : Math.round((mx * passPct) / 100);
            } else if (/^(?:subj|subjective|विषयनिष्ठ|सब्जेक्टिव)/.test(nm)) {
                if (cfgSubjMax > 0) mx = cfgSubjMax;
                pm = cfgSubjPass !== null ? cfgSubjPass : Math.round((mx * passPct) / 100);
            } else {
                pm = Math.round((mx * passPct) / 100);
            }
            var sp = mx > 0 ? Math.round((obt / mx) * 1000) / 10 : 0;
            var ok = obt >= pm;
            if (!ok) allPass = false;
            calcTotalObt += obt;
            calcTotalMax += mx;
            var grd = sp >= 90 ? "A+" : sp >= 80 ? "A" : sp >= 70 ? "B+" : sp >= 60 ? "B" : sp >= 45 ? "C" : sp >= 30 ? "D" : "F";
            return { name: sb.name, maxMarks: mx, passMarks: pm, obtained: obt, percent: sp, grade: grd, status: ok ? "PASS" : "FAIL" };
        });

        var totObt = subjects.length ? Math.round(calcTotalObt * 100) / 100 : student.totalObtained;
        var totMax = subjects.length ? Math.round(calcTotalMax * 100) / 100 : student.totalMax;
        var totPassMarks = Math.round((totMax * passPct) / 100);
        var totPct = totMax > 0 ? Math.round((totObt / totMax) * 1000) / 10 : student.percent;
        // PASS/FAIL depends ONLY on Grand Total vs Passing Marks for Obj+Subj tests!
        var totPassed = hasObjAndSubj ? (totObt >= totPassMarks) : (allPass && totPct >= passPct);
        var totGrade = totPct >= 90 ? "A+" : totPct >= 80 ? "A" : totPct >= 70 ? "B+" : totPct >= 60 ? "B" : totPct >= 45 ? "C" : totPct >= 30 ? "D" : "F";
        var totDiv = !totPassed ? "Fail (Need Practice)" : totPct >= 75 ? "1st Division (Distinction)" : totPct >= 60 ? "1st Division" : totPct >= 45 ? "2nd Division" : "3rd Division";

        var seal = document.getElementById("ms-status-seal");
        seal.textContent = totPassed ? "PASS" : "FAIL";
        seal.className = totPassed ? "ms-status-seal" : "ms-status-seal fail";

        document.getElementById("ms-subjects-tbody").innerHTML = subjects.map(function (sb, i) {
            var isPass = sb.status !== "FAIL";
            var passCell = hasObjAndSubj ? "—" : fmtNum(sb.passMarks);
            var statusDesk = hasObjAndSubj
                ? '<span style="color:#64748b;font-weight:600;">—</span>'
                : '<span class="ms-pill ' + (isPass ? 'pass' : 'fail') + '">' + (isPass ? 'PASS' : 'FAIL') + '</span>';
            var statusMob = hasObjAndSubj
                ? '<span class="ms-pill grade">' + esc(sb.grade) + '</span>'
                : ('<span class="ms-pill grade">' + esc(sb.grade) + '</span> <span class="ms-pill ' + (isPass ? 'pass' : 'fail') + '">' + (isPass ? 'PASS' : 'FAIL') + '</span>');
            var passSubMob = hasObjAndSubj ? '' : ('<span class="mob-subline">Pass: ' + fmtNum(sb.passMarks) + '</span>');
            return (
                '<tr>' +
                    '<td class="col-hide-mobile">' + (i + 1) + '</td>' +
                    '<td class="left ms-col-subj"><strong>' + esc(sb.name) + '</strong>' + passSubMob + '</td>' +
                    '<td class="ms-col-num">' + fmtNum(sb.maxMarks) + '</td>' +
                    '<td class="col-hide-mobile">' + passCell + '</td>' +
                    '<td class="ms-col-num"><strong>' + fmtNum(sb.obtained) + '</strong></td>' +
                    '<td class="ms-col-pct">' + sb.percent + '%</td>' +
                    '<td class="col-hide-mobile"><span class="ms-pill grade">' + esc(sb.grade) + '</span></td>' +
                    '<td class="ms-col-res"><span class="lbl-desk">' + statusDesk + '</span><span class="lbl-mob ms-mob-res">' + statusMob + '</span></td>' +
                '</tr>'
            );
        }).join("");

        document.getElementById("ms-subjects-tfoot").innerHTML = (
            '<tr>' +
                '<td class="col-hide-mobile"></td>' +
                '<td class="left ms-col-subj"><span class="lbl-desk">GRAND TOTAL (कुल योग)</span><span class="lbl-mob">GRAND TOTAL</span><span class="mob-subline">Pass: ' + fmtNum(totPassMarks) + '</span></td>' +
                '<td class="ms-col-num">' + fmtNum(totMax) + '</td>' +
                '<td class="col-hide-mobile">' + fmtNum(totPassMarks) + '</td>' +
                '<td class="ms-col-num">' + fmtNum(totObt) + '</td>' +
                '<td class="ms-col-pct">' + totPct + '%</td>' +
                '<td class="col-hide-mobile">' + esc(totGrade) + '</td>' +
                '<td class="ms-col-res"><span class="lbl-desk">' + (totPassed ? 'PASS' : 'FAIL') + '</span><span class="lbl-mob ms-mob-res"><span class="ms-pill grade">' + esc(totGrade) + '</span> <span class="ms-pill ' + (totPassed ? 'pass' : 'fail') + '">' + (totPassed ? 'PASS' : 'FAIL') + '</span></span></td>' +
            '</tr>'
        );

        // Summary KPI Strip
        document.getElementById("ms-summary-grid").innerHTML = (
            '<div class="ms-kpi blue"><span>Total Obtained</span><strong>' + fmtNum(totObt) + ' / ' + fmtNum(totMax) + '</strong></div>' +
            '<div class="ms-kpi ' + (totPassed ? 'green' : 'red') + '"><span>Percentage</span><strong>' + totPct + '%</strong></div>' +
            '<div class="ms-kpi gold"><span>Division / Grade</span><strong>' + esc(totDiv) + ' (' + esc(totGrade) + ')</strong></div>' +
            '<div class="ms-kpi ' + (totPassed ? 'green' : 'red') + '"><span>Final Status</span><strong>' + (totPassed ? 'PASS 🎉' : 'FAIL') + '</strong></div>'
        );

        var remBar = document.getElementById("ms-remarks-bar");
        if (student.remarks) {
            remBar.style.display = "block";
            remBar.innerHTML = '<strong><i class="fas fa-comment-dots"></i> Remarks:</strong> ' + esc(student.remarks);
        } else {
            remBar.style.display = "none";
        }

        document.getElementById("ms-verify-id").textContent = "Ref: " + (notice.id || "DJCC") + " / R-" + student.roll;
        document.getElementById("ms-published-date").textContent = "Published: " + (notice.date || String(notice.updatedAt || "").slice(0, 10));

        marksheetWrap.style.display = "block";
        renderMeritList();
    }

    function lookupAndRender(query, shouldScroll) {
        showError("");
        if (!activeParsed || !activeParsed.students.length) {
            showError("इस परीक्षा का रोल नंबर आधारित रिजल्ट टेक्स्ट अभी अपलोड नहीं है — नीचे मूल PDF/DOC फ़ाइल देखें।");
            return;
        }
        var stu = D.findStudentResult(activeParsed, query);
        if (!stu) {
            marksheetWrap.style.display = "none";
            showError('"' + query + '" से कोई छात्र नहीं मिला! कृपया सही Roll Number या पूरा नाम दर्ज करें।');
            return;
        }
        renderMarksheet(stu);
        if (shouldScroll) {
            try {
                marksheetWrap.scrollIntoView({ behavior: "smooth", block: "start" });
            } catch (e) {
                marksheetWrap.scrollIntoView(true);
            }
        }
    }

    function selectNotice(notice) {
        activeNotice = notice;
        activeParsed = getParsedForNotice(notice);
        activeStudent = null;
        meritShowAll = true;
        if (meritSearchInput) meritSearchInput.value = "";
        if (meritFilterSelect) meritFilterSelect.value = "all";
        if (meritSortSelect) meritSortSelect.value = "rank";
        marksheetWrap.style.display = "none";
        showError("");

        if (!notice) {
            searchForm.style.display = "none";
            statsStrip.style.display = "none";
            attachmentCard.style.display = "none";
            meritCard.style.display = "none";
            return;
        }

        document.title = notice.title + " | DJCC Official Result";
        document.getElementById("rp-exam-heading").textContent = notice.title;
        document.getElementById("rp-exam-sub").textContent = notice.description || "अपना Roll Number (या नाम) दर्ज करके आधिकारिक अंक-पत्र (Marksheet) देखें व प्रिंट करें।";

        if (activeParsed && activeParsed.totalStudents > 0) {
            var objSubj = isObjSubjMode(notice);
            searchForm.style.display = "flex";
            statsStrip.style.display = "flex";
            if (objSubj) {
                statsStrip.innerHTML =
                    '<span class="rp-stat-chip"><i class="fas fa-users"></i> ' + activeParsed.totalStudents + ' Students</span>' +
                    '<span class="rp-stat-chip top"><i class="fas fa-trophy"></i> Top Score: ' + (activeParsed.topper ? (esc(activeParsed.topper.name) + ' (' + fmtNum(activeParsed.topper.totalObtained) + ')') : '—') + '</span>';
            } else {
                statsStrip.innerHTML =
                    '<span class="rp-stat-chip"><i class="fas fa-users"></i> ' + activeParsed.totalStudents + ' Students</span>' +
                    '<span class="rp-stat-chip ok"><i class="fas fa-circle-check"></i> Pass Rate: ' + activeParsed.passRate + '%</span>' +
                    '<span class="rp-stat-chip"><i class="fas fa-chart-line"></i> Avg: ' + activeParsed.averagePercent + '%</span>' +
                    (activeParsed.topper ? '<span class="rp-stat-chip top"><i class="fas fa-trophy"></i> Topper: ' + esc(activeParsed.topper.name) + ' (' + activeParsed.topper.percent + '%)</span>' : '');
            }
            if (meritFilterSelect) meritFilterSelect.style.display = objSubj ? "none" : "";
            renderResultPoster(notice, activeParsed);
            renderMeritList();
        } else {
            searchForm.style.display = "none";
            statsStrip.style.display = "none";
            renderResultPoster(null, null);
            meritCard.style.display = "none";
        }

        renderAttachmentSection(notice);

        if (requestedRoll && activeParsed && activeParsed.totalStudents > 0) {
            rollInput.value = requestedRoll;
            lookupAndRender(requestedRoll, false);
            requestedRoll = "";
        }
    }

    searchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = rollInput.value.trim();
        if (!q) return;
        lookupAndRender(q, true);
    });

    examSelect.addEventListener("change", function () {
        var found = resultNotices.find(function (n) { return n.id === examSelect.value; });
        if (found) selectNotice(found);
    });

    document.getElementById("rp-btn-print").addEventListener("click", function () {
        window.print();
    });

    document.getElementById("rp-btn-reset").addEventListener("click", function () {
        marksheetWrap.style.display = "none";
        rollInput.value = "";
        rollInput.focus();
        try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { window.scrollTo(0, 0); }
    });

    document.getElementById("rp-btn-whatsapp").addEventListener("click", function () {
        if (!activeStudent || !activeNotice) return;
        var shareUrl = window.location.origin + window.location.pathname +
            "?id=" + encodeURIComponent(activeNotice.id) +
            "&roll=" + encodeURIComponent(activeStudent.roll);
        var msg = [
            "🏆 *Divya Jyoti Coaching Centre — Official Test Result*",
            "📘 Exam: *" + activeNotice.title + "*",
            "🆔 Roll No.: *" + activeStudent.roll + "*",
            "👤 Student: *" + activeStudent.name + "*",
            "📊 Total Marks: *" + fmtNum(activeStudent.totalObtained) + " / " + fmtNum(activeStudent.totalMax) + " (" + activeStudent.percent + "%)*",
            "🥇 Rank: *#" + activeStudent.rank + " / " + activeParsed.totalStudents + "* | Grade: *" + activeStudent.grade + "*",
            "✅ Status: *" + (activeStudent.passed ? "PASS" : "FAIL") + "*",
            "",
            "अपनी मार्कशीट देखें: " + shareUrl
        ].join("\n");
        window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
    });

    function jumpToAllResults() {
        meritShowAll = true;
        renderMeritList();
        if (meritCard && meritCard.style.display !== "none") {
            try { meritCard.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { meritCard.scrollIntoView(true); }
        }
    }

    if (viewAllBtn) viewAllBtn.addEventListener("click", jumpToAllResults);
    if (seeAllFromCardBtn) seeAllFromCardBtn.addEventListener("click", jumpToAllResults);

    if (meritToggleBtn) {
        meritToggleBtn.addEventListener("click", function () {
            meritShowAll = !meritShowAll;
            renderMeritList();
        });
    }

    if (meritSearchInput) meritSearchInput.addEventListener("input", renderMeritList);
    if (meritFilterSelect) meritFilterSelect.addEventListener("change", renderMeritList);
    if (meritSortSelect) meritSortSelect.addEventListener("change", renderMeritList);

    var posterPrintBtn = document.getElementById("rp-poster-print-btn");
    if (posterPrintBtn) {
        posterPrintBtn.addEventListener("click", function () {
            document.body.classList.add("print-poster");
            window.print();
            setTimeout(function () {
                document.body.classList.remove("print-poster");
            }, 300);
        });
    }
    var posterTableBtn = document.getElementById("rp-poster-table-btn");
    if (posterTableBtn) {
        posterTableBtn.addEventListener("click", jumpToAllResults);
    }

    if (meritPrintBtn) {
        meritPrintBtn.addEventListener("click", function () {
            var prevShow = meritShowAll;
            meritShowAll = true;
            renderMeritList();
            document.body.classList.add("print-merit");
            window.print();
            setTimeout(function () {
                document.body.classList.remove("print-merit");
                meritShowAll = prevShow;
                renderMeritList();
            }, 300);
        });
    }

    // Boot: load published notices/results from Supabase
    allNotices = await D.fetchNotices({ includeDrafts: false });
    resultNotices = allNotices.filter(function (n) {
        return n.category === "result" || Boolean(n.resultText) || Boolean(n.attachmentUrl);
    });

    loadingBox.style.display = "none";

    if (!resultNotices.length) {
        emptyBox.style.display = "block";
        document.getElementById("rp-selector-row").style.display = "none";
        return;
    }

    examSelect.innerHTML = resultNotices.map(function (n) {
        var catLbl = n.category === "result" ? "RESULT" : (D.NOTICE_CAT_LABELS[n.category] || "NOTICE");
        var cls = n.classLabel ? (" • " + n.classLabel) : "";
        return '<option value="' + esc(n.id) + '">[' + esc(catLbl) + '] ' + esc(n.title) + esc(cls) + ' (' + esc(n.date || "") + ')</option>';
    }).join("");

    var initial = resultNotices.find(function (n) { return n.id === requestedId; }) || resultNotices[0];
    examSelect.value = initial.id;
    selectNotice(initial);
});
