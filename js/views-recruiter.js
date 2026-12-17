// Recruiter / Employer Hub (#55-71): Company Profile, Post/Edit/Delete Jobs, AI Candidate Matching & Ranking across all 1,000 PDF Profiles,
// Talent Search, Candidate Dossier, CV Download, Shortlist/Reject, Interview Management, Messaging, Recruitment Analytics
window.SkillMatchRecruiter = (function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));

  function render(container, queryObj) {
    const st = window.SkillMatchStore.getState();
    const tab = queryObj.tab || "matching";
    const company = st.companies.find(c => c.id === st.activeCompanyId) || st.companies[0];

    container.innerHTML = `
      <div class="sm-sub-hero" style="background-image:url('assets/img/hero/about.jpg')">
        <div class="container">
          <div class="d-flex flex-wrap justify-content-between align-items-center" style="gap:12px;">
            <div>
              <h2>Recruiter &amp; Employer Talent Hub</h2>
              <p>${esc(company.name)} &bull; Searching &amp; AI-Ranking ${(window.SKILLMATCH_CANDIDATES || []).length.toLocaleString()} Candidates</p>
            </div>
            <div class="d-flex" style="gap:8px;">
              <button type="button" class="sm-btn-primary" onclick="location.hash='#/recruiter?tab=jobs'"><i class="fas fa-plus"></i> Post New Job</button>
            </div>
          </div>
        </div>
      </div>

      <div class="container py-5">
        <div class="sm-tabs">
          ${[
            ["matching", "fa-robot", "AI Candidate Matching & Ranking (1,000)"],
            ["directory", "fa-users", "Candidate Search Directory (1,000)"],
            ["jobs", "fa-briefcase", `Manage Jobs (${st.jobs.length})`],
            ["applicants", "fa-user-check", `Applicants & Interviews (${st.applications.length})`],
            ["messages", "fa-comments", `Candidate Messaging (${st.messages.length})`],
            ["company", "fa-building", "Company Profile & Analytics"]
          ].map(([id, ico, lbl]) => `
            <button type="button" class="sm-tab-btn ${tab === id ? "active" : ""}" data-rtab="${id}">
              <i class="fas ${ico}"></i> ${lbl}
            </button>
          `).join("")}
        </div>

        <div id="recruiter-body"></div>
      </div>
    `;

    container.querySelectorAll("[data-rtab]").forEach(b => b.addEventListener("click", () => {
      location.hash = "#/recruiter?tab=" + b.dataset.rtab;
    }));

    const body = document.getElementById("recruiter-body");
    if (tab === "matching") renderMatchingTab(body, st);
    else if (tab === "directory") renderDirectoryTab(body, st);
    else if (tab === "jobs") renderJobsTab(body, st, company);
    else if (tab === "applicants") renderApplicantsTab(body, st);
    else if (tab === "messages") renderMessagingTab(body, st);
    else if (tab === "company") renderCompanyAnalyticsTab(body, st, company);
  }

  function renderMatchingTab(body, st) {
    const activeJobs = st.jobs.filter(j => j.status !== "Removed");
    let selectedJobId = activeJobs[0] ? activeJobs[0].id : "";

    function drawRanked() {
      const job = activeJobs.find(j => j.id === selectedJobId) || activeJobs[0];
      if (!job) { body.innerHTML = "<p>No jobs available. Post a job first.</p>"; return; }
      window.SkillMatchStore.trackAI("jobMatches", 1);
      const ranked = window.SkillMatchAI.rankCandidatesForJob(job, 40);
      const shortlisted = st.recruiterShortlists[job.id] || [];
      const rejected = st.recruiterRejects[job.id] || [];

      body.innerHTML = `
        <div class="sm-card">
          <div class="row align-items-end" style="row-gap:10px;">
            <div class="col-md-6">
              <label style="font-weight:700;">Select Job Posting to Rank All 1,000 Candidates (#62, #63)</label>
              <select id="rec-rank-job" class="sm-select">
                ${activeJobs.map(j => `<option value="${j.id}" ${j.id === job.id ? "selected" : ""}>${esc(j.title)} (${esc(j.city)} &bull; ${esc(j.workMode)})</option>`).join("")}
              </select>
            </div>
            <div class="col-md-6 d-flex flex-wrap justify-content-md-end" style="gap:8px;">
              <span class="sm-match-badge sm-match-high"><i class="fas fa-check"></i> Shortlisted: ${shortlisted.length}</span>
              <span class="sm-skill-pill">Required: ${job.skills.map(s => esc(s)).join(", ")}</span>
            </div>
          </div>
        </div>

        <div class="sm-card">
          <div class="sm-card-header">
            <h4 class="sm-card-title">Top 40 Ranked Candidates from 1,000 Profiles</h4>
            <span style="font-size:12px;color:var(--sm-muted);">Scored live via Skill Overlap, Role Affinity, Exp, PKR Salary &amp; City/Mode</span>
          </div>
          <div class="sm-table-wrap">
            <table class="sm-table">
              <thead>
                <tr>
                  <th>Rank</th><th>Candidate</th><th>Target Role &amp; City</th><th>Exp / Edu</th><th>Salary (PKR)</th><th>AI Match</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${ranked.map((item, idx) => {
                  const c = item.candidate;
                  const m = item.match;
                  const isShort = shortlisted.includes(c.id);
                  const isRej = rejected.includes(c.id);
                  return `
                    <tr style="${isRej ? "opacity:0.5;" : ""}">
                      <td><strong>#${idx + 1}</strong></td>
                      <td>
                        <strong>${esc(c.name)}</strong> <small class="text-muted">(${c.id})</small>
                        <div style="font-size:11px;color:var(--sm-muted);">${esc(c.availability)} &bull; ${esc(c.certification)}</div>
                      </td>
                      <td>${esc(c.role)}<br><small class="text-muted">${esc(c.city)} &bull; ${esc(c.workMode)}</small></td>
                      <td>${c.expYears} yrs<br><small class="text-muted">${esc(c.education)} (${esc(c.institution)})</small></td>
                      <td>${c.salaryMin.toLocaleString()}-${c.salaryMax.toLocaleString()}</td>
                      <td>
                        ${window.SkillMatchPublic.matchBadgeHtml(m.score)}
                        <div style="font-size:11px;margin-top:3px;">${m.matchedSkills.length}/${job.skills.length} skills</div>
                      </td>
                      <td>
                        <div class="d-flex flex-wrap" style="gap:4px;">
                          <button type="button" class="sm-btn-outline sm-btn-sm js-view-cand" data-cid="${c.id}" data-jid="${job.id}" title="View Profile"><i class="fas fa-eye"></i></button>
                          <button type="button" class="sm-btn-outline sm-btn-sm js-dl-cand" data-cid="${c.id}" title="Download CV"><i class="fas fa-download"></i></button>
                          <button type="button" class="${isShort ? "sm-btn-primary" : "sm-btn-outline"} sm-btn-sm js-shortlist-cand" data-cid="${c.id}" data-jid="${job.id}">${isShort ? "Shortlisted" : "Shortlist"}</button>
                          <button type="button" class="sm-btn-outline sm-btn-sm js-msg-cand" data-cid="${c.id}" data-jid="${job.id}" title="Message"><i class="fas fa-comment"></i></button>
                          <button type="button" class="sm-btn-outline sm-btn-sm js-reject-cand" data-cid="${c.id}" data-jid="${job.id}" title="Reject">&times;</button>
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

      document.getElementById("rec-rank-job").addEventListener("change", (e) => {
        selectedJobId = e.target.value;
        drawRanked();
      });
      bindCandidateActions(body, st, () => drawRanked());
    }
    drawRanked();
  }

  function renderDirectoryTab(body, st) {
    const cands = window.SKILLMATCH_CANDIDATES || [];
    let q = "", role = "", city = "", mode = "", avail = "", expMin = 0, page = 1;
    const perPage = 25;

    body.innerHTML = `
      <div class="sm-card">
        <div class="sm-card-header"><h4 class="sm-card-title">Search All 1,000 Candidate Profiles (#68)</h4></div>
        <div class="row" style="row-gap:10px;">
          <div class="col-md-4"><input type="text" id="cd-q" class="sm-input" placeholder="Name, ID (CAND-0042), skill, or university..."></div>
          <div class="col-md-2"><select id="cd-role" class="sm-select"><option value="">All Roles</option>${window.SkillMatchAI.ALL_ROLES.map(r => `<option>${r}</option>`).join("")}</select></div>
          <div class="col-md-2"><select id="cd-city" class="sm-select"><option value="">All Cities</option>${window.SkillMatchAI.ALL_CITIES.map(c => `<option>${c}</option>`).join("")}</select></div>
          <div class="col-md-2"><select id="cd-mode" class="sm-select"><option value="">All Modes</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select></div>
          <div class="col-md-2"><select id="cd-avail" class="sm-select"><option value="">Any Availability</option><option>Immediately</option><option>Within 2 weeks</option><option>Within 1 month</option></select></div>
        </div>
      </div>
      <div class="sm-card">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <strong id="cd-count">1,000 Candidates</strong>
          <div class="d-flex align-items-center" style="gap:8px;">
            <button type="button" id="cd-prev" class="sm-btn-outline sm-btn-sm">&laquo; Prev</button>
            <span id="cd-page-lbl" style="font-size:13px;">Page 1</span>
            <button type="button" id="cd-next" class="sm-btn-outline sm-btn-sm">Next &raquo;</button>
          </div>
        </div>
        <div class="sm-table-wrap">
          <table class="sm-table">
            <thead><tr><th>ID</th><th>Name</th><th>Role &amp; City</th><th>Exp / Edu</th><th>Skills</th><th>Salary / Mode</th><th>Actions</th></tr></thead>
            <tbody id="cd-tbody"></tbody>
          </table>
        </div>
      </div>
    `;

    function drawDir() {
      const lowQ = q.toLowerCase();
      const filtered = cands.filter(c => {
        if (role && c.role !== role) return false;
        if (city && c.city !== city) return false;
        if (mode && c.workMode !== mode) return false;
        if (avail && c.availability !== avail) return false;
        if (c.expYears < expMin) return false;
        if (lowQ) {
          const hay = [c.id, c.name, c.email, c.role, c.city, c.institution, c.certification, (c.skills || []).join(" ")].join(" ").toLowerCase();
          if (!hay.includes(lowQ)) return false;
        }
        return true;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
      page = Math.min(Math.max(1, page), totalPages);
      const slice = filtered.slice((page - 1) * perPage, page * perPage);

      document.getElementById("cd-count").textContent = `${filtered.length.toLocaleString()} Matching Candidates`;
      document.getElementById("cd-page-lbl").textContent = `Page ${page} of ${totalPages}`;

      const tbody = document.getElementById("cd-tbody");
      tbody.innerHTML = slice.map(c => `
        <tr>
          <td><strong>${c.id}</strong></td>
          <td>${esc(c.name)}<br><small class="text-muted">${esc(c.email)}</small></td>
          <td>${esc(c.role)}<br><small class="text-muted">${esc(c.city)}</small></td>
          <td>${c.expYears} yrs<br><small class="text-muted">${esc(c.education)} &bull; ${esc(c.institution)}</small></td>
          <td>${c.skills.slice(0, 4).map(s => `<span class="sm-skill-pill">${esc(s)}</span>`).join("")}</td>
          <td>${esc(c.salaryText)}<br><small class="text-muted">${esc(c.workMode)} &bull; ${esc(c.employment)}</small></td>
          <td>
            <div class="d-flex" style="gap:4px;">
              <button type="button" class="sm-btn-outline sm-btn-sm js-view-cand" data-cid="${c.id}"><i class="fas fa-eye"></i></button>
              <button type="button" class="sm-btn-outline sm-btn-sm js-dl-cand" data-cid="${c.id}"><i class="fas fa-download"></i></button>
              <button type="button" class="sm-btn-primary sm-btn-sm js-use-seeker" data-cid="${c.id}" title="Load as Seeker">Use</button>
            </div>
          </td>
        </tr>
      `).join("");

      bindCandidateActions(tbody, st, drawDir);
      tbody.querySelectorAll(".js-use-seeker").forEach(b => b.addEventListener("click", () => {
        window.SkillMatchStore.loadCandidateAsSeeker(b.dataset.cid);
        window.SkillMatchApp.toast(`Switched active Seeker profile to ${b.dataset.cid}!`);
      }));
    }

    document.getElementById("cd-q").addEventListener("input", (e) => { q = e.target.value.trim(); page = 1; drawDir(); });
    document.getElementById("cd-role").addEventListener("change", (e) => { role = e.target.value; page = 1; drawDir(); });
    document.getElementById("cd-city").addEventListener("change", (e) => { city = e.target.value; page = 1; drawDir(); });
    document.getElementById("cd-mode").addEventListener("change", (e) => { mode = e.target.value; page = 1; drawDir(); });
    document.getElementById("cd-avail").addEventListener("change", (e) => { avail = e.target.value; page = 1; drawDir(); });
    document.getElementById("cd-prev").addEventListener("click", () => { if (page > 1) { page--; drawDir(); } });
    document.getElementById("cd-next").addEventListener("click", () => { page++; drawDir(); });
    drawDir();
  }

  function renderJobsTab(body, st, company) {
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-5">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title" id="job-form-heading">Post New Job (#58)</h4></div>
            <form id="rec-post-job-form">
              <input type="hidden" id="rj-edit-id" value="">
              <div class="form-group"><label>Job Title</label><input type="text" id="rj-title" class="sm-input" placeholder="e.g. Senior FastAPI Engineer" required></div>
              <div class="row">
                <div class="col-6 form-group"><label>Target Role</label><select id="rj-role" class="sm-select">${window.SkillMatchAI.ALL_ROLES.map(r => `<option>${r}</option>`).join("")}</select></div>
                <div class="col-6 form-group"><label>City</label><select id="rj-city" class="sm-select">${window.SkillMatchAI.ALL_CITIES.map(c => `<option>${c}</option>`).join("")}</select></div>
                <div class="col-6 form-group"><label>Work Mode</label><select id="rj-mode" class="sm-select"><option>Remote</option><option>Hybrid</option><option>On-site</option></select></div>
                <div class="col-6 form-group"><label>Employment</label><select id="rj-emp" class="sm-select"><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option></select></div>
                <div class="col-6 form-group"><label>Min Salary (PKR)</label><input type="number" id="rj-smin" class="sm-input" value="140000" step="5000"></div>
                <div class="col-6 form-group"><label>Max Salary (PKR)</label><input type="number" id="rj-smax" class="sm-input" value="230000" step="5000"></div>
                <div class="col-6 form-group"><label>Min Exp (yrs)</label><input type="number" id="rj-emin" class="sm-input" value="2" min="0"></div>
                <div class="col-6 form-group"><label>Max Exp (yrs)</label><input type="number" id="rj-emax" class="sm-input" value="6" min="1"></div>
              </div>
              <div class="form-group"><label>Required Skills (comma-separated)</label><input type="text" id="rj-skills" class="sm-input" value="Python, FastAPI, PostgreSQL, Docker, Git"></div>
              <div class="form-group"><label>Job Description</label><textarea id="rj-desc" class="sm-textarea" rows="3" required>We are hiring an engineer to build scalable microservices and collaborate with our AI product squad.</textarea></div>
              <div class="d-flex" style="gap:8px;">
                <button type="submit" class="sm-btn-primary"><i class="fas fa-paper-plane"></i> Publish Job</button>
                <button type="button" id="rj-clear-btn" class="sm-btn-outline">Clear</button>
              </div>
            </form>
          </div>
        </div>

        <div class="col-lg-7">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Active &amp; Posted Jobs (#59, #60)</h4></div>
            ${st.jobs.map(j => {
              const fraud = window.SkillMatchAI.detectFraud(j);
              return `
                <div class="d-flex flex-wrap justify-content-between align-items-center py-3" style="border-bottom:1px solid var(--sm-border);gap:10px;">
                  <div>
                    <a href="#/job/${j.id}" style="font-weight:700;color:var(--sm-text);">${esc(j.title)}</a>
                    <span class="sm-skill-pill">${esc(j.status)}</span>
                    <div style="font-size:12px;color:var(--sm-muted);">${esc(j.company)} &bull; ${esc(j.city)} (${esc(j.workMode)}) &bull; PKR ${j.salaryMin.toLocaleString()}-${j.salaryMax.toLocaleString()} &bull; Fraud Risk ${fraud.riskScore}%</div>
                  </div>
                  <div class="d-flex" style="gap:6px;">
                    <button type="button" class="sm-btn-outline sm-btn-sm js-edit-job" data-jid="${j.id}">Edit</button>
                    <button type="button" class="sm-btn-outline sm-btn-sm js-del-job" data-jid="${j.id}" style="color:#dc2626 !important;">Delete</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;

    document.getElementById("rec-post-job-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("rj-edit-id").value;
      const role = document.getElementById("rj-role").value;
      const catMap = {
        "UI/UX Designer": "Design & Creative", "Graphic Designer": "Design & Creative",
        "Machine Learning Engineer": "AI, Data & Analytics", "Data Analyst": "AI, Data & Analytics", "Business Analyst": "AI, Data & Analytics",
        "DevOps Engineer": "Cloud, DevOps & Cyber", "Cybersecurity Analyst": "Cloud, DevOps & Cyber",
        "QA Engineer": "Quality Assurance", "Digital Marketing Specialist": "Sales & Digital Marketing",
        "Project Coordinator": "Product & Project Mgmt", "Content Writer": "Content & HR Operations", "HR Assistant": "Content & HR Operations"
      };
      const payload = {
        title: document.getElementById("rj-title").value.trim(),
        role,
        category: catMap[role] || "Software & Web Dev",
        companyId: company.id,
        company: company.name,
        city: document.getElementById("rj-city").value,
        workMode: document.getElementById("rj-mode").value,
        employment: document.getElementById("rj-emp").value,
        salaryMin: Number(document.getElementById("rj-smin").value || 80000),
        salaryMax: Number(document.getElementById("rj-smax").value || 180000),
        expMin: Number(document.getElementById("rj-emin").value || 0),
        expMax: Number(document.getElementById("rj-emax").value || 5),
        skills: document.getElementById("rj-skills").value.split(",").map(s => window.SkillMatchAI.normSkill(s)).filter(Boolean),
        description: document.getElementById("rj-desc").value.trim(),
        responsibilities: ["Collaborate on production engineering & AI goals", "Maintain clean code & documentation"],
        benefits: ["Health Insurance", "Flexible Work Schedule"],
        education: "BS Computer Science / Equivalent",
        certifications: [],
        vacancies: 2,
        postedDaysAgo: 0,
        deadline: "2027-02-28",
        icon: company.icon || "assets/img/icon/job-list1.png",
        featured: true,
        status: "Approved"
      };
      const fraud = window.SkillMatchAI.detectFraud(payload);
      window.SkillMatchStore.trackAI("fraudScans", 1);
      if (fraud.riskScore >= st.settings.fraudThreshold) payload.status = "Flagged";

      if (editId) {
        const idx = st.jobs.findIndex(j => j.id === editId);
        if (idx >= 0) st.jobs[idx] = { ...st.jobs[idx], ...payload };
        window.SkillMatchApp.toast("Job posting updated!");
      } else {
        const newJob = { id: window.SkillMatchStore.uid("JOB"), ...payload };
        st.jobs.unshift(newJob);
        window.SkillMatchStore.addNotification("new_job", `New Job Posted: ${newJob.title}`, `${newJob.company} posted ${newJob.title} in ${newJob.city} (${newJob.workMode}).`, `#/job/${newJob.id}`);
        window.SkillMatchApp.toast(`Published "${newJob.title}"! New-job notification dispatched.`);
      }
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    });

    document.getElementById("rj-clear-btn").addEventListener("click", () => window.SkillMatchApp.rerender());

    body.querySelectorAll(".js-edit-job").forEach(b => b.addEventListener("click", () => {
      const j = st.jobs.find(x => x.id === b.dataset.jid);
      if (!j) return;
      document.getElementById("job-form-heading").textContent = "Edit Job: " + j.id;
      document.getElementById("rj-edit-id").value = j.id;
      document.getElementById("rj-title").value = j.title;
      document.getElementById("rj-role").value = j.role;
      document.getElementById("rj-city").value = j.city;
      document.getElementById("rj-mode").value = j.workMode;
      document.getElementById("rj-emp").value = j.employment;
      document.getElementById("rj-smin").value = j.salaryMin;
      document.getElementById("rj-smax").value = j.salaryMax;
      document.getElementById("rj-emin").value = j.expMin;
      document.getElementById("rj-emax").value = j.expMax;
      document.getElementById("rj-skills").value = (j.skills || []).join(", ");
      document.getElementById("rj-desc").value = j.description;
      window.scrollTo({ top: 180, behavior: "smooth" });
    }));

    body.querySelectorAll(".js-del-job").forEach(b => b.addEventListener("click", () => {
      st.jobs = st.jobs.filter(x => x.id !== b.dataset.jid);
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Job posting deleted.");
      window.SkillMatchApp.rerender();
    }));
  }

  function renderApplicantsTab(body, st) {
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-7">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Submitted Job Applications (#61, #66, #67)</h4></div>
            ${st.applications.map(app => {
              const job = st.jobs.find(j => j.id === app.jobId) || { title: app.jobId };
              return `
                <div class="py-3" style="border-bottom:1px solid var(--sm-border);">
                  <div class="d-flex flex-wrap justify-content-between align-items-center" style="gap:8px;">
                    <div>
                      <strong>${esc(app.applicantName)}</strong> &rarr; <em>${esc(job.title)}</em>
                      <span class="sm-match-badge sm-match-high ml-1">${app.matchScore}% Match</span>
                      <div style="font-size:12px;color:var(--sm-muted);">${esc(app.applicantEmail)} &bull; Status: <strong>${esc(app.status)}</strong></div>
                    </div>
                    <div class="d-flex flex-wrap" style="gap:5px;">
                      <button type="button" class="sm-btn-primary sm-btn-sm js-app-shortlist" data-aid="${app.id}">Shortlist</button>
                      <button type="button" class="sm-btn-outline sm-btn-sm js-app-schedule" data-aid="${app.id}">Schedule Interview</button>
                      <button type="button" class="sm-btn-outline sm-btn-sm js-app-reject" data-aid="${app.id}">Reject</button>
                    </div>
                  </div>
                </div>
              `;
            }).join("") || "<p class='text-muted'>No applications yet.</p>"}
          </div>
        </div>

        <div class="col-lg-5">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Scheduled Interviews (#69)</h4></div>
            ${st.interviews.map(iv => `
              <div class="py-2" style="border-bottom:1px solid var(--sm-border);font-size:13px;">
                <strong>${esc(iv.candidateName)}</strong> &mdash; ${esc(iv.jobTitle)}
                <div>${esc(iv.date)} ${esc(iv.time)} &bull; ${esc(iv.mode)} &bull; <span class="sm-skill-pill matched">${esc(iv.status)}</span></div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll(".js-app-shortlist").forEach(b => b.addEventListener("click", () => {
      const app = st.applications.find(a => a.id === b.dataset.aid);
      if (app) {
        app.status = "Shortlisted";
        app.history.push({ date: window.SkillMatchStore.nowStr(), event: "Shortlisted by Recruiter" });
        window.SkillMatchStore.addNotification("status", "Application Shortlisted!", `${app.applicantName}'s application ${app.id} was shortlisted.`, "#/seeker?tab=applications");
        window.SkillMatchStore.notify();
        window.SkillMatchApp.toast("Candidate shortlisted & notified!");
        window.SkillMatchApp.rerender();
      }
    }));

    body.querySelectorAll(".js-app-reject").forEach(b => b.addEventListener("click", () => {
      const app = st.applications.find(a => a.id === b.dataset.aid);
      if (app) {
        app.status = "Rejected";
        app.history.push({ date: window.SkillMatchStore.nowStr(), event: "Closed by Recruiter" });
        window.SkillMatchStore.addNotification("status", "Application Update", `Status updated for ${app.id}.`, "#/seeker?tab=applications");
        window.SkillMatchStore.notify();
        window.SkillMatchApp.toast("Application status updated.");
        window.SkillMatchApp.rerender();
      }
    }));

    body.querySelectorAll(".js-app-schedule").forEach(b => b.addEventListener("click", () => {
      const app = st.applications.find(a => a.id === b.dataset.aid);
      const job = st.jobs.find(j => j.id === app.jobId) || { title: app.jobId, company: "Company" };
      openScheduleModal(app.candidateId, app.applicantName, job);
    }));
  }

  function renderMessagingTab(body, st) {
    body.innerHTML = `
      <div class="sm-card">
        <div class="sm-card-header"><h4 class="sm-card-title">Recruiter-Candidate Messaging (#70, #101)</h4></div>
        <div style="max-height:340px;overflow-y:auto;padding:12px;background:var(--sm-surface-alt);border-radius:8px;margin-bottom:14px;">
          ${st.messages.map(m => `
            <div class="mb-2 p-3" style="border-radius:8px;background:${m.sender === "recruiter" ? "rgba(31,43,123,0.1)" : "var(--sm-surface)"};border:1px solid var(--sm-border);">
              <div class="d-flex justify-content-between" style="font-size:12px;">
                <strong>${esc(m.sender === "recruiter" ? m.recruiterName : m.candidateName)} &rarr; ${esc(m.candidateName)}</strong>
                <span class="text-muted">${esc(m.timestamp)}</span>
              </div>
              <div class="mt-1" style="font-size:14px;">${esc(m.text)}</div>
            </div>
          `).join("")}
        </div>
        <form id="rec-msg-form" class="row" style="row-gap:8px;">
          <div class="col-md-3"><input type="text" id="rm-cid" class="sm-input" value="${esc(st.seekerProfile.linkedCandidateId || "CAND-0007")}" placeholder="Candidate ID"></div>
          <div class="col-md-7"><input type="text" id="rm-text" class="sm-input" placeholder="Write interview invite or message to candidate..." required></div>
          <div class="col-md-2"><button type="submit" class="sm-btn-primary w-100 justify-content-center">Send</button></div>
        </form>
      </div>
    `;

    document.getElementById("rec-msg-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const cid = document.getElementById("rm-cid").value.trim().toUpperCase();
      const cand = (window.SKILLMATCH_CANDIDATES || []).find(c => c.id === cid) || { id: cid, name: st.seekerProfile.fullName };
      const text = document.getElementById("rm-text").value.trim();
      st.messages.push({
        id: window.SkillMatchStore.uid("MSG"),
        threadId: "THREAD-" + cid,
        jobId: "JOB-101",
        candidateId: cid,
        candidateName: cand.name,
        recruiterName: st.currentUser.name,
        sender: "recruiter",
        text,
        timestamp: window.SkillMatchStore.nowStr()
      });
      window.SkillMatchStore.addNotification("message", `New Message from ${st.currentUser.name}`, text.slice(0, 90), "#/seeker?tab=messages");
      window.SkillMatchStore.notify();
      window.SkillMatchApp.rerender();
    });
  }

  function renderCompanyAnalyticsTab(body, st, company) {
    const mkt = window.SkillMatchAI.computeMarketAnalytics(st.jobs);
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Company Profile Management (#57)</h4></div>
            <form id="co-prof-form">
              <div class="form-group"><label>Company Name</label><input type="text" id="co-name" class="sm-input" value="${esc(company.name)}"></div>
              <div class="row">
                <div class="col-6 form-group"><label>Industry</label><input type="text" id="co-ind" class="sm-input" value="${esc(company.industry)}"></div>
                <div class="col-6 form-group"><label>City</label><input type="text" id="co-city" class="sm-input" value="${esc(company.city)}"></div>
              </div>
              <div class="form-group"><label>Website</label><input type="text" id="co-web" class="sm-input" value="${esc(company.website)}"></div>
              <div class="form-group"><label>Description</label><textarea id="co-desc" class="sm-textarea" rows="3">${esc(company.description)}</textarea></div>
              <button type="submit" class="sm-btn-primary">Save Company Profile</button>
            </form>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Recruitment Analytics (#71)</h4></div>
            <div class="sm-kpi-grid">
              <div class="sm-kpi-card"><div class="sm-kpi-val">${st.jobs.length}</div><div class="sm-kpi-lbl">Posted Jobs</div></div>
              <div class="sm-kpi-card"><div class="sm-kpi-val">${st.applications.length}</div><div class="sm-kpi-lbl">Applicants</div></div>
              <div class="sm-kpi-card"><div class="sm-kpi-val">${st.interviews.length}</div><div class="sm-kpi-lbl">Interviews</div></div>
              <div class="sm-kpi-card"><div class="sm-kpi-val">1,000</div><div class="sm-kpi-lbl">Talent Pool</div></div>
            </div>
            <h6>Talent Distribution Across Cities</h6>
            ${Object.entries(mkt.cityCounts).slice(0, 6).map(([c, cnt]) => `
              <div class="sm-bar-row">
                <div class="sm-bar-label"><span>${esc(c)}</span><span>${cnt} profiles</span></div>
                <div class="sm-progress-track"><div class="sm-progress-fill" style="width:${Math.round((cnt / 120) * 100)}%"></div></div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    document.getElementById("co-prof-form").addEventListener("submit", (e) => {
      e.preventDefault();
      company.name = document.getElementById("co-name").value.trim();
      company.industry = document.getElementById("co-ind").value.trim();
      company.city = document.getElementById("co-city").value.trim();
      company.website = document.getElementById("co-web").value.trim();
      company.description = document.getElementById("co-desc").value.trim();
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Company Profile saved!");
    });
  }

  function openScheduleModal(candidateId, candidateName, job) {
    const st = window.SkillMatchStore.getState();
    window.SkillMatchExtras.openModal(`
      <h4 style="font-weight:700;"><i class="fas fa-calendar-alt text-danger"></i> Schedule Interview (#69)</h4>
      <p>Candidate: <strong>${esc(candidateName)}</strong> (${esc(candidateId)}) &bull; Role: <strong>${esc(job.title)}</strong></p>
      <div class="row">
        <div class="col-6 form-group"><label>Date</label><input type="date" id="iv-m-date" class="sm-input" value="2026-12-22"></div>
        <div class="col-6 form-group"><label>Time</label><input type="time" id="iv-m-time" class="sm-input" value="14:30"></div>
        <div class="col-6 form-group"><label>Mode</label><select id="iv-m-mode" class="sm-select"><option>Video Call (WebRTC / Meet)</option><option>On-site Office</option><option>Phone Screen</option></select></div>
        <div class="col-6 form-group"><label>Round Type</label><select id="iv-m-type" class="sm-select"><option>Technical AI Round</option><option>HR Culture Fit</option><option>Final Executive</option></select></div>
      </div>
      <div class="form-group"><label>Notes / Agenda</label><input type="text" id="iv-m-notes" class="sm-input" value="Discuss past projects and technical architecture."></div>
      <button type="button" class="sm-btn-primary" id="iv-m-save">Send Interview Invitation</button>
    `);
    document.getElementById("iv-m-save").addEventListener("click", () => {
      const iv = {
        id: window.SkillMatchStore.uid("INT"),
        jobId: job.id || "JOB-101",
        jobTitle: job.title,
        company: job.company || "Arbisoft AI Labs",
        candidateId,
        candidateName,
        date: document.getElementById("iv-m-date").value,
        time: document.getElementById("iv-m-time").value,
        mode: document.getElementById("iv-m-mode").value,
        type: document.getElementById("iv-m-type").value,
        status: "Invited",
        notes: document.getElementById("iv-m-notes").value
      };
      st.interviews.unshift(iv);
      window.SkillMatchStore.addNotification("interview", `Interview Invite: ${job.title}`, `${candidateName} invited for ${iv.date} at ${iv.time}.`, "#/seeker?tab=applications");
      window.SkillMatchStore.notify();
      window.SkillMatchExtras.closeModal();
      window.SkillMatchApp.toast(`Interview invitation sent to ${candidateName}!`);
      window.SkillMatchApp.rerender();
    });
  }

  function bindCandidateActions(scope, st, refreshCb) {
    const cands = window.SKILLMATCH_CANDIDATES || [];
    scope.querySelectorAll(".js-view-cand").forEach(b => b.addEventListener("click", () => {
      const c = cands.find(x => x.id === b.dataset.cid);
      if (!c) return;
      const job = b.dataset.jid ? st.jobs.find(j => j.id === b.dataset.jid) : null;
      const m = job ? window.SkillMatchAI.computeMatch(c, job) : null;
      window.SkillMatchExtras.openModal(`
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h4 style="margin:0;font-weight:700;">${esc(c.name)} (${c.id})</h4>
          ${m ? window.SkillMatchPublic.matchBadgeHtml(m.score) : ""}
        </div>
        <p class="text-muted">${esc(c.role)} &bull; ${esc(c.city)} &bull; ${esc(c.workMode)} (${esc(c.employment)})</p>
        <div class="row mb-3" style="font-size:13px;">
          <div class="col-6"><strong>Email:</strong> ${esc(c.email)}</div>
          <div class="col-6"><strong>Experience:</strong> ${c.expYears} yrs</div>
          <div class="col-6"><strong>Education:</strong> ${esc(c.education)}</div>
          <div class="col-6"><strong>Institution:</strong> ${esc(c.institution)}</div>
          <div class="col-6"><strong>Expected Salary:</strong> ${esc(c.salaryText)}/mo</div>
          <div class="col-6"><strong>Availability:</strong> ${esc(c.availability)}</div>
          <div class="col-6"><strong>Languages:</strong> ${esc(c.languages.join(", "))}</div>
          <div class="col-6"><strong>Certification:</strong> ${esc(c.certification)}</div>
        </div>
        <h6>Skills</h6>
        <div class="mb-3">${c.skills.map(s => `<span class="sm-skill-pill matched">${esc(s)}</span>`).join("")}</div>
        ${m ? `<h6>Explainable Match Reasons for ${esc(job.title)}</h6><ul style="font-size:13px;padding-left:18px;">${m.reasons.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
        <div class="d-flex flex-wrap mt-3" style="gap:8px;">
          <button type="button" class="sm-btn-primary sm-btn-sm" id="modal-dl-cand-cv"><i class="fas fa-download"></i> Download CV</button>
          <button type="button" class="sm-btn-outline sm-btn-sm" id="modal-sched-cand"><i class="fas fa-calendar"></i> Schedule Interview</button>
        </div>
      `);
      document.getElementById("modal-dl-cand-cv").addEventListener("click", () => window.SkillMatchFiles.downloadCandidateResume(c));
      document.getElementById("modal-sched-cand").addEventListener("click", () => openScheduleModal(c.id, c.name, job || st.jobs[0]));
    }));

    scope.querySelectorAll(".js-dl-cand").forEach(b => b.addEventListener("click", () => {
      const c = cands.find(x => x.id === b.dataset.cid);
      if (c) window.SkillMatchFiles.downloadCandidateResume(c);
    }));

    scope.querySelectorAll(".js-shortlist-cand").forEach(b => b.addEventListener("click", () => {
      const jid = b.dataset.jid;
      const cid = b.dataset.cid;
      if (!st.recruiterShortlists[jid]) st.recruiterShortlists[jid] = [];
      if (!st.recruiterShortlists[jid].includes(cid)) {
        st.recruiterShortlists[jid].push(cid);
        window.SkillMatchStore.addNotification("status", `Shortlisted ${cid}`, `Candidate ${cid} shortlisted for ${jid}.`, "#/recruiter");
        window.SkillMatchApp.toast(`Shortlisted ${cid}!`);
      } else {
        st.recruiterShortlists[jid] = st.recruiterShortlists[jid].filter(x => x !== cid);
      }
      window.SkillMatchStore.notify();
      refreshCb();
    }));

    scope.querySelectorAll(".js-reject-cand").forEach(b => b.addEventListener("click", () => {
      const jid = b.dataset.jid;
      const cid = b.dataset.cid;
      if (!st.recruiterRejects[jid]) st.recruiterRejects[jid] = [];
      if (!st.recruiterRejects[jid].includes(cid)) st.recruiterRejects[jid].push(cid);
      window.SkillMatchStore.notify();
      refreshCb();
    }));

    scope.querySelectorAll(".js-msg-cand").forEach(b => b.addEventListener("click", () => {
      const c = cands.find(x => x.id === b.dataset.cid);
      if (!c) return;
      window.SkillMatchExtras.openModal(`
        <h4 style="font-weight:700;">Message ${esc(c.name)} (${c.id})</h4>
        <textarea id="quick-cand-msg" class="sm-textarea mb-3" rows="4">Hi ${esc(c.name)}, we reviewed your ${esc(c.role)} profile and would love to invite you for an interview.</textarea>
        <button type="button" class="sm-btn-primary" id="quick-cand-send">Send Message</button>
      `);
      document.getElementById("quick-cand-send").addEventListener("click", () => {
        const text = document.getElementById("quick-cand-msg").value.trim();
        st.messages.push({
          id: window.SkillMatchStore.uid("MSG"),
          threadId: "THREAD-" + c.id,
          jobId: b.dataset.jid || "JOB-101",
          candidateId: c.id,
          candidateName: c.name,
          recruiterName: st.currentUser.name,
          sender: "recruiter",
          text,
          timestamp: window.SkillMatchStore.nowStr()
        });
        window.SkillMatchStore.notify();
        window.SkillMatchExtras.closeModal();
        window.SkillMatchApp.toast(`Message sent to ${c.name}!`);
      });
    }));
  }

  return { render };
})();
