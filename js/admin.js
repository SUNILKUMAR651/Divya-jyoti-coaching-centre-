/**
 * DIVYA JYOTI COACHING CENTRE - Admin Panel Logic
 * Manages Notes, Test Quizzes (with MCQ Builder), Curriculum Units,
 * JSON Export/Import Backup, and Client-side Auth Gate.
 */

document.addEventListener("DOMContentLoaded", function () {
    const SESSION_KEY = "djcc_admin_session_active";
    const esc = (s) => window.DJCCData.escapeHtml(s);

    let data = window.DJCCData.loadData();
    let builderQuestions = [];

    // =========================================================================
    // Toast Helper
    // =========================================================================
    function showToast(msg, isError = false) {
        const wrap = document.getElementById("toast-container");
        if (!wrap) return;
        const t = document.createElement("div");
        t.className = `toast ${isError ? "error" : ""}`;
        t.textContent = msg;
        wrap.appendChild(t);
        setTimeout(() => t.remove(), 3200);
    }

    function persist() {
        try {
            window.DJCCData.saveData(data);
            return true;
        } catch (err) {
            showToast("Storage full! कृपया बड़े PDF के लिए Google Drive लिंक इस्तेमाल करें।", true);
            return false;
        }
    }

    // =========================================================================
    // Login & Session Handling
    // =========================================================================
    const loginScreen = document.getElementById("login-screen");
    const adminApp = document.getElementById("admin-app");
    const loginForm = document.getElementById("login-form");
    const loginPassInput = document.getElementById("admin-password-input");
    const loginError = document.getElementById("login-error");
    const logoutBtn = document.getElementById("logout-btn");

    function showApp() {
        loginScreen.style.display = "none";
        adminApp.style.display = "flex";
        initAll();
    }

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const entered = loginPassInput.value;
        if (entered === window.DJCCData.getAdminPassword()) {
            sessionStorage.setItem(SESSION_KEY, "1");
            loginError.textContent = "";
            loginPassInput.value = "";
            showApp();
            showToast("Welcome back to DJCC Admin Panel!");
        } else {
            loginError.textContent = "गलत पासवर्ड! कृपया सही पासवर्ड दर्ज करें।";
        }
    });

    logoutBtn.addEventListener("click", () => {
        sessionStorage.removeItem(SESSION_KEY);
        adminApp.style.display = "none";
        loginScreen.style.display = "flex";
    });

    // =========================================================================
    // Sidebar Tabs & Mobile Menu
    // =========================================================================
    const sidebar = document.getElementById("sidebar");
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const navItems = document.querySelectorAll(".sidebar-nav .nav-item");
    const tabPanels = document.querySelectorAll(".tab-panel");
    const pageTitle = document.getElementById("page-title");

    const TAB_TITLES = {
        dashboard: "Dashboard Overview",
        notes: "Upload & Manage Notes",
        quizzes: "Test Quizzes Builder",
        structure: "Manage Units & Subjects",
        settings: "Backup & Settings"
    };

    function switchTab(tabId) {
        navItems.forEach(n => n.classList.toggle("active", n.dataset.tab === tabId));
        tabPanels.forEach(p => p.classList.toggle("active", p.id === `tab-${tabId}`));
        if (pageTitle) pageTitle.textContent = TAB_TITLES[tabId] || "Admin Panel";
        if (sidebar) sidebar.classList.remove("open");
    }

    navItems.forEach(item => {
        item.addEventListener("click", () => switchTab(item.dataset.tab));
    });

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));
    }

    // Quick button on dashboard to jump straight to Class 10 Science upload
    const quickSciBtn = document.getElementById("quick-upload-sci-btn");
    if (quickSciBtn) {
        quickSciBtn.addEventListener("click", () => {
            switchTab("notes");
            setCascadeValues("note", "10", "science", "physics", "");
            document.getElementById("note-title").focus();
        });
    }

    // =========================================================================
    // Cascading Dropdowns Helper (Class -> Subject -> Branch -> Unit)
    // =========================================================================
    function populateCascadeClasses(prefix) {
        const clsEl = document.getElementById(`${prefix}-class`);
        if (!clsEl) return;
        const prev = clsEl.value;
        clsEl.innerHTML = data.classes.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
        if (prev && data.classes.some(c => c.id === prev)) clsEl.value = prev;
        populateCascadeSubjects(prefix);
    }

    function populateCascadeSubjects(prefix) {
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjEl = document.getElementById(`${prefix}-subject`);
        const cls = window.DJCCData.findClass(data, clsId);
        if (!cls) return;
        const prev = subjEl.value;
        subjEl.innerHTML = cls.subjects.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
        if (prev && cls.subjects.some(s => s.id === prev)) subjEl.value = prev;
        populateCascadeBranches(prefix);
    }

    function populateCascadeBranches(prefix) {
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const branchWrap = document.getElementById(`${prefix}-branch-wrap`);
        const branchEl = document.getElementById(`${prefix}-branch`);
        const subj = window.DJCCData.findSubject(data, clsId, subjId);

        if (subj && subj.hasBranches && subj.branches && subj.branches.length) {
            branchWrap.style.display = "flex";
            const prev = branchEl.value;
            branchEl.innerHTML = subj.branches.map(b => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join("");
            if (prev && subj.branches.some(b => b.id === prev)) branchEl.value = prev;
        } else {
            branchWrap.style.display = "none";
            branchEl.innerHTML = "";
        }
        populateCascadeUnits(prefix);
    }

    function populateCascadeUnits(prefix) {
        const unitEl = document.getElementById(`${prefix}-unit`);
        if (!unitEl) return;
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const branchId = document.getElementById(`${prefix}-branch`).value || "";
        const units = window.DJCCData.getUnitsForSelection(data, clsId, subjId, branchId);
        const prev = unitEl.value;
        if (units.length === 0) {
            unitEl.innerHTML = `<option value="">-- No units yet (click +) --</option>`;
        } else {
            unitEl.innerHTML = units.map(u => `<option value="${esc(u.id)}">Unit ${esc(u.number)}: ${esc(u.name)}</option>`).join("");
            if (prev && units.some(u => u.id === prev)) unitEl.value = prev;
        }
    }

    function setCascadeValues(prefix, classId, subjectId, branchId, unitId) {
        const clsEl = document.getElementById(`${prefix}-class`);
        const subjEl = document.getElementById(`${prefix}-subject`);
        const branchEl = document.getElementById(`${prefix}-branch`);
        const unitEl = document.getElementById(`${prefix}-unit`);
        clsEl.value = classId;
        populateCascadeSubjects(prefix);
        if (subjectId) subjEl.value = subjectId;
        populateCascadeBranches(prefix);
        if (branchId && branchEl) branchEl.value = branchId;
        populateCascadeUnits(prefix);
        if (unitId && unitEl) unitEl.value = unitId;
    }

    function bindCascade(prefix) {
        const clsEl = document.getElementById(`${prefix}-class`);
        const subjEl = document.getElementById(`${prefix}-subject`);
        const branchEl = document.getElementById(`${prefix}-branch`);
        if (clsEl) clsEl.addEventListener("change", () => populateCascadeSubjects(prefix));
        if (subjEl) subjEl.addEventListener("change", () => populateCascadeBranches(prefix));
        if (branchEl) branchEl.addEventListener("change", () => populateCascadeUnits(prefix));
    }

    function quickAddUnit(prefix) {
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const branchId = document.getElementById(`${prefix}-branch`).value || "";
        const subj = window.DJCCData.findSubject(data, clsId, subjId);
        if (!subj) return;

        const targetUnits = window.DJCCData.getUnitsForSelection(data, clsId, subjId, branchId);
        const nextNum = targetUnits.length ? Math.max(...targetUnits.map(u => Number(u.number) || 0)) + 1 : 1;
        const name = prompt(`Unit ${nextNum} का नाम दर्ज करें:`);
        if (!name || !name.trim()) return;

        const newUnit = {
            id: window.DJCCData.generateId("unit"),
            number: nextNum,
            name: name.trim()
        };

        if (subj.hasBranches) {
            const br = (subj.branches || []).find(b => b.id === branchId);
            if (!br) return;
            br.units = br.units || [];
            br.units.push(newUnit);
        } else {
            subj.units = subj.units || [];
            subj.units.push(newUnit);
        }

        if (persist()) {
            populateCascadeUnits("note");
            populateCascadeUnits("quiz");
            document.getElementById(`${prefix}-unit`).value = newUnit.id;
            renderStructureTree();
            renderDashboard();
            showToast(`Unit ${nextNum} added successfully!`);
        }
    }

    function quickEditUnit(prefix) {
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const branchId = document.getElementById(`${prefix}-branch`).value || "";
        const unitId = document.getElementById(`${prefix}-unit`).value;
        if (!unitId) {
            showToast("पहले कोई Unit चुनें जिसे बदलना है।", true);
            return;
        }
        const units = window.DJCCData.getUnitsForSelection(data, clsId, subjId, branchId);
        const unit = units.find(u => u.id === unitId);
        if (!unit) return;

        const newName = prompt("Unit / Section का नया नाम लिखें:", unit.name);
        if (!newName || !newName.trim()) return;
        unit.name = newName.trim();

        if (persist()) {
            populateCascadeUnits("note");
            populateCascadeUnits("quiz");
            document.getElementById(`${prefix}-unit`).value = unit.id;
            renderStructureTree();
            renderDashboard();
            renderNotesList();
            renderQuizzesList();
            showToast("Unit name updated!");
        }
    }

    function quickDeleteUnit(prefix) {
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const branchId = document.getElementById(`${prefix}-branch`).value || "";
        const unitId = document.getElementById(`${prefix}-unit`).value;
        if (!unitId) {
            showToast("पहले कोई Unit चुनें।", true);
            return;
        }
        const subj = window.DJCCData.findSubject(data, clsId, subjId);
        if (!subj) return;
        if (!confirm("क्या आप इस Unit को हटाना चाहते हैं?")) return;

        if (subj.hasBranches && branchId) {
            const br = (subj.branches || []).find(b => b.id === branchId);
            if (br) br.units = (br.units || []).filter(u => u.id !== unitId);
        } else {
            subj.units = (subj.units || []).filter(u => u.id !== unitId);
        }

        if (persist()) {
            populateCascadeUnits("note");
            populateCascadeUnits("quiz");
            renderStructureTree();
            renderDashboard();
            showToast("Unit deleted!");
        }
    }

    // =========================================================================
    // Dashboard Rendering
    // =========================================================================
    function renderDashboard() {
        const statsWrap = document.getElementById("dashboard-stats");
        const totalQuestions = data.quizzes.reduce((sum, q) => sum + ((q.questions || []).length), 0);
        let totalUnits = 0;
        data.classes.forEach(c => {
            c.subjects.forEach(s => {
                if (s.hasBranches && s.branches) {
                    s.branches.forEach(b => totalUnits += (b.units || []).length);
                } else {
                    totalUnits += (s.units || []).length;
                }
            });
        });

        statsWrap.innerHTML = `
            <div class="stat-box">
                <div class="stat-icon" style="background:#3b82f6;"><i class="fas fa-file-pdf"></i></div>
                <div><h3>${data.notes.length}</h3><p>Total Uploaded Notes</p></div>
            </div>
            <div class="stat-box">
                <div class="stat-icon" style="background:#10b981;"><i class="fas fa-clipboard-question"></i></div>
                <div><h3>${data.quizzes.length}</h3><p>Total Test Quizzes</p></div>
            </div>
            <div class="stat-box">
                <div class="stat-icon" style="background:#8b5cf6;"><i class="fas fa-list-check"></i></div>
                <div><h3>${totalQuestions}</h3><p>Total MCQ Questions</p></div>
            </div>
            <div class="stat-box">
                <div class="stat-icon" style="background:#ff6b00;"><i class="fas fa-layer-group"></i></div>
                <div><h3>${totalUnits}</h3><p>Total Units / Chapters</p></div>
            </div>
        `;

        // Class 10 Science Breakdown
        const sciGrid = document.getElementById("science-breakdown-grid");
        const sciSubj = window.DJCCData.findSubject(data, "10", "science");
        if (sciSubj && sciSubj.branches) {
            sciGrid.innerHTML = sciSubj.branches.map(br => {
                const nCount = data.notes.filter(n => n.classId === "10" && n.subjectId === "science" && n.branchId === br.id).length;
                const qCount = data.quizzes.filter(q => q.classId === "10" && q.subjectId === "science" && q.branchId === br.id).length;
                return `
                    <div class="branch-card" style="--branch-color:${esc(br.color || "#3b82f6")};">
                        <div class="branch-card-head">
                            <div class="branch-card-icon"><i class="fas ${esc(br.icon || "fa-atom")}"></i></div>
                            <div>
                                <h4>${esc(br.name)}</h4>
                                <small style="color:#64748b;">${(br.units || []).length} Units Configured</small>
                            </div>
                        </div>
                        <div class="branch-card-stats">
                            <span><i class="fas fa-file-pdf"></i> ${nCount} Notes</span>
                            <span><i class="fas fa-bolt"></i> ${qCount} Quizzes</span>
                        </div>
                    </div>
                `;
            }).join("");
        }

        // Recent uploads
        const recentBody = document.getElementById("recent-uploads-tbody");
        const combined = [
            ...data.notes.map(n => ({ ...n, _kind: "note" })),
            ...data.quizzes.map(q => ({ ...q, _kind: "quiz" }))
        ].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).slice(0, 8);

        recentBody.innerHTML = combined.length ? combined.map(item => {
            const labels = window.DJCCData.getHierarchyLabels(data, item);
            const path = labels.branchName
                ? `${labels.className} • ${labels.subjectName} • ${labels.branchName}`
                : `${labels.className} • ${labels.subjectName}`;
            return `
                <tr>
                    <td><span class="tag ${item._kind === "note" ? "tag-note" : "tag-quiz"}">${item._kind === "note" ? "NOTE" : "QUIZ"}</span></td>
                    <td><strong>${esc(item.title)}</strong></td>
                    <td>${esc(path)}</td>
                    <td>${esc(labels.unitName)}</td>
                    <td>${esc(item.createdAt || "-")}</td>
                    <td>
                        <div class="table-actions">
                            <button type="button" class="btn-chip edit recent-edit-btn" data-kind="${item._kind}" data-id="${esc(item.id)}"><i class="fas fa-pen"></i> Edit</button>
                            <button type="button" class="btn-chip delete recent-delete-btn" data-kind="${item._kind}" data-id="${esc(item.id)}"><i class="fas fa-trash"></i> Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("") : `<tr><td colspan="6" style="text-align:center;color:#64748b;">अभी कोई अपलोड नहीं है।</td></tr>`;

        recentBody.querySelectorAll(".recent-edit-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                if (btn.dataset.kind === "note") {
                    switchTab("notes");
                    const target = document.querySelector(`.edit-note-btn[data-id="${CSS.escape(btn.dataset.id)}"]`);
                    if (target) target.click();
                } else {
                    switchTab("quizzes");
                    const target = document.querySelector(`.edit-quiz-btn[data-id="${CSS.escape(btn.dataset.id)}"]`);
                    if (target) target.click();
                }
            });
        });

        recentBody.querySelectorAll(".recent-delete-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const isNote = btn.dataset.kind === "note";
                if (!confirm(`क्या आप इस ${isNote ? "Note" : "Quiz"} को हटाना चाहते हैं?`)) return;
                if (isNote) data.notes = data.notes.filter(n => n.id !== btn.dataset.id);
                else data.quizzes = data.quizzes.filter(q => q.id !== btn.dataset.id);
                if (persist()) {
                    renderDashboard();
                    renderNotesList();
                    renderQuizzesList();
                    showToast(`${isNote ? "Note" : "Quiz"} deleted!`);
                }
            });
        });
    }

    // =========================================================================
    // Notes CRUD (Supports PDF/Link AND Text Format)
    // =========================================================================
    const noteForm = document.getElementById("note-form");
    const noteFileInput = document.getElementById("note-file-input");
    const noteFileStatus = document.getElementById("note-file-status");
    const noteCancelEditBtn = document.getElementById("note-cancel-edit-btn");
    const noteFormatInput = document.getElementById("note-format");
    const notePdfFields = document.getElementById("note-pdf-fields");
    const noteTextFields = document.getElementById("note-text-fields");
    const noteFormatBtns = document.querySelectorAll("#note-format-switcher .format-btn");

    function setNoteFormat(fmt) {
        noteFormatInput.value = fmt;
        noteFormatBtns.forEach(b => b.classList.toggle("active", b.dataset.format === fmt));
        const isText = fmt === "text";
        notePdfFields.style.display = isText ? "none" : "grid";
        noteTextFields.style.display = isText ? "flex" : "none";
        document.getElementById("note-url").required = !isText;
        document.getElementById("note-content-text").required = isText;
    }

    noteFormatBtns.forEach(btn => {
        btn.addEventListener("click", () => setNoteFormat(btn.dataset.format));
    });

    // Optional local file -> data URL (with 2MB safety cap)
    if (noteFileInput) {
        noteFileInput.addEventListener("change", () => {
            const file = noteFileInput.files && noteFileInput.files[0];
            if (!file) return;
            if (file.size > 2 * 1024 * 1024) {
                noteFileStatus.textContent = "⚠️ File > 2MB! कृपया Google Drive पर अपलोड करके लिंक पेस्ट करें।";
                noteFileInput.value = "";
                showToast("File too large for browser storage (max 2MB). Use Google Drive link!", true);
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                document.getElementById("note-url").value = reader.result;
                noteFileStatus.textContent = `✓ Attached: ${file.name} (${Math.round(file.size / 1024)} KB)`;
            };
            reader.readAsDataURL(file);
        });
    }

    function resetNoteForm() {
        document.getElementById("note-edit-id").value = "";
        document.getElementById("note-form-heading").innerHTML = `<i class="fas fa-cloud-arrow-up text-primary"></i> नया नोट्स अपलोड करें (Upload Note)`;
        document.getElementById("note-submit-label").textContent = "Save & Publish Note";
        noteCancelEditBtn.style.display = "none";
        noteFileStatus.textContent = "Browser localStorage limit ~5MB total.";
        noteForm.reset();
        setNoteFormat("pdf");
        populateCascadeClasses("note");
    }

    if (noteCancelEditBtn) noteCancelEditBtn.addEventListener("click", resetNoteForm);
    document.getElementById("note-reset-btn").addEventListener("click", () => setTimeout(resetNoteForm, 0));

    noteForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const editId = document.getElementById("note-edit-id").value;
        const unitId = document.getElementById("note-unit").value;
        if (!unitId) {
            showToast("कृपया पहले Unit चुनें या + बटन से नई Unit बनाएं।", true);
            return;
        }

        const fmt = noteFormatInput.value || "pdf";
        const contentText = fmt === "text" ? document.getElementById("note-content-text").value.trim() : "";
        const url = fmt === "pdf" ? document.getElementById("note-url").value.trim() : "";

        if (fmt === "text" && !contentText) {
            showToast("कृपया नोट्स का टेक्स्ट लिखें या पेस्ट करें।", true);
            return;
        }
        if (fmt === "pdf" && !url) {
            showToast("कृपया PDF/Google Drive लिंक दर्ज करें।", true);
            return;
        }

        const payload = {
            id: editId || window.DJCCData.generateId("note"),
            classId: document.getElementById("note-class").value,
            subjectId: document.getElementById("note-subject").value,
            branchId: document.getElementById("note-branch").value || "",
            unitId,
            format: fmt,
            title: document.getElementById("note-title").value.trim(),
            description: document.getElementById("note-description").value.trim(),
            type: fmt === "text" ? "Text Note" : document.getElementById("note-type").value,
            badge: document.getElementById("note-badge").value.trim() || "Board Notes",
            url,
            contentText,
            createdAt: new Date().toISOString().slice(0, 10)
        };

        if (editId) {
            const idx = data.notes.findIndex(n => n.id === editId);
            if (idx !== -1) data.notes[idx] = { ...data.notes[idx], ...payload };
        } else {
            data.notes.unshift(payload);
        }

        if (persist()) {
            showToast(editId ? "Note updated successfully!" : "Note published successfully!");
            resetNoteForm();
            renderNotesList();
            renderDashboard();
        }
    });

    function renderNotesList() {
        const tbody = document.getElementById("notes-list-tbody");
        const countLabel = document.getElementById("notes-count-label");
        const fClass = document.getElementById("filter-notes-class").value;
        const fSearch = document.getElementById("filter-notes-search").value.trim().toLowerCase();

        const filtered = data.notes.filter(n => {
            if (fClass !== "all" && n.classId !== fClass) return false;
            if (fSearch) {
                const hay = `${n.title} ${n.description} ${n.badge}`.toLowerCase();
                if (!hay.includes(fSearch)) return false;
            }
            return true;
        });

        countLabel.textContent = filtered.length;
        tbody.innerHTML = filtered.length ? filtered.map(n => {
            const labels = window.DJCCData.getHierarchyLabels(data, n);
            const isText = n.format === "text";
            return `
                <tr>
                    <td>
                        <strong>${esc(n.title)}</strong><br>
                        <span class="tag tag-note">${esc(n.type || (isText ? "Text Note" : "PDF File"))}</span>
                        <small style="color:#64748b;">${esc(n.badge)}</small>
                    </td>
                    <td>
                        ${esc(labels.className)} → ${esc(labels.subjectName)}
                        ${labels.branchName ? `<br><span class="tag tag-branch">${esc(labels.branchName)}</span>` : ""}
                    </td>
                    <td>${esc(labels.unitName)}</td>
                    <td>
                        <div class="table-actions">
                            ${!isText && n.url ? `<a href="${esc(n.url)}" target="_blank" class="action-icon-btn" title="Open Link"><i class="fas fa-up-right-from-square"></i></a>` : ""}
                            <button type="button" class="action-icon-btn edit-note-btn" data-id="${esc(n.id)}" title="Edit"><i class="fas fa-pen"></i></button>
                            <button type="button" class="action-icon-btn delete delete-note-btn" data-id="${esc(n.id)}" title="Delete"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("") : `<tr><td colspan="4" style="text-align:center;color:#64748b;">कोई नोट्स नहीं मिला।</td></tr>`;

        tbody.querySelectorAll(".edit-note-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const note = data.notes.find(n => n.id === btn.dataset.id);
                if (!note) return;
                document.getElementById("note-edit-id").value = note.id;
                setCascadeValues("note", note.classId, note.subjectId, note.branchId, note.unitId);
                document.getElementById("note-title").value = note.title;
                document.getElementById("note-description").value = note.description;
                document.getElementById("note-type").value = note.type || "PDF File";
                document.getElementById("note-badge").value = note.badge || "";
                const fmt = note.format === "text" ? "text" : "pdf";
                setNoteFormat(fmt);
                document.getElementById("note-url").value = note.url || "";
                document.getElementById("note-content-text").value = note.contentText || "";
                document.getElementById("note-form-heading").innerHTML = `<i class="fas fa-pen text-primary"></i> Edit Note`;
                document.getElementById("note-submit-label").textContent = "Update Note";
                noteCancelEditBtn.style.display = "inline-flex";
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        tbody.querySelectorAll(".delete-note-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                if (!confirm("क्या आप इस नोट को हटाना चाहते हैं?")) return;
                data.notes = data.notes.filter(n => n.id !== btn.dataset.id);
                if (persist()) {
                    renderNotesList();
                    renderDashboard();
                    showToast("Note deleted.");
                }
            });
        });
    }

    // =========================================================================
    // Test Quiz Builder & CRUD (Supports Interactive MCQ, Text Quiz, PDF Quiz)
    // =========================================================================
    const quizForm = document.getElementById("quiz-form");
    const qBuilderList = document.getElementById("questions-builder-list");
    const builderQCount = document.getElementById("builder-q-count");
    const quizCancelEditBtn = document.getElementById("quiz-cancel-edit-btn");
    const quizFormatInput = document.getElementById("quiz-format");
    const quizMcqFields = document.getElementById("quiz-mcq-fields");
    const quizTextFields = document.getElementById("quiz-text-fields");
    const quizPdfFields = document.getElementById("quiz-pdf-fields");
    const quizFormatBtns = document.querySelectorAll("#quiz-format-switcher .format-btn");
    const quizFileInput = document.getElementById("quiz-file-input");
    const quizFileStatus = document.getElementById("quiz-file-status");
    const parseTextToMcqBtn = document.getElementById("parse-text-to-mcq-btn");

    function setQuizFormat(fmt) {
        quizFormatInput.value = fmt;
        quizFormatBtns.forEach(b => b.classList.toggle("active", b.dataset.format === fmt));
        quizMcqFields.style.display = fmt === "mcq" ? "block" : "none";
        quizTextFields.style.display = fmt === "text" ? "flex" : "none";
        quizPdfFields.style.display = fmt === "pdf" ? "grid" : "none";
        document.getElementById("quiz-url").required = fmt === "pdf";
        // Avoid HTML5 required validation blocking submit on hidden MCQ inputs
        // IMPORTANT: Explanation (.qb-exp) is always OPTIONAL!
        qBuilderList.querySelectorAll(".qb-question, .qb-opt").forEach(inp => {
            inp.required = (fmt === "mcq");
        });
        qBuilderList.querySelectorAll(".qb-exp").forEach(inp => {
            inp.required = false;
        });
    }

    quizFormatBtns.forEach(btn => {
        btn.addEventListener("click", () => setQuizFormat(btn.dataset.format));
    });

    if (quizFileInput) {
        quizFileInput.addEventListener("change", () => {
            const file = quizFileInput.files && quizFileInput.files[0];
            if (!file) return;
            if (file.size > 2 * 1024 * 1024) {
                quizFileStatus.textContent = "⚠️ File > 2MB! कृपया Google Drive लिंक पेस्ट करें।";
                quizFileInput.value = "";
                showToast("File too large (max 2MB). Use Google Drive link!", true);
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                document.getElementById("quiz-url").value = reader.result;
                quizFileStatus.textContent = `✓ Attached: ${file.name} (${Math.round(file.size / 1024)} KB)`;
            };
            reader.readAsDataURL(file);
        });
    }

    // Smart parser: Raw pasted text -> Interactive MCQ array
    function parseRawQuizText(raw) {
        const cleaned = String(raw || "").replace(/\r\n/g, "\n").trim();
        if (!cleaned) return [];
        const blocks = cleaned.split(/\n\s*\n+/);
        const parsed = [];
        const letterMap = { A: 0, B: 1, C: 2, D: 3, "1": 0, "2": 1, "3": 2, "4": 3, "क": 0, "ख": 1, "ग": 2, "घ": 3 };

        blocks.forEach(block => {
            const lines = block.split("\n").map(l => l.trim()).filter(Boolean);
            if (lines.length < 2) return;
            const question = lines[0].replace(/^(?:Q(?:ue)?\.?\s*\d+|प्रश्न\s*\d+|\d+)\s*[.):\-]\s*/i, "").trim();
            const opts = ["", "", "", ""];
            let correctIndex = 0;
            let explanation = "";

            for (let i = 1; i < lines.length; i++) {
                const ln = lines[i];
                const ansM = ln.match(/^(?:Ans(?:wer)?|सही\s*उत्तर|उत्तर)\s*[:\-]\s*\(?([A-Da-d1-4कखगघ])\)?/i);
                const expM = ln.match(/^(?:Exp(?:lanation)?|व्याख्या|हल)\s*[:\-]\s*(.+)$/i);
                if (ansM) {
                    const key = ansM[1].toUpperCase();
                    if (letterMap[key] !== undefined) correctIndex = letterMap[key];
                    continue;
                }
                if (expM) {
                    explanation = expM[1].trim();
                    continue;
                }
                const optM = ln.match(/^\(?([A-Da-dकखगघ])\)?[.):\-]\s*(.+)$/);
                if (optM) {
                    const key = optM[1].toUpperCase();
                    const idx = letterMap[key];
                    if (idx !== undefined) opts[idx] = optM[2].trim();
                }
            }

            if (question && opts[0] && opts[1]) {
                parsed.push({
                    question,
                    options: [opts[0], opts[1], opts[2] || "-", opts[3] || "-"],
                    correctIndex,
                    explanation
                });
            }
        });
        return parsed;
    }

    const quizTextArea = document.getElementById("quiz-content-text");
    const textParseStatus = document.getElementById("text-parse-status");
    if (quizTextArea && textParseStatus) {
        quizTextArea.addEventListener("input", () => {
            const count = parseRawQuizText(quizTextArea.value).length;
            if (count > 0) {
                textParseStatus.innerHTML = `<strong style="color:#16a34a;">✓ ${count} Interactive MCQ questions detected!</strong> Click Convert or Save to publish as CBT Test.`;
            } else {
                textParseStatus.innerHTML = `Paste karne ke baad auto-detect hoga — <b>Save</b> dabane par interactive CBT quiz mein badal jayega!`;
            }
        });
    }

    const insertSampleBtn = document.getElementById("insert-sample-quiz-btn");
    if (insertSampleBtn) {
        insertSampleBtn.addEventListener("click", () => {
            quizTextArea.value = `Q1. प्रकाश की चाल निर्वात में कितनी होती है?\nA) 3×10^6 m/s\nB) 3×10^7 m/s\nC) 3×10^8 m/s\nD) 3×10^9 m/s\nAns: C\nExp: निर्वात में प्रकाश की चाल 3×10^8 मीटर/सेकंड होती है।\n\nQ2. समतल दर्पण की फोकस दूरी कितनी होती है?\nA) शून्य\nB) अनंत (Infinity)\nC) 25 सेमी\nD) -25 सेमी\nAns: B\nExp: समतल दर्पण की वक्रता त्रिज्या अनंत होती है, इसलिए फोकस दूरी भी अनंत होती है।`;
            quizTextArea.dispatchEvent(new Event("input"));
            showToast("Sample quiz text inserted!");
        });
    }

    if (parseTextToMcqBtn) {
        parseTextToMcqBtn.addEventListener("click", () => {
            const raw = document.getElementById("quiz-content-text").value;
            const qs = parseRawQuizText(raw);
            if (!qs.length) {
                showToast("Format match nahi hua! Har question ke beech 1 blank line aur A) B) C) D) / Ans: C likhein.", true);
                return;
            }
            builderQuestions = qs;
            renderQuestionBuilder();
            setQuizFormat("mcq");
            showToast(`Converted ${qs.length} questions to Interactive MCQ!`);
        });
    }

    function createBlankQuestion() {
        return { question: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" };
    }

    function syncBuilderFromDom() {
        const cards = qBuilderList.querySelectorAll(".q-builder-card");
        builderQuestions = Array.from(cards).map((card, idx) => {
            const qText = card.querySelector(".qb-question").value;
            const opts = Array.from(card.querySelectorAll(".qb-opt")).map(i => i.value);
            const checked = card.querySelector(`input[name="qb-correct-${idx}"]:checked`);
            const exp = card.querySelector(".qb-exp").value;
            return {
                question: qText,
                options: opts,
                correctIndex: checked ? Number(checked.value) : 0,
                explanation: exp
            };
        });
    }

    function renderQuestionBuilder() {
        const isMcq = (quizFormatInput.value || "mcq") === "mcq";
        builderQCount.textContent = builderQuestions.length;
        const labels = ["A", "B", "C", "D"];
        qBuilderList.innerHTML = builderQuestions.map((q, idx) => `
            <div class="q-builder-card">
                <div class="q-builder-head">
                    <strong>Question ${idx + 1}</strong>
                    <button type="button" class="btn-remove-q" data-q-idx="${idx}"><i class="fas fa-trash"></i> Remove</button>
                </div>
                <div class="form-field">
                    <input type="text" class="qb-question" placeholder="प्रश्न लिखें..." value="${esc(q.question)}" ${isMcq ? "required" : ""}>
                </div>
                <div class="q-options-grid">
                    ${[0, 1, 2, 3].map(oi => `
                        <label class="q-opt-row">
                            <input type="radio" name="qb-correct-${idx}" value="${oi}" ${Number(q.correctIndex) === oi ? "checked" : ""}>
                            <span style="font-weight:700;font-size:0.8rem;">${labels[oi]}</span>
                            <input type="text" class="qb-opt" placeholder="Option ${labels[oi]}" value="${esc(q.options[oi] || "")}" ${isMcq ? "required" : ""}>
                        </label>
                    `).join("")}
                </div>
                <div class="form-field" style="margin-top:8px;">
                    <input type="text" class="qb-exp" placeholder="व्याख्या / Explanation (Optional)" value="${esc(q.explanation || "")}">
                </div>
            </div>
        `).join("");

        qBuilderList.querySelectorAll(".btn-remove-q").forEach(btn => {
            btn.addEventListener("click", () => {
                syncBuilderFromDom();
                const i = Number(btn.dataset.qIdx);
                builderQuestions.splice(i, 1);
                if (builderQuestions.length === 0) builderQuestions.push(createBlankQuestion());
                renderQuestionBuilder();
            });
        });
    }

    document.getElementById("add-question-btn").addEventListener("click", () => {
        syncBuilderFromDom();
        builderQuestions.push(createBlankQuestion());
        renderQuestionBuilder();
    });

    function resetQuizForm() {
        document.getElementById("quiz-edit-id").value = "";
        document.getElementById("quiz-form-heading").innerHTML = `<i class="fas fa-circle-plus text-primary"></i> नया टेस्ट क्विज़ बनाएं (Create Test Quiz)`;
        document.getElementById("quiz-submit-label").textContent = "Save & Publish Quiz";
        quizCancelEditBtn.style.display = "none";
        quizFileStatus.textContent = "Browser localStorage limit ~5MB total.";
        quizForm.reset();
        document.getElementById("quiz-category").value = "unit";
        document.getElementById("quiz-status").value = "published";
        document.getElementById("quiz-time").value = 10;
        document.getElementById("quiz-q-limit").value = 0;
        document.getElementById("quiz-pos-marks").value = 1;
        document.getElementById("quiz-neg-marks").value = 0;
        document.getElementById("quiz-pass-pct").value = 40;
        document.getElementById("quiz-shuffle").checked = false;
        document.getElementById("quiz-show-exp").checked = true;
        document.getElementById("quiz-badge").value = "VVI Quiz";
        populateCascadeClasses("quiz");
        builderQuestions = [createBlankQuestion()];
        renderQuestionBuilder();
        setQuizFormat("mcq");
    }

    if (quizCancelEditBtn) quizCancelEditBtn.addEventListener("click", resetQuizForm);
    document.getElementById("quiz-reset-btn").addEventListener("click", resetQuizForm);

    quizForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const category = document.getElementById("quiz-category").value || "unit";
        const unitId = document.getElementById("quiz-unit").value;
        if (category === "unit" && !unitId) {
            showToast("कृपया Unit-Wise Test के लिए Unit चुनें या + बटन से नई Unit बनाएं।", true);
            return;
        }

        let fmt = quizFormatInput.value || "mcq";
        let cleanedQuestions = [];
        let contentText = "";
        let url = "";

        if (fmt === "mcq") {
            syncBuilderFromDom();
            cleanedQuestions = builderQuestions
                .map(q => ({
                    question: q.question.trim(),
                    options: q.options.map(o => o.trim()),
                    correctIndex: q.correctIndex,
                    explanation: q.explanation.trim()
                }))
                .filter(q => q.question && q.options.every(o => o));
            if (!cleanedQuestions.length) {
                showToast("कम से कम 1 पूरा MCQ प्रश्न जोड़ें।", true);
                return;
            }
        } else if (fmt === "text") {
            contentText = document.getElementById("quiz-content-text").value.trim();
            if (!contentText) {
                showToast("कृपया क्विज़ का टेक्स्ट लिखें या पेस्ट करें।", true);
                return;
            }
            // Smart auto-convert to Interactive CBT MCQ if pasted text matches MCQ format!
            const autoQs = parseRawQuizText(contentText);
            if (autoQs.length > 0) {
                cleanedQuestions = autoQs;
                fmt = "mcq";
                showToast(`Auto-converted ${autoQs.length} questions into Live CBT MCQ Test!`);
            }
        } else if (fmt === "pdf") {
            url = document.getElementById("quiz-url").value.trim();
            if (!url) {
                showToast("कृपया PDF / Google Drive लिंक दर्ज करें।", true);
                return;
            }
        }

        const editId = document.getElementById("quiz-edit-id").value;
        const payload = {
            id: editId || window.DJCCData.generateId("quiz"),
            classId: document.getElementById("quiz-class").value,
            subjectId: document.getElementById("quiz-subject").value,
            branchId: document.getElementById("quiz-branch").value || "",
            unitId: category === "unit" ? unitId : "",
            category,
            status: document.getElementById("quiz-status").value || "published",
            format: fmt,
            title: document.getElementById("quiz-title").value.trim(),
            description: document.getElementById("quiz-description").value.trim(),
            timeLimit: Math.max(1, Number(document.getElementById("quiz-time").value) || 10),
            questionLimit: Math.max(0, Number(document.getElementById("quiz-q-limit").value) || 0),
            positiveMarks: Math.max(0.5, Number(document.getElementById("quiz-pos-marks").value) || 1),
            negativeMarks: Math.max(0, Number(document.getElementById("quiz-neg-marks").value) || 0),
            passingPercent: Math.min(100, Math.max(1, Number(document.getElementById("quiz-pass-pct").value) || 40)),
            shuffleQuestions: document.getElementById("quiz-shuffle").checked,
            showExplanations: document.getElementById("quiz-show-exp").checked,
            badge: document.getElementById("quiz-badge").value.trim() || "Test Quiz",
            questions: cleanedQuestions,
            contentText,
            url,
            createdAt: new Date().toISOString().slice(0, 10)
        };

        if (editId) {
            const idx = data.quizzes.findIndex(q => q.id === editId);
            if (idx !== -1) data.quizzes[idx] = { ...data.quizzes[idx], ...payload };
        } else {
            data.quizzes.unshift(payload);
        }

        if (persist()) {
            showToast(editId ? "Quiz updated successfully!" : "Quiz published successfully!");
            resetQuizForm();
            renderQuizzesList();
            renderDashboard();
        }
    });

    function renderQuizzesList() {
        const tbody = document.getElementById("quizzes-list-tbody");
        const countLabel = document.getElementById("quizzes-count-label");
        const fClass = document.getElementById("filter-quizzes-class").value;
        const fSearch = document.getElementById("filter-quizzes-search").value.trim().toLowerCase();

        const filtered = data.quizzes.filter(q => {
            if (fClass !== "all" && q.classId !== fClass) return false;
            if (fSearch) {
                const hay = `${q.title} ${q.description} ${q.badge}`.toLowerCase();
                if (!hay.includes(fSearch)) return false;
            }
            return true;
        });

        const CAT_LABELS = {
            unit: "Unit-Wise",
            full: "Full Test",
            pyq: "PYQ",
            model: "Model Paper"
        };

        countLabel.textContent = filtered.length;
        tbody.innerHTML = filtered.length ? filtered.map(q => {
            const labels = window.DJCCData.getHierarchyLabels(data, q);
            const hasQs = Array.isArray(q.questions) && q.questions.length > 0;
            const fmt = hasQs ? "mcq" : (q.format || "mcq");
            const cat = q.category || "unit";
            const status = q.status || "published";
            const metaText = fmt === "mcq"
                ? `${(q.questions || []).length} Qs${q.questionLimit ? ` (show ${q.questionLimit})` : ""}`
                : fmt === "text" ? "Text Paper" : "PDF File";
            const marksInfo = `+${q.positiveMarks || 1}/-${q.negativeMarks || 0}`;
            return `
                <tr>
                    <td>
                        <strong>${esc(q.title)}</strong><br>
                        <span class="tag tag-cat">${esc(CAT_LABELS[cat] || cat)}</span>
                        <span class="tag tag-quiz">${esc(fmt.toUpperCase())}</span>
                        <span class="tag ${status === "draft" ? "tag-draft" : "tag-live"}">${status === "draft" ? "DRAFT" : "LIVE"}</span><br>
                        <small style="color:#64748b;">${q.timeLimit || 10} min • ${marksInfo}</small>
                    </td>
                    <td>
                        ${esc(labels.className)} → ${esc(labels.subjectName)}
                        ${labels.branchName ? `<br><span class="tag tag-branch">${esc(labels.branchName)}</span>` : ""}
                    </td>
                    <td>${cat === "unit" ? esc(labels.unitName) : `<em>${esc(CAT_LABELS[cat])}</em>`}</td>
                    <td><strong>${metaText}</strong></td>
                    <td>
                        <div class="table-actions">
                            ${fmt === "mcq" ? `<a href="test.html?id=${encodeURIComponent(q.id)}" target="_blank" class="action-icon-btn" title="Open CBT Test"><i class="fas fa-play"></i></a>` : ""}
                            <button type="button" class="action-icon-btn edit-quiz-btn" data-id="${esc(q.id)}" title="Edit"><i class="fas fa-pen"></i></button>
                            <button type="button" class="action-icon-btn delete delete-quiz-btn" data-id="${esc(q.id)}" title="Delete"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("") : `<tr><td colspan="5" style="text-align:center;color:#64748b;">कोई क्विज़ नहीं मिला।</td></tr>`;

        tbody.querySelectorAll(".edit-quiz-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const quiz = data.quizzes.find(q => q.id === btn.dataset.id);
                if (!quiz) return;
                document.getElementById("quiz-edit-id").value = quiz.id;
                setCascadeValues("quiz", quiz.classId, quiz.subjectId, quiz.branchId, quiz.unitId);
                document.getElementById("quiz-category").value = quiz.category || "unit";
                document.getElementById("quiz-status").value = quiz.status || "published";
                document.getElementById("quiz-title").value = quiz.title;
                document.getElementById("quiz-description").value = quiz.description;
                document.getElementById("quiz-time").value = quiz.timeLimit || 10;
                document.getElementById("quiz-q-limit").value = quiz.questionLimit || 0;
                document.getElementById("quiz-pos-marks").value = quiz.positiveMarks || 1;
                document.getElementById("quiz-neg-marks").value = quiz.negativeMarks || 0;
                document.getElementById("quiz-pass-pct").value = quiz.passingPercent || 40;
                document.getElementById("quiz-shuffle").checked = Boolean(quiz.shuffleQuestions);
                document.getElementById("quiz-show-exp").checked = quiz.showExplanations !== false;
                document.getElementById("quiz-badge").value = quiz.badge || "";
                const fmt = quiz.format || "mcq";
                builderQuestions = JSON.parse(JSON.stringify(quiz.questions || []));
                if (!builderQuestions.length) builderQuestions.push(createBlankQuestion());
                renderQuestionBuilder();
                document.getElementById("quiz-content-text").value = quiz.contentText || "";
                document.getElementById("quiz-url").value = quiz.url || "";
                setQuizFormat(fmt);
                document.getElementById("quiz-form-heading").innerHTML = `<i class="fas fa-pen text-primary"></i> Edit Quiz`;
                document.getElementById("quiz-submit-label").textContent = "Update Quiz";
                quizCancelEditBtn.style.display = "inline-flex";
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        tbody.querySelectorAll(".delete-quiz-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                if (!confirm("क्या आप इस टेस्ट क्विज़ को हटाना चाहते हैं?")) return;
                data.quizzes = data.quizzes.filter(q => q.id !== btn.dataset.id);
                if (persist()) {
                    renderQuizzesList();
                    renderDashboard();
                    showToast("Quiz deleted.");
                }
            });
        });
    }

    // =========================================================================
    // Structure (Add/Remove Units)
    // =========================================================================
    const unitForm = document.getElementById("unit-form");
    unitForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const clsId = document.getElementById("unit-class").value;
        const subjId = document.getElementById("unit-subject").value;
        const branchId = document.getElementById("unit-branch").value || "";
        const num = Number(document.getElementById("unit-number").value) || 1;
        const name = document.getElementById("unit-name").value.trim();
        const subj = window.DJCCData.findSubject(data, clsId, subjId);
        if (!subj || !name) return;

        const newUnit = { id: window.DJCCData.generateId("unit"), number: num, name };
        if (subj.hasBranches) {
            const br = (subj.branches || []).find(b => b.id === branchId);
            if (!br) return;
            br.units = br.units || [];
            br.units.push(newUnit);
            br.units.sort((a, b) => Number(a.number) - Number(b.number));
        } else {
            subj.units = subj.units || [];
            subj.units.push(newUnit);
            subj.units.sort((a, b) => Number(a.number) - Number(b.number));
        }

        if (persist()) {
            document.getElementById("unit-name").value = "";
            document.getElementById("unit-number").value = num + 1;
            populateCascadeUnits("note");
            populateCascadeUnits("quiz");
            renderStructureTree();
            renderDashboard();
            showToast(`Unit ${num} added!`);
        }
    });

    function renderStructureTree() {
        const container = document.getElementById("structure-tree-container");
        container.innerHTML = data.classes.map(cls => `
            <div class="tree-class-block">
                <div class="tree-class-head"><i class="fas ${esc(cls.icon || "fa-book")}"></i> ${esc(cls.name)}</div>
                ${cls.subjects.map(subj => {
                    if (subj.hasBranches && subj.branches) {
                        return `
                            <div class="tree-subject-block">
                                <div class="tree-subject-title"><i class="fas ${esc(subj.icon || "fa-flask")}"></i> ${esc(subj.name)}</div>
                                ${subj.branches.map(br => `
                                    <div class="tree-branch-title" style="color:${esc(br.color || "#3b82f6")};">↳ ${esc(br.name)}</div>
                                    <div class="tree-units-list">
                                        ${(br.units || []).map(u => `
                                            <span class="tree-unit-chip">
                                                Unit ${esc(u.number)}: ${esc(u.name)}
                                                <button type="button" class="tree-unit-del" data-cls="${esc(cls.id)}" data-subj="${esc(subj.id)}" data-br="${esc(br.id)}" data-uid="${esc(u.id)}" title="Delete Unit">&times;</button>
                                            </span>
                                        `).join("")}
                                    </div>
                                `).join("")}
                            </div>
                        `;
                    }
                    return `
                        <div class="tree-subject-block">
                            <div class="tree-subject-title"><i class="fas ${esc(subj.icon || "fa-book-open")}"></i> ${esc(subj.name)}</div>
                            <div class="tree-units-list">
                                ${(subj.units || []).map(u => `
                                    <span class="tree-unit-chip">
                                        Unit ${esc(u.number)}: ${esc(u.name)}
                                        <button type="button" class="tree-unit-del" data-cls="${esc(cls.id)}" data-subj="${esc(subj.id)}" data-br="" data-uid="${esc(u.id)}" title="Delete Unit">&times;</button>
                                    </span>
                                `).join("")}
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>
        `).join("");

        container.querySelectorAll(".tree-unit-del").forEach(btn => {
            btn.addEventListener("click", () => {
                if (!confirm("इस यूनिट को हटाने से इससे जुड़े नोट्स/क्विज़ हटेंगे नहीं, केवल यूनिट सूची से हटेगी। जारी रखें?")) return;
                const subj = window.DJCCData.findSubject(data, btn.dataset.cls, btn.dataset.subj);
                if (!subj) return;
                if (subj.hasBranches && btn.dataset.br) {
                    const br = (subj.branches || []).find(b => b.id === btn.dataset.br);
                    if (br) br.units = (br.units || []).filter(u => u.id !== btn.dataset.uid);
                } else {
                    subj.units = (subj.units || []).filter(u => u.id !== btn.dataset.uid);
                }
                if (persist()) {
                    populateCascadeUnits("note");
                    populateCascadeUnits("quiz");
                    renderStructureTree();
                    renderDashboard();
                    showToast("Unit removed.");
                }
            });
        });
    }

    // =========================================================================
    // Backup / Export / Import / Cloud Recovery / Password Settings
    // =========================================================================
    const pushCloudBtn = document.getElementById("push-cloud-btn");
    if (pushCloudBtn) {
        pushCloudBtn.addEventListener("click", async () => {
            const ok = await window.DJCCData.pushToCloud(data);
            if (ok) showToast("All local Notes & Quizzes are now LIVE on Supabase!");
            else showToast("Cloud sync failed. Check internet connection.", true);
        });
    }

    const recoverOldBtn = document.getElementById("recover-old-local-btn");
    if (recoverOldBtn) {
        recoverOldBtn.addEventListener("click", () => {
            const res = window.DJCCData.recoverOldLocalItems();
            if (res.recoveredNotes > 0 || res.recoveredQuizzes > 0) {
                data = res.data;
                initAll();
                showToast(`Recovered ${res.recoveredNotes} Notes & ${res.recoveredQuizzes} Quizzes and synced to Cloud!`);
            } else {
                showToast("No older browser uploads found in v1/v2 storage.");
            }
        });
    }

    document.getElementById("export-json-btn").addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `djcc-study-data-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast("Backup JSON exported!");
    });

    document.getElementById("import-json-input").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(reader.result);
                if (!parsed || !Array.isArray(parsed.classes) || !Array.isArray(parsed.notes) || !Array.isArray(parsed.quizzes)) {
                    throw new Error("Invalid format");
                }
                data = parsed;
                if (persist()) {
                    initAll();
                    showToast("Backup imported successfully!");
                }
            } catch (err) {
                showToast("Invalid JSON backup file!", true);
            }
        };
        reader.readAsText(file);
        e.target.value = "";
    });

    document.getElementById("copy-js-btn").addEventListener("click", async () => {
        const snippet = `const DEFAULT_DATA = ${JSON.stringify(data, null, 4)};`;
        try {
            await navigator.clipboard.writeText(snippet);
            showToast("DEFAULT_DATA copied! Paste it into js/data.js to publish globally.");
        } catch {
            showToast("Copy failed. Please use Export Backup (.json).", true);
        }
    });

    document.getElementById("reset-data-btn").addEventListener("click", () => {
        if (!confirm("क्या आप वाकई सभी बदलाव रीसेट करके डिफ़ॉल्ट डेटा वापस लाना चाहते हैं?")) return;
        data = window.DJCCData.resetData();
        initAll();
        showToast("Data reset to default.");
    });

    document.getElementById("password-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const oldP = document.getElementById("old-password").value;
        const newP = document.getElementById("new-password").value.trim();
        if (oldP !== window.DJCCData.getAdminPassword()) {
            showToast("Current password is incorrect!", true);
            return;
        }
        window.DJCCData.setAdminPassword(newP);
        e.target.reset();
        showToast("Admin password updated!");
    });

    // =========================================================================
    // Filters & Init
    // =========================================================================
    function populateClassFilters() {
        const opts = `<option value="all">All Classes</option>` +
            data.classes.map(c => `<option value="${esc(c.id)}">${esc(c.shortName)}</option>`).join("");
        document.getElementById("filter-notes-class").innerHTML = opts;
        document.getElementById("filter-quizzes-class").innerHTML = opts;
    }

    let initializedBindings = false;
    function initAll() {
        populateCascadeClasses("note");
        populateCascadeClasses("quiz");
        populateCascadeClasses("unit");
        populateClassFilters();

        if (!initializedBindings) {
            bindCascade("note");
            bindCascade("quiz");
            bindCascade("unit");
            document.getElementById("note-add-unit-btn").addEventListener("click", () => quickAddUnit("note"));
            document.getElementById("note-edit-unit-btn").addEventListener("click", () => quickEditUnit("note"));
            document.getElementById("note-del-unit-btn").addEventListener("click", () => quickDeleteUnit("note"));
            document.getElementById("quiz-add-unit-btn").addEventListener("click", () => quickAddUnit("quiz"));
            document.getElementById("quiz-edit-unit-btn").addEventListener("click", () => quickEditUnit("quiz"));
            document.getElementById("quiz-del-unit-btn").addEventListener("click", () => quickDeleteUnit("quiz"));
            document.getElementById("filter-notes-class").addEventListener("change", renderNotesList);
            document.getElementById("filter-notes-search").addEventListener("input", renderNotesList);
            document.getElementById("filter-quizzes-class").addEventListener("change", renderQuizzesList);
            document.getElementById("filter-quizzes-search").addEventListener("input", renderQuizzesList);
            initializedBindings = true;
        }

        if (builderQuestions.length === 0) {
            builderQuestions = [createBlankQuestion()];
        }
        renderQuestionBuilder();
        renderDashboard();
        renderNotesList();
        renderQuizzesList();
        renderStructureTree();
        if (window.DJCCData && typeof window.DJCCData.syncFromCloud === "function") {
            window.DJCCData.syncFromCloud();
        }
    }

    // Clear attached PDF/link buttons (Fast Undo if wrong file attached)
    const noteClearFileBtn = document.getElementById("note-clear-file-btn");
    if (noteClearFileBtn) {
        noteClearFileBtn.addEventListener("click", () => {
            document.getElementById("note-file-input").value = "";
            document.getElementById("note-url").value = "";
            noteFileStatus.textContent = "Cleared! नया PDF या Google Drive लिंक चुनें।";
            showToast("Attached Note PDF / Link removed.");
        });
    }

    const quizClearFileBtn = document.getElementById("quiz-clear-file-btn");
    if (quizClearFileBtn) {
        quizClearFileBtn.addEventListener("click", () => {
            document.getElementById("quiz-file-input").value = "";
            document.getElementById("quiz-url").value = "";
            quizFileStatus.textContent = "Cleared! नया PDF या Google Drive लिंक चुनें।";
            showToast("Attached Quiz PDF / Link removed.");
        });
    }

    // Delete All Notes / Quizzes buttons
    const deleteAllNotesBtn = document.getElementById("delete-all-notes-btn");
    if (deleteAllNotesBtn) {
        deleteAllNotesBtn.addEventListener("click", () => {
            if (!data.notes.length) { showToast("No notes to delete."); return; }
            if (!confirm(`क्या आप वाकई सभी ${data.notes.length} Notes को हमेशा के लिए हटाना चाहते हैं?`)) return;
            data.notes = [];
            if (persist()) {
                renderNotesList();
                renderDashboard();
                showToast("All notes deleted!");
            }
        });
    }

    const deleteAllQuizzesBtn = document.getElementById("delete-all-quizzes-btn");
    if (deleteAllQuizzesBtn) {
        deleteAllQuizzesBtn.addEventListener("click", () => {
            if (!data.quizzes.length) { showToast("No quizzes to delete."); return; }
            if (!confirm(`क्या आप वाकई सभी ${data.quizzes.length} Quizzes को हमेशा के लिए हटाना चाहते हैं?`)) return;
            data.quizzes = [];
            if (persist()) {
                renderQuizzesList();
                renderDashboard();
                showToast("All quizzes deleted!");
            }
        });
    }

    // Toggle Unit dropdown enabled state based on Test Category
    const quizCategoryEl = document.getElementById("quiz-category");
    const quizUnitEl = document.getElementById("quiz-unit");
    const quizAddUnitBtn = document.getElementById("quiz-add-unit-btn");
    function syncQuizUnitRequirement() {
        if (!quizCategoryEl || !quizUnitEl) return;
        const isUnitWise = quizCategoryEl.value === "unit";
        quizUnitEl.required = isUnitWise;
        quizUnitEl.disabled = !isUnitWise;
        if (quizAddUnitBtn) quizAddUnitBtn.disabled = !isUnitWise;
        const quizEditBtn = document.getElementById("quiz-edit-unit-btn");
        const quizDelBtn = document.getElementById("quiz-del-unit-btn");
        if (quizEditBtn) quizEditBtn.disabled = !isUnitWise;
        if (quizDelBtn) quizDelBtn.disabled = !isUnitWise;
    }
    if (quizCategoryEl) {
        quizCategoryEl.addEventListener("change", syncQuizUnitRequirement);
        syncQuizUnitRequirement();
    }

    // Live Cloud Sync status badge in topbar
    const storageBadge = document.querySelector(".storage-badge");
    window.addEventListener("djcc:sync", (e) => {
        if (!storageBadge || !e.detail) return;
        const { state, message } = e.detail;
        if (state === "saving") {
            storageBadge.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${esc(message || "Syncing...")}`;
            storageBadge.style.background = "#fef3c7";
            storageBadge.style.color = "#b45309";
        } else if (state === "synced") {
            storageBadge.innerHTML = `<i class="fas fa-cloud"></i> ${esc(message || "Cloud Synced")}`;
            storageBadge.style.background = "#dcfce7";
            storageBadge.style.color = "#15803d";
        } else {
            storageBadge.innerHTML = `<i class="fas fa-triangle-exclamation"></i> ${esc(message || "Local Only")}`;
            storageBadge.style.background = "#fee2e2";
            storageBadge.style.color = "#b91c1c";
        }
    });

    window.addEventListener("djcc:data-updated", (e) => {
        if (e.detail && Array.isArray(e.detail.classes)) {
            data = e.detail;
            populateCascadeClasses("note");
            populateCascadeClasses("quiz");
            populateCascadeClasses("unit");
            populateClassFilters();
            renderDashboard();
            renderNotesList();
            renderQuizzesList();
            renderStructureTree();
        }
    });

    // Auto-login ONLY after all variables, helpers, and listeners are initialized
    if (sessionStorage.getItem(SESSION_KEY) === "1") {
        showApp();
    }
});
