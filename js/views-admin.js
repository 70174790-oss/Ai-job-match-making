// Admin Dashboard (#72-83, #122): User & Recruiter Management, Job Moderation, Application Monitoring,
// Fake Job Detection, User Reports, Platform Analytics, AI Usage Monitoring, System Settings, Account Suspension, Feedback Management
window.SkillMatchAdmin = (function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));

  function render(container, queryObj) {
    const st = window.SkillMatchStore.getState();
    const tab = queryObj.tab || "overview";

    container.innerHTML = `
      <div class="sm-sub-hero" style="background-image:url('assets/img/hero/about.jpg')">
        <div class="container">
          <h2>Platform Admin &amp; AI Trust Dashboard</h2>
          <p>Platform Analytics, AI Usage Monitoring, Fraudulent Job Detection, Moderation &amp; System Weights</p>
        </div>
      </div>

      <div class="container py-5">
        <div class="sm-tabs">
          ${[
            ["overview", "fa-chart-pie", "Platform & AI Analytics"],
            ["fraud", "fa-shield-alt", "Fake Job Detection & Jobs"],
            ["users", "fa-users-cog", "Users, Recruiters & Suspension"],
            ["reports", "fa-flag", `Reports & Applications (${st.reports.length})`],
            ["feedback", "fa-star", `Feedback (${st.feedbackList.length})`],
            ["settings", "fa-sliders-h", "System & AI Weights"]
          ].map(([id, ico, lbl]) => `
            <button type="button" class="sm-tab-btn ${tab === id ? "active" : ""}" data-atab="${id}">
              <i class="fas ${ico}"></i> ${lbl}
            </button>
          `).join("")}
        </div>
        <div id="admin-body"></div>
      </div>
    `;

    container.querySelectorAll("[data-atab]").forEach(b => b.addEventListener("click", () => {
      location.hash = "#/admin?tab=" + b.dataset.atab;
    }));

    const body = document.getElementById("admin-body");
    if (tab === "overview") renderOverview(body, st);
    else if (tab === "fraud") renderFraudJobs(body, st);
    else if (tab === "users") renderUsersRecruiters(body, st);
    else if (tab === "reports") renderReportsApps(body, st);
    else if (tab === "feedback") renderFeedback(body, st);
    else if (tab === "settings") renderSettings(body, st);
  }

  function renderOverview(body, st) {
    const ai = st.aiUsage;
    const totalAI = Object.values(ai).reduce((a, b) => a + b, 0);
    const flaggedCount = st.jobs.filter(j => j.status === "Flagged" || window.SkillMatchAI.detectFraud(j).riskScore >= st.settings.fraudThreshold).length;

    body.innerHTML = `
      <div class="sm-kpi-grid">
        <div class="sm-kpi-card"><div class="sm-kpi-val">${(window.SKILLMATCH_CANDIDATES || []).length.toLocaleString()}</div><div class="sm-kpi-lbl">Dataset Profiles</div></div>
        <div class="sm-kpi-card"><div class="sm-kpi-val">${st.jobs.length}</div><div class="sm-kpi-lbl">Total Job Listings</div></div>
        <div class="sm-kpi-card"><div class="sm-kpi-val">${st.applications.length}</div><div class="sm-kpi-lbl">Applications</div></div>
        <div class="sm-kpi-card"><div class="sm-kpi-val">${totalAI.toLocaleString()}</div><div class="sm-kpi-lbl">Total AI Invocations</div></div>
        <div class="sm-kpi-card" style="border-left-color:#ef4444;"><div class="sm-kpi-val">${flaggedCount}</div><div class="sm-kpi-lbl">Flagged Risk Posts</div></div>
      </div>

      <div class="row">
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">AI Usage Monitoring (#80)</h4></div>
            ${[
              ["AI Job Match Scoring", ai.jobMatches],
              ["AI Career Copilot Turns", ai.chatTurns],
              ["Resume Parses & ATS Scans", ai.resumeParses],
              ["Fraudulent Job Scans", ai.fraudScans],
              ["JD Analyses", ai.jdAnalyses],
              ["Cover Letters Generated", ai.coverLetters],
              ["Mock Interviews Evaluated", ai.mockInterviews]
            ].map(([lbl, val]) => `
              <div class="sm-bar-row">
                <div class="sm-bar-label"><span>${lbl}</span><span>${val}</span></div>
                <div class="sm-progress-track"><div class="sm-progress-fill" style="width:${Math.min(100, Math.max(8, Math.round((val / Math.max(1, totalAI)) * 300)))}%"></div></div>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Platform Analytics Summary (#79, #122)</h4></div>
            <ul style="font-size:14px;line-height:2;padding-left:18px;">
              <li>Registered Accounts: <strong>${st.accounts.length}</strong> (Seekers, Recruiters, Admins)</li>
              <li>Verified Employer Partners: <strong>${st.companies.filter(c => c.verified).length} / ${st.companies.length}</strong></li>
              <li>Scheduled Interviews: <strong>${st.interviews.length}</strong></li>
              <li>Active Job Alerts: <strong>${st.jobAlerts.length}</strong></li>
              <li>Open Moderation Reports: <strong>${st.reports.filter(r => r.status === "Pending Review").length}</strong></li>
              <li>Average Platform Feedback Rating: <strong>${st.feedbackList.length ? (st.feedbackList.reduce((a, b) => a + b.rating, 0) / st.feedbackList.length).toFixed(1) : "5.0"} / 5.0</strong></li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  function renderFraudJobs(body, st) {
    body.innerHTML = `
      <div class="sm-card">
        <div class="sm-card-header">
          <h4 class="sm-card-title"><i class="fas fa-radar text-danger"></i> Fake Job Detection &amp; Job Management (#75, #77, #92)</h4>
          <button type="button" id="admin-rescan-all" class="sm-btn-primary sm-btn-sm">Re-Scan All Jobs</button>
        </div>
        <div class="sm-table-wrap">
          <table class="sm-table">
            <thead><tr><th>Job</th><th>Company</th><th>AI Fraud Score</th><th>Detected Signals</th><th>Status</th><th>Moderation</th></tr></thead>
            <tbody>
              ${st.jobs.map(j => {
                const f = window.SkillMatchAI.detectFraud(j);
                const cls = f.riskScore >= st.settings.fraudThreshold ? "sm-fraud-badge" : (f.riskScore >= 30 ? "sm-match-low" : "sm-match-high");
                return `
                  <tr>
                    <td><a href="#/job/${j.id}"><strong>${esc(j.title)}</strong></a><br><small class="text-muted">${j.id} &bull; ${esc(j.city)}</small></td>
                    <td>${esc(j.company)}</td>
                    <td><span class="sm-match-badge ${cls}">${f.riskScore}% (${esc(f.verdict)})</span></td>
                    <td style="font-size:12px;">${f.flags.length ? esc(f.flags.join("; ")) : "Clean listing"}</td>
                    <td><strong>${esc(j.status)}</strong></td>
                    <td>
                      <div class="d-flex" style="gap:4px;">
                        <button type="button" class="sm-btn-outline sm-btn-sm js-job-approve" data-jid="${j.id}">Approve</button>
                        <button type="button" class="sm-btn-outline sm-btn-sm js-job-flag" data-jid="${j.id}">Flag</button>
                        <button type="button" class="sm-btn-outline sm-btn-sm js-job-remove" data-jid="${j.id}" style="color:#dc2626 !important;">Remove</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("admin-rescan-all").addEventListener("click", () => {
      window.SkillMatchStore.trackAI("fraudScans", st.jobs.length);
      st.jobs.forEach(j => {
        const f = window.SkillMatchAI.detectFraud(j);
        if (f.riskScore >= st.settings.fraudThreshold) j.status = "Flagged";
      });
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("All jobs scanned by AI Fraud Guard!");
      window.SkillMatchApp.rerender();
    });
    body.querySelectorAll(".js-job-approve").forEach(b => b.addEventListener("click", () => {
      const j = st.jobs.find(x => x.id === b.dataset.jid);
      if (j) { j.status = "Approved"; window.SkillMatchStore.notify(); window.SkillMatchApp.rerender(); }
    }));
    body.querySelectorAll(".js-job-flag").forEach(b => b.addEventListener("click", () => {
      const j = st.jobs.find(x => x.id === b.dataset.jid);
      if (j) { j.status = "Flagged"; window.SkillMatchStore.notify(); window.SkillMatchApp.rerender(); }
    }));
    body.querySelectorAll(".js-job-remove").forEach(b => b.addEventListener("click", () => {
      st.jobs = st.jobs.filter(x => x.id !== b.dataset.jid);
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    }));
  }

  function renderUsersRecruiters(body, st) {
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">User Management &amp; Suspension (#73, #82)</h4></div>
            <div class="sm-table-wrap">
              <table class="sm-table">
                <thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  ${st.accounts.map(a => `
                    <tr>
                      <td><strong>${esc(a.name)}</strong><br><small class="text-muted">${esc(a.email)}</small></td>
                      <td>${esc(a.role)}</td>
                      <td><span class="sm-skill-pill ${a.status === "Active" ? "matched" : "missing"}">${esc(a.status)}</span></td>
                      <td>
                        <button type="button" class="sm-btn-outline sm-btn-sm js-toggle-susp" data-uid="${a.id}">${a.status === "Active" ? "Suspend" : "Reinstate"}</button>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Recruiter / Company Management (#74)</h4></div>
            <div class="sm-table-wrap">
              <table class="sm-table">
                <thead><tr><th>Company</th><th>City</th><th>Verified</th><th>Action</th></tr></thead>
                <tbody>
                  ${st.companies.map(c => `
                    <tr>
                      <td><strong>${esc(c.name)}</strong><br><small class="text-muted">${esc(c.email)}</small></td>
                      <td>${esc(c.city)}</td>
                      <td>${c.verified ? '<span class="text-success font-weight-bold">Verified</span>' : '<span class="text-danger font-weight-bold">Unverified</span>'}</td>
                      <td>
                        <button type="button" class="sm-btn-outline sm-btn-sm js-toggle-verify" data-cid="${c.id}">${c.verified ? "Unverify" : "Verify"}</button>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll(".js-toggle-susp").forEach(b => b.addEventListener("click", () => {
      const acc = st.accounts.find(x => x.id === b.dataset.uid);
      if (acc) {
        acc.status = acc.status === "Active" ? "Suspended" : "Active";
        window.SkillMatchStore.notify();
        window.SkillMatchApp.toast(`${acc.name} is now ${acc.status}.`);
        window.SkillMatchApp.rerender();
      }
    }));

    body.querySelectorAll(".js-toggle-verify").forEach(b => b.addEventListener("click", () => {
      const comp = st.companies.find(x => x.id === b.dataset.cid);
      if (comp) {
        comp.verified = !comp.verified;
        window.SkillMatchStore.notify();
        window.SkillMatchApp.rerender();
      }
    }));
  }

  function renderReportsApps(body, st) {
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">User Reports Management (#78)</h4></div>
            ${st.reports.map(r => `
              <div class="py-2" style="border-bottom:1px solid var(--sm-border);font-size:13px;">
                <div class="d-flex justify-content-between">
                  <strong>${esc(r.targetTitle)}</strong>
                  <span class="sm-skill-pill">${esc(r.status)}</span>
                </div>
                <div class="text-muted">Reason: ${esc(r.reason)} &bull; By: ${esc(r.reporter)}</div>
                <div class="mt-2 d-flex" style="gap:6px;">
                  <button type="button" class="sm-btn-primary sm-btn-sm js-rpt-resolve" data-rid="${r.id}">Resolve &amp; Flag Target</button>
                  <button type="button" class="sm-btn-outline sm-btn-sm js-rpt-dismiss" data-rid="${r.id}">Dismiss</button>
                </div>
              </div>
            `).join("") || "<p class='text-muted'>No reports in queue.</p>"}
          </div>
        </div>
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Application Monitoring (#76)</h4></div>
            <div class="sm-table-wrap">
              <table class="sm-table">
                <thead><tr><th>App ID</th><th>Applicant</th><th>Job</th><th>Match</th><th>Status</th></tr></thead>
                <tbody>
                  ${st.applications.map(a => `
                    <tr>
                      <td>${esc(a.id)}</td>
                      <td>${esc(a.applicantName)}</td>
                      <td>${esc(a.jobId)}</td>
                      <td>${a.matchScore}%</td>
                      <td><span class="sm-skill-pill matched">${esc(a.status)}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll(".js-rpt-resolve").forEach(b => b.addEventListener("click", () => {
      const r = st.reports.find(x => x.id === b.dataset.rid);
      if (r) {
        r.status = "Resolved (Target Flagged)";
        const j = st.jobs.find(x => x.id === r.targetId);
        if (j) j.status = "Flagged";
        window.SkillMatchStore.notify();
        window.SkillMatchApp.rerender();
      }
    }));
    body.querySelectorAll(".js-rpt-dismiss").forEach(b => b.addEventListener("click", () => {
      const r = st.reports.find(x => x.id === b.dataset.rid);
      if (r) { r.status = "Dismissed"; window.SkillMatchStore.notify(); window.SkillMatchApp.rerender(); }
    }));
  }

  function renderFeedback(body, st) {
    body.innerHTML = `
      <div class="sm-card">
        <div class="sm-card-header"><h4 class="sm-card-title">Feedback &amp; Reviews Management (#83, #116)</h4></div>
        ${st.feedbackList.map(fb => `
          <div class="p-3 mb-3" style="border:1px solid var(--sm-border);border-radius:8px;font-size:13px;">
            <div class="d-flex justify-content-between">
              <strong>${esc(fb.author)} (${esc(fb.role)}) &bull; ${"★".repeat(fb.rating)}</strong>
              <span class="sm-skill-pill">${esc(fb.status)}</span>
            </div>
            <p class="my-2">${esc(fb.comment)}</p>
            <div class="d-flex" style="gap:6px;">
              <input type="text" class="sm-input js-fb-reply-input" data-fid="${fb.id}" value="${esc(fb.reply || "")}" placeholder="Admin response...">
              <button type="button" class="sm-btn-primary sm-btn-sm js-fb-reply-btn" data-fid="${fb.id}">Save Reply</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    body.querySelectorAll(".js-fb-reply-btn").forEach(b => b.addEventListener("click", () => {
      const fid = b.dataset.fid;
      const fb = st.feedbackList.find(x => x.id === fid);
      const inp = body.querySelector(`.js-fb-reply-input[data-fid="${fid}"]`);
      if (fb && inp) {
        fb.reply = inp.value.trim();
        fb.status = "Reviewed";
        window.SkillMatchStore.notify();
        window.SkillMatchApp.toast("Admin reply saved!");
        window.SkillMatchApp.rerender();
      }
    }));
  }

  function renderSettings(body, st) {
    const w = st.settings.weights;
    body.innerHTML = `
      <div class="sm-card">
        <div class="sm-card-header"><h4 class="sm-card-title">System Settings &amp; Live AI Matching Weights (#81)</h4></div>
        <form id="admin-settings-form">
          <div class="row">
            <div class="col-md-4 form-group"><label>Skills Overlap Weight (<strong><span id="w-sk-v">${w.skills}</span>%</strong>)</label><input type="range" id="w-sk" min="10" max="70" value="${w.skills}" class="w-100"></div>
            <div class="col-md-4 form-group"><label>Semantic Role Weight (<strong><span id="w-rl-v">${w.roleSemantic}</span>%</strong>)</label><input type="range" id="w-rl" min="5" max="40" value="${w.roleSemantic}" class="w-100"></div>
            <div class="col-md-4 form-group"><label>Experience Weight (<strong><span id="w-ex-v">${w.experience}</span>%</strong>)</label><input type="range" id="w-ex" min="5" max="35" value="${w.experience}" class="w-100"></div>
            <div class="col-md-4 form-group"><label>Salary Alignment Weight (<strong><span id="w-sa-v">${w.salary}</span>%</strong>)</label><input type="range" id="w-sa" min="0" max="30" value="${w.salary}" class="w-100"></div>
            <div class="col-md-4 form-group"><label>City &amp; Work Mode Weight (<strong><span id="w-lc-v">${w.locationMode}</span>%</strong>)</label><input type="range" id="w-lc" min="0" max="30" value="${w.locationMode}" class="w-100"></div>
            <div class="col-md-4 form-group"><label>Fraud Risk Auto-Flag Threshold (<strong><span id="w-fr-v">${st.settings.fraudThreshold}</span>%</strong>)</label><input type="range" id="w-fr" min="25" max="90" value="${st.settings.fraudThreshold}" class="w-100"></div>
          </div>
          <div class="form-group">
            <label>Global Announcement Banner (leave blank to hide)</label>
            <input type="text" id="set-banner" class="sm-input" value="${esc(st.settings.maintenanceBanner || "")}" placeholder="e.g. Live 1,000-Candidate Career Fair Open!">
          </div>
          <div class="d-flex flex-wrap" style="gap:10px;">
            <button type="submit" class="sm-btn-primary">Save Settings &amp; Recalculate Platform</button>
            <button type="button" id="admin-reset-demo" class="sm-btn-outline" style="color:#dc2626 !important;">Reset Demo State</button>
          </div>
        </form>
      </div>
    `;

    [["w-sk", "w-sk-v"], ["w-rl", "w-rl-v"], ["w-ex", "w-ex-v"], ["w-sa", "w-sa-v"], ["w-lc", "w-lc-v"], ["w-fr", "w-fr-v"]].forEach(([i, l]) => {
      document.getElementById(i).addEventListener("input", (e) => { document.getElementById(l).textContent = e.target.value; });
    });

    document.getElementById("admin-settings-form").addEventListener("submit", (e) => {
      e.preventDefault();
      st.settings.weights = {
        skills: Number(document.getElementById("w-sk").value),
        roleSemantic: Number(document.getElementById("w-rl").value),
        experience: Number(document.getElementById("w-ex").value),
        salary: Number(document.getElementById("w-sa").value),
        locationMode: Number(document.getElementById("w-lc").value)
      };
      st.settings.fraudThreshold = Number(document.getElementById("w-fr").value);
      st.settings.maintenanceBanner = document.getElementById("set-banner").value.trim();
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("System weights & settings updated across all matches!");
      window.SkillMatchApp.rerender();
    });

    document.getElementById("admin-reset-demo").addEventListener("click", () => {
      window.SkillMatchStore.resetAllData();
      window.SkillMatchApp.toast("All platform demo data restored cleanly.");
      window.SkillMatchApp.rerender();
    });
  }

  return { render };
})();
