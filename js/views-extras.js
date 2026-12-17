// Extras View (#96-122): Help & Support, FAQ, Contact Us, Feedback & Reviews, Subscription Plans (Unrestricted),
// Privacy/Consent/Permissions/Account Deletion, Auth Modals (Register/Login/Logout), Notification & Email Outbox Modal
window.SkillMatchExtras = (function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));

  function openModal(html) {
    const bd = document.getElementById("sm-modal-backdrop");
    const box = document.getElementById("sm-modal-content");
    box.innerHTML = `<button type="button" class="sm-modal-close" aria-label="Close" onclick="SkillMatchExtras.closeModal()">&times;</button>${html}`;
    bd.classList.add("open");
  }

  function closeModal() {
    document.getElementById("sm-modal-backdrop").classList.remove("open");
  }

  function openAuthModal(defaultMode) {
    const mode = defaultMode || "login";
    const st = window.SkillMatchStore.getState();

    openModal(`
      <div class="sm-tabs" style="margin-bottom:16px;">
        <button type="button" class="sm-tab-btn ${mode === "login" ? "active" : ""}" id="auth-tab-login">Login</button>
        <button type="button" class="sm-tab-btn ${mode === "register" ? "active" : ""}" id="auth-tab-reg">Register (SHA-256)</button>
      </div>
      <div id="auth-form-body"></div>
      <hr>
      <div style="font-size:12px;">
        <strong>Zero-Restriction Quick Access:</strong> Switch roles immediately without login walls:
        <div class="d-flex flex-wrap mt-2" style="gap:6px;">
          <button type="button" class="sm-btn-outline sm-btn-sm" onclick="SkillMatchStore.switchRole('seeker');SkillMatchExtras.closeModal();SkillMatchApp.rerender();">Job Seeker Mode</button>
          <button type="button" class="sm-btn-outline sm-btn-sm" onclick="SkillMatchStore.switchRole('recruiter');SkillMatchExtras.closeModal();SkillMatchApp.rerender();">Recruiter Mode</button>
          <button type="button" class="sm-btn-outline sm-btn-sm" onclick="SkillMatchStore.switchRole('admin');SkillMatchExtras.closeModal();SkillMatchApp.rerender();">Admin Mode</button>
          ${st.currentUser.authenticated ? `<button type="button" class="sm-btn-outline sm-btn-sm" style="color:#dc2626 !important;" onclick="SkillMatchStore.logout();SkillMatchExtras.closeModal();SkillMatchApp.rerender();">Logout</button>` : ""}
        </div>
      </div>
    `);

    function renderLogin() {
      document.getElementById("auth-tab-login").classList.add("active");
      document.getElementById("auth-tab-reg").classList.remove("active");
      document.getElementById("auth-form-body").innerHTML = `
        <form id="sm-login-form">
          <div class="form-group"><label>Email</label><input type="email" id="lg-email" class="sm-input" value="${esc(st.seekerProfile.email)}" required></div>
          <div class="form-group"><label>Password</label><input type="password" id="lg-pass" class="sm-input" value="demo1234" required></div>
          <div id="lg-err" class="text-danger mb-2" style="font-size:12px;"></div>
          <button type="submit" class="sm-btn-primary">Sign In</button>
        </form>
      `;
      document.getElementById("sm-login-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const res = await window.SkillMatchStore.loginAccount({
          email: document.getElementById("lg-email").value,
          password: document.getElementById("lg-pass").value
        });
        if (!res.ok) { document.getElementById("lg-err").textContent = res.error; return; }
        closeModal();
        window.SkillMatchApp.toast(`Signed in as ${res.account.name} (${res.account.role})`);
        window.SkillMatchApp.rerender();
      });
    }

    function renderReg() {
      document.getElementById("auth-tab-reg").classList.add("active");
      document.getElementById("auth-tab-login").classList.remove("active");
      document.getElementById("auth-form-body").innerHTML = `
        <form id="sm-reg-form">
          <div class="row">
            <div class="col-md-6 form-group"><label>Full Name</label><input type="text" id="rg-name" class="sm-input" required></div>
            <div class="col-md-6 form-group"><label>Account Role</label>
              <select id="rg-role" class="sm-select"><option value="seeker">Job Seeker</option><option value="recruiter">Recruiter / Employer</option><option value="admin">Platform Admin</option></select>
            </div>
            <div class="col-md-6 form-group"><label>Email</label><input type="email" id="rg-email" class="sm-input" required></div>
            <div class="col-md-6 form-group"><label>Password (SHA-256 Encrypted)</label><input type="password" id="rg-pass" class="sm-input" minlength="6" required></div>
            <div class="col-md-6 form-group"><label>City</label><select id="rg-city" class="sm-select">${window.SkillMatchAI.ALL_CITIES.map(c => `<option>${c}</option>`).join("")}</select></div>
            <div class="col-md-6 form-group"><label>Target Role / Company Name</label><input type="text" id="rg-extra" class="sm-input" placeholder="e.g. Software Engineer or Acme Labs"></div>
          </div>
          <div id="rg-err" class="text-danger mb-2" style="font-size:12px;"></div>
          <button type="submit" class="sm-btn-primary">Create Encrypted Account</button>
        </form>
      `;
      document.getElementById("sm-reg-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const role = document.getElementById("rg-role").value;
        const extra = document.getElementById("rg-extra").value.trim();
        const res = await window.SkillMatchStore.registerAccount({
          name: document.getElementById("rg-name").value.trim(),
          email: document.getElementById("rg-email").value.trim(),
          password: document.getElementById("rg-pass").value,
          role,
          city: document.getElementById("rg-city").value,
          targetRole: role === "seeker" ? (extra || "Software Engineer") : "",
          companyName: role === "recruiter" ? extra : ""
        });
        if (!res.ok) { document.getElementById("rg-err").textContent = res.error; return; }
        closeModal();
        window.SkillMatchApp.toast(`Registered & signed in as ${res.account.name}!`);
        window.SkillMatchApp.rerender();
      });
    }

    document.getElementById("auth-tab-login").addEventListener("click", renderLogin);
    document.getElementById("auth-tab-reg").addEventListener("click", renderReg);
    if (mode === "register") renderReg(); else renderLogin();
  }

  function openNotificationsModal() {
    const st = window.SkillMatchStore.getState();
    openModal(`
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h4 style="margin:0;font-weight:700;"><i class="fas fa-bell text-danger"></i> In-App Notifications &amp; Email Outbox (#96-103)</h4>
        <button type="button" id="notif-mark-all" class="sm-btn-outline sm-btn-sm">Mark All Read</button>
      </div>
      <div class="sm-tabs" style="margin-bottom:14px;">
        <button type="button" class="sm-tab-btn active" id="ntab-inapp">In-App Alerts (${st.notifications.length})</button>
        <button type="button" class="sm-tab-btn" id="ntab-email">Email Outbox Previews (${st.emailOutbox.length})</button>
      </div>
      <div id="notif-modal-list" style="max-height:380px;overflow-y:auto;"></div>
    `);

    function showInApp() {
      document.getElementById("ntab-inapp").classList.add("active");
      document.getElementById("ntab-email").classList.remove("active");
      document.getElementById("notif-modal-list").innerHTML = st.notifications.map(n => `
        <div class="p-3 mb-2" style="border-radius:6px;border:1px solid var(--sm-border);background:${n.read ? "var(--sm-surface)" : "rgba(251,36,106,0.06)"};">
          <div class="d-flex justify-content-between">
            <strong>${esc(n.title)}</strong>
            <small class="text-muted">${esc(n.time)}</small>
          </div>
          <div style="font-size:13px;" class="my-1">${esc(n.body)}</div>
          ${n.route ? `<a href="${esc(n.route)}" onclick="SkillMatchExtras.closeModal()" style="font-size:12px;font-weight:700;color:#fb246a;">Open &rarr;</a>` : ""}
        </div>
      `).join("") || "<p class='text-muted'>No notifications.</p>";
    }

    function showEmail() {
      document.getElementById("ntab-email").classList.add("active");
      document.getElementById("ntab-inapp").classList.remove("active");
      document.getElementById("notif-modal-list").innerHTML = st.emailOutbox.map(em => `
        <div class="p-3 mb-2" style="border-radius:6px;border:1px solid var(--sm-border);background:var(--sm-surface-alt);font-size:13px;">
          <div><strong>To:</strong> ${esc(em.to)} &bull; <small class="text-muted">${esc(em.sentAt)}</small></div>
          <div><strong>Subject:</strong> ${esc(em.subject)}</div>
          <div class="mt-1 text-muted">${esc(em.preview)}</div>
        </div>
      `).join("") || "<p class='text-muted'>Email outbox is empty.</p>";
    }

    document.getElementById("ntab-inapp").addEventListener("click", showInApp);
    document.getElementById("ntab-email").addEventListener("click", showEmail);
    document.getElementById("notif-mark-all").addEventListener("click", () => {
      st.notifications.forEach(n => n.read = true);
      window.SkillMatchStore.notify();
      window.SkillMatchApp.updateChrome();
      showInApp();
    });
    showInApp();
  }

  function renderSupport(container, queryObj) {
    const st = window.SkillMatchStore.getState();
    const tab = queryObj.tab || "faq";

    container.innerHTML = `
      <div class="sm-sub-hero" style="background-image:url('assets/img/hero/about.jpg')">
        <div class="container">
          <h2>Support, FAQ, Plans &amp; Privacy Center</h2>
          <p>Help Center, Platform Reviews, Unrestricted Access Plans, Security Controls &amp; Contact Us</p>
        </div>
      </div>

      <div class="container py-5">
        <div class="sm-tabs">
          ${[
            ["faq", "fa-question-circle", "FAQ & Help Center"],
            ["contact", "fa-envelope", "Contact & Feedback"],
            ["plans", "fa-crown", "Plans & Premium (Unlocked)"],
            ["privacy", "fa-shield-alt", "Privacy, Consent & Security"]
          ].map(([id, ico, lbl]) => `
            <button type="button" class="sm-tab-btn ${tab === id ? "active" : ""}" data-xtab="${id}">
              <i class="fas ${ico}"></i> ${lbl}
            </button>
          `).join("")}
        </div>
        <div id="extras-body"></div>
      </div>
    `;

    container.querySelectorAll("[data-xtab]").forEach(b => b.addEventListener("click", () => {
      location.hash = "#/support?tab=" + b.dataset.xtab;
    }));

    const body = document.getElementById("extras-body");
    if (tab === "faq") renderFaqHelp(body, st);
    else if (tab === "contact") renderContactFeedback(body, st);
    else if (tab === "plans") renderPlans(body, st);
    else if (tab === "privacy") renderPrivacy(body, st);
  }

  function renderFaqHelp(body) {
    const faqs = [
      ["How does Explainable AI Compatibility % work?", "SkillMatch AI calculates weighted compatibility across Exact & Semantic Skill Overlap (45%), Role & Description TF-IDF Similarity (20%), Experience Fit (15%), PKR Salary Alignment (10%), City & Work Mode Fit (10%), plus a +4% certification bonus. Admins can tune these weights live."],
      ["Where do the 1,000 candidate profiles come from?", "All 1,000 profiles (CAND-0001 through CAND-1000) are extracted cleanly from your skillmatch_ai_synthetic_candidates_1000.pdf dataset using fictional example.com addresses and power Recruiter AI Ranking, Candidate Directory, Salary Predictions, and Market Analytics."],
      ["Are there any paywalls or feature restrictions?", "Zero restrictions! Per your request, Open Access Mode unlocks every Job Seeker, AI Studio, Recruiter, and Admin feature without paywalls or mandatory login blocks."],
      ["How do PDF & DOCX Resume Uploads work on GitHub Pages?", "Our pure-JS parser reads .docx (ZIP + XML), .pdf text streams, and .txt files directly inside your browser—no external server required."],
      ["Is the Camera/Voice Mock Interview optional and private?", "Yes. Voice uses browser Web Speech API and Camera presence coaching requires explicit consent, runs strictly locally in your browser, never uploads video, and is never used as a hiring filter."]
    ];

    body.innerHTML = `
      <div class="row">
        <div class="col-lg-8">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Frequently Asked Questions (#118)</h4></div>
            ${faqs.map(([q, a]) => `
              <details class="mb-3 p-3" style="border:1px solid var(--sm-border);border-radius:8px;background:var(--sm-surface-alt);">
                <summary style="font-weight:700;cursor:pointer;">${esc(q)}</summary>
                <p class="mt-2 mb-0" style="font-size:13px;color:var(--sm-muted);">${esc(a)}</p>
              </details>
            `).join("")}
          </div>
        </div>
        <div class="col-lg-4">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Help &amp; Quick Guides (#117)</h4></div>
            <ul style="font-size:13px;line-height:2;padding-left:18px;">
              <li><a href="#/jobs">1. Search with Natural Language AI</a></li>
              <li><a href="#/seeker?tab=builder">2. Upload PDF/DOCX Resume &amp; Print CV</a></li>
              <li><a href="#/ai-studio?tab=interview">3. Practice Voice &amp; STAR Mock Interviews</a></li>
              <li><a href="#/recruiter?tab=matching">4. Rank All 1,000 Candidates Instantly</a></li>
              <li><a href="#/admin?tab=fraud">5. Audit Fake Jobs &amp; AI Telemetry</a></li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  function renderContactFeedback(body, st) {
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-7">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Contact Us &amp; Submit Review (#116, #119)</h4></div>
            <form id="contact-fb-form">
              <div class="row">
                <div class="col-md-6 form-group"><label>Your Name</label><input type="text" id="cf-name" class="sm-input" value="${esc(st.currentUser.name)}" required></div>
                <div class="col-md-6 form-group"><label>Star Rating</label>
                  <select id="cf-rate" class="sm-select"><option value="5">★★★★★ (5/5)</option><option value="4">★★★★ (4/5)</option><option value="3">★★★ (3/5)</option></select>
                </div>
                <div class="col-12 form-group"><label>Topic / Category</label><input type="text" id="cf-cat" class="sm-input" value="Platform Feedback & Support" required></div>
                <div class="col-12 form-group"><label>Message or Review</label><textarea id="cf-msg" class="sm-textarea" rows="4" required placeholder="Tell us how we can help or share your review..."></textarea></div>
              </div>
              <button type="submit" class="sm-btn-primary">Send to Support &amp; Admin Queue</button>
            </form>
          </div>

          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Community Reviews (#116)</h4></div>
            ${st.feedbackList.map(fb => `
              <div class="py-2" style="border-bottom:1px solid var(--sm-border);font-size:13px;">
                <strong>${esc(fb.author)}</strong> &bull; <span style="color:#f59e0b;">${"★".repeat(fb.rating)}</span> &bull; <small class="text-muted">${esc(fb.createdAt)}</small>
                <p class="mb-1">${esc(fb.comment)}</p>
                ${fb.reply ? `<div class="text-success"><small><strong>Admin Reply:</strong> ${esc(fb.reply)}</small></div>` : ""}
              </div>
            `).join("")}
          </div>
        </div>

        <div class="col-lg-5">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Pakistan AI Tech Hubs (#119)</h4></div>
            <svg viewBox="0 0 360 220" style="width:100%;border-radius:8px;background:var(--sm-surface-alt);border:1px solid var(--sm-border);margin-bottom:16px;">
              <rect width="360" height="220" fill="transparent"/>
              <path d="M80 190 L130 140 L185 110 L240 55 L275 45" stroke="#1f2b7b" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
              <circle cx="80" cy="190" r="8" fill="#fb246a"/><text x="92" y="194" font-size="11" fill="currentColor">Karachi (Hub)</text>
              <circle cx="145" cy="145" r="6" fill="#10b981"/><text x="155" y="149" font-size="11" fill="currentColor">Multan / Faisalabad</text>
              <circle cx="215" cy="95" r="8" fill="#fb246a"/><text x="227" y="99" font-size="11" fill="currentColor">Lahore (HQ)</text>
              <circle cx="245" cy="55" r="8" fill="#fb246a"/><text x="152" y="50" font-size="11" fill="currentColor">Islamabad / Rawalpindi</text>
              <circle cx="205" cy="40" r="6" fill="#10b981"/><text x="120" y="34" font-size="11" fill="currentColor">Peshawar / Abbottabad</text>
            </svg>
            <p style="font-size:13px;"><i class="ti-home text-danger"></i> <strong>Lahore Tech Park:</strong> Gulberg III, Lahore</p>
            <p style="font-size:13px;"><i class="ti-tablet text-danger"></i> <strong>Phone:</strong> +92 42 555 0190</p>
            <p style="font-size:13px;"><i class="ti-email text-danger"></i> <strong>Email:</strong> support@skillmatch.example.com</p>
          </div>
        </div>
      </div>
    `;

    document.getElementById("contact-fb-form").addEventListener("submit", (e) => {
      e.preventDefault();
      st.feedbackList.unshift({
        id: window.SkillMatchStore.uid("FB"),
        author: document.getElementById("cf-name").value.trim(),
        role: st.currentUser.role,
        rating: Number(document.getElementById("cf-rate").value),
        category: document.getElementById("cf-cat").value.trim(),
        comment: document.getElementById("cf-msg").value.trim(),
        status: "Open",
        reply: "",
        createdAt: window.SkillMatchStore.nowStr().slice(0, 10)
      });
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Thank you! Your message & review was sent to Admin Feedback Management.");
      window.SkillMatchApp.rerender();
    });
  }

  function renderPlans(body, st) {
    const plans = [
      { name: "Free Explorer", price: "PKR 0", features: ["Unlimited Job Search", "AI Compatibility %", "Profile & Resume Upload", "Job Alerts"] },
      { name: "Pro Career AI (Unlocked Free)", price: "PKR 0 (Unlocked)", features: ["Unlimited Resume Tailoring", "AI Mock & Voice Interviews", "8-Week Learning Roadmap", "Salary & Career Forecasting"], featured: true },
      { name: "Enterprise Recruiter (Unlocked Free)", price: "PKR 0 (Unlocked)", features: ["Rank All 1,000 Candidates", "Unlimited Job Postings", "AI Fraud Guard & Moderation", "Full Recruitment Analytics"] }
    ];
    body.innerHTML = `
      <div class="sm-alert-banner">
        <strong><i class="fas fa-unlock text-danger"></i> Zero-Restriction Open Access Active:</strong>
        <span>All Pro &amp; Enterprise Premium features (#120, #121) are 100% unlocked at zero cost.</span>
      </div>
      <div class="row">
        ${plans.map(p => `
          <div class="col-md-4 mb-4">
            <div class="sm-card h-100 d-flex flex-column justify-content-between" style="${p.featured ? "border:2px solid #fb246a;" : ""}">
              <div>
                <h4 style="font-weight:700;">${esc(p.name)}</h4>
                <div class="sm-kpi-val my-2" style="color:#fb246a;">${esc(p.price)}</div>
                <ul style="font-size:13px;padding-left:18px;">
                  ${p.features.map(f => `<li class="mb-1"><i class="fas fa-check text-success"></i> ${esc(f)}</li>`).join("")}
                </ul>
              </div>
              <button type="button" class="${st.currentPlan === p.name ? "sm-btn-primary" : "sm-btn-outline"} w-100 justify-content-center js-pick-plan" data-plan="${esc(p.name)}">
                ${st.currentPlan === p.name ? "Active Plan" : "Activate (Free)"}
              </button>
            </div>
          </div>
        `).join("")}
      </div>
    `;
    body.querySelectorAll(".js-pick-plan").forEach(b => b.addEventListener("click", () => {
      st.currentPlan = b.dataset.plan;
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast(`Activated ${b.dataset.plan} with zero restrictions!`);
      window.SkillMatchApp.rerender();
    }));
  }

  function renderPrivacy(body, st) {
    const c = st.consent;
    body.innerHTML = `
      <div class="row">
        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Consent Management &amp; Data Permissions (#111, #112)</h4></div>
            <p style="font-size:12px;color:var(--sm-muted);">Last updated: ${esc(c.updatedAt)}</p>
            ${[
              ["essentialStorage", "Essential Local Storage & Session State"],
              ["aiResumeProcessing", "AI Resume Parsing, Skill Extraction & Match Scoring"],
              ["voicePractice", "Optional Browser Web Speech Voice Interview Practice"],
              ["webcamSafeguardedPractice", "Optional Safeguarded Local Webcam Framing Preview (never a hiring filter)"],
              ["personalitySelfReflection", "Optional Work-Style Reflection (never used to filter applicants)"],
              ["emailAlerts", "Simulated Email & Match Alert Outbox"]
            ].map(([key, lbl]) => `
              <label class="d-flex justify-content-between align-items-center py-2" style="border-bottom:1px solid var(--sm-border);cursor:pointer;font-size:13px;">
                <span>${esc(lbl)}</span>
                <input type="checkbox" class="js-consent-chk" data-ckey="${key}" ${c[key] ? "checked" : ""}>
              </label>
            `).join("")}
          </div>
        </div>

        <div class="col-lg-6">
          <div class="sm-card">
            <div class="sm-card-header"><h4 class="sm-card-title">Security, RBAC, Export &amp; Account Deletion (#104-110)</h4></div>
            <ul style="font-size:13px;line-height:1.9;padding-left:18px;">
              <li><strong>Password Encryption (#105):</strong> Salted Web Crypto <code>SHA-256</code> digests.</li>
              <li><strong>RBAC (#106):</strong> Current Role Context = <strong>${esc(st.currentUser.role.toUpperCase())}</strong>.</li>
              <li><strong>Blocked Entities (#110):</strong> ${st.blockedEntityIds.length} blocked (${st.blockedEntityIds.join(", ") || "None"}).</li>
              <li><strong>Synthetic Dataset Safeguard:</strong> All 1,000 profiles use fictional <code>example.com</code> emails for demo/testing.</li>
            </ul>
            <div class="d-flex flex-wrap mt-3" style="gap:8px;">
              <button type="button" id="priv-export-json" class="sm-btn-outline sm-btn-sm"><i class="fas fa-download"></i> Export My Data (JSON)</button>
              <button type="button" id="priv-unblock-all" class="sm-btn-outline sm-btn-sm">Clear Blocked List</button>
              <button type="button" id="priv-delete-acc" class="sm-btn-outline sm-btn-sm" style="color:#dc2626 !important;"><i class="fas fa-trash"></i> Delete My Account &amp; Data</button>
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll(".js-consent-chk").forEach(cb => cb.addEventListener("change", () => {
      c[cb.dataset.ckey] = cb.checked;
      c.updatedAt = window.SkillMatchStore.nowStr();
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Privacy consent preferences saved!");
    }));

    document.getElementById("priv-export-json").addEventListener("click", () => {
      window.SkillMatchFiles.downloadBlob("SkillMatch_My_Data.json", JSON.stringify({
        user: st.currentUser,
        seekerProfile: st.seekerProfile,
        applications: st.applications,
        consent: st.consent
      }, null, 2), "application/json");
    });

    document.getElementById("priv-unblock-all").addEventListener("click", () => {
      st.blockedEntityIds = [];
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Cleared blocked employers/users.");
      window.SkillMatchApp.rerender();
    });

    document.getElementById("priv-delete-acc").addEventListener("click", () => {
      if (confirm("Delete your active account, applications, and saved profile data locally?")) {
        window.SkillMatchStore.deleteCurrentAccount();
        window.SkillMatchApp.toast("Account & personal data deleted locally.");
        window.SkillMatchApp.rerender();
      }
    });
  }

  return {
    openModal,
    closeModal,
    openAuthModal,
    openNotificationsModal,
    renderSupport
  };
})();
