/**
 * DIVYA JYOTI COACHING CENTRE - Dedicated CBT Online Exam Engine
 * Testbook / RRB NTPC Style:
 * - Instructions Screen with 5-State Legend & Student Name
 * - Live Countdown Timer & Fullscreen Toggle
 * - 5-State Question Palette (Not Visited, Not Answered, Answered, Marked, Answered & Marked)
 * - Mark for Review & Next, Clear Response, Save & Next, Font Resize
 * - Responsive Mobile Drawer Palette
 * - Submit Summary Modal & Filterable Solutions Analysis
 */

document.addEventListener("DOMContentLoaded", async function () {
    const esc = (s) => window.DJCCData.escapeHtml(s);
    const fmtSci = (s) => window.DJCCData.formatScienceText ? window.DJCCData.formatScienceText(s) : esc(s);
    const params = new URLSearchParams(window.location.search);
    const quizId = params.get("id");

    let data = window.DJCCData.loadData();
    let quiz = data.quizzes.find(q => q.id === quizId);

    // If not in local cache (e.g. student opened link on another phone), fetch live from Supabase!
    if (!quiz && typeof window.DJCCData.syncFromCloud === "function") {
        document.getElementById("inst-title").textContent = "टेस्ट लोड हो रहा है... (Loading from Cloud)";
        data = await window.DJCCData.syncFromCloud();
        quiz = (data.quizzes || []).find(q => q.id === quizId);

        // One quick retry for slow mobile networks
        if (!quiz) {
            await new Promise(r => setTimeout(r, 700));
            data = await window.DJCCData.syncFromCloud();
            quiz = (data.quizzes || []).find(q => q.id === quizId);
        }
    }

    const instructionsScreen = document.getElementById("instructions-screen");
    const cbtScreen = document.getElementById("cbt-screen");
    const resultScreen = document.getElementById("result-screen");
    const errorScreen = document.getElementById("error-screen");

    if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
        instructionsScreen.style.display = "none";
        errorScreen.style.display = "flex";
        return;
    }

    // Admin Exam Settings
    const posMarks = Math.max(0.5, Number(quiz.positiveMarks || 1));
    const negMarks = Math.max(0, Number(quiz.negativeMarks || 0));
    const passPct = Math.min(100, Math.max(1, Number(quiz.passingPercent || 40)));
    const showExp = quiz.showExplanations !== false;
    const shuffleEnabled = Boolean(quiz.shuffleQuestions);
    const qLimit = Math.max(0, Number(quiz.questionLimit || 0));

    // Prepare active question set (supports Shuffle & Question Limit!)
    let activeQuestions = JSON.parse(JSON.stringify(quiz.questions));
    if (shuffleEnabled) {
        for (let i = activeQuestions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [activeQuestions[i], activeQuestions[j]] = [activeQuestions[j], activeQuestions[i]];
        }
    }
    if (qLimit > 0 && qLimit < activeQuestions.length) {
        activeQuestions = activeQuestions.slice(0, qLimit);
    }

    const labels = window.DJCCData.getHierarchyLabels(data, quiz);
    const hierarchyText = [labels.className, labels.subjectName, labels.branchName, labels.unitName]
        .filter(Boolean).join(" • ");

    // Populate Instructions Screen
    document.title = `${quiz.title} | DJCC Online Test`;
    document.getElementById("inst-badge").textContent = quiz.badge || "ONLINE CBT TEST";
    document.getElementById("inst-title").textContent = quiz.title;
    document.getElementById("inst-hierarchy").textContent = hierarchyText;
    document.getElementById("inst-q-count").textContent = activeQuestions.length;
    document.getElementById("inst-duration").textContent = `${quiz.timeLimit || 10} Min`;
    document.getElementById("inst-max-marks").textContent = `${(activeQuestions.length * posMarks).toFixed(posMarks % 1 ? 1 : 0)} Marks`;
    const markingEl = document.querySelector(".inst-meta-item:last-child strong");
    if (markingEl) markingEl.textContent = `+${posMarks} / -${negMarks}`;
    const posPill = document.querySelector(".mark-pill.pos");
    const negPill = document.querySelector(".mark-pill.neg");
    if (posPill) posPill.textContent = `+${posMarks}`;
    if (negPill) negPill.textContent = `-${negMarks}`;

    // Exam State
    const total = activeQuestions.length;
    let answers = new Array(total).fill(null);        // selected option index or null
    let visited = new Array(total).fill(false);       // whether user opened question
    let marked = new Array(total).fill(false);        // marked for review flag
    let currentIdx = 0;
    let totalSeconds = Math.max(1, Number(quiz.timeLimit || 10)) * 60;
    let secondsLeft = totalSeconds;
    let timerHandle = null;
    let fontSizePx = 16;
    let candidateName = "Student";
    let reviewFilter = "all";

    function formatHMS(sec) {
        const s = Math.max(0, sec);
        const h = String(Math.floor(s / 3600)).padStart(2, "0");
        const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
        const r = String(s % 60).padStart(2, "0");
        return `${h}:${m}:${r}`;
    }

    function formatMS(sec) {
        const s = Math.max(0, sec);
        const m = String(Math.floor(s / 60)).padStart(2, "0");
        const r = String(s % 60).padStart(2, "0");
        return `${m}:${r}`;
    }

    function getQuestionState(i) {
        const hasAns = answers[i] !== null;
        if (hasAns && marked[i]) return "answered-marked";
        if (marked[i]) return "marked";
        if (hasAns) return "answered";
        if (visited[i]) return "not-answered";
        return "not-visited";
    }

    function startExam() {
        const agree = document.getElementById("inst-agree-checkbox").checked;
        if (!agree) {
            alert("कृपया परीक्षा शुरू करने से पहले निर्देशों से सहमति वाला बॉक्स चेक करें।");
            return;
        }
        const nameInput = document.getElementById("candidate-name-input").value.trim();
        candidateName = nameInput || "Student";

        answers = new Array(total).fill(null);
        visited = new Array(total).fill(false);
        marked = new Array(total).fill(false);
        currentIdx = 0;
        secondsLeft = totalSeconds;

        document.getElementById("cbt-test-title").textContent = quiz.title;
        document.getElementById("cbt-test-sub").textContent = hierarchyText;
        document.getElementById("cbt-candidate-name").textContent = candidateName;
        document.getElementById("cbt-q-total").textContent = total;
        document.getElementById("cbt-timer-box").classList.remove("warning");
        document.getElementById("cbt-timer").textContent = formatHMS(secondsLeft);

        instructionsScreen.style.display = "none";
        resultScreen.style.display = "none";
        cbtScreen.style.display = "flex";

        if (timerHandle) clearInterval(timerHandle);
        timerHandle = setInterval(() => {
            secondsLeft -= 1;
            document.getElementById("cbt-timer").textContent = formatHMS(secondsLeft);
            if (secondsLeft <= 60) {
                document.getElementById("cbt-timer-box").classList.add("warning");
            }
            if (secondsLeft <= 0) {
                clearInterval(timerHandle);
                finalizeSubmit();
            }
        }, 1000);

        buildPaletteOnce();
        renderCurrentQuestion();
    }

    const paletteGridEl = document.getElementById("cbt-palette-grid");
    const palettePane = document.getElementById("cbt-palette-pane");
    const paletteBackdrop = document.getElementById("palette-backdrop");
    const confirmModal = document.getElementById("submit-confirm-modal");
    const optsWrapEl = document.getElementById("cbt-options-list");
    const saveNextBtn = document.getElementById("btn-save-next");
    let paletteButtons = [];

    function findByClass(el, cls) {
        while (el && el !== document) {
            if (el.classList && el.classList.contains(cls)) return el;
            el = el.parentNode;
        }
        return null;
    }

    function openMobilePalette() {
        if (palettePane) palettePane.classList.add("open");
        if (paletteBackdrop) paletteBackdrop.classList.add("open");
    }

    function closeMobilePalette() {
        if (palettePane) palettePane.classList.remove("open");
        if (paletteBackdrop) paletteBackdrop.classList.remove("open");
    }

    function buildPaletteOnce() {
        paletteGridEl.innerHTML = activeQuestions.map((_, i) =>
            `<button type="button" class="p-badge palette-q-btn not-visited" data-idx="${i}">${i + 1}</button>`
        ).join("");
        paletteButtons = Array.prototype.slice.call(paletteGridEl.querySelectorAll(".palette-q-btn"));
    }

    // Single delegated listener on the palette grid (instant even for 100+ questions!)
    paletteGridEl.addEventListener("click", function (e) {
        const btn = findByClass(e.target, "palette-q-btn");
        if (!btn) return;
        currentIdx = Number(btn.getAttribute("data-idx"));
        closeMobilePalette();
        renderCurrentQuestion();
    });

    function updatePaletteCountsAndClasses() {
        if (paletteButtons.length !== total) buildPaletteOnce();
        let cAns = 0, cNotAns = 0, cNotVis = 0, cMark = 0, cAnsMark = 0;
        for (let i = 0; i < total; i++) {
            const st = getQuestionState(i);
            if (st === "answered") cAns++;
            else if (st === "not-answered") cNotAns++;
            else if (st === "not-visited") cNotVis++;
            else if (st === "marked") cMark++;
            else if (st === "answered-marked") cAnsMark++;
            const btn = paletteButtons[i];
            if (btn) {
                btn.className = `p-badge palette-q-btn ${st}${i === currentIdx ? " current" : ""}`;
            }
        }
        document.getElementById("cnt-answered").textContent = cAns;
        document.getElementById("cnt-not-answered").textContent = cNotAns;
        document.getElementById("cnt-not-visited").textContent = cNotVis;
        document.getElementById("cnt-marked").textContent = cMark;
        document.getElementById("cnt-ans-marked").textContent = cAnsMark;
    }

    optsWrapEl.addEventListener("click", function (e) {
        const card = findByClass(e.target, "cbt-option-card");
        if (!card) return;
        answers[currentIdx] = Number(card.getAttribute("data-opt"));
        const cards = optsWrapEl.querySelectorAll(".cbt-option-card");
        for (let idx = 0; idx < cards.length; idx++) {
            cards[idx].classList.toggle("selected", idx === answers[currentIdx]);
        }
        updatePaletteCountsAndClasses();
    });

    function renderCurrentQuestion() {
        visited[currentIdx] = true;
        const q = activeQuestions[currentIdx];
        const optLabels = ["A", "B", "C", "D"];

        document.getElementById("cbt-q-num").textContent = currentIdx + 1;
        document.getElementById("cbt-question-text").innerHTML = fmtSci(q.question);
        document.getElementById("btn-prev-q").disabled = currentIdx === 0;

        // Clear label on the last question so students can submit effortlessly
        if (saveNextBtn) {
            if (currentIdx === total - 1) {
                saveNextBtn.innerHTML = `<i class="fas fa-paper-plane"></i> Save &amp; Submit`;
                saveNextBtn.style.background = "#16a34a";
            } else {
                saveNextBtn.innerHTML = `Save &amp; Next <i class="fas fa-chevron-right"></i>`;
                saveNextBtn.style.background = "";
            }
        }

        optsWrapEl.innerHTML = q.options.map((opt, idx) => `
            <button type="button" class="cbt-option-card ${answers[currentIdx] === idx ? "selected" : ""}" data-opt="${idx}">
                <span class="opt-radio">${optLabels[idx] || idx + 1}</span>
                <span class="opt-label">${fmtSci(opt)}</span>
            </button>
        `).join("");

        updatePaletteCountsAndClasses();
        const qScrollEl = document.getElementById("cbt-q-scroll");
        if (qScrollEl) qScrollEl.scrollTop = 0;
    }

    function openSubmitConfirm() {
        closeMobilePalette();
        let cAns = 0, cNotAns = 0, cNotVis = 0, cMark = 0, cAnsMark = 0;
        activeQuestions.forEach((_, i) => {
            const st = getQuestionState(i);
            if (st === "answered") cAns++;
            else if (st === "not-answered") cNotAns++;
            else if (st === "not-visited") cNotVis++;
            else if (st === "marked") cMark++;
            else if (st === "answered-marked") cAnsMark++;
        });
        document.getElementById("confirm-summary-grid").innerHTML = `
            <div class="conf-stat"><span>Answered</span><strong style="color:#16a34a;">${cAns + cAnsMark}</strong></div>
            <div class="conf-stat"><span>Not Answered</span><strong style="color:#dc2626;">${cNotAns}</strong></div>
            <div class="conf-stat"><span>Marked Review</span><strong style="color:#7c3aed;">${cMark + cAnsMark}</strong></div>
            <div class="conf-stat"><span>Not Visited</span><strong style="color:#475569;">${cNotVis}</strong></div>
        `;
        confirmModal.classList.add("active");
    }

    // Action Bar Controls
    document.getElementById("btn-start-cbt").addEventListener("click", startExam);

    saveNextBtn.addEventListener("click", () => {
        marked[currentIdx] = false;
        if (currentIdx < total - 1) {
            currentIdx += 1;
            renderCurrentQuestion();
        } else {
            updatePaletteCountsAndClasses();
            openSubmitConfirm();
        }
    });

    document.getElementById("btn-mark-review").addEventListener("click", () => {
        marked[currentIdx] = true;
        if (currentIdx < total - 1) {
            currentIdx += 1;
            renderCurrentQuestion();
        } else {
            updatePaletteCountsAndClasses();
        }
    });

    document.getElementById("btn-clear-resp").addEventListener("click", () => {
        answers[currentIdx] = null;
        marked[currentIdx] = false;
        optsWrapEl.querySelectorAll(".cbt-option-card").forEach(c => c.classList.remove("selected"));
        updatePaletteCountsAndClasses();
    });

    document.getElementById("btn-prev-q").addEventListener("click", () => {
        if (currentIdx > 0) {
            currentIdx -= 1;
            renderCurrentQuestion();
        }
    });

    // Font Size Controls
    const qScroll = document.getElementById("cbt-q-scroll");
    document.getElementById("font-inc-btn").addEventListener("click", () => {
        fontSizePx = Math.min(22, fontSizePx + 1);
        qScroll.style.fontSize = `${fontSizePx}px`;
    });
    document.getElementById("font-dec-btn").addEventListener("click", () => {
        fontSizePx = Math.max(13, fontSizePx - 1);
        qScroll.style.fontSize = `${fontSizePx}px`;
    });

    // Fullscreen Toggle (ES-compatible for older Digital Board / Smart TV browsers)
    var fsBtn = document.getElementById("btn-fullscreen");
    if (fsBtn) {
        fsBtn.addEventListener("click", function () {
            try {
                if (!document.fullscreenElement) {
                    if (document.documentElement.requestFullscreen) {
                        var p = document.documentElement.requestFullscreen();
                        if (p && p.catch) p.catch(function () {});
                    }
                } else if (document.exitFullscreen) {
                    var p2 = document.exitFullscreen();
                    if (p2 && p2.catch) p2.catch(function () {});
                }
            } catch (e) {}
        });
    }

    // Mobile Palette Drawer & Submit buttons
    document.getElementById("btn-mobile-palette").addEventListener("click", openMobilePalette);
    document.getElementById("btn-close-palette").addEventListener("click", closeMobilePalette);
    if (paletteBackdrop) paletteBackdrop.addEventListener("click", closeMobilePalette);

    // Submit Confirm Modal (works from top bar, sidebar, or last question!)
    document.getElementById("btn-submit-exam").addEventListener("click", openSubmitConfirm);
    const submitTopBtn = document.getElementById("btn-submit-top");
    if (submitTopBtn) submitTopBtn.addEventListener("click", openSubmitConfirm);

    document.getElementById("btn-cancel-submit").addEventListener("click", () => {
        confirmModal.classList.remove("active");
    });

    document.getElementById("btn-confirm-submit").addEventListener("click", () => {
        confirmModal.classList.remove("active");
        finalizeSubmit();
    });

    // Result & Solutions Screen
    function finalizeSubmit() {
        if (timerHandle) clearInterval(timerHandle);
        const timeTaken = Math.max(1, totalSeconds - secondsLeft);
        let correct = 0, wrong = 0, skipped = 0;

        activeQuestions.forEach((q, i) => {
            if (answers[i] === null) skipped++;
            else if (answers[i] === Number(q.correctIndex)) correct++;
            else wrong++;
        });

        const maxMarks = total * posMarks;
        const scoreRaw = Math.max(0, (correct * posMarks) - (wrong * negMarks));
        const scoreDisplay = Number.isInteger(scoreRaw) ? scoreRaw : scoreRaw.toFixed(2);
        const maxDisplay = Number.isInteger(maxMarks) ? maxMarks : maxMarks.toFixed(1);
        const percent = maxMarks > 0 ? Math.round((scoreRaw / maxMarks) * 100) : 0;
        const attempted = correct + wrong;
        const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
        const passed = percent >= passPct;

        document.getElementById("res-test-sub").textContent = `${quiz.title} • ${hierarchyText}`;
        document.getElementById("res-percent").textContent = `${percent}%`;
        document.getElementById("res-score-frac").textContent = `${scoreDisplay} / ${maxDisplay}`;
        document.getElementById("res-score-ring").classList.toggle("fail", !passed);

        const pill = document.getElementById("res-status-pill");
        pill.textContent = passed ? "PASS 🎉" : "NEED PRACTICE";
        pill.classList.toggle("fail", !passed);

        document.getElementById("res-title").textContent = passed
            ? "शानदार प्रदर्शन! बधाई हो!"
            : "अच्छा प्रयास! और अभ्यास करें।";
        document.getElementById("res-candidate-line").textContent = `Candidate: ${candidateName}`;
        document.getElementById("res-correct").textContent = correct;
        document.getElementById("res-wrong").textContent = wrong;
        document.getElementById("res-skipped").textContent = skipped;
        document.getElementById("res-accuracy").textContent = `${accuracy}%`;
        document.getElementById("res-time-taken").textContent = formatMS(timeTaken);

        document.getElementById("res-bar-ok").style.width = `${(correct / total) * 100}%`;
        document.getElementById("res-bar-bad").style.width = `${(wrong / total) * 100}%`;
        document.getElementById("res-bar-skip").style.width = `${(skipped / total) * 100}%`;

        reviewFilter = "all";
        renderSolutions();

        cbtScreen.style.display = "none";
        resultScreen.style.display = "block";
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function renderSolutions() {
        const optLabels = ["A", "B", "C", "D"];
        const list = document.getElementById("res-solutions-list");
        const items = activeQuestions.map((q, i) => {
            const ans = answers[i];
            const st = ans === null ? "skipped" : (ans === Number(q.correctIndex) ? "correct" : "wrong");
            return { q, i, ans, st };
        }).filter(x => reviewFilter === "all" || x.st === reviewFilter);

        list.innerHTML = items.length ? items.map(({ q, i, ans, st }) => {
            const tagText = st === "correct" ? "सही उत्तर ✓" : st === "wrong" ? "गलत उत्तर ✗" : "Skipped";
            return `
                <div class="sol-card ${st}">
                    <div class="sol-head">
                        <strong>Q${i + 1}. ${fmtSci(q.question)}</strong>
                        <span class="sol-tag">${tagText}</span>
                    </div>
                    <div style="font-size:0.86rem;">
                        सही उत्तर: <strong>(${optLabels[q.correctIndex]}) ${fmtSci(q.options[q.correctIndex])}</strong>
                        ${st === "wrong" ? `<br><span style="color:#dc2626;">आपका उत्तर: (${optLabels[ans]}) ${fmtSci(q.options[ans])}</span>` : ""}
                    </div>
                    ${showExp && q.explanation ? `<p class="sol-exp"><i class="fas fa-lightbulb" style="color:#f59e0b;"></i> ${fmtSci(q.explanation)}</p>` : ""}
                </div>
            `;
        }).join("") : `<p style="text-align:center;color:#64748b;padding:16px;">इस फ़िल्टर में कोई प्रश्न नहीं है।</p>`;
    }

    document.querySelectorAll("#res-filter-tabs .res-filter-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#res-filter-tabs .res-filter-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            reviewFilter = btn.dataset.filter;
            renderSolutions();
        });
    });

    function retake() {
        resultScreen.style.display = "none";
        instructionsScreen.style.display = "block";
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
    document.getElementById("btn-retake-top").addEventListener("click", retake);
    document.getElementById("btn-retake-bottom").addEventListener("click", retake);
});
