// Real client-side AI Engine for SkillMatch AI (Semantic Matching, Explainability, NLP Search, Resume Parser/Analyzer/Tailorer,
// Cover Letter, Skill Gap & Roadmap, Salary & Career Prediction from 1,000 candidates, Fraud Detection, Mock Interview & Copilot)
window.SkillMatchAI = (function () {
  const ALL_SKILLS = [
    "Adobe Illustrator", "API Testing", "AWS", "Branding", "CI/CD", "Communication", "Content Strategy",
    "CSS", "Data Visualization", "Design Systems", "Docker", "Documentation", "Editing", "Email Marketing",
    "Excel", "FastAPI", "Figma", "Git", "Google Analytics", "HRIS", "HTML", "Interview Coordination",
    "JavaScript", "Jira", "Kubernetes", "Layout Design", "Linux", "Manual Testing", "Networking", "NLP",
    "Pandas", "Photoshop", "Planning", "PostgreSQL", "Power BI", "Problem Solving", "Prototyping", "Python",
    "React", "Recruitment", "Requirements Analysis", "Research", "Responsive Design", "REST APIs", "Risk Tracking",
    "Scikit-learn", "Security Analysis", "Selenium", "SEO", "SIEM", "Social Media", "SQL", "Stakeholder Management",
    "Statistics", "TensorFlow", "Test Cases", "Typography", "User Research", "Visual Design",
    "Vulnerability Assessment", "Wireframing", "WordPress", "Writing"
  ];

  const ALL_CITIES = [
    "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad",
    "Multan", "Peshawar", "Quetta", "Hyderabad", "Sialkot", "Gujranwala", "Abbottabad"
  ];

  const ALL_ROLES = [
    "Software Engineer", "Backend Developer", "Frontend Developer", "Machine Learning Engineer",
    "DevOps Engineer", "Data Analyst", "Cybersecurity Analyst", "QA Engineer", "UI/UX Designer",
    "Graphic Designer", "Business Analyst", "Project Coordinator", "Digital Marketing Specialist",
    "Content Writer", "HR Assistant"
  ];

  const SKILL_ALIASES = {
    "js": "JavaScript", "ts": "JavaScript", "typescript": "JavaScript", "reactjs": "React", "react.js": "React",
    "ml": "TensorFlow", "ai": "NLP", "tf": "TensorFlow", "pytorch": "TensorFlow", "sklearn": "Scikit-learn",
    "k8s": "Kubernetes", "postgres": "PostgreSQL", "pg": "PostgreSQL", "ci cd": "CI/CD", "cicd": "CI/CD",
    "ux": "User Research", "ui": "Visual Design", "ui/ux": "Figma", "api": "REST APIs", "apis": "REST APIs",
    "viz": "Data Visualization", "powerbi": "Power BI", "ga4": "Google Analytics", "photoshop": "Photoshop",
    "illustrator": "Adobe Illustrator", "qa": "Manual Testing", "testing": "Test Cases", "sec": "Security Analysis",
    "infosec": "Security Analysis", "pm": "Planning", "scrum": "Jira", "hr": "HRIS", "copywriting": "Writing"
  };

  const ROLE_CLUSTERS = {
    "Machine Learning Engineer": ["Data Analyst", "Backend Developer", "Software Engineer"],
    "Data Analyst": ["Business Analyst", "Machine Learning Engineer"],
    "Business Analyst": ["Data Analyst", "Project Coordinator"],
    "Backend Developer": ["Software Engineer", "DevOps Engineer", "Machine Learning Engineer"],
    "Frontend Developer": ["Software Engineer", "UI/UX Designer"],
    "Software Engineer": ["Backend Developer", "Frontend Developer", "QA Engineer", "DevOps Engineer"],
    "DevOps Engineer": ["Backend Developer", "Cybersecurity Analyst", "Software Engineer"],
    "Cybersecurity Analyst": ["DevOps Engineer", "QA Engineer"],
    "QA Engineer": ["Software Engineer", "Project Coordinator"],
    "UI/UX Designer": ["Graphic Designer", "Frontend Developer"],
    "Graphic Designer": ["UI/UX Designer", "Digital Marketing Specialist"],
    "Digital Marketing Specialist": ["Content Writer", "Graphic Designer"],
    "Content Writer": ["Digital Marketing Specialist", "HR Assistant"],
    "Project Coordinator": ["Business Analyst", "HR Assistant", "QA Engineer"],
    "HR Assistant": ["Project Coordinator", "Content Writer"]
  };

  const ROLE_DEFAULT_SKILLS = {
    "Machine Learning Engineer": ["Python", "TensorFlow", "Scikit-learn", "Pandas", "NLP", "Statistics"],
    "Backend Developer": ["Python", "FastAPI", "PostgreSQL", "REST APIs", "Docker", "Git"],
    "Frontend Developer": ["React", "JavaScript", "HTML", "CSS", "Responsive Design", "Git"],
    "Software Engineer": ["Python", "JavaScript", "SQL", "REST APIs", "Git", "Problem Solving"],
    "DevOps Engineer": ["AWS", "Docker", "Kubernetes", "CI/CD", "Linux", "Git"],
    "Data Analyst": ["SQL", "Power BI", "Excel", "Python", "Data Visualization", "Statistics"],
    "Cybersecurity Analyst": ["SIEM", "Security Analysis", "Vulnerability Assessment", "Linux", "Networking", "Python"],
    "QA Engineer": ["Selenium", "API Testing", "Manual Testing", "Test Cases", "Jira", "Python"],
    "UI/UX Designer": ["Figma", "Wireframing", "Prototyping", "User Research", "Design Systems", "Visual Design"],
    "Graphic Designer": ["Adobe Illustrator", "Photoshop", "Branding", "Typography", "Layout Design"],
    "Business Analyst": ["Requirements Analysis", "Stakeholder Management", "SQL", "Excel", "Documentation"],
    "Project Coordinator": ["Jira", "Planning", "Risk Tracking", "Documentation", "Communication"],
    "Digital Marketing Specialist": ["SEO", "Google Analytics", "Content Strategy", "Social Media", "Email Marketing"],
    "Content Writer": ["Writing", "SEO", "Editing", "Research", "WordPress"],
    "HR Assistant": ["Recruitment", "HRIS", "Interview Coordination", "Excel", "Communication"]
  };

  function normSkill(s) {
    const clean = String(s || "").trim();
    const low = clean.toLowerCase();
    if (SKILL_ALIASES[low]) return SKILL_ALIASES[low];
    const found = ALL_SKILLS.find(k => k.toLowerCase() === low);
    return found || clean;
  }

  function extractSkillsList(entity) {
    if (!entity) return [];
    const raw = entity.skills || [];
    return raw.map(s => normSkill(typeof s === "string" ? s : s.name)).filter(Boolean);
  }

  function tokenize(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9+#/ ]+/g, " ").split(/\s+/).filter(w => w.length > 1);
  }

  function cosineSim(tokensA, tokensB) {
    if (!tokensA.length || !tokensB.length) return 0;
    const mapA = new Map();
    const mapB = new Map();
    tokensA.forEach(t => mapA.set(t, (mapA.get(t) || 0) + 1));
    tokensB.forEach(t => mapB.set(t, (mapB.get(t) || 0) + 1));
    let dot = 0, magA = 0, magB = 0;
    mapA.forEach((v, k) => {
      magA += v * v;
      if (mapB.has(k)) dot += v * mapB.get(k);
    });
    mapB.forEach(v => { magB += v * v; });
    if (!magA || !magB) return 0;
    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  }

  function computeMatch(subject, job, weightsOverride) {
    const weights = weightsOverride || (window.SkillMatchStore ? window.SkillMatchStore.getState().settings.weights : {
      skills: 45, roleSemantic: 20, experience: 15, salary: 10, locationMode: 10
    });
    const totalW = Math.max(1, (weights.skills || 45) + (weights.roleSemantic || 20) + (weights.experience || 15) + (weights.salary || 10) + (weights.locationMode || 10));

    // Normalize subject (either seekerProfile or candidate record)
    const subjRole = subject.targetRole || subject.role || "";
    const subjCity = subject.city || "";
    const subjExp = Number(subject.expYears != null ? subject.expYears : 0);
    const prefs = subject.preferences || {};
    const subjWorkMode = prefs.workMode || subject.workMode || "Remote";
    const subjSalMin = Number(prefs.salaryMin != null ? prefs.salaryMin : (subject.salaryMin || 80000));
    const subjSalMax = Number(prefs.salaryMax != null ? prefs.salaryMax : (subject.salaryMax || 200000));
    const subjCerts = subject.certifications || (subject.certification ? [subject.certification] : []);
    const subjSkills = extractSkillsList(subject);
    const jobSkills = extractSkillsList(job);

    // 1. Exact & Semantic Skill Overlap
    const subjSet = new Set(subjSkills.map(s => s.toLowerCase()));
    const matchedSkills = [];
    const missingSkills = [];
    let semanticHits = 0;

    jobSkills.forEach(jk => {
      if (subjSet.has(jk.toLowerCase())) {
        matchedSkills.push(jk);
      } else {
        // Check adjacent semantic cluster overlap
        const adjacent = ROLE_DEFAULT_SKILLS[subjRole] || [];
        const partial = adjacent.some(a => a.toLowerCase() === jk.toLowerCase()) ||
          subjSkills.some(ss => ss.toLowerCase().includes(jk.toLowerCase().split(" ")[0]) || jk.toLowerCase().includes(ss.toLowerCase().split(" ")[0]));
        if (partial) semanticHits += 0.4;
        missingSkills.push(jk);
      }
    });

    const skillsRatio = jobSkills.length ? Math.min(1, (matchedSkills.length + semanticHits * 0.5) / jobSkills.length) : 0.7;

    // 2. Semantic Role + Text Cosine Similarity
    let roleAffinity = 0.25;
    if (subjRole.toLowerCase() === (job.role || "").toLowerCase()) {
      roleAffinity = 1.0;
    } else if ((ROLE_CLUSTERS[subjRole] || []).includes(job.role)) {
      roleAffinity = 0.72;
    } else if ((job.title || "").toLowerCase().includes(subjRole.toLowerCase())) {
      roleAffinity = 0.85;
    }
    const textCos = cosineSim(
      tokenize([subjRole, subject.summary || "", subjSkills.join(" ")].join(" ")),
      tokenize([job.title, job.role, job.description, jobSkills.join(" ")].join(" "))
    );
    const semanticScoreRatio = Math.min(1, roleAffinity * 0.7 + Math.min(1, textCos * 1.8) * 0.3);

    // 3. Experience Fit
    const expMin = Number(job.expMin != null ? job.expMin : 0);
    const expMax = Number(job.expMax != null ? job.expMax : 10);
    let expRatio = 1.0;
    if (subjExp < expMin) {
      expRatio = Math.max(0.2, 1 - (expMin - subjExp) * 0.28);
    } else if (subjExp > expMax + 2) {
      expRatio = 0.82; // slight overqualification flexibility
    }

    // 4. Salary Alignment
    const jMin = Number(job.salaryMin || 80000);
    const jMax = Number(job.salaryMax || 200000);
    let salRatio = 0.85;
    if (jMax >= subjSalMin && jMin <= subjSalMax) {
      const overlap = Math.min(jMax, subjSalMax) - Math.max(jMin, subjSalMin);
      const span = Math.max(1, subjSalMax - subjSalMin);
      salRatio = Math.min(1, 0.78 + (overlap / span) * 0.22);
    } else if (jMax < subjSalMin) {
      salRatio = Math.max(0.25, jMax / Math.max(1, subjSalMin));
    } else {
      salRatio = 0.92; // job pays MORE than seeker expects — great for seeker!
    }

    // 5. Work Mode & City Fit
    let locRatio = 0.65;
    if (job.workMode === "Remote" || subjWorkMode === "Remote") {
      locRatio = job.workMode === subjWorkMode ? 1.0 : 0.85;
    } else if (subjCity.toLowerCase() === (job.city || "").toLowerCase()) {
      locRatio = job.workMode === subjWorkMode ? 1.0 : 0.88;
    } else if (job.workMode === "Hybrid") {
      locRatio = 0.6;
    } else {
      locRatio = 0.35;
    }

    // Certification bonus (up to +4 pts)
    const certMatch = (job.certifications || []).some(jc => subjCerts.some(sc => sc && sc.toLowerCase() === jc.toLowerCase()));
    const certBonus = certMatch ? 4 : 0;

    const rawScore = (
      skillsRatio * (weights.skills || 45) +
      semanticScoreRatio * (weights.roleSemantic || 20) +
      expRatio * (weights.experience || 15) +
      salRatio * (weights.salary || 10) +
      locRatio * (weights.locationMode || 10)
    ) / totalW * 100 + certBonus;

    const score = Math.max(12, Math.min(99, Math.round(rawScore)));

    const reasons = [];
    reasons.push(`Skill overlap: matched ${matchedSkills.length}/${jobSkills.length} required skills${matchedSkills.length ? " (" + matchedSkills.slice(0, 4).join(", ") + ")" : ""}.`);
    if (roleAffinity >= 0.99) reasons.push(`Direct target role alignment (${job.role}).`);
    else if (roleAffinity >= 0.7) reasons.push(`Transferable adjacent track between ${subjRole || "your profile"} and ${job.role}.`);
    if (subjExp >= expMin && subjExp <= expMax) reasons.push(`Experience (${subjExp} yrs) fits the ${expMin}-${expMax} yrs window.`);
    else if (subjExp < expMin) reasons.push(`${expMin - subjExp} yr(s) below stated minimum (${expMin} yrs) — bridgeable via strong portfolio.`);
    if (jMax >= subjSalMin) reasons.push(`Salary band PKR ${jMin.toLocaleString()}-${jMax.toLocaleString()} satisfies your PKR ${subjSalMin.toLocaleString()}+ target.`);
    if (locRatio >= 0.85) reasons.push(`${job.workMode} in ${job.city} aligns well with your ${subjWorkMode} preference.`);
    if (certMatch) reasons.push(`Bonus +4% for holding role-relevant certification.`);

    return {
      score,
      matchedSkills,
      missingSkills,
      certMatch,
      reasons,
      breakdown: {
        skillsPct: Math.round(skillsRatio * 100),
        semanticPct: Math.round(semanticScoreRatio * 100),
        experiencePct: Math.round(expRatio * 100),
        salaryPct: Math.round(salRatio * 100),
        locationPct: Math.round(locRatio * 100)
      }
    };
  }

  function rankCandidatesForJob(job, limit) {
    const cands = window.SKILLMATCH_CANDIDATES || [];
    const ranked = cands.map(c => ({
      candidate: c,
      match: computeMatch(c, job)
    }));
    ranked.sort((a, b) => b.match.score - a.match.score || b.candidate.expYears - a.candidate.expYears);
    return limit ? ranked.slice(0, limit) : ranked;
  }

  // Feature #30: AI Conversational Natural Language Job Search
  function parseNaturalQuery(query) {
    const q = String(query || "").trim();
    const low = q.toLowerCase();
    const parsed = {
      raw: q,
      keywords: [],
      city: "",
      workMode: "",
      employment: "",
      minSalary: 0,
      maxExp: null,
      skills: [],
      role: "",
      interpretedTags: []
    };
    if (!q) return parsed;

    if (/\bremote\b|\bwfh\b|\bwork from home\b/.test(low)) {
      parsed.workMode = "Remote";
      parsed.interpretedTags.push("Work Mode: Remote");
    } else if (/\bhybrid\b/.test(low)) {
      parsed.workMode = "Hybrid";
      parsed.interpretedTags.push("Work Mode: Hybrid");
    } else if (/\bonsite\b|\bon-site\b|\bin office\b/.test(low)) {
      parsed.workMode = "On-site";
      parsed.interpretedTags.push("Work Mode: On-site");
    }

    if (/\bintern(ship)?\b/.test(low)) {
      parsed.employment = "Internship";
      parsed.interpretedTags.push("Type: Internship");
    } else if (/\bpart[\s-]?time\b/.test(low)) {
      parsed.employment = "Part-time";
      parsed.interpretedTags.push("Type: Part-time");
    } else if (/\bcontract\b|\bfreelance\b/.test(low)) {
      parsed.employment = "Contract";
      parsed.interpretedTags.push("Type: Contract");
    } else if (/\bfull[\s-]?time\b/.test(low)) {
      parsed.employment = "Full-time";
      parsed.interpretedTags.push("Type: Full-time");
    }

    ALL_CITIES.forEach(c => {
      if (low.includes(c.toLowerCase())) {
        parsed.city = c;
        parsed.interpretedTags.push("City: " + c);
      }
    });

    ALL_ROLES.forEach(r => {
      if (low.includes(r.toLowerCase())) {
        parsed.role = r;
        parsed.interpretedTags.push("Role: " + r);
      }
    });

    const salMatch = low.match(/(?:above|over|min|>|paying|salary|pkr)?\s*(\d{2,3})\s*k\b/) || low.match(/(\d{5,6})\s*(?:pkr)?/);
    if (salMatch) {
      const n = Number(salMatch[1]);
      parsed.minSalary = n < 1000 ? n * 1000 : n;
      parsed.interpretedTags.push("Min Salary: PKR " + parsed.minSalary.toLocaleString());
    }

    const expM = low.match(/(\d+)\s*\+?\s*(?:yrs?|years?)/);
    if (expM) {
      parsed.maxExp = Number(expM[1]);
      parsed.interpretedTags.push("Experience ~ " + parsed.maxExp + " yrs");
    } else if (/\bfresher\b|\bentry\b|\bjunior\b/.test(low)) {
      parsed.maxExp = 1;
      parsed.interpretedTags.push("Level: Entry (0-1 yrs)");
    }

    ALL_SKILLS.forEach(sk => {
      if (low.includes(sk.toLowerCase())) {
        parsed.skills.push(sk);
        parsed.interpretedTags.push("Skill: " + sk);
      }
    });
    Object.keys(SKILL_ALIASES).forEach(al => {
      const rx = new RegExp("\\b" + al.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
      if (rx.test(low)) {
        const canonical = SKILL_ALIASES[al];
        if (!parsed.skills.includes(canonical)) {
          parsed.skills.push(canonical);
          parsed.interpretedTags.push("Skill: " + canonical);
        }
      }
    });

    const stopWords = new Set(["jobs", "job", "in", "for", "with", "above", "over", "paying", "remote", "hybrid", "onsite", "on-site", "full", "time", "part", "internship", "contract", "find", "me", "show", "looking", "years", "year", "yrs", "exp", "experience", "pkr", "salary", "and", "or", "the", "a"]);
    parsed.keywords = tokenize(q).filter(w => !stopWords.has(w) && !/^\d+k?$/.test(w));
    return parsed;
  }

  // Feature #11, #12, #13, #21: AI Resume Parser, Analyzer, Skill Extractor & Improvement Suggestions
  function parseResumeText(text) {
    const clean = String(text || "").trim();
    const lines = clean.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const emailM = clean.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    const phoneM = clean.match(/(?:\+92|03)\d[\d\-\s]{7,13}/);
    const expM = clean.match(/(\d+)\s*\+?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:experience|exp)?/i);

    const detectedCity = ALL_CITIES.find(c => new RegExp("\\b" + c + "\\b", "i").test(clean)) || "";
    const detectedRole = ALL_ROLES.find(r => new RegExp(r, "i").test(clean)) || "";

    const skillsFound = [];
    const low = clean.toLowerCase();
    ALL_SKILLS.forEach(sk => {
      const rx = new RegExp("(^|[^a-z0-9])" + sk.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z0-9]|$)");
      if (rx.test(low)) skillsFound.push(sk);
    });
    Object.keys(SKILL_ALIASES).forEach(al => {
      const rx = new RegExp("\\b" + al.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
      if (rx.test(low)) {
        const mapped = SKILL_ALIASES[al];
        if (!skillsFound.includes(mapped)) skillsFound.push(mapped);
      }
    });

    const degList = ["BS Computer Science", "BS Software Engineering", "BS Data Science", "BS Information Technology", "BS Mathematics", "BS Media Studies", "MBA", "BBA", "DAE", "Intermediate"];
    const detectedEdu = degList.find(d => low.includes(d.toLowerCase())) || (/\b(bs|bsc|b\.s\.|master|ms|bachelor)\b/i.test(clean) ? "Bachelor's / Graduate Degree" : "");

    const instList = ["NUST", "FAST-NUCES", "LUMS", "COMSATS University", "UET Lahore", "GIKI", "Bahria University", "University of the Punjab", "University of Karachi", "Air University", "Virtual University", "University of Peshawar"];
    const detectedInst = instList.find(i => low.includes(i.toLowerCase().replace(" university", ""))) || "";

    const certList = ["AWS Cloud Practitioner", "Cisco Networking Basics", "Google Data Analytics Certificate", "Google UX Design Certificate", "HubSpot Content Marketing", "IBM AI Engineering", "ISTQB Foundation", "Meta Front-End Developer", "Microsoft Power BI Data Analyst"];
    const detectedCerts = certList.filter(c => low.includes(c.toLowerCase().slice(0, 12)));

    const langs = ["English", "Urdu", "Punjabi", "Pashto", "Sindhi", "Saraiki"].filter(l => new RegExp("\\b" + l + "\\b", "i").test(clean));

    const guessedName = lines[0] && lines[0].length < 48 && !/@/.test(lines[0]) ? lines[0].replace(/^name:\s*/i, "") : "";

    return {
      name: guessedName,
      email: emailM ? emailM[0] : "",
      phone: phoneM ? phoneM[0] : "",
      city: detectedCity,
      targetRole: detectedRole,
      expYears: expM ? Math.min(20, Number(expM[1])) : 0,
      education: detectedEdu,
      institution: detectedInst,
      skills: skillsFound,
      certifications: detectedCerts,
      languages: langs.length ? langs : ["English", "Urdu"]
    };
  }

  function analyzeResume(text, targetRole) {
    const clean = String(text || "");
    const parsed = parseResumeText(clean);
    const words = clean.split(/\s+/).filter(Boolean);
    const role = targetRole || parsed.targetRole || "Software Engineer";
    const expectedSkills = ROLE_DEFAULT_SKILLS[role] || ROLE_DEFAULT_SKILLS["Software Engineer"];
    const matchedExpected = expectedSkills.filter(s => parsed.skills.map(x => x.toLowerCase()).includes(s.toLowerCase()));
    const missingExpected = expectedSkills.filter(s => !parsed.skills.map(x => x.toLowerCase()).includes(s.toLowerCase()));

    const actionVerbs = ["built", "architected", "designed", "delivered", "optimized", "led", "automated", "reduced", "increased", "launched", "implemented", "analyzed", "managed", "engineered"];
    const verbsFound = actionVerbs.filter(v => new RegExp("\\b" + v + "\\b", "i").test(clean));
    const metricMatches = clean.match(/\b\d+(?:\.\d+)?%|\bPKR\s*[\d,]+|\$\s*[\d,]+|\b\d+x\b|\b\d+\s*(?:users|clients|projects|pipelines|models)\b/gi) || [];

    const atsScore = Math.min(100,
      (parsed.email ? 15 : 0) +
      (parsed.skills.length >= 4 ? 25 : parsed.skills.length * 6) +
      (parsed.education ? 15 : 5) +
      (words.length >= 90 && words.length <= 900 ? 20 : 10) +
      (verbsFound.length >= 3 ? 15 : verbsFound.length * 4) +
      (metricMatches.length >= 1 ? 10 : 0)
    );

    const keywordDensity = expectedSkills.length ? Math.round((matchedExpected.length / expectedSkills.length) * 100) : 70;
    const impactScore = Math.min(100, 35 + verbsFound.length * 10 + metricMatches.length * 14);
    const overallScore = Math.round(atsScore * 0.45 + keywordDensity * 0.35 + impactScore * 0.2);

    const suggestions = [];
    if (!metricMatches.length) {
      suggestions.push({
        priority: "High",
        section: "Work Experience Bullets",
        issue: "No quantified metrics detected (e.g., %, time saved, revenue, latency).",
        rewrite: `Replace generic duties with measurable impact: "Engineered ${expectedSkills[0] || "core"} workflow reducing manual turnaround time by 35% across 4 production squads."`
      });
    }
    if (missingExpected.length) {
      suggestions.push({
        priority: "High",
        section: "Technical Skills Alignment",
        issue: `Missing ${missingExpected.length} high-frequency ${role} keywords: ${missingExpected.join(", ")}.`,
        rewrite: `Add verified project evidence mentioning ${missingExpected.slice(0, 3).join(", ")} in your Summary and Skills section.`
      });
    }
    if (verbsFound.length < 3) {
      suggestions.push({
        priority: "Medium",
        section: "Action Verbs",
        issue: "Low action-verb density; ATS & recruiters scan for ownership verbs.",
        rewrite: `Start bullets with strong verbs like "Architected", "Automated", "Delivered", or "Optimized" rather than "Responsible for" or "Worked on".`
      });
    }
    if (!parsed.certifications.length) {
      suggestions.push({
        priority: "Tip",
        section: "Certifications",
        issue: "No industry certification listed.",
        rewrite: `Consider earning a verified badge aligned with ${role} (e.g., Google, IBM, AWS, or ISTQB) to unlock +4% AI match bonus.`
      });
    }

    return {
      parsed,
      wordCount: words.length,
      overallScore,
      atsScore,
      keywordDensity,
      impactScore,
      verbsFound,
      metricCount: metricMatches.length,
      matchedExpected,
      missingExpected,
      suggestions
    };
  }

  // Feature #93: AI Resume-to-Job Tailoring
  function tailorResumeToJob(profile, job) {
    const matchBefore = computeMatch(profile, job);
    const userSkills = extractSkillsList(profile);
    const jobSkills = extractSkillsList(job);
    const orderedSkills = [
      ...jobSkills.filter(js => userSkills.some(us => us.toLowerCase() === js.toLowerCase())),
      ...userSkills.filter(us => !jobSkills.some(js => js.toLowerCase() === us.toLowerCase()))
    ];

    const tailoredSummary = `${profile.expYears || 1}+ year ${profile.targetRole || job.role} aligning directly with ${job.company}'s ${job.title} mission. Core strengths in ${orderedSkills.slice(0, 5).join(", ")} with proven delivery in ${job.workMode} agile environments.`;
    const tailoredBullets = [
      `Applied ${matchBefore.matchedSkills.slice(0, 3).join(", ") || jobSkills.slice(0, 2).join(", ")} to solve high-priority production challenges aligned with ${job.role} KPIs.`,
      `Collaborated across cross-functional engineering & product teams using structured documentation and automated testing practices.`,
      matchBefore.missingSkills.length
        ? `Quick-ramp focus: actively integrating ${matchBefore.missingSkills.slice(0, 2).join(" & ")} alongside existing ${orderedSkills[0] || "core"} stack.`
        : `100% core skill stack coverage for ${job.title} (${jobSkills.join(", ")}).`
    ];

    const afterScore = Math.min(99, matchBefore.score + (matchBefore.missingSkills.length ? 6 : 3));
    return {
      beforeScore: matchBefore.score,
      afterScore,
      matchedKeywords: matchBefore.matchedSkills,
      gapKeywords: matchBefore.missingSkills,
      orderedSkills,
      tailoredSummary,
      tailoredBullets
    };
  }

  // Feature #22: AI Cover Letter Generator
  function generateCoverLetter(profile, job, tone) {
    const match = computeMatch(profile, job);
    const topSkills = (match.matchedSkills.length ? match.matchedSkills : extractSkillsList(profile)).slice(0, 4).join(", ") || "software problem solving";
    const t = tone || "Professional";
    const opener = {
      Professional: `Dear ${job.company} Hiring Team,\n\nI am writing to express my strong interest in the ${job.title} position (${job.city} • ${job.workMode}). With ${profile.expYears || 1} years of experience as a ${profile.targetRole || job.role}, my background aligns closely with your technical goals (${match.score}% AI compatibility).`,
      Enthusiastic: `Hello ${job.company} Team!\n\nI was thrilled to see your opening for ${job.title}! Having built projects across ${topSkills}, joining ${job.company}'s mission feels like the exact next chapter where I can contribute from day one.`,
      Executive: `Dear Talent Leadership at ${job.company},\n\nAcross ${profile.expYears || 2}+ years leading delivery in ${profile.targetRole || job.role}, I have focused on measurable outcomes, scalable architecture, and cross-team velocity—capabilities I would bring directly to your ${job.title} role.`,
      Concise: `Dear ${job.company} Recruiting Team,\n\nI am applying for ${job.title} (${job.workMode}). Highlights: ${profile.expYears || 1} yrs experience, core stack in ${topSkills}, and ${profile.education && profile.education[0] ? profile.education[0].degree : "relevant degree"}.`
    }[t];

    const body = `\n\nIn my recent work, I leveraged ${topSkills} to deliver dependable results, improve execution speed, and maintain high quality standards. ${profile.certifications && profile.certifications.length ? "Holding " + profile.certifications[0] + " further reinforces my readiness for your team's workflows." : ""}\n\n${match.missingSkills.length ? "While my core match covers " + match.matchedSkills.length + " of your primary requirements, I am rapidly ramping up on " + match.missingSkills.slice(0, 2).join(" and ") + " to deliver full-stack impact." : "My skillset satisfies all primary technical competencies outlined in your job description."}`;
    const closer = `\n\nThank you for your time and consideration. I welcome the opportunity to discuss how I can support ${job.company} in this role.\n\nWarm regards,\n${profile.fullName}\n${profile.email} | ${profile.city}`;
    return opener + body + closer;
  }

  // Feature #19 & #29: Skill Gap & 8-Week Personalized Learning Roadmap
  function analyzeSkillGap(profile, targetRoleOrJob) {
    const isJob = typeof targetRoleOrJob === "object" && targetRoleOrJob !== null;
    const role = isJob ? targetRoleOrJob.role : (targetRoleOrJob || profile.targetRole || "Machine Learning Engineer");
    const required = isJob ? extractSkillsList(targetRoleOrJob) : (ROLE_DEFAULT_SKILLS[role] || ROLE_DEFAULT_SKILLS["Software Engineer"]);
    const userSkills = new Set(extractSkillsList(profile).map(s => s.toLowerCase()));

    // Compute dataset demand frequency for this role across the 1,000 profiles
    const rolePeers = (window.SKILLMATCH_CANDIDATES || []).filter(c => c.role === role);
    const freqMap = {};
    rolePeers.forEach(p => (p.skills || []).forEach(sk => { freqMap[sk] = (freqMap[sk] || 0) + 1; }));

    const matched = required.filter(s => userSkills.has(s.toLowerCase()));
    const missing = required.filter(s => !userSkills.has(s.toLowerCase())).map(s => ({
      skill: s,
      peerPrevalence: rolePeers.length ? Math.round(((freqMap[s] || Math.round(rolePeers.length * 0.6)) / rolePeers.length) * 100) : 75,
      priority: (freqMap[s] || 0) > rolePeers.length * 0.5 ? "Critical" : "Recommended"
    }));
    const readiness = required.length ? Math.round((matched.length / required.length) * 100) : 100;

    return { role, required, matched, missing, readiness, peerCount: rolePeers.length };
  }

  function generateLearningRoadmap(missingItems, role) {
    const skills = missingItems.map(m => typeof m === "string" ? m : m.skill);
    const targets = skills.length ? skills : (ROLE_DEFAULT_SKILLS[role] || ["Python", "SQL", "Git"]).slice(0, 3);
    const weeks = [
      { week: "Weeks 1-2", focus: targets[0] || "Core Foundations", milestone: `Master fundamentals of ${targets[0] || role} and complete 2 guided exercises.`, project: `Mini-Project: Build a clean ${targets[0] || "core"} starter module on GitHub.` },
      { week: "Weeks 3-4", focus: targets[1] || "Applied Workflows", milestone: `Combine ${targets[0] || "foundations"} with ${targets[1] || "production tooling"} in realistic scenarios.`, project: `Portfolio Build: End-to-end ${role} case study with documentation.` },
      { week: "Weeks 5-6", focus: targets[2] || "Testing & Scaling", milestone: `Practice debugging, optimization, and interview-style technical problems.`, project: `Publish benchmarked demo & add quantified metrics to SkillMatch AI Resume.` },
      { week: "Weeks 7-8", focus: "Certification & Mock Interviews", milestone: `Complete an industry badge & pass 3 AI Mock Interviews scoring 85%+.`, project: `Apply to top 5 AI-matched ${role} openings with tailored cover letters.` }
    ];
    return weeks;
  }

  // Feature #27 & #26 & #20: Salary Prediction (empirically grounded in 1,000 PDF candidates!) + Career Path + Career Recommendations
  function predictSalary({ role, city, expYears, workMode, certification }) {
    const cands = window.SKILLMATCH_CANDIDATES || [];
    let pool = cands.filter(c => (!role || c.role === role));
    if (pool.length < 15) pool = cands;

    // Weight by proximity in expYears and city/workMode
    const mids = pool.map(c => {
      const baseMid = (c.salaryMin + c.salaryMax) / 2;
      const expDelta = (Number(expYears || 0) - c.expYears) * 6500;
      const cityBoost = (city && c.city === city) ? 1.04 : 1.0;
      const remoteBoost = (workMode === "Remote") ? 1.06 : 1.0;
      const certBoost = (certification && certification !== "No formal certification") ? 1.05 : 1.0;
      return Math.max(35000, Math.round((baseMid + expDelta) * cityBoost * remoteBoost * certBoost));
    }).sort((a, b) => a - b);

    const p25 = mids[Math.floor(mids.length * 0.25)] || 85000;
    const p50 = mids[Math.floor(mids.length * 0.50)] || 145000;
    const p75 = mids[Math.floor(mids.length * 0.75)] || 215000;
    return { p25, p50, p75, sampleSize: pool.length, role: role || "All Roles" };
  }

  function predictCareerPath(role, currentExp) {
    const baseExp = Number(currentExp || 0);
    const sal0 = predictSalary({ role, expYears: Math.max(0, baseExp) }).p50;
    const sal3 = predictSalary({ role, expYears: baseExp + 3 }).p50;
    const sal6 = predictSalary({ role, expYears: baseExp + 6 }).p50;
    const sal9 = Math.round(sal6 * 1.28);
    return [
      { stage: "Current Baseline", title: baseExp <= 1 ? `Junior ${role}` : role, years: `${baseExp} yrs`, medianPkr: sal0, unlock: "Core stack mastery & ATS profile 90%+" },
      { stage: "Next Milestone (+2-3 yrs)", title: `Mid-Senior ${role}`, years: `${baseExp + 3} yrs`, medianPkr: sal3, unlock: "System ownership, mentoring & verified certification" },
      { stage: "Senior Track (+5-6 yrs)", title: `Senior / Lead ${role}`, years: `${baseExp + 6} yrs`, medianPkr: sal6, unlock: "Architecture reviews, cross-squad leadership" },
      { stage: "Executive Track (+8+ yrs)", title: `Principal / Head of ${role.split(" ")[0]}`, years: `${baseExp + 9}+ yrs`, medianPkr: sal9, unlock: "Strategy, multi-team scaling & org impact" }
    ];
  }

  function recommendCareerTracks(profile) {
    const currentRole = profile.targetRole || "Software Engineer";
    const adjacent = ROLE_CLUSTERS[currentRole] || ["Data Analyst", "Project Coordinator", "Backend Developer"];
    const userSkills = new Set(extractSkillsList(profile).map(s => s.toLowerCase()));
    return [currentRole, ...adjacent].map(r => {
      const req = ROLE_DEFAULT_SKILLS[r] || [];
      const overlap = req.filter(s => userSkills.has(s.toLowerCase())).length;
      const fit = req.length ? Math.round((overlap / req.length) * 100) : 50;
      const sal = predictSalary({ role: r, expYears: profile.expYears, city: profile.city }).p50;
      return { role: r, skillFitPct: fit, medianSalaryPkr: sal, transitionEase: fit >= 65 ? "Smooth Transition" : (fit >= 35 ? "Moderate Upskilling" : "New Pivot") };
    });
  }

  // Feature #89, #90, #91: Job Market Analysis & Skill Demand Prediction from 1,000 profiles + active jobs
  function computeMarketAnalytics(jobs) {
    const cands = window.SKILLMATCH_CANDIDATES || [];
    const roleCounts = {};
    const cityCounts = {};
    const skillSupply = {};
    const roleSalarySum = {};

    cands.forEach(c => {
      roleCounts[c.role] = (roleCounts[c.role] || 0) + 1;
      cityCounts[c.city] = (cityCounts[c.city] || 0) + 1;
      roleSalarySum[c.role] = (roleSalarySum[c.role] || 0) + Math.round((c.salaryMin + c.salaryMax) / 2);
      (c.skills || []).forEach(s => { skillSupply[s] = (skillSupply[s] || 0) + 1; });
    });

    const jobSkillDemand = {};
    const roleJobDemand = {};
    (jobs || []).forEach(j => {
      roleJobDemand[j.role] = (roleJobDemand[j.role] || 0) + (j.vacancies || 1);
      (j.skills || []).forEach(s => { jobSkillDemand[s] = (jobSkillDemand[s] || 0) + (j.vacancies || 1); });
    });

    const roleBreakdown = Object.keys(roleCounts).map(r => ({
      role: r,
      candidateCount: roleCounts[r],
      openVacancies: roleJobDemand[r] || 0,
      avgExpectedPkr: Math.round(roleSalarySum[r] / roleCounts[r]),
      growthForecast: ["Machine Learning Engineer", "DevOps Engineer", "Cybersecurity Analyst", "Data Analyst", "UI/UX Designer"].includes(r) ? "+24% YoY" : "+14% YoY"
    })).sort((a, b) => b.avgExpectedPkr - a.avgExpectedPkr);

    const topSkills = Object.keys(skillSupply).map(s => ({
      skill: s,
      candidatesWithSkill: skillSupply[s],
      jobMentions: jobSkillDemand[s] || 0,
      trend: ["Python", "Kubernetes", "TensorFlow", "FastAPI", "React", "Power BI", "SIEM", "Figma", "Docker", "AWS"].includes(s) ? "Rising Demand" : "Steady Core"
    })).sort((a, b) => b.candidatesWithSkill - a.candidatesWithSkill);

    return { totalCandidates: cands.length, roleBreakdown, cityCounts, topSkills };
  }

  // Feature #28, #77, #92: AI JD Analyzer & Fraudulent Job Detector
  function detectFraud(jobOrText) {
    const isObj = typeof jobOrText === "object" && jobOrText !== null;
    const title = isObj ? (jobOrText.title || "") : "";
    const desc = isObj ? [jobOrText.title, jobOrText.description, (jobOrText.responsibilities || []).join(" "), (jobOrText.benefits || []).join(" ")].join(" ") : String(jobOrText || "");
    const low = desc.toLowerCase();
    const flags = [];
    let risk = 5;

    if (/(registration\s+fee|security\s+deposit|send\s+pkr|pay\s+first|upfront\s+fee|training\s+fee|gift\s+card)/.test(low)) {
      risk += 48;
      flags.push("Requests upfront registration fee, deposit, or payment from applicant");
    }
    if (/(whatsapp|telegram)\s*(me|at|number|:)?/i.test(low)) {
      risk += 22;
      flags.push("Directs applicants to off-platform WhatsApp/Telegram numbers");
    }
    if (/(guaranteed\s+(income|cash|payout)|earn\s+\d+.*(daily|weekly)|no\s+interview\s+needed|urgent\s+hiring\s+today\s+only)/.test(low)) {
      risk += 24;
      flags.push("Uses high-pressure urgency or guaranteed-payout claims");
    }
    if (title && (title === title.toUpperCase() || /!!+/.test(desc))) {
      risk += 10;
      flags.push("Excessive capitalization or exclamation marks typical of spam");
    }
    if (isObj && jobOrText.salaryMin > 300000 && Number(jobOrText.expMin || 0) === 0) {
      risk += 20;
      flags.push("Unrealistic PKR 300k+ monthly pay advertised for 0 years experience");
    }
    if (isObj && jobOrText.companyId) {
      const st = window.SkillMatchStore ? window.SkillMatchStore.getState() : null;
      const comp = st ? st.companies.find(c => c.id === jobOrText.companyId) : null;
      if (comp && !comp.verified) {
        risk += 15;
        flags.push("Employer profile is currently unverified or uses free webmail domain");
      }
    }

    risk = Math.min(99, risk);
    const verdict = risk >= 55 ? "High Risk Fraud" : (risk >= 30 ? "Caution Advised" : "Verified Safe");
    return { riskScore: risk, verdict, flags };
  }

  function analyzeJobDescription(text) {
    const clean = String(text || "");
    const parsed = parseResumeText(clean);
    const fraud = detectFraud(clean);
    const inferredRole = ALL_ROLES.find(r => new RegExp(r, "i").test(clean)) || "Software Engineer";
    const sal = predictSalary({ role: inferredRole, city: parsed.city || "Lahore", expYears: parsed.expYears || 2 });
    return {
      inferredRole,
      requiredSkills: parsed.skills.length ? parsed.skills : (ROLE_DEFAULT_SKILLS[inferredRole] || []).slice(0, 5),
      inferredExp: parsed.expYears,
      city: parsed.city || "Not specified / Remote",
      fairSalaryPkr: `${sal.p25.toLocaleString()} - ${sal.p75.toLocaleString()}`,
      fraud
    };
  }

  // Feature #24, #25, #84, #87, #88: AI Mock Interview Questions & Evaluation Rubric
  function generateInterviewQuestions(role, skills, difficulty) {
    const r = role || "Software Engineer";
    const sk = (skills && skills.length ? skills : (ROLE_DEFAULT_SKILLS[r] || ["Problem Solving", "Communication"]));
    const diff = difficulty || "Mid-Level";
    return [
      {
        id: "Q1",
        type: "Behavioral (STAR)",
        difficulty: diff,
        question: `Tell me about a challenging ${r} project where you had to deliver under tight deadlines using ${sk[0] || "your core skills"}. What was your specific action and measurable outcome?`,
        keyConcepts: ["situation", "action", "result", "%", "team", (sk[0] || "").toLowerCase()],
        tip: "Structure your answer with Situation -> Task -> Action -> Quantified Result.",
        modelAnswer: `In my previous role, our team faced a 30% bottleneck in ${sk[0] || "delivery"}. I took ownership of refactoring the pipeline, introducing automated validation with ${sk[1] || "best practices"}. As a result, we cut cycle time by 35% and delivered two days ahead of sprint deadline.`
      },
      {
        id: "Q2",
        type: "Technical Deep Dive",
        difficulty: diff,
        question: `How do you design, debug, and optimize a production solution involving ${sk[0] || "core tools"} and ${sk[1] || "data workflows"} to avoid common failure modes?`,
        keyConcepts: ["test", "scale", "performance", "error", "monitor", (sk[0] || "").toLowerCase(), (sk[1] || "").toLowerCase()],
        tip: "Mention trade-offs, edge cases, testing/validation, and monitoring metrics.",
        modelAnswer: `I start by defining clear input/output contracts and baseline metrics. When working with ${sk[0]} and ${sk[1]}, I isolate bottlenecks via profiling, add automated unit & edge-case tests, and monitor latency/error thresholds in production.`
      },
      {
        id: "Q3",
        type: "System & Collaboration Scenario",
        difficulty: diff,
        question: `Suppose stakeholders request an urgent scope change mid-sprint that risks quality in ${sk[2] || r} deliverables. How would you communicate trade-offs and protect delivery quality?`,
        keyConcepts: ["stakeholder", "scope", "priority", "quality", "trade-off", "communicate"],
        tip: "Highlight transparent communication, impact sizing, and phased prioritization.",
        modelAnswer: `I immediately quantify the scope impact on timeline and test coverage, then present two options to stakeholders: either ship an MVP phase on schedule or adjust the sprint scope for the added requirement while preserving automated QA standards.`
      },
      {
        id: "Q4",
        type: "Technical Verification",
        difficulty: diff,
        question: `Explain a concrete best practice or architectural pattern you apply regularly with ${sk[3] || sk[0] || r} and why it improves maintainability.`,
        keyConcepts: ["modular", "clean", "maintain", "security", "reusable", "documentation"],
        tip: "Connect the technical choice directly to team maintainability or reliability.",
        modelAnswer: `I enforce modular separation of concerns, clear naming, and automated checks so new engineers can onboard quickly and regressions are caught before deployment.`
      }
    ];
  }

  function evaluateInterviewAnswer(questionObj, answerText, durationSeconds) {
    const ans = String(answerText || "").trim();
    const words = ans.split(/\s+/).filter(Boolean);
    const low = ans.toLowerCase();

    if (words.length < 8) {
      return {
        overallScore: 28,
        technicalScore: 25,
        starScore: 20,
        communicationScore: 35,
        wpm: 0,
        fillerCount: 0,
        feedback: "Response is too brief for full evaluation. Aim for 45-120 words using the STAR framework and specific technical examples."
      };
    }

    const concepts = (questionObj.keyConcepts || []).filter(Boolean);
    const hitConcepts = concepts.filter(c => low.includes(c.toLowerCase()));
    const technicalScore = Math.min(100, Math.round(42 + (hitConcepts.length / Math.max(1, concepts.length)) * 58));

    const hasStar = /(situation|context|project|when|team)/.test(low) && /(i\s+built|i\s+designed|i\s+led|implemented|refactored|created|analyzed|action)/.test(low);
    const hasMetrics = /\d+%|\d+\s*(days|hours|users|ms|x|seconds|pkr)/i.test(ans);
    const starScore = Math.min(100, (hasStar ? 65 : 40) + (hasMetrics ? 30 : 5) + (words.length >= 35 ? 5 : 0));

    const fillers = (low.match(/\b(um|uh|like|basically|actually|sort of|kind of|you know)\b/g) || []).length;
    const sentences = ans.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
    const wpm = durationSeconds > 3 ? Math.round((words.length / durationSeconds) * 60) : 0;
    const paceBonus = (wpm >= 95 && wpm <= 165) ? 10 : 5;
    const communicationScore = Math.max(40, Math.min(100, 62 + Math.min(20, sentences * 5) + (words.length >= 40 ? 10 : 0) + paceBonus - fillers * 6));

    const overallScore = Math.round(technicalScore * 0.4 + starScore * 0.35 + communicationScore * 0.25);

    const strengths = [];
    if (hitConcepts.length) strengths.push(`Covered key concepts: ${hitConcepts.join(", ")}`);
    if (hasMetrics) strengths.push("Included measurable metrics/numbers");
    if (fillers === 0) strengths.push("Clear phrasing with zero filler words");

    const improvements = [];
    if (!hasMetrics) improvements.push("Add a concrete metric (e.g. '% faster', 'hours saved', 'users served')");
    if (words.length < 35) improvements.push("Expand with concrete technical trade-offs");
    if (fillers > 1) improvements.push(`Reduce filler words (${fillers} detected)`);

    return {
      overallScore,
      technicalScore,
      starScore,
      communicationScore,
      wpm,
      fillerCount: fillers,
      feedback: `${strengths.length ? "Strengths: " + strengths.join("; ") + ". " : ""}${improvements.length ? "Next step: " + improvements.join("; ") + "." : "Strong interview-ready delivery!"}`
    };
  }

  // Feature #23: AI Career Copilot Chatbot
  function answerCopilot(message, state) {
    const q = String(message || "").trim();
    const low = q.toLowerCase();
    const profile = state.seekerProfile;
    const activeJobs = (state.jobs || []).filter(j => j.status !== "Removed");

    if (/salary|pay|earn|pkr|compensation/.test(low)) {
      const role = ALL_ROLES.find(r => low.includes(r.toLowerCase())) || profile.targetRole;
      const city = ALL_CITIES.find(c => low.includes(c.toLowerCase())) || profile.city;
      const pred = predictSalary({ role, city, expYears: profile.expYears, workMode: profile.preferences.workMode });
      return {
        text: `Based on ${pred.sampleSize} peer profiles in our 1,000-candidate dataset for **${role}** (${profile.expYears} yrs exp in ${city}), expected monthly compensation is:\n• 25th Percentile: **PKR ${pred.p25.toLocaleString()}**\n• Median (P50): **PKR ${pred.p50.toLocaleString()}**\n• 75th Percentile: **PKR ${pred.p75.toLocaleString()}**`,
        actionLabel: "Open Salary Predictor",
        actionRoute: "#/ai-studio?tab=salary"
      };
    }

    if (/gap|missing|learn|roadmap|skill/.test(low)) {
      const gap = analyzeSkillGap(profile, profile.targetRole);
      return {
        text: `For your target role **${gap.role}**, your skill readiness is **${gap.readiness}%** (${gap.matched.length}/${gap.required.length} core skills). ${gap.missing.length ? "Top priority gaps: **" + gap.missing.map(m => m.skill).join(", ") + "**." : "You cover all core skills!"}`,
        actionLabel: "View 8-Week Learning Roadmap",
        actionRoute: "#/ai-studio?tab=gap"
      };
    }

    if (/resume|cv|score|ats/.test(low)) {
      const analysis = analyzeResume(profile.resume.rawText || profile.summary, profile.targetRole);
      return {
        text: `Your current Resume ATS Score is **${analysis.overallScore}/100** (Keyword Density: ${analysis.keywordDensity}%, Impact Score: ${analysis.impactScore}%). ${analysis.suggestions[0] ? "Top suggestion: " + analysis.suggestions[0].issue : "Your resume is well-optimized!"}`,
        actionLabel: "Open Resume Analyzer & Tailorer",
        actionRoute: "#/ai-studio?tab=resume"
      };
    }

    if (/interview|mock|question|prep/.test(low)) {
      return {
        text: `Ready to practice for **${profile.targetRole}**? Our AI Mock Interviewer supports typed, Web Speech voice interviews, and optional consent-based camera presence coaching with instant STAR scoring.`,
        actionLabel: "Start AI Mock Interview",
        actionRoute: "#/ai-studio?tab=interview"
      };
    }

    // Default: Recommend Top 3 AI Matched Jobs for current seeker or query
    const parsedQuery = parseNaturalQuery(q);
    let candidatesJobs = activeJobs;
    if (parsedQuery.city) candidatesJobs = candidatesJobs.filter(j => j.city === parsedQuery.city || j.workMode === "Remote");
    if (parsedQuery.workMode) candidatesJobs = candidatesJobs.filter(j => j.workMode === parsedQuery.workMode);
    const ranked = candidatesJobs
      .filter(j => j.status === "Approved")
      .map(j => ({ job: j, match: computeMatch(profile, j) }))
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, 3);

    const lines = ranked.map((r, i) => `${i + 1}. **${r.job.title}** (${r.job.company}, ${r.job.city} • ${r.job.workMode}) — **${r.match.score}% Match**`).join("\n");
    return {
      text: `Here are your top AI-matched roles right now for **${profile.fullName}** (${profile.targetRole}):\n${lines}\n\nAsk me about *salaries*, *skill gaps*, *resume score*, or *interview prep*!`,
      actionLabel: "Browse All Matched Jobs",
      actionRoute: "#/jobs"
    };
  }

  return {
    ALL_SKILLS,
    ALL_CITIES,
    ALL_ROLES,
    ROLE_DEFAULT_SKILLS,
    normSkill,
    extractSkillsList,
    computeMatch,
    rankCandidatesForJob,
    parseNaturalQuery,
    parseResumeText,
    analyzeResume,
    tailorResumeToJob,
    generateCoverLetter,
    analyzeSkillGap,
    generateLearningRoadmap,
    predictSalary,
    predictCareerPath,
    recommendCareerTracks,
    computeMarketAnalytics,
    detectFraud,
    analyzeJobDescription,
    generateInterviewQuestions,
    evaluateInterviewAnswer,
    answerCopilot
  };
})();
