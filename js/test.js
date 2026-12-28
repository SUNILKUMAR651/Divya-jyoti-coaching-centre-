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
    let candidateRoll = "";
    let reviewFilter = "all";
    let lbMode = "best";
    let cachedRankings = null;
    let latestSavedRecord = null;
    let isSubmitting = false;

    // Prefill saved student profile (so students don't retype every time)
    const nameInputEl = document.getElementById("candidate-name-input");
    const rollInputEl = document.getElementById("candidate-roll-input");
    if (window.DJCCData.getSavedStudentProfile) {
        const prof = window.DJCCData.getSavedStudentProfile();
        if (nameInputEl && prof.name) nameInputEl.value = prof.name;
        if (rollInputEl && prof.roll) rollInputEl.value = prof.roll;
    }

    // Load live quiz attempt count on Instructions screen (non-blocking)
    let quizAttemptsCache = [];
    async function refreshInstructionsLiveStats() {
        if (!window.DJCCData.fetchQuizAttempts) return;
        const bar = document.getElementById("inst-live-bar");
        const stuEl = document.getElementById("inst-live-students");
        const myPrevEl = document.getElementById("inst-my-prev");
        try {
            quizAttemptsCache = await window.DJCCData.fetchQuizAttempts(quiz.id);
            const r = window.DJCCData.computeRankings(quizAttemptsCache, quiz.id);
            if (bar && stuEl && r.totalAttempts > 0) {
                bar.style.display = "flex";
                stuEl.innerHTML = `<i class="fas fa-users"></i> Live: ${r.totalStudents} Students • ${r.totalAttempts} Total Attempts`;
            }
            updateMyPreviousHint();
        } catch (e) {}
    }

    function updateMyPreviousHint() {
        const myPrevEl = document.getElementById("inst-my-prev");
        const bar = document.getElementById("inst-live-bar");
        if (!myPrevEl || !quizAttemptsCache.length) return;
        const nm = nameInputEl ? nameInputEl.value.trim() : "";
        const rl = rollInputEl ? rollInputEl.value.trim() : "";
        if (!nm) { myPrevEl.style.display = "none"; return; }
        const sk = window.DJCCData.makeStudentKey(nm, rl);
        const r = window.DJCCData.computeRankings(quizAttemptsCache, quiz.id);
        const me = r.leaderboard.find(function (e) { return e.studentKey === sk; });
        if (me) {
            if (bar) bar.style.display = "flex";
            myPrevEl.style.display = "inline-block";
            myPrevEl.innerHTML = `<i class="fas fa-award"></i> आप पहले ${me.attemptCount} बार दे चुके हैं • Best: ${formatScoreNum(me.bestScore)}/${formatScoreNum(me.maxMarks)} (Rank #${me.rank})`;
        } else {
            myPrevEl.style.display = "none";
        }
    }

    if (nameInputEl) nameInputEl.addEventListener("input", updateMyPreviousHint);
    if (rollInputEl) rollInputEl.addEventListener("input", updateMyPreviousHint);
    refreshInstructionsLiveStats();

    function formatScoreNum(n) {
        const num = Number(n || 0);
        return Number.isInteger(num) ? String(num) : (Math.round(num * 100) / 100).toString();
    }

    function pad2(n) {
        return (n < 10 ? "0" : "") + n;
    }

    function formatHMS(sec) {
        const s = Math.max(0, sec);
        const h = pad2(Math.floor(s / 3600));
        const m = pad2(Math.floor((s % 3600) / 60));
        const r = pad2(s % 60);
        return `${h}:${m}:${r}`;
    }

    function formatMS(sec) {
        const s = Math.max(0, sec);
        const m = pad2(Math.floor(s / 60));
        const r = pad2(s % 60);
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
        const rawName = nameInputEl ? nameInputEl.value.trim() : "";
        if (!rawName) {
            alert("कृपया रैंकिंग और रिजल्ट सेव करने के लिए अपना पूरा नाम दर्ज करें।");
            if (nameInputEl) nameInputEl.focus();
            return;
        }
        candidateName = rawName;
        candidateRoll = rollInputEl ? rollInputEl.value.trim() : "";
        if (window.DJCCData.saveStudentProfile) {
            window.DJCCData.saveStudentProfile(candidateName, candidateRoll);
        }

        answers = new Array(total).fill(null);
        visited = new Array(total).fill(false);
        marked = new Array(total).fill(false);
        currentIdx = 0;
        secondsLeft = totalSeconds;
        isSubmitting = false;

        document.getElementById("cbt-test-title").textContent = quiz.title;
        document.getElementById("cbt-test-sub").textContent = hierarchyText;
        document.getElementById("cbt-candidate-name").textContent = candidateRoll ? `${candidateName} (${candidateRoll})` : candidateName;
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

    function safeScrollTop() {
        try {
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (e) {
            window.scrollTo(0, 0);
        }
    }

    function openSubmitConfirm() {
        try {
            closeMobilePalette();
            if (!confirmModal) {
                finalizeSubmit();
                return;
            }
            let cAns = 0, cNotAns = 0, cNotVis = 0, cMark = 0, cAnsMark = 0;
            for (let i = 0; i < activeQuestions.length; i++) {
                const st = getQuestionState(i);
                if (st === "answered") cAns++;
                else if (st === "not-answered") cNotAns++;
                else if (st === "not-visited") cNotVis++;
                else if (st === "marked") cMark++;
                else if (st === "answered-marked") cAnsMark++;
            }
            const gridEl = document.getElementById("confirm-summary-grid");
            if (gridEl) {
                gridEl.innerHTML = `
                    <div class="conf-stat"><span>Answered</span><strong style="color:#16a34a;">${cAns + cAnsMark}</strong></div>
                    <div class="conf-stat"><span>Not Answered</span><strong style="color:#dc2626;">${cNotAns}</strong></div>
                    <div class="conf-stat"><span>Marked Review</span><strong style="color:#7c3aed;">${cMark + cAnsMark}</strong></div>
                    <div class="conf-stat"><span>Not Visited</span><strong style="color:#475569;">${cNotVis}</strong></div>
                `;
            }
            // Explicit inline fallback guarantees modal appears centered even on older Digital Board WebViews
            confirmModal.style.position = "fixed";
            confirmModal.style.top = "0";
            confirmModal.style.right = "0";
            confirmModal.style.bottom = "0";
            confirmModal.style.left = "0";
            confirmModal.style.display = "flex";
            confirmModal.classList.add("active");
        } catch (err) {
            console.warn("openSubmitConfirm fallback:", err);
            finalizeSubmit();
        }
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
        if (confirmModal) {
            confirmModal.classList.remove("active");
            confirmModal.style.display = "none";
        }
    });

    document.getElementById("btn-confirm-submit").addEventListener("click", () => {
        if (confirmModal) {
            confirmModal.classList.remove("active");
            confirmModal.style.display = "none";
        }
        finalizeSubmit();
    });

    // Result & Testbook-Style Analysis Screen
    async function finalizeSubmit() {
        if (isSubmitting) return;
        isSubmitting = true;
        if (timerHandle) clearInterval(timerHandle);
        const timeTaken = Math.max(1, totalSeconds - secondsLeft);
        let correct = 0, wrong = 0, skipped = 0;
        const answersSummary = [];

        activeQuestions.forEach((q, i) => {
            const cIdx = Number(q.correctIndex);
            answersSummary.push({
                q: q.question,
                opts: q.options,
                a: answers[i],
                c: cIdx,
                exp: showExp ? (q.explanation || "") : ""
            });
            if (answers[i] === null) skipped++;
            else if (answers[i] === cIdx) correct++;
            else wrong++;
        });

        const maxMarks = total * posMarks;
        const scoreRaw = Math.max(0, Math.round(((correct * posMarks) - (wrong * negMarks)) * 100) / 100);
        const scoreDisplay = formatScoreNum(scoreRaw);
        const maxDisplay = formatScoreNum(maxMarks);
        const percent = maxMarks > 0 ? Math.round((scoreRaw / maxMarks) * 100) : 0;
        const attempted = correct + wrong;
        const accuracy = attempted ? Math.round((correct / attempted) * 1000) / 10 : 0;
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
        document.getElementById("res-candidate-line").textContent = candidateRoll
            ? `Candidate: ${candidateName} • Roll/Mob: ${candidateRoll}`
            : `Candidate: ${candidateName}`;
        document.getElementById("res-correct").textContent = correct;
        document.getElementById("res-wrong").textContent = wrong;
        document.getElementById("res-skipped").textContent = skipped;
        document.getElementById("res-accuracy").textContent = `${accuracy}%`;
        document.getElementById("res-time-taken").textContent = formatMS(timeTaken);

        // KPI instant fill before cloud ranking arrives
        document.getElementById("res-score-kpi").textContent = `${scoreDisplay} / ${maxDisplay}`;
        document.getElementById("res-attempted-kpi").textContent = `${attempted} / ${total}`;
        document.getElementById("res-rank").textContent = "...";
        document.getElementById("res-percentile").textContent = "...";

        document.getElementById("res-bar-ok").style.width = `${(correct / total) * 100}%`;
        document.getElementById("res-bar-bad").style.width = `${(wrong / total) * 100}%`;
        document.getElementById("res-bar-skip").style.width = `${(skipped / total) * 100}%`;

        // Update filter tab counts
        const fTabs = document.querySelectorAll("#res-filter-tabs .res-filter-btn");
        fTabs.forEach(btn => {
            const f = btn.getAttribute("data-filter");
            if (f === "all") btn.textContent = `All (${total})`;
            else if (f === "correct") btn.textContent = `Correct (${correct})`;
            else if (f === "wrong") btn.textContent = `Wrong (${wrong})`;
            else if (f === "skipped") btn.textContent = `Skipped (${skipped})`;
        });

        reviewFilter = "all";
        fTabs.forEach(b => b.classList.toggle("active", b.getAttribute("data-filter") === "all"));
        renderSolutions();

        // Switch immediately to Result screen so student sees score with zero lag!
        cbtScreen.style.display = "none";
        resultScreen.style.display = "block";
        safeScrollTop();

        // Save attempt atomically to Supabase + compute REAL Testbook rankings
        const saveBanner = document.getElementById("res-save-banner");
        if (saveBanner) {
            saveBanner.className = "res-save-banner";
            saveBanner.innerHTML = `<i class="fas fa-spinner fa-spin"></i> <span>आपका रिजल्ट लाइव डेटाबेस में सेव हो रहा है और रैंक निकल रही है...</span>`;
        }

        const attemptPayload = {
            quizId: quiz.id,
            quizTitle: quiz.title,
            quizBadge: quiz.badge || "CBT Test",
            category: quiz.category || "unit",
            classId: quiz.classId || "",
            className: labels.className || "",
            subjectId: quiz.subjectId || "",
            subjectName: labels.subjectName || "",
            branchId: quiz.branchId || "",
            branchName: labels.branchName || "",
            unitId: quiz.unitId || "",
            unitName: (quiz.category && quiz.category !== "unit") ? (quiz.category.toUpperCase() + " Test") : (labels.unitName || "General"),
            studentName: candidateName,
            studentRoll: candidateRoll,
            totalQuestions: total,
            attemptedCount: attempted,
            correct: correct,
            wrong: wrong,
            skipped: skipped,
            score: scoreRaw,
            maxMarks: maxMarks,
            percent: percent,
            accuracy: accuracy,
            timeTakenSec: timeTaken,
            timeLimitMin: Number(quiz.timeLimit || 10),
            posMarks: posMarks,
            negMarks: negMarks,
            passed: passed,
            answersSummary: answersSummary.slice(0, 120)
        };

        try {
            const saved = await window.DJCCData.saveAttempt(attemptPayload);
            latestSavedRecord = saved.record;
            const allQuizAttempts = await window.DJCCData.fetchQuizAttempts(quiz.id);
            quizAttemptsCache = allQuizAttempts;
            cachedRankings = window.DJCCData.computeRankings(allQuizAttempts, quiz.id);

            const mySk = saved.record.studentKey;
            const me = cachedRankings.leaderboard.find(function (e) { return e.studentKey === mySk; });
            const myAttemptCount = me ? me.attemptCount : 1;
            const myRank = me ? me.rank : 1;
            const myPercentile = me ? me.percentile : 100;

            document.getElementById("res-rank").textContent = `#${myRank} / ${cachedRankings.totalStudents}`;
            document.getElementById("res-percentile").textContent = `${myPercentile}%`;
            document.getElementById("res-attempt-pill").innerHTML = `<i class="fas fa-repeat"></i> Attempt #${myAttemptCount} • Latest`;
            document.getElementById("res-total-attempts-count").textContent = myAttemptCount;

            renderCompareSection(cachedRankings, scoreRaw, maxMarks, accuracy, timeTaken);
            renderLeaderboard(mySk);
            renderMyAttemptHistory(me);

            if (saveBanner) {
                if (saved.cloudSaved) {
                    saveBanner.className = "res-save-banner saved";
                    saveBanner.innerHTML = `<i class="fas fa-circle-check"></i> <span>रिजल्ट लाइव डेटाबेस में सेव हो गया! Rank #${myRank} / ${cachedRankings.totalStudents} • Percentile ${myPercentile}% • Attempt #${myAttemptCount}</span>`;
                } else {
                    saveBanner.className = "res-save-banner local";
                    saveBanner.innerHTML = `<i class="fas fa-wifi"></i> <span>इंटरनेट धीमा है — रिजल्ट इस फ़ोन में सेव हो गया है। ऑनलाइन आते ही डेटाबेस में सिंक हो जाएगा।</span>`;
                }
            }
        } catch (err) {
            console.warn("Ranking sync error:", err);
            if (saveBanner) {
                saveBanner.className = "res-save-banner local";
                saveBanner.innerHTML = `<i class="fas fa-triangle-exclamation"></i> <span>रैंकिंग लोड नहीं हो सकी (ऑफ़लाइन मोड)।</span>`;
            }
        }
    }

    function renderCompareSection(rankings, myScore, maxMarks, myAcc, myTimeSec) {
        const poolChip = document.getElementById("tb-pool-chip");
        const grid = document.getElementById("tb-compare-grid");
        if (!grid || !rankings) return;

        if (poolChip) {
            poolChip.textContent = `${rankings.totalStudents} Students • ${rankings.totalAttempts} Attempts`;
        }
        const top = rankings.topper || { bestScore: myScore, bestAccuracy: myAcc, bestTimeSec: myTimeSec };
        const avg = rankings.average || { score: myScore, accuracy: myAcc, timeSec: myTimeSec };

        const scorePct = (v) => maxMarks > 0 ? Math.min(100, Math.max(0, Math.round((v / maxMarks) * 100))) : 0;
        const maxTime = Math.max(1, myTimeSec, avg.timeSec || 1, top.bestTimeSec || 1);
        const timePct = (v) => Math.min(100, Math.max(4, Math.round((v / maxTime) * 100)));

        grid.innerHTML = `
            <div class="tb-cmp-box">
                <div class="tb-cmp-title"><i class="fas fa-star" style="color:#2563eb;"></i> Score Comparison</div>
                <div class="tb-cmp-row">
                    <div class="tb-cmp-label"><span>You</span><strong>${formatScoreNum(myScore)} / ${formatScoreNum(maxMarks)}</strong></div>
                    <div class="tb-cmp-track"><div class="tb-cmp-fill you" style="width:${scorePct(myScore)}%;"></div></div>
                </div>
                <div class="tb-cmp-row">
                    <div class="tb-cmp-label"><span>Average</span><strong>${formatScoreNum(avg.score)} / ${formatScoreNum(maxMarks)}</strong></div>
                    <div class="tb-cmp-track"><div class="tb-cmp-fill avg" style="width:${scorePct(avg.score)}%;"></div></div>
                </div>
                <div class="tb-cmp-row">
                    <div class="tb-cmp-label"><span>Topper</span><strong>${formatScoreNum(top.bestScore)} / ${formatScoreNum(maxMarks)}</strong></div>
                    <div class="tb-cmp-track"><div class="tb-cmp-fill top" style="width:${scorePct(top.bestScore)}%;"></div></div>
                </div>
            </div>
            <div class="tb-cmp-box">
                <div class="tb-cmp-title"><i class="fas fa-bullseye" style="color:#16a34a;"></i> Accuracy Comparison</div>
                <div class="tb-cmp-row">
                    <div class="tb-cmp-label"><span>You</span><strong>${myAcc}%</strong></div>
                    <div class="tb-cmp-track"><div class="tb-cmp-fill you" style="width:${Math.min(100, myAcc)}%;"></div></div>
                </div>
                <div class="tb-cmp-row">
                    <div class="tb-cmp-label"><span>Average</span><strong>${avg.accuracy}%</strong></div>
                    <div class="tb-cmp-track"><div class="tb-cmp-fill avg" style="width:${Math.min(100, avg.accuracy)}%;"></div></div>
                </div>
                <div class="tb-cmp-row">
                    <div class="tb-cmp-label"><span>Topper</span><strong>${top.bestAccuracy}%</strong></div>
                    <div class="tb-cmp-track"><div class="tb-cmp-fill top" style="width:${Math.min(100, top.bestAccuracy)}%;"></div></div>
                </div>
            </div>
            <div class="tb-cmp-box">
                <div class="tb-cmp-title"><i class="far fa-clock" style="color:#f59e0b;"></i> Time Taken</div>
                <div class="tb-cmp-row">
                    <div class="tb-cmp-label"><span>You</span><strong>${formatMS(myTimeSec)}</strong></div>
                    <div class="tb-cmp-track"><div class="tb-cmp-fill you" style="width:${timePct(myTimeSec)}%;"></div></div>
                </div>
                <div class="tb-cmp-row">
                    <div class="tb-cmp-label"><span>Average</span><strong>${formatMS(avg.timeSec)}</strong></div>
                    <div class="tb-cmp-track"><div class="tb-cmp-fill avg" style="width:${timePct(avg.timeSec)}%;"></div></div>
                </div>
                <div class="tb-cmp-row">
                    <div class="tb-cmp-label"><span>Topper</span><strong>${formatMS(top.bestTimeSec)}</strong></div>
                    <div class="tb-cmp-track"><div class="tb-cmp-fill top" style="width:${timePct(top.bestTimeSec)}%;"></div></div>
                </div>
            </div>
        `;
    }

    function medalHtml(rank) {
        if (rank === 1) return `<span class="tb-rank-medal r1">🥇</span>`;
        if (rank === 2) return `<span class="tb-rank-medal r2">🥈</span>`;
        if (rank === 3) return `<span class="tb-rank-medal r3">🥉</span>`;
        return `<span class="tb-rank-medal">#${rank}</span>`;
    }

    function renderLeaderboard(mySk) {
        const thead = document.getElementById("tb-lb-thead");
        const tbody = document.getElementById("tb-lb-tbody");
        if (!thead || !tbody || !cachedRankings) return;

        if (lbMode === "best") {
            thead.innerHTML = `
                <tr>
                    <th>Rank</th>
                    <th>Student</th>
                    <th>Best Score</th>
                    <th>Accuracy</th>
                    <th>Time</th>
                    <th>Percentile</th>
                    <th>Attempts</th>
                </tr>
            `;
            const rows = cachedRankings.leaderboard;
            tbody.innerHTML = rows.length ? rows.map(e => {
                const isYou = e.studentKey === mySk;
                return `
                    <tr class="${isYou ? "is-you" : ""}">
                        <td>${medalHtml(e.rank)}</td>
                        <td>
                            ${esc(e.studentName)}${e.studentRoll ? ` <small style="color:#64748b;">(${esc(e.studentRoll)})</small>` : ""}
                            ${isYou ? `<span class="tb-you-pill">YOU</span>` : ""}
                        </td>
                        <td><strong>${formatScoreNum(e.bestScore)}</strong> / ${formatScoreNum(e.maxMarks)} <small style="color:#64748b;">(${e.bestPercent}%)</small></td>
                        <td>${e.bestAccuracy}%</td>
                        <td>${formatMS(e.bestTimeSec)}</td>
                        <td><strong>${e.percentile}%</strong></td>
                        <td><span class="tb-att-badge">${e.attemptCount}x</span></td>
                    </tr>
                `;
            }).join("") : `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:18px;">अभी कोई प्रयास दर्ज नहीं है।</td></tr>`;
        } else {
            thead.innerHTML = `
                <tr>
                    <th>Attempt #</th>
                    <th>Student</th>
                    <th>Score</th>
                    <th>Accuracy</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Date &amp; Time</th>
                </tr>
            `;
            const rows = cachedRankings.attempts;
            tbody.innerHTML = rows.length ? rows.map(a => {
                const isYou = a.studentKey === mySk;
                return `
                    <tr class="${isYou ? "is-you" : ""}">
                        <td><span class="tb-att-badge">#${a.computedAttemptNumber || a.attemptNumber || 1}</span></td>
                        <td>
                            ${esc(a.studentName)}${a.studentRoll ? ` <small style="color:#64748b;">(${esc(a.studentRoll)})</small>` : ""}
                            ${isYou ? `<span class="tb-you-pill">YOU</span>` : ""}
                        </td>
                        <td><strong>${formatScoreNum(a.score)}</strong> / ${formatScoreNum(a.maxMarks)} <small style="color:#64748b;">(${a.percent}%)</small></td>
                        <td>${a.accuracy}%</td>
                        <td>${formatMS(a.timeTakenSec)}</td>
                        <td><span class="tb-status-mini ${a.passed ? "pass" : "fail"}">${a.passed ? "PASS" : "FAIL"}</span></td>
                        <td><small>${esc(window.DJCCData.formatDateTime(a.submittedAt))}</small></td>
                    </tr>
                `;
            }).join("") : `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:18px;">अभी कोई प्रयास दर्ज नहीं है।</td></tr>`;
        }
    }

    function renderMyAttemptHistory(me) {
        const card = document.getElementById("tb-my-history-card");
        const chip = document.getElementById("tb-my-attempts-chip");
        const tbody = document.getElementById("tb-my-history-tbody");
        if (!card || !tbody || !me || !me.attempts || !me.attempts.length) {
            if (card) card.style.display = "none";
            return;
        }
        card.style.display = "block";
        if (chip) chip.textContent = `${me.attemptCount} Attempt${me.attemptCount > 1 ? "s" : ""}`;

        // me.attempts is newest-first
        tbody.innerHTML = me.attempts.map((a, idx) => {
            const prev = me.attempts[idx + 1];
            let deltaHtml = "";
            if (prev) {
                const diff = Math.round((Number(a.score || 0) - Number(prev.score || 0)) * 100) / 100;
                if (diff > 0) deltaHtml = `<span class="tb-delta up">↑ +${formatScoreNum(diff)}</span>`;
                else if (diff < 0) deltaHtml = `<span class="tb-delta down">↓ ${formatScoreNum(diff)}</span>`;
            }
            const isBest = latestSavedRecord && (a.attemptId === me.bestAttempt.attemptId) && me.attempts.length > 1;
            return `
                <tr class="${idx === 0 ? "is-you" : ""}">
                    <td><strong>Attempt #${a.computedAttemptNumber || (me.attempts.length - idx)}</strong> ${idx === 0 ? `<span class="tb-you-pill">LATEST</span>` : ""} ${isBest ? `<span class="tb-status-mini pass">BEST</span>` : ""}</td>
                    <td><strong>${formatScoreNum(a.score)}</strong> / ${formatScoreNum(a.maxMarks)} (${a.percent}%)${deltaHtml}</td>
                    <td>${a.accuracy}%</td>
                    <td>${formatMS(a.timeTakenSec)}</td>
                    <td><span class="tb-status-mini ${a.passed ? "pass" : "fail"}">${a.passed ? "PASS" : "FAIL"}</span></td>
                    <td><small>${esc(window.DJCCData.formatDateTime(a.submittedAt))}</small></td>
                </tr>
            `;
        }).join("");
    }

    document.querySelectorAll("#lb-mode-tabs .res-filter-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#lb-mode-tabs .res-filter-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            lbMode = btn.getAttribute("data-lb-mode") || "best";
            renderLeaderboard(latestSavedRecord ? latestSavedRecord.studentKey : "");
        });
    });

    const shareWaBtn = document.getElementById("btn-share-whatsapp");
    if (shareWaBtn) {
        shareWaBtn.addEventListener("click", () => {
            const rankText = document.getElementById("res-rank").textContent;
            const scoreText = document.getElementById("res-score-kpi").textContent;
            const accText = document.getElementById("res-accuracy").textContent;
            const pctileText = document.getElementById("res-percentile").textContent;
            const msg = [
                `🏆 *Divya Jyoti Coaching Centre — Online Test Result*`,
                `👤 Student: *${candidateName}*`,
                `📘 Test: *${quiz.title}*`,
                `📚 ${hierarchyText}`,
                `📊 Score: *${scoreText}*`,
                `🥇 Rank: *${rankText}* | Percentile: *${pctileText}*`,
                `🎯 Accuracy: *${accText}*`,
                ``,
                `आप भी टेस्ट देकर अपनी रैंक जानें: ${window.location.href}`
            ].join("\n");
            window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
        });
    }

    function renderSolutions() {
        const optLabels = ["A", "B", "C", "D"];
        const list = document.getElementById("res-solutions-list");
        const jumpStrip = document.getElementById("res-sol-palette");
        const fmtSol = (raw) => window.DJCCData.formatSolutionPointsHtml
            ? window.DJCCData.formatSolutionPointsHtml(raw)
            : (raw ? `<p class="sol-exp"><i class="fas fa-lightbulb" style="color:#f59e0b;"></i> ${fmtSci(raw)}</p>` : "");

        const items = activeQuestions.map((q, i) => {
            const ans = answers[i];
            const cIdx = Number(q.correctIndex);
            const st = ans === null ? "skipped" : (ans === cIdx ? "correct" : "wrong");
            return { q, i, ans, cIdx, st };
        }).filter(x => reviewFilter === "all" || x.st === reviewFilter);

        if (jumpStrip) {
            if (items.length > 1) {
                jumpStrip.style.display = "flex";
                jumpStrip.innerHTML = items.map(x =>
                    `<button type="button" class="sol-jump-btn ${x.st}" data-target="sol-q-${x.i}" title="Jump to Question ${x.i + 1}">${x.i + 1}</button>`
                ).join("");
                jumpStrip.querySelectorAll(".sol-jump-btn").forEach(btn => {
                    btn.addEventListener("click", () => {
                        const target = document.getElementById(btn.getAttribute("data-target"));
                        if (target) {
                            try {
                                target.scrollIntoView({ behavior: "smooth", block: "center" });
                            } catch (e) {
                                target.scrollIntoView(true);
                            }
                            target.classList.add("sol-pulse");
                            setTimeout(() => target.classList.remove("sol-pulse"), 1100);
                        }
                    });
                });
            } else {
                jumpStrip.style.display = "none";
                jumpStrip.innerHTML = "";
            }
        }

        list.innerHTML = items.length ? items.map(({ q, i, ans, cIdx, st }) => {
            const marksText = st === "correct" ? `+${posMarks}` : st === "wrong" ? (negMarks > 0 ? `-${negMarks}` : "0") : "0";
            const statusLabel = st === "correct" ? "Correct" : st === "wrong" ? "Incorrect" : "Unattempted";
            const statusIcon = st === "correct" ? "fa-circle-check" : st === "wrong" ? "fa-circle-xmark" : "fa-circle-minus";

            const optionsHtml = (q.options || []).map((opt, oi) => {
                const isRight = oi === cIdx;
                const isPicked = ans === oi;
                let cls = "sol-opt-row";
                let badge = "";
                if (isRight && isPicked) {
                    cls += " opt-correct";
                    badge = `<span class="sol-opt-pill ok"><i class="fas fa-check"></i> Your Answer • Correct</span>`;
                } else if (isRight) {
                    cls += " opt-correct";
                    badge = `<span class="sol-opt-pill ok"><i class="fas fa-check"></i> Correct Answer</span>`;
                } else if (isPicked) {
                    cls += " opt-wrong";
                    badge = `<span class="sol-opt-pill bad"><i class="fas fa-xmark"></i> Your Answer</span>`;
                }
                return `
                    <div class="${cls}">
                        <span class="sol-opt-letter">${optLabels[oi] || (oi + 1)}</span>
                        <span class="sol-opt-text">${fmtSci(opt)}</span>
                        ${badge}
                    </div>
                `;
            }).join("");

            return `
                <div class="sol-card tb-sol-card ${st}" id="sol-q-${i}">
                    <div class="sol-top-meta">
                        <div class="sol-top-left">
                            <span class="sol-q-chip">Q.${i + 1}</span>
                            <span class="sol-status-chip ${st}"><i class="fas ${statusIcon}"></i> ${statusLabel}</span>
                        </div>
                        <span class="sol-marks-chip ${st}">Marks: ${marksText}</span>
                    </div>
                    <div class="sol-question-text">${fmtSci(q.question)}</div>
                    <div class="sol-options-grid">${optionsHtml}</div>
                    ${showExp && q.explanation ? fmtSol(q.explanation) : ""}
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
        isSubmitting = false;
        resultScreen.style.display = "none";
        instructionsScreen.style.display = "block";
        refreshInstructionsLiveStats();
        safeScrollTop();
    }
    document.getElementById("btn-retake-top").addEventListener("click", retake);
    document.getElementById("btn-retake-bottom").addEventListener("click", retake);
});
