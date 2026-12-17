// Central reactive application store, persistence, Web Crypto SHA-256 auth, RBAC, and sample seeding.
window.SkillMatchStore = (function () {
  const STORAGE_KEY = "skillmatch_ai_state_v1";

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 7).toUpperCase() + Date.now().toString(36).slice(-3).toUpperCase();
  }

  async function sha256Hex(text) {
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = new TextEncoder().encode(text);
        const hash = await window.crypto.subtle.digest("SHA-256", buf);
        return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (e) {}
    // Fallback deterministic non-plaintext digest for restricted environments
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "fnv1a_" + (h >>> 0).toString(16);
  }

  function defaultProfileFromCandidate(cand) {
    const c = cand || (window.SKILLMATCH_CANDIDATES && window.SKILLMATCH_CANDIDATES[0]) || {
      id: "CAND-0001",
      name: "Ayesha Siddiqui",
      email: "ayesha.siddiqui@example.com",
      city: "Lahore",
      role: "Machine Learning Engineer",
      expYears: 3,
      education: "BS Computer Science",
      institution: "NUST",
      skills: ["Python", "NLP", "Pandas", "TensorFlow", "Scikit-learn", "SQL"],
      salaryMin: 150000,
      salaryMax: 240000,
      workMode: "Hybrid",
      employment: "Full-time",
      availability: "Immediately",
      languages: ["English", "Urdu"],
      certification: "IBM AI Engineering"
    };
    return {
      linkedCandidateId: c.id,
      fullName: c.name,
      email: c.email,
      phone: "+92-300-5550199",
      city: c.city,
      targetRole: c.role,
      expYears: c.expYears,
      summary: `Results-driven ${c.role} with ${c.expYears} years of hands-on delivery across ${(c.skills || []).slice(0, 4).join(", ")}. Passionate about scalable engineering and measurable business impact.`,
      skills: (c.skills || []).map(s => ({ name: s, level: c.expYears >= 4 ? "Advanced" : "Intermediate" })),
      education: [
        {
          id: "EDU-1",
          degree: c.education,
          institution: c.institution,
          year: String(2024 - Math.min(8, c.expYears || 1)),
          grade: "3.65 / 4.00 GPA"
        }
      ],
      experience: c.expYears > 0 ? [
        {
          id: "EXP-1",
          title: c.role,
          company: "TechBridge Pakistan",
          duration: `${c.expYears} yrs (202${Math.max(0, 6 - c.expYears)} - Present)`,
          highlights: `Delivered production ${(c.skills || []).slice(0, 3).join(", ")} solutions improving team delivery velocity by 32% and cutting manual triage time.`
        }
      ] : [],
      certifications: c.certification && c.certification !== "No formal certification" ? [c.certification] : [],
      languages: c.languages || ["English", "Urdu"],
      preferences: {
        workMode: c.workMode || "Remote",
        employment: c.employment || "Full-time",
        salaryMin: c.salaryMin || 120000,
        salaryMax: c.salaryMax || 220000,
        availability: c.availability || "Immediately",
        openToRelocate: true
      },
      resume: {
        fileName: `${c.name.replace(/\s+/g, "_")}_Resume.txt`,
        visibility: "Verified Recruiters",
        uploadedAt: "2026-12-15",
        rawText: `${c.name}\n${c.email} | ${c.city}\nTarget Role: ${c.role} (${c.expYears} yrs experience)\nEducation: ${c.education}, ${c.institution}\nSkills: ${(c.skills || []).join(", ")}\nCertification: ${c.certification}\nLanguages: ${(c.languages || []).join(", ")}\nExpected Salary: PKR ${(c.salaryMin || 100000).toLocaleString()} - ${(c.salaryMax || 180000).toLocaleString()}/month`
      },
      personality: null,
      roadmapProgress: {}
    };
  }

  function buildInitialState() {
    // Pick CAND-0007 (Mehak Mirza, Lahore, ML Engineer) or build rich default seeker so default featured matches shine!
    const mlCand = (window.SKILLMATCH_CANDIDATES || []).find(x => x.id === "CAND-0007") || (window.SKILLMATCH_CANDIDATES || [])[0];
    const seekerProfile = defaultProfileFromCandidate(mlCand);

    const companies = JSON.parse(JSON.stringify(window.SKILLMATCH_COMPANIES || []));
    const jobs = JSON.parse(JSON.stringify(window.SKILLMATCH_SEED_JOBS || []));

    return {
      version: 1,
      theme: "light",
      lang: "en",
      unrestrictedMode: true,
      currentPlan: "Pro Career AI (Unlocked Free)",
      currentUser: {
        id: "USR-SEEKER-01",
        name: seekerProfile.fullName,
        email: seekerProfile.email,
        role: "seeker", // 'seeker' | 'recruiter' | 'admin'
        authenticated: true,
        status: "Active"
      },
      accounts: [
        {
          id: "USR-SEEKER-01",
          name: seekerProfile.fullName,
          email: seekerProfile.email,
          role: "seeker",
          passwordHash: "demo_sha256_seeded",
          salt: "s1",
          status: "Active",
          createdAt: "2026-12-01"
        },
        {
          id: "USR-RECRUITER-01",
          name: "Zara Tariq (Arbisoft Talent Lead)",
          email: "talent@arbisoft-labs.example.com",
          role: "recruiter",
          companyId: "COMP-01",
          passwordHash: "demo_sha256_seeded",
          salt: "s2",
          status: "Active",
          createdAt: "2026-12-01"
        },
        {
          id: "USR-ADMIN-01",
          name: "Platform Trust & AI Admin",
          email: "admin@skillmatch.example.com",
          role: "admin",
          passwordHash: "demo_sha256_seeded",
          salt: "s3",
          status: "Active",
          createdAt: "2026-12-01"
        }
      ],
      seekerProfile,
      companies,
      activeCompanyId: "COMP-01",
      jobs,
      savedJobIds: ["JOB-101", "JOB-103"],
      recentlyViewedJobIds: ["JOB-101", "JOB-102"],
      blockedEntityIds: [],
      applications: [
        {
          id: "APP-9001",
          jobId: "JOB-101",
          candidateId: seekerProfile.linkedCandidateId,
          applicantName: seekerProfile.fullName,
          applicantEmail: seekerProfile.email,
          status: "Shortlisted",
          matchScore: 93,
          appliedAt: "2026-12-14 10:30",
          coverLetter: "Dear Arbisoft AI Labs Hiring Team, I am excited to apply for Senior Machine Learning Engineer...",
          history: [
            { date: "2026-12-14 10:30", event: "Application Submitted" },
            { date: "2026-12-14 10:31", event: "AI Compatibility Screened (93% Match)" },
            { date: "2026-12-15 15:10", event: "Shortlisted by Recruiter" }
          ]
        },
        {
          id: "APP-9002",
          jobId: "JOB-103",
          candidateId: seekerProfile.linkedCandidateId,
          applicantName: seekerProfile.fullName,
          applicantEmail: seekerProfile.email,
          status: "AI Screened",
          matchScore: 76,
          appliedAt: "2026-12-15 09:15",
          coverLetter: "Dear Hiring Manager, My strong Python foundation translates directly to FastAPI services...",
          history: [
            { date: "2026-12-15 09:15", event: "Application Submitted" },
            { date: "2026-12-15 09:16", event: "AI Compatibility Screened (76% Match)" }
          ]
        }
      ],
      recruiterShortlists: {
        "JOB-101": ["CAND-0007", "CAND-0056", "CAND-0149", "CAND-0500"]
      },
      recruiterRejects: {
        "JOB-101": []
      },
      interviews: [
        {
          id: "INT-301",
          jobId: "JOB-101",
          jobTitle: "Senior Machine Learning Engineer",
          company: "Arbisoft AI Labs",
          candidateId: seekerProfile.linkedCandidateId,
          candidateName: seekerProfile.fullName,
          date: "2026-12-20",
          time: "15:00",
          mode: "Video Call (WebRTC / Meet)",
          type: "Technical AI Round",
          status: "Invited",
          notes: "Bring 1 NLP pipeline architecture example."
        }
      ],
      messages: [
        {
          id: "MSG-1",
          threadId: "THREAD-CAND-0007-JOB-101",
          jobId: "JOB-101",
          candidateId: "CAND-0007",
          candidateName: seekerProfile.fullName,
          recruiterName: "Zara Tariq (Arbisoft AI Labs)",
          sender: "recruiter",
          text: "Hi Mehak! Our AI screening ranked your NLP & TensorFlow profile at 93% for our Lahore ML Engineer opening. Would Dec 20 at 3:00 PM work for a technical chat?",
          timestamp: "2026-12-15 15:12"
        }
      ],
      jobAlerts: [
        {
          id: "ALERT-1",
          name: "Remote / Hybrid ML & Python Roles",
          keywords: "Machine Learning, Python, NLP",
          city: "",
          workMode: "Remote",
          minSalary: 140000,
          minMatch: 75,
          frequency: "Instant",
          active: true
        }
      ],
      notifications: [
        {
          id: "NOTIF-1",
          type: "interview",
          title: "Interview Invitation: Arbisoft AI Labs",
          body: "You have been invited to a Technical AI Round on 2026-12-20 at 15:00.",
          time: "1 hr ago",
          read: false,
          route: "#/seeker?tab=applications"
        },
        {
          id: "NOTIF-2",
          type: "match",
          title: "New 93% AI Job Match Found",
          body: "Senior Machine Learning Engineer at Arbisoft AI Labs matches 6 of your skills.",
          time: "3 hrs ago",
          read: false,
          route: "#/job/JOB-101"
        },
        {
          id: "NOTIF-3",
          type: "status",
          title: "Application Shortlisted",
          body: "Your application APP-9001 moved to Shortlisted.",
          time: "Yesterday",
          read: true,
          route: "#/seeker?tab=applications"
        }
      ],
      emailOutbox: [
        {
          id: "EML-1",
          to: seekerProfile.email,
          subject: "[SkillMatch AI] Interview Invitation from Arbisoft AI Labs",
          preview: "Your profile matched 93% for Senior Machine Learning Engineer. Interview scheduled for 2026-12-20 15:00.",
          sentAt: "2026-12-15 15:12"
        }
      ],
      reports: [
        {
          id: "RPT-101",
          targetType: "job",
          targetId: "JOB-121",
          targetTitle: "URGENT Work From Home Data Entry - Earn 350,000 PKR Weekly",
          reason: "Upfront registration fee scam & suspicious WhatsApp contact",
          reporter: "Automated AI Fraud Guard",
          status: "Pending Review",
          createdAt: "2026-12-16 09:00"
        }
      ],
      feedbackList: [
        {
          id: "FB-1",
          author: "Usman Siddiqui (CAND-0002)",
          role: "Job Seeker",
          rating: 5,
          category: "Explainable AI Matching",
          comment: "Loved seeing exactly why my Docker & AWS skills scored 89% and what Kubernetes skills I needed to add.",
          status: "Reviewed",
          reply: "Thank you Usman! Keep tracking your DevOps roadmap.",
          createdAt: "2026-12-14"
        },
        {
          id: "FB-2",
          author: "Zara Tariq",
          role: "Recruiter",
          rating: 5,
          category: "1,000 Candidate Ranking",
          comment: "Ranking all 1,000 candidates instantly by skill overlap and PKR salary band cut our screening time dramatically.",
          status: "Open",
          reply: "",
          createdAt: "2026-12-15"
        }
      ],
      interviewHistory: [
        {
          id: "MOCK-1",
          role: "Machine Learning Engineer",
          mode: "Text",
          score: 84,
          communicationScore: 86,
          date: "2026-12-13",
          questionsCount: 3
        }
      ],
      aiUsage: {
        resumeParses: 142,
        jobMatches: 1840,
        coverLetters: 87,
        mockInterviews: 64,
        jdAnalyses: 95,
        fraudScans: 120,
        chatTurns: 318
      },
      settings: {
        weights: {
          skills: 45,
          roleSemantic: 20,
          experience: 15,
          salary: 10,
          locationMode: 10
        },
        fraudThreshold: 55,
        emailNotifications: true,
        matchAlertThreshold: 75,
        maintenanceBanner: ""
      },
      consent: {
        essentialStorage: true,
        aiResumeProcessing: true,
        voicePractice: true,
        webcamSafeguardedPractice: false,
        personalitySelfReflection: true,
        emailAlerts: true,
        updatedAt: "2026-12-16 10:00"
      }
    };
  }

  let state = loadState();
  const listeners = new Set();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1 && Array.isArray(parsed.jobs)) {
          return parsed;
        }
      }
    } catch (e) {}
    const fresh = buildInitialState();
    saveState(fresh);
    return fresh;
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState || state));
    } catch (e) {}
  }

  function notify() {
    saveState(state);
    listeners.forEach(fn => {
      try { fn(state); } catch (e) { console.error(e); }
    });
  }

  function getState() {
    return state;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function nowStr() {
    const d = new Date();
    return d.toISOString().slice(0, 16).replace("T", " ");
  }

  function addNotification(type, title, body, route) {
    state.notifications.unshift({
      id: uid("NOTIF"),
      type,
      title,
      body,
      time: "Just now",
      read: false,
      route: route || "#/seeker"
    });
    if (state.settings.emailNotifications) {
      state.emailOutbox.unshift({
        id: uid("EML"),
        to: state.seekerProfile.email,
        subject: `[SkillMatch AI] ${title}`,
        preview: body,
        sentAt: nowStr()
      });
    }
  }

  function trackAI(metricKey, count) {
    if (!state.aiUsage[metricKey]) state.aiUsage[metricKey] = 0;
    state.aiUsage[metricKey] += (count || 1);
    saveState(state);
  }

  async function registerAccount({ name, email, password, role, city, targetRole, companyName }) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!name || !cleanEmail || !password) return { ok: false, error: "Please fill name, email, and password." };
    if (state.accounts.some(a => a.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const salt = uid("SALT");
    const hash = await sha256Hex(salt + ":" + password);
    const accId = uid("USR");
    let companyId = null;
    if (role === "recruiter") {
      companyId = uid("COMP");
      state.companies.push({
        id: companyId,
        name: companyName || `${name}'s Talent Co.`,
        industry: "Technology & AI",
        city: city || "Lahore",
        size: "50-100 employees",
        website: "https://employer.example.com",
        email: cleanEmail,
        verified: true,
        rating: 4.5,
        icon: "assets/img/icon/job-list1.png",
        description: "Newly registered SkillMatch AI employer partner."
      });
      state.activeCompanyId = companyId;
    }
    const acc = {
      id: accId,
      name,
      email: cleanEmail,
      role: role || "seeker",
      companyId,
      passwordHash: hash,
      salt,
      status: "Active",
      createdAt: nowStr().slice(0, 10)
    };
    state.accounts.push(acc);
    state.currentUser = {
      id: acc.id,
      name: acc.name,
      email: acc.email,
      role: acc.role,
      authenticated: true,
      status: "Active"
    };
    if (acc.role === "seeker") {
      state.seekerProfile.fullName = name;
      state.seekerProfile.email = cleanEmail;
      if (city) state.seekerProfile.city = city;
      if (targetRole) state.seekerProfile.targetRole = targetRole;
    }
    addNotification("system", "Welcome to SkillMatch AI!", `Account registered as ${acc.role.toUpperCase()} with SHA-256 encrypted credentials.`, "#/seeker");
    notify();
    return { ok: true, account: acc };
  }

  async function loginAccount({ email, password }) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const acc = state.accounts.find(a => a.email.toLowerCase() === cleanEmail);
    if (!acc) return { ok: false, error: "Account not found. Try registering or using Quick Role Switch." };
    if (acc.status === "Suspended") return { ok: false, error: "This account is suspended. Reactivate in Admin Panel." };
    if (acc.passwordHash !== "demo_sha256_seeded") {
      const hash = await sha256Hex(acc.salt + ":" + password);
      if (hash !== acc.passwordHash) return { ok: false, error: "Invalid password." };
    }
    state.currentUser = {
      id: acc.id,
      name: acc.name,
      email: acc.email,
      role: acc.role,
      authenticated: true,
      status: acc.status
    };
    if (acc.companyId) state.activeCompanyId = acc.companyId;
    notify();
    return { ok: true, account: acc };
  }

  function switchRole(role) {
    const map = {
      seeker: { id: "USR-SEEKER-01", name: state.seekerProfile.fullName, email: state.seekerProfile.email, role: "seeker" },
      recruiter: { id: "USR-RECRUITER-01", name: "Zara Tariq (Arbisoft Talent Lead)", email: "talent@arbisoft-labs.example.com", role: "recruiter" },
      admin: { id: "USR-ADMIN-01", name: "Platform Trust & AI Admin", email: "admin@skillmatch.example.com", role: "admin" }
    };
    const next = map[role] || map.seeker;
    state.currentUser = { ...next, authenticated: true, status: "Active" };
    notify();
  }

  function logout() {
    // Open access remains available even when logged out!
    state.currentUser = {
      id: "GUEST-OPEN",
      name: "Guest Explorer (Open Access)",
      email: state.seekerProfile.email,
      role: "seeker",
      authenticated: false,
      status: "Active"
    };
    notify();
  }

  function loadCandidateAsSeeker(candidateId) {
    const cand = (window.SKILLMATCH_CANDIDATES || []).find(c => c.id === candidateId);
    if (!cand) return false;
    state.seekerProfile = defaultProfileFromCandidate(cand);
    state.currentUser = {
      id: "USR-" + cand.id,
      name: cand.name,
      email: cand.email,
      role: "seeker",
      authenticated: true,
      status: "Active"
    };
    addNotification("system", `Loaded Profile: ${cand.name} (${cand.id})`, `AI match scores recalculated for ${cand.role} in ${cand.city}.`, "#/jobs");
    notify();
    return true;
  }

  function deleteCurrentAccount() {
    const id = state.currentUser.id;
    state.accounts = state.accounts.filter(a => a.id !== id);
    state.applications = [];
    state.savedJobIds = [];
    state.messages = [];
    state.seekerProfile = defaultProfileFromCandidate({
      id: "CAND-DELETED",
      name: "New User",
      email: "user@example.com",
      city: "Lahore",
      role: "Software Engineer",
      expYears: 0,
      education: "BS Computer Science",
      institution: "NUST",
      skills: [],
      salaryMin: 60000,
      salaryMax: 120000,
      workMode: "Remote",
      employment: "Full-time",
      availability: "Immediately",
      languages: ["English"],
      certification: "No formal certification"
    });
    state.currentUser = { id: "GUEST-OPEN", name: "Guest Explorer", email: "user@example.com", role: "seeker", authenticated: false, status: "Active" };
    notify();
  }

  function resetAllData() {
    state = buildInitialState();
    notify();
  }

  return {
    uid,
    nowStr,
    sha256Hex,
    getState,
    subscribe,
    notify,
    addNotification,
    trackAI,
    registerAccount,
    loginAccount,
    switchRole,
    logout,
    loadCandidateAsSeeker,
    deleteCurrentAccount,
    resetAllData
  };
})();
