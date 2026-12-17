// Public Template Views: Home (index parity), Find Jobs (job_listing parity + NL AI Search + Filters), Job Details (job_details parity + Explainable AI)
window.SkillMatchPublic = (function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));

  function matchBadgeHtml(score) {
    const cls = score >= 80 ? "sm-match-high" : (score >= 60 ? "sm-match-mid" : "sm-match-low");
    return `<span class="sm-match-badge ${cls}"><i class="fas fa-bolt"></i> ${score}% AI Match</span>`;
  }

  function jobCardHtml(job, state) {
    const match = window.SkillMatchAI.computeMatch(state.seekerProfile, job);
    const fraud = window.SkillMatchAI.detectFraud(job);
    const isSaved = state.savedJobIds.includes(job.id);
    const applied = state.applications.find(a => a.jobId === job.id);
    const comp = state.companies.find(c => c.id === job.companyId);
    const verifiedBadge = comp && comp.verified
      ? `<span class="badge badge-light" style="border:1px solid #d1fae5;color:#059669;font-size:11px;"><i class="fas fa-check-circle"></i> Verified</span>`
      : `<span class="sm-match-badge sm-fraud-badge" style="font-size:11px;padding:2px 8px;"><i class="fas fa-exclamation-triangle"></i> Risk ${fraud.riskScore}%</span>`;

    return `
      <div class="single-job-items mb-25" style="padding:24px 24px;">
        <div class="job-items" style="flex:1;min-width:260px;">
          <div class="company-img">
            <a href="#/job/${job.id}"><img src="${esc(job.icon || "assets/img/icon/job-list1.png")}" alt="${esc(job.company)}"></a>
          </div>
          <div class="job-tittle job-tittle2" style="flex:1;">
            <div class="d-flex flex-wrap align-items-center" style="gap:8px;margin-bottom:4px;">
              <a href="#/job/${job.id}"><h4 style="margin-bottom:0;font-size:20px;">${esc(job.title)}</h4></a>
              ${matchBadgeHtml(match.score)}
              ${verifiedBadge}
            </div>
            <ul>
              <li><i class="fas fa-building"></i> ${esc(job.company)}</li>
              <li><i class="fas fa-map-marker-alt"></i> ${esc(job.city)} (${esc(job.workMode)})</li>
              <li><i class="fas fa-wallet"></i> PKR ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}/mo</li>
              <li><i class="fas fa-briefcase"></i> ${job.expMin}-${job.expMax} yrs</li>
            </ul>
            <div class="mt-2">
              ${(job.skills || []).slice(0, 5).map(sk => {
                const hit = match.matchedSkills.some(ms => ms.toLowerCase() === sk.toLowerCase());
                return `<span class="sm-skill-pill ${hit ? "matched" : ""}">${esc(sk)}</span>`;
              }).join("")}
            </div>
          </div>
        </div>
        <div class="items-link items-link2 f-right d-flex flex-column align-items-end" style="gap:8px;min-width:170px;">
          <div class="d-flex align-items-center" style="gap:6px;">
            <a href="#/job/${job.id}" style="margin-bottom:0;padding:4px 18px;">${esc(job.employment)}</a>
            <button type="button" class="sm-btn-outline sm-btn-sm js-save-job" data-job="${job.id}" title="Save Job">
              <i class="${isSaved ? "fas" : "far"} fa-heart" style="color:${isSaved ? "#fb246a" : "inherit"}"></i>
            </button>
          </div>
          <div class="d-flex flex-wrap justify-content-end" style="gap:6px;">
            <button type="button" class="sm-btn-outline sm-btn-sm js-why-match" data-job="${job.id}"><i class="fas fa-brain"></i> Why Match</button>
            ${applied
              ? `<a href="#/seeker?tab=applications" class="sm-btn-outline sm-btn-sm" style="border-color:#10b981;color:#059669 !important;"><i class="fas fa-check"></i> ${esc(applied.status)}</a>`
              : `<button type="button" class="sm-btn-primary sm-btn-sm js-apply-job" data-job="${job.id}">Apply Now</button>`}
          </div>
          <span style="font-size:12px;">${job.postedDaysAgo === 0 ? "Posted today" : job.postedDaysAgo + "d ago"} &bull; ${job.vacancies} open</span>
        </div>
      </div>
    `;
  }

  function renderHome(container) {
    const state = window.SkillMatchStore.getState();
    const t = (k) => window.SkillMatchI18n.t(k);
    const activeJobs = state.jobs.filter(j => j.status === "Approved" && !state.blockedEntityIds.includes(j.companyId));
    const featured = activeJobs
      .map(j => ({ job: j, score: window.SkillMatchAI.computeMatch(state.seekerProfile, j).score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const sectorDefs = [
      { cat: "Design & Creative", icon: "flaticon-tour", label: "Design & Creative" },
      { cat: "Software & Web Dev", icon: "flaticon-cms", label: "Software & Web Dev" },
      { cat: "AI, Data & Analytics", icon: "flaticon-high-tech", label: "AI, Data & Analytics" },
      { cat: "Cloud, DevOps & Cyber", icon: "flaticon-app", label: "Cloud, DevOps & Cyber" },
      { cat: "Quality Assurance", icon: "flaticon-helmet", label: "QA & Testing" },
      { cat: "Sales & Digital Marketing", icon: "flaticon-report", label: "Digital Marketing" },
      { cat: "Product & Project Mgmt", icon: "flaticon-real-estate", label: "Project Management" },
      { cat: "Content & HR Operations", icon: "flaticon-content", label: "Content & HR Ops" }
    ];

    const cands = window.SKILLMATCH_CANDIDATES || [];
    const citiesOpts = window.SkillMatchAI.ALL_CITIES.map(c => `<option value="${c}">${c}</option>`).join("");

    container.innerHTML = `
      <!-- Hero Area matching JobFinder Template -->
      <div class="slider-area">
        <div class="single-slider slider-height d-flex align-items-center" style="background-image:url('assets/img/hero/h1_hero.jpg')">
          <div class="container">
            <div class="row">
              <div class="col-xl-8 col-lg-10">
                <div class="hero__caption">
                  <span class="sm-match-badge sm-match-mid mb-3"><i class="fas fa-sparkles"></i> Powered by 1,000+ Talent Profiles &amp; Explainable AI</span>
                  <h1>${esc(t("hero_title"))}</h1>
                  <p class="sm-hero-subtitle">${esc(t("hero_subtitle"))}</p>
                </div>
              </div>
            </div>
            <div class="row">
              <div class="col-xl-9">
                <form id="sm-hero-search-form" class="sm-search-box-fix">
                  <input type="text" id="sm-hero-query" class="sm-sf-input" placeholder="${esc(t("search_placeholder"))}">
                  <select id="sm-hero-city" class="sm-sf-select">
                    <option value="">Anywhere (All Cities)</option>
                    ${citiesOpts}
                  </select>
                  <button type="submit" class="sm-sf-btn"><i class="fas fa-search"></i> ${esc(t("search_btn"))}</button>
                </form>
                <div class="sm-hero-chips">
                  <span style="font-size:12px;font-weight:700;color:var(--sm-text);align-self:center;">Try AI Search:</span>
                  <button type="button" class="sm-chip-btn js-quick-nl" data-q="Remote Python above 150k">Remote Python above 150k</button>
                  <button type="button" class="sm-chip-btn js-quick-nl" data-q="Machine Learning Engineer in Lahore">ML Engineer in Lahore</button>
                  <button type="button" class="sm-chip-btn js-quick-nl" data-q="Hybrid UI/UX Designer Figma">Hybrid UI/UX Figma</button>
                  <button type="button" class="sm-chip-btn js-quick-nl" data-q="Internship fresher">Freshers &amp; Internships</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Browse Top Sectors (4x2 Template Grid) -->
      <div class="our-services section-pad-t30" style="padding-top:80px;padding-bottom:70px;">
        <div class="container">
          <div class="row">
            <div class="col-lg-12">
              <div class="section-tittle text-center">
                <span>${esc(t("cat_tag"))}</span>
                <h2>${esc(t("cat_title"))}</h2>
              </div>
            </div>
          </div>
          <div class="row d-flex justify-content-center">
            ${sectorDefs.map(s => {
              const jobCount = activeJobs.filter(j => j.category === s.cat).length;
              return `
              <div class="col-xl-3 col-lg-3 col-md-4 col-sm-6">
                <div class="single-services text-center mb-30" style="cursor:pointer;" onclick="location.hash='#/jobs?cat=${encodeURIComponent(s.cat)}'">
                  <div class="services-ion"><span class="${s.icon}"></span></div>
                  <div class="services-cap">
                    <h5><a href="#/jobs?cat=${encodeURIComponent(s.cat)}">${esc(s.label)}</a></h5>
                    <span>(${jobCount} live roles)</span>
                  </div>
                </div>
              </div>`;
            }).join("")}
          </div>
          <div class="row">
            <div class="col-lg-12">
              <div class="browse-btn2 text-center mt-20">
                <a href="#/jobs" class="border-btn2">Browse All AI-Matched Jobs</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Online CV & AI Resume CTA Banner -->
      <div class="online-cv cv-bg section-overly pt-90 pb-120" style="background-image:url('assets/img/gallery/cv_bg.jpg')">
        <div class="container">
          <div class="row justify-content-center">
            <div class="col-xl-10">
              <div class="cv-caption text-center">
                <p class="pera1">${esc(t("cv_tag"))}</p>
                <p class="pera2">${esc(t("cv_title"))}</p>
                <div class="d-flex justify-content-center flex-wrap" style="gap:14px;">
                  <a href="#/ai-studio?tab=resume" class="border-btn2 border-btn4">${esc(t("cv_btn"))}</a>
                  <a href="#/seeker?tab=builder" class="border-btn2 border-btn4">Launch AI Resume Builder</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Featured AI-Matched Jobs -->
      <section class="featured-job-area feature-padding" style="padding-top:90px;padding-bottom:80px;">
        <div class="container">
          <div class="row">
            <div class="col-lg-12">
              <div class="section-tittle text-center">
                <span>${esc(t("featured_tag"))} &bull; Active Profile: ${esc(state.seekerProfile.fullName)}</span>
                <h2>${esc(t("featured_title"))}</h2>
              </div>
            </div>
          </div>
          <div class="row justify-content-center">
            <div class="col-xl-11">
              ${featured.map(f => jobCardHtml(f.job, state)).join("")}
              <div class="text-center mt-3">
                <a href="#/jobs" class="btn head-btn1">Explore All ${activeJobs.length} Openings &amp; Filters</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- How It Works Dark Section -->
      <div class="apply-process-area apply-bg pt-120 pb-120" style="background-image:url('assets/img/gallery/how-applybg.png')">
        <div class="container">
          <div class="row">
            <div class="col-lg-12">
              <div class="section-tittle white-text text-center">
                <span>${esc(t("how_tag"))}</span>
                <h2>${esc(t("how_title"))}</h2>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col-lg-4 col-md-6">
              <div class="single-process text-center mb-30">
                <div class="process-ion"><span class="flaticon-search"></span></div>
                <div class="process-cap">
                  <h5>1. Parse CV &amp; Conversational Search</h5>
                  <p>Upload PDF/DOCX resumes or switch across 1,000 synthetic profiles. Search naturally like "remote ML in Lahore above 150k".</p>
                </div>
              </div>
            </div>
            <div class="col-lg-4 col-md-6">
              <div class="single-process text-center mb-30">
                <div class="process-ion"><span class="flaticon-curriculum-vitae"></span></div>
                <div class="process-cap">
                  <h5>2. Explainable AI Match &amp; Gap Roadmap</h5>
                  <p>Inspect exact skill, experience, salary, and city weights—plus generate an 8-week learning plan and tailored cover letter.</p>
                </div>
              </div>
            </div>
            <div class="col-lg-4 col-md-6">
              <div class="single-process text-center mb-30">
                <div class="process-ion"><span class="flaticon-tour"></span></div>
                <div class="process-cap">
                  <h5>3. Mock Interview &amp; Recruiter Sync</h5>
                  <p>Practice with Voice &amp; AI STAR rubric scoring, apply in one click, and manage shortlists &amp; interviews in Recruiter Hub.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Support Company & Platform Usage Statistics (#122) -->
      <div class="support-company-area support-padding fix" style="padding:90px 0;">
        <div class="container">
          <div class="row align-items-center">
            <div class="col-xl-6 col-lg-6">
              <div class="right-caption">
                <div class="section-tittle section-tittle2">
                  <span>Live Talent Intelligence</span>
                  <h2>${cands.length.toLocaleString()} Profiles Matched Without Restrictions</h2>
                </div>
                <div class="support-caption">
                  <p class="pera-top">Every candidate record from the SkillMatch AI dataset (CAND-0001 to CAND-1000) powers our Salary Predictor, Skill Demand Forecasts, and Instant Recruiter Candidate Ranking.</p>
                  <p>Recruiters can post jobs, rank all 1,000 profiles by compatibility in milliseconds, shortlist, schedule interviews, and chat directly—while Admins monitor fake jobs and AI telemetry.</p>
                  <div class="d-flex flex-wrap" style="gap:10px;">
                    <a href="#/recruiter" class="btn post-btn">Recruiter Hub &amp; Post Job</a>
                    <a href="#/ai-studio?tab=market" class="sm-btn-outline">View Market Analytics</a>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-xl-6 col-lg-6 mt-4 mt-lg-0">
              <div class="support-location-img">
                <img src="assets/img/service/support-img.jpg" alt="SkillMatch AI Platform">
                <div class="support-img-cap text-center">
                  <p>Dataset</p>
                  <span>${cands.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Testimonials & Career Insights Blog -->
      <div class="home-blog-area" style="padding-bottom:80px;">
        <div class="container">
          <div class="row">
            <div class="col-lg-12">
              <div class="section-tittle text-center">
                <span>Career Intelligence &amp; Community</span>
                <h2>AI Hiring Insights &amp; Reviews</h2>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col-md-6 mb-30">
              <div class="home-blog-single">
                <div class="blog-img-cap">
                  <div class="blog-img">
                    <img src="assets/img/blog/home-blog1.jpg" alt="AI Resume Optimization">
                    <div class="blog-date text-center"><span>AI</span><p>Guide</p></div>
                  </div>
                  <div class="blog-cap">
                    <p>| Resume &amp; ATS Strategy</p>
                    <h3><a href="#/ai-studio?tab=resume">How Explainable Skill Matching Boosts Shortlist Rates by 3x</a></h3>
                    <a href="#/ai-studio?tab=resume" class="more-btn">Launch Resume Analyzer &raquo;</a>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-md-6 mb-30">
              <div class="home-blog-single">
                <div class="blog-img-cap">
                  <div class="blog-img">
                    <img src="assets/img/blog/home-blog2.jpg" alt="Pakistan Tech Salary Report">
                    <div class="blog-date text-center"><span>1K</span><p>Data</p></div>
                  </div>
                  <div class="blog-cap">
                    <p>| Market Benchmarks</p>
                    <h3><a href="#/ai-studio?tab=market">2026 Compensation &amp; Remote Work Trends Across 12 Tech Cities</a></h3>
                    <a href="#/ai-studio?tab=market" class="more-btn">Explore Market Dashboard &raquo;</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Hero search handlers
    document.getElementById("sm-hero-search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("sm-hero-query").value.trim();
      const city = document.getElementById("sm-hero-city").value;
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (city) params.set("city", city);
      location.hash = "#/jobs?" + params.toString();
    });
    container.querySelectorAll(".js-quick-nl").forEach(btn => {
      btn.addEventListener("click", () => {
        location.hash = "#/jobs?q=" + encodeURIComponent(btn.dataset.q);
      });
    });
    bindJobCardActions(container);
  }

  function renderJobs(container, queryObj) {
    const state = window.SkillMatchStore.getState();
    const initialQ = queryObj.q || "";
    const initialCat = queryObj.cat || "";
    const initialCity = queryObj.city || "";
    const nlParsed = initialQ ? window.SkillMatchAI.parseNaturalQuery(initialQ) : null;

    const filterState = {
      q: initialQ,
      category: initialCat,
      city: initialCity || (nlParsed && nlParsed.city) || "",
      workModes: nlParsed && nlParsed.workMode ? [nlParsed.workMode] : [],
      employments: nlParsed && nlParsed.employment ? [nlParsed.employment] : [],
      expBands: nlParsed && nlParsed.maxExp != null ? [nlParsed.maxExp <= 1 ? "0-1" : "1-3"] : [],
      postedWithin: "any",
      minSalary: (nlParsed && nlParsed.minSalary) || 35000,
      maxSalary: 400000,
      minMatch: 0,
      hideFraud: true,
      quickTab: queryObj.tab || "all", // all | saved | recent
      sortBy: "match"
    };

    const categories = [...new Set(state.jobs.map(j => j.category))];

    container.innerHTML = `
      <div class="sm-sub-hero" style="background-image:url('assets/img/hero/about.jpg')">
        <div class="container">
          <h2>AI Job Discovery &amp; Matchmaking</h2>
          <p>Search by keyword or natural language &mdash; every listing is scored live against ${esc(state.seekerProfile.fullName)}'s profile.</p>
        </div>
      </div>

      <div class="job-listing-area pt-60 pb-80" style="padding-top:40px;padding-bottom:70px;">
        <div class="container">
          <!-- AI Conversational Search Bar -->
          <div class="sm-card mb-4">
            <form id="sm-jobs-nl-form" class="row align-items-center" style="row-gap:10px;">
              <div class="col-lg-8">
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text" style="background:var(--sm-indigo);color:#fff;border-color:var(--sm-indigo);"><i class="fas fa-magic"></i>&nbsp;AI Search</span>
                  </div>
                  <input type="text" id="jobs-q-input" class="form-control" value="${esc(filterState.q)}" placeholder="e.g. remote Python developer in Lahore above 150k with 2 years experience">
                </div>
              </div>
              <div class="col-lg-2 col-6">
                <button type="submit" class="sm-btn-primary w-100 justify-content-center"><i class="fas fa-search"></i> Match Jobs</button>
              </div>
              <div class="col-lg-2 col-6">
                <button type="button" id="jobs-save-alert-btn" class="sm-btn-outline w-100 justify-content-center"><i class="fas fa-bell"></i> Save Alert</button>
              </div>
            </form>
            <div id="jobs-nl-pills" class="mt-2 d-flex flex-wrap align-items-center" style="gap:6px;"></div>
          </div>

          <!-- Quick Discovery Tabs (#40 Saved, #41 Recently Viewed) -->
          <div class="sm-tabs">
            <button type="button" class="sm-tab-btn ${filterState.quickTab === "all" ? "active" : ""}" data-qtab="all"><i class="fas fa-briefcase"></i> All Matching Jobs</button>
            <button type="button" class="sm-tab-btn ${filterState.quickTab === "saved" ? "active" : ""}" data-qtab="saved"><i class="fas fa-heart"></i> Saved Jobs (<span id="saved-count">${state.savedJobIds.length}</span>)</button>
            <button type="button" class="sm-tab-btn ${filterState.quickTab === "recent" ? "active" : ""}" data-qtab="recent"><i class="fas fa-history"></i> Recently Viewed (${state.recentlyViewedJobIds.length})</button>
          </div>

          <div class="row">
            <!-- Left Filter Sidebar matching job_listing.html -->
            <div class="col-xl-3 col-lg-4 col-md-4 mb-4">
              <div class="small-section-tittle2 mb-3">
                <h4><i class="fas fa-sliders-h" style="color:#fb246a;"></i> Filter Jobs</h4>
              </div>
              <div class="job-category-listing mb-50" style="padding:22px;">
                <div class="single-listing mb-4">
                  <div class="small-section-tittle2"><h4>Sector / Category</h4></div>
                  <select id="f-category" class="sm-select">
                    <option value="">All Categories</option>
                    ${categories.map(c => `<option value="${esc(c)}" ${filterState.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
                  </select>
                </div>

                <div class="single-listing mb-4">
                  <div class="small-section-tittle2"><h4>Work Mode</h4></div>
                  ${["Remote", "Hybrid", "On-site"].map(m => `
                    <label class="d-flex align-items-center mb-2" style="gap:8px;cursor:pointer;font-size:14px;">
                      <input type="checkbox" class="f-workmode" value="${m}" ${filterState.workModes.includes(m) ? "checked" : ""}> ${m}
                    </label>
                  `).join("")}
                </div>

                <div class="single-listing mb-4">
                  <div class="small-section-tittle2"><h4>Employment Type</h4></div>
                  ${["Full-time", "Part-time", "Internship", "Contract"].map(emp => `
                    <label class="d-flex align-items-center mb-2" style="gap:8px;cursor:pointer;font-size:14px;">
                      <input type="checkbox" class="f-emp" value="${emp}" ${filterState.employments.includes(emp) ? "checked" : ""}> ${emp}
                    </label>
                  `).join("")}
                </div>

                <div class="single-listing mb-4">
                  <div class="small-section-tittle2"><h4>City / Location</h4></div>
                  <select id="f-city" class="sm-select">
                    <option value="">Anywhere (All Cities)</option>
                    ${window.SkillMatchAI.ALL_CITIES.map(c => `<option value="${c}" ${filterState.city === c ? "selected" : ""}>${c}</option>`).join("")}
                  </select>
                </div>

                <div class="single-listing mb-4">
                  <div class="small-section-tittle2"><h4>Experience Level</h4></div>
                  ${[["0-1", "0-1 yrs (Entry/Intern)"], ["1-3", "1-3 yrs (Junior)"], ["3-6", "3-6 yrs (Mid-Level)"], ["6+", "6+ yrs (Senior)"]].map(([v, lbl]) => `
                    <label class="d-flex align-items-center mb-2" style="gap:8px;cursor:pointer;font-size:14px;">
                      <input type="checkbox" class="f-exp" value="${v}" ${filterState.expBands.includes(v) ? "checked" : ""}> ${lbl}
                    </label>
                  `).join("")}
                </div>

                <div class="single-listing mb-4">
                  <div class="small-section-tittle2"><h4>Min Monthly Salary</h4></div>
                  <input type="range" id="f-salary" min="35000" max="300000" step="10000" value="${filterState.minSalary}" class="w-100">
                  <div class="d-flex justify-content-between" style="font-size:12px;">
                    <span>PKR 35K</span>
                    <strong id="f-salary-lbl">PKR ${filterState.minSalary.toLocaleString()}+</strong>
                  </div>
                </div>

                <div class="single-listing mb-4">
                  <div class="small-section-tittle2"><h4>Min AI Match %</h4></div>
                  <input type="range" id="f-match" min="0" max="90" step="5" value="${filterState.minMatch}" class="w-100">
                  <div class="d-flex justify-content-between" style="font-size:12px;">
                    <span>Any (0%)</span>
                    <strong id="f-match-lbl">${filterState.minMatch}%+</strong>
                  </div>
                </div>

                <div class="single-listing mb-4">
                  <div class="small-section-tittle2"><h4>Posted Within</h4></div>
                  <select id="f-posted" class="sm-select">
                    <option value="any">Any Time</option>
                    <option value="1">Today / Last 24h</option>
                    <option value="2">Last 2 Days</option>
                    <option value="5">Last 5 Days</option>
                    <option value="10">Last 10 Days</option>
                  </select>
                </div>

                <label class="d-flex align-items-center mb-3" style="gap:8px;font-size:13px;cursor:pointer;">
                  <input type="checkbox" id="f-hide-fraud" checked> Hide High-Fraud-Risk Posts
                </label>

                <button type="button" id="f-reset-btn" class="sm-btn-outline w-100 justify-content-center">Reset Filters</button>
              </div>
            </div>

            <!-- Right Job Results Column -->
            <div class="col-xl-9 col-lg-8 col-md-8">
              <div class="count-job mb-25 d-flex flex-wrap justify-content-between align-items-center" style="gap:10px;">
                <span id="jobs-count-lbl" style="font-weight:700;">Loading jobs...</span>
                <div class="d-flex align-items-center" style="gap:10px;">
                  <span style="font-size:13px;">Sort by</span>
                  <select id="f-sort" class="sm-select" style="width:auto;">
                    <option value="match">Best AI Compatibility %</option>
                    <option value="salary">Highest Salary (PKR)</option>
                    <option value="recent">Most Recent</option>
                  </select>
                </div>
              </div>
              <div id="jobs-results-list"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    function applyFiltersAndRender() {
      const st = window.SkillMatchStore.getState();
      const nl = filterState.q ? window.SkillMatchAI.parseNaturalQuery(filterState.q) : null;
      const pillsEl = document.getElementById("jobs-nl-pills");
      if (nl && nl.interpretedTags.length) {
        pillsEl.innerHTML = `<span style="font-size:12px;font-weight:700;color:var(--sm-indigo);">AI Parsed Intent:</span> ` +
          nl.interpretedTags.map(tag => `<span class="sm-skill-pill matched">${esc(tag)}</span>`).join("");
      } else {
        pillsEl.innerHTML = `<span style="font-size:12px;color:var(--sm-muted);">Tip: Type natural phrases like "remote DevOps in Rawalpindi above 160k" or filter on the left.</span>`;
      }

      let list = st.jobs.filter(j => j.status !== "Removed" && !st.blockedEntityIds.includes(j.companyId));
      if (filterState.quickTab === "saved") list = list.filter(j => st.savedJobIds.includes(j.id));
      if (filterState.quickTab === "recent") {
        list = st.recentlyViewedJobIds.map(id => list.find(j => j.id === id)).filter(Boolean);
      }

      list = list.filter(j => {
        if (filterState.hideFraud && window.SkillMatchAI.detectFraud(j).riskScore >= st.settings.fraudThreshold) return false;
        if (filterState.category && j.category !== filterState.category) return false;
        if (filterState.city && j.city !== filterState.city && j.workMode !== "Remote") return false;
        if (filterState.workModes.length && !filterState.workModes.includes(j.workMode)) return false;
        if (filterState.employments.length && !filterState.employments.includes(j.employment)) return false;
        if (j.salaryMax < filterState.minSalary) return false;
        if (filterState.postedWithin !== "any" && j.postedDaysAgo > Number(filterState.postedWithin)) return false;

        if (filterState.expBands.length) {
          const okExp = filterState.expBands.some(b => {
            if (b === "0-1") return j.expMin <= 1;
            if (b === "1-3") return j.expMax >= 1 && j.expMin <= 3;
            if (b === "3-6") return j.expMax >= 3 && j.expMin <= 6;
            if (b === "6+") return j.expMax >= 6;
            return true;
          });
          if (!okExp) return false;
        }

        if (nl && nl.skills.length) {
          const jText = [j.title, j.role, j.description, (j.skills || []).join(" ")].join(" ").toLowerCase();
          const skillHit = nl.skills.some(s => jText.includes(s.toLowerCase()));
          if (!skillHit) return false;
        } else if (nl && nl.keywords.length) {
          const jText = [j.title, j.role, j.company, j.city, j.description, (j.skills || []).join(" ")].join(" ").toLowerCase();
          const kwHit = nl.keywords.some(k => jText.includes(k));
          if (!kwHit && !nl.role && !nl.city && !nl.workMode && !nl.employment) return false;
        }
        return true;
      });

      const scored = list.map(j => ({ job: j, score: window.SkillMatchAI.computeMatch(st.seekerProfile, j).score }))
        .filter(item => item.score >= filterState.minMatch);

      if (filterState.sortBy === "match") scored.sort((a, b) => b.score - a.score);
      else if (filterState.sortBy === "salary") scored.sort((a, b) => b.job.salaryMax - a.job.salaryMax);
      else if (filterState.sortBy === "recent") scored.sort((a, b) => a.job.postedDaysAgo - b.job.postedDaysAgo);

      document.getElementById("jobs-count-lbl").textContent = `${scored.length} AI-Matched Jobs Found`;
      const resEl = document.getElementById("jobs-results-list");
      resEl.innerHTML = scored.length
        ? scored.map(item => jobCardHtml(item.job, st)).join("")
        : `<div class="sm-card text-center py-5"><h4>No jobs match all active filters</h4><p>Try widening your salary range, city, or clearing natural-language keywords.</p></div>`;

      bindJobCardActions(resEl);
    }

    // Bind filter controls
    document.getElementById("sm-jobs-nl-form").addEventListener("submit", (e) => {
      e.preventDefault();
      filterState.q = document.getElementById("jobs-q-input").value.trim();
      const nl = window.SkillMatchAI.parseNaturalQuery(filterState.q);
      if (nl.city) { filterState.city = nl.city; document.getElementById("f-city").value = nl.city; }
      if (nl.workMode) {
        filterState.workModes = [nl.workMode];
        container.querySelectorAll(".f-workmode").forEach(cb => cb.checked = (cb.value === nl.workMode));
      }
      if (nl.employment) {
        filterState.employments = [nl.employment];
        container.querySelectorAll(".f-emp").forEach(cb => cb.checked = (cb.value === nl.employment));
      }
      if (nl.minSalary) {
        filterState.minSalary = nl.minSalary;
        document.getElementById("f-salary").value = Math.min(300000, nl.minSalary);
        document.getElementById("f-salary-lbl").textContent = "PKR " + nl.minSalary.toLocaleString() + "+";
      }
      applyFiltersAndRender();
    });

    document.getElementById("f-category").addEventListener("change", (e) => { filterState.category = e.target.value; applyFiltersAndRender(); });
    document.getElementById("f-city").addEventListener("change", (e) => { filterState.city = e.target.value; applyFiltersAndRender(); });
    document.getElementById("f-posted").addEventListener("change", (e) => { filterState.postedWithin = e.target.value; applyFiltersAndRender(); });
    document.getElementById("f-sort").addEventListener("change", (e) => { filterState.sortBy = e.target.value; applyFiltersAndRender(); });
    document.getElementById("f-hide-fraud").addEventListener("change", (e) => { filterState.hideFraud = e.target.checked; applyFiltersAndRender(); });
    document.getElementById("f-salary").addEventListener("input", (e) => {
      filterState.minSalary = Number(e.target.value);
      document.getElementById("f-salary-lbl").textContent = "PKR " + filterState.minSalary.toLocaleString() + "+";
      applyFiltersAndRender();
    });
    document.getElementById("f-match").addEventListener("input", (e) => {
      filterState.minMatch = Number(e.target.value);
      document.getElementById("f-match-lbl").textContent = filterState.minMatch + "%+";
      applyFiltersAndRender();
    });
    container.querySelectorAll(".f-workmode").forEach(cb => cb.addEventListener("change", () => {
      filterState.workModes = [...container.querySelectorAll(".f-workmode:checked")].map(x => x.value);
      applyFiltersAndRender();
    }));
    container.querySelectorAll(".f-emp").forEach(cb => cb.addEventListener("change", () => {
      filterState.employments = [...container.querySelectorAll(".f-emp:checked")].map(x => x.value);
      applyFiltersAndRender();
    }));
    container.querySelectorAll(".f-exp").forEach(cb => cb.addEventListener("change", () => {
      filterState.expBands = [...container.querySelectorAll(".f-exp:checked")].map(x => x.value);
      applyFiltersAndRender();
    }));
    container.querySelectorAll("[data-qtab]").forEach(btn => btn.addEventListener("click", () => {
      container.querySelectorAll("[data-qtab]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      filterState.quickTab = btn.dataset.qtab;
      applyFiltersAndRender();
    }));

    document.getElementById("f-reset-btn").addEventListener("click", () => {
      location.hash = "#/jobs";
    });

    document.getElementById("jobs-save-alert-btn").addEventListener("click", () => {
      const st = window.SkillMatchStore.getState();
      st.jobAlerts.unshift({
        id: window.SkillMatchStore.uid("ALERT"),
        name: filterState.q || filterState.category || filterState.city || "Custom Match Alert",
        keywords: filterState.q || filterState.category || "Any",
        city: filterState.city,
        workMode: filterState.workModes.join(", ") || "Any",
        minSalary: filterState.minSalary,
        minMatch: Math.max(70, filterState.minMatch),
        frequency: "Instant",
        active: true
      });
      window.SkillMatchStore.addNotification("alert", "Job Alert Created", `You will receive instant match notifications for "${filterState.q || filterState.city || "All matching roles"}".`, "#/seeker?tab=alerts");
      window.SkillMatchStore.notify();
      window.SkillMatchApp.toast("Job Alert saved! Notifications triggered when matching jobs post.");
    });

    applyFiltersAndRender();
  }

  function renderJobDetails(container, jobId) {
    const state = window.SkillMatchStore.getState();
    const job = state.jobs.find(j => j.id === jobId) || state.jobs[0];
    if (!job) {
      container.innerHTML = `<div class="container py-5"><h3>Job not found</h3><a href="#/jobs" class="sm-btn-primary">Back to Jobs</a></div>`;
      return;
    }

    // Track Recently Viewed (#41)
    state.recentlyViewedJobIds = [job.id, ...state.recentlyViewedJobIds.filter(id => id !== job.id)].slice(0, 10);
    window.SkillMatchStore.notify();

    const match = window.SkillMatchAI.computeMatch(state.seekerProfile, job);
    const fraud = window.SkillMatchAI.detectFraud(job);
    const comp = state.companies.find(c => c.id === job.companyId) || { name: job.company, website: "example.com", email: "hr@example.com", verified: true, description: "Verified SkillMatch AI Employer." };
    const isSaved = state.savedJobIds.includes(job.id);
    const applied = state.applications.find(a => a.jobId === job.id);

    // Similar Jobs (#42)
    const similar = state.jobs
      .filter(j => j.id !== job.id && j.status === "Approved")
      .map(j => ({
        job: j,
        sim: (j.role === job.role ? 40 : 0) + (j.category === job.category ? 20 : 0) + j.skills.filter(s => job.skills.includes(s)).length * 10
      }))
      .sort((a, b) => b.sim - a.sim)
      .slice(0, 3);

    container.innerHTML = `
      <div class="sm-sub-hero" style="background-image:url('assets/img/hero/about.jpg')">
        <div class="container">
          <div class="d-flex flex-wrap justify-content-between align-items-center" style="gap:12px;">
            <div>
              <h2>${esc(job.title)}</h2>
              <p>${esc(job.company)} &bull; ${esc(job.city)} (${esc(job.workMode)}) &bull; ${esc(job.employment)}</p>
            </div>
            <div>${matchBadgeHtml(match.score)}</div>
          </div>
        </div>
      </div>

      <div class="job-post-company pt-80 pb-80" style="padding-top:50px;padding-bottom:70px;">
        <div class="container">
          ${fraud.riskScore >= 30 ? `
            <div class="sm-card" style="border-left:5px solid #ef4444;background:rgba(239,68,68,0.06);">
              <h5 style="color:#dc2626;font-weight:700;"><i class="fas fa-exclamation-triangle"></i> AI Fraud &amp; Safety Warning (${fraud.verdict} &mdash; Risk ${fraud.riskScore}%)</h5>
              <ul class="mb-2 pl-4">${fraud.flags.map(f => `<li>${esc(f)}</li>`).join("")}</ul>
              <button type="button" class="sm-btn-outline sm-btn-sm js-report-job" data-job="${job.id}">Report &amp; Block Employer</button>
            </div>
          ` : ""}

          <div class="row justify-content-between">
            <div class="col-xl-8 col-lg-8">
              <div class="single-job-items mb-30" style="padding:24px;">
                <div class="job-items">
                  <div class="company-img company-img-details">
                    <img src="${esc(job.icon || "assets/img/icon/job-list1.png")}" alt="${esc(job.company)}">
                  </div>
                  <div class="job-tittle">
                    <h4>${esc(job.title)}</h4>
                    <ul>
                      <li>${esc(job.company)}</li>
                      <li><i class="fas fa-map-marker-alt"></i>${esc(job.city)} &bull; ${esc(job.workMode)}</li>
                      <li>PKR ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}/mo</li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Explainable AI Match Card (#17) -->
              <div class="sm-card">
                <div class="sm-card-header">
                  <h4 class="sm-card-title"><i class="fas fa-brain" style="color:#fb246a;"></i> Explainable AI Compatibility Analysis</h4>
                  ${matchBadgeHtml(match.score)}
                </div>
                <div class="row mb-3">
                  <div class="col-md-6">
                    ${[
                      ["Skill Overlap", match.breakdown.skillsPct],
                      ["Semantic Role Affinity", match.breakdown.semanticPct],
                      ["Experience Alignment", match.breakdown.experiencePct],
                      ["Salary Alignment", match.breakdown.salaryPct],
                      ["City & Work Mode Fit", match.breakdown.locationPct]
                    ].map(([lbl, pct]) => `
                      <div class="sm-bar-row">
                        <div class="sm-bar-label"><span>${lbl}</span><span>${pct}%</span></div>
                        <div class="sm-progress-track"><div class="sm-progress-fill" style="width:${pct}%"></div></div>
                      </div>
                    `).join("")}
                  </div>
                  <div class="col-md-6">
                    <h6 style="font-weight:700;">Why You Scored ${match.score}%</h6>
                    <ul style="font-size:13px;padding-left:18px;margin-bottom:10px;">
                      ${match.reasons.map(r => `<li>${esc(r)}</li>`).join("")}
                    </ul>
                    <div style="font-size:12px;">
                      <strong>Matched:</strong> ${match.matchedSkills.map(s => `<span class="sm-skill-pill matched">${esc(s)}</span>`).join("") || "None yet"}
                    </div>
                    <div style="font-size:12px;margin-top:6px;">
                      <strong>Skill Gaps:</strong> ${match.missingSkills.map(s => `<span class="sm-skill-pill missing">${esc(s)}</span>`).join("") || "<span class='text-success font-weight-bold'>Zero gaps!</span>"}
                    </div>
                  </div>
                </div>
                <div class="d-flex flex-wrap" style="gap:8px;">
                  <button type="button" class="sm-btn-primary sm-btn-sm" id="jd-tailor-btn"><i class="fas fa-magic"></i> AI Tailor My Resume to This Job</button>
                  <button type="button" class="sm-btn-outline sm-btn-sm" id="jd-cover-btn"><i class="fas fa-file-alt"></i> Generate Tailored Cover Letter</button>
                  <a href="#/ai-studio?tab=interview&job=${job.id}" class="sm-btn-outline sm-btn-sm"><i class="fas fa-microphone"></i> Mock Interview for This Role</a>
                </div>
              </div>

              <div class="sm-card">
                <h4 class="mb-3" style="font-weight:700;">Job Description</h4>
                <p>${esc(job.description)}</p>
                <h5 class="mt-4 mb-2" style="font-weight:700;">Key Responsibilities</h5>
                <ul style="padding-left:20px;">
                  ${(job.responsibilities || []).map(r => `<li style="margin-bottom:6px;list-style:disc;">${esc(r)}</li>`).join("")}
                </ul>
                <h5 class="mt-4 mb-2" style="font-weight:700;">Required Skills &amp; Education</h5>
                <div class="mb-2">${(job.skills || []).map(s => `<span class="sm-skill-pill">${esc(s)}</span>`).join("")}</div>
                <p class="mb-2"><strong>Education:</strong> ${esc(job.education)} &bull; <strong>Experience:</strong> ${job.expMin}-${job.expMax} yrs</p>
                <p class="mb-0"><strong>Preferred Certifications:</strong> ${(job.certifications && job.certifications.length) ? esc(job.certifications.join(", ")) : "Optional"}</p>
                <h5 class="mt-4 mb-2" style="font-weight:700;">Benefits &amp; Perks</h5>
                <div>${(job.benefits || []).map(b => `<span class="sm-skill-pill matched">${esc(b)}</span>`).join("")}</div>
              </div>

              <!-- Similar Job Recommendations (#42) -->
              <div class="sm-card">
                <h4 class="mb-3" style="font-weight:700;">Similar AI-Recommended Roles</h4>
                ${similar.map(s => jobCardHtml(s.job, state)).join("")}
              </div>
            </div>

            <div class="col-xl-4 col-lg-4">
              <div class="post-details3 mb-4 sm-card">
                <div class="small-section-tittle"><h4>Job Overview</h4></div>
                <ul>
                  <li>Posted: <span>${job.postedDaysAgo === 0 ? "Today" : (job.postedDaysAgo === 1 ? "1 day ago" : job.postedDaysAgo + " days ago")}</span></li>
                  <li>City: <span>${esc(job.city)}</span></li>
                  <li>Work Mode: <span>${esc(job.workMode)}</span></li>
                  <li>Vacancies: <span>${job.vacancies}</span></li>
                  <li>Employment: <span>${esc(job.employment)}</span></li>
                  <li>Salary: <span>PKR ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}</span></li>
                  <li>Deadline: <span>${esc(job.deadline)}</span></li>
                  <li>Safety Check: <span style="font-weight:700;color:${fraud.riskScore < 30 ? "#059669" : "#dc2626"}">${esc(fraud.verdict)}</span></li>
                </ul>
                <div class="d-flex flex-column mt-3" style="gap:10px;">
                  ${applied
                    ? `<a href="#/seeker?tab=applications" class="sm-btn-outline justify-content-center" style="border-color:#10b981;color:#059669 !important;"><i class="fas fa-check-circle"></i> Applied (${esc(applied.status)})</a>`
                    : `<button type="button" class="sm-btn-primary justify-content-center js-apply-job" data-job="${job.id}"><i class="fas fa-paper-plane"></i> Apply Now with AI Profile</button>`}
                  <button type="button" class="sm-btn-outline justify-content-center js-save-job" data-job="${job.id}">
                    <i class="${isSaved ? "fas" : "far"} fa-heart"></i> ${isSaved ? "Saved in Bookmarks" : "Save Job"}
                  </button>
                </div>
              </div>

              <div class="post-details4 sm-card">
                <div class="small-section-tittle"><h4>Company Information</h4></div>
                <span>${esc(comp.name)} ${comp.verified ? '<i class="fas fa-check-circle text-success"></i>' : ''}</span>
                <p>${esc(comp.description)}</p>
                <ul>
                  <li>Industry: <span>${esc(comp.industry || "Technology")}</span></li>
                  <li>Website: <span>${esc(comp.website)}</span></li>
                  <li>Email: <span>${esc(comp.email)}</span></li>
                </ul>
                <div class="mt-3 pt-2" style="border-top:1px solid var(--sm-border);">
                  <button type="button" class="sm-btn-outline sm-btn-sm js-report-job" data-job="${job.id}">
                    <i class="fas fa-flag"></i> Report / Block Employer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    bindJobCardActions(container);

    document.getElementById("jd-tailor-btn").addEventListener("click", () => {
      window.SkillMatchStore.trackAI("resumeParses", 1);
      const tRes = window.SkillMatchAI.tailorResumeToJob(state.seekerProfile, job);
      window.SkillMatchExtras.openModal(`
        <h4 style="font-weight:700;"><i class="fas fa-magic text-danger"></i> AI Resume-to-Job Tailoring: ${esc(job.title)}</h4>
        <p class="text-muted">Compatibility lift estimate: <strong>${tRes.beforeScore}% &rarr; ${tRes.afterScore}%</strong></p>
        <div class="sm-card" style="padding:14px;">
          <h6>Tailored Summary</h6>
          <p style="font-size:13px;">${esc(tRes.tailoredSummary)}</p>
          <h6>Prioritized Skill Ordering</h6>
          <div class="mb-2">${tRes.orderedSkills.map(s => `<span class="sm-skill-pill ${tRes.matchedKeywords.includes(s) ? "matched" : ""}">${esc(s)}</span>`).join("")}</div>
          <h6>Recommended Experience Bullets</h6>
          <ul style="font-size:13px;padding-left:18px;">${tRes.tailoredBullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>
        </div>
        <div class="d-flex flex-wrap" style="gap:8px;">
          <button type="button" class="sm-btn-primary" id="apply-tailored-btn">Sync Tailored Summary to Profile &amp; Print PDF</button>
        </div>
      `);
      document.getElementById("apply-tailored-btn").addEventListener("click", () => {
        state.seekerProfile.summary = tRes.tailoredSummary;
        window.SkillMatchStore.notify();
        window.SkillMatchFiles.openPrintResume(state.seekerProfile, tRes);
        window.SkillMatchApp.toast("Tailored summary synced to your profile!");
      });
    });

    document.getElementById("jd-cover-btn").addEventListener("click", () => {
      window.SkillMatchStore.trackAI("coverLetters", 1);
      const cl = window.SkillMatchAI.generateCoverLetter(state.seekerProfile, job, "Professional");
      window.SkillMatchExtras.openModal(`
        <h4 style="font-weight:700;"><i class="fas fa-file-alt text-danger"></i> AI Tailored Cover Letter</h4>
        <textarea id="modal-cl-text" class="sm-textarea mb-3" rows="11">${esc(cl)}</textarea>
        <div class="d-flex flex-wrap" style="gap:8px;">
          <button type="button" class="sm-btn-primary" id="modal-copy-cl">Copy Letter</button>
          <button type="button" class="sm-btn-outline" id="modal-dl-cl">Download .txt</button>
        </div>
      `);
      document.getElementById("modal-copy-cl").addEventListener("click", () => {
        navigator.clipboard && navigator.clipboard.writeText(document.getElementById("modal-cl-text").value);
        window.SkillMatchApp.toast("Cover letter copied to clipboard!");
      });
      document.getElementById("modal-dl-cl").addEventListener("click", () => {
        window.SkillMatchFiles.downloadBlob(`CoverLetter_${job.id}.txt`, document.getElementById("modal-cl-text").value);
      });
    });
  }

  function bindJobCardActions(scopeEl) {
    scopeEl.querySelectorAll(".js-save-job").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.job;
        const st = window.SkillMatchStore.getState();
        if (st.savedJobIds.includes(id)) {
          st.savedJobIds = st.savedJobIds.filter(x => x !== id);
          window.SkillMatchApp.toast("Removed from Saved Jobs.");
        } else {
          st.savedJobIds.unshift(id);
          window.SkillMatchApp.toast("Saved job to your bookmarks!");
        }
        window.SkillMatchStore.notify();
        window.SkillMatchApp.rerender();
      });
    });

    scopeEl.querySelectorAll(".js-why-match").forEach(btn => {
      btn.addEventListener("click", () => {
        const st = window.SkillMatchStore.getState();
        const job = st.jobs.find(j => j.id === btn.dataset.job);
        if (!job) return;
        window.SkillMatchStore.trackAI("jobMatches", 1);
        const match = window.SkillMatchAI.computeMatch(st.seekerProfile, job);
        window.SkillMatchExtras.openModal(`
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h4 style="margin:0;font-weight:700;"><i class="fas fa-brain text-danger"></i> Explainable AI Match Breakdown</h4>
            ${matchBadgeHtml(match.score)}
          </div>
          <p><strong>${esc(st.seekerProfile.fullName)}</strong> &rarr; <strong>${esc(job.title)}</strong> at ${esc(job.company)}</p>
          <div class="mb-3">
            ${[
              ["Skills Match", match.breakdown.skillsPct],
              ["Semantic Role Affinity", match.breakdown.semanticPct],
              ["Experience Fit", match.breakdown.experiencePct],
              ["Salary Alignment", match.breakdown.salaryPct],
              ["City & Work Mode", match.breakdown.locationPct]
            ].map(([l, p]) => `
              <div class="sm-bar-row">
                <div class="sm-bar-label"><span>${l}</span><span>${p}%</span></div>
                <div class="sm-progress-track"><div class="sm-progress-fill" style="width:${p}%"></div></div>
              </div>
            `).join("")}
          </div>
          <h6>Key AI Reasoning</h6>
          <ul style="font-size:13px;padding-left:18px;">${match.reasons.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
          <div class="mt-3 d-flex justify-content-end" style="gap:8px;">
            <a href="#/job/${job.id}" class="sm-btn-outline" onclick="SkillMatchExtras.closeModal()">View Full Job</a>
            <button type="button" class="sm-btn-primary" onclick="SkillMatchPublic.openApplyModal('${job.id}')">Apply Now</button>
          </div>
        `);
      });
    });

    scopeEl.querySelectorAll(".js-apply-job").forEach(btn => {
      btn.addEventListener("click", () => openApplyModal(btn.dataset.job));
    });

    scopeEl.querySelectorAll(".js-report-job").forEach(btn => {
      btn.addEventListener("click", () => {
        const st = window.SkillMatchStore.getState();
        const job = st.jobs.find(j => j.id === btn.dataset.job);
        if (!job) return;
        window.SkillMatchExtras.openModal(`
          <h4 style="font-weight:700;"><i class="fas fa-flag text-danger"></i> Report or Block Listing</h4>
          <p style="font-size:13px;">Reporting <strong>${esc(job.title)}</strong> sends a ticket to Admin Moderation. Blocking hides all jobs from <strong>${esc(job.company)}</strong>.</p>
          <div class="form-group">
            <label>Reason</label>
            <select id="rpt-reason" class="sm-select">
              <option>Suspected fake job / upfront payment scam</option>
              <option>Misleading salary or role description</option>
              <option>Spam or abusive recruiter</option>
            </select>
          </div>
          <label class="d-flex align-items-center mb-3" style="gap:8px;font-size:13px;">
            <input type="checkbox" id="rpt-block-co" checked> Also block ${esc(job.company)} from my feed
          </label>
          <button type="button" class="sm-btn-primary" id="rpt-submit-btn">Submit Report</button>
        `);
        document.getElementById("rpt-submit-btn").addEventListener("click", () => {
          const reason = document.getElementById("rpt-reason").value;
          const blockCo = document.getElementById("rpt-block-co").checked;
          st.reports.unshift({
            id: window.SkillMatchStore.uid("RPT"),
            targetType: "job",
            targetId: job.id,
            targetTitle: job.title,
            reason,
            reporter: st.currentUser.name,
            status: "Pending Review",
            createdAt: window.SkillMatchStore.nowStr()
          });
          if (blockCo && !st.blockedEntityIds.includes(job.companyId)) st.blockedEntityIds.push(job.companyId);
          window.SkillMatchStore.notify();
          window.SkillMatchExtras.closeModal();
          window.SkillMatchApp.toast("Report logged for Admin review.");
          window.SkillMatchApp.rerender();
        });
      });
    });
  }

  function openApplyModal(jobId) {
    const st = window.SkillMatchStore.getState();
    const job = st.jobs.find(j => j.id === jobId);
    if (!job) return;
    const match = window.SkillMatchAI.computeMatch(st.seekerProfile, job);
    const defaultCl = window.SkillMatchAI.generateCoverLetter(st.seekerProfile, job, "Professional");

    window.SkillMatchExtras.openModal(`
      <div class="d-flex justify-content-between align-items-center mb-2">
        <h4 style="margin:0;font-weight:700;">Apply: ${esc(job.title)}</h4>
        ${matchBadgeHtml(match.score)}
      </div>
      <p class="text-muted" style="font-size:13px;">Applying as <strong>${esc(st.seekerProfile.fullName)}</strong> (${esc(st.seekerProfile.email)}) &bull; Resume: <em>${esc(st.seekerProfile.resume.fileName)}</em></p>
      <div class="form-group">
        <label style="font-weight:600;">AI-Generated Cover Letter (Editable)</label>
        <textarea id="apply-cl" class="sm-textarea" rows="7">${esc(defaultCl)}</textarea>
      </div>
      <div class="form-group">
        <label style="font-weight:600;">Screening Note / Availability</label>
        <input type="text" id="apply-note" class="sm-input" value="Available ${esc(st.seekerProfile.preferences.availability)}. Ready for technical interview.">
      </div>
      <label class="d-flex align-items-center mb-3" style="gap:8px;font-size:12px;">
        <input type="checkbox" id="apply-consent" checked> I consent to share my profile and resume with ${esc(job.company)} for this application.
      </label>
      <button type="button" class="sm-btn-primary" id="confirm-apply-btn"><i class="fas fa-paper-plane"></i> Submit Application</button>
    `);

    document.getElementById("confirm-apply-btn").addEventListener("click", () => {
      if (!document.getElementById("apply-consent").checked) {
        window.SkillMatchApp.toast("Please accept data sharing consent to apply.");
        return;
      }
      const now = window.SkillMatchStore.nowStr();
      const appId = window.SkillMatchStore.uid("APP");
      st.applications.unshift({
        id: appId,
        jobId: job.id,
        candidateId: st.seekerProfile.linkedCandidateId || st.currentUser.id,
        applicantName: st.seekerProfile.fullName,
        applicantEmail: st.seekerProfile.email,
        status: "AI Screened",
        matchScore: match.score,
        appliedAt: now,
        coverLetter: document.getElementById("apply-cl").value,
        note: document.getElementById("apply-note").value,
        history: [
          { date: now, event: "Application Submitted" },
          { date: now, event: `AI Compatibility Screened (${match.score}% Match)` }
        ]
      });
      window.SkillMatchStore.addNotification("status", `Applied: ${job.title}`, `Application ${appId} submitted to ${job.company} (${match.score}% AI match).`, "#/seeker?tab=applications");
      window.SkillMatchStore.notify();
      window.SkillMatchExtras.closeModal();
      window.SkillMatchApp.toast(`Application submitted to ${job.company}!`);
      window.SkillMatchApp.rerender();
    });
  }

  return {
    renderHome,
    renderJobs,
    renderJobDetails,
    openApplyModal,
    matchBadgeHtml,
    jobCardHtml
  };
})();
