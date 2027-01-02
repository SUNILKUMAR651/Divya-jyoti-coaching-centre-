/**
 * DIVYA JYOTI COACHING CENTRE - Interactive Master Script (Enterprise Tier)
 * - 4-Second Auto Hero Slider with Progress Bar & Touch Swipe
 * - Interactive Class Notes Hub (Classes 6 to 12)
 * - Animated Stats Counter
 * - FAQ Accordion
 * - 1-Click WhatsApp Admission Form
 * - AI Gemini Chatbot with Quick Prompts
 */

document.addEventListener("DOMContentLoaded", function () {

    // =========================================================================
    // 1. Mobile Navigation & Scroll Navbar Effect
    // =========================================================================
    const navbar = document.getElementById("navbar");
    const hamburger = document.getElementById("hamburger");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = document.querySelectorAll(".nav-link");

    window.addEventListener("scroll", function () {
        if (window.scrollY > 50) {
            navbar.style.background = "rgba(11, 19, 43, 0.98)";
            navbar.style.boxShadow = "0 8px 25px rgba(0, 0, 0, 0.3)";
        } else {
            navbar.style.background = "rgba(11, 19, 43, 0.95)";
            navbar.style.boxShadow = "none";
        }
    });

    if (hamburger && navMenu) {
        hamburger.addEventListener("click", function () {
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
        });

        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                hamburger.classList.remove("active");
                navMenu.classList.remove("active");
            });
        });
    }

    // =========================================================================
    // 2. Dynamic 4-Second Hero Slider with Progress Bar & Touch Support
    // =========================================================================
    const heroSlides = document.querySelectorAll(".hero-slide");
    const heroDotsContainer = document.querySelector(".hero-dots");
    const prevBtn = document.querySelector(".hero-slider-nav.prev");
    const nextBtn = document.querySelector(".hero-slider-nav.next");
    const progressBar = document.querySelector(".slide-progress-bar");
    const heroSliderSection = document.querySelector(".hero-slider-section");

    let currentHeroIndex = 0;
    const totalHeroSlides = heroSlides.length;
    const SLIDE_DURATION = 4000; // Exact 4 Seconds
    let slideTimer = null;
    let progressInterval = null;
    let progressStartTime = 0;
    let isPaused = false;

    if (heroSlides.length > 0) {
        // Create Hero Dots
        if (heroDotsContainer) {
            heroDotsContainer.innerHTML = "";
            for (let i = 0; i < totalHeroSlides; i++) {
                const dot = document.createElement("div");
                dot.classList.add("hero-dot");
                if (i === 0) dot.classList.add("active");
                dot.addEventListener("click", () => {
                    goToHeroSlide(i);
                    resetTimer();
                });
                heroDotsContainer.appendChild(dot);
            }
        }

        const heroDots = document.querySelectorAll(".hero-dot");

        function showHeroSlide(index) {
            heroSlides.forEach((slide, idx) => {
                if (idx === index) {
                    slide.classList.add("active");
                } else {
                    slide.classList.remove("active");
                }
            });

            if (heroDots.length > 0) {
                heroDots.forEach((dot, idx) => {
                    if (idx === index) {
                        dot.classList.add("active");
                    } else {
                        dot.classList.remove("active");
                    }
                });
            }
        }

        function nextHeroSlide() {
            currentHeroIndex = (currentHeroIndex + 1) % totalHeroSlides;
            showHeroSlide(currentHeroIndex);
        }

        function prevHeroSlide() {
            currentHeroIndex = (currentHeroIndex - 1 + totalHeroSlides) % totalHeroSlides;
            showHeroSlide(currentHeroIndex);
        }

        function goToHeroSlide(index) {
            currentHeroIndex = index;
            showHeroSlide(currentHeroIndex);
        }

        if (nextBtn) nextBtn.addEventListener("click", () => {
            nextHeroSlide();
            resetTimer();
        });

        if (prevBtn) prevBtn.addEventListener("click", () => {
            prevHeroSlide();
            resetTimer();
        });

        // 4-Second Timer with Smooth Visual Progress Bar
        function startProgress() {
            if (progressBar) progressBar.style.width = "0%";
            progressStartTime = Date.now();

            if (progressInterval) clearInterval(progressInterval);
            progressInterval = setInterval(() => {
                if (!isPaused) {
                    const elapsed = Date.now() - progressStartTime;
                    const percent = Math.min((elapsed / SLIDE_DURATION) * 100, 100);
                    if (progressBar) progressBar.style.width = `${percent}%`;

                    if (elapsed >= SLIDE_DURATION) {
                        nextHeroSlide();
                        startProgress();
                    }
                } else {
                    // Update start time so progress pauses
                    progressStartTime += 50;
                }
            }, 50);
        }

        function resetTimer() {
            startProgress();
        }

        // Pause on Hover & Hidden Tab
        if (heroSliderSection) {
            heroSliderSection.addEventListener("mouseenter", () => { isPaused = true; });
            heroSliderSection.addEventListener("mouseleave", () => { isPaused = false; });
        }
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                isPaused = true;
            } else {
                isPaused = false;
                resetTimer();
            }
        });

        // Preload slide images for instant flicker-free transitions
        heroSlides.forEach(slide => {
            const img = slide.querySelector("img");
            if (img && img.src) {
                const p = new Image();
                p.src = img.src;
            }
        });

        // Touch Swipe on Mobile
        let touchStartX = 0;
        let touchEndX = 0;

        heroSliderSection.addEventListener("touchstart", (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        heroSliderSection.addEventListener("touchend", (e) => {
            touchEndX = e.changedTouches[0].screenX;
            if (touchStartX - touchEndX > 45) {
                nextHeroSlide();
                resetTimer();
            } else if (touchEndX - touchStartX > 45) {
                prevHeroSlide();
                resetTimer();
            }
        }, { passive: true });

        // Initialize First Slide & Timer
        showHeroSlide(0);
        startProgress();
    }

    // =========================================================================
    // 3. Separate Study Notes Hub (#notes-hub) & Online Test Quiz Hub (#quiz-hub)
    //    Both follow the exact same hierarchy: Class -> Subject -> Branch -> Unit
    // =========================================================================
    const notesState = {
        classId: "10",
        subjectId: "science",
        branchId: "physics",
        category: "all", // 'all' | 'unit' | 'full' | 'model' | 'pyq' | 'formula'
        openUnits: new Set()
    };

    const quizHubState = {
        classId: "10",
        subjectId: "science",
        branchId: "physics",
        category: "all", // 'all' | 'unit' | 'full' | 'pyq' | 'model'
        openUnits: new Set()
    };

    let quizStatsSummary = {};

    const CAT_LABELS = {
        unit: "Unit-Wise",
        full: "Full Mock Test",
        pyq: "PYQ",
        model: "Model Paper"
    };

    const NOTE_CAT_LABELS = {
        unit: "Unit-Wise",
        full: "Full Notes",
        model: "Model Paper",
        pyq: "PYQ Paper",
        formula: "Formula Sheet"
    };

    document.querySelectorAll("#notes-category-bar .quiz-cat-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#notes-category-bar .quiz-cat-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            notesState.category = btn.dataset.cat;
            renderHubSection("notes", notesState);
        });
    });

    document.querySelectorAll("#quiz-category-bar .quiz-cat-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#quiz-category-bar .quiz-cat-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            quizHubState.category = btn.dataset.cat;
            renderHubSection("quiz", quizHubState);
        });
    });

    function getStudyData() {
        return window.DJCCData ? window.DJCCData.loadData() : { classes: [], notes: [], quizzes: [] };
    }

    function esc(s) {
        return window.DJCCData ? window.DJCCData.escapeHtml(s) : String(s || "");
    }

    function getDriveFileId(url) {
        if (!url) return "";
        const m1 = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (m1) return m1[1];
        const m2 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        if (m2) return m2[1];
        return "";
    }

    function getPreviewInfo(url) {
        const raw = String(url || "").trim();
        if (!raw) return { kind: "none", src: "" };
        if (/^data:image\//i.test(raw) || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(raw)) {
            return { kind: "image", src: raw };
        }
        const driveId = getDriveFileId(raw);
        if (driveId) {
            return { kind: "iframe", src: `https://drive.google.com/file/d/${driveId}/preview` };
        }
        const docMatch = raw.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/);
        if (docMatch) {
            return { kind: "iframe", src: `https://docs.google.com/${docMatch[1]}/d/${docMatch[2]}/preview` };
        }
        return { kind: "iframe", src: raw };
    }

    function getDownloadUrl(url) {
        const raw = String(url || "").trim();
        const driveId = getDriveFileId(raw);
        if (driveId) {
            return `https://drive.google.com/uc?export=download&confirm=t&id=${driveId}`;
        }
        return raw;
    }

    function renderHubSection(kind, state) {
        const isQuiz = kind === "quiz";
        const prefix = isQuiz ? "quiz" : "notes";
        const classTabsEl = document.getElementById(`${prefix}-class-tabs`);
        const subjectPillsEl = document.getElementById(`${prefix}-subject-pills`);
        const branchTabsEl = document.getElementById(`${prefix}-branch-tabs`);
        const summaryBarEl = document.getElementById(`${prefix}-summary-bar`);
        const unitsContainerEl = document.getElementById(`${prefix}-units-container`);

        if (!classTabsEl || !subjectPillsEl || !unitsContainerEl) return;

        const data = getStudyData();
        if (!data.classes.length) return;

        const sourceItems = isQuiz
            ? data.quizzes.filter(q => (q.status || "published") !== "draft")
            : data.notes;

        // Ensure valid classId
        let activeClass = data.classes.find(c => c.id === state.classId);
        if (!activeClass) {
            activeClass = data.classes[0];
            state.classId = activeClass.id;
        }

        // Ensure valid subjectId
        let activeSubject = activeClass.subjects.find(s => s.id === state.subjectId);
        if (!activeSubject && activeClass.subjects.length) {
            activeSubject = activeClass.subjects[0];
            state.subjectId = activeSubject.id;
        }

        // Ensure valid branchId when subject has branches (e.g. Science -> Physics/Chemistry/Biology)
        let activeBranch = null;
        if (activeSubject && activeSubject.hasBranches && Array.isArray(activeSubject.branches) && activeSubject.branches.length) {
            activeBranch = activeSubject.branches.find(b => b.id === state.branchId) || activeSubject.branches[0];
            state.branchId = activeBranch.id;
        } else {
            state.branchId = "";
        }

        // 1) Render Class Tabs
        classTabsEl.innerHTML = data.classes.map(cls => `
            <button type="button" class="class-tab-btn ${isQuiz ? "quiz-class-tab" : ""} ${cls.id === state.classId ? "active" : ""}" data-class="${esc(cls.id)}">
                <i class="fas ${esc(cls.icon || "fa-book")}"></i> ${esc(cls.name)}
            </button>
        `).join("");

        classTabsEl.querySelectorAll(".class-tab-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                state.classId = btn.getAttribute("data-class");
                const nextClass = data.classes.find(c => c.id === state.classId);
                if (nextClass && nextClass.subjects.length) {
                    state.subjectId = nextClass.subjects[0].id;
                    const nextSubj = nextClass.subjects[0];
                    state.branchId = (nextSubj.hasBranches && nextSubj.branches && nextSubj.branches.length)
                        ? nextSubj.branches[0].id : "";
                }
                state.openUnits.clear();
                renderHubSection(kind, state);
            });
        });

        const getTarget = (item, clsId, subjId, brId) => {
            if (window.DJCCData && window.DJCCData.getItemTargetForSelection) {
                return window.DJCCData.getItemTargetForSelection(item, clsId, subjId, brId);
            }
            if (item.classId !== clsId || item.subjectId !== subjId) return null;
            if (brId && item.branchId && item.branchId !== brId) return null;
            return { isShared: false, unitId: item.unitId || "", branchId: item.branchId || "", primaryClassId: item.classId };
        };

        // 2) Render Subject Pills
        subjectPillsEl.innerHTML = activeClass.subjects.map(subj => {
            const count = sourceItems.filter(item => Boolean(getTarget(item, activeClass.id, subj.id, ""))).length;
            return `
                <button type="button" class="subject-pill ${subj.id === state.subjectId ? "active" : ""}" data-subject="${esc(subj.id)}">
                    <i class="fas ${esc(subj.icon || "fa-book-open")}"></i>
                    <span>${esc(subj.name)}</span>
                    <em class="pill-count">${count}</em>
                </button>
            `;
        }).join("");

        subjectPillsEl.querySelectorAll(".subject-pill").forEach(btn => {
            btn.addEventListener("click", () => {
                state.subjectId = btn.getAttribute("data-subject");
                const nextSubj = activeClass.subjects.find(s => s.id === state.subjectId);
                state.branchId = (nextSubj && nextSubj.hasBranches && nextSubj.branches && nextSubj.branches.length)
                    ? nextSubj.branches[0].id : "";
                state.openUnits.clear();
                renderHubSection(kind, state);
            });
        });

        // 3) Render Branch Sub-Tabs (e.g., Physics / Chemistry / Biology)
        if (activeSubject && activeSubject.hasBranches && activeSubject.branches && activeSubject.branches.length) {
            branchTabsEl.style.display = "flex";
            branchTabsEl.innerHTML = activeSubject.branches.map(br => {
                const count = sourceItems.filter(item => {
                    const t = getTarget(item, activeClass.id, activeSubject.id, br.id);
                    return Boolean(t && t.branchId === br.id);
                }).length;
                const isAct = br.id === state.branchId;
                return `
                    <button type="button" class="branch-tab-btn ${isAct ? "active" : ""}" data-branch="${esc(br.id)}" style="--branch-color: ${esc(br.color || "#3b82f6")};">
                        <span class="branch-icon"><i class="fas ${esc(br.icon || "fa-atom")}"></i></span>
                        <span class="branch-label">
                            <strong>${esc(br.name)}</strong>
                            <small>${count} ${isQuiz ? "Mock Test (Quiz)" : "Notes"}</small>
                        </span>
                    </button>
                `;
            }).join("");

            branchTabsEl.querySelectorAll(".branch-tab-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    state.branchId = btn.getAttribute("data-branch");
                    state.openUnits.clear();
                    renderHubSection(kind, state);
                });
            });
        } else {
            branchTabsEl.style.display = "none";
            branchTabsEl.innerHTML = "";
        }

        // 4) Gather Units & Filter Items (include subject-wide items + shared alsoShowIn items!)
        const units = activeBranch ? (activeBranch.units || []) : (activeSubject ? (activeSubject.units || []) : []);
        const targetMap = new Map();
        const filteredItems = sourceItems.filter(item => {
            const t = getTarget(item, activeClass.id, activeSubject.id, activeSubject.hasBranches ? state.branchId : "");
            if (!t) return false;
            if (state.category && state.category !== "all" && (item.category || "unit") !== state.category) return false;
            targetMap.set(item.id, t);
            return true;
        });

        const isSpecialCat = (cat) => isQuiz
            ? ["full", "pyq", "model"].includes(cat || "unit")
            : ["full", "pyq", "model", "formula"].includes(cat || "unit");

        const specialItems = filteredItems.filter(x => {
            const t = targetMap.get(x.id) || {};
            return isSpecialCat(x.category) || (!t.unitId && activeSubject.hasBranches && !t.branchId);
        });
        const unitScopedItems = filteredItems.filter(x => !specialItems.includes(x));

        function buildDescHtml(descText) {
            const clean = String(descText || "").trim();
            if (!clean) return "";
            if (clean.length <= 85) {
                return `<p class="card-desc">${esc(clean)}</p>`;
            }
            return `
                <div class="card-desc-wrap">
                    <p class="card-desc clamped">${esc(clean)}</p>
                    <button type="button" class="btn-desc-toggle">More</button>
                </div>
            `;
        }

        function buildQuizCardHtml(quiz) {
            const hasQuestions = Array.isArray(quiz.questions) && quiz.questions.length > 0;
            const fmt = hasQuestions ? "mcq" : (quiz.format || "mcq");
            const cat = quiz.category || "unit";
            const catLabel = CAT_LABELS[cat] || "Mock Test (Quiz)";
            const posM = Number(quiz.positiveMarks || 1);
            const negM = Number(quiz.negativeMarks || 0);
            const qCount = fmt === "mcq"
                ? (quiz.questionLimit > 0 ? Math.min(quiz.questionLimit, (quiz.questions || []).length) : (quiz.questions || []).length)
                : 0;
            const marksMeta = `+${posM}/-${negM}`;

            if (fmt === "text" && !hasQuestions) {
                return `
                <div class="note-card quiz-card-item">
                    <div class="note-card-top">
                        <span class="note-subject-tag quiz-tag"><i class="fas fa-align-left"></i> ${esc(catLabel)}</span>
                        <span class="quiz-format-badge">Text Paper</span>
                    </div>
                    <h4>${esc(quiz.title)}</h4>
                    ${buildDescHtml(quiz.description)}
                    <div class="card-meta-row">
                        <span class="note-meta"><i class="far fa-clock"></i> ${Number(quiz.timeLimit || 10)} Min</span>
                    </div>
                    <div class="note-card-bottom">
                        <div class="note-card-actions">
                            <button type="button" class="btn-preview-note btn-view-text-quiz" data-quiz-id="${esc(quiz.id)}">
                                <i class="fas fa-eye"></i> View Test
                            </button>
                            <button type="button" class="btn-drive-dl btn-dl-text-item" data-kind="quiz" data-id="${esc(quiz.id)}" style="border:none;cursor:pointer;">
                                <i class="fas fa-download"></i> Download
                            </button>
                        </div>
                    </div>
                </div>
                `;
            }
            if (fmt === "pdf" && !hasQuestions) {
                const dlUrl = getDownloadUrl(quiz.url);
                const isDataUrl = /^data:/i.test(String(quiz.url || ""));
                return `
                <div class="note-card quiz-card-item">
                    <div class="note-card-top">
                        <span class="note-subject-tag quiz-tag"><i class="fas fa-file-pdf"></i> ${esc(catLabel)}</span>
                        <span class="quiz-format-badge">PDF Paper</span>
                    </div>
                    <h4>${esc(quiz.title)}</h4>
                    ${buildDescHtml(quiz.description)}
                    <div class="card-meta-row">
                        <span class="note-meta"><i class="far fa-clock"></i> ${Number(quiz.timeLimit || 10)} Min</span>
                    </div>
                    <div class="note-card-bottom">
                        <div class="note-card-actions">
                            <button type="button" class="btn-preview-note btn-view-pdf-quiz" data-quiz-id="${esc(quiz.id)}">
                                <i class="fas fa-eye"></i> Preview
                            </button>
                            <a href="${esc(dlUrl)}" ${isDataUrl ? `download="${esc(quiz.title)}.pdf"` : `target="_blank" rel="noopener noreferrer"`} class="btn-drive-dl">
                                <i class="fas fa-download"></i> Download
                            </a>
                        </div>
                    </div>
                </div>
                `;
            }
            const tInfo = targetMap.get(quiz.id);
            const sharedTagHtml = (tInfo && tInfo.isShared)
                ? ` <span class="shared-mini-pill">Shared</span>`
                : "";
            const stats = quizStatsSummary[quiz.id];
            const statsBadgeHtml = (stats && stats.totalAttempts > 0)
                ? `<span class="quiz-live-meta"><i class="fas fa-users"></i> ${stats.uniqueStudents} Students • ${stats.totalAttempts} Attempts</span>`
                : "";
            return `
            <div class="note-card quiz-card-item">
                <div class="note-card-top">
                    <span class="note-subject-tag quiz-tag"><i class="fas fa-bolt"></i> ${esc(catLabel)}${sharedTagHtml}</span>
                    <span class="note-type-badge"><i class="far fa-clock"></i> ${Number(quiz.timeLimit || 10)} Min • ${marksMeta}</span>
                </div>
                <h4>${esc(quiz.title)}</h4>
                ${buildDescHtml(quiz.description)}
                <div class="card-meta-row">
                    <span class="note-meta"><i class="fas fa-list-ol"></i> ${qCount} Qs • ${esc(quiz.badge || "CBT")}</span>
                    ${statsBadgeHtml}
                </div>
                <div class="note-card-bottom">
                    <div class="quiz-card-actions-right">
                        <button type="button" class="btn-quiz-rank" data-rank-quiz-id="${esc(quiz.id)}" title="View Live Ranking">
                            <i class="fas fa-trophy"></i> Rank
                        </button>
                        <a href="test.html?id=${encodeURIComponent(quiz.id)}" class="btn-start-quiz">
                            <i class="fas fa-play"></i> Start Mock Test
                        </a>
                    </div>
                </div>
            </div>
            `;
        }

        function buildNoteCardHtml(note) {
            const isText = note.format === "text";
            const cat = note.category || "unit";
            const catLabel = NOTE_CAT_LABELS[cat] || "Notes";
            const isFullSubj = activeSubject && activeSubject.hasBranches && !note.branchId;
            const scopeTag = isFullSubj ? ` • Full ${activeSubject.name.split(" ")[0]}` : "";
            if (isText) {
                return `
                <div class="note-card dynamic-note-card">
                    <div class="note-card-top">
                        <span class="note-subject-tag">${esc(cat !== "unit" ? catLabel : (note.badge || "Notes"))}${esc(scopeTag)}</span>
                        <span class="note-type-badge"><i class="fas fa-align-left text-primary"></i> Text</span>
                    </div>
                    <h4>${esc(note.title)}</h4>
                    ${buildDescHtml(note.description)}
                    <div class="card-meta-row">
                        <span class="note-meta"><i class="far fa-calendar-alt"></i> ${esc(note.createdAt || "Updated")}</span>
                    </div>
                    <div class="note-card-bottom">
                        <div class="note-card-actions">
                            <a href="note.html?id=${encodeURIComponent(note.id)}" class="btn-preview-note" style="text-decoration:none;">
                                <i class="fas fa-book-open"></i> Read &amp; Print
                            </a>
                            <button type="button" class="btn-drive-dl btn-dl-text-item" data-kind="note" data-id="${esc(note.id)}" style="border:none;cursor:pointer;">
                                <i class="fas fa-download"></i> Download
                            </button>
                        </div>
                    </div>
                </div>
                `;
            }
            const dlUrl = getDownloadUrl(note.url);
            const isDataUrl = /^data:/i.test(String(note.url || ""));
            return `
            <div class="note-card dynamic-note-card">
                <div class="note-card-top">
                    <span class="note-subject-tag">${esc(cat !== "unit" ? catLabel : (note.badge || "Notes"))}${esc(scopeTag)}</span>
                    <span class="note-type-badge"><i class="fas fa-file-pdf text-danger"></i> ${esc(note.type || "PDF")}</span>
                </div>
                <h4>${esc(note.title)}</h4>
                ${buildDescHtml(note.description)}
                <div class="card-meta-row">
                    <span class="note-meta"><i class="far fa-calendar-alt"></i> ${esc(note.createdAt || "Updated")}</span>
                </div>
                <div class="note-card-bottom">
                    <div class="note-card-actions">
                        <button type="button" class="btn-preview-note" data-note-id="${esc(note.id)}">
                            <i class="fas fa-eye"></i> Preview
                        </button>
                        <a href="${esc(dlUrl)}" ${isDataUrl ? `download="${esc(note.title)}.pdf"` : `target="_blank" rel="noopener noreferrer"`} class="btn-drive-dl">
                            <i class="fas fa-download"></i> Download
                        </a>
                    </div>
                </div>
            </div>
            `;
        }

        // Render Featured Special Papers (Full Test/Notes, PYQ, Model Paper, Formula Sheet)
        const specialContainer = document.getElementById(isQuiz ? "quiz-special-container" : "notes-special-container");
        if (specialContainer) {
            if (specialItems.length) {
                const headingText = isQuiz
                    ? `Full Test, PYQ &amp; Model Papers (${specialItems.length})`
                    : `Full Notes, Model Papers, PYQ &amp; Formula Sheets (${specialItems.length})`;
                specialContainer.style.display = "block";
                specialContainer.innerHTML = `
                    <div class="special-papers-box">
                        <h4 class="special-papers-title"><i class="fas fa-star"></i> ${headingText}</h4>
                        <div class="notes-grid">${specialItems.map(isQuiz ? buildQuizCardHtml : buildNoteCardHtml).join("")}</div>
                    </div>
                `;
                specialContainer.querySelectorAll(".btn-dl-text-item").forEach(btn => {
                    btn.addEventListener("click", () => {
                        const kind = btn.getAttribute("data-kind");
                        const id = btn.getAttribute("data-id");
                        const list = kind === "quiz" ? data.quizzes : data.notes;
                        const item = list.find(x => x.id === id);
                        if (item) downloadTextItem(item, btn);
                    });
                });
                if (isQuiz) {
                    specialContainer.querySelectorAll(".btn-view-text-quiz").forEach(btn => {
                        btn.addEventListener("click", () => {
                            const quiz = data.quizzes.find(q => q.id === btn.getAttribute("data-quiz-id"));
                            if (quiz) openTextPreviewModal(quiz, data, "Text Mock Test (Quiz)");
                        });
                    });
                    specialContainer.querySelectorAll(".btn-view-pdf-quiz").forEach(btn => {
                        btn.addEventListener("click", () => {
                            const quiz = data.quizzes.find(q => q.id === btn.getAttribute("data-quiz-id"));
                            if (quiz) openNotePreviewModal(quiz, data);
                        });
                    });
                } else {
                    specialContainer.querySelectorAll(".btn-preview-note").forEach(btn => {
                        btn.addEventListener("click", () => {
                            const note = data.notes.find(n => n.id === btn.getAttribute("data-note-id"));
                            if (!note) return;
                            if (note.format === "text") openTextPreviewModal(note, data, "Text Note");
                            else openNotePreviewModal(note, data);
                        });
                    });
                }
            } else {
                specialContainer.style.display = "none";
                specialContainer.innerHTML = "";
            }
        }

        // Summary Bar with Expand All / Collapse All toggle
        if (summaryBarEl) {
            const pathText = activeBranch
                ? `${activeClass.shortName} → ${activeSubject.name} → ${activeBranch.name}`
                : `${activeClass.shortName} → ${activeSubject ? activeSubject.name : ""}`;
            const allOpen = units.length > 0 && units.every(u => state.openUnits.has(u.id));
            summaryBarEl.innerHTML = `
                <div class="hub-breadcrumb"><i class="fas ${isQuiz ? "fa-clipboard-question" : "fa-folder-open"}"></i> <strong>${esc(pathText)}</strong></div>
                <div class="hub-summary-stats">
                    <span><i class="fas fa-layer-group"></i> ${units.length} Sections</span>
                    <span><i class="fas ${isQuiz ? "fa-circle-question" : "fa-file-pdf"}"></i> ${filteredItems.length} ${isQuiz ? "Mock Tests (Quiz)" : "Notes"}</span>
                    ${units.length > 1 ? `
                        <button type="button" class="btn-toggle-all-units" data-action="${allOpen ? "collapse" : "expand"}">
                            <i class="fas ${allOpen ? "fa-compress-alt" : "fa-expand-alt"}"></i>
                            ${allOpen ? "Collapse All" : "Expand All"}
                        </button>
                    ` : ""}
                </div>
            `;

            const toggleAllBtn = summaryBarEl.querySelector(".btn-toggle-all-units");
            if (toggleAllBtn) {
                toggleAllBtn.addEventListener("click", () => {
                    if (toggleAllBtn.dataset.action === "expand") {
                        units.forEach(u => state.openUnits.add(u.id));
                    } else {
                        state.openUnits.clear();
                    }
                    renderHubSection(kind, state);
                });
            }
        }

        // Auto-open all units that have content (or Unit 1 if none yet)
        if (state.openUnits.size === 0 && units.length > 0) {
            const unitsWithContent = units.filter(u => filteredItems.some(item => item.unitId === u.id));
            if (unitsWithContent.length) {
                unitsWithContent.forEach(u => state.openUnits.add(u.id));
            } else {
                state.openUnits.add(units[0].id);
            }
        }

        // 5) Render Unit-by-Unit Accordions
        if (units.length === 0) {
            unitsContainerEl.innerHTML = `
                <div class="hub-empty-state">
                    <i class="fas ${isQuiz ? "fa-clipboard-question" : "fa-folder-plus"}"></i>
                    <h4>अभी कोई यूनिट उपलब्ध नहीं है</h4>
                    <p>एडमिन पैनल से इस विषय के लिए नई यूनिट व ${isQuiz ? "Mock Test (Quiz)" : "नोट्स"} जोड़ें।</p>
                </div>
            `;
            return;
        }

        // Hide unit accordions when filtering specifically for Full/PYQ/Model/Formula
        const specialCatsList = isQuiz ? ["full", "pyq", "model"] : ["full", "pyq", "model", "formula"];
        if (specialCatsList.includes(state.category)) {
            const labelMap = isQuiz ? CAT_LABELS : NOTE_CAT_LABELS;
            unitsContainerEl.innerHTML = specialItems.length ? "" : `
                <div class="hub-empty-state">
                    <i class="fas fa-file-circle-question"></i>
                    <h4>अभी इस कैटेगरी में कोई ${esc(labelMap[state.category])} उपलब्ध नहीं है</h4>
                    <p>Admin Panel से नया ${esc(labelMap[state.category])} अपलोड करें।</p>
                </div>
            `;
            return;
        }

        unitsContainerEl.innerHTML = units.map(unit => {
            const unitItems = unitScopedItems.filter(item => {
                const t = targetMap.get(item.id);
                return (t ? t.unitId : item.unitId) === unit.id;
            });
            const isOpen = state.openUnits.has(unit.id);
            const badgeLabel = (window.DJCCData && window.DJCCData.getUnitBadgeLabel)
                ? window.DJCCData.getUnitBadgeLabel(unit)
                : (`Unit ${unit.number}`);

            const cardsHtml = isQuiz
                ? unitItems.map(buildQuizCardHtml).join("")
                : unitItems.map(buildNoteCardHtml).join("");

            return `
                <div class="unit-accordion-item ${isQuiz ? "quiz-unit-accordion" : ""} ${isOpen ? "open" : ""}" data-unit-id="${esc(unit.id)}">
                    <button type="button" class="unit-accordion-header">
                        <div class="unit-header-left">
                            ${badgeLabel ? `<span class="unit-number-badge">${esc(badgeLabel)}</span>` : ""}
                            <span class="unit-title-text">${esc(unit.name)}</span>
                        </div>
                        <div class="unit-header-right">
                            <span class="unit-count-pill ${isQuiz ? "quiz-pill" : ""} ${unitItems.length ? "has-data" : ""}">
                                <i class="fas ${isQuiz ? "fa-circle-question" : "fa-file-pdf"}"></i> ${unitItems.length} ${isQuiz ? "Mock (Quiz)" : "Notes"}
                            </span>
                            <i class="fas fa-chevron-down unit-chevron"></i>
                        </div>
                    </button>
                    <div class="unit-accordion-body">
                        ${unitItems.length
                            ? `<div class="notes-grid">${cardsHtml}</div>`
                            : `<div class="unit-empty-inline">
                                   <i class="far fa-clock"></i> इस सेक्शन में अभी कोई ${isQuiz ? "Mock Test (Quiz)" : "नोट्स"} अपलोड नहीं हुआ है। जल्द ही उपलब्ध होगा!
                               </div>`
                        }
                    </div>
                </div>
            `;
        }).join("");

        // Accordion toggle listeners
        unitsContainerEl.querySelectorAll(".unit-accordion-header").forEach(header => {
            header.addEventListener("click", () => {
                const item = header.closest(".unit-accordion-item");
                const unitId = item.getAttribute("data-unit-id");
                if (state.openUnits.has(unitId)) {
                    state.openUnits.delete(unitId);
                    item.classList.remove("open");
                } else {
                    state.openUnits.add(unitId);
                    item.classList.add("open");
                }
            });
        });

        // Action listeners (MCQ Start, Text/PDF Preview, Download .txt)
        unitsContainerEl.querySelectorAll(".btn-dl-text-item").forEach(btn => {
            btn.addEventListener("click", () => {
                const kind = btn.getAttribute("data-kind");
                const id = btn.getAttribute("data-id");
                const list = kind === "quiz" ? data.quizzes : data.notes;
                const item = list.find(x => x.id === id);
                if (item) downloadTextItem(item, btn);
            });
        });

        if (isQuiz) {
            unitsContainerEl.querySelectorAll(".btn-start-quiz").forEach(btn => {
                btn.addEventListener("click", () => {
                    const quiz = data.quizzes.find(q => q.id === btn.getAttribute("data-quiz-id"));
                    if (quiz) openQuizModal(quiz);
                });
            });
            unitsContainerEl.querySelectorAll(".btn-view-text-quiz").forEach(btn => {
                btn.addEventListener("click", () => {
                    const quiz = data.quizzes.find(q => q.id === btn.getAttribute("data-quiz-id"));
                    if (quiz) openTextPreviewModal(quiz, data, "Text Mock Test (Quiz)");
                });
            });
            unitsContainerEl.querySelectorAll(".btn-view-pdf-quiz").forEach(btn => {
                btn.addEventListener("click", () => {
                    const quiz = data.quizzes.find(q => q.id === btn.getAttribute("data-quiz-id"));
                    if (quiz) openNotePreviewModal(quiz, data);
                });
            });
        } else {
            unitsContainerEl.querySelectorAll(".btn-preview-note").forEach(btn => {
                btn.addEventListener("click", () => {
                    const note = data.notes.find(n => n.id === btn.getAttribute("data-note-id"));
                    if (!note) return;
                    if (note.format === "text") {
                        openTextPreviewModal(note, data, "Text Note");
                    } else {
                        openNotePreviewModal(note, data);
                    }
                });
            });
        }
    }

    function downloadTextItem(item, triggerBtn) {
        if (!item) return;
        let res = { ok: false };
        if (window.DJCCData && typeof window.DJCCData.downloadTextNote === "function") {
            res = window.DJCCData.downloadTextNote(item);
        } else {
            // Safe fallback if data.js helper unavailable
            const text = "\uFEFF" + (item.title || "djcc-note") + "\n========================================\n" + (item.description || "") + "\n\n" + (item.contentText || "");
            const safeName = String(item.title || "djcc-note").replace(/[\\/:*?"<>|\r\n]+/g, " ").replace(/\s+/g, " ").trim() + ".txt";
            const a = document.createElement("a");
            a.style.display = "none";
            if (typeof Blob === "function" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
                const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
                a.href = url;
                a.setAttribute("download", safeName);
                document.body.appendChild(a);
                a.click();
                setTimeout(function () {
                    if (a.parentNode) a.parentNode.removeChild(a);
                    try { URL.revokeObjectURL(url); } catch (e) {}
                }, 20000);
            } else {
                a.href = "data:text/plain;charset=utf-8," + encodeURIComponent(text);
                a.setAttribute("download", safeName);
                document.body.appendChild(a);
                a.click();
                setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 5000);
            }
            res = { ok: true };
        }
        if (triggerBtn) {
            const origHtml = triggerBtn.innerHTML;
            if (res && res.ok) {
                triggerBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
                setTimeout(function () { triggerBtn.innerHTML = origHtml; }, 1800);
            }
        }
    }

    function formatReadableText(raw) {
        const fmtSci = (s) => window.DJCCData && window.DJCCData.formatScienceText
            ? window.DJCCData.formatScienceText(s) : esc(s);
        const lines = String(raw || "").split(/\r?\n/);
        return lines.map(line => {
            if (/^\s*#\s+/.test(line)) {
                return `<span class="reader-heading">${fmtSci(line.replace(/^\s*#\s+/, ""))}</span>`;
            }
            if (/^\s*(?:Ans|Answer|उत्तर)\s*[:\-]/i.test(line)) {
                return `<span class="reader-ans-line">${fmtSci(line)}</span>`;
            }
            return fmtSci(line);
        }).join("\n");
    }

    function openTextPreviewModal(item, data, badgeLabel) {
        if (!notePreviewModal) return;
        const labels = window.DJCCData.getHierarchyLabels(data, item);
        notePreviewBadge.textContent = badgeLabel || "Text Format";
        notePreviewTitle.textContent = item.title;
        notePreviewMeta.textContent = [labels.className, labels.subjectName, labels.branchName, labels.unitName]
            .filter(Boolean).join(" • ");
        notePreviewDesc.textContent = item.description || "";

        if (badgeLabel === "Text Note" && window.DJCCNoteRenderer) {
            notePreviewBody.classList.add("text-mode");
            notePreviewBody.innerHTML = window.DJCCNoteRenderer.buildTextbookHtml(item, data.noteBranding);
        } else {
            notePreviewBody.classList.add("text-mode");
            notePreviewBody.innerHTML = `<div class="text-reader-content">${formatReadableText(item.contentText || "")}</div>`;
        }

        notePreviewDownload.href = "#";
        notePreviewDownload.removeAttribute("target");
        notePreviewDownload.onclick = (e) => {
            e.preventDefault();
            downloadTextItem(item);
        };
        notePreviewOpenTab.style.display = "none";

        notePreviewModal.classList.add("active");
        notePreviewModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    // =========================================================================
    // 3a. Note Preview Modal Logic (Google Drive / PDF / Image)
    // =========================================================================
    const notePreviewModal = document.getElementById("note-preview-modal");
    const notePreviewBadge = document.getElementById("note-preview-badge");
    const notePreviewTitle = document.getElementById("note-preview-title");
    const notePreviewMeta = document.getElementById("note-preview-meta");
    const notePreviewDesc = document.getElementById("note-preview-desc");
    const notePreviewBody = document.getElementById("note-preview-body");
    const notePreviewDownload = document.getElementById("note-preview-download");
    const notePreviewOpenTab = document.getElementById("note-preview-open-tab");
    const notePreviewClose = document.getElementById("note-preview-close");

    function openNotePreviewModal(note, data) {
        if (!notePreviewModal) return;
        const labels = window.DJCCData.getHierarchyLabels(data, note);
        const info = getPreviewInfo(note.url);
        const dlUrl = getDownloadUrl(note.url);
        const isDataUrl = /^data:/i.test(String(note.url || ""));

        notePreviewBadge.textContent = note.type || "PDF Preview";
        notePreviewTitle.textContent = note.title;
        notePreviewMeta.textContent = [labels.className, labels.subjectName, labels.branchName, labels.unitName]
            .filter(Boolean).join(" • ");
        notePreviewDesc.textContent = note.description || "";

        notePreviewBody.classList.remove("text-mode");
        notePreviewOpenTab.style.display = "inline-flex";
        notePreviewDownload.onclick = null;
        notePreviewDownload.href = dlUrl;
        if (isDataUrl) {
            notePreviewDownload.setAttribute("download", `${note.title}.pdf`);
            notePreviewDownload.removeAttribute("target");
        } else {
            notePreviewDownload.removeAttribute("download");
            notePreviewDownload.setAttribute("target", "_blank");
        }

        notePreviewOpenTab.href = note.url;

        if (info.kind === "image") {
            notePreviewBody.innerHTML = `<img src="${esc(info.src)}" alt="${esc(note.title)}" class="note-preview-img">`;
        } else if (info.kind === "iframe" && info.src) {
            notePreviewBody.innerHTML = `<iframe src="${esc(info.src)}" class="note-preview-iframe" title="${esc(note.title)}" allow="autoplay"></iframe>`;
        } else {
            notePreviewBody.innerHTML = `<div class="note-preview-fallback"><i class="fas fa-file-pdf"></i><p>इस फ़ाइल का प्रीव्यू उपलब्ध नहीं है। कृपया Download या New Tab पर क्लिक करें।</p></div>`;
        }

        notePreviewModal.classList.add("active");
        notePreviewModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeNotePreviewModal() {
        if (!notePreviewModal) return;
        notePreviewModal.classList.remove("active");
        notePreviewModal.setAttribute("aria-hidden", "true");
        notePreviewBody.innerHTML = "";
        document.body.style.overflow = "";
    }

    if (notePreviewClose) notePreviewClose.addEventListener("click", closeNotePreviewModal);
    if (notePreviewModal) {
        notePreviewModal.addEventListener("click", (e) => {
            if (e.target === notePreviewModal) closeNotePreviewModal();
        });
    }
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && notePreviewModal && notePreviewModal.classList.contains("active")) {
            closeNotePreviewModal();
        }
    });

    function renderStudyHub() {
        renderHubSection("notes", notesState);
        renderHubSection("quiz", quizHubState);
    }

    // =========================================================================
    // 3b. Interactive MCQ Quiz Player Modal
    // =========================================================================
    const quizModal = document.getElementById("quiz-modal");
    const quizModalTitle = document.getElementById("quiz-modal-title");
    const quizModalBadge = document.getElementById("quiz-modal-badge");
    const quizModalMeta = document.getElementById("quiz-modal-meta");
    const quizTimerEl = document.getElementById("quiz-timer");
    const quizProgressFill = document.getElementById("quiz-progress-fill");
    const quizModalBody = document.getElementById("quiz-modal-body");
    const quizModalFooter = document.getElementById("quiz-modal-footer");
    const quizModalClose = document.getElementById("quiz-modal-close");

    let activeQuiz = null;
    let quizAnswers = [];
    let currentQuestionIdx = 0;
    let quizSecondsLeft = 0;
    let quizTimerInterval = null;

    function pad2(n) {
        return n < 10 ? ("0" + n) : String(n);
    }

    function formatTime(sec) {
        const m = pad2(Math.floor(sec / 60));
        const s = pad2(sec % 60);
        return `${m}:${s}`;
    }

    function stopQuizTimer() {
        if (quizTimerInterval) {
            clearInterval(quizTimerInterval);
            quizTimerInterval = null;
        }
    }

    function openQuizModal(quiz) {
        if (!quizModal || !quiz.questions || !quiz.questions.length) {
            alert("इस क्विज़ में अभी कोई प्रश्न नहीं है।");
            return;
        }
        activeQuiz = quiz;
        quizAnswers = new Array(quiz.questions.length).fill(null);
        currentQuestionIdx = 0;
        quizSecondsLeft = Math.max(1, Number(quiz.timeLimit || 5)) * 60;

        quizModalTitle.textContent = quiz.title;
        quizModalBadge.textContent = quiz.badge || "MCQ Test";
        quizModalMeta.textContent = `${quiz.questions.length} Questions • ${quiz.timeLimit || 5} Minutes`;
        quizModal.classList.add("active");
        document.body.style.overflow = "hidden";

        stopQuizTimer();
        if (quizTimerEl) {
            quizTimerEl.classList.remove("warning");
            quizTimerEl.querySelector("span").textContent = formatTime(quizSecondsLeft);
        }
        quizTimerInterval = setInterval(() => {
            quizSecondsLeft -= 1;
            if (quizTimerEl) {
                quizTimerEl.querySelector("span").textContent = formatTime(Math.max(0, quizSecondsLeft));
                if (quizSecondsLeft <= 30) quizTimerEl.classList.add("warning");
            }
            if (quizSecondsLeft <= 0) {
                stopQuizTimer();
                submitActiveQuiz();
            }
        }, 1000);

        renderQuizQuestion();
    }

    function closeQuizModal() {
        stopQuizTimer();
        if (quizModal) quizModal.classList.remove("active");
        document.body.style.overflow = "";
        activeQuiz = null;
    }

    if (quizModalClose) quizModalClose.addEventListener("click", closeQuizModal);
    if (quizModal) {
        quizModal.addEventListener("click", (e) => {
            if (e.target === quizModal) closeQuizModal();
        });
    }

    function renderQuizQuestion() {
        if (!activeQuiz) return;
        const total = activeQuiz.questions.length;
        const q = activeQuiz.questions[currentQuestionIdx];
        const chosen = quizAnswers[currentQuestionIdx];
        const progress = Math.round(((currentQuestionIdx + 1) / total) * 100);
        if (quizProgressFill) quizProgressFill.style.width = `${progress}%`;

        const labels = ["A", "B", "C", "D"];
        const dotsHtml = activeQuiz.questions.map((_, i) => `
            <button type="button" class="q-nav-dot ${i === currentQuestionIdx ? "current" : ""} ${quizAnswers[i] !== null ? "answered" : ""}" data-q-index="${i}">
                ${i + 1}
            </button>
        `).join("");

        quizModalBody.innerHTML = `
            <div class="quiz-q-nav">${dotsHtml}</div>
            <div class="quiz-question-card">
                <div class="quiz-q-counter">प्रश्न ${currentQuestionIdx + 1} / ${total}</div>
                <h4 class="quiz-q-text">${esc(q.question)}</h4>
                <div class="quiz-options-list">
                    ${q.options.map((opt, idx) => `
                        <button type="button" class="quiz-option-btn ${chosen === idx ? "selected" : ""}" data-opt-index="${idx}">
                            <span class="opt-letter">${labels[idx] || idx + 1}</span>
                            <span class="opt-text">${esc(opt)}</span>
                        </button>
                    `).join("")}
                </div>
            </div>
        `;

        quizModalBody.querySelectorAll(".q-nav-dot").forEach(dot => {
            dot.addEventListener("click", () => {
                currentQuestionIdx = Number(dot.getAttribute("data-q-index"));
                renderQuizQuestion();
            });
        });

        quizModalBody.querySelectorAll(".quiz-option-btn").forEach(optBtn => {
            optBtn.addEventListener("click", () => {
                quizAnswers[currentQuestionIdx] = Number(optBtn.getAttribute("data-opt-index"));
                renderQuizQuestion();
            });
        });

        const answeredCount = quizAnswers.filter(a => a !== null).length;
        quizModalFooter.innerHTML = `
            <button type="button" class="btn-quiz-secondary" id="quiz-prev-btn" ${currentQuestionIdx === 0 ? "disabled" : ""}>
                <i class="fas fa-arrow-left"></i> पिछला प्रश्न
            </button>
            <span class="quiz-answered-status">${answeredCount}/${total} Answered</span>
            ${currentQuestionIdx < total - 1
                ? `<button type="button" class="btn-quiz-primary" id="quiz-next-btn">अगला प्रश्न <i class="fas fa-arrow-right"></i></button>`
                : `<button type="button" class="btn-quiz-submit" id="quiz-submit-btn"><i class="fas fa-check-circle"></i> टेस्ट सबमिट करें</button>`
            }
        `;

        const prevQ = document.getElementById("quiz-prev-btn");
        const nextQ = document.getElementById("quiz-next-btn");
        const subQ = document.getElementById("quiz-submit-btn");
        if (prevQ) prevQ.addEventListener("click", () => { currentQuestionIdx -= 1; renderQuizQuestion(); });
        if (nextQ) nextQ.addEventListener("click", () => { currentQuestionIdx += 1; renderQuizQuestion(); });
        if (subQ) subQ.addEventListener("click", submitActiveQuiz);
    }

    function submitActiveQuiz() {
        if (!activeQuiz) return;
        stopQuizTimer();
        const total = activeQuiz.questions.length;
        let correct = 0;
        let wrong = 0;
        let skipped = 0;

        activeQuiz.questions.forEach((q, idx) => {
            if (quizAnswers[idx] === null) skipped += 1;
            else if (quizAnswers[idx] === Number(q.correctIndex)) correct += 1;
            else wrong += 1;
        });

        const percent = Math.round((correct / total) * 100);
        const passed = percent >= 40;
        if (quizProgressFill) quizProgressFill.style.width = "100%";

        const labels = ["A", "B", "C", "D"];
        const reviewHtml = activeQuiz.questions.map((q, idx) => {
            const ans = quizAnswers[idx];
            const isCorrect = ans === Number(q.correctIndex);
            const stateCls = ans === null ? "skipped" : isCorrect ? "correct" : "wrong";
            const stateLabel = ans === null ? "छोड़ दिया गया" : isCorrect ? "सही उत्तर ✓" : "गलत उत्तर ✗";
            return `
                <div class="quiz-review-item ${stateCls}">
                    <div class="review-q-head">
                        <strong>Q${idx + 1}. ${esc(q.question)}</strong>
                        <span class="review-status-badge">${stateLabel}</span>
                    </div>
                    <p class="review-ans-line">
                        सही उत्तर: <b>(${labels[q.correctIndex]}) ${esc(q.options[q.correctIndex])}</b>
                        ${ans !== null && !isCorrect ? `<br>आपका उत्तर: <span class="text-wrong">(${labels[ans]}) ${esc(q.options[ans])}</span>` : ""}
                    </p>
                    ${q.explanation ? (window.DJCCData && window.DJCCData.formatSolutionPointsHtml ? window.DJCCData.formatSolutionPointsHtml(q.explanation) : `<p class="review-exp"><i class="fas fa-lightbulb"></i> ${esc(q.explanation)}</p>`) : ""}
                </div>
            `;
        }).join("");

        quizModalBody.innerHTML = `
            <div class="quiz-result-summary ${passed ? "pass" : "fail"}">
                <div class="result-score-circle">
                    <span>${percent}%</span>
                    <small>${correct}/${total}</small>
                </div>
                <div class="result-summary-text">
                    <h4>${passed ? "शानदार प्रदर्शन! 🎉" : "और अभ्यास की आवश्यकता है! 💪"}</h4>
                    <div class="result-mini-stats">
                        <span class="stat-ok"><i class="fas fa-check-circle"></i> सही: ${correct}</span>
                        <span class="stat-bad"><i class="fas fa-times-circle"></i> गलत: ${wrong}</span>
                        <span class="stat-skip"><i class="fas fa-minus-circle"></i> छोड़े: ${skipped}</span>
                    </div>
                </div>
            </div>
            <h5 class="review-section-heading"><i class="fas fa-list-check"></i> उत्तर विश्लेषण (Answer Review)</h5>
            <div class="quiz-review-list">${reviewHtml}</div>
        `;

        quizModalFooter.innerHTML = `
            <button type="button" class="btn-quiz-secondary" id="quiz-retry-btn">
                <i class="fas fa-rotate-right"></i> फिर से टेस्ट दें
            </button>
            <button type="button" class="btn-quiz-primary" id="quiz-done-btn">
                <i class="fas fa-check"></i> बंद करें
            </button>
        `;

        const retryBtn = document.getElementById("quiz-retry-btn");
        const doneBtn = document.getElementById("quiz-done-btn");
        if (retryBtn) retryBtn.addEventListener("click", () => openQuizModal(activeQuiz));
        if (doneBtn) doneBtn.addEventListener("click", closeQuizModal);
    }

    // =========================================================================
    // 3c. Live Quiz Leaderboard Modal (Testbook-Style Ranking View on Site)
    // =========================================================================
    const lbModal = document.getElementById("quiz-leaderboard-modal");
    const lbModalTitle = document.getElementById("lb-modal-title");
    const lbModalSub = document.getElementById("lb-modal-sub");
    const lbModalBody = document.getElementById("lb-modal-body");
    const lbModalClose = document.getElementById("lb-modal-close");

    function closeLbModal() {
        if (!lbModal) return;
        lbModal.classList.remove("active");
        lbModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    if (lbModalClose) lbModalClose.addEventListener("click", closeLbModal);
    if (lbModal) {
        lbModal.addEventListener("click", (e) => {
            if (e.target === lbModal) closeLbModal();
        });
    }
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lbModal && lbModal.classList.contains("active")) {
            closeLbModal();
        }
    });

    function fmtScoreShort(n) {
        const num = Number(n || 0);
        return Number.isInteger(num) ? String(num) : (Math.round(num * 100) / 100).toString();
    }

    function fmtMSShort(sec) {
        const s = Math.max(0, Math.round(Number(sec || 0)));
        return pad2(Math.floor(s / 60)) + ":" + pad2(s % 60);
    }

    async function openQuizLeaderboardModal(quizId) {
        if (!lbModal || !window.DJCCData) return;
        const data = getStudyData();
        const quiz = (data.quizzes || []).find(q => q.id === quizId);
        if (!quiz) return;
        const labels = window.DJCCData.getHierarchyLabels(data, quiz);

        lbModalTitle.textContent = quiz.title;
        lbModalSub.textContent = [labels.className, labels.subjectName, labels.branchName, labels.unitName].filter(Boolean).join(" • ");
        lbModalBody.innerHTML = `<p style="text-align:center;color:#64748b;padding:24px;"><i class="fas fa-spinner fa-spin"></i> Live ranking लोड हो रही है...</p>`;
        lbModal.classList.add("active");
        lbModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";

        try {
            const attempts = await window.DJCCData.fetchQuizAttempts(quizId);
            const r = window.DJCCData.computeRankings(attempts, quizId);
            if (!r.leaderboard.length) {
                lbModalBody.innerHTML = `
                    <div style="text-align:center;padding:28px 16px;">
                        <i class="fas fa-trophy" style="font-size:2.4rem;color:#f59e0b;margin-bottom:10px;"></i>
                        <h4 style="margin-bottom:6px;color:#0b132b;">अभी तक किसी छात्र ने यह टेस्ट नहीं दिया है!</h4>
                        <p style="color:#64748b;font-size:0.88rem;margin-bottom:16px;">सबसे पहले टेस्ट देकर Rank #1 हासिल करें।</p>
                        <a href="test.html?id=${encodeURIComponent(quiz.id)}" class="btn-start-quiz" style="display:inline-flex;">
                            <i class="fas fa-play"></i> Start Test Now
                        </a>
                    </div>
                `;
                return;
            }
            const medal = (rk) => {
                if (rk === 1) return `<span class="lb-modal-medal r1">🥇</span>`;
                if (rk === 2) return `<span class="lb-modal-medal r2">🥈</span>`;
                if (rk === 3) return `<span class="lb-modal-medal r3">🥉</span>`;
                return `<span class="lb-modal-medal">#${rk}</span>`;
            };
            lbModalBody.innerHTML = `
                <div class="lb-modal-stats">
                    <div class="lb-modal-stat"><strong>${r.totalStudents}</strong><span>Students</span></div>
                    <div class="lb-modal-stat"><strong>${r.totalAttempts}</strong><span>Total Attempts</span></div>
                    <div class="lb-modal-stat"><strong>${r.topper ? fmtScoreShort(r.topper.bestScore) : 0}/${r.topper ? fmtScoreShort(r.topper.maxMarks) : 0}</strong><span>Topper Score</span></div>
                    <div class="lb-modal-stat"><strong>${r.average.percent}%</strong><span>Avg Score</span></div>
                </div>
                <div class="lb-modal-table-wrap">
                    <table class="lb-modal-table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>Student</th>
                                <th>Best Score</th>
                                <th>Accuracy</th>
                                <th>Time</th>
                                <th>%ile</th>
                                <th>Attempts</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${r.leaderboard.map(e => `
                                <tr>
                                    <td>${medal(e.rank)}</td>
                                    <td><strong>${esc(e.studentName)}</strong></td>
                                    <td><strong>${fmtScoreShort(e.bestScore)}</strong>/${fmtScoreShort(e.maxMarks)} <small>(${e.bestPercent}%)</small></td>
                                    <td>${e.bestAccuracy}%</td>
                                    <td>${fmtMSShort(e.bestTimeSec)}</td>
                                    <td><strong>${e.percentile}%</strong></td>
                                    <td>${e.attemptCount}x</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
                <div style="text-align:center;margin-top:16px;">
                    <a href="test.html?id=${encodeURIComponent(quiz.id)}" class="btn-start-quiz" style="display:inline-flex;">
                        <i class="fas fa-play"></i> अभी टेस्ट दें और अपनी रैंक देखें
                    </a>
                </div>
            `;
        } catch (err) {
            lbModalBody.innerHTML = `<p style="text-align:center;color:#dc2626;padding:24px;">रैंकिंग लोड नहीं हो सकी। कृपया इंटरनेट जांचें।</p>`;
        }
    }

    // Delegated listener for Rank buttons inside Quiz Hub
    const quizHubSection = document.getElementById("quiz-hub");
    if (quizHubSection) {
        quizHubSection.addEventListener("click", (e) => {
            const btn = e.target && e.target.closest ? e.target.closest(".btn-quiz-rank") : null;
            if (!btn) return;
            const qid = btn.getAttribute("data-rank-quiz-id");
            if (qid) openQuizLeaderboardModal(qid);
        });
    }

    // Delegated listener for compact card description More/Less toggle (Notes + Quiz Hubs)
    document.addEventListener("click", (e) => {
        const toggleBtn = e.target && e.target.closest ? e.target.closest(".btn-desc-toggle") : null;
        if (!toggleBtn) return;
        const wrap = toggleBtn.closest(".card-desc-wrap");
        if (!wrap) return;
        const desc = wrap.querySelector(".card-desc");
        if (!desc) return;
        const isClamped = desc.classList.toggle("clamped");
        toggleBtn.textContent = isClamped ? "More" : "Less";
    });

    // Initial render (instant from memory/local cache, then fast parallel cloud refresh!)
    renderStudyHub();
    if (window.DJCCData && typeof window.DJCCData.syncFromCloud === "function") {
        window.DJCCData.syncFromCloud();
    }
    if (window.DJCCData && typeof window.DJCCData.fetchAttemptCountsSummary === "function") {
        window.DJCCData.fetchAttemptCountsSummary().then((summary) => {
            quizStatsSummary = summary || {};
            renderHubSection("quiz", quizHubState);
        }).catch(() => {});
    }

    // Auto-refresh hub if admin updates data in another tab or cloud sync finishes
    window.addEventListener("storage", (e) => {
        if (window.DJCCData && e.key === window.DJCCData.STORAGE_KEY) {
            renderStudyHub();
        }
    });
    window.addEventListener("djcc:data-updated", () => renderStudyHub());

    // =========================================================================
    // 4. Animated Stats Counter
    // =========================================================================
    const statNumbers = document.querySelectorAll(".stat-number");
    let statsAnimated = false;

    function animateStats() {
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute("data-count"), 10);
            let current = 0;
            const increment = Math.ceil(target / 40);
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    stat.textContent = target + "+";
                    clearInterval(timer);
                } else {
                    stat.textContent = current + "+";
                }
            }, 35);
        });
    }

    const statsSection = document.querySelector(".stats-section");
    if (statsSection) {
        window.addEventListener("scroll", function onScrollStats() {
            const rect = statsSection.getBoundingClientRect();
            if (rect.top <= window.innerHeight * 0.85 && !statsAnimated) {
                statsAnimated = true;
                animateStats();
                window.removeEventListener("scroll", onScrollStats);
            }
        });
    }

    // =========================================================================
    // 5. FAQ Accordion Toggle
    // =========================================================================
    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach(item => {
        const question = item.querySelector(".faq-question");
        if (question) {
            question.addEventListener("click", () => {
                const isActive = item.classList.contains("active");
                faqItems.forEach(otherItem => otherItem.classList.remove("active"));
                if (!isActive) {
                    item.classList.add("active");
                }
            });
        }
    });

    // =========================================================================
    // 6. Direct WhatsApp Admission Inquiry Form
    // =========================================================================
    const admissionForm = document.getElementById("admission-form");
    if (admissionForm) {
        const phoneField = document.getElementById("student-phone");
        if (phoneField) {
            phoneField.addEventListener("input", function () {
                this.value = this.value.replace(/\D/g, "").slice(0, 10);
            });
        }
        admissionForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const studentName = document.getElementById("student-name").value.trim();
            const fatherName = (document.getElementById("student-father") ? document.getElementById("student-father").value.trim() : "");
            const studentPhone = document.getElementById("student-phone").value.replace(/\D/g, "").trim();
            const studentEmail = (document.getElementById("student-email") ? document.getElementById("student-email").value.trim() : "");
            const studentVillage = (document.getElementById("student-village") ? document.getElementById("student-village").value.trim() : "");
            const currentStudy = (document.getElementById("student-current-study") ? document.getElementById("student-current-study").value : "");
            const studentClass = document.getElementById("student-class").value;
            const studentMessage = document.getElementById("student-message").value.trim();

            if (!studentName || !fatherName || !studentVillage || !currentStudy || studentPhone.length !== 10) {
                alert("कृपया सभी अनिवार्य (*) जानकारी और 10 अंकों का सही मोबाइल नंबर भरें!");
                return;
            }
            if (studentEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
                alert("कृपया सही Gmail / Email दर्ज करें या इसे खाली छोड़ दें।");
                return;
            }

            const whatsappMessage = `*📚 दिव्य ज्योति कोचिंग सेंटर — नया नामांकन फॉर्म*\n\n` +
                `👤 *छात्र/छात्रा का नाम:* ${studentName}\n` +
                `👨 *पिता का नाम:* ${fatherName}\n` +
                `📞 *मोबाइल (WhatsApp):* ${studentPhone}\n` +
                (studentEmail ? `📧 *Gmail:* ${studentEmail}\n` : ``) +
                `📍 *गाँव / पता:* ${studentVillage}\n` +
                `📖 *वर्तमान पढ़ाई (Current Study):* ${currentStudy}\n` +
                `🎯 *नामांकन कक्षा (Admission For):* ${studentClass}\n` +
                (studentMessage ? `📝 *संदेश:* ${studentMessage}\n\n` : `\n`) +
                `कृपया प्रवेश प्रक्रिया, फीस और बैच समय की जानकारी दें। धन्यवाद!`;

            const encodedMessage = encodeURIComponent(whatsappMessage);
            const whatsappUrl = `https://wa.me/919931922883?text=${encodedMessage}`;

            window.open(whatsappUrl, "_blank");
            admissionForm.reset();
        });
    }

    // =========================================================================
    // 7. Gemini AI Study Chatbot Widget
    // =========================================================================
    const API_KEY = 'AIzaSyBE_SHqiTopclvQLPmMGzIB5O-oEgU7xAM';
    const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';

    const chatContainer = document.getElementById('chat-container');
    const chatToggle = document.getElementById('chat-toggle');
    const chatClose = document.getElementById('chat-close');
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const suggestionChips = document.querySelectorAll('.chat-suggestion-chip');

    if (chatToggle && chatContainer) {
        chatToggle.addEventListener('click', () => {
            const isFlex = window.getComputedStyle(chatContainer).display === 'flex';
            chatContainer.style.display = isFlex ? 'none' : 'flex';
            if (!isFlex && userInput && window.innerWidth > 768) userInput.focus();
            if (!isFlex && chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
        });
    }

    if (chatClose && chatContainer) {
        chatClose.addEventListener('click', () => {
            chatContainer.style.display = 'none';
        });
    }

    // Suggestion chips click
    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            if (userInput) {
                userInput.value = chip.textContent;
                handleUserInput();
            }
        });
    });

    function getLocalCoachingReply(prompt) {
        const q = String(prompt || '').toLowerCase();
        if (/^(hi+|hey|hello+|namaste|pranam|salaam|assalam|good\s*(morning|afternoon|evening)|नमस्ते|प्रणाम|हेलो|हाय)\b/i.test(q.trim())) {
            return 'नमस्ते! 🙏 दिव्य ज्योति कोचिंग सेंटर में आपका स्वागत है।\nआप मुझसे Admission, Batch Timings, Address, Notes, Test Series, Result, या किसी Subject की जानकारी पूछ सकते हैं!';
        }
        if (/(admission|enroll|join|fee|fees|नामांकन|एडमिशन|फीस|जुड़)/.test(q)) {
            return '📌 Admission Process:\n• वेबसाइट के "Admission" फॉर्म से ऑनलाइन नाम दर्ज करें या सीधे कोचिंग में संपर्क करें।\n• Classes: 6 से 12 (Bihar Board — Science, Arts, Hindi, Urdu & Non-Hindi)।\n• संपर्क: 9931922883 / 7856094083\n• WhatsApp पर भी तुरंत जानकारी ले सकते हैं!';
        }
        if (/(timing|time|batch|kab|schedule|समय|कब|बैच|क्लास)/.test(q)) {
            return '🕒 Class Timings:\n• सुबह और शाम के अलग-अलग बैच चलते हैं (Classes 6–12 BSEB)।\n• सटीक बैच टाइमिंग जानने के लिए कॉल/WhatsApp करें: 9931922883 या 7856094083।';
        }
        if (/(address|location|where|kaha|parsauni|sitamarhi|पता|कहाँ|लोकेशन)/.test(q)) {
            return '📍 Address:\nDivya Jyoti Coaching Centre\nParsauni Khirodhar, Sitamarhi, Bihar\n📞 Call / WhatsApp: 9931922883 / 7856094083';
        }
        if (/(contact|phone|number|call|whatsapp|email|youtube|instagram|नंबर|संपर्क|ईमेल)/.test(q)) {
            return '📞 Contact & Social Links:\n• Phone/WhatsApp: 9931922883, 7856094083\n• Email: divyajyoticoachingcentreparsau@gmail.com\n• YouTube & Instagram के लिंक वेबसाइट के Contact/Footer सेक्शन में दिए गए हैं।';
        }
        if (/(teacher|faculty|director|sir|sharma|bhola|शिक्षक|सर)/.test(q)) {
            return '👨‍🏫 Leadership & Faculty:\n• Director: Sharma Jee\n• Co-Director: Bhola Jee\n• अनुभवी 11 शिक्षकों की टीम (Science, Maths, Hindi, English, Social Science, Arts & Urdu/Non-Hindi)।';
        }
        if (/(result|rank|topper|roll|रिजल्ट|परिणाम|टॉपर|रैंक)/.test(q)) {
            return '🏆 Test Results:\n• वेबसाइट के "Results" (Notice & Results) सेक्शन में जाकर अपना Roll No. डालकर Official Result Card देखें और प्रिंट करें!\n• Online Mock Test (Quiz) का Live Ranking देखने के लिए हर कार्ड पर "Rank" बटन दबाएँ।';
        }
        if (/(12th|arts|history|geography|polity|12वीं|आर्ट्स)/.test(q)) {
            return '📘 12th Arts & Notes:\n• वेबसाइट के "Notes Hub" में Class 12 चुनकर विषय के अनुसार Unit-Wise Notes, Full Notes, PYQ और Model Papers डाउनलोड/पढ़ें।\n• Online Practice के लिए "Mock Test (Quiz)" सेक्शन खोलें।';
        }
        if (/(10th|science|physics|chemistry|biology|math|hindi|urdu|kislay|10वीं|विज्ञान|गणित|हिंदी|उर्दू|किसलय)/.test(q)) {
            return '📚 Bihar Board 10th Study Material:\n• Notes Hub → Class 10 → Physics / Chemistry / Biology / Maths / Hindi / Social Science / Non-Hindi (किसलय) चुनें।\n• Mock Test (Quiz) सेक्शन में 100-Q VVI Test और Chapter-wise Test देकर तुरंत Solution Notes & Ranking देखें!';
        }
        if (/(note|pdf|quiz|test|mcq|model|pyq|formula|नोट्स|टेस्ट|क्विज|मॉडल|सूत्र)/.test(q)) {
            return '📝 Notes & Mock Test (Quiz):\n• Notes: "Notes Hub" से Unit Notes, Full Notes, Formula Sheet, PYQ & Model Paper पढ़ें या डाउनलोड करें।\n• Tests: "Mock Test (Quiz)" में Start Mock Test दबाकर Live CBT टेस्ट दें — Submit के बाद Point-wise Solution और Rank तुरंत मिलेगा!';
        }
        return '🙏 अभी Live AI सर्वर से कनेक्शन उपलब्ध नहीं है।\nआप कोचिंग से जुड़ी ये जानकारी तुरंत पूछ सकते हैं:\n• Admission Process / Fees\n• Class Timings / Address\n• 10th Science / 12th Arts Notes & Mock Test (Quiz)\n• Test Results / Contact Number\n\nकिसी विषय के डाउट के लिए WhatsApp करें: 9931922883 / 7856094083';
    }

    async function generateResponse(prompt) {
        if (!API_KEY) return getLocalCoachingReply(prompt);
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timerId = controller ? setTimeout(() => controller.abort(), 8000) : null;
        try {
            const fetchOpts = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `You are the friendly and smart AI Study Assistant for Divya Jyoti Coaching Centre (located in Parsauni Khirodhar, Sitamarhi, Bihar, Director: Sharma Jee, Co-Director: Bhola Jee, Contact: 9931922883 / 7856094083, offers coaching for Classes 6 to 12 BSEB). Answer students' academic questions in clear Hindi or English, concise and helpful: ${prompt}`
                        }]
                    }]
                })
            };
            if (controller) fetchOpts.signal = controller.signal;
            const response = await fetch(`${API_URL}?key=${API_KEY}`, fetchOpts);
            if (!response.ok) throw new Error('Failed to generate response');
            const data = await response.json();
            if (!data || !data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts || !data.candidates[0].content.parts[0]) {
                throw new Error('Empty AI response');
            }
            return data.candidates[0].content.parts[0].text;
        } finally {
            if (timerId) clearTimeout(timerId);
        }
    }

    function cleanMarkdown(text) {
        return text.replace(/#{1,6}\s?/g, '').replace(/\*\*/g, '').replace(/\n{3,}/g, '\n\n').trim();
    }

    function addMessage(message, isUser) {
        if (!chatMessages) return;
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', isUser ? 'user-message' : 'bot-message');

        const profileImage = document.createElement('img');
        profileImage.classList.add('profile-image');
        profileImage.src = isUser ? 'images/user.jpg' : 'images/bot.jpg';
        profileImage.alt = isUser ? 'User' : 'Bot';

        const messageContent = document.createElement('div');
        messageContent.classList.add('message-content');
        messageContent.textContent = message;

        messageElement.appendChild(profileImage);
        messageElement.appendChild(messageContent);
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function handleUserInput() {
        if (!userInput) return;
        const userMessage = userInput.value.trim();
        if (userMessage) {
            addMessage(userMessage, true);
            userInput.value = '';
            if (sendButton) sendButton.disabled = true;
            userInput.disabled = true;

            const typingIndicator = document.createElement('div');
            typingIndicator.classList.add('message', 'bot-message');
            typingIndicator.id = 'bot-typing';
            typingIndicator.innerHTML = `
                <img src="images/bot.jpg" class="profile-image" alt="Bot"/>
                <div class="message-content" style="color:#64748b; font-style:italic;">उत्तर तैयार हो रहा है...</div>
            `;
            chatMessages.appendChild(typingIndicator);
            chatMessages.scrollTop = chatMessages.scrollHeight;

            try {
                const botMessage = await generateResponse(userMessage);
                const typingEl = document.getElementById('bot-typing');
                if (typingEl) typingEl.remove();
                addMessage(cleanMarkdown(botMessage), false);
            } catch (error) {
                console.warn('AI API unreachable, using built-in assistant:', error);
                const typingEl = document.getElementById('bot-typing');
                if (typingEl) typingEl.remove();
                addMessage(getLocalCoachingReply(userMessage), false);
            } finally {
                if (sendButton) sendButton.disabled = false;
                userInput.disabled = false;
                if (window.innerWidth > 768) userInput.focus();
            }
        }
    }

    if (sendButton) sendButton.addEventListener('click', handleUserInput);
    if (userInput) {
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleUserInput();
            }
        });
    }

    // Bot Welcome Greeting
    if (chatMessages && chatMessages.children.length === 0) {
        setTimeout(() => {
            addMessage('नमस्ते! 🙏 मैं दिव्य ज्योति कोचिंग सेंटर का AI स्टडी असिस्टेंट हूँ। कक्षा 6 से 12 तक के किसी भी विषय या नामांकन से जुड़ा सवाल पूछें!', false);
        }, 500);
    }

    // =========================================================================
    // 8. Student & Parent Reviews (Submit & Display)
    // =========================================================================
    const REVIEWS_STORAGE_KEY = 'djcc_student_reviews_v1';
    const reviewForm = document.getElementById('review-form');
    const reviewsListEl = document.getElementById('reviews-list');
    const reviewFeedbackEl = document.getElementById('review-form-feedback');
    const reviewRatingInput = document.getElementById('review-rating');
    const starPickButtons = document.querySelectorAll('.star-pick-btn');

    function escapeReviewHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function loadSavedReviews() {
        try {
            const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return [];
        }
    }

    function saveReviews(list) {
        try {
            localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(list));
            return true;
        } catch (err) {
            return false;
        }
    }

    function updateStarPicker(rating) {
        const val = Math.max(1, Math.min(5, Number(rating) || 5));
        if (reviewRatingInput) reviewRatingInput.value = String(val);
        starPickButtons.forEach((btn) => {
            const starVal = Number(btn.getAttribute('data-rating') || 0);
            btn.classList.toggle('active', starVal <= val);
            btn.setAttribute('aria-pressed', starVal <= val ? 'true' : 'false');
        });
    }

    function renderReviews() {
        if (!reviewsListEl) return;
        const reviews = loadSavedReviews();
        if (reviews.length === 0) {
            reviewsListEl.innerHTML = `
                <div class="reviews-empty-state">
                    <i class="fas fa-comment-dots"></i>
                    <p>अभी कोई समीक्षा नहीं जोड़ी गई है। सबसे पहले अपना अनुभव साझा करें!</p>
                </div>
            `;
            return;
        }
        reviewsListEl.innerHTML = reviews.map((rev) => {
            const starsCount = Math.max(1, Math.min(5, Number(rev.rating) || 5));
            const starsHtml = '<i class="fas fa-star"></i>'.repeat(starsCount) +
                '<i class="far fa-star"></i>'.repeat(5 - starsCount);
            const roleBadge = rev.role ? `<span>${escapeReviewHtml(rev.role)}</span>` : '<span>छात्र / अभिभावक</span>';
            const dateLine = rev.date ? `<div class="review-date">${escapeReviewHtml(rev.date)}</div>` : '';
            return `
                <div class="review-card">
                    <div class="review-stars">${starsHtml}</div>
                    <p>"${escapeReviewHtml(rev.message)}"</p>
                    <div class="reviewer-meta">
                        <h5>${escapeReviewHtml(rev.name)}</h5>
                        ${roleBadge}
                    </div>
                    ${dateLine}
                </div>
            `;
        }).join('');
    }

    if (starPickButtons.length > 0) {
        starPickButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                updateStarPicker(btn.getAttribute('data-rating'));
            });
        });
        updateStarPicker(5);
    }

    if (reviewForm) {
        reviewForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const nameInput = document.getElementById('reviewer-name');
            const roleInput = document.getElementById('reviewer-role');
            const msgInput = document.getElementById('reviewer-message');
            const name = nameInput ? nameInput.value.trim() : '';
            const role = roleInput ? roleInput.value.trim() : '';
            const message = msgInput ? msgInput.value.trim() : '';
            const rating = reviewRatingInput ? Number(reviewRatingInput.value) || 5 : 5;

            if (!name || !message) {
                alert('कृपया अपना नाम और समीक्षा लिखें!');
                return;
            }

            const existing = loadSavedReviews();
            existing.unshift({
                id: Date.now(),
                name,
                role,
                message,
                rating: Math.max(1, Math.min(5, rating)),
                date: new Date().toLocaleDateString('hi-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                })
            });
            saveReviews(existing.slice(0, 100));
            renderReviews();
            reviewForm.reset();
            updateStarPicker(5);

            if (reviewFeedbackEl) {
                reviewFeedbackEl.textContent = 'धन्यवाद! आपकी समीक्षा सफलतापूर्वक जोड़ दी गई है।';
                reviewFeedbackEl.classList.add('show');
                setTimeout(() => {
                    reviewFeedbackEl.classList.remove('show');
                }, 4000);
            }
        });
    }

    renderReviews();

    // =========================================================================
    // 9. Full-Size Photo Lightbox (Gallery & Hero Slider Photos)
    // =========================================================================
    const lightboxModal = document.getElementById("photo-lightbox-modal");
    const lightboxImg = document.getElementById("photo-lightbox-img");
    const lightboxCaption = document.getElementById("photo-lightbox-caption");
    const lightboxClose = document.getElementById("photo-lightbox-close");

    function openPhotoLightbox(src, caption) {
        if (!lightboxModal || !lightboxImg || !src) return;
        lightboxImg.src = src;
        if (lightboxCaption) lightboxCaption.textContent = caption || "";
        lightboxModal.classList.add("active");
        lightboxModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closePhotoLightbox() {
        if (!lightboxModal) return;
        lightboxModal.classList.remove("active");
        lightboxModal.setAttribute("aria-hidden", "true");
        if (lightboxImg) lightboxImg.src = "";
        document.body.style.overflow = "";
    }

    if (lightboxClose) lightboxClose.addEventListener("click", closePhotoLightbox);
    if (lightboxModal) {
        lightboxModal.addEventListener("click", (e) => {
            if (e.target === lightboxModal) closePhotoLightbox();
        });
    }
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightboxModal && lightboxModal.classList.contains("active")) {
            closePhotoLightbox();
        }
    });

    document.querySelectorAll(".gallery-item").forEach(item => {
        item.addEventListener("click", () => {
            const img = item.querySelector("img");
            if (!img) return;
            const title = item.querySelector("h4");
            const caption = item.getAttribute("data-caption") || (title ? title.textContent : img.alt) || "";
            openPhotoLightbox(img.src, caption);
        });
    });

    document.querySelectorAll(".hero-slide-img").forEach(img => {
        img.style.cursor = "zoom-in";
        img.addEventListener("click", () => {
            openPhotoLightbox(img.src, img.alt || "");
        });
    });

    /* ==========================================================================
       10. Live Notices & Published Test Results Board (Links to result.html)
       ========================================================================== */
    const noticesListEl = document.getElementById("notices-list");
    async function renderHomepageNotices() {
        if (!noticesListEl || !window.DJCCData || !window.DJCCData.fetchNotices) return;
        const catLabels = window.DJCCData.NOTICE_CAT_LABELS || {
            result: "Test Result", notice: "Notice", urgent: "Urgent", schedule: "Schedule", holiday: "Holiday"
        };
        const notices = await window.DJCCData.fetchNotices({ includeDrafts: false });

        // Update Top Scrolling Announcement Bar with ONLY published Results
        const tickerTrack = document.getElementById("top-ticker-track");
        const topBadge = document.getElementById("top-bar-badge");
        if (tickerTrack) {
            const publishedResults = notices.filter(n =>
                (n.status || "published") !== "draft" &&
                (n.category === "result" || Boolean(n.resultText))
            );
            if (publishedResults.length > 0) {
                if (topBadge) topBadge.innerHTML = `<i class="fas fa-trophy"></i> Result Out`;
                const itemsHtml = publishedResults.map(r => {
                    const clsTxt = r.classLabel ? ` (${esc(r.classLabel)})` : "";
                    return `<a href="result.html?id=${encodeURIComponent(r.id)}" class="ticker-result-link"><span class="tk-tag">NEW</span> 🏆 ${esc(r.title)}${clsTxt} — Check Result →</a>`;
                }).join("");
                const batchNote = `<span><i class="fas fa-bullhorn"></i> सत्र 2027-28 के लिए नया नामांकन प्रारंभ!</span>`;
                tickerTrack.innerHTML = itemsHtml + batchNote;
                tickerTrack.classList.add("is-scrolling");
            } else {
                if (topBadge) topBadge.innerHTML = `<i class="fas fa-bullhorn"></i> New Batch`;
                tickerTrack.innerHTML = `<span>सत्र 2027-28 के लिए नया नामांकन प्रारंभ! सीमित सीटें उपलब्ध।</span>`;
                tickerTrack.classList.remove("is-scrolling");
            }
        }

        if (!notices.length) {
            noticesListEl.innerHTML = `
                <div class="notices-empty">
                    <i class="fas fa-bullhorn"></i>
                    <strong>अभी कोई नई सूचना या प्रकाशित टेस्ट रिजल्ट उपलब्ध नहीं है।</strong>
                    <p style="margin-top:4px;font-size:0.84rem;">नए साप्ताहिक टेस्ट रिजल्ट व जरूरी नोटिस यहाँ सबसे पहले दिखेंगे। आप ऊपर दिए <strong>Check Result Portal</strong> या नीचे <strong>Mock Test (Quiz)</strong> से ऑनलाइन टेस्ट दे सकते हैं।</p>
                </div>
            `;
            return;
        }
        noticesListEl.innerHTML = notices.slice(0, 12).map(n => {
            const cat = n.category || "notice";
            const isResult = cat === "result" || Boolean(n.resultText);
            const hasFile = Boolean(n.attachmentUrl);
            const stuCount = (n.resultData && Array.isArray(n.resultData.students)) ? n.resultData.students.length : 0;
            const iconCls = cat === "result" ? "fa-award" : cat === "urgent" ? "fa-triangle-exclamation" : cat === "schedule" ? "fa-calendar-days" : cat === "holiday" ? "fa-umbrella-beach" : "fa-bullhorn";

            const actions = [];
            if (isResult || hasFile) {
                actions.push(`<a href="result.html?id=${encodeURIComponent(n.id)}" class="btn-notice-action result"><i class="fas ${isResult ? "fa-award" : "fa-file-arrow-down"}"></i> ${isResult ? "Check Result" : "View File"} <i class="fas fa-arrow-right"></i></a>`);
            }
            if (n.externalUrl) {
                actions.push(`<a href="${esc(n.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn-notice-action link"><i class="fas fa-up-right-from-square"></i> Open Link</a>`);
            }

            return `
                <div class="notice-row-card is-${esc(cat)}">
                    <div class="notice-row-left">
                        <div class="notice-tags-line">
                            <span class="notice-cat-badge ${esc(cat)}"><i class="fas ${iconCls}"></i> ${esc(cat === "result" ? "RESULT LIVE" : (catLabels[cat] || "NOTICE"))}</span>
                            ${n.pinned ? `<span class="notice-meta-chip pin"><i class="fas fa-thumbtack"></i> Pinned</span>` : ""}
                            ${n.date ? `<span class="notice-meta-chip"><i class="far fa-calendar-alt"></i> ${esc(n.date)}</span>` : ""}
                            ${n.classLabel ? `<span class="notice-meta-chip"><i class="fas fa-graduation-cap"></i> ${esc(n.classLabel)}</span>` : ""}
                            ${stuCount > 0 ? `<span class="notice-meta-chip"><i class="fas fa-users"></i> ${stuCount} Students</span>` : ""}
                            ${hasFile ? `<span class="notice-meta-chip"><i class="fas ${n.attachmentType === "doc" ? "fa-file-word" : "fa-file-pdf"}"></i> ${esc(String(n.attachmentType || "PDF").toUpperCase())}</span>` : ""}
                        </div>
                        <h4>${esc(n.title)}</h4>
                        ${n.description ? `<p>${esc(n.description)}</p>` : ""}
                    </div>
                    ${actions.length ? `<div class="notice-row-actions">${actions.join("")}</div>` : ""}
                </div>
            `;
        }).join("");
    }
    renderHomepageNotices();
});
