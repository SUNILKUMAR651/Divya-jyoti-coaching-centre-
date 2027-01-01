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
    // Delete Warning Modal & Restore / Recycle Bin Engine
    // =========================================================================
    const delWarnModal = document.getElementById("delete-warning-modal");
    const delWarnTitle = document.getElementById("del-warn-title");
    const delWarnSubtitle = document.getElementById("del-warn-subtitle");
    const delWarnMessage = document.getElementById("del-warn-message");
    const delWarnNote = document.getElementById("del-warn-note");
    const delWarnCheckWrap = document.getElementById("del-warn-check-wrap");
    const delWarnCheck = document.getElementById("del-warn-check");
    const delWarnCheckLabel = document.getElementById("del-warn-check-label");
    const delWarnConfirmBtn = document.getElementById("del-warn-confirm");
    const delWarnCancelBtn = document.getElementById("del-warn-cancel");
    const delWarnCloseBtn = document.getElementById("del-warn-close");

    let _delWarnResolver = null;
    function finishDeleteWarning(confirmed) {
        if (delWarnModal) {
            delWarnModal.classList.remove("active");
            delWarnModal.setAttribute("aria-hidden", "true");
        }
        if (_delWarnResolver) {
            const fn = _delWarnResolver;
            _delWarnResolver = null;
            fn(Boolean(confirmed));
        }
    }

    if (delWarnCancelBtn) delWarnCancelBtn.addEventListener("click", () => finishDeleteWarning(false));
    if (delWarnCloseBtn) delWarnCloseBtn.addEventListener("click", () => finishDeleteWarning(false));
    if (delWarnCheck && delWarnConfirmBtn) {
        delWarnCheck.addEventListener("change", () => {
            delWarnConfirmBtn.disabled = !delWarnCheck.checked;
        });
    }
    if (delWarnConfirmBtn) {
        delWarnConfirmBtn.addEventListener("click", () => {
            if (delWarnCheckWrap && delWarnCheckWrap.style.display !== "none" && delWarnCheck && !delWarnCheck.checked) return;
            finishDeleteWarning(true);
        });
    }
    if (delWarnModal) {
        delWarnModal.addEventListener("click", (e) => {
            if (e.target === delWarnModal) finishDeleteWarning(false);
        });
    }

    function showDeleteWarning(opts) {
        const cfg = opts || {};
        if (!delWarnModal) return Promise.resolve(confirm(cfg.message || "Delete this item?"));
        if (delWarnTitle) delWarnTitle.innerHTML = `<i class="fas fa-triangle-exclamation"></i> ${esc(cfg.title || "Delete Warning (चेतावनी!)")}`;
        if (delWarnSubtitle) delWarnSubtitle.textContent = cfg.subtitle || "कृपया डिलीट करने से पहले ध्यान से जांचें";
        if (delWarnMessage) delWarnMessage.textContent = cfg.message || "क्या आप वाकई इसे डिलीट करना चाहते हैं?";
        if (delWarnNote) {
            if (cfg.permanent) {
                delWarnNote.className = "warn-safety-note danger";
                delWarnNote.innerHTML = `<i class="fas fa-ban"></i> ${esc(cfg.note || "चेतावनी: यह स्थायी रूप से (permanently) हट जाएगा और वापस Restore नहीं हो सकेगा!")}`;
            } else {
                delWarnNote.className = "warn-safety-note";
                delWarnNote.innerHTML = `<i class="fas fa-shield-halved"></i> ${esc(cfg.note || "चिंता न करें — डिलीट होने के बाद भी यह Restore Bin में सुरक्षित रहेगा और एक क्लिक में वापस लाया जा सकता है!")}`;
            }
        }
        const needCheck = Boolean(cfg.requireCheck);
        if (delWarnCheckWrap && delWarnCheck && delWarnConfirmBtn) {
            delWarnCheckWrap.style.display = needCheck ? "flex" : "none";
            delWarnCheck.checked = false;
            if (delWarnCheckLabel) delWarnCheckLabel.textContent = cfg.checkLabel || "हाँ, मैं वाकई इसे डिलीट / रीसेट करना चाहता हूँ।";
            delWarnConfirmBtn.disabled = needCheck;
            delWarnConfirmBtn.innerHTML = `<i class="fas fa-trash"></i> ${esc(cfg.confirmLabel || "Yes, Delete")}`;
        }
        delWarnModal.classList.add("active");
        delWarnModal.setAttribute("aria-hidden", "false");
        return new Promise((resolve) => {
            _delWarnResolver = resolve;
        });
    }

    function updateRestoreBadges() {
        const count = (window.DJCCData && window.DJCCData.loadTrash) ? window.DJCCData.loadTrash().length : 0;
        const topPill = document.getElementById("topbar-restore-count");
        if (topPill) {
            topPill.textContent = count;
            topPill.style.display = count > 0 ? "inline-flex" : "none";
        }
        const setCnt = document.getElementById("settings-restore-count");
        if (setCnt) setCnt.textContent = count;
    }

    function recordTrash(entry) {
        if (window.DJCCData && window.DJCCData.pushTrashItem) {
            window.DJCCData.pushTrashItem(entry);
            updateRestoreBadges();
        }
    }

    const restoreBinModal = document.getElementById("restore-bin-modal");
    const restoreBinClose = document.getElementById("restore-bin-close");
    const restoreBinList = document.getElementById("restore-bin-list");
    const restoreEmptyBtn = document.getElementById("restore-empty-bin-btn");
    let currentTrashFilter = "all";

    function matchTrashFilter(item, filter) {
        if (filter === "all") return true;
        if (filter === "note") return item.kind === "note" || item.kind === "notes-batch";
        if (filter === "quiz") return item.kind === "quiz" || item.kind === "quizzes-batch";
        return item.kind === filter;
    }

    function trashKindBadge(kind) {
        const map = {
            note: ["Note", "tag-note"],
            "notes-batch": ["Notes Batch", "tag-note"],
            quiz: ["Quiz", "tag-quiz"],
            "quizzes-batch": ["Quizzes Batch", "tag-quiz"],
            unit: ["Unit / Section", "tag-branch"],
            notice: ["Notice / Result", "tag-cat"],
            attempt: ["Student Result", "tag-pass"],
            backup: ["Reset Snapshot", "tag-live"]
        };
        const info = map[kind] || [kind, "tag-cat"];
        return `<span class="tag ${info[1]}">${esc(info[0])}</span>`;
    }

    async function restoreTrashEntry(item) {
        if (!item) return;
        const p = item.payload;
        if (item.kind === "note" && p && p.id) {
            const restored = { ...p, updatedAt: new Date().toISOString(), deleted: false };
            const exIdx = data.notes.findIndex(n => n.id === restored.id);
            if (exIdx !== -1) data.notes[exIdx] = restored;
            else data.notes.unshift(restored);
            const atomicOk = window.DJCCData.saveNoteAtomic ? await window.DJCCData.saveNoteAtomic(restored) : true;
            persist();
            renderNotesList();
            renderDashboard();
            showToast(atomicOk ? `✓ Note restored & synced: ${item.title}` : `Note restored locally (Cloud retry pending): ${item.title}`, !atomicOk);
        } else if (item.kind === "notes-batch" && Array.isArray(p)) {
            const nowIso = new Date().toISOString();
            const ids = new Set(data.notes.map(n => n.id));
            const restoredList = [];
            p.forEach(n => {
                if (n && n.id && !ids.has(n.id)) {
                    const rn = { ...n, updatedAt: nowIso, deleted: false };
                    data.notes.push(rn);
                    ids.add(n.id);
                    restoredList.push(rn);
                }
            });
            if (window.DJCCData.saveNoteAtomic && restoredList.length) {
                await Promise.all(restoredList.map(rn => window.DJCCData.saveNoteAtomic(rn)));
            }
            persist();
            renderNotesList();
            renderDashboard();
            showToast(`${p.length} Notes restored & syncing!`);
        } else if (item.kind === "quiz" && p && p.id) {
            if (!data.quizzes.some(q => q.id === p.id)) data.quizzes.unshift(p);
            persist();
            renderQuizzesList();
            renderDashboard();
            showToast(`Quiz restored: ${item.title}`);
        } else if (item.kind === "quizzes-batch" && Array.isArray(p)) {
            const ids = new Set(data.quizzes.map(q => q.id));
            p.forEach(q => { if (q && q.id && !ids.has(q.id)) { data.quizzes.push(q); ids.add(q.id); } });
            persist();
            renderQuizzesList();
            renderDashboard();
            showToast(`${p.length} Quizzes restored!`);
        } else if (item.kind === "unit" && p && p.unit) {
            const subj = window.DJCCData.findSubject(data, p.classId, p.subjectId);
            if (!subj) {
                showToast("Parent subject nahi mila — restore failed.", true);
                return;
            }
            if (subj.hasBranches && p.branchId) {
                const br = (subj.branches || []).find(b => b.id === p.branchId);
                if (!br) {
                    showToast("Parent branch nahi mila — restore failed.", true);
                    return false;
                }
                br.units = br.units || [];
                if (!br.units.some(u => u.id === p.unit.id)) br.units.push(p.unit);
            } else {
                subj.units = subj.units || [];
                if (!subj.units.some(u => u.id === p.unit.id)) subj.units.push(p.unit);
            }
            persist();
            populateCascadeUnits("note");
            populateCascadeUnits("quiz");
            renderStructureTree();
            renderDashboard();
            showToast(`Unit restored: ${item.title}`);
        } else if (item.kind === "notice" && p && p.id) {
            const res = await window.DJCCData.saveNotice(p);
            if (typeof loadAdminNotices === "function") await loadAdminNotices();
            showToast(res && res.cloudSaved
                ? `Notice / Result restored live: ${item.title}`
                : `Notice restored locally (offline mode): ${item.title}`);
        } else if (item.kind === "attempt" && p) {
            const ok = await window.DJCCData.restoreAttempt(p);
            if (typeof loadLiveResults === "function") await loadLiveResults(true);
            showToast(ok
                ? `Student result restored: ${item.title}`
                : `Student result restored locally (offline mode): ${item.title}`);
        } else if (item.kind === "backup" && p && Array.isArray(p.classes)) {
            data = JSON.parse(JSON.stringify(p));
            persist();
            initAll();
            showToast("Previous backup snapshot restored!");
        } else {
            showToast("Could not restore item.", true);
            return false;
        }
        window.DJCCData.removeTrashItem(item.trashId);
        updateRestoreBadges();
        renderRestoreBin();
        return true;
    }

    function renderRestoreBin() {
        if (!restoreBinList || !window.DJCCData || !window.DJCCData.loadTrash) return;
        const all = window.DJCCData.loadTrash();
        const filtered = all.filter(x => matchTrashFilter(x, currentTrashFilter));
        restoreBinList.innerHTML = filtered.length ? filtered.map(item => {
            const when = window.DJCCData.formatDateTime ? window.DJCCData.formatDateTime(item.deletedAt) : item.deletedAt;
            return `
                <div class="restore-item-card">
                    <div class="restore-item-info">
                        ${trashKindBadge(item.kind)}
                        <strong>${esc(item.title)}</strong>
                        <small>${item.meta ? `${esc(item.meta)} • ` : ""}Deleted: ${esc(when)}</small>
                    </div>
                    <div class="restore-item-actions">
                        <button type="button" class="btn btn-primary btn-sm do-restore-btn" data-trash-id="${esc(item.trashId)}">
                            <i class="fas fa-rotate-left"></i> Restore
                        </button>
                        <button type="button" class="btn btn-danger btn-sm do-purge-btn" data-trash-id="${esc(item.trashId)}" title="Delete Forever">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join("") : `<div class="restore-empty"><i class="fas fa-check-circle" style="color:#16a34a;font-size:1.8rem;display:block;margin-bottom:6px;"></i>इस श्रेणी में कोई डिलीट किया हुआ आइटम नहीं है।</div>`;

        restoreBinList.querySelectorAll(".do-restore-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                const entry = window.DJCCData.loadTrash().find(x => x.trashId === btn.dataset.trashId);
                if (!entry) return;
                btn.disabled = true;
                try {
                    const ok = await restoreTrashEntry(entry);
                    if (ok === false) btn.disabled = false;
                } catch (err) {
                    btn.disabled = false;
                    showToast("Restore mein error aaya — dobara try karein.", true);
                }
            });
        });

        restoreBinList.querySelectorAll(".do-purge-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                const entry = window.DJCCData.loadTrash().find(x => x.trashId === btn.dataset.trashId);
                if (!entry) return;
                const ok = await showDeleteWarning({
                    title: "Permanent Delete Warning!",
                    subtitle: "यह कार्रवाई वापस नहीं हो सकती",
                    message: `"${entry.title}" को Recycle Bin से हमेशा के लिए हटाना चाहते हैं?`,
                    permanent: true,
                    requireCheck: true,
                    checkLabel: "हाँ, मुझे पता है यह हमेशा के लिए हट जाएगा।",
                    confirmLabel: "Delete Forever"
                });
                if (!ok) return;
                window.DJCCData.removeTrashItem(entry.trashId);
                updateRestoreBadges();
                renderRestoreBin();
                showToast("Item permanently removed from Trash.");
            });
        });
    }

    function openRestoreBin(filterKind) {
        if (!restoreBinModal) return;
        currentTrashFilter = filterKind || "all";
        document.querySelectorAll("#restore-filter-tabs .restore-tab").forEach(t => {
            t.classList.toggle("active", t.dataset.kind === currentTrashFilter);
        });
        renderRestoreBin();
        restoreBinModal.classList.add("active");
        restoreBinModal.setAttribute("aria-hidden", "false");
    }

    function closeRestoreBin() {
        if (!restoreBinModal) return;
        restoreBinModal.classList.remove("active");
        restoreBinModal.setAttribute("aria-hidden", "true");
    }

    if (restoreBinClose) restoreBinClose.addEventListener("click", closeRestoreBin);
    if (restoreBinModal) {
        restoreBinModal.addEventListener("click", (e) => {
            if (e.target === restoreBinModal) closeRestoreBin();
        });
    }
    document.querySelectorAll("#restore-filter-tabs .restore-tab").forEach(t => {
        t.addEventListener("click", () => {
            currentTrashFilter = t.dataset.kind || "all";
            document.querySelectorAll("#restore-filter-tabs .restore-tab").forEach(x => x.classList.remove("active"));
            t.classList.add("active");
            renderRestoreBin();
        });
    });
    document.querySelectorAll(".btn-restore-trigger").forEach(btn => {
        btn.addEventListener("click", () => openRestoreBin(btn.getAttribute("data-trash-filter") || "all"));
    });
    if (restoreEmptyBtn) {
        restoreEmptyBtn.addEventListener("click", async () => {
            const count = window.DJCCData.loadTrash().length;
            if (!count) { showToast("Recycle Bin पहले से खाली है।"); return; }
            const ok = await showDeleteWarning({
                title: "Empty Recycle Bin?",
                subtitle: "सभी डिलीट आइटम हमेशा के लिए हट जाएंगे",
                message: `क्या आप वाकई Restore Bin के सभी ${count} आइटम हमेशा के लिए साफ करना चाहते हैं?`,
                permanent: true,
                requireCheck: true,
                checkLabel: `हाँ, सभी ${count} आइटम हमेशा के लिए हटा दें।`,
                confirmLabel: "Empty Bin"
            });
            if (!ok) return;
            window.DJCCData.clearTrash();
            updateRestoreBadges();
            renderRestoreBin();
            showToast("Recycle Bin emptied.");
        });
    }
    updateRestoreBadges();

    // =========================================================================
    // Login & Session Handling
    // =========================================================================
    const loginScreen = document.getElementById("login-screen");
    const adminApp = document.getElementById("admin-app");
    const loginForm = document.getElementById("login-form");
    const loginPassInput = document.getElementById("admin-password-input");
    const loginError = document.getElementById("login-error");
    const logoutBtn = document.getElementById("logout-btn");

    function safeSessionGet(key) {
        try { return sessionStorage.getItem(key); } catch (e) { return null; }
    }
    function safeSessionSet(key, val) {
        try { sessionStorage.setItem(key, val); } catch (e) {}
    }
    function safeSessionRemove(key) {
        try { sessionStorage.removeItem(key); } catch (e) {}
    }

    function showApp() {
        loginScreen.style.display = "none";
        adminApp.style.display = "flex";
        initAll();
    }

    // Show / Hide password toggle buttons (login & settings)
    document.querySelectorAll(".toggle-pass-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-target");
            const input = targetId ? document.getElementById(targetId) : null;
            if (!input) return;
            const showing = input.type === "text";
            input.type = showing ? "password" : "text";
            const icon = btn.querySelector("i");
            if (icon) {
                icon.className = showing ? "fas fa-eye" : "fas fa-eye-slash";
            }
            btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
        });
    });

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const entered = loginPassInput.value.trim();
        if (entered === window.DJCCData.getAdminPassword()) {
            safeSessionSet(SESSION_KEY, "1");
            loginError.textContent = "";
            loginPassInput.value = "";
            loginPassInput.type = "password";
            const loginEyeBtn = loginForm.querySelector('.toggle-pass-btn[data-target="admin-password-input"]');
            if (loginEyeBtn) {
                const icon = loginEyeBtn.querySelector("i");
                if (icon) icon.className = "fas fa-eye";
                loginEyeBtn.setAttribute("aria-label", "Show password");
            }
            showApp();
            showToast("Welcome back to DJCC Admin Panel!");
        } else {
            loginError.textContent = "गलत पासवर्ड! (Eye icon से पासवर्ड चेक करें — नए डिवाइस पर default 'admin123' काम करता है।)";
        }
    });

    logoutBtn.addEventListener("click", () => {
        safeSessionRemove(SESSION_KEY);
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
        results: "Student Results & Live Rankings",
        notices: "Publish Notices & Official Test Results",
        structure: "Manage Units & Subjects",
        settings: "Backup & Settings"
    };

    function switchTab(tabId) {
        navItems.forEach(n => n.classList.toggle("active", n.dataset.tab === tabId));
        tabPanels.forEach(p => p.classList.toggle("active", p.id === `tab-${tabId}`));
        if (pageTitle) pageTitle.textContent = TAB_TITLES[tabId] || "Admin Panel";
        if (sidebar) sidebar.classList.remove("open");
        if (tabId === "results" && typeof loadLiveResults === "function") {
            loadLiveResults(false);
        }
        if (tabId === "notices" && typeof loadAdminNotices === "function") {
            loadAdminNotices();
        }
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
            const allowFull = (prefix === "note" || prefix === "quiz");
            const fullOpt = allowFull
                ? `<option value="__all__">🌐 संपूर्ण विषय (Full Subject)</option>`
                : "";
            branchEl.innerHTML = subj.branches.map(b => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join("") + fullOpt;
            if (prev === "__all__" && allowFull) {
                branchEl.value = "__all__";
            } else if (prev && subj.branches.some(b => b.id === prev)) {
                branchEl.value = prev;
            }
        } else {
            branchWrap.style.display = "none";
            branchEl.innerHTML = "";
        }
        populateCascadeUnits(prefix);
    }

    function getSelectedBranchValue(prefix) {
        const el = document.getElementById(`${prefix}-branch`);
        const v = el ? el.value : "";
        return v === "__all__" ? "" : v;
    }

    function isPresetMatchingCurrent(preset, clsId, subjId, branchId) {
        return preset.classId === clsId && preset.subjectId === subjId && (preset.branchId || "") === (branchId || "");
    }

    function renderShareCheckboxes(prefix, explicitSaved) {
        const box = document.getElementById(`${prefix}-share-box`);
        const listEl = document.getElementById(`${prefix}-share-list`);
        if (!box || !listEl || !window.DJCCData || !window.DJCCData.SHARE_PRESETS) return;
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const branchId = getSelectedBranchValue(prefix);

        const isKislayPrimary = (
            (clsId === "10" && subjId === "urdu" && branchId === "urdu10-hindi") ||
            (clsId === "8" && subjId === "hindi8") ||
            (clsId === "8" && subjId === "urdu8" && branchId === "urdu8-hindi")
        );

        const presets = window.DJCCData.SHARE_PRESETS.filter(p => !isPresetMatchingCurrent(p, clsId, subjId, branchId));
        if (!isKislayPrimary || !presets.length) {
            box.style.display = "none";
            listEl.innerHTML = "";
            return;
        }

        const editIdEl = document.getElementById(`${prefix}-edit-id`);
        const isEditing = Boolean(editIdEl && editIdEl.value);
        let checkedKeys = [];
        if (Array.isArray(explicitSaved)) {
            presets.forEach(p => {
                if (explicitSaved.some(t => t && t.classId === p.classId && t.subjectId === p.subjectId && (t.branchId || "") === (p.branchId || ""))) {
                    checkedKeys.push(p.key);
                }
            });
        } else if (!isEditing) {
            // Auto-check matching Kislay classes by default so admin never has to double-upload
            if (clsId === "10" && subjId === "urdu" && branchId === "urdu10-hindi") {
                checkedKeys = ["c8-hindi", "c8-urdu-hindi"];
            } else if (clsId === "8" && subjId === "hindi8") {
                checkedKeys = ["c10-nonhindi", "c8-urdu-hindi"];
            } else if (clsId === "8" && subjId === "urdu8" && branchId === "urdu8-hindi") {
                checkedKeys = ["c8-hindi", "c10-nonhindi"];
            }
        }

        box.style.display = "block";
        listEl.innerHTML = presets.map(p => `
            <label class="share-check">
                <input type="checkbox" class="share-preset-cb" data-prefix="${esc(prefix)}" value="${esc(p.key)}" ${checkedKeys.includes(p.key) ? "checked" : ""}>
                <span>${esc(p.label)}</span>
            </label>
        `).join("");
    }

    function readShareCheckboxes(prefix) {
        const listEl = document.getElementById(`${prefix}-share-list`);
        if (!listEl || !window.DJCCData || !window.DJCCData.SHARE_PRESETS) return [];
        const out = [];
        listEl.querySelectorAll(".share-preset-cb:checked").forEach(cb => {
            const pr = window.DJCCData.SHARE_PRESETS.find(p => p.key === cb.value);
            if (pr) {
                out.push({
                    classId: pr.classId,
                    subjectId: pr.subjectId,
                    branchId: pr.branchId,
                    unitId: pr.unitId
                });
            }
        });
        return out;
    }

    function populateCascadeUnits(prefix) {
        const unitEl = document.getElementById(`${prefix}-unit`);
        if (!unitEl) return;
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const rawBranch = document.getElementById(`${prefix}-branch`) ? document.getElementById(`${prefix}-branch`).value : "";
        const subj = window.DJCCData.findSubject(data, clsId, subjId);
        const fmtUnit = (u) => window.DJCCData.formatUnitFullName ? window.DJCCData.formatUnitFullName(u) : (`Unit ${u.number}: ${u.name}`);

        if (subj && subj.hasBranches && rawBranch === "__all__") {
            unitEl.innerHTML = `<option value="">— Full Subject (सभी शाखाएँ) —</option>`;
            if (prefix === "note") { syncNoteUnitRequirement(); renderShareCheckboxes("note"); }
            if (prefix === "quiz") { syncQuizUnitRequirement(); renderShareCheckboxes("quiz"); }
            return;
        }

        const units = window.DJCCData.getUnitsForSelection(data, clsId, subjId, rawBranch || "");
        const prev = unitEl.value;
        if (units.length === 0) {
            unitEl.innerHTML = `<option value="">-- No units yet (click +) --</option>`;
        } else {
            unitEl.innerHTML = units.map(u => `<option value="${esc(u.id)}">${esc(fmtUnit(u))}</option>`).join("");
            if (prev && units.some(u => u.id === prev)) unitEl.value = prev;
        }
        if (prefix === "note") { syncNoteUnitRequirement(); renderShareCheckboxes("note"); }
        if (prefix === "quiz") { syncQuizUnitRequirement(); renderShareCheckboxes("quiz"); }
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
        const subj = window.DJCCData.findSubject(data, classId, subjectId);
        if (branchEl) {
            if (subj && subj.hasBranches && !branchId && (prefix === "note" || prefix === "quiz")) {
                branchEl.value = "__all__";
            } else if (branchId) {
                branchEl.value = branchId;
            }
        }
        populateCascadeUnits(prefix);
        if (unitId && unitEl) unitEl.value = unitId;
    }

    function bindCascade(prefix) {
        const clsEl = document.getElementById(`${prefix}-class`);
        const subjEl = document.getElementById(`${prefix}-subject`);
        const branchEl = document.getElementById(`${prefix}-branch`);
        if (clsEl) clsEl.addEventListener("change", () => populateCascadeSubjects(prefix));
        if (subjEl) subjEl.addEventListener("change", () => populateCascadeBranches(prefix));
        if (branchEl) branchEl.addEventListener("change", () => {
            if (branchEl.value === "__all__") {
                const catEl = document.getElementById(`${prefix}-category`);
                if (catEl && catEl.value === "unit") catEl.value = "full";
            }
            populateCascadeUnits(prefix);
        });
    }

    // Editable Unit / Section Modal helpers (supports removing or renaming "Unit" prefix!)
    const unitEditorModal = document.getElementById("unit-editor-modal");
    const unitEditorForm = document.getElementById("unit-editor-form");
    const ueLabelInput = document.getElementById("ue-label");
    const ueNameInput = document.getElementById("ue-name");
    const ueNumberInput = document.getElementById("ue-number");

    function closeUnitEditorModal() {
        if (!unitEditorModal) return;
        unitEditorModal.classList.remove("active");
        unitEditorModal.setAttribute("aria-hidden", "true");
    }

    function openUnitEditorModal(opts) {
        if (!unitEditorModal || !unitEditorForm) return;
        document.getElementById("ue-mode").value = opts.mode || "add";
        document.getElementById("ue-prefix").value = opts.prefix || "";
        document.getElementById("ue-class-id").value = opts.classId || "";
        document.getElementById("ue-subject-id").value = opts.subjectId || "";
        document.getElementById("ue-branch-id").value = opts.branchId || "";
        document.getElementById("ue-unit-id").value = opts.unitId || "";
        document.getElementById("unit-editor-title").innerHTML = opts.mode === "edit"
            ? `<i class="fas fa-pen-to-square"></i> Edit Unit / Section Label`
            : `<i class="fas fa-folder-plus"></i> Add New Unit / Section`;
        ueLabelInput.value = opts.customLabel !== undefined ? opts.customLabel : "";
        ueNameInput.value = opts.name || "";
        ueNumberInput.value = opts.number || 1;
        unitEditorModal.classList.add("active");
        unitEditorModal.setAttribute("aria-hidden", "false");
        setTimeout(() => { ueNameInput.focus(); }, 60);
    }

    if (unitEditorModal) {
        const closeBtn = document.getElementById("unit-editor-close");
        const cancelBtn = document.getElementById("ue-cancel-btn");
        if (closeBtn) closeBtn.addEventListener("click", closeUnitEditorModal);
        if (cancelBtn) cancelBtn.addEventListener("click", closeUnitEditorModal);
        unitEditorModal.addEventListener("click", (e) => {
            if (e.target === unitEditorModal) closeUnitEditorModal();
        });
        document.querySelectorAll("#ue-quick-chips .ue-chip").forEach(chip => {
            chip.addEventListener("click", () => {
                const v = chip.getAttribute("data-lbl");
                if (v === "UNIT_NUM") {
                    ueLabelInput.value = "Unit " + (Number(ueNumberInput.value) || 1);
                } else {
                    ueLabelInput.value = v || "";
                }
                ueLabelInput.focus();
            });
        });
        unitEditorForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const mode = document.getElementById("ue-mode").value;
            const prefix = document.getElementById("ue-prefix").value;
            const clsId = document.getElementById("ue-class-id").value;
            const subjId = document.getElementById("ue-subject-id").value;
            const brId = document.getElementById("ue-branch-id").value;
            const uid = document.getElementById("ue-unit-id").value;
            const subj = window.DJCCData.findSubject(data, clsId, subjId);
            const name = ueNameInput.value.trim();
            const num = Math.max(1, Number(ueNumberInput.value) || 1);
            const customLabel = ueLabelInput.value.trim();
            if (!subj || !name) return;

            let savedUnitId = uid;
            if (mode === "add") {
                const newUnit = {
                    id: window.DJCCData.generateId("unit"),
                    number: num,
                    name: name,
                    customLabel: customLabel
                };
                if (subj.hasBranches) {
                    const br = (subj.branches || []).find(b => b.id === brId);
                    if (!br) return;
                    br.units = br.units || [];
                    br.units.push(newUnit);
                    br.units.sort((a, b) => Number(a.number) - Number(b.number));
                } else {
                    subj.units = subj.units || [];
                    subj.units.push(newUnit);
                    subj.units.sort((a, b) => Number(a.number) - Number(b.number));
                }
                savedUnitId = newUnit.id;
            } else {
                const units = window.DJCCData.getUnitsForSelection(data, clsId, subjId, brId);
                const unit = units.find(u => u.id === uid);
                if (!unit) return;
                unit.name = name;
                unit.number = num;
                unit.customLabel = customLabel;
                units.sort((a, b) => Number(a.number) - Number(b.number));
            }

            if (persist()) {
                closeUnitEditorModal();
                populateCascadeUnits("note");
                populateCascadeUnits("quiz");
                if (prefix && document.getElementById(`${prefix}-unit`)) {
                    document.getElementById(`${prefix}-unit`).value = savedUnitId;
                }
                renderStructureTree();
                renderDashboard();
                renderNotesList();
                renderQuizzesList();
                showToast(mode === "add" ? "Unit / Section added!" : "Label & name updated!");
            }
        });
    }

    function quickAddUnit(prefix) {
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const rawBranch = document.getElementById(`${prefix}-branch`).value || "";
        const subj = window.DJCCData.findSubject(data, clsId, subjId);
        if (!subj) return;
        if (subj.hasBranches && rawBranch === "__all__") {
            showToast("पहले कोई Branch (जैसे Physics/Chemistry/Biology) चुनें, या 'Full Subject Notes' कैटेगरी से सीधे अपलोड करें।", true);
            return;
        }
        const targetUnits = window.DJCCData.getUnitsForSelection(data, clsId, subjId, rawBranch);
        const nextNum = targetUnits.length ? Math.max(...targetUnits.map(u => Number(u.number) || 0)) + 1 : 1;
        openUnitEditorModal({
            mode: "add",
            prefix,
            classId: clsId,
            subjectId: subjId,
            branchId: rawBranch,
            customLabel: "Unit " + nextNum,
            name: "",
            number: nextNum
        });
    }

    function quickEditUnit(prefix) {
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const rawBranch = document.getElementById(`${prefix}-branch`).value || "";
        const unitId = document.getElementById(`${prefix}-unit`).value;
        if (!unitId) {
            showToast("पहले कोई Unit / Section चुनें जिसे बदलना है।", true);
            return;
        }
        const units = window.DJCCData.getUnitsForSelection(data, clsId, subjId, rawBranch);
        const unit = units.find(u => u.id === unitId);
        if (!unit) return;
        const currentLabel = (typeof unit.customLabel === "string") ? unit.customLabel : ("Unit " + unit.number);
        openUnitEditorModal({
            mode: "edit",
            prefix,
            classId: clsId,
            subjectId: subjId,
            branchId: rawBranch,
            unitId: unit.id,
            customLabel: currentLabel,
            name: unit.name,
            number: unit.number || 1
        });
    }

    async function quickDeleteUnit(prefix) {
        const clsId = document.getElementById(`${prefix}-class`).value;
        const subjId = document.getElementById(`${prefix}-subject`).value;
        const branchId = getSelectedBranchValue(prefix);
        const unitId = document.getElementById(`${prefix}-unit`).value;
        if (!unitId) {
            showToast("पहले कोई Unit चुनें।", true);
            return;
        }
        const subj = window.DJCCData.findSubject(data, clsId, subjId);
        if (!subj) return;
        let removedUnit = null;
        if (subj.hasBranches && branchId) {
            const br = (subj.branches || []).find(b => b.id === branchId);
            if (br) removedUnit = (br.units || []).find(u => u.id === unitId);
        } else {
            removedUnit = (subj.units || []).find(u => u.id === unitId);
        }
        const uLabel = removedUnit ? (window.DJCCData.formatUnitFullName ? window.DJCCData.formatUnitFullName(removedUnit) : removedUnit.name) : "Selected Unit";
        const ok = await showDeleteWarning({
            title: "Unit / Section Delete Warning",
            message: `क्या आप "${uLabel}" को सूची से हटाना चाहते हैं?`,
            note: "इससे जुड़े Notes/Quizzes डिलीट नहीं होंगे, और Unit खुद Restore Bin में सुरक्षित रहेगी!"
        });
        if (!ok) return;

        if (removedUnit) {
            recordTrash({
                kind: "unit",
                title: uLabel,
                meta: `${subj.name}${branchId ? ` • ${branchId}` : ""}`,
                payload: { classId: clsId, subjectId: subjId, branchId: branchId || "", unit: removedUnit }
            });
        }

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
            showToast("Unit moved to Restore Bin!");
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
            btn.addEventListener("click", async () => {
                const isNote = btn.dataset.kind === "note";
                const item = isNote
                    ? data.notes.find(n => n.id === btn.dataset.id)
                    : data.quizzes.find(q => q.id === btn.dataset.id);
                if (!item) return;
                const ok = await showDeleteWarning({
                    title: `${isNote ? "Note" : "Quiz"} Delete Warning`,
                    message: `क्या आप "${item.title}" को हटाना चाहते हैं?`
                });
                if (!ok) return;
                recordTrash({
                    kind: isNote ? "note" : "quiz",
                    title: item.title,
                    meta: `Class ${item.classId}`,
                    payload: item
                });
                if (isNote) {
                    data.notes = data.notes.filter(n => n.id !== btn.dataset.id);
                    if (window.DJCCData.deleteNoteAtomic) {
                        window.DJCCData.deleteNoteAtomic(btn.dataset.id);
                    }
                } else {
                    data.quizzes = data.quizzes.filter(q => q.id !== btn.dataset.id);
                }
                if (persist()) {
                    renderDashboard();
                    renderNotesList();
                    renderQuizzesList();
                    showToast(`${isNote ? "Note" : "Quiz"} moved to Restore Bin!`);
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

    function syncNoteUnitRequirement() {
        const noteCategoryEl = document.getElementById("note-category");
        const noteUnitEl = document.getElementById("note-unit");
        const noteAddBtn = document.getElementById("note-add-unit-btn");
        const noteEditBtn = document.getElementById("note-edit-unit-btn");
        const noteDelBtn = document.getElementById("note-del-unit-btn");
        const rawBranch = document.getElementById("note-branch") ? document.getElementById("note-branch").value : "";
        if (!noteCategoryEl || !noteUnitEl) return;
        const isUnitWise = noteCategoryEl.value === "unit" && rawBranch !== "__all__";
        noteUnitEl.required = isUnitWise;
        noteUnitEl.disabled = !isUnitWise;
        if (noteAddBtn) noteAddBtn.disabled = !isUnitWise;
        if (noteEditBtn) noteEditBtn.disabled = !isUnitWise;
        if (noteDelBtn) noteDelBtn.disabled = !isUnitWise;
    }

    const noteCategorySelect = document.getElementById("note-category");
    if (noteCategorySelect) {
        noteCategorySelect.addEventListener("change", () => {
            syncNoteUnitRequirement();
            // Conveniently suggest matching file type badge when switching category
            const typeEl = document.getElementById("note-type");
            if (typeEl && noteFormatInput.value !== "text") {
                if (noteCategorySelect.value === "full") typeEl.value = "Full Notes";
                else if (noteCategorySelect.value === "model") typeEl.value = "Model Paper";
                else if (noteCategorySelect.value === "pyq") typeEl.value = "PYQ Paper";
                else if (noteCategorySelect.value === "formula") typeEl.value = "Formula Sheet";
            }
        });
    }

    var tbMediaImages = [];

    function resetNoteForm() {
        document.getElementById("note-edit-id").value = "";
        document.getElementById("note-form-heading").innerHTML = `<i class="fas fa-cloud-arrow-up text-primary"></i> नया नोट्स अपलोड करें (Upload Note)`;
        document.getElementById("note-submit-label").textContent = "Save & Publish Note";
        noteCancelEditBtn.style.display = "none";
        noteFileStatus.textContent = "Browser localStorage limit ~5MB total.";
        noteForm.reset();
        if (typeof applyTbMetaAndMedia === "function") applyTbMetaAndMedia(null, []);
        if (noteCategorySelect) noteCategorySelect.value = "unit";
        setNoteFormat("pdf");
        populateCascadeClasses("note");
        syncNoteUnitRequirement();
    }

    if (noteCancelEditBtn) noteCancelEditBtn.addEventListener("click", resetNoteForm);
    document.getElementById("note-reset-btn").addEventListener("click", () => setTimeout(resetNoteForm, 0));

    noteForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const editId = document.getElementById("note-edit-id").value;
        const category = noteCategorySelect ? (noteCategorySelect.value || "unit") : "unit";
        const branchId = getSelectedBranchValue("note");
        const rawBranch = document.getElementById("note-branch") ? document.getElementById("note-branch").value : "";
        const isFullBranch = (rawBranch === "__all__");
        const unitId = (category === "unit" && !isFullBranch) ? document.getElementById("note-unit").value : "";
        if (category === "unit" && !isFullBranch && !unitId) {
            showToast("कृपया पहले Unit चुनें या + बटन से नई Unit / Section बनाएं।", true);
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

        const meta = typeof collectTbMeta === "function" ? collectTbMeta() : {
            instituteName: document.getElementById("note-meta-institute").value.trim() || "दिव्य ज्योति कोचिंग सेंटर",
            subjectLabel: document.getElementById("note-meta-subject").value.trim() || "",
            classLabel: document.getElementById("note-meta-class").value.trim() || "",
            chapterNo: document.getElementById("note-meta-chapter").value.trim() || "01",
            chapterTitle: document.getElementById("note-title").value.trim(),
            columns: Number(document.getElementById("note-meta-columns").value) === 1 ? 1 : 2,
            showWatermark: document.getElementById("note-meta-watermark").checked
        };

        const nowIso = new Date().toISOString();
        const payload = {
            id: editId || window.DJCCData.generateId("note"),
            classId: document.getElementById("note-class").value,
            subjectId: document.getElementById("note-subject").value,
            branchId: branchId,
            unitId: unitId,
            category: category,
            format: fmt,
            title: document.getElementById("note-title").value.trim(),
            description: document.getElementById("note-description").value.trim(),
            type: fmt === "text" ? "Text Note" : document.getElementById("note-type").value,
            badge: document.getElementById("note-badge").value.trim() || (category === "full" ? "Full Notes" : category === "model" ? "Model Paper" : category === "pyq" ? "PYQ" : category === "formula" ? "Formula" : "Board Notes"),
            url,
            contentText,
            meta,
            mediaImages: fmt === "text" ? (Array.isArray(tbMediaImages) ? tbMediaImages.slice() : []) : [],
            alsoShowIn: readShareCheckboxes("note"),
            createdAt: nowIso.slice(0, 10),
            updatedAt: nowIso,
            deleted: false
        };

        const submitBtn = noteForm.querySelector('button[type="submit"]');
        const submitLabelEl = document.getElementById("note-submit-label");
        const prevLabel = submitLabelEl ? submitLabelEl.textContent : "";
        if (submitBtn) submitBtn.disabled = true;
        if (submitLabelEl) submitLabelEl.textContent = "Saving to Cloud...";

        try {
            let finalNote = payload;
            if (editId) {
                const idx = data.notes.findIndex(n => n.id === editId);
                if (idx !== -1) {
                    finalNote = { ...data.notes[idx], ...payload, createdAt: data.notes[idx].createdAt || payload.createdAt };
                    data.notes[idx] = finalNote;
                } else {
                    data.notes.unshift(finalNote);
                }
            } else {
                data.notes.unshift(finalNote);
            }

            // Fast atomic note row (~30-90 KB) directly to Supabase — avoids 6.5MB single-blob timeouts!
            let atomicOk = true;
            if (window.DJCCData.saveNoteAtomic) {
                atomicOk = await window.DJCCData.saveNoteAtomic(finalNote);
            }

            // Also update in-memory + IndexedDB + queue background main sync for full compatibility
            persist();
            renderNotesList();
            renderDashboard();

            if (atomicOk) {
                showToast(editId ? "✓ Note updated & Cloud synced!" : "✓ Note saved & Cloud synced!");
                resetNoteForm();
            } else {
                document.getElementById("note-edit-id").value = finalNote.id;
                showToast("⚠️ Cloud save failed! Internet check karein — Note abhi safe hai, 'Sync to Cloud Now' dabakar retry karein.", true);
            }
        } finally {
            if (submitBtn) submitBtn.disabled = false;
            if (submitLabelEl && submitLabelEl.textContent === "Saving to Cloud...") {
                submitLabelEl.textContent = prevLabel || (editId ? "Update Note" : "Save & Publish Note");
            }
        }
    });

    function renderNotesList() {
        const tbody = document.getElementById("notes-list-tbody");
        const countLabel = document.getElementById("notes-count-label");
        const fClass = document.getElementById("filter-notes-class").value;
        const fSearch = document.getElementById("filter-notes-search").value.trim().toLowerCase();

        const filtered = data.notes.filter(n => {
            if (fClass !== "all") {
                const matches = window.DJCCData.itemMatchesClass ? window.DJCCData.itemMatchesClass(n, fClass) : (n.classId === fClass);
                if (!matches) return false;
            }
            if (fSearch) {
                const hay = `${n.title} ${n.description} ${n.badge}`.toLowerCase();
                if (!hay.includes(fSearch)) return false;
            }
            return true;
        });

        const NOTE_CAT_MAP = (window.DJCCData && window.DJCCData.NOTE_CAT_LABELS) || {
            unit: "Unit-Wise", full: "Full Notes", model: "Model Paper", pyq: "PYQ Paper", formula: "Formula Sheet"
        };

        countLabel.textContent = filtered.length;
        tbody.innerHTML = filtered.length ? filtered.map(n => {
            const labels = window.DJCCData.getHierarchyLabels(data, n);
            const isText = n.format === "text";
            const cat = n.category || "unit";
            const sharedLabels = window.DJCCData.getSharedSummaryLabels ? window.DJCCData.getSharedSummaryLabels(n) : [];
            const sharedBadge = sharedLabels.length
                ? `<br><span class="tag tag-shared"><i class="fas fa-share-nodes"></i> Also in: ${esc(sharedLabels.join(", "))}</span>`
                : "";
            return `
                <tr>
                    <td>
                        <strong>${esc(n.title)}</strong><br>
                        <span class="tag tag-cat">${esc(NOTE_CAT_MAP[cat] || cat)}</span>
                        <span class="tag tag-note">${esc(n.type || (isText ? "Text Note" : "PDF File"))}</span>
                        <small style="color:#64748b;">${esc(n.badge)}</small>${sharedBadge}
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
                if (noteCategorySelect) noteCategorySelect.value = note.category || "unit";
                setCascadeValues("note", note.classId, note.subjectId, note.branchId, note.unitId);
                syncNoteUnitRequirement();
                const savedShare = window.DJCCData.getEffectiveAlsoShowIn ? window.DJCCData.getEffectiveAlsoShowIn(note) : (note.alsoShowIn || []);
                renderShareCheckboxes("note", savedShare);
                document.getElementById("note-title").value = note.title;
                document.getElementById("note-description").value = note.description;
                document.getElementById("note-type").value = note.type || "PDF File";
                document.getElementById("note-badge").value = note.badge || "";
                const fmt = note.format === "text" ? "text" : "pdf";
                setNoteFormat(fmt);
                document.getElementById("note-url").value = note.url || "";
                document.getElementById("note-content-text").value = note.contentText || "";
                const m = note.meta || {};
                if (typeof applyTbMetaAndMedia === "function") {
                    applyTbMetaAndMedia(m, note.mediaImages || []);
                } else {
                    document.getElementById("note-meta-institute").value = m.instituteName || "दिव्य ज्योति कोचिंग सेंटर";
                    document.getElementById("note-meta-subject").value = m.subjectLabel || "";
                    document.getElementById("note-meta-class").value = m.classLabel || "";
                    document.getElementById("note-meta-chapter").value = m.chapterNo || "01";
                    document.getElementById("note-meta-columns").value = String(m.columns === 1 ? 1 : 2);
                    document.getElementById("note-meta-watermark").checked = m.showWatermark !== false;
                }
                document.getElementById("note-form-heading").innerHTML = `<i class="fas fa-pen text-primary"></i> Edit Note`;
                document.getElementById("note-submit-label").textContent = "Update Note";
                noteCancelEditBtn.style.display = "inline-flex";
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        tbody.querySelectorAll(".delete-note-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                const note = data.notes.find(n => n.id === btn.dataset.id);
                if (!note) return;
                const ok = await showDeleteWarning({
                    title: "Note Delete Warning",
                    message: `क्या आप Note "${note.title}" को डिलीट करना चाहते हैं?`
                });
                if (!ok) return;
                recordTrash({
                    kind: "note",
                    title: note.title,
                    meta: `Class ${note.classId}`,
                    payload: note
                });
                data.notes = data.notes.filter(n => n.id !== btn.dataset.id);
                if (window.DJCCData.deleteNoteAtomic) {
                    window.DJCCData.deleteNoteAtomic(btn.dataset.id);
                }
                if (persist()) {
                    renderNotesList();
                    renderDashboard();
                    showToast("Note moved to Restore Bin!");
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
    // Handles invisible zero-width chars (\u200b from ChatGPT/Gemini!), Markdown (**Q1.**, ###),
    // no blank lines between questions, multi-line 5-10 point solutions, and inline options!
    function parseRawQuizText(raw) {
        const cleaned = String(raw || "")
            .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, "")
            .replace(/\u00A0/g, " ")
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n")
            .trim();
        if (!cleaned) return [];

        function cleanMd(s) {
            return String(s || "")
                .replace(/^#{1,6}\s*/, "")
                .replace(/^\*{1,2}(.+?)\*{1,2}$/, "$1")
                .replace(/^_{1,2}(.+?)_{1,2}$/, "$1")
                .trim();
        }

        function stripInlineMd(s) {
            return String(s || "").replace(/\*\*/g, "").replace(/__/g, "").trim();
        }

        // Expand inline option lines like "A) foo  B) bar  C) baz  D) qux" into separate lines
        const rawInputLines = cleaned.split("\n");
        const expandedLines = [];
        for (let idx = 0; idx < rawInputLines.length; idx++) {
            const line = rawInputLines[idx];
            const trimmed = line.trim();
            if (!trimmed) { expandedLines.push(""); continue; }
            // Check if a single line contains 2+ options like "A) ... B) ... C) ... D) ..."
            const inlineSplit = trimmed.replace(/\s+(?=\(?[B-Db-dखगघ]\)?[.):\-]\s+)/g, "\n");
            if (/^\(?[Aaक]\)?[.):\-]\s+/.test(trimmed) && inlineSplit.indexOf("\n") !== -1) {
                inlineSplit.split("\n").forEach(part => expandedLines.push(part.trim()));
            } else {
                expandedLines.push(trimmed);
            }
        }

        const qHeaderRe = /^(?:[#*\s]*)(?:Q(?:ue(?:stion)?)?\.?\s*\d+|प्रश्न\s*\d+)\s*[.):\-–—]?\s*(.+)$/i;
        const numHeaderRe = /^(?:[#*\s]*)\d+\s*[.):\-–—]\s+(.+)$/;
        const optLineRe = /^\(?([A-Da-dकखगघ])\)?[.):\-]\s*(.+)$/;
        const ansLineRe = /^(?:✅\s*)?(?:Correct\s*Ans(?:wer)?|Ans(?:wer)?|सही\s*उत्तर|उत्तर)\s*[:\-–—]?\s*\(?([A-Da-d1-4कखगघ])\)?(?:\s|[).:,]|$)/i;
        const expHeaderRe = /^(?:💡\s*)?(?:Exp(?:lanation)?|Sol(?:ution)?|Key\s*Points?|Extra\s*Notes?|Notes?|व्याख्या|हल|महत्वपूर्ण\s*बिंदु|नोट)\s*[:\-–—]?\s*(.*)$/i;
        const emptyTemplateRe = /^(?:[•●▪▸►✓✔★☆\-\*→]+)\s*(?:Formula|Sutra|SI\s*Unit|Unit|Trick|Shortcut|Note|Important|Imp|VVI|Example|Ex|Solution|Exp|Explanation|सूत्र|मात्रक|ट्रिक|नोट|महत्वपूर्ण|उदाहरण|व्याख्या|हल)\s*[:\-–—]*$/i;
        const dividerRe = /^[\-=_*]{3,}$/;
        const letterMap = { A: 0, B: 1, C: 2, D: 3, "1": 0, "2": 1, "3": 2, "4": 3, "क": 0, "ख": 1, "ग": 2, "घ": 3 };

        function nextNonEmptyLooksLikeOption(startIdx) {
            for (let k = startIdx + 1; k < Math.min(expandedLines.length, startIdx + 5); k++) {
                const nl = stripInlineMd(expandedLines[k]);
                if (!nl) continue;
                return optLineRe.test(nl);
            }
            return false;
        }

        const parsed = [];
        let cur = null;
        let inExp = false;

        function pushCurrent() {
            if (!cur) return;
            if (cur.question && cur.options[0] && cur.options[1]) {
                // Trim trailing empty bullet/template lines (e.g. "• Formula:", "• Note:")
                const cleanedExp = cur.expLines.filter(el => el && !emptyTemplateRe.test(el));
                parsed.push({
                    question: cur.question,
                    options: [cur.options[0], cur.options[1], cur.options[2] || "-", cur.options[3] || "-"],
                    correctIndex: cur.correctIndex,
                    explanation: cleanedExp.join("\n").trim()
                });
            }
            cur = null;
            inExp = false;
        }

        for (let i = 0; i < expandedLines.length; i++) {
            const rawLn = expandedLines[i];
            if (!rawLn || dividerRe.test(rawLn)) {
                let nextNonEmpty = "";
                for (let k = i + 1; k < expandedLines.length; k++) {
                    if (expandedLines[k] && !dividerRe.test(expandedLines[k])) {
                        nextNonEmpty = stripInlineMd(cleanMd(expandedLines[k]));
                        break;
                    }
                }
                if (!nextNonEmpty || qHeaderRe.test(nextNonEmpty)) {
                    pushCurrent();
                } else if (cur && numHeaderRe.test(nextNonEmpty) && nextNonEmptyLooksLikeOption(i)) {
                    pushCurrent();
                } else if (!inExp && cur && cur.options[0] && cur.options[1] && !optLineRe.test(nextNonEmpty) && !ansLineRe.test(nextNonEmpty) && !expHeaderRe.test(nextNonEmpty) && !/^[•●▪▸►\-\*→]/.test(nextNonEmpty)) {
                    pushCurrent();
                }
                continue;
            }

            const ln = stripInlineMd(cleanMd(rawLn));
            if (!ln) continue;

            // Skip empty template lines inside Solution (e.g. "• Formula:" or "• Note:")
            if (inExp && emptyTemplateRe.test(ln)) continue;

            // 1. Explicit Q-header ALWAYS starts a new question (even inside Solution mode!)
            const qM = ln.match(qHeaderRe);
            if (qM && (!cur || (cur.options[0] && cur.options[1]) || nextNonEmptyLooksLikeOption(i))) {
                pushCurrent();
                cur = { question: qM[1].trim(), options: ["", "", "", ""], correctIndex: 0, expLines: [] };
                inExp = false;
                continue;
            }

            // 2. Numbered question header (e.g. "2. ...") starts a new question if options follow!
            const nM = ln.match(numHeaderRe);
            if (nM && nextNonEmptyLooksLikeOption(i)) {
                pushCurrent();
                cur = { question: nM[1].trim(), options: ["", "", "", ""], correctIndex: 0, expLines: [] };
                inExp = false;
                continue;
            }

            // 3. Start first question if none yet
            if (!cur) {
                cur = { question: nM ? nM[1].trim() : ln, options: ["", "", "", ""], correctIndex: 0, expLines: [] };
                inExp = false;
                continue;
            }

            // 4. Inside Solution / Extra Notes mode: collect lines until next question header
            if (inExp) {
                cur.expLines.push(ln);
                continue;
            }

            // 5. Answer line
            const ansM = ln.match(ansLineRe);
            if (ansM && cur.options[0] && cur.options[1]) {
                const key = ansM[1].toUpperCase();
                if (letterMap[key] !== undefined) cur.correctIndex = letterMap[key];
                continue;
            }

            // 6. Solution / Explanation header
            const expM = ln.match(expHeaderRe);
            if (expM && cur.options[0] && cur.options[1]) {
                inExp = true;
                if (expM[1] && expM[1].trim() && !emptyTemplateRe.test(expM[1].trim())) {
                    cur.expLines.push(expM[1].trim());
                }
                continue;
            }

            // 7. Option line (A / B / C / D / क / ख / ग / घ)
            const optM = ln.match(optLineRe);
            if (optM) {
                const key = optM[1].toUpperCase();
                const idx = letterMap[key];
                if (idx !== undefined) cur.options[idx] = optM[2].trim();
                continue;
            }

            // 8. Bullet notes right after options/answer without explicit "Solution:" label
            if (cur.options[0] && cur.options[1] && /^[•●▪▸►\-\*→]/.test(ln)) {
                inExp = true;
                cur.expLines.push(ln);
            } else if (!cur.options[0]) {
                // Multi-line question stem before option A!
                cur.question += " " + ln;
            }
        }
        pushCurrent();
        return parsed;
    }

    const quizTextArea = document.getElementById("quiz-content-text");
    const textParseStatus = document.getElementById("text-parse-status");
    if (quizTextArea && textParseStatus) {
        quizTextArea.addEventListener("input", () => {
            const qs = parseRawQuizText(quizTextArea.value);
            if (qs.length > 0) {
                const withNotes = qs.filter(q => countExpPts(q.explanation) > 0).length;
                textParseStatus.innerHTML = `<strong style="color:#16a34a;">✓ ${qs.length} Interactive MCQ questions detected!</strong> (${withNotes} में Point-Wise Solution Notes मिले) — Convert या Save दबाएं।`;
            } else {
                textParseStatus.innerHTML = `Paste karne ke baad auto-detect hoga (5–10 point solution सहित) — <b>Save</b> dabane par interactive CBT quiz mein badal jayega!`;
            }
        });
    }

    const insertSampleBtn = document.getElementById("insert-sample-quiz-btn");
    if (insertSampleBtn) {
        insertSampleBtn.addEventListener("click", () => {
            quizTextArea.value = [
                "Q1. प्रकाश की चाल निर्वात में कितनी होती है?",
                "A) 3×10^6 m/s",
                "B) 3×10^7 m/s",
                "C) 3×10^8 m/s",
                "D) 3×10^9 m/s",
                "Ans: C",
                "Solution:",
                "• निर्वात (Vacuum) में प्रकाश की चाल अधिकतम 3×10^8 m/s होती है।",
                "• Formula: c = λ × ν (चाल = तरंगदैर्ध्य × आवृत्ति)",
                "• काँच में प्रकाश की चाल ≈ 2×10^8 m/s होती है।",
                "• जल (पानी) में प्रकाश की चाल ≈ 2.25×10^8 m/s होती है।",
                "• प्रकाश एक विद्युत चुम्बकीय तरंग है जो बिना माध्यम के चल सकती है।",
                "• SI Unit: चाल का मात्रक मीटर/सेकंड (m/s) होता है।",
                "• Note: सूर्य से पृथ्वी तक प्रकाश पहुँचने में लगभग 8 मिनट 20 सेकंड लगते हैं।",
                "",
                "Q2. समतल दर्पण की फोकस दूरी कितनी होती है?",
                "A) शून्य",
                "B) अनंत (Infinity)",
                "C) 25 सेमी",
                "D) -25 सेमी",
                "Ans: B",
                "Solution:",
                "• समतल दर्पण की वक्रता त्रिज्या (R) अनंत होती है।",
                "• Formula: f = R / 2, इसलिए फोकस दूरी भी अनंत (∞) होती है।",
                "• समतल दर्पण में हमेशा सीधा, आभासी और वस्तु के बराबर प्रतिबिंब बनता है।",
                "• प्रतिबिंब दर्पण के पीछे उतनी ही दूरी पर बनता है जितनी आगे वस्तु रखी हो।",
                "• Trick: पूरा शरीर देखने के लिए दर्पण की न्यूनतम ऊँचाई = व्यक्ति की ऊँचाई / 2।"
            ].join("\n");
            quizTextArea.dispatchEvent(new Event("input"));
            showToast("Sample quiz with 5-7 point solutions inserted!");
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
            showToast(`Converted ${qs.length} questions with point-wise solutions!`);
        });
    }

    function countExpPts(text) {
        if (window.DJCCData && window.DJCCData.countSolutionPoints) {
            return window.DJCCData.countSolutionPoints(text);
        }
        return String(text || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean).length;
    }

    function updateExpCounterBadge(badgeEl, text) {
        if (!badgeEl) return;
        const n = countExpPts(text);
        if (n >= 5) {
            badgeEl.className = "qb-pt-badge good";
            badgeEl.innerHTML = `<i class="fas fa-circle-check"></i> ${n} Points`;
        } else if (n > 0) {
            badgeEl.className = "qb-pt-badge warn";
            badgeEl.innerHTML = `${n} Point${n > 1 ? "s" : ""} (5–10 recommended)`;
        } else {
            badgeEl.className = "qb-pt-badge";
            badgeEl.textContent = "0 Points (Optional)";
        }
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
        qBuilderList.innerHTML = builderQuestions.map((q, idx) => {
            const ptCount = countExpPts(q.explanation || "");
            const badgeCls = ptCount >= 5 ? "good" : (ptCount > 0 ? "warn" : "");
            const badgeTxt = ptCount >= 5 ? `<i class="fas fa-circle-check"></i> ${ptCount} Points` : (ptCount > 0 ? `${ptCount} Point${ptCount > 1 ? "s" : ""} (5–10 recommended)` : "0 Points (Optional)");
            return `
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
                <div class="form-field qb-exp-wrap">
                    <div class="qb-exp-label-row">
                        <label><i class="fas fa-lightbulb" style="color:#f59e0b;"></i> Point-Wise Solution / Extra Notes (5–10 Points)</label>
                        <div class="qb-exp-tools">
                            <span class="qb-pt-badge ${badgeCls}">${badgeTxt}</span>
                            <button type="button" class="btn-add-pt-tpl" data-tpl="• Formula: " title="Insert Formula point">+ Formula</button>
                            <button type="button" class="btn-add-pt-tpl" data-tpl="• Note: " title="Insert Important Note">+ Note</button>
                        </div>
                    </div>
                    <textarea class="qb-exp" rows="4" placeholder="हर line में 1 point लिखें (5–10 points ताकि related प्रश्न व formula आसानी से याद रहें):&#10;• Formula: c = λ × ν&#10;• SI Unit: मीटर/सेकंड (m/s)&#10;• Note: मुख्य तथ्य या trick यहाँ लिखें...">${esc(q.explanation || "")}</textarea>
                    <small class="field-help">Tip: Enter दबाकर नया point लिखें। <code>Formula:</code>, <code>SI Unit:</code>, <code>Trick:</code>, <code>Note:</code> लिखने पर रिजल्ट में रंगीन टैग अपने आप लग जाएगा!</small>
                </div>
            </div>
        `;
        }).join("");

        qBuilderList.querySelectorAll(".btn-remove-q").forEach(btn => {
            btn.addEventListener("click", () => {
                syncBuilderFromDom();
                const i = Number(btn.dataset.qIdx);
                builderQuestions.splice(i, 1);
                if (builderQuestions.length === 0) builderQuestions.push(createBlankQuestion());
                renderQuestionBuilder();
            });
        });

        qBuilderList.querySelectorAll(".qb-exp").forEach(ta => {
            const wrap = ta.closest(".qb-exp-wrap");
            const badge = wrap ? wrap.querySelector(".qb-pt-badge") : null;
            ta.addEventListener("input", () => updateExpCounterBadge(badge, ta.value));
        });

        qBuilderList.querySelectorAll(".btn-add-pt-tpl").forEach(btn => {
            btn.addEventListener("click", () => {
                const wrap = btn.closest(".qb-exp-wrap");
                const ta = wrap ? wrap.querySelector(".qb-exp") : null;
                if (!ta) return;
                const tpl = btn.getAttribute("data-tpl") || "• ";
                ta.value = ta.value.trim() ? (ta.value.replace(/\s*$/, "") + "\n" + tpl) : tpl;
                ta.focus();
                ta.setSelectionRange(ta.value.length, ta.value.length);
                ta.dispatchEvent(new Event("input"));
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
        const rawQuizBranch = document.getElementById("quiz-branch") ? document.getElementById("quiz-branch").value : "";
        const isFullBranch = (rawQuizBranch === "__all__");
        const unitId = (category === "unit" && !isFullBranch) ? document.getElementById("quiz-unit").value : "";
        if (category === "unit" && !isFullBranch && !unitId) {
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
        const reqLimit = Math.max(0, Number(document.getElementById("quiz-q-limit").value) || 0);
        if (fmt === "mcq" && reqLimit > 0 && cleanedQuestions.length < reqLimit) {
            const okProceed = confirm(
                `चेतावनी: आपने "Questions to Show" में ${reqLimit} दिया है, लेकिन केवल ${cleanedQuestions.length} पूरे प्रश्न (A, B, C, D सहित) पाए गए।\n\nक्या आप फिर भी सेव करना चाहते हैं? (Cancel दबाकर फॉर्म जांचें)`
            );
            if (!okProceed) return;
        }

        const payload = {
            id: editId || window.DJCCData.generateId("quiz"),
            classId: document.getElementById("quiz-class").value,
            subjectId: document.getElementById("quiz-subject").value,
            branchId: getSelectedBranchValue("quiz"),
            unitId: unitId,
            category,
            status: document.getElementById("quiz-status").value || "published",
            format: fmt,
            title: document.getElementById("quiz-title").value.trim(),
            description: document.getElementById("quiz-description").value.trim(),
            timeLimit: Math.max(1, Number(document.getElementById("quiz-time").value) || 10),
            questionLimit: reqLimit,
            positiveMarks: Math.max(0.5, Number(document.getElementById("quiz-pos-marks").value) || 1),
            negativeMarks: Math.max(0, Number(document.getElementById("quiz-neg-marks").value) || 0),
            passingPercent: Math.min(100, Math.max(1, Number(document.getElementById("quiz-pass-pct").value) || 40)),
            shuffleQuestions: document.getElementById("quiz-shuffle").checked,
            showExplanations: document.getElementById("quiz-show-exp").checked,
            badge: document.getElementById("quiz-badge").value.trim() || "Test Quiz",
            questions: cleanedQuestions,
            contentText,
            url,
            alsoShowIn: readShareCheckboxes("quiz"),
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
            if (fClass !== "all") {
                const matches = window.DJCCData.itemMatchesClass ? window.DJCCData.itemMatchesClass(q, fClass) : (q.classId === fClass);
                if (!matches) return false;
            }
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
            const qList = Array.isArray(q.questions) ? q.questions : [];
            const hasQs = qList.length > 0;
            const fmt = hasQs ? "mcq" : (q.format || "mcq");
            const cat = q.category || "unit";
            const status = q.status || "published";
            const withSol = qList.filter(x => x && String(x.explanation || "").trim().length > 0).length;
            const shortWarn = (fmt === "mcq" && q.questionLimit > 0 && qList.length < q.questionLimit);
            const sharedLabels = window.DJCCData.getSharedSummaryLabels ? window.DJCCData.getSharedSummaryLabels(q) : [];
            const sharedBadge = sharedLabels.length
                ? `<br><span class="tag tag-shared"><i class="fas fa-share-nodes"></i> Also in: ${esc(sharedLabels.join(", "))}</span>`
                : "";
            const metaText = fmt === "mcq"
                ? `<strong>${qList.length} Qs</strong>${q.questionLimit ? `<br><small style="color:${shortWarn ? "#dc2626" : "#64748b"};">${shortWarn ? "⚠️ Target: " : "Show: "}${q.questionLimit}</small>` : `<br><small style="color:#64748b;">Show: All</small>`}${withSol > 0 ? `<br><span class="tag tag-pass" style="margin-top:3px;"><i class="fas fa-lightbulb"></i> ${withSol}/${qList.length} Sol</span>` : ""}`
                : fmt === "text" ? "<strong>Text Paper</strong>" : "<strong>PDF File</strong>";
            const marksInfo = `+${q.positiveMarks || 1}/-${q.negativeMarks || 0}`;
            return `
                <tr>
                    <td>
                        <strong>${esc(q.title)}</strong><br>
                        <span class="tag tag-cat">${esc(CAT_LABELS[cat] || cat)}</span>
                        <span class="tag tag-quiz">${esc(fmt.toUpperCase())}</span>
                        <span class="tag ${status === "draft" ? "tag-draft" : "tag-live"}">${status === "draft" ? "DRAFT" : "LIVE"}</span>${sharedBadge}<br>
                        <small style="color:#64748b;">${q.timeLimit || 10} min • ${marksInfo}</small>
                    </td>
                    <td>
                        ${esc(labels.className)} → ${esc(labels.subjectName)}
                        ${labels.branchName ? `<br><span class="tag tag-branch">${esc(labels.branchName)}</span>` : ""}
                    </td>
                    <td>${cat === "unit" ? esc(labels.unitName) : `<em>${esc(CAT_LABELS[cat])}</em>`}</td>
                    <td style="white-space:nowrap;">${metaText}</td>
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
                const savedShare = window.DJCCData.getEffectiveAlsoShowIn ? window.DJCCData.getEffectiveAlsoShowIn(quiz) : (quiz.alsoShowIn || []);
                renderShareCheckboxes("quiz", savedShare);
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
            btn.addEventListener("click", async () => {
                const quiz = data.quizzes.find(q => q.id === btn.dataset.id);
                if (!quiz) return;
                const ok = await showDeleteWarning({
                    title: "Quiz Delete Warning",
                    message: `क्या आप Quiz "${quiz.title}" (${(quiz.questions || []).length} Questions) को डिलीट करना चाहते हैं?`
                });
                if (!ok) return;
                recordTrash({
                    kind: "quiz",
                    title: quiz.title,
                    meta: `Class ${quiz.classId} • ${(quiz.questions || []).length} Qs`,
                    payload: quiz
                });
                data.quizzes = data.quizzes.filter(q => q.id !== btn.dataset.id);
                if (persist()) {
                    renderQuizzesList();
                    renderDashboard();
                    showToast("Quiz moved to Restore Bin!");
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
        const labelInputEl = document.getElementById("unit-custom-label");
        const customLabel = labelInputEl ? labelInputEl.value.trim() : undefined;
        const name = document.getElementById("unit-name").value.trim();
        const subj = window.DJCCData.findSubject(data, clsId, subjId);
        if (!subj || !name) return;

        const newUnit = { id: window.DJCCData.generateId("unit"), number: num, name };
        if (customLabel !== undefined) newUnit.customLabel = customLabel;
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
            if (labelInputEl) labelInputEl.value = "";
            document.getElementById("unit-number").value = num + 1;
            populateCascadeUnits("note");
            populateCascadeUnits("quiz");
            renderStructureTree();
            renderDashboard();
            showToast(`Added: ${window.DJCCData.formatUnitFullName(newUnit)}`);
        }
    });

    function renderStructureTree() {
        const container = document.getElementById("structure-tree-container");
        const fmtU = (u) => window.DJCCData.formatUnitFullName ? window.DJCCData.formatUnitFullName(u) : (`Unit ${u.number}: ${u.name}`);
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
                                                ${esc(fmtU(u))}
                                                <button type="button" class="tree-unit-edit" data-cls="${esc(cls.id)}" data-subj="${esc(subj.id)}" data-br="${esc(br.id)}" data-uid="${esc(u.id)}" title="Edit Label & Name"><i class="fas fa-pen"></i></button>
                                                <button type="button" class="tree-unit-del" data-cls="${esc(cls.id)}" data-subj="${esc(subj.id)}" data-br="${esc(br.id)}" data-uid="${esc(u.id)}" title="Delete">&times;</button>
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
                                        ${esc(fmtU(u))}
                                        <button type="button" class="tree-unit-edit" data-cls="${esc(cls.id)}" data-subj="${esc(subj.id)}" data-br="" data-uid="${esc(u.id)}" title="Edit Label & Name"><i class="fas fa-pen"></i></button>
                                        <button type="button" class="tree-unit-del" data-cls="${esc(cls.id)}" data-subj="${esc(subj.id)}" data-br="" data-uid="${esc(u.id)}" title="Delete">&times;</button>
                                    </span>
                                `).join("")}
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>
        `).join("");

        container.querySelectorAll(".tree-unit-edit").forEach(btn => {
            btn.addEventListener("click", () => {
                const units = window.DJCCData.getUnitsForSelection(data, btn.dataset.cls, btn.dataset.subj, btn.dataset.br);
                const unit = units.find(u => u.id === btn.dataset.uid);
                if (!unit) return;
                const currentLabel = (typeof unit.customLabel === "string") ? unit.customLabel : ("Unit " + unit.number);
                openUnitEditorModal({
                    mode: "edit",
                    prefix: "",
                    classId: btn.dataset.cls,
                    subjectId: btn.dataset.subj,
                    branchId: btn.dataset.br || "",
                    unitId: unit.id,
                    customLabel: currentLabel,
                    name: unit.name,
                    number: unit.number || 1
                });
            });
        });

        container.querySelectorAll(".tree-unit-del").forEach(btn => {
            btn.addEventListener("click", async () => {
                const subj = window.DJCCData.findSubject(data, btn.dataset.cls, btn.dataset.subj);
                if (!subj) return;
                let removedUnit = null;
                if (subj.hasBranches && btn.dataset.br) {
                    const br = (subj.branches || []).find(b => b.id === btn.dataset.br);
                    if (br) removedUnit = (br.units || []).find(u => u.id === btn.dataset.uid);
                } else {
                    removedUnit = (subj.units || []).find(u => u.id === btn.dataset.uid);
                }
                const uLabel = removedUnit ? (window.DJCCData.formatUnitFullName ? window.DJCCData.formatUnitFullName(removedUnit) : removedUnit.name) : "Selected Unit";
                const ok = await showDeleteWarning({
                    title: "Unit / Section Delete Warning",
                    message: `क्या आप "${uLabel}" को हटाना चाहते हैं?`,
                    note: "इससे जुड़े नोट्स/क्विज़ हटेंगे नहीं, केवल यूनिट सूची से हटेगी और Restore Bin में सुरक्षित रहेगी!"
                });
                if (!ok) return;
                if (removedUnit) {
                    recordTrash({
                        kind: "unit",
                        title: uLabel,
                        meta: `${subj.name}${btn.dataset.br ? ` • ${btn.dataset.br}` : ""}`,
                        payload: { classId: btn.dataset.cls, subjectId: btn.dataset.subj, branchId: btn.dataset.br || "", unit: removedUnit }
                    });
                }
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
                    showToast("Unit moved to Restore Bin!");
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

    document.getElementById("reset-data-btn").addEventListener("click", async () => {
        const ok = await showDeleteWarning({
            title: "Reset All Data Warning!",
            subtitle: "यह सभी बदलावों को Default पर रीसेट कर देगा",
            message: `क्या आप वाकई सभी बदलाव (${data.notes.length} Notes, ${data.quizzes.length} Quizzes) रीसेट करके डिफ़ॉल्ट डेटा वापस लाना चाहते हैं?`,
            note: "सुरक्षा के लिए रीसेट से पहले आपका पूरा डेटा बैकअप के रूप में Restore Bin → Backups में सेव हो जाएगा!",
            requireCheck: true,
            checkLabel: "हाँ, मैं वाकई सारा डेटा Reset करना चाहता हूँ।",
            confirmLabel: "Yes, Reset Data"
        });
        if (!ok) return;
        recordTrash({
            kind: "backup",
            title: `Full Backup before Reset (${data.notes.length} Notes, ${data.quizzes.length} Quizzes)`,
            meta: "One-click Undo Reset",
            payload: data
        });
        data = window.DJCCData.resetData();
        initAll();
        showToast("Data reset! Restore Bin से वापस ला सकते हैं।");
    });

    document.getElementById("password-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const oldP = document.getElementById("old-password").value.trim();
        const newP = document.getElementById("new-password").value.trim();
        if (oldP !== window.DJCCData.getAdminPassword()) {
            showToast("Current password is incorrect!", true);
            return;
        }
        if (newP.length < 4) {
            showToast("Password kam se kam 4 akshar ka hona chahiye!", true);
            return;
        }
        const ok = window.DJCCData.setAdminPassword(newP);
        if (ok === false) {
            showToast("Browser storage blocked hai — password save nahi hua!", true);
            return;
        }
        e.target.reset();
        showToast("Admin password updated (is browser ke liye)!");
    });

    const resetPassBtn = document.getElementById("reset-password-btn");
    if (resetPassBtn) {
        resetPassBtn.addEventListener("click", async () => {
            const ok = await showDeleteWarning({
                title: "Reset Password Warning",
                message: "क्या आप इस ब्राउज़र का Admin Password वापस default 'admin123' पर रीसेट करना चाहते हैं?",
                note: "यह केवल इस ब्राउज़र के पासवर्ड को बदलेगा।",
                confirmLabel: "Yes, Reset Password"
            });
            if (!ok) return;
            window.DJCCData.resetAdminPassword();
            showToast("Password reset to default: admin123");
        });
    }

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
        if (typeof loadLiveResults === "function") loadLiveResults(false);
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

    // Delete All Notes / Quizzes buttons (with warning checkbox + full batch backup in Restore Bin!)
    const deleteAllNotesBtn = document.getElementById("delete-all-notes-btn");
    if (deleteAllNotesBtn) {
        deleteAllNotesBtn.addEventListener("click", async () => {
            if (!data.notes.length) { showToast("No notes to delete."); return; }
            const cnt = data.notes.length;
            const ok = await showDeleteWarning({
                title: "Delete All Notes Warning!",
                subtitle: "बड़ी कार्रवाई — ध्यान से पुष्टि करें",
                message: `क्या आप वाकई सभी ${cnt} Notes को एक साथ हटाना चाहते हैं?`,
                note: `सुरक्षित: सभी ${cnt} Notes का पूरा बैच Restore Bin → Notes में सेव रहेगा और वापस लाया जा सकेगा!`,
                requireCheck: true,
                checkLabel: `हाँ, मैं सभी ${cnt} Notes हटाना चाहता हूँ।`,
                confirmLabel: `Delete All (${cnt})`
            });
            if (!ok) return;
            recordTrash({
                kind: "notes-batch",
                title: `All ${cnt} Notes (Batch Delete)`,
                meta: "One-click restore all notes",
                payload: data.notes
            });
            const deletedIds = data.notes.map(n => n && n.id).filter(Boolean);
            data.notes = [];
            if (window.DJCCData.deleteNoteAtomic && deletedIds.length) {
                Promise.all(deletedIds.map(nid => window.DJCCData.deleteNoteAtomic(nid)));
            }
            if (persist()) {
                renderNotesList();
                renderDashboard();
                showToast(`All ${cnt} notes moved to Restore Bin!`);
            }
        });
    }

    const deleteAllQuizzesBtn = document.getElementById("delete-all-quizzes-btn");
    if (deleteAllQuizzesBtn) {
        deleteAllQuizzesBtn.addEventListener("click", async () => {
            if (!data.quizzes.length) { showToast("No quizzes to delete."); return; }
            const cnt = data.quizzes.length;
            const ok = await showDeleteWarning({
                title: "Delete All Quizzes Warning!",
                subtitle: "बड़ी कार्रवाई — ध्यान से पुष्टि करें",
                message: `क्या आप वाकई सभी ${cnt} Quizzes को एक साथ हटाना चाहते हैं?`,
                note: `सुरक्षित: सभी ${cnt} Quizzes का पूरा बैच Restore Bin → Quizzes में सेव रहेगा और वापस लाया जा सकेगा!`,
                requireCheck: true,
                checkLabel: `हाँ, मैं सभी ${cnt} Quizzes हटाना चाहता हूँ।`,
                confirmLabel: `Delete All (${cnt})`
            });
            if (!ok) return;
            recordTrash({
                kind: "quizzes-batch",
                title: `All ${cnt} Quizzes (Batch Delete)`,
                meta: "One-click restore all quizzes",
                payload: data.quizzes
            });
            data.quizzes = [];
            if (persist()) {
                renderQuizzesList();
                renderDashboard();
                showToast(`All ${cnt} quizzes moved to Restore Bin!`);
            }
        });
    }

    // Toggle Unit dropdown enabled state based on Test Category
    const quizCategoryEl = document.getElementById("quiz-category");
    const quizUnitEl = document.getElementById("quiz-unit");
    const quizAddUnitBtn = document.getElementById("quiz-add-unit-btn");
    function syncQuizUnitRequirement() {
        if (!quizCategoryEl || !quizUnitEl) return;
        const rawBranch = document.getElementById("quiz-branch") ? document.getElementById("quiz-branch").value : "";
        const isUnitWise = quizCategoryEl.value === "unit" && rawBranch !== "__all__";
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

    // =========================================================================
    // Student Results & Live Rankings Database (Testbook-Style Admin View)
    // =========================================================================
    let allAttempts = [];
    let resultsMode = "attempts"; // 'attempts' | 'leaderboard' | 'students'
    let resultsLoadedOnce = false;

    const dashViewAllBtn = document.getElementById("dash-view-all-results-btn");
    if (dashViewAllBtn) {
        dashViewAllBtn.addEventListener("click", () => switchTab("results"));
    }

    function fmtScore(n) {
        const num = Number(n || 0);
        return Number.isInteger(num) ? String(num) : (Math.round(num * 100) / 100).toString();
    }

    function fmtMS(sec) {
        const s = Math.max(0, Math.round(Number(sec || 0)));
        const m = String(Math.floor(s / 60)).padStart(2, "0");
        const r = String(s % 60).padStart(2, "0");
        return `${m}:${r}`;
    }

    function admMedal(rank) {
        if (rank === 1) return `<span class="adm-rank-medal r1">🥇</span>`;
        if (rank === 2) return `<span class="adm-rank-medal r2">🥈</span>`;
        if (rank === 3) return `<span class="adm-rank-medal r3">🥉</span>`;
        return `<span class="adm-rank-medal">#${rank}</span>`;
    }

    function resolveAttemptHierarchy(a) {
        if (!a) return { className: "-", subjectName: "-", branchName: "", unitName: "-" };
        const cls = a.className || (window.DJCCData.findClass(data, a.classId) ? window.DJCCData.findClass(data, a.classId).shortName : (a.classId || "-"));
        const subj = a.subjectName || (window.DJCCData.findSubject(data, a.classId, a.subjectId) ? window.DJCCData.findSubject(data, a.classId, a.subjectId).name : (a.subjectId || "-"));
        let br = a.branchName || "";
        if (!br && a.branchId) {
            const foundBr = window.DJCCData.findBranch(data, a.classId, a.subjectId, a.branchId);
            if (foundBr) br = foundBr.name;
        }
        let unit = a.unitName || "";
        if (!unit && a.unitId) {
            const units = window.DJCCData.getUnitsForSelection(data, a.classId, a.subjectId, a.branchId);
            const foundU = units.find(u => u.id === a.unitId);
            if (foundU) unit = `Unit ${foundU.number}: ${foundU.name}`;
        }
        return { className: cls, subjectName: subj, branchName: br, unitName: unit || "General" };
    }

    async function loadLiveResults(showNotification) {
        const refreshBtn = document.getElementById("results-refresh-btn");
        const syncText = document.getElementById("results-last-sync");
        if (refreshBtn) refreshBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Loading...`;

        try {
            if (window.DJCCData.fetchAllAttempts) {
                allAttempts = await window.DJCCData.fetchAllAttempts({ limit: 1500 });
            }
            resultsLoadedOnce = true;
            if (syncText) {
                syncText.textContent = `Live Supabase DB synced at ${new Date().toLocaleTimeString("en-IN")} • Total ${allAttempts.length} attempt(s) loaded.`;
            }
            updateNavResultsBadge();
            populateResultsFilters();
            renderDashboardLatestResults();
            renderResultsView();
            if (showNotification) showToast(`Live results synced! (${allAttempts.length} attempts)`);
        } catch (err) {
            console.warn("Failed loading live results:", err);
            if (showNotification) showToast("Results sync failed. Showing cached data.", true);
        } finally {
            if (refreshBtn) refreshBtn.innerHTML = `<i class="fas fa-rotate"></i> Refresh Live DB`;
        }
    }

    function updateNavResultsBadge() {
        const badge = document.getElementById("nav-results-badge");
        if (!badge) return;
        if (allAttempts.length > 0) {
            badge.style.display = "inline-block";
            badge.textContent = allAttempts.length;
        } else {
            badge.style.display = "none";
        }
    }

    function renderDashboardLatestResults() {
        const tbody = document.getElementById("dash-latest-results-tbody");
        if (!tbody) return;
        if (!allAttempts.length) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:16px;">अभी तक किसी छात्र ने कोई टेस्ट सबमिट नहीं किया है। जैसे ही छात्र टेस्ट देंगे, यहाँ लाइव डेटा दिखेगा!</td></tr>`;
            return;
        }
        const enriched = window.DJCCData.computeRankings(allAttempts).attempts.slice(0, 6);
        tbody.innerHTML = enriched.map(a => {
            const h = resolveAttemptHierarchy(a);
            const path = h.branchName ? `${h.className} • ${h.subjectName} (${h.branchName})` : `${h.className} • ${h.subjectName}`;
            return `
                <tr>
                    <td>
                        <strong>${esc(a.studentName)}</strong>
                        ${a.studentRoll ? `<br><small style="color:#64748b;">Roll: ${esc(a.studentRoll)}</small>` : ""}
                    </td>
                    <td><strong>${esc(a.quizTitle || "Test")}</strong></td>
                    <td>${esc(path)}<br><small style="color:#64748b;">${esc(h.unitName)}</small></td>
                    <td><span class="tag tag-att">#${a.computedAttemptNumber || a.attemptNumber || 1}</span></td>
                    <td><strong>${fmtScore(a.score)} / ${fmtScore(a.maxMarks)}</strong> <small>(${a.percent}%)</small></td>
                    <td><span class="tag ${a.passed ? "tag-pass" : "tag-fail"}">${a.passed ? "PASS" : "FAIL"}</span></td>
                    <td><small>${esc(window.DJCCData.formatTimeAgo(a.submittedAt))}</small></td>
                </tr>
            `;
        }).join("");
    }

    function populateResultsFilters() {
        const clsEl = document.getElementById("res-filter-class");
        const subjEl = document.getElementById("res-filter-subject");
        const quizEl = document.getElementById("res-filter-quiz");
        if (!clsEl || !subjEl || !quizEl) return;

        const prevCls = clsEl.value || "all";
        const prevSubj = subjEl.value || "all";
        const prevQuiz = quizEl.value || "all";

        // Classes from data + any attempt
        const classOpts = [`<option value="all">All Classes</option>`];
        const seenCls = {};
        data.classes.forEach(c => {
            seenCls[c.id] = true;
            classOpts.push(`<option value="${esc(c.id)}">${esc(c.shortName)}</option>`);
        });
        allAttempts.forEach(a => {
            if (a.classId && !seenCls[a.classId]) {
                seenCls[a.classId] = true;
                classOpts.push(`<option value="${esc(a.classId)}">${esc(a.className || a.classId)}</option>`);
            }
        });
        clsEl.innerHTML = classOpts.join("");
        if (clsEl.querySelector(`option[value="${prevCls}"]`)) clsEl.value = prevCls;

        // Subjects filtered by selected class (deduplicated by display name!)
        const activeCls = clsEl.value;
        const subjMap = {};
        data.classes.forEach(c => {
            if (activeCls !== "all" && c.id !== activeCls) return;
            c.subjects.forEach(s => {
                if (!subjMap[s.name]) subjMap[s.name] = true;
            });
        });
        allAttempts.forEach(a => {
            if (activeCls !== "all" && a.classId !== activeCls) return;
            const sName = a.subjectName || a.subjectId;
            if (sName && !subjMap[sName]) subjMap[sName] = true;
        });
        const subjOpts = [`<option value="all">All Subjects</option>`];
        Object.keys(subjMap).forEach(sName => {
            subjOpts.push(`<option value="${esc(sName)}">${esc(sName)}</option>`);
        });
        subjEl.innerHTML = subjOpts.join("");
        if (subjEl.querySelector(`option[value="${prevSubj}"]`)) subjEl.value = prevSubj;

        // Quizzes filtered by class + subject name
        const activeSubj = subjEl.value;
        const quizMap = {};
        data.quizzes.forEach(q => {
            if (activeCls !== "all" && q.classId !== activeCls) return;
            const qSubjObj = window.DJCCData.findSubject(data, q.classId, q.subjectId);
            const qSubjName = qSubjObj ? qSubjObj.name : q.subjectId;
            if (activeSubj !== "all" && qSubjName !== activeSubj) return;
            quizMap[q.id] = q.title;
        });
        allAttempts.forEach(a => {
            if (activeCls !== "all" && a.classId !== activeCls) return;
            const aSubjName = resolveAttemptHierarchy(a).subjectName;
            if (activeSubj !== "all" && aSubjName !== activeSubj) return;
            if (a.quizId && !quizMap[a.quizId]) quizMap[a.quizId] = a.quizTitle || a.quizId;
        });
        const quizOpts = [`<option value="all">All Tests / Quizzes</option>`];
        Object.keys(quizMap).forEach(qid => {
            quizOpts.push(`<option value="${esc(qid)}">${esc(quizMap[qid])}</option>`);
        });
        quizEl.innerHTML = quizOpts.join("");
        if (quizEl.querySelector(`option[value="${prevQuiz}"]`)) quizEl.value = prevQuiz;
    }

    function getFilteredAttempts() {
        const fCls = document.getElementById("res-filter-class") ? document.getElementById("res-filter-class").value : "all";
        const fSubj = document.getElementById("res-filter-subject") ? document.getElementById("res-filter-subject").value : "all";
        const fQuiz = document.getElementById("res-filter-quiz") ? document.getElementById("res-filter-quiz").value : "all";
        const fSearch = document.getElementById("res-filter-search") ? document.getElementById("res-filter-search").value.trim().toLowerCase() : "";

        return allAttempts.filter(a => {
            if (!a || a.deleted) return false;
            const h = resolveAttemptHierarchy(a);
            if (fCls !== "all" && a.classId !== fCls) return false;
            if (fSubj !== "all" && h.subjectName !== fSubj) return false;
            if (fQuiz !== "all" && a.quizId !== fQuiz) return false;
            if (fSearch) {
                const hay = `${a.studentName || ""} ${a.studentRoll || ""} ${a.quizTitle || ""} ${h.className} ${h.subjectName} ${h.branchName} ${h.unitName}`.toLowerCase();
                if (!hay.includes(fSearch)) return false;
            }
            return true;
        });
    }

    function renderResultsView() {
        const statsGrid = document.getElementById("results-stats-grid");
        const latestStrip = document.getElementById("latest-test-strip");
        const thead = document.getElementById("results-table-thead");
        const tbody = document.getElementById("results-table-tbody");
        if (!thead || !tbody || !statsGrid) return;

        const filtered = getFilteredAttempts();
        const fQuiz = document.getElementById("res-filter-quiz") ? document.getElementById("res-filter-quiz").value : "all";
        const ranked = window.DJCCData.computeRankings(filtered, fQuiz !== "all" ? fQuiz : undefined);

        // Compute per-quiz rankings map so each row in Latest Attempts shows its TRUE rank inside its own quiz!
        const quizRankCache = {};
        function getQuizRankForAttempt(a) {
            if (!quizRankCache[a.quizId]) {
                quizRankCache[a.quizId] = window.DJCCData.computeRankings(allAttempts, a.quizId);
            }
            return quizRankCache[a.quizId].getAttemptRankInfo(a);
        }

        // KPI Cards
        statsGrid.innerHTML = `
            <div class="stat-box">
                <div class="stat-icon" style="background:#2563eb;"><i class="fas fa-pen-to-square"></i></div>
                <div><h3>${ranked.totalAttempts}</h3><p>Total Test Attempts</p></div>
            </div>
            <div class="stat-box">
                <div class="stat-icon" style="background:#7c3aed;"><i class="fas fa-user-graduate"></i></div>
                <div><h3>${ranked.totalStudents}</h3><p>Unique Students</p></div>
            </div>
            <div class="stat-box">
                <div class="stat-icon" style="background:#ff6b00;"><i class="fas fa-chart-line"></i></div>
                <div><h3>${ranked.average.percent}%</h3><p>Average Best Score</p></div>
            </div>
            <div class="stat-box">
                <div class="stat-icon" style="background:#10b981;"><i class="fas fa-circle-check"></i></div>
                <div><h3>${ranked.passRate}%</h3><p>Pass Rate (${ranked.passCount}/${ranked.totalStudents})</p></div>
            </div>
        `;

        // Latest Test Highlight Strip
        if (latestStrip) {
            if (ranked.attempts.length > 0) {
                const lt = ranked.attempts[0];
                const lh = resolveAttemptHierarchy(lt);
                latestStrip.style.display = "flex";
                latestStrip.innerHTML = `
                    <div class="lt-meta">
                        <i class="fas fa-bolt" style="color:#fbbf24;"></i>
                        <strong>LATEST TEST:</strong>
                        <b>${esc(lt.studentName)}</b> ने <b>${esc(lt.quizTitle || "Test")}</b>
                        (${esc(lh.className)} • ${esc(lh.subjectName)}${lh.branchName ? ` - ${esc(lh.branchName)}` : ""} • ${esc(lh.unitName)})
                        दिया — Score: <strong>${fmtScore(lt.score)}/${fmtScore(lt.maxMarks)} (${lt.percent}%)</strong>
                    </div>
                    <span class="lt-pill"><i class="far fa-clock"></i> ${esc(window.DJCCData.formatTimeAgo(lt.submittedAt))} • Attempt #${lt.computedAttemptNumber || lt.attemptNumber || 1}</span>
                `;
            } else {
                latestStrip.style.display = "none";
            }
        }

        if (resultsMode === "attempts") {
            thead.innerHTML = `
                <tr>
                    <th>Student</th>
                    <th>Test / Quiz</th>
                    <th>Class • Subject • Unit</th>
                    <th>Attempt</th>
                    <th>Score</th>
                    <th>Accuracy / Time</th>
                    <th>Rank / %ile</th>
                    <th>Status</th>
                    <th>Date &amp; Time</th>
                    <th>Actions</th>
                </tr>
            `;
            tbody.innerHTML = ranked.attempts.length ? ranked.attempts.map(a => {
                const h = resolveAttemptHierarchy(a);
                const path = h.branchName ? `${h.className} • ${h.subjectName} • ${h.branchName}` : `${h.className} • ${h.subjectName}`;
                const rInfo = getQuizRankForAttempt(a);
                return `
                    <tr>
                        <td>
                            <strong>${esc(a.studentName)}</strong>
                            ${a.studentRoll ? `<br><small style="color:#64748b;">Roll: ${esc(a.studentRoll)}</small>` : ""}
                            ${!a.synced ? `<br><span class="tag tag-local">Local Only</span>` : ""}
                        </td>
                        <td><strong>${esc(a.quizTitle || "Test")}</strong></td>
                        <td>
                            <small>${esc(path)}</small><br>
                            <small style="color:#64748b;">${esc(h.unitName)}</small>
                        </td>
                        <td><span class="tag tag-att">#${a.computedAttemptNumber || a.attemptNumber || 1}</span></td>
                        <td><strong>${fmtScore(a.score)}</strong> / ${fmtScore(a.maxMarks)}<br><small style="color:#64748b;">${a.percent}%</small></td>
                        <td>${a.accuracy}%<br><small style="color:#64748b;">${fmtMS(a.timeTakenSec)}</small></td>
                        <td><strong>#${rInfo.rank}/${rInfo.totalStudents}</strong><br><small style="color:#64748b;">${rInfo.percentile}%ile</small></td>
                        <td><span class="tag ${a.passed ? "tag-pass" : "tag-fail"}">${a.passed ? "PASS" : "FAIL"}</span></td>
                        <td>
                            <small>${esc(window.DJCCData.formatDateTime(a.submittedAt))}</small><br>
                            <small style="color:#1d4ed8;font-weight:600;">${esc(window.DJCCData.formatTimeAgo(a.submittedAt))}</small>
                        </td>
                        <td>
                            <div class="table-actions">
                                <button type="button" class="btn-chip edit adm-view-attempt-btn" data-id="${esc(a.attemptId || a._rowId)}"><i class="fas fa-eye"></i> View</button>
                                <button type="button" class="btn-chip adm-edit-attempt-btn" data-id="${esc(a.attemptId || a._rowId)}" title="Edit Name / Roll"><i class="fas fa-pen"></i></button>
                                <button type="button" class="btn-chip delete adm-del-attempt-btn" data-row-id="${esc(a._rowId || "")}" data-id="${esc(a.attemptId || "")}"><i class="fas fa-trash"></i></button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join("") : `<tr><td colspan="10" style="text-align:center;color:#64748b;padding:24px;">इस फ़िल्टर में कोई टेस्ट रिजल्ट नहीं मिला।</td></tr>`;
        } else if (resultsMode === "leaderboard") {
            thead.innerHTML = `
                <tr>
                    <th>Rank</th>
                    <th>Student</th>
                    <th>Best Test / Unit</th>
                    <th>Best Score</th>
                    <th>Accuracy</th>
                    <th>Time Taken</th>
                    <th>Percentile</th>
                    <th>Attempts</th>
                    <th>Latest Date</th>
                </tr>
            `;
            tbody.innerHTML = ranked.leaderboard.length ? ranked.leaderboard.map(e => {
                const bh = resolveAttemptHierarchy(e.bestAttempt);
                return `
                    <tr>
                        <td>${admMedal(e.rank)}</td>
                        <td>
                            <strong>${esc(e.studentName)}</strong>
                            ${e.studentRoll ? `<br><small style="color:#64748b;">Roll: ${esc(e.studentRoll)}</small>` : ""}
                        </td>
                        <td>
                            <strong>${esc(e.bestAttempt.quizTitle || "Test")}</strong><br>
                            <small style="color:#64748b;">${esc(bh.className)} • ${esc(bh.subjectName)} • ${esc(bh.unitName)}</small>
                        </td>
                        <td><strong>${fmtScore(e.bestScore)}</strong> / ${fmtScore(e.maxMarks)}<br><small style="color:#64748b;">${e.bestPercent}%</small></td>
                        <td>${e.bestAccuracy}%</td>
                        <td>${fmtMS(e.bestTimeSec)}</td>
                        <td><strong>${e.percentile}%</strong></td>
                        <td><span class="tag tag-att">${e.attemptCount}x</span></td>
                        <td><small>${esc(window.DJCCData.formatDateTime(e.latestAt))}</small></td>
                    </tr>
                `;
            }).join("") : `<tr><td colspan="9" style="text-align:center;color:#64748b;padding:24px;">रैंकिंग के लिए अभी कोई डेटा नहीं है।</td></tr>`;
        } else {
            // Student Summary across all tests
            const stuMap = {};
            filtered.forEach(a => {
                const sk = a.studentKey || window.DJCCData.makeStudentKey(a.studentName, a.studentRoll);
                if (!stuMap[sk]) {
                    stuMap[sk] = {
                        name: a.studentName,
                        roll: a.studentRoll || "",
                        quizIds: {},
                        totalAttempts: 0,
                        pctSum: 0,
                        accSum: 0,
                        passCount: 0,
                        latest: a
                    };
                }
                const g = stuMap[sk];
                g.totalAttempts++;
                g.quizIds[a.quizId] = true;
                g.pctSum += Number(a.percent || 0);
                g.accSum += Number(a.accuracy || 0);
                if (a.passed) g.passCount++;
                if (String(a.submittedAt || "") >= String(g.latest.submittedAt || "")) {
                    g.latest = a;
                    g.name = a.studentName;
                }
            });
            const stuList = Object.keys(stuMap).map(k => stuMap[k]).sort((a, b) => b.totalAttempts - a.totalAttempts || (b.pctSum / b.totalAttempts) - (a.pctSum / a.totalAttempts));

            thead.innerHTML = `
                <tr>
                    <th>Student</th>
                    <th>Tests Given</th>
                    <th>Total Attempts</th>
                    <th>Avg Score %</th>
                    <th>Avg Accuracy</th>
                    <th>Pass / Total</th>
                    <th>Latest Test &amp; Unit</th>
                    <th>Last Active</th>
                </tr>
            `;
            tbody.innerHTML = stuList.length ? stuList.map(s => {
                const lh = resolveAttemptHierarchy(s.latest);
                const avgPct = Math.round((s.pctSum / s.totalAttempts) * 10) / 10;
                const avgAcc = Math.round((s.accSum / s.totalAttempts) * 10) / 10;
                return `
                    <tr>
                        <td><strong>${esc(s.name)}</strong>${s.roll ? `<br><small style="color:#64748b;">Roll: ${esc(s.roll)}</small>` : ""}</td>
                        <td><strong>${Object.keys(s.quizIds).length}</strong> Tests</td>
                        <td><span class="tag tag-att">${s.totalAttempts} Attempts</span></td>
                        <td><strong>${avgPct}%</strong></td>
                        <td>${avgAcc}%</td>
                        <td>${s.passCount} / ${s.totalAttempts}</td>
                        <td>
                            <strong>${esc(s.latest.quizTitle || "Test")}</strong><br>
                            <small style="color:#64748b;">${esc(lh.className)} • ${esc(lh.subjectName)} • ${esc(lh.unitName)}</small>
                        </td>
                        <td><small>${esc(window.DJCCData.formatTimeAgo(s.latest.submittedAt))}</small></td>
                    </tr>
                `;
            }).join("") : `<tr><td colspan="8" style="text-align:center;color:#64748b;padding:24px;">कोई छात्र रिपोर्ट उपलब्ध नहीं है।</td></tr>`;
        }

        // Bind row action buttons
        tbody.querySelectorAll(".adm-view-attempt-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const found = allAttempts.find(a => (a.attemptId || a._rowId) === btn.dataset.id);
                if (found) openAttemptDetailModal(found);
            });
        });

        tbody.querySelectorAll(".adm-edit-attempt-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const found = allAttempts.find(a => (a.attemptId || a._rowId) === btn.dataset.id);
                if (!found) return;
                const modal = document.getElementById("edit-attempt-modal");
                if (!modal) return;
                document.getElementById("edit-att-id").value = found.attemptId || found._rowId || "";
                document.getElementById("edit-att-name").value = found.studentName || "";
                document.getElementById("edit-att-roll").value = found.studentRoll || "";
                document.getElementById("edit-att-sub").textContent = `${found.quizTitle || "Test"} • Score: ${fmtScore(found.score)}/${fmtScore(found.maxMarks)}`;
                modal.classList.add("active");
                modal.setAttribute("aria-hidden", "false");
            });
        });

        tbody.querySelectorAll(".adm-del-attempt-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                const rid = btn.getAttribute("data-row-id");
                const aid = btn.getAttribute("data-id");
                const found = allAttempts.find(a => (rid && a._rowId === rid) || (aid && a.attemptId === aid));
                const ok = await showDeleteWarning({
                    title: "Student Result Delete Warning",
                    message: found
                        ? `क्या आप "${found.studentName}" का "${found.quizTitle || "Test"}" (${fmtScore(found.score)}/${fmtScore(found.maxMarks)}) रिजल्ट हटाना चाहते हैं?`
                        : "क्या आप इस छात्र के इस टेस्ट रिजल्ट को हटाना चाहते हैं?"
                });
                if (!ok) return;
                if (found) {
                    recordTrash({
                        kind: "attempt",
                        title: `${found.studentName} — ${found.quizTitle || "Test"}`,
                        meta: `Score: ${fmtScore(found.score)}/${fmtScore(found.maxMarks)}`,
                        payload: found
                    });
                }
                await window.DJCCData.deleteAttempt(rid, aid);
                allAttempts = allAttempts.filter(a => a._rowId !== rid && a.attemptId !== aid);
                updateNavResultsBadge();
                renderDashboardLatestResults();
                renderResultsView();
                showToast("Student result moved to Restore Bin!");
            });
        });
    }

    // Bind Edit Student Attempt Modal
    const editAttModal = document.getElementById("edit-attempt-modal");
    const editAttForm = document.getElementById("edit-attempt-form");
    const closeEditAttModal = () => {
        if (!editAttModal) return;
        editAttModal.classList.remove("active");
        editAttModal.setAttribute("aria-hidden", "true");
    };
    const editAttCloseBtn = document.getElementById("edit-att-close");
    const editAttCancelBtn = document.getElementById("edit-att-cancel");
    if (editAttCloseBtn) editAttCloseBtn.addEventListener("click", closeEditAttModal);
    if (editAttCancelBtn) editAttCancelBtn.addEventListener("click", closeEditAttModal);
    if (editAttModal) {
        editAttModal.addEventListener("click", (e) => {
            if (e.target === editAttModal) closeEditAttModal();
        });
    }
    if (editAttForm) {
        editAttForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const id = document.getElementById("edit-att-id").value;
            const newName = document.getElementById("edit-att-name").value.trim();
            const newRoll = document.getElementById("edit-att-roll").value.trim();
            const found = allAttempts.find(a => (a.attemptId || a._rowId) === id);
            if (!found || !newName) return;
            const res = await window.DJCCData.updateAttemptStudentInfo(found, newName, newRoll);
            if (res && res.record) {
                const idx = allAttempts.findIndex(a => (a.attemptId || a._rowId) === id);
                if (idx !== -1) allAttempts[idx] = res.record;
                renderDashboardLatestResults();
                renderResultsView();
                closeEditAttModal();
                showToast(res.cloudSaved ? "Student details updated & synced!" : "Updated locally (offline mode).");
            }
        });
    }

    function openAttemptDetailModal(attempt) {
        const modal = document.getElementById("attempt-detail-modal");
        const titleEl = document.getElementById("adm-det-title");
        const subEl = document.getElementById("adm-det-sub");
        const bodyEl = document.getElementById("adm-det-body");
        if (!modal || !bodyEl) return;

        const h = resolveAttemptHierarchy(attempt);
        const qr = window.DJCCData.computeRankings(allAttempts, attempt.quizId);
        const rInfo = qr.getAttemptRankInfo(attempt);
        const optLabels = ["A", "B", "C", "D"];
        const fmtSci = (s) => window.DJCCData.formatScienceText ? window.DJCCData.formatScienceText(s) : esc(s);

        titleEl.textContent = `${attempt.studentName}${attempt.studentRoll ? ` (${attempt.studentRoll})` : ""} — ${attempt.quizTitle || "Test"}`;
        subEl.textContent = `${h.className} • ${h.subjectName}${h.branchName ? ` • ${h.branchName}` : ""} • ${h.unitName} • ${window.DJCCData.formatDateTime(attempt.submittedAt)}`;

        const fmtSol = (raw) => window.DJCCData.formatSolutionPointsHtml
            ? window.DJCCData.formatSolutionPointsHtml(raw)
            : "";
        const sourceQuiz = (data.quizzes || []).find(qz => qz.id === attempt.quizId);
        const answersArr = Array.isArray(attempt.answersSummary) ? attempt.answersSummary : [];
        const answersHtml = answersArr.length ? answersArr.map((item, idx) => {
            const st = item.a === null || item.a === undefined ? "skip" : (Number(item.a) === Number(item.c) ? "ok" : "bad");
            const opts = Array.isArray(item.opts) ? item.opts : [];
            const tag = st === "ok" ? "Correct ✓" : st === "bad" ? "Wrong ✗" : "Skipped";
            let expText = item.exp || "";
            if (!expText && sourceQuiz && Array.isArray(sourceQuiz.questions)) {
                const matchQ = sourceQuiz.questions.find(sq => sq && sq.question === item.q);
                if (matchQ && matchQ.explanation) expText = matchQ.explanation;
            }
            return `
                <div class="adm-ans-card ${st}">
                    <div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:4px;">
                        <strong>Q${idx + 1}. ${fmtSci(item.q || "")}</strong>
                        <span style="font-weight:800;font-size:0.74rem;white-space:nowrap;">${tag}</span>
                    </div>
                    <div style="font-size:0.82rem;">
                        Correct: <strong>(${optLabels[item.c] || ""}) ${fmtSci(opts[item.c] || "")}</strong>
                        ${st === "bad" ? `<br><span style="color:#dc2626;">Selected: (${optLabels[item.a] || ""}) ${fmtSci(opts[item.a] || "")}</span>` : ""}
                    </div>
                    ${expText ? fmtSol(expText) : ""}
                </div>
            `;
        }).join("") : `<p style="color:#64748b;text-align:center;padding:12px;">इस अटेम्प्ट में प्रश्न-दर-प्रश्न उत्तर सेव नहीं हैं।</p>`;

        bodyEl.innerHTML = `
            <div class="adm-kpi-strip">
                <div class="adm-kpi-mini"><strong>#${rInfo.rank}/${rInfo.totalStudents}</strong><span>Rank</span></div>
                <div class="adm-kpi-mini"><strong>${rInfo.percentile}%</strong><span>Percentile</span></div>
                <div class="adm-kpi-mini"><strong>${fmtScore(attempt.score)}/${fmtScore(attempt.maxMarks)}</strong><span>Score (${attempt.percent}%)</span></div>
                <div class="adm-kpi-mini"><strong>${attempt.accuracy}%</strong><span>Accuracy</span></div>
                <div class="adm-kpi-mini"><strong>${fmtMS(attempt.timeTakenSec)}</strong><span>Time Taken</span></div>
                <div class="adm-kpi-mini"><strong>${attempt.correct}✓ / ${attempt.wrong}✗ / ${attempt.skipped}-</strong><span>C / W / S</span></div>
            </div>
            <h4 style="margin-bottom:10px;color:#0b132b;"><i class="fas fa-list-check text-primary"></i> Question-by-Question Review</h4>
            ${answersHtml}
        `;
        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
    }

    const admDetClose = document.getElementById("adm-det-close");
    const admDetModal = document.getElementById("attempt-detail-modal");
    if (admDetClose && admDetModal) {
        admDetClose.addEventListener("click", () => {
            admDetModal.classList.remove("active");
            admDetModal.setAttribute("aria-hidden", "true");
        });
        admDetModal.addEventListener("click", (e) => {
            if (e.target === admDetModal) {
                admDetModal.classList.remove("active");
                admDetModal.setAttribute("aria-hidden", "true");
            }
        });
    }

    document.querySelectorAll("#results-mode-tabs .results-mode-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#results-mode-tabs .results-mode-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            resultsMode = btn.getAttribute("data-mode") || "attempts";
            renderResultsView();
        });
    });

    const resFilterCls = document.getElementById("res-filter-class");
    const resFilterSubj = document.getElementById("res-filter-subject");
    const resFilterQuiz = document.getElementById("res-filter-quiz");
    const resFilterSearch = document.getElementById("res-filter-search");
    if (resFilterCls) resFilterCls.addEventListener("change", () => { populateResultsFilters(); renderResultsView(); });
    if (resFilterSubj) resFilterSubj.addEventListener("change", () => { populateResultsFilters(); renderResultsView(); });
    if (resFilterQuiz) resFilterQuiz.addEventListener("change", renderResultsView);
    if (resFilterSearch) resFilterSearch.addEventListener("input", renderResultsView);

    const resRefreshBtn = document.getElementById("results-refresh-btn");
    if (resRefreshBtn) resRefreshBtn.addEventListener("click", () => loadLiveResults(true));

    const resExportBtn = document.getElementById("results-export-csv-btn");
    if (resExportBtn) {
        resExportBtn.addEventListener("click", () => {
            const filtered = getFilteredAttempts();
            if (!filtered.length) {
                showToast("Export करने के लिए कोई रिजल्ट उपलब्ध नहीं है।", true);
                return;
            }
            const enriched = window.DJCCData.computeRankings(filtered).attempts;
            const csvEsc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
            const header = ["Student Name", "Roll/Mobile", "Quiz Title", "Class", "Subject", "Branch", "Unit", "Attempt #", "Score", "Max Marks", "Percent %", "Correct", "Wrong", "Skipped", "Accuracy %", "Time (sec)", "Status", "Submitted At"];
            const lines = [header.map(csvEsc).join(",")];
            enriched.forEach(a => {
                const h = resolveAttemptHierarchy(a);
                lines.push([
                    a.studentName, a.studentRoll || "", a.quizTitle || "", h.className, h.subjectName, h.branchName, h.unitName,
                    a.computedAttemptNumber || a.attemptNumber || 1, a.score, a.maxMarks, a.percent,
                    a.correct, a.wrong, a.skipped, a.accuracy, a.timeTakenSec, a.passed ? "PASS" : "FAIL",
                    window.DJCCData.formatDateTime(a.submittedAt)
                ].map(csvEsc).join(","));
            });
            const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const aEl = document.createElement("a");
            aEl.href = url;
            aEl.download = `djcc-student-results-${new Date().toISOString().slice(0, 10)}.csv`;
            aEl.click();
            URL.revokeObjectURL(url);
            showToast("Results CSV exported!");
        });
    }

    // =========================================================================
    // Notices & Published Official Test Results Manager (Supabase: ntc-<id>)
    // =========================================================================
    let adminNotices = [];
    const noticeForm = document.getElementById("notice-form");
    const noticeDateInput = document.getElementById("notice-date");
    const noticeResultText = document.getElementById("notice-result-text");
    const noticeParsePreview = document.getElementById("notice-parse-preview");
    const noticeAttFile = document.getElementById("notice-att-file");
    const noticeAttUrl = document.getElementById("notice-att-url");
    const noticeAttType = document.getElementById("notice-att-type");
    const noticeAttName = document.getElementById("notice-att-name");
    const noticeAttStatus = document.getElementById("notice-att-status");
    const noticeCancelEditBtn = document.getElementById("notice-cancel-edit-btn");

    if (noticeDateInput && !noticeDateInput.value) {
        noticeDateInput.value = new Date().toISOString().slice(0, 10);
    }

    function updateNoticeResultPreview() {
        if (!noticeParsePreview || !noticeResultText || !window.DJCCData || !window.DJCCData.parsePublishedResultsText) return;
        const raw = noticeResultText.value.trim();
        if (!raw) {
            noticeParsePreview.innerHTML = `<span style="color:#64748b;">Tip: CSV/Excel se copy karke paste karein ya upar diye <strong>Sample</strong> button par click karein. PDF/DOC ke saath ya bina PDF ke bhi kaam karta hai!</span>`;
            return;
        }
        const dm = (document.getElementById("notice-display-mode") || {}).value || "obj-subj";
        const objMax = Number((document.getElementById("notice-obj-max") || {}).value || 0);
        const subjMax = Number((document.getElementById("notice-subj-max") || {}).value || 0);
        const objPassRaw = (document.getElementById("notice-obj-pass") || {}).value;
        const subjPassRaw = (document.getElementById("notice-subj-pass") || {}).value;
        const objPass = objPassRaw !== undefined && objPassRaw !== "" ? Number(objPassRaw) : null;
        const subjPass = subjPassRaw !== undefined && subjPassRaw !== "" ? Number(subjPassRaw) : null;
        const parsed = window.DJCCData.parsePublishedResultsText(raw, {
            className: (document.getElementById("notice-class-label") || {}).value || "",
            defaultSubject: (document.getElementById("notice-default-subj") || {}).value || "Total Marks",
            defaultMaxMarks: Number((document.getElementById("notice-default-max") || {}).value || 80),
            passingPercent: Number((document.getElementById("notice-pass-pct") || {}).value || 33),
            displayMode: dm,
            objMax: objMax,
            subjMax: subjMax,
            objPass: objPass,
            subjPass: subjPass
        });
        if (!parsed.totalStudents) {
            noticeParsePreview.innerHTML = `<span style="color:#b91c1c;"><i class="fas fa-circle-exclamation"></i> कोई वैध छात्र रिकॉर्ड नहीं मिला। कृपया Format देखें (Roll, Name, Objective, Subjective...)</span>`;
            return;
        }
        if (dm === "obj-subj") {
            const totalMaxShown = (objMax > 0 && subjMax > 0) ? (objMax + subjMax) : (parsed.students[0] ? parsed.students[0].totalMax : 80);
            const top = parsed.topper ? ` • Top Score: <strong>${esc(parsed.topper.name)} (${parsed.topper.totalObtained}/${totalMaxShown})</strong>` : "";
            const sampleRows = parsed.students.slice(0, 5).map(s => {
                const oTxt = s.objective !== null && s.objective !== undefined ? (objMax > 0 ? `${s.objective}/${objMax}` : s.objective) : "—";
                const sbTxt = s.subjective !== null && s.subjective !== undefined ? (subjMax > 0 ? `${s.subjective}/${subjMax}` : s.subjective) : "—";
                const fTxt = (s.hasObjSubj && s.objective !== null && s.subjective !== null) ? `${s.objective}+${s.subjective}=${s.totalObtained}` : s.totalObtained;
                return `<tr><td>#${s.rank}</td><td>${esc(s.name)}</td><td>${oTxt}</td><td>${sbTxt}</td><td><strong>${fTxt}</strong></td><td><strong>${s.totalObtained}/${totalMaxShown}</strong></td></tr>`;
            }).join("");
            noticeParsePreview.innerHTML = `
                <div style="color:#166534;font-weight:700;margin-bottom:6px;">
                    <i class="fas fa-circle-check"></i> Parsed: ${parsed.totalStudents} Students • Obj: ${objMax || "-"} + Subj: ${subjMax || "-"} = Total: ${totalMaxShown}${top}
                </div>
                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;font-size:0.78rem;background:#fff;border:1px solid #cbd5e1;">
                        <thead><tr style="background:#e2e8f0;"><th>Rank</th><th>Name</th><th>Objective</th><th>Subjective</th><th>Breakdown</th><th>Total</th></tr></thead>
                        <tbody>${sampleRows}</tbody>
                    </table>
                </div>
            `;
            return;
        }
        const top = parsed.topper ? ` • Topper: <strong>${esc(parsed.topper.name)} (${parsed.topper.percent}%)</strong>` : "";
        const sampleRows = parsed.students.slice(0, 3).map(s =>
            `<tr><td>#${s.rank}</td><td>${esc(s.roll)}</td><td>${esc(s.name)}</td><td>${s.totalObtained}/${s.totalMax}</td><td>${s.percent}%</td><td>${s.grade}</td></tr>`
        ).join("");
        noticeParsePreview.innerHTML = `
            <div style="color:#166534;font-weight:700;margin-bottom:6px;">
                <i class="fas fa-circle-check"></i> Parsed: ${parsed.totalStudents} Students • ${parsed.subjects.length} Subject(s) • Pass: ${parsed.passRate}%${top}
            </div>
            <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;font-size:0.78rem;background:#fff;border:1px solid #cbd5e1;">
                    <thead><tr style="background:#e2e8f0;"><th>Rank</th><th>Roll</th><th>Name</th><th>Total</th><th>%</th><th>Grade</th></tr></thead>
                    <tbody>${sampleRows}</tbody>
                </table>
            </div>
        `;
    }

    if (noticeResultText) {
        noticeResultText.addEventListener("input", updateNoticeResultPreview);
        ["notice-default-subj", "notice-default-max", "notice-pass-pct", "notice-obj-max", "notice-subj-max", "notice-obj-pass", "notice-subj-pass", "notice-display-mode"].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener("input", updateNoticeResultPreview);
                el.addEventListener("change", updateNoticeResultPreview);
            }
        });
    }

    const sampleObjSubjBtn = document.getElementById("btn-sample-obj-subj");
    if (sampleObjSubjBtn && noticeResultText) {
        sampleObjSubjBtn.addEventListener("click", () => {
            const dm = document.getElementById("notice-display-mode");
            const bt = document.getElementById("notice-by-teacher");
            const titleEl = document.getElementById("notice-title");
            const clsEl = document.getElementById("notice-class-label");
            if (dm) dm.value = "obj-subj";
            if (bt && !bt.value.trim()) bt.value = "By Bhola Sir";
            if (titleEl && !titleEl.value.trim()) titleEl.value = "PHYSICS TEST RESULT";
            if (clsEl && !clsEl.value.trim()) clsEl.value = "10th CLASS";
            noticeResultText.value = [
                "1. Malkit Kumar 39+28=67",
                "2. Ranjan Kumar 39+28=67",
                "3. Irfan 39+23=62",
                "4. Shivani Kumari 40+21=61",
                "5. Riya Kumari 33+24=57",
                "6. Priti Kumari 32+22=54",
                "7. Saniya 33+20=53",
                "8. Gunja Kumari 30+23=53",
                "9. Raushani 31+22=53",
                "10. Gautam 25+26=51",
                "11. Sitaram 36+15=51",
                "12. Nusrat 28+22=50"
            ].join("\n");
            updateNoticeResultPreview();
        });
    }

    const sampleMultiBtn = document.getElementById("btn-sample-multi-res");
    if (sampleMultiBtn && noticeResultText) {
        sampleMultiBtn.addEventListener("click", () => {
            noticeResultText.value = [
                "Roll, Name, Father, Hindi, Maths, Science, SST, English, Remarks",
                "101, राहुल कुमार, रमेश प्रसाद, 88, 95, 91, 86, 84, Excellent",
                "102, प्रिया कुमारी, सुरेश यादव, 92, 90, 94, 89, 88, Outstanding Topper",
                "103, अमित राज, विनोद सिंह, 74, 68, 79, 71, 66, Good Effort"
            ].join("\n");
            updateNoticeResultPreview();
        });
    }

    const sampleSingleBtn = document.getElementById("btn-sample-single-res");
    if (sampleSingleBtn && noticeResultText) {
        sampleSingleBtn.addEventListener("click", () => {
            noticeResultText.value = [
                "101 | राहुल कुमार | पिता: रमेश प्रसाद | 92 | 100 | Excellent",
                "102 | प्रिया कुमारी | पिता: सुरेश यादव | 96 | 100 | Topper",
                "103 | अमित राज | पिता: विनोद सिंह | 78 | 100 | Good"
            ].join("\n");
            updateNoticeResultPreview();
        });
    }

    if (noticeAttFile) {
        noticeAttFile.addEventListener("change", () => {
            const file = noticeAttFile.files && noticeAttFile.files[0];
            if (!file) return;
            if (file.size > 2 * 1024 * 1024) {
                showToast("File 2MB से बड़ी है! कृपया Google Drive पर अपलोड करके लिंक पेस्ट करें।", true);
                noticeAttFile.value = "";
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                noticeAttUrl.value = String(reader.result || "");
                noticeAttName.value = file.name;
                const isDoc = /\.(docx?|rtf)$/i.test(file.name);
                if (noticeAttType) noticeAttType.value = isDoc ? "doc" : "pdf";
                if (noticeAttStatus) noticeAttStatus.textContent = `Ready: ${file.name} (${Math.round(file.size / 1024)} KB)`;
            };
            reader.readAsDataURL(file);
        });
    }

    const noticeAttClearBtn = document.getElementById("notice-att-clear");
    if (noticeAttClearBtn) {
        noticeAttClearBtn.addEventListener("click", () => {
            if (noticeAttFile) noticeAttFile.value = "";
            if (noticeAttUrl) noticeAttUrl.value = "";
            if (noticeAttName) noticeAttName.value = "";
            if (noticeAttStatus) noticeAttStatus.textContent = "";
        });
    }

    function resetNoticeForm() {
        if (!noticeForm) return;
        noticeForm.reset();
        document.getElementById("notice-edit-id").value = "";
        document.getElementById("notice-form-heading").innerHTML = `<i class="fas fa-bullhorn text-primary"></i> नया नोटिस / टेस्ट रिजल्ट प्रकाशित करें`;
        document.getElementById("notice-submit-label").textContent = "Publish Notice / Result";
        if (noticeCancelEditBtn) noticeCancelEditBtn.style.display = "none";
        if (noticeDateInput) noticeDateInput.value = new Date().toISOString().slice(0, 10);
        if (noticeAttName) noticeAttName.value = "";
        if (noticeAttStatus) noticeAttStatus.textContent = "";
        updateNoticeResultPreview();
    }

    if (noticeCancelEditBtn) noticeCancelEditBtn.addEventListener("click", resetNoticeForm);
    const noticeResetBtn = document.getElementById("notice-reset-btn");
    if (noticeResetBtn) noticeResetBtn.addEventListener("click", resetNoticeForm);

    function renderNoticesTable() {
        const tbody = document.getElementById("notices-list-tbody");
        const countEl = document.getElementById("notices-count-label");
        if (!tbody) return;
        const fCat = (document.getElementById("filter-notices-cat") || {}).value || "all";
        const fSearch = ((document.getElementById("filter-notices-search") || {}).value || "").trim().toLowerCase();

        const filtered = adminNotices.filter(n => {
            if (fCat !== "all" && (n.category || "notice") !== fCat) return false;
            if (fSearch) {
                const hay = `${n.title || ""} ${n.description || ""} ${n.classLabel || ""}`.toLowerCase();
                if (!hay.includes(fSearch)) return false;
            }
            return true;
        });

        if (countEl) countEl.textContent = filtered.length;
        const catMap = (window.DJCCData && window.DJCCData.NOTICE_CAT_LABELS) || {};
        tbody.innerHTML = filtered.length ? filtered.map(n => {
            const cat = n.category || "notice";
            const stuCount = (n.resultData && Array.isArray(n.resultData.students)) ? n.resultData.students.length : 0;
            const hasFile = Boolean(n.attachmentUrl);
            const isDraft = (n.status || "published") === "draft";
            return `
                <tr>
                    <td>
                        <strong>${esc(n.title)}</strong><br>
                        <span class="tag ${cat === "result" ? "tag-pass" : "tag-cat"}">${esc(catMap[cat] || cat)}</span>
                        <span class="tag ${isDraft ? "tag-draft" : "tag-live"}">${isDraft ? "DRAFT" : "LIVE"}</span>
                        ${n.pinned ? `<span class="tag" style="background:#fef3c7;color:#92400e;">PINNED</span>` : ""}
                    </td>
                    <td>${esc(n.classLabel || "All Classes")}<br><small style="color:#64748b;">${esc(n.date || "")}</small></td>
                    <td>
                        ${stuCount > 0 ? `<span class="tag tag-pass">${stuCount} Students</span>` : `<small style="color:#64748b;">No Roll Table</small>`}
                        ${hasFile ? `<br><span class="tag tag-note">${esc(String(n.attachmentType || "PDF").toUpperCase())} File</span>` : ""}
                    </td>
                    <td>
                        <div class="table-actions">
                            ${(cat === "result" || stuCount > 0 || hasFile) ? `<a href="result.html?id=${encodeURIComponent(n.id)}" target="_blank" class="action-icon-btn" title="Open Live Result Page"><i class="fas fa-up-right-from-square"></i></a>` : ""}
                            <button type="button" class="action-icon-btn edit-notice-btn" data-id="${esc(n.id)}" title="Edit"><i class="fas fa-pen"></i></button>
                            <button type="button" class="action-icon-btn delete delete-notice-btn" data-id="${esc(n.id)}" title="Delete"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("") : `<tr><td colspan="4" style="text-align:center;color:#64748b;padding:20px;">अभी कोई नोटिस या रिजल्ट प्रकाशित नहीं हुआ है।</td></tr>`;

        tbody.querySelectorAll(".edit-notice-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const n = adminNotices.find(x => x.id === btn.dataset.id);
                if (!n) return;
                document.getElementById("notice-edit-id").value = n.id;
                document.getElementById("notice-category").value = n.category || "notice";
                document.getElementById("notice-date").value = n.date || new Date().toISOString().slice(0, 10);
                document.getElementById("notice-class-label").value = n.classLabel || "";
                document.getElementById("notice-status").value = n.status || "published";
                document.getElementById("notice-title").value = n.title || "";
                document.getElementById("notice-external-url").value = n.externalUrl || "";
                document.getElementById("notice-description").value = n.description || "";
                document.getElementById("notice-pinned").checked = Boolean(n.pinned);
                document.getElementById("notice-default-subj").value = n.defaultSubject || "Total Marks";
                document.getElementById("notice-default-max").value = n.defaultMaxMarks || 100;
                document.getElementById("notice-pass-pct").value = n.passingPercent || 33;
                const dmEl = document.getElementById("notice-display-mode");
                const btEl = document.getElementById("notice-by-teacher");
                if (dmEl) dmEl.value = n.displayMode || "marksheet";
                if (btEl) btEl.value = n.byTeacher || "";
                const omEl = document.getElementById("notice-obj-max");
                const smEl = document.getElementById("notice-subj-max");
                if (omEl) omEl.value = n.objMax || 50;
                if (smEl) smEl.value = n.subjMax || 50;
                const opEl = document.getElementById("notice-obj-pass");
                const spEl = document.getElementById("notice-subj-pass");
                if (opEl) opEl.value = (n.objPass !== undefined && n.objPass !== null && n.objPass !== "") ? n.objPass : "";
                if (spEl) spEl.value = (n.subjPass !== undefined && n.subjPass !== null && n.subjPass !== "") ? n.subjPass : "";
                if (noticeResultText) noticeResultText.value = n.resultText || "";
                if (noticeAttType) noticeAttType.value = n.attachmentType || "pdf";
                if (noticeAttUrl) noticeAttUrl.value = n.attachmentUrl || "";
                if (noticeAttName) noticeAttName.value = n.attachmentName || "";
                if (noticeAttStatus) noticeAttStatus.textContent = n.attachmentUrl ? (`Attached: ${n.attachmentName || n.attachmentType}`) : "";
                updateNoticeResultPreview();
                document.getElementById("notice-form-heading").innerHTML = `<i class="fas fa-pen text-primary"></i> Edit Notice / Result`;
                document.getElementById("notice-submit-label").textContent = "Update Notice / Result";
                if (noticeCancelEditBtn) noticeCancelEditBtn.style.display = "inline-flex";
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        tbody.querySelectorAll(".delete-notice-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                const id = btn.dataset.id;
                const found = adminNotices.find(x => x.id === id);
                if (!found) return;
                const ok = await showDeleteWarning({
                    title: "Notice / Result Delete Warning",
                    message: `क्या आप "${found.title}" को वेबसाइट से हटाना चाहते हैं?`
                });
                if (!ok) return;
                recordTrash({
                    kind: "notice",
                    title: found.title,
                    meta: `${found.category || "notice"} • ${found.date || ""}`,
                    payload: found
                });
                await window.DJCCData.deleteNotice(id);
                adminNotices = adminNotices.filter(x => x.id !== id);
                renderNoticesTable();
                showToast("Notice / Result moved to Restore Bin!");
            });
        });
    }

    async function loadAdminNotices() {
        if (!window.DJCCData || !window.DJCCData.fetchNotices) return;
        adminNotices = await window.DJCCData.fetchNotices({ includeDrafts: true });
        renderNoticesTable();
    }

    if (noticeForm) {
        noticeForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const editId = document.getElementById("notice-edit-id").value;
            const rawText = noticeResultText ? noticeResultText.value.trim() : "";
            const classLabel = document.getElementById("notice-class-label").value.trim();
            const defaultSubject = document.getElementById("notice-default-subj").value.trim() || "Total Marks";
            const defaultMaxMarks = Math.max(1, Number(document.getElementById("notice-default-max").value) || 100);
            const passingPercent = Math.min(100, Math.max(1, Number(document.getElementById("notice-pass-pct").value) || 33));
            const displayMode = (document.getElementById("notice-display-mode") || {}).value || "obj-subj";
            const byTeacher = ((document.getElementById("notice-by-teacher") || {}).value || "").trim();
            const objMax = Math.max(0, Number((document.getElementById("notice-obj-max") || {}).value) || 0);
            const subjMax = Math.max(0, Number((document.getElementById("notice-subj-max") || {}).value) || 0);
            const objPassRaw = (document.getElementById("notice-obj-pass") || {}).value;
            const subjPassRaw = (document.getElementById("notice-subj-pass") || {}).value;
            const objPass = objPassRaw !== undefined && objPassRaw !== "" ? Number(objPassRaw) : null;
            const subjPass = subjPassRaw !== undefined && subjPassRaw !== "" ? Number(subjPassRaw) : null;
            const resultData = rawText
                ? window.DJCCData.parsePublishedResultsText(rawText, { className: classLabel, defaultSubject, defaultMaxMarks, passingPercent, displayMode, objMax, subjMax, objPass, subjPass })
                : null;

            const existing = editId ? adminNotices.find(x => x.id === editId) : null;
            const payload = {
                id: editId || undefined,
                category: document.getElementById("notice-category").value || "notice",
                date: document.getElementById("notice-date").value || new Date().toISOString().slice(0, 10),
                classLabel,
                status: document.getElementById("notice-status").value || "published",
                title: document.getElementById("notice-title").value.trim(),
                externalUrl: document.getElementById("notice-external-url").value.trim(),
                description: document.getElementById("notice-description").value.trim(),
                pinned: document.getElementById("notice-pinned").checked,
                displayMode,
                byTeacher,
                objMax,
                subjMax,
                objPass,
                subjPass,
                defaultSubject,
                defaultMaxMarks,
                passingPercent,
                resultText: rawText,
                resultData,
                attachmentType: noticeAttType ? noticeAttType.value : "pdf",
                attachmentUrl: noticeAttUrl ? noticeAttUrl.value.trim() : "",
                attachmentName: noticeAttName ? noticeAttName.value.trim() : "",
                createdAt: existing ? existing.createdAt : undefined
            };

            const submitBtn = noticeForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;
            try {
                const saved = await window.DJCCData.saveNotice(payload);
                showToast(saved.cloudSaved
                    ? (editId ? "Notice / Result updated & synced to Cloud!" : "Published live to Cloud & Website!")
                    : "Saved locally (offline mode).");
                resetNoticeForm();
                await loadAdminNotices();
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    const filterNoticesCat = document.getElementById("filter-notices-cat");
    const filterNoticesSearch = document.getElementById("filter-notices-search");
    const refreshNoticesBtn = document.getElementById("refresh-notices-btn");
    if (filterNoticesCat) filterNoticesCat.addEventListener("change", renderNoticesTable);
    if (filterNoticesSearch) filterNoticesSearch.addEventListener("input", renderNoticesTable);
    if (refreshNoticesBtn) refreshNoticesBtn.addEventListener("click", loadAdminNotices);
    updateNoticeResultPreview();

    // =========================================================================
    // Textbook Note Designer v2 (Logo, 3D Heading, Watermark, Banners, Footer, Fonts, Size, Topic Pics)
    // =========================================================================
    const noteTextArea = document.getElementById("note-content-text");
    const tbInlinePreviewWrap = document.getElementById("tb-inline-preview-wrap");
    const tbInlinePreviewContent = document.getElementById("tb-inline-preview-content");
    const NR = window.DJCCNoteRenderer || null;

    var tbAssets = {
        logoSrc: "images/djcc-logo.jpg",
        watermarkImgSrc: "",
        topBannerSrc: "",
        bottomBannerSrc: "",
        footerPicSrc: ""
    };

    const tbId = (id) => document.getElementById(id);

    function populateTbSelects() {
        if (!NR) return;
        const fill = (id, arr) => {
            const el = tbId(id);
            if (!el || !Array.isArray(arr)) return;
            el.innerHTML = arr.map(o => `<option value="${esc(o.id)}">${esc(o.label)}</option>`).join("");
        };
        fill("note-meta-heading-style", NR.HEADING_STYLES);
        fill("note-meta-font", NR.FONT_OPTIONS);
        fill("note-meta-size", NR.SIZE_OPTIONS);
    }

    function setTbThumb(id, src, emptyTxt) {
        const box = tbId(id);
        if (!box) return;
        const s = String(src || "").trim();
        box.innerHTML = s ? `<img src="${esc(s)}" alt="">` : esc(emptyTxt || "None");
    }

    function renderTbMediaChips() {
        const wrap = tbId("tb-media-chips");
        if (!wrap) return;
        if (!tbMediaImages.length) { wrap.innerHTML = ""; return; }
        const layMap = { below: "नीचे", right: "दाएँ बगल", left: "बाएँ बगल" };
        wrap.innerHTML = tbMediaImages.map(m => `
            <div class="tb-media-chip">
                <img src="${esc(m.src)}" alt="">
                <div style="display:flex;flex-direction:column;max-width:140px;">
                    <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(m.caption || m.id)}</strong>
                    <small style="color:#0369a1;">${esc(layMap[m.layout] || "नीचे")} • ${esc(m.id)}</small>
                </div>
                <button type="button" class="btn btn-outline btn-sm tb-chip-add" data-id="${esc(m.id)}" style="padding:2px 6px;">+</button>
                <button type="button" class="btn btn-danger btn-sm tb-chip-del" data-id="${esc(m.id)}" style="padding:2px 6px;">&times;</button>
            </div>
        `).join("");
        wrap.querySelectorAll(".tb-chip-add").forEach(btn => {
            btn.addEventListener("click", () => {
                const m = tbMediaImages.find(x => x.id === btn.dataset.id);
                if (!m || !noteTextArea) return;
                const tok = `\n[[IMG:${m.id}|${m.layout || "below"}|${m.caption || ""}]]\n`;
                const s = noteTextArea.selectionStart || noteTextArea.value.length;
                noteTextArea.value = noteTextArea.value.slice(0, s) + tok + noteTextArea.value.slice(s);
                noteTextArea.focus();
                if (tbInlinePreviewWrap && tbInlinePreviewWrap.style.display === "block") refreshInlineTextbookPreview();
            });
        });
        wrap.querySelectorAll(".tb-chip-del").forEach(btn => {
            btn.addEventListener("click", () => {
                const rid = btn.dataset.id;
                tbMediaImages = tbMediaImages.filter(x => x.id !== rid);
                if (noteTextArea) {
                    const re = new RegExp(`\\n?\\[\\[IMG:${rid.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\|[^\\]]*)?\\]\\]\\n?`, "gi");
                    noteTextArea.value = noteTextArea.value.replace(re, "\n");
                }
                renderTbMediaChips();
                if (tbInlinePreviewWrap && tbInlinePreviewWrap.style.display === "block") refreshInlineTextbookPreview();
            });
        });
    }

    function applyTbMetaAndMedia(metaObj, mediaArr) {
        if (!NR) return;
        const m = NR.mergeMeta(data.noteBranding, metaObj);
        if (tbId("note-meta-institute")) tbId("note-meta-institute").value = m.instituteName || "दिव्य ज्योति कोचिंग सेंटर";
        if (tbId("note-meta-subject")) tbId("note-meta-subject").value = (metaObj && metaObj.subjectLabel) || "";
        if (tbId("note-meta-class")) tbId("note-meta-class").value = (metaObj && metaObj.classLabel) || "";
        if (tbId("note-meta-chapter")) tbId("note-meta-chapter").value = (metaObj && metaObj.chapterNo) || "01";
        if (tbId("note-meta-columns")) tbId("note-meta-columns").value = String(Number(m.columns) === 1 ? 1 : 2);
        if (tbId("note-meta-heading-style")) tbId("note-meta-heading-style").value = m.headingStyle || "3d-gold";
        if (tbId("note-meta-font")) tbId("note-meta-font").value = m.fontFamily || "noto";
        if (tbId("note-meta-size")) tbId("note-meta-size").value = m.textSize || "sm";
        if (tbId("note-meta-watermark")) tbId("note-meta-watermark").checked = (m.showWatermark !== false);
        if (tbId("note-meta-show-logo")) tbId("note-meta-show-logo").checked = (m.showLogo !== false);
        if (tbId("tb-wm-text")) tbId("tb-wm-text").value = m.watermarkText || "";
        if (tbId("tb-wm-use-logo")) tbId("tb-wm-use-logo").checked = (m.watermarkUseLogo !== false);
        if (tbId("tb-wm-angle")) tbId("tb-wm-angle").value = String(m.watermarkAngle != null ? m.watermarkAngle : -28);
        if (tbId("tb-wm-opacity")) tbId("tb-wm-opacity").value = String(m.watermarkOpacity != null ? m.watermarkOpacity : 0.09);
        if (tbId("tb-wm-op-val")) tbId("tb-wm-op-val").textContent = `${Math.round((m.watermarkOpacity || 0.09) * 100)}%`;
        if (tbId("tb-footer-link")) tbId("tb-footer-link").value = m.footerLink || "";
        if (tbId("tb-footer-contact")) tbId("tb-footer-contact").value = m.footerContact || "";

        tbAssets.logoSrc = m.logoSrc || "";
        tbAssets.watermarkImgSrc = m.watermarkImgSrc || "";
        tbAssets.topBannerSrc = m.topBannerSrc || "";
        tbAssets.bottomBannerSrc = m.bottomBannerSrc || "";
        tbAssets.footerPicSrc = m.footerPicSrc || "";

        if (tbId("tb-logo-url")) tbId("tb-logo-url").value = /^data:/i.test(tbAssets.logoSrc) ? "" : tbAssets.logoSrc;
        if (tbId("tb-top-banner-url")) tbId("tb-top-banner-url").value = /^data:/i.test(tbAssets.topBannerSrc) ? "" : tbAssets.topBannerSrc;
        if (tbId("tb-bottom-banner-url")) tbId("tb-bottom-banner-url").value = /^data:/i.test(tbAssets.bottomBannerSrc) ? "" : tbAssets.bottomBannerSrc;

        setTbThumb("tb-logo-thumb", tbAssets.logoSrc, "Logo");
        setTbThumb("tb-top-banner-thumb", tbAssets.topBannerSrc, "None");
        setTbThumb("tb-bottom-banner-thumb", tbAssets.bottomBannerSrc, "None");
        setTbThumb("tb-footer-pic-thumb", tbAssets.footerPicSrc, "No Pic");

        tbMediaImages = Array.isArray(mediaArr) ? mediaArr.slice() : [];
        renderTbMediaChips();
    }

    function collectTbMeta() {
        return {
            instituteName: tbId("note-meta-institute") ? (tbId("note-meta-institute").value.trim() || "दिव्य ज्योति कोचिंग सेंटर") : "दिव्य ज्योति कोचिंग सेंटर",
            subjectLabel: tbId("note-meta-subject") ? tbId("note-meta-subject").value.trim() : "",
            classLabel: tbId("note-meta-class") ? tbId("note-meta-class").value.trim() : "",
            chapterNo: tbId("note-meta-chapter") ? (tbId("note-meta-chapter").value.trim() || "01") : "01",
            chapterTitle: tbId("note-title") ? tbId("note-title").value.trim() : "",
            columns: (tbId("note-meta-columns") && Number(tbId("note-meta-columns").value) === 1) ? 1 : 2,
            headingStyle: tbId("note-meta-heading-style") ? tbId("note-meta-heading-style").value : "3d-gold",
            fontFamily: tbId("note-meta-font") ? tbId("note-meta-font").value : "noto",
            textSize: tbId("note-meta-size") ? tbId("note-meta-size").value : "sm",
            showLogo: tbId("note-meta-show-logo") ? tbId("note-meta-show-logo").checked : true,
            logoSrc: tbAssets.logoSrc || "",
            showWatermark: tbId("note-meta-watermark") ? tbId("note-meta-watermark").checked : true,
            watermarkText: tbId("tb-wm-text") ? tbId("tb-wm-text").value.trim() : "",
            watermarkUseLogo: tbId("tb-wm-use-logo") ? tbId("tb-wm-use-logo").checked : true,
            watermarkImgSrc: tbAssets.watermarkImgSrc || "",
            watermarkOpacity: tbId("tb-wm-opacity") ? Number(tbId("tb-wm-opacity").value) : 0.09,
            watermarkAngle: tbId("tb-wm-angle") ? Number(tbId("tb-wm-angle").value) : -28,
            topBannerSrc: tbAssets.topBannerSrc || "",
            bottomBannerSrc: tbAssets.bottomBannerSrc || "",
            footerLink: tbId("tb-footer-link") ? tbId("tb-footer-link").value.trim() : "",
            footerContact: tbId("tb-footer-contact") ? tbId("tb-footer-contact").value.trim() : "",
            footerPicSrc: tbAssets.footerPicSrc || ""
        };
    }

    function bindTbAsset(cfg) {
        const fEl = tbId(cfg.fileId);
        const uEl = cfg.urlId ? tbId(cfg.urlId) : null;
        const cEl = cfg.clearId ? tbId(cfg.clearId) : null;
        if (fEl && NR && NR.compressImageFile) {
            fEl.addEventListener("change", async () => {
                const file = fEl.files && fEl.files[0];
                if (!file) return;
                try {
                    const res = await NR.compressImageFile(file, {
                        maxWidth: cfg.maxW, maxHeight: cfg.maxH, quality: cfg.q, keepPng: Boolean(cfg.png)
                    });
                    tbAssets[cfg.key] = res.dataUrl;
                    if (uEl) uEl.value = "";
                    if (cfg.thumbId) setTbThumb(cfg.thumbId, res.dataUrl, cfg.empty);
                    if (tbInlinePreviewWrap && tbInlinePreviewWrap.style.display === "block") refreshInlineTextbookPreview();
                    showToast(`${cfg.label} ready (${res.approxKb} KB)!`);
                } catch (err) {
                    showToast("Invalid image file.", true);
                } finally {
                    fEl.value = "";
                }
            });
        }
        if (uEl) {
            uEl.addEventListener("input", () => {
                tbAssets[cfg.key] = uEl.value.trim();
                if (cfg.thumbId) setTbThumb(cfg.thumbId, tbAssets[cfg.key], cfg.empty);
                if (tbInlinePreviewWrap && tbInlinePreviewWrap.style.display === "block") refreshInlineTextbookPreview();
            });
        }
        if (cEl) {
            cEl.addEventListener("click", () => {
                tbAssets[cfg.key] = "";
                if (uEl) uEl.value = "";
                if (fEl) fEl.value = "";
                if (cfg.thumbId) setTbThumb(cfg.thumbId, "", cfg.empty);
                if (tbInlinePreviewWrap && tbInlinePreviewWrap.style.display === "block") refreshInlineTextbookPreview();
            });
        }
    }

    function buildDraftNoteForPreview() {
        const cls = window.DJCCData.findClass(data, document.getElementById("note-class").value);
        const subj = window.DJCCData.findSubject(data, document.getElementById("note-class").value, document.getElementById("note-subject").value);
        const brId = document.getElementById("note-branch").value || "";
        const br = brId ? window.DJCCData.findBranch(data, document.getElementById("note-class").value, document.getElementById("note-subject").value, brId) : null;
        const m = collectTbMeta();
        if (!m.subjectLabel) m.subjectLabel = br ? br.name : (subj ? subj.name : "Notes");
        if (!m.classLabel) m.classLabel = cls ? `Class - ${cls.id}th` : "Class - 10th";
        if (!m.chapterTitle) m.chapterTitle = "अध्याय का शीर्षक";
        return {
            title: m.chapterTitle,
            contentText: noteTextArea ? noteTextArea.value : "",
            meta: m,
            mediaImages: tbMediaImages.slice()
        };
    }

    function refreshInlineTextbookPreview() {
        if (!NR || !tbInlinePreviewContent) return;
        tbInlinePreviewContent.innerHTML = NR.buildTextbookHtml(buildDraftNoteForPreview(), data.noteBranding);
    }

    populateTbSelects();
    applyTbMetaAndMedia(null, []);

    bindTbAsset({ fileId: "tb-logo-file", urlId: "tb-logo-url", clearId: "tb-logo-clear", thumbId: "tb-logo-thumb", key: "logoSrc", empty: "Logo", label: "Logo", maxW: 220, maxH: 220, q: 0.82, png: true });
    bindTbAsset({ fileId: "tb-wm-file", clearId: "tb-wm-clear", key: "watermarkImgSrc", label: "Watermark Image", maxW: 320, maxH: 320, q: 0.72, png: true });
    bindTbAsset({ fileId: "tb-top-banner-file", urlId: "tb-top-banner-url", clearId: "tb-top-banner-clear", thumbId: "tb-top-banner-thumb", key: "topBannerSrc", empty: "None", label: "Top Banner", maxW: 960, maxH: 340, q: 0.74 });
    bindTbAsset({ fileId: "tb-bottom-banner-file", urlId: "tb-bottom-banner-url", clearId: "tb-bottom-banner-clear", thumbId: "tb-bottom-banner-thumb", key: "bottomBannerSrc", empty: "None", label: "Bottom Banner", maxW: 960, maxH: 340, q: 0.74 });
    bindTbAsset({ fileId: "tb-footer-pic-file", clearId: "tb-footer-pic-clear", thumbId: "tb-footer-pic-thumb", key: "footerPicSrc", empty: "No Pic", label: "Footer Pic", maxW: 180, maxH: 180, q: 0.78, png: true });

    if (tbId("tb-wm-opacity")) {
        tbId("tb-wm-opacity").addEventListener("input", () => {
            if (tbId("tb-wm-op-val")) tbId("tb-wm-op-val").textContent = `${Math.round(Number(tbId("tb-wm-opacity").value) * 100)}%`;
            if (tbInlinePreviewWrap && tbInlinePreviewWrap.style.display === "block") refreshInlineTextbookPreview();
        });
    }

    if (tbId("tb-insert-img-btn")) {
        tbId("tb-insert-img-btn").addEventListener("click", async () => {
            const fEl = tbId("tb-topic-img-file");
            const uEl = tbId("tb-topic-img-url");
            const cEl = tbId("tb-topic-img-caption");
            const lEl = tbId("tb-topic-img-layout");
            const layout = lEl ? lEl.value : "below";
            const caption = cEl ? cEl.value.trim() : "";
            let src = "";
            if (fEl && fEl.files && fEl.files[0] && NR && NR.compressImageFile) {
                try {
                    const comp = await NR.compressImageFile(fEl.files[0], { maxWidth: 640, maxHeight: 640, quality: 0.72 });
                    src = comp.dataUrl;
                    showToast(`Topic pic compressed (${comp.approxKb} KB) & inserted!`);
                } catch (err) {
                    showToast("Invalid image file.", true);
                    return;
                }
            } else if (uEl && uEl.value.trim()) {
                src = uEl.value.trim();
            } else {
                showToast("कृपया पहले Topic image चुनें या URL डालें।", true);
                return;
            }
            const imgId = `img${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 4)}`;
            tbMediaImages.push({ id: imgId, src, caption, layout });
            renderTbMediaChips();
            const tok = `\n[[IMG:${imgId}|${layout}|${caption}]]\n`;
            if (noteTextArea) {
                const start = noteTextArea.selectionStart || noteTextArea.value.length;
                noteTextArea.value = noteTextArea.value.slice(0, start) + tok + noteTextArea.value.slice(start);
                noteTextArea.focus();
            }
            if (fEl) fEl.value = "";
            if (uEl) uEl.value = "";
            if (cEl) cEl.value = "";
            if (tbInlinePreviewWrap && tbInlinePreviewWrap.style.display === "block") refreshInlineTextbookPreview();
        });
    }

    if (tbId("tb-save-default-branding-btn")) {
        tbId("tb-save-default-branding-btn").addEventListener("click", () => {
            data.noteBranding = collectTbMeta();
            if (persist()) {
                showToast("Default Branding saved for all future Notes!");
            }
        });
    }

    const tbLivePreviewBtn = document.getElementById("tb-live-preview-btn");
    if (tbLivePreviewBtn) {
        tbLivePreviewBtn.addEventListener("click", () => {
            tbInlinePreviewWrap.style.display = "block";
            refreshInlineTextbookPreview();
            tbInlinePreviewWrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
    }

    const tbClosePreviewBtn = document.getElementById("tb-close-preview-btn");
    if (tbClosePreviewBtn) {
        tbClosePreviewBtn.addEventListener("click", () => {
            tbInlinePreviewWrap.style.display = "none";
        });
    }

    const tbLoadSampleBtn = document.getElementById("tb-load-sample-btn");
    if (tbLoadSampleBtn) {
        tbLoadSampleBtn.addEventListener("click", () => {
            if (NR) {
                if (!document.getElementById("note-title").value.trim()) {
                    document.getElementById("note-title").value = "यूरोप में राष्ट्रवाद";
                }
                if (!document.getElementById("note-meta-subject").value.trim()) {
                    document.getElementById("note-meta-subject").value = "History";
                }
                if (!document.getElementById("note-meta-class").value.trim()) {
                    document.getElementById("note-meta-class").value = "Class - 10th";
                }
                noteTextArea.value = NR.SAMPLE_CHAPTER_TEXT;
                tbInlinePreviewWrap.style.display = "block";
                refreshInlineTextbookPreview();
                showToast("Sample textbook chapter loaded!");
            }
        });
    }

    const TB_SNIPPETS = {
        heading: "\n# नया शीर्षक (Heading) :-\n",
        bullet: "- मुख्य शब्द :- विवरण यहाँ लिखें।\n",
        star: "\n★ प्रमुख निर्णय :\nयहाँ महत्वपूर्ण जानकारी लिखें।\n",
        quote: '> नोट :- "महत्वपूर्ण कथन यहाँ लिखें।"\n',
        table: "\n| शीर्षक 1 | शीर्षक 2 | विशेषता |\n| --- | --- | --- |\n| मान 1 | मान 2 | विवरण |\n",
        pyq: "\nभाग 2 :- महत्वपूर्ण वस्तुनिष्ठ प्रश्न (PYQ • VVI)\nयहाँ प्रश्न लिखें? [2024]\nउत्तर:- सही उत्तर\n",
        page: "\n\n---page---\n\n"
    };

    document.querySelectorAll("#tb-toolbar .tb-tool-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const snippet = TB_SNIPPETS[btn.dataset.insert] || "";
            const start = noteTextArea.selectionStart || noteTextArea.value.length;
            const end = noteTextArea.selectionEnd || start;
            noteTextArea.value = noteTextArea.value.slice(0, start) + snippet + noteTextArea.value.slice(end);
            noteTextArea.focus();
            if (tbInlinePreviewWrap.style.display === "block") refreshInlineTextbookPreview();
        });
    });

    [noteTextArea, tbId("note-title"), tbId("note-meta-institute"),
        tbId("note-meta-subject"), tbId("note-meta-class"),
        tbId("note-meta-chapter"), tbId("note-meta-columns"),
        tbId("note-meta-heading-style"), tbId("note-meta-font"),
        tbId("note-meta-size"), tbId("note-meta-watermark"),
        tbId("note-meta-show-logo"), tbId("tb-wm-text"),
        tbId("tb-wm-use-logo"), tbId("tb-wm-angle"),
        tbId("tb-footer-link"), tbId("tb-footer-contact")].forEach(el => {
        if (!el) return;
        const ev = (el.tagName === "SELECT" || el.type === "checkbox") ? "change" : "input";
        el.addEventListener(ev, () => {
            if (tbInlinePreviewWrap && tbInlinePreviewWrap.style.display === "block") refreshInlineTextbookPreview();
        });
    });

    // Auto-login ONLY after all variables, helpers, and listeners are initialized
    if (safeSessionGet(SESSION_KEY) === "1") {
        showApp();
    }
});
