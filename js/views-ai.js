// AI Studio (#11-30, #84-95): Resume Parser/Analyzer/Tailorer, Cover Letter, Skill Gap & 8-Week Roadmap,
// Salary & Career Path Prediction, JD & Fraud Analyzer, Mock/Voice/Safeguarded-Camera Interview, Job Market & Skill Demand Analytics
window.SkillMatchAIStudio = (function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  let activeCamStream = null;
  let activeCamTimer = null;

  function stopMedia() {
    if (activeCamTimer) { clearInterval(activeCamTimer); activeCamTimer = null; }
    if (activeCamStream) {
      activeCamStream.getTracks().forEach(t => t.stop());
      activeCamStream = null;
    }
  }

  function render(container, queryObj) {
    stopMedia();
    const st = window.SkillMatchStore.getState();
    const tab = queryObj.tab || "resume";

    container.innerHTML = `
      <div class="sm-sub-hero" style="background-image:url('assets/img/hero/about.jpg')">
        <div class="container">
          <h2>AI Career &amp; Matchmaking Studio</h2>
          <p>Resume Intelligence, Tailoring, Skill Gap Roadmaps, Empirical Salary Forecasts, Mock/Voice Interviews &amp; Market Analytics.</p>
        </div>
      </div>

      <div class="container py-5">
        <div class="sm-tabs">
          ${[
            ["resume", "fa-file-alt", "Resume Parser, Analyzer & Tailorer"],
            ["cover", "fa-pen-nib", "Cover Letter & JD Analyzer"],
            ["gap", "fa-road", "Skill Gap & Learning Roadmap"],
            ["salary", "fa-coins", "Salary & Career Predictor"],
            ["interview", "fa-microphone-alt", "AI Mock & Voice Interview"],
            ["market", "fa-chart-bar", "Market & Skill Demand Analytics"]
          ].map(([id, ico, lbl]) => `
            <button type="button" class="sm-tab-btn ${tab === id ? "active" : ""}" data-aitab="${id}">
              <i class="fas ${ico}"></i> ${lbl}
            </button>
          `).join("")}
        </div>
        <div id="ai-studio-body"></div>
      </div>
    `;

    container.querySelectorAll("[data-aitab]").forEach(b => b.addEventListener("click", () => {
      stopMedia();
      location.hash = "#/ai-studio?tab=" + b.dataset.aitab;
    }));

    const body = document.getElementById("ai-studio-body");
    if (tab === "resume") renderResumeTab(body, st);
    else if (tab === "cover") renderCoverJdTab(body, st);
    else if (tab === "gap") renderGapRoadmapTab(body, st);
    else if (tab === "salary") renderSalaryCareerTab(body, st);
    else if (tab === "interview") renderInterviewTab(body, st, queryObj.job);
    else if (tab === "market") renderMarketTab(body, st);
  }

  function renderResumeTab(body, st) {
    const prof = st.seekerProfile;
    const analysis = window.SkillMatchAI.analyzeResume(prof.resume.rawText || prof.summary, prof.targetRole);
    const activeJobs = st.jobs.filter(j => j.status === "Approved");

    body.innerHTML = `
      <div class="row">
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">1. AI Resume Parser &amp; Skill Extractor (#11, #13)</h4></div>
            <div class="form-group">
              <label>Upload PDF / DOCX / TXT Resume</label>
              <input type="file" id="ai-cv-file" accept=".pdf,.docx,.txt,.md" class="sm-input">
            </div>
            <div class="form-group">
              <label>Or Paste Resume Text</label>
              <textarea id="ai-cv-text" class="sm-textarea" rows="8">${esc(prof.resume.rawText || prof.summary)}</textarea>
            </div>
            <div class="d-flex flex-wrap" style="gap:8px;">
              <button type="button" id="ai-analyze-cv-btn" class="sm-btn-primary"><i class="fas fa-cogs"></i> Run AI Parse &amp; Analysis</button>
              <button type="button" id="ai-sync-cv-btn" class="sm-btn-outline"><i class="fas fa-sync"></i> Sync Extracted Skills to Profile</button>
            </div>
          </div>

          <!-- Resume-to-Job Tailoring (#93) -->
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">2. AI Resume-to-Job Tailoring (#93)</h4></div>
            <div class="d-flex" style="gap:8px;">
              <select id="tailor-job-sel" class="sm-select">
                ${activeJobs.map(j => `<option value="${j.id}">${esc(j.title)} — ${esc(j.company)}</option>`).join("")}
              </select>
              <button type="button" id="tailor-run-btn" class="sm-btn-primary">Tailor</button>
            </div>
            <div id="tailor-output" class="mt-3"></div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="sm-card" id="ai-resume-scorecard">
            <div class="sm-card-header">
              <h4 class="sm-card-title">AI Resume Analyzer Scorecard (#12, #21)</h4>
              <span class="sm-match-badge ${analysis.overallScore >= 75 ? "sm-match-high" : "sm-match-mid"}">${analysis.overallScore} / 100</span>
            </div>
            <div class="row mb-3">
              <div class="col-4 text-center"><div class="sm-kpi-val">${analysis.atsScore}%</div><div class="sm-kpi-lbl">ATS Structure</div></div>
              <div class="col-4 text-center"><div class="sm-kpi-val">${analysis.keywordDensity}%</div><div class="sm-kpi-lbl">Role Keywords</div></div>
              <div class="col-4 text-center"><div class="sm-kpi-val">${analysis.impactScore}%</div><div class="sm-kpi-lbl">Impact Verbs</div></div>
            </div>
            <h6>Extracted Skills (${analysis.parsed.skills.length})</h6>
            <div class="mb-3">${analysis.parsed.skills.map(s => `<span class="sm-skill-pill matched">${esc(s)}</span>`).join("") || "None detected yet"}</div>
            <h6>Missing High-Demand Keywords for ${esc(prof.targetRole)}</h6>
            <div class="mb-3">${analysis.missingExpected.map(s => `<span class="sm-skill-pill missing">${esc(s)}</span>`).join("") || "<span class='text-success'>All core keywords present!</span>"}</div>
            <h6>AI Improvement Suggestions (#21)</h6>
            ${analysis.suggestions.map(sg => `
              <div class="p-3 mb-2" style="background:var(--sm-surface-alt);border-radius:6px;border-left:3px solid #fb246a;font-size:13px;">
                <strong>[${esc(sg.priority)}] ${esc(sg.section)}:</strong> ${esc(sg.issue)}
                <div class="mt-1 text-success"><strong>AI Rewrite:</strong> ${esc(sg.rewrite)}</div>
              </div>
            `).join("") || `<p class="text-success">Excellent ATS formatting and metrics!</p>`}
          </div>
        </div>
      </div>
    `;

    document.getElementById("ai-cv-file").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const txt = await window.SkillMatchFiles.parseUploadedFile(f);
      document.getElementById("ai-cv-text").value = txt;
      prof.resume.fileName = f.name;
      prof.resume.rawText = txt;
      window.SkillMatchStore.trackAI("resumeParses", 1);
      window.SkillMatchApp.toast(`Loaded "${f.name}" — click Run AI Parse & Analysis.`);
    });

    document.getElementById("ai-analyze-cv-btn").addEventListener("click", () => {
      prof.resume.rawText = document.getElementById("ai-cv-text").value;
      window.SkillMatchStore.trackAI("resumeParses", 1);
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Resume analyzed with ATS & NLP engine!");
      window.SkillMatchApp.rerender();
    });

    document.getElementById("ai-sync-cv-btn").addEventListener("click", () => {
      const parsed = window.SkillMatchAI.parseResumeText(document.getElementById("ai-cv-text").value);
      parsed.skills.forEach(s => {
        if (!prof.skills.some(x => x.name.toLowerCase() === s.toLowerCase())) prof.skills.push({ name: s, level: "Intermediate" });
      });
      if (parsed.city) prof.city = parsed.city;
      if (parsed.targetRole) prof.targetRole = parsed.targetRole;
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast(`Synced ${parsed.skills.length} extracted skills into your profile!`);
    });

    document.getElementById("tailor-run-btn").addEventListener("click", () => {
      const job = st.jobs.find(j => j.id === document.getElementById("tailor-job-sel").value);
      if (!job) return;
      const res = window.SkillMatchAI.tailorResumeToJob(prof, job);
      document.getElementById("tailor-output").innerHTML = `
        <div class="p-3" style="background:var(--sm-surface-alt);border-radius:6px;font-size:13px;">
          <div class="mb-2"><strong>Estimated ATS Lift:</strong> ${res.beforeScore}% &rarr; <span class="text-success font-weight-bold">${res.afterScore}%</span></div>
          <p><strong>Tailored Summary:</strong> ${esc(res.tailoredSummary)}</p>
          <ul style="padding-left:18px;">${res.tailoredBullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>
          <button type="button" class="sm-btn-primary sm-btn-sm" id="print-tailored-cv">Print Tailored PDF Resume</button>
        </div>
      `;
      document.getElementById("print-tailored-cv").addEventListener("click", () => window.SkillMatchFiles.openPrintResume(prof, res));
    });
  }

  function renderCoverJdTab(body, st) {
    const activeJobs = st.jobs.filter(j => j.status === "Approved");
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">AI Cover Letter Generator (#22)</h4></div>
            <div class="row mb-2" style="row-gap:8px;">
              <div class="col-md-7">
                <select id="cl-job" class="sm-select">${activeJobs.map(j => `<option value="${j.id}">${esc(j.title)} — ${esc(j.company)}</option>`).join("")}</select>
              </div>
              <div class="col-md-5">
                <select id="cl-tone" class="sm-select">
                  <option>Professional</option><option>Enthusiastic</option><option>Executive</option><option>Concise</option>
                </select>
              </div>
            </div>
            <button type="button" id="cl-gen-btn" class="sm-btn-primary mb-3"><i class="fas fa-magic"></i> Generate Cover Letter</button>
            <textarea id="cl-output" class="sm-textarea" rows="11" placeholder="Click Generate Cover Letter..."></textarea>
            <div class="mt-2 d-flex" style="gap:8px;">
              <button type="button" id="cl-dl-btn" class="sm-btn-outline sm-btn-sm"><i class="fas fa-download"></i> Download .TXT</button>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">AI Job Description &amp; Fraud Analyzer (#28, #92)</h4></div>
            <textarea id="jd-paste" class="sm-textarea mb-3" rows="6" placeholder="Paste any job description here to extract skills, check fair PKR salary, and scan for scams...">Looking for a Machine Learning Engineer in Lahore (Hybrid). Required: Python, TensorFlow, NLP, Pandas, SQL. 3+ years experience. Monthly salary PKR 180,000 - 270,000.</textarea>
            <div class="d-flex flex-wrap mb-3" style="gap:8px;">
              <button type="button" id="jd-run-btn" class="sm-btn-primary sm-btn-sm">Analyze JD &amp; Fraud Risk</button>
              <button type="button" id="jd-sample-scam-btn" class="sm-btn-outline sm-btn-sm">Load Suspicious Sample</button>
            </div>
            <div id="jd-result"></div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("cl-gen-btn").addEventListener("click", () => {
      const job = st.jobs.find(j => j.id === document.getElementById("cl-job").value);
      const tone = document.getElementById("cl-tone").value;
      if (!job) return;
      window.SkillMatchStore.trackAI("coverLetters", 1);
      document.getElementById("cl-output").value = window.SkillMatchAI.generateCoverLetter(st.seekerProfile, job, tone);
    });
    document.getElementById("cl-dl-btn").addEventListener("click", () => {
      window.SkillMatchFiles.downloadBlob("AI_Cover_Letter.txt", document.getElementById("cl-output").value);
    });

    function runJdScan() {
      window.SkillMatchStore.trackAI("jdAnalyses", 1);
      window.SkillMatchStore.trackAI("fraudScans", 1);
      const res = window.SkillMatchAI.analyzeJobDescription(document.getElementById("jd-paste").value);
      const riskCls = res.fraud.riskScore >= 55 ? "sm-fraud-badge" : (res.fraud.riskScore >= 30 ? "sm-match-low" : "sm-match-high");
      document.getElementById("jd-result").innerHTML = `
        <div class="p-3" style="background:var(--sm-surface-alt);border-radius:6px;font-size:13px;">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <strong>Inferred Role: ${esc(res.inferredRole)}</strong>
            <span class="sm-match-badge ${riskCls}">${esc(res.fraud.verdict)} (Risk ${res.fraud.riskScore}%)</span>
          </div>
          <p class="mb-2"><strong>Fair PKR Benchmark:</strong> PKR ${esc(res.fairSalaryPkr)}/mo &bull; <strong>City:</strong> ${esc(res.city)}</p>
          <div class="mb-2"><strong>Extracted Skills:</strong> ${res.requiredSkills.map(s => `<span class="sm-skill-pill matched">${esc(s)}</span>`).join("")}</div>
          ${res.fraud.flags.length ? `<ul class="text-danger mb-0 pl-3">${res.fraud.flags.map(f => `<li>${esc(f)}</li>`).join("")}</ul>` : `<div class="text-success"><i class="fas fa-check-circle"></i> No scam or upfront-fee red flags found.</div>`}
        </div>
      `;
    }
    document.getElementById("jd-run-btn").addEventListener("click", runJdScan);
    document.getElementById("jd-sample-scam-btn").addEventListener("click", () => {
      document.getElementById("jd-paste").value = "URGENT HIRING TODAY ONLY!! Earn 400,000 PKR weekly guaranteed income! No interview needed! Send PKR 5,000 refundable registration fee via WhatsApp +92-300-0000000 immediately.";
      runJdScan();
    });
    runJdScan();
  }

  function renderGapRoadmapTab(body, st) {
    const prof = st.seekerProfile;
    let selectedRole = prof.targetRole;

    function drawGap(role) {
      const gap = window.SkillMatchAI.analyzeSkillGap(prof, role);
      const roadmap = window.SkillMatchAI.generateLearningRoadmap(gap.missing, role);
      const tracks = window.SkillMatchAI.recommendCareerTracks(prof);

      body.innerHTML = `
        <div class="row">
          <div class="col-lg-5">
            <div class="sm-card">
              <div class="sm-card-header"><h4 class="sm-card-title">AI Skill Gap Analysis (#19)</h4></div>
              <div class="form-group">
                <label>Compare My Profile Against Target Role</label>
                <select id="gap-role-sel" class="sm-select">
                  ${window.SkillMatchAI.ALL_ROLES.map(r => `<option ${role === r ? "selected" : ""}>${r}</option>`).join("")}
                </select>
              </div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <strong>Skill Readiness for ${esc(gap.role)}</strong>
                <span class="sm-match-badge ${gap.readiness >= 70 ? "sm-match-high" : "sm-match-mid"}">${gap.readiness}%</span>
              </div>
              <div class="sm-progress-track mb-3"><div class="sm-progress-fill" style="width:${gap.readiness}%"></div></div>
              <h6>Matched Core Skills</h6>
              <div class="mb-3">${gap.matched.map(s => `<span class="sm-skill-pill matched">${esc(s)}</span>`).join("") || "None yet"}</div>
              <h6>Skill Gaps (Weighted by ${gap.peerCount} Dataset Peers)</h6>
              ${gap.missing.map(m => `
                <div class="d-flex justify-content-between py-1" style="font-size:13px;border-bottom:1px solid var(--sm-border);">
                  <span><span class="sm-skill-pill missing">${esc(m.skill)}</span></span>
                  <span>${m.peerPrevalence}% of ${esc(gap.role)}s have this (${esc(m.priority)})</span>
                </div>
              `).join("") || `<p class="text-success font-weight-bold">Zero skill gaps detected for this role!</p>`}
            </div>

            <!-- AI Career Recommendations (#20) -->
            <div class="sm-card">
              <div class="sm-card-header"><h4 class="sm-card-title">Adjacent Career Tracks (#20)</h4></div>
              ${tracks.map(tr => `
                <div class="d-flex justify-content-between align-items-center py-2" style="border-bottom:1px solid var(--sm-border);font-size:13px;">
                  <div><strong>${esc(tr.role)}</strong><br><small class="text-muted">${esc(tr.transitionEase)} &bull; Median PKR ${tr.medianSalaryPkr.toLocaleString()}/mo</small></div>
                  <span class="sm-match-badge sm-match-mid">${tr.skillFitPct}% Fit</span>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="col-lg-7">
            <div class="sm-card">
              <div class="sm-card-header">
                <h4 class="sm-card-title"><i class="fas fa-road text-danger"></i> Personalized 8-Week Learning Roadmap (#29)</h4>
              </div>
              ${roadmap.map((wk, idx) => {
                const key = `${role}_${idx}`;
                const done = !!(prof.roadmapProgress && prof.roadmapProgress[key]);
                return `
                  <div class="p-3 mb-3" style="border:1px solid var(--sm-border);border-radius:8px;background:${done ? "rgba(16,185,129,0.08)" : "var(--sm-surface-alt)"};">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <strong style="color:var(--sm-indigo);">${esc(wk.week)}: ${esc(wk.focus)}</strong>
                      <label style="font-size:12px;cursor:pointer;margin:0;">
                        <input type="checkbox" class="js-roadmap-chk" data-key="${esc(key)}" ${done ? "checked" : ""}> Mark Completed
                      </label>
                    </div>
                    <p class="mb-1" style="font-size:13px;">${esc(wk.milestone)}</p>
                    <div style="font-size:12px;color:var(--sm-accent);font-weight:600;"><i class="fas fa-laptop-code"></i> ${esc(wk.project)}</div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;

      document.getElementById("gap-role-sel").addEventListener("change", (e) => {
        selectedRole = e.target.value;
        drawGap(selectedRole);
      });
      body.querySelectorAll(".js-roadmap-chk").forEach(cb => cb.addEventListener("change", () => {
        if (!prof.roadmapProgress) prof.roadmapProgress = {};
        prof.roadmapProgress[cb.dataset.key] = cb.checked;
        window.SkillMatchStore.notify();
        drawGap(selectedRole);
      }));
    }

    drawGap(selectedRole);
  }

  function renderSalaryCareerTab(body, st) {
    const prof = st.seekerProfile;
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-5">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">AI Salary Predictor (#27)</h4></div>
            <p style="font-size:12px;color:var(--sm-muted);">Benchmarked directly across the 1,000 synthetic profiles in <code>skillmatch_ai_synthetic_candidates_1000.pdf</code>.</p>
            <div class="form-group"><label>Role</label><select id="sal-role" class="sm-select">${window.SkillMatchAI.ALL_ROLES.map(r => `<option ${prof.targetRole === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>
            <div class="form-group"><label>City</label><select id="sal-city" class="sm-select">${window.SkillMatchAI.ALL_CITIES.map(c => `<option ${prof.city === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
            <div class="form-group"><label>Experience (Years)</label><input type="number" id="sal-exp" min="0" max="15" value="${prof.expYears}" class="sm-input"></div>
            <div class="form-group"><label>Work Mode</label><select id="sal-mode" class="sm-select">${["Remote", "Hybrid", "On-site"].map(m => `<option ${prof.preferences.workMode === m ? "selected" : ""}>${m}</option>`).join("")}</select></div>
            <div class="form-group"><label>Certification</label><select id="sal-cert" class="sm-select">
              <option>No formal certification</option>
              <option selected>AWS Cloud Practitioner</option>
              <option>IBM AI Engineering</option>
              <option>Google UX Design Certificate</option>
              <option>Google Data Analytics Certificate</option>
            </select></div>
            <button type="button" id="sal-calc-btn" class="sm-btn-primary w-100 justify-content-center">Predict Monthly PKR Salary</button>
          </div>
        </div>

        <div class="col-lg-7">
          <div class="sm-card" id="sal-result-card"></div>
          <div class="sm-card" id="career-path-card"></div>
        </div>
      </div>
    `;

    function updatePred() {
      const role = document.getElementById("sal-role").value;
      const city = document.getElementById("sal-city").value;
      const expYears = Number(document.getElementById("sal-exp").value || 0);
      const workMode = document.getElementById("sal-mode").value;
      const certification = document.getElementById("sal-cert").value;
      const pred = window.SkillMatchAI.predictSalary({ role, city, expYears, workMode, certification });
      const path = window.SkillMatchAI.predictCareerPath(role, expYears);

      document.getElementById("sal-result-card").innerHTML = `
        <div class="sm-card-header">
          <h4 class="sm-card-title">Predicted Monthly Salary: ${esc(role)}</h4>
          <span class="sm-skill-pill matched">${pred.sampleSize} Dataset Peers</span>
        </div>
        <div class="sm-kpi-grid">
          <div class="sm-kpi-card"><div class="sm-kpi-val">PKR ${pred.p25.toLocaleString()}</div><div class="sm-kpi-lbl">25th Percentile</div></div>
          <div class="sm-kpi-card" style="border-left-color:#10b981;"><div class="sm-kpi-val">PKR ${pred.p50.toLocaleString()}</div><div class="sm-kpi-lbl">Median (P50)</div></div>
          <div class="sm-kpi-card"><div class="sm-kpi-val">PKR ${pred.p75.toLocaleString()}</div><div class="sm-kpi-lbl">75th Percentile</div></div>
        </div>
      `;

      document.getElementById("career-path-card").innerHTML = `
        <div class="sm-card-header"><h4 class="sm-card-title">AI Career Path &amp; Growth Prediction (#26, #90)</h4></div>
        ${path.map((stItem, i) => `
          <div class="d-flex justify-content-between align-items-center py-2" style="border-bottom:1px solid var(--sm-border);">
            <div>
              <span class="sm-skill-pill">${esc(stItem.stage)} (${esc(stItem.years)})</span>
              <strong class="ml-1">${esc(stItem.title)}</strong>
              <div style="font-size:12px;color:var(--sm-muted);">${esc(stItem.unlock)}</div>
            </div>
            <strong style="color:var(--sm-accent);">PKR ${stItem.medianPkr.toLocaleString()}/mo</strong>
          </div>
        `).join("")}
      `;
    }
    document.getElementById("sal-calc-btn").addEventListener("click", updatePred);
    updatePred();
  }

  function renderInterviewTab(body, st, jobId) {
    const prof = st.seekerProfile;
    const job = jobId ? st.jobs.find(j => j.id === jobId) : null;
    const defaultRole = job ? job.role : prof.targetRole;
    const defaultSkills = job ? job.skills : prof.skills.map(s => s.name);

    let questions = window.SkillMatchAI.generateInterviewQuestions(defaultRole, defaultSkills, "Mid-Level");
    let qIdx = 0;
    let sessionScores = [];
    let recognition = null;
    let startTime = Date.now();

    body.innerHTML = `
      <div class="row">
        <div class="col-lg-8">
          <div class="sm-card">
            <div class="sm-card-header">
              <h4 class="sm-card-title"><i class="fas fa-microphone-alt text-danger"></i> AI Mock, Voice &amp; Technical Interview (#24, #25, #84-88)</h4>
              <div class="d-flex" style="gap:6px;">
                <select id="iv-role" class="sm-select" style="width:190px;">${window.SkillMatchAI.ALL_ROLES.map(r => `<option ${defaultRole === r ? "selected" : ""}>${r}</option>`).join("")}</select>
                <select id="iv-diff" class="sm-select" style="width:120px;"><option>Junior</option><option selected>Mid-Level</option><option>Senior</option></select>
                <button type="button" id="iv-restart-btn" class="sm-btn-outline sm-btn-sm">New Set</button>
              </div>
            </div>

            <div id="iv-question-box" class="p-3 mb-3" style="background:var(--sm-surface-soft);border-radius:8px;border-left:4px solid var(--sm-indigo);"></div>

            <div class="d-flex flex-wrap mb-2" style="gap:8px;">
              <button type="button" id="iv-speak-q" class="sm-btn-outline sm-btn-sm"><i class="fas fa-volume-up"></i> AI Read Question Aloud</button>
              <button type="button" id="iv-voice-start" class="sm-btn-outline sm-btn-sm"><i class="fas fa-microphone"></i> Start Voice Answer (Web Speech)</button>
              <button type="button" id="iv-voice-stop" class="sm-btn-outline sm-btn-sm" style="display:none;"><i class="fas fa-stop"></i> Stop Mic</button>
              <button type="button" id="iv-show-model" class="sm-btn-outline sm-btn-sm"><i class="fas fa-lightbulb"></i> Show Tip &amp; Sample</button>
            </div>

            <textarea id="iv-answer" class="sm-textarea mb-3" rows="5" placeholder="Type or dictate your interview answer using the STAR method (Situation, Task, Action, Result)..."></textarea>
            <div class="d-flex justify-content-between align-items-center">
              <button type="button" id="iv-eval-btn" class="sm-btn-primary"><i class="fas fa-check-circle"></i> Evaluate My Answer with AI Rubric</button>
              <button type="button" id="iv-next-btn" class="sm-btn-outline">Next Question &rarr;</button>
            </div>
            <div id="iv-eval-out" class="mt-3"></div>
          </div>
        </div>

        <!-- Optional Safeguarded Video Expression & Presence Practice (#86) -->
        <div class="col-lg-4">
          <div class="sm-card">
            <div class="sm-card-header"><h5 class="sm-card-title" style="font-size:15px;">Optional Camera Presence Coaching (#86)</h5></div>
            <div class="p-2 mb-3" style="background:rgba(16,185,129,0.09);border:1px solid rgba(16,185,129,0.3);border-radius:6px;font-size:12px;">
              <strong>Privacy Safeguard:</strong> 100% optional self-practice. Runs locally in your browser—no video is uploaded or scored for hiring decisions.
            </div>
            <label class="d-flex align-items-center mb-3" style="gap:8px;font-size:13px;cursor:pointer;">
              <input type="checkbox" id="iv-cam-consent" ${st.consent.webcamSafeguardedPractice ? "checked" : ""}> I explicitly consent to local webcam practice preview
            </label>
            <div class="d-flex mb-2" style="gap:6px;">
              <button type="button" id="iv-cam-start" class="sm-btn-outline sm-btn-sm">Enable Local Camera</button>
              <button type="button" id="iv-cam-stop" class="sm-btn-outline sm-btn-sm" style="display:none;">Turn Off Camera</button>
            </div>
            <video id="iv-video" autoplay muted playsinline style="width:100%;border-radius:8px;background:#0b1224;display:none;"></video>
            <canvas id="iv-canvas" width="160" height="120" style="display:none;"></canvas>
            <div id="iv-cam-feedback" class="mt-2" style="font-size:12px;color:var(--sm-muted);">Camera is off. Enable only if you wish to practice posture &amp; lighting.</div>
          </div>

          <div class="sm-card">
            <h5 style="font-size:15px;font-weight:700;">Session Scorecard</h5>
            <div id="iv-session-summary" style="font-size:13px;color:var(--sm-muted);">Submit answers to track Technical, STAR &amp; Communication scores.</div>
          </div>
        </div>
      </div>
    `;

    function showQuestion() {
      const q = questions[qIdx];
      startTime = Date.now();
      document.getElementById("iv-question-box").innerHTML = `
        <div class="d-flex justify-content-between mb-1" style="font-size:12px;">
          <strong>Question ${qIdx + 1} of ${questions.length} &bull; ${esc(q.type)}</strong>
          <span class="sm-skill-pill">${esc(q.difficulty)}</span>
        </div>
        <div style="font-size:15px;font-weight:700;">${esc(q.question)}</div>
      `;
      document.getElementById("iv-eval-out").innerHTML = "";
    }
    showQuestion();

    document.getElementById("iv-restart-btn").addEventListener("click", () => {
      const r = document.getElementById("iv-role").value;
      const d = document.getElementById("iv-diff").value;
      questions = window.SkillMatchAI.generateInterviewQuestions(r, window.SkillMatchAI.ROLE_DEFAULT_SKILLS[r], d);
      qIdx = 0; sessionScores = [];
      document.getElementById("iv-answer").value = "";
      showQuestion();
    });

    document.getElementById("iv-speak-q").addEventListener("click", () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(questions[qIdx].question);
        u.rate = 0.98;
        window.speechSynthesis.speak(u);
      } else {
        window.SkillMatchApp.toast("Text-to-Speech unavailable in this browser.");
      }
    });

    document.getElementById("iv-voice-start").addEventListener("click", () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        window.SkillMatchApp.toast("Web Speech API unavailable here — type your answer directly.");
        return;
      }
      recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";
      recognition.onresult = (ev) => {
        let txt = "";
        for (let i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript + " ";
        document.getElementById("iv-answer").value = txt.trim();
      };
      recognition.start();
      document.getElementById("iv-voice-start").style.display = "none";
      document.getElementById("iv-voice-stop").style.display = "inline-flex";
      window.SkillMatchApp.toast("Listening... Speak your answer clearly.");
    });

    document.getElementById("iv-voice-stop").addEventListener("click", () => {
      if (recognition) recognition.stop();
      document.getElementById("iv-voice-start").style.display = "inline-flex";
      document.getElementById("iv-voice-stop").style.display = "none";
    });

    document.getElementById("iv-show-model").addEventListener("click", () => {
      const q = questions[qIdx];
      document.getElementById("iv-eval-out").innerHTML = `
        <div class="p-3" style="background:var(--sm-surface-alt);border-radius:6px;font-size:13px;">
          <strong>Tip:</strong> ${esc(q.tip)}<br><br>
          <strong>High-Scoring Model Answer:</strong> ${esc(q.modelAnswer)}
        </div>
      `;
    });

    document.getElementById("iv-eval-btn").addEventListener("click", () => {
      const ans = document.getElementById("iv-answer").value;
      const secs = Math.max(5, Math.round((Date.now() - startTime) / 1000));
      const ev = window.SkillMatchAI.evaluateInterviewAnswer(questions[qIdx], ans, secs);
      window.SkillMatchStore.trackAI("mockInterviews", 1);
      sessionScores.push(ev);
      if (sessionScores.length === 1 || qIdx === questions.length - 1) {
        const avg = Math.round(sessionScores.reduce((a, b) => a + b.overallScore, 0) / sessionScores.length);
        const commAvg = Math.round(sessionScores.reduce((a, b) => a + b.communicationScore, 0) / sessionScores.length);
        st.interviewHistory.unshift({
          id: window.SkillMatchStore.uid("MOCK"),
          role: document.getElementById("iv-role").value,
          mode: recognition ? "Voice + Text" : "Text",
          score: avg,
          communicationScore: commAvg,
          date: window.SkillMatchStore.nowStr().slice(0, 10),
          questionsCount: sessionScores.length
        });
        window.SkillMatchStore.notify();
      }
      document.getElementById("iv-eval-out").innerHTML = `
        <div class="p-3" style="border:1px solid var(--sm-border);border-radius:8px;background:var(--sm-surface-alt);font-size:13px;">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <strong>AI Evaluation Rubric (#25, #87)</strong>
            <span class="sm-match-badge ${ev.overallScore >= 75 ? "sm-match-high" : "sm-match-mid"}">Overall ${ev.overallScore}%</span>
          </div>
          <div class="row mb-2">
            <div class="col-4">Technical: <strong>${ev.technicalScore}%</strong></div>
            <div class="col-4">STAR Structure: <strong>${ev.starScore}%</strong></div>
            <div class="col-4">Communication: <strong>${ev.communicationScore}%</strong></div>
          </div>
          <div class="mb-1">Pace: ${ev.wpm ? ev.wpm + " WPM" : "Typed"} &bull; Filler words: ${ev.fillerCount}</div>
          <div style="color:var(--sm-text);">${esc(ev.feedback)}</div>
        </div>
      `;
      const avgAll = Math.round(sessionScores.reduce((a, b) => a + b.overallScore, 0) / sessionScores.length);
      document.getElementById("iv-session-summary").innerHTML = `
        <div class="sm-kpi-val">${avgAll}%</div>
        <div>Questions evaluated: ${sessionScores.length}/${questions.length}</div>
      `;
    });

    document.getElementById("iv-next-btn").addEventListener("click", () => {
      qIdx = (qIdx + 1) % questions.length;
      document.getElementById("iv-answer").value = "";
      showQuestion();
    });

    // Optional Consent-Based Local Camera Presence Monitor (#86)
    document.getElementById("iv-cam-start").addEventListener("click", async () => {
      const consented = document.getElementById("iv-cam-consent").checked;
      if (!consented) {
        window.SkillMatchApp.toast("Please check explicit consent first to preview local camera coaching.");
        return;
      }
      st.consent.webcamSafeguardedPractice = true;
      st.consent.updatedAt = window.SkillMatchStore.nowStr();
      window.SkillMatchStore.notify();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        document.getElementById("iv-cam-feedback").textContent = "Webcam API unavailable in this environment.";
        return;
      }
      try {
        activeCamStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        const vid = document.getElementById("iv-video");
        vid.srcObject = activeCamStream;
        vid.style.display = "block";
        document.getElementById("iv-cam-start").style.display = "none";
        document.getElementById("iv-cam-stop").style.display = "inline-flex";

        const canvas = document.getElementById("iv-canvas");
        const ctx = canvas.getContext("2d");
        activeCamTimer = setInterval(() => {
          if (vid.readyState < 2) return;
          ctx.drawImage(vid, 0, 0, 160, 120);
          const data = ctx.getImageData(0, 0, 160, 120).data;
          let lum = 0;
          for (let i = 0; i < data.length; i += 16) lum += (data[i] + data[i + 1] + data[i + 2]) / 3;
          const avgLum = Math.round(lum / (data.length / 16));
          const lightTip = avgLum < 65 ? "Lighting looks dim — face a window or lamp." : (avgLum > 220 ? "Very bright — reduce glare." : "Good balanced lighting & camera framing!");
          document.getElementById("iv-cam-feedback").innerHTML = `<span class="text-success"><i class="fas fa-circle"></i> Local Preview Active</span><br>${lightTip} (Avg brightness: ${avgLum}/255)`;
        }, 1200);
      } catch (err) {
        document.getElementById("iv-cam-feedback").textContent = "Camera permission declined or no webcam attached.";
      }
    });

    document.getElementById("iv-cam-stop").addEventListener("click", () => {
      stopMedia();
      document.getElementById("iv-video").style.display = "none";
      document.getElementById("iv-cam-start").style.display = "inline-flex";
      document.getElementById("iv-cam-stop").style.display = "none";
      document.getElementById("iv-cam-feedback").textContent = "Camera turned off cleanly.";
    });
  }

  function renderMarketTab(body, st) {
    const mkt = window.SkillMatchAI.computeMarketAnalytics(st.jobs);
    const maxSal = Math.max(...mkt.roleBreakdown.map(r => r.avgExpectedPkr), 1);
    const maxSk = Math.max(...mkt.topSkills.map(s => s.candidatesWithSkill), 1);

    body.innerHTML = `
      <div class="sm-kpi-grid">
        <div class="sm-kpi-card"><div class="sm-kpi-val">${mkt.totalCandidates.toLocaleString()}</div><div class="sm-kpi-lbl">Profiles Analyzed</div></div>
        <div class="sm-kpi-card"><div class="sm-kpi-val">${mkt.roleBreakdown.length}</div><div class="sm-kpi-lbl">Target Roles Tracked</div></div>
        <div class="sm-kpi-card"><div class="sm-kpi-val">${Object.keys(mkt.cityCounts).length}</div><div class="sm-kpi-lbl">Pakistani Cities</div></div>
        <div class="sm-kpi-card"><div class="sm-kpi-val">${mkt.topSkills.length}</div><div class="sm-kpi-lbl">Distinct Skills Indexed</div></div>
      </div>

      <div class="row">
        <div class="col-lg-7">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">AI Job Market Analysis by Role (1,000 Candidates + Live Jobs) (#89)</h4></div>
            <div class="sm-table-wrap">
              <table class="sm-table">
                <thead><tr><th>Role</th><th>Supply</th><th>Openings</th><th>Avg Expected PKR/mo</th><th>YoY Growth</th></tr></thead>
                <tbody>
                  ${mkt.roleBreakdown.map(r => `
                    <tr>
                      <td><strong>${esc(r.role)}</strong></td>
                      <td>${r.candidateCount}</td>
                      <td>${r.openVacancies}</td>
                      <td>
                        <div>PKR ${r.avgExpectedPkr.toLocaleString()}</div>
                        <div class="sm-progress-track" style="height:6px;"><div class="sm-progress-fill" style="width:${Math.round((r.avgExpectedPkr / maxSal) * 100)}%"></div></div>
                      </td>
                      <td><span class="sm-match-badge sm-match-high">${esc(r.growthForecast)}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-5">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">AI Skill Demand &amp; Supply Forecast (#91)</h4></div>
            ${mkt.topSkills.slice(0, 14).map(s => `
              <div class="sm-bar-row">
                <div class="sm-bar-label">
                  <span>${esc(s.skill)} <small class="text-muted">(${esc(s.trend)})</small></span>
                  <span>${s.candidatesWithSkill} cands / ${s.jobMentions} openings</span>
                </div>
                <div class="sm-progress-track"><div class="sm-progress-fill" style="width:${Math.round((s.candidatesWithSkill / maxSk) * 100)}%"></div></div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  return { render };
})();
