// Job Seeker Hub (#3-10, #46-54, #94-95, #101, #107): Profile, Skills, Edu, Exp, Resume Upload & Builder, Applications, Alerts, Messages, Personality, Progress
window.SkillMatchSeeker = (function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));

  function computeCompletion(profile) {
    const checks = [
      { label: "Full Name & Email", done: !!(profile.fullName && profile.email), pts: 15 },
      { label: "Professional Summary", done: (profile.summary || "").length > 30, pts: 10 },
      { label: "Target Role & City", done: !!(profile.targetRole && profile.city), pts: 10 },
      { label: "At least 4 Skills", done: (profile.skills || []).length >= 4, pts: 20 },
      { label: "Education Details", done: (profile.education || []).length > 0, pts: 15 },
      { label: "Work Experience / Projects", done: (profile.experience || []).length > 0 || profile.expYears === 0, pts: 10 },
      { label: "Resume Uploaded / Saved", done: !!(profile.resume && profile.resume.rawText && profile.resume.rawText.length > 40), pts: 10 },
      { label: "Career Preferences Set", done: !!(profile.preferences && profile.preferences.workMode && profile.preferences.salaryMin), pts: 10 }
    ];
    const score = checks.reduce((sum, c) => sum + (c.done ? c.pts : 0), 0);
    return { score, checks };
  }

  function render(container, queryObj) {
    const st = window.SkillMatchStore.getState();
    const prof = st.seekerProfile;
    const comp = computeCompletion(prof);
    const activeTab = queryObj.tab || "profile";
    const cands = window.SKILLMATCH_CANDIDATES || [];

    container.innerHTML = `
      <div class="sm-sub-hero" style="background-image:url('assets/img/hero/about.jpg')">
        <div class="container">
          <div class="d-flex flex-wrap justify-content-between align-items-center" style="gap:12px;">
            <div>
              <h2>Job Seeker Career Hub</h2>
              <p>${esc(prof.fullName)} (${esc(prof.linkedCandidateId || "Custom Profile")}) &bull; ${esc(prof.targetRole)} in ${esc(prof.city)}</p>
            </div>
            <div style="background:rgba(255,255,255,0.14);padding:10px 18px;border-radius:8px;color:#fff;">
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.6px;">Profile Completion Score</div>
              <div style="font-size:24px;font-weight:800;">${comp.score}%</div>
            </div>
          </div>
        </div>
      </div>

      <div class="container py-5">
        <!-- Quick Switch to ANY of the 1,000 PDF Candidates -->
        <div class="sm-alert-banner">
          <div>
            <strong><i class="fas fa-users text-danger"></i> Test Matchmaking as Any of the 1,000 Dataset Candidates:</strong>
            <span style="font-size:13px;color:var(--sm-muted);">Pick any synthetic profile (CAND-0001 to CAND-1000) to dynamically recalculate all AI job scores.</span>
          </div>
          <div class="d-flex align-items-center" style="gap:8px;">
            <select id="seeker-cand-picker" class="sm-select" style="width:290px;">
              ${cands.map(c => `<option value="${c.id}" ${c.id === prof.linkedCandidateId ? "selected" : ""}>${c.id} — ${esc(c.name)} (${esc(c.role)}, ${esc(c.city)})</option>`).join("")}
            </select>
            <input type="text" id="seeker-cand-id-jump" class="sm-input" style="width:120px;" placeholder="CAND-0500">
            <button type="button" id="seeker-cand-load-btn" class="sm-btn-primary sm-btn-sm">Load Profile</button>
          </div>
        </div>

        <div class="sm-tabs">
          ${[
            ["profile", "fa-user", "Profile & Preferences"],
            ["builder", "fa-file-invoice", "Resume Upload & AI Builder"],
            ["applications", "fa-clipboard-check", `Applications (${st.applications.length})`],
            ["alerts", "fa-bell", `Saved & Alerts (${st.jobAlerts.length})`],
            ["messages", "fa-comments", `Messages (${st.messages.length})`],
            ["growth", "fa-chart-line", "Progress & Optional Personality"]
          ].map(([id, ico, lbl]) => `
            <button type="button" class="sm-tab-btn ${activeTab === id ? "active" : ""}" data-stab="${id}">
              <i class="fas ${ico}"></i> ${lbl}
            </button>
          `).join("")}
        </div>

        <div id="seeker-tab-content"></div>
      </div>
    `;

    document.getElementById("seeker-cand-load-btn").addEventListener("click", () => {
      const typed = document.getElementById("seeker-cand-id-jump").value.trim().toUpperCase();
      const targetId = typed || document.getElementById("seeker-cand-picker").value;
      if (window.SkillMatchStore.loadCandidateAsSeeker(targetId)) {
        window.SkillMatchApp.toast(`Loaded ${targetId} — AI job matches updated!`);
        window.SkillMatchApp.rerender();
      } else {
        window.SkillMatchApp.toast("Candidate ID not found (use CAND-0001 to CAND-1000).");
      }
    });

    container.querySelectorAll("[data-stab]").forEach(btn => {
      btn.addEventListener("click", () => {
        location.hash = "#/seeker?tab=" + btn.dataset.stab;
      });
    });

    const body = document.getElementById("seeker-tab-content");
    if (activeTab === "profile") renderProfileTab(body, st, comp);
    else if (activeTab === "builder") renderBuilderTab(body, st);
    else if (activeTab === "applications") renderApplicationsTab(body, st);
    else if (activeTab === "alerts") renderAlertsTab(body, st);
    else if (activeTab === "messages") renderMessagesTab(body, st);
    else if (activeTab === "growth") renderGrowthTab(body, st);
  }

  function renderProfileTab(body, st, comp) {
    const prof = st.seekerProfile;
    const skillCatalog = window.SkillMatchAI.ALL_SKILLS;
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-8">
          <!-- Basic Profile & Career Preferences (#3, #6) -->
          <div class="sm-card">
            <div class="sm-card-header">
              <h4 class="sm-card-title">Personal Profile &amp; Career Preferences</h4>
              <span class="sm-match-badge sm-match-high">${comp.score}% Complete</span>
            </div>
            <form id="seeker-profile-form">
              <div class="row">
                <div class="col-md-6 form-group"><label>Full Name</label><input type="text" id="sp-name" class="sm-input" value="${esc(prof.fullName)}" required></div>
                <div class="col-md-6 form-group"><label>Email</label><input type="email" id="sp-email" class="sm-input" value="${esc(prof.email)}" required></div>
                <div class="col-md-4 form-group"><label>City</label>
                  <select id="sp-city" class="sm-select">${window.SkillMatchAI.ALL_CITIES.map(c => `<option ${prof.city === c ? "selected" : ""}>${c}</option>`).join("")}</select>
                </div>
                <div class="col-md-5 form-group"><label>Target Role</label>
                  <select id="sp-role" class="sm-select">${window.SkillMatchAI.ALL_ROLES.map(r => `<option ${prof.targetRole === r ? "selected" : ""}>${r}</option>`).join("")}</select>
                </div>
                <div class="col-md-3 form-group"><label>Experience (yrs)</label><input type="number" id="sp-exp" min="0" max="30" class="sm-input" value="${prof.expYears}"></div>
                <div class="col-md-4 form-group"><label>Preferred Work Mode</label>
                  <select id="sp-mode" class="sm-select">${["Remote", "Hybrid", "On-site"].map(m => `<option ${prof.preferences.workMode === m ? "selected" : ""}>${m}</option>`).join("")}</select>
                </div>
                <div class="col-md-4 form-group"><label>Employment Type</label>
                  <select id="sp-emp" class="sm-select">${["Full-time", "Part-time", "Internship", "Contract"].map(e => `<option ${prof.preferences.employment === e ? "selected" : ""}>${e}</option>`).join("")}</select>
                </div>
                <div class="col-md-4 form-group"><label>Availability</label>
                  <select id="sp-avail" class="sm-select">${["Immediately", "Within 2 weeks", "Within 1 month", "Not currently available"].map(a => `<option ${prof.preferences.availability === a ? "selected" : ""}>${a}</option>`).join("")}</select>
                </div>
                <div class="col-md-6 form-group"><label>Expected Min Salary (PKR/mo)</label><input type="number" id="sp-smin" step="5000" class="sm-input" value="${prof.preferences.salaryMin}"></div>
                <div class="col-md-6 form-group"><label>Expected Max Salary (PKR/mo)</label><input type="number" id="sp-smax" step="5000" class="sm-input" value="${prof.preferences.salaryMax}"></div>
                <div class="col-12 form-group"><label>Professional Summary</label><textarea id="sp-summary" class="sm-textarea" rows="3">${esc(prof.summary)}</textarea></div>
              </div>
              <button type="submit" class="sm-btn-primary"><i class="fas fa-save"></i> Save Profile &amp; Recalculate AI Matches</button>
            </form>
          </div>

          <!-- Skills Management (#7) -->
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Skills Management</h4></div>
            <div class="d-flex flex-wrap mb-3" style="gap:6px;">
              ${(prof.skills || []).map((sk, idx) => `
                <span class="sm-skill-pill matched" style="display:inline-flex;align-items:center;gap:6px;">
                  ${esc(sk.name)} <small style="opacity:0.75;">(${esc(sk.level)})</small>
                  <button type="button" class="js-del-skill" data-idx="${idx}" style="border:none;background:none;color:inherit;cursor:pointer;font-weight:700;">&times;</button>
                </span>
              `).join("")}
            </div>
            <div class="row" style="row-gap:8px;">
              <div class="col-md-5">
                <input list="skill-datalist" id="new-skill-name" class="sm-input" placeholder="Add skill (e.g. Python, Figma, SQL)">
                <datalist id="skill-datalist">${skillCatalog.map(s => `<option value="${esc(s)}">`).join("")}</datalist>
              </div>
              <div class="col-md-4">
                <select id="new-skill-level" class="sm-select">
                  <option>Beginner</option><option selected>Intermediate</option><option>Advanced</option><option>Expert</option>
                </select>
              </div>
              <div class="col-md-3">
                <button type="button" id="add-skill-btn" class="sm-btn-primary w-100 justify-content-center"><i class="fas fa-plus"></i> Add Skill</button>
              </div>
            </div>
          </div>

          <!-- Education Details (#8) -->
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Education Details</h4></div>
            ${(prof.education || []).map((ed, i) => `
              <div class="d-flex justify-content-between align-items-center py-2" style="border-bottom:1px solid var(--sm-border);">
                <div><strong>${esc(ed.degree)}</strong> &mdash; ${esc(ed.institution)} <span class="text-muted">(${esc(ed.year)} ${ed.grade ? "• " + esc(ed.grade) : ""})</span></div>
                <button type="button" class="sm-btn-outline sm-btn-sm js-del-edu" data-idx="${i}">Remove</button>
              </div>
            `).join("")}
            <div class="row mt-3" style="row-gap:8px;">
              <div class="col-md-4"><input type="text" id="edu-deg" class="sm-input" placeholder="Degree (e.g. BS CS)"></div>
              <div class="col-md-4"><input type="text" id="edu-inst" class="sm-input" placeholder="Institution (e.g. NUST)"></div>
              <div class="col-md-2"><input type="text" id="edu-yr" class="sm-input" placeholder="Year"></div>
              <div class="col-md-2"><button type="button" id="add-edu-btn" class="sm-btn-outline w-100 justify-content-center">Add</button></div>
            </div>
          </div>

          <!-- Work Experience Management (#9) -->
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Work Experience Management</h4></div>
            ${(prof.experience || []).map((ex, i) => `
              <div class="py-2 d-flex justify-content-between align-items-start" style="border-bottom:1px solid var(--sm-border);gap:10px;">
                <div>
                  <strong>${esc(ex.title)}</strong> at ${esc(ex.company)} <em class="text-muted">(${esc(ex.duration)})</em>
                  <div style="font-size:13px;color:var(--sm-muted);">${esc(ex.highlights)}</div>
                </div>
                <button type="button" class="sm-btn-outline sm-btn-sm js-del-exp" data-idx="${i}">Remove</button>
              </div>
            `).join("") || `<p class="text-muted">No experience entries added yet.</p>`}
            <div class="row mt-3" style="row-gap:8px;">
              <div class="col-md-4"><input type="text" id="exp-title" class="sm-input" placeholder="Role Title"></div>
              <div class="col-md-4"><input type="text" id="exp-co" class="sm-input" placeholder="Company"></div>
              <div class="col-md-4"><input type="text" id="exp-dur" class="sm-input" placeholder="Duration (e.g. 2024-2026)"></div>
              <div class="col-md-9"><input type="text" id="exp-hl" class="sm-input" placeholder="Key quantified achievement"></div>
              <div class="col-md-3"><button type="button" id="add-exp-btn" class="sm-btn-outline w-100 justify-content-center">Add Role</button></div>
            </div>
          </div>
        </div>

        <!-- Right Completion Checklist -->
        <div class="col-lg-4">
          <div class="sm-card">
            <h5 style="font-weight:700;">Profile Completion Breakdown</h5>
            <div class="sm-progress-track my-3"><div class="sm-progress-fill" style="width:${comp.score}%"></div></div>
            ${comp.checks.map(c => `
              <div class="d-flex justify-content-between py-1" style="font-size:13px;">
                <span><i class="fas ${c.done ? "fa-check-circle text-success" : "fa-circle text-muted"}"></i> ${esc(c.label)}</span>
                <strong>+${c.pts}%</strong>
              </div>
            `).join("")}
            <hr>
            <a href="#/jobs" class="sm-btn-primary w-100 justify-content-center mb-2">View Live Job Matches</a>
            <a href="#/ai-studio?tab=resume" class="sm-btn-outline w-100 justify-content-center">Analyze Resume with AI</a>
          </div>
        </div>
      </div>
    `;

    document.getElementById("seeker-profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      prof.fullName = document.getElementById("sp-name").value.trim();
      prof.email = document.getElementById("sp-email").value.trim();
      prof.city = document.getElementById("sp-city").value;
      prof.targetRole = document.getElementById("sp-role").value;
      prof.expYears = Number(document.getElementById("sp-exp").value || 0);
      prof.preferences.workMode = document.getElementById("sp-mode").value;
      prof.preferences.employment = document.getElementById("sp-emp").value;
      prof.preferences.availability = document.getElementById("sp-avail").value;
      prof.preferences.salaryMin = Number(document.getElementById("sp-smin").value || 50000);
      prof.preferences.salaryMax = Number(document.getElementById("sp-smax").value || 150000);
      prof.summary = document.getElementById("sp-summary").value.trim();
      st.currentUser.name = prof.fullName;
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Profile & Career Preferences saved! All AI match percentages updated.");
      window.SkillMatchApp.rerender();
    });

    document.getElementById("add-skill-btn").addEventListener("click", () => {
      const name = window.SkillMatchAI.normSkill(document.getElementById("new-skill-name").value);
      const level = document.getElementById("new-skill-level").value;
      if (!name) return;
      if (!prof.skills.some(s => s.name.toLowerCase() === name.toLowerCase())) {
        prof.skills.push({ name, level });
        window.SkillMatchStore.notify();
        window.SkillMatchApp.rerender();
      }
    });
    body.querySelectorAll(".js-del-skill").forEach(b => b.addEventListener("click", () => {
      prof.skills.splice(Number(b.dataset.idx), 1);
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    }));

    document.getElementById("add-edu-btn").addEventListener("click", () => {
      const degree = document.getElementById("edu-deg").value.trim();
      const institution = document.getElementById("edu-inst").value.trim();
      const year = document.getElementById("edu-yr").value.trim() || "2025";
      if (!degree || !institution) return;
      prof.education.push({ id: window.SkillMatchStore.uid("EDU"), degree, institution, year, grade: "" });
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    });
    body.querySelectorAll(".js-del-edu").forEach(b => b.addEventListener("click", () => {
      prof.education.splice(Number(b.dataset.idx), 1);
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    }));

    document.getElementById("add-exp-btn").addEventListener("click", () => {
      const title = document.getElementById("exp-title").value.trim();
      const company = document.getElementById("exp-co").value.trim();
      const duration = document.getElementById("exp-dur").value.trim() || "1 yr";
      const highlights = document.getElementById("exp-hl").value.trim();
      if (!title || !company) return;
      prof.experience.push({ id: window.SkillMatchStore.uid("EXP"), title, company, duration, highlights });
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    });
    body.querySelectorAll(".js-del-exp").forEach(b => b.addEventListener("click", () => {
      prof.experience.splice(Number(b.dataset.idx), 1);
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    }));
  }

  function renderBuilderTab(body, st) {
    const prof = st.seekerProfile;
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-6">
          <!-- Resume Upload (PDF/DOCX/TXT) & Secure Resume Storage (#4, #107) -->
          <div class="sm-card">
            <div class="sm-card-header">
              <h4 class="sm-card-title"><i class="fas fa-upload text-danger"></i> Resume Upload (PDF / DOCX / TXT)</h4>
              <span class="sm-skill-pill matched"><i class="fas fa-lock"></i> ${esc(prof.resume.visibility)}</span>
            </div>
            <p style="font-size:13px;color:var(--sm-muted);">Client-side extraction parses PDF, DOCX, and TXT directly in your browser without external upload.</p>
            <div class="form-group">
              <input type="file" id="seeker-resume-file" accept=".pdf,.docx,.txt,.md" class="sm-input">
            </div>
            <div class="form-group">
              <label>Storage Visibility Permission (#107 / #111)</label>
              <select id="seeker-resume-vis" class="sm-select">
                ${["Verified Recruiters", "All Logged-in Employers", "Private (Only Me)"].map(v => `<option ${prof.resume.visibility === v ? "selected" : ""}>${v}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label>Stored Resume Content (Editable)</label>
              <textarea id="seeker-resume-raw" class="sm-textarea" rows="8">${esc(prof.resume.rawText)}</textarea>
            </div>
            <div class="d-flex flex-wrap" style="gap:8px;">
              <button type="button" id="btn-save-parse-resume" class="sm-btn-primary"><i class="fas fa-magic"></i> Save &amp; AI Parse into Profile</button>
              <button type="button" id="btn-enhance-summary" class="sm-btn-outline"><i class="fas fa-wand-magic-sparkles"></i> AI Enhance Summary</button>
            </div>
          </div>
        </div>

        <!-- Live ATS AI Resume Builder Preview (#5) -->
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header">
              <h4 class="sm-card-title"><i class="fas fa-file-pdf text-danger"></i> AI Resume Builder Live Preview</h4>
              <div class="d-flex" style="gap:6px;">
                <button type="button" id="btn-print-cv" class="sm-btn-primary sm-btn-sm"><i class="fas fa-print"></i> Print / Save PDF</button>
                <button type="button" id="btn-dl-cv-html" class="sm-btn-outline sm-btn-sm"><i class="fas fa-download"></i> Export HTML</button>
              </div>
            </div>
            <div id="resume-builder-preview" style="border:1px solid var(--sm-border);padding:20px;border-radius:6px;background:#fff;color:#1f2937;font-size:13px;">
              <h3 style="color:#1f2b7b;border-bottom:3px solid #fb246a;padding-bottom:6px;margin-bottom:6px;">${esc(prof.fullName)}</h3>
              <div style="color:#506172;margin-bottom:12px;">${esc(prof.targetRole)} &bull; ${esc(prof.city)} &bull; ${esc(prof.email)}</div>
              <h6 style="color:#1f2b7b;text-transform:uppercase;font-weight:700;">Professional Summary</h6>
              <p>${esc(prof.summary)}</p>
              <h6 style="color:#1f2b7b;text-transform:uppercase;font-weight:700;">Core Skills</h6>
              <p>${(prof.skills || []).map(s => esc(s.name)).join(" &bull; ")}</p>
              <h6 style="color:#1f2b7b;text-transform:uppercase;font-weight:700;">Experience (${prof.expYears} yrs)</h6>
              ${(prof.experience || []).map(e => `<p><strong>${esc(e.title)}</strong> — ${esc(e.company)} (${esc(e.duration)})<br>${esc(e.highlights)}</p>`).join("") || "<p>Academic &amp; Self-Directed Technical Projects</p>"}
              <h6 style="color:#1f2b7b;text-transform:uppercase;font-weight:700;">Education</h6>
              ${(prof.education || []).map(ed => `<p><strong>${esc(ed.degree)}</strong> — ${esc(ed.institution)} (${esc(ed.year)})</p>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("seeker-resume-file").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const text = await window.SkillMatchFiles.parseUploadedFile(f);
      prof.resume.fileName = f.name;
      prof.resume.uploadedAt = window.SkillMatchStore.nowStr().slice(0, 10);
      prof.resume.rawText = text;
      document.getElementById("seeker-resume-raw").value = text;
      window.SkillMatchStore.trackAI("resumeParses", 1);
      window.SkillMatchApp.toast(`Parsed "${f.name}"! Click "Save & AI Parse into Profile" to sync fields.`);
    });

    document.getElementById("btn-save-parse-resume").addEventListener("click", () => {
      const text = document.getElementById("seeker-resume-raw").value;
      prof.resume.rawText = text;
      prof.resume.visibility = document.getElementById("seeker-resume-vis").value;
      const parsed = window.SkillMatchAI.parseResumeText(text);
      window.SkillMatchStore.trackAI("resumeParses", 1);
      if (parsed.skills.length) {
        parsed.skills.forEach(s => {
          if (!prof.skills.some(x => x.name.toLowerCase() === s.toLowerCase())) prof.skills.push({ name: s, level: "Intermediate" });
        });
      }
      if (parsed.city) prof.city = parsed.city;
      if (parsed.targetRole) prof.targetRole = parsed.targetRole;
      if (parsed.expYears > 0) prof.expYears = parsed.expYears;
      if (parsed.certifications.length) prof.certifications = [...new Set([...prof.certifications, ...parsed.certifications])];
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast(`AI Extracted ${parsed.skills.length} skills & synced resume into your profile!`);
      window.SkillMatchApp.rerender();
    });

    document.getElementById("btn-enhance-summary").addEventListener("click", () => {
      const skillsTop = (prof.skills || []).slice(0, 4).map(s => s.name).join(", ");
      prof.summary = `High-impact ${prof.targetRole} with ${prof.expYears} years of verified execution across ${skillsTop || "modern engineering"}. Proven track record delivering measurable efficiency gains (+30% velocity), resilient architectures, and seamless cross-functional stakeholder alignment.`;
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("AI Enhanced your resume summary with strong action verbs & metrics!");
      window.SkillMatchApp.rerender();
    });

    document.getElementById("btn-print-cv").addEventListener("click", () => window.SkillMatchFiles.openPrintResume(prof));
    document.getElementById("btn-dl-cv-html").addEventListener("click", () => {
      const html = window.SkillMatchFiles.buildPrintableResumeHtml(prof);
      window.SkillMatchFiles.downloadBlob(`${prof.fullName.replace(/\s+/g, "_")}_ATS_Resume.html`, html, "text/html");
    });
  }

  function renderApplicationsTab(body, st) {
    const shortlistedApps = st.applications.filter(a => a.status === "Shortlisted" || a.status === "Interview Scheduled");
    const myInterviews = st.interviews.filter(i => i.candidateId === st.seekerProfile.linkedCandidateId || i.candidateName === st.seekerProfile.fullName);

    body.innerHTML = `
      <div class="sm-kpi-grid">
        <div class="sm-kpi-card"><div class="sm-kpi-val">${st.applications.length}</div><div class="sm-kpi-lbl">Total Applications</div></div>
        <div class="sm-kpi-card"><div class="sm-kpi-val">${shortlistedApps.length}</div><div class="sm-kpi-lbl">Shortlisted Jobs</div></div>
        <div class="sm-kpi-card"><div class="sm-kpi-val">${myInterviews.length}</div><div class="sm-kpi-lbl">Interviews Scheduled</div></div>
        <div class="sm-kpi-card"><div class="sm-kpi-val">${st.applications.length ? Math.round(st.applications.reduce((a, b) => a + b.matchScore, 0) / st.applications.length) : 0}%</div><div class="sm-kpi-lbl">Avg Match Score</div></div>
      </div>

      <!-- Interview Invitations & Scheduling (#51, #52) -->
      <div class="sm-card">
        <div class="sm-card-header"><h4 class="sm-card-title"><i class="fas fa-calendar-check text-danger"></i> Interview Invitations &amp; Reminders</h4></div>
        ${myInterviews.length ? myInterviews.map(iv => `
          <div class="d-flex flex-wrap justify-content-between align-items-center py-3" style="border-bottom:1px solid var(--sm-border);gap:10px;">
            <div>
              <strong>${esc(iv.jobTitle)}</strong> at ${esc(iv.company)} &mdash; <span class="sm-match-badge sm-match-mid">${esc(iv.status)}</span>
              <div style="font-size:13px;color:var(--sm-muted);">${esc(iv.date)} at ${esc(iv.time)} &bull; ${esc(iv.mode)} &bull; ${esc(iv.type)}</div>
              <div style="font-size:12px;">Notes: ${esc(iv.notes)}</div>
            </div>
            <div class="d-flex flex-wrap" style="gap:6px;">
              ${iv.status !== "Confirmed" ? `<button type="button" class="sm-btn-primary sm-btn-sm js-iv-accept" data-iv="${iv.id}">Accept Slot</button>` : ""}
              <button type="button" class="sm-btn-outline sm-btn-sm js-iv-ics" data-iv="${iv.id}"><i class="fas fa-calendar-plus"></i> Download .ICS</button>
              <a href="#/ai-studio?tab=interview&job=${iv.jobId}" class="sm-btn-outline sm-btn-sm">Practice Mock Interview</a>
            </div>
          </div>
        `).join("") : `<p class="text-muted mb-0">No interviews scheduled yet. Apply to jobs or check Recruiter Hub to schedule.</p>`}
      </div>

      <!-- Application Tracking & History (#47-50) -->
      <div class="sm-card">
        <div class="sm-card-header"><h4 class="sm-card-title">Application Tracking &amp; Audit History</h4></div>
        ${st.applications.length ? st.applications.map(app => {
          const job = st.jobs.find(j => j.id === app.jobId) || { title: app.jobId, company: "Employer", city: "" };
          return `
            <div class="sm-card" style="padding:16px;margin-bottom:14px;">
              <div class="d-flex flex-wrap justify-content-between align-items-center" style="gap:10px;">
                <div>
                  <a href="#/job/${app.jobId}" style="font-weight:700;font-size:16px;color:var(--sm-text);">${esc(job.title)}</a>
                  <span class="sm-match-badge sm-match-high ml-2">${app.matchScore}% Match</span>
                  <div style="font-size:13px;color:var(--sm-muted);">${esc(job.company)} &bull; Applied ${esc(app.appliedAt)} &bull; ID: ${esc(app.id)}</div>
                </div>
                <div class="d-flex align-items-center" style="gap:8px;">
                  <span class="sm-skill-pill matched">${esc(app.status)}</span>
                  ${app.status !== "Withdrawn" ? `<button type="button" class="sm-btn-outline sm-btn-sm js-withdraw-app" data-app="${app.id}">Withdraw</button>` : ""}
                </div>
              </div>
              <div class="mt-2 pt-2" style="border-top:1px dashed var(--sm-border);font-size:12px;">
                <strong>Timeline:</strong> ${(app.history || []).map(h => `${esc(h.date)}: ${esc(h.event)}`).join(" &rarr; ")}
              </div>
            </div>
          `;
        }).join("") : `<p class="text-muted">No applications yet. <a href="#/jobs">Browse AI-matched jobs</a> to apply!</p>`}
      </div>
    `;

    body.querySelectorAll(".js-iv-accept").forEach(btn => btn.addEventListener("click", () => {
      const iv = st.interviews.find(x => x.id === btn.dataset.iv);
      if (iv) {
        iv.status = "Confirmed";
        window.SkillMatchStore.addNotification("interview", "Interview Confirmed", `Confirmed ${iv.jobTitle} interview for ${iv.date} ${iv.time}.`, "#/seeker?tab=applications");
        window.SkillMatchStore.notify();
        window.SkillMatchApp.toast("Interview slot confirmed!");
        window.SkillMatchApp.rerender();
      }
    }));

    body.querySelectorAll(".js-iv-ics").forEach(btn => btn.addEventListener("click", () => {
      const iv = st.interviews.find(x => x.id === btn.dataset.iv);
      if (iv) window.SkillMatchFiles.downloadInterviewIcs(iv);
    }));

    body.querySelectorAll(".js-withdraw-app").forEach(btn => btn.addEventListener("click", () => {
      const app = st.applications.find(x => x.id === btn.dataset.app);
      if (app) {
        app.status = "Withdrawn";
        app.history.push({ date: window.SkillMatchStore.nowStr(), event: "Withdrawn by Applicant" });
        window.SkillMatchStore.notify();
        window.SkillMatchApp.toast(`Application ${app.id} withdrawn.`);
        window.SkillMatchApp.rerender();
      }
    }));
  }

  function renderAlertsTab(body, st) {
    const savedJobs = st.jobs.filter(j => st.savedJobIds.includes(j.id));
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Custom AI Job Alerts (#43, #98)</h4></div>
            ${st.jobAlerts.map((al, i) => `
              <div class="d-flex justify-content-between align-items-center py-2" style="border-bottom:1px solid var(--sm-border);">
                <div>
                  <strong>${esc(al.name)}</strong>
                  <div style="font-size:12px;color:var(--sm-muted);">Keywords: ${esc(al.keywords)} &bull; Min Match: ${al.minMatch}% &bull; ${esc(al.frequency)}</div>
                </div>
                <div class="d-flex" style="gap:6px;">
                  <button type="button" class="sm-btn-outline sm-btn-sm js-test-alert" data-idx="${i}">Test Match Alert</button>
                  <button type="button" class="sm-btn-outline sm-btn-sm js-del-alert" data-idx="${i}">Delete</button>
                </div>
              </div>
            `).join("")}
            <form id="new-alert-form" class="mt-3">
              <div class="row" style="row-gap:8px;">
                <div class="col-md-6"><input type="text" id="al-kw" class="sm-input" placeholder="Keywords / Role (e.g. Python, React)" required></div>
                <div class="col-md-3"><input type="number" id="al-min" class="sm-input" value="75" min="30" max="95"></div>
                <div class="col-md-3"><button type="submit" class="sm-btn-primary w-100 justify-content-center">Create Alert</button></div>
              </div>
            </form>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Saved Jobs (${savedJobs.length})</h4></div>
            ${savedJobs.map(j => window.SkillMatchPublic.jobCardHtml(j, st)).join("") || `<p class="text-muted">No saved jobs yet.</p>`}
          </div>
        </div>
      </div>
    `;

    document.getElementById("new-alert-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const kw = document.getElementById("al-kw").value.trim();
      const minMatch = Number(document.getElementById("al-min").value || 75);
      st.jobAlerts.unshift({ id: window.SkillMatchStore.uid("ALERT"), name: kw, keywords: kw, city: "", workMode: "Any", minSalary: 50000, minMatch, frequency: "Instant", active: true });
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Job Alert created!");
      window.SkillMatchApp.rerender();
    });

    body.querySelectorAll(".js-test-alert").forEach(b => b.addEventListener("click", () => {
      const al = st.jobAlerts[Number(b.dataset.idx)];
      window.SkillMatchStore.addNotification("match", `Job Alert Triggered: ${al.name}`, `3 roles matched above ${al.minMatch}% compatibility!`, "#/jobs");
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Match Alert sent to your Notification Bell & Email Outbox!");
    }));

    body.querySelectorAll(".js-del-alert").forEach(b => b.addEventListener("click", () => {
      st.jobAlerts.splice(Number(b.dataset.idx), 1);
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    }));
  }

  function renderMessagesTab(body, st) {
    const myMsgs = st.messages.filter(m => m.candidateId === st.seekerProfile.linkedCandidateId || m.candidateName === st.seekerProfile.fullName);
    body.innerHTML = `
      <div class="sm-card">
        <div class="sm-card-header"><h4 class="sm-card-title"><i class="fas fa-comments text-danger"></i> Recruiter-Candidate Messaging (#101)</h4></div>
        <div style="max-height:360px;overflow-y:auto;padding:12px;background:var(--sm-surface-alt);border-radius:8px;margin-bottom:14px;">
          ${myMsgs.length ? myMsgs.map(m => `
            <div class="mb-3 p-3" style="border-radius:8px;background:${m.sender === "seeker" ? "rgba(251,36,106,0.1)" : "var(--sm-surface)"};border:1px solid var(--sm-border);">
              <div class="d-flex justify-content-between" style="font-size:12px;">
                <strong>${esc(m.sender === "seeker" ? st.seekerProfile.fullName : m.recruiterName)}</strong>
                <span class="text-muted">${esc(m.timestamp)}</span>
              </div>
              <div class="mt-1" style="font-size:14px;">${esc(m.text)}</div>
            </div>
          `).join("") : `<p class="text-muted mb-0">No recruiter messages yet. Recruiters can message you from Recruiter Hub, or send a note below.</p>`}
        </div>
        <form id="seeker-msg-form" class="d-flex" style="gap:8px;">
          <input type="text" id="seeker-msg-input" class="sm-input" placeholder="Reply to recruiter..." required>
          <button type="submit" class="sm-btn-primary">Send Reply</button>
        </form>
      </div>
    `;

    document.getElementById("seeker-msg-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const txt = document.getElementById("seeker-msg-input").value.trim();
      if (!txt) return;
      st.messages.push({
        id: window.SkillMatchStore.uid("MSG"),
        threadId: "THREAD-" + st.seekerProfile.linkedCandidateId,
        jobId: "JOB-101",
        candidateId: st.seekerProfile.linkedCandidateId,
        candidateName: st.seekerProfile.fullName,
        recruiterName: "Zara Tariq (Arbisoft AI Labs)",
        sender: "seeker",
        text: txt,
        timestamp: window.SkillMatchStore.nowStr()
      });
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    });
  }

  function renderGrowthTab(body, st) {
    const prof = st.seekerProfile;
    const roadmapKeys = Object.keys(prof.roadmapProgress || {}).filter(k => prof.roadmapProgress[k]).length;
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-6">
          <!-- AI Career Progress Tracker (#95) -->
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title"><i class="fas fa-chart-line text-danger"></i> AI Career Progress Tracker (#95)</h4></div>
            <div class="sm-kpi-grid">
              <div class="sm-kpi-card"><div class="sm-kpi-val">${computeCompletion(prof).score}%</div><div class="sm-kpi-lbl">Profile Readiness</div></div>
              <div class="sm-kpi-card"><div class="sm-kpi-val">${roadmapKeys}/4</div><div class="sm-kpi-lbl">Roadmap Phases Done</div></div>
              <div class="sm-kpi-card"><div class="sm-kpi-val">${st.interviewHistory.length}</div><div class="sm-kpi-lbl">Mock Interviews</div></div>
              <div class="sm-kpi-card"><div class="sm-kpi-val">${st.interviewHistory.length ? Math.round(st.interviewHistory.reduce((a, b) => a + b.score, 0) / st.interviewHistory.length) : 0}%</div><div class="sm-kpi-lbl">Avg Interview Score</div></div>
            </div>
            <h6>Recent Mock Interview Progression</h6>
            ${st.interviewHistory.map(h => `
              <div class="d-flex justify-content-between py-2" style="border-bottom:1px solid var(--sm-border);font-size:13px;">
                <span><strong>${esc(h.role)}</strong> (${esc(h.mode)}) &bull; ${esc(h.date)}</span>
                <span class="sm-match-badge sm-match-high">Score ${h.score}%</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="col-lg-6">
          <!-- Optional Personality Questionnaire (#94, NOT used as hiring filter) -->
          <div class="sm-card">
            <div class="sm-card-header">
              <h4 class="sm-card-title"><i class="fas fa-compass text-danger"></i> Optional Work-Style Reflection (#94)</h4>
            </div>
            <div class="p-2 mb-3" style="background:rgba(31,43,123,0.08);border-radius:6px;font-size:12px;">
              <i class="fas fa-shield-alt text-primary"></i> <strong>Safeguard Notice:</strong> Strictly optional self-reflection for career fit coaching. <strong>Never</strong> shared as or used as a hiring filter.
            </div>
            <form id="personality-form">
              <div class="form-group">
                <label>1. Collaboration Style</label>
                <select id="pq-1" class="sm-select">
                  <option>Deep Solo Focus + Async Updates</option>
                  <option>Balanced Pair Programming &amp; Solo Execution</option>
                  <option>High-Energy Cross-Functional Workshops</option>
                </select>
              </div>
              <div class="form-group">
                <label>2. Problem-Solving Approach</label>
                <select id="pq-2" class="sm-select">
                  <option>Data-First &amp; Analytical Benchmarking</option>
                  <option>Rapid Prototyping &amp; Iterative Experimentation</option>
                  <option>Structured Architecture &amp; Documentation First</option>
                </select>
              </div>
              <div class="form-group">
                <label>3. Preferred Team Pace</label>
                <select id="pq-3" class="sm-select">
                  <option>Fast-moving Startup Autonomy</option>
                  <option>Predictable Agile Sprints &amp; Mentorship</option>
                </select>
              </div>
              <button type="submit" class="sm-btn-primary sm-btn-sm">Save Work-Style Insights</button>
            </form>
            ${prof.personality ? `
              <div class="mt-3 p-3" style="background:var(--sm-surface-soft);border-radius:6px;font-size:13px;">
                <strong>Your Work-Style Profile:</strong> ${esc(prof.personality.summary)}
              </div>
            ` : ""}
          </div>
        </div>
      </div>
    `;

    document.getElementById("personality-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const q1 = document.getElementById("pq-1").value;
      const q2 = document.getElementById("pq-2").value;
      const q3 = document.getElementById("pq-3").value;
      prof.personality = {
        q1, q2, q3,
        summary: `You thrive in ${q3} environments combining ${q1} with ${q2}. Ideal for roles emphasizing ownership and measurable delivery.`
      };
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Work-style reflection saved privately!");
      window.SkillMatchApp.rerender();
    });
  }

  return { render };
})();
