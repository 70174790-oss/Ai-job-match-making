# SkillMatch AI — Explainable AI Job Matchmaking Web App

An end-to-end, zero-restriction **AI-Based Job Matchmaking Web Application** styled after the `JobFinder Portal` template (`jobfinderportal-master`), integrating all **1,000 synthetic candidate profiles** from `skillmatch_ai_synthetic_candidates_1000.pdf` and all **122 features** from `features/AI-Based Job Matchmaking features.txt`.

Designed as a **100% static client-side application** (HTML5 + CSS3 + Vanilla JS + embedded 1,000-profile JSON/JS data), it runs seamlessly both locally and live on **GitHub Pages** without any backend server or paywall restrictions.

---

## Core Modules & Feature Coverage (1–122)

1. **Job Discovery & Public Portal (`#/home`, `#/jobs`, `#/job/:id`)**
   - Natural-language AI Conversational Job Search (e.g., `"remote Python above 150k"`, `"ML Engineer in Lahore"`)
   - Multi-facet filters: Sector, Work Mode (Remote/Hybrid/On-site), Employment Type (Full-time/Part-time/Internship/Contract), 12 Cities, Experience, Salary Range Slider (PKR), Minimum AI Match %, Posted Within, Fraud Safety toggle
   - Explainable AI Compatibility % breakdown, Saved Jobs, Recently Viewed Jobs, Similar Job Recommendations, Job Alerts

2. **Job Seeker Career Hub (`#/seeker`)**
   - Registration, Login/Logout with Web Crypto salted `SHA-256` password hashing + Zero-Restriction Instant Role Switch
   - Instant profile loader for all **1,000 PDF candidates** (`CAND-0001` – `CAND-1000`)
   - Editable Profile, Career Preferences, Skills Manager, Education, Work Experience, Profile Completion Score
   - Pure-JS **PDF / DOCX / TXT Resume Upload** & **AI Resume Builder** with print-to-PDF / HTML export
   - Application Tracking Dashboard, Timeline Audit, Withdraw, Interview Scheduling & `.ics` Calendar download, Recruiter Messaging, Career Progress Tracker & Optional Work-Style Reflection

3. **AI Career & Matchmaking Studio (`#/ai-studio`)**
   - **AI Resume Parser, Analyzer & Skill Extractor** (ATS structure, keywords, impact metrics & AI rewrite suggestions)
   - **AI Resume-to-Job Tailoring** & **AI Cover Letter Generator** (4 tones)
   - **AI Job Description & Fraud Scanner**
   - **AI Skill Gap Analysis**, **Adjacent Career Recommendations** & **8-Week Personalized Learning Roadmap**
   - **AI Salary & Career Path Predictor** empirically benchmarked across the 1,000 candidate profiles
   - **AI Mock & Voice Interview** (Web Speech API voice recognition + TTS, STAR & technical evaluation, communication WPM/filler analysis, optional consent-based local camera framing practice)
   - **AI Job Market & Skill Demand Analytics** + Floating **AI Career Copilot**

4. **Recruiter / Employer Hub (`#/recruiter`)**
   - **AI Candidate Matching & Ranking** across all 1,000 profiles (`CAND-0001`–`CAND-1000`)
   - **1,000-Candidate Talent Search Directory** with pagination & filters
   - Post / Edit / Delete Jobs, Company Profile Management, Applicants Pipeline, Shortlist/Reject, Download Candidate CVs, Interview Management, Messaging & Recruitment Analytics

5. **Admin & Trust Dashboard (`#/admin`)**
   - **AI Fraudulent Job Detection** queue, Job Moderation, User & Recruiter Management, Account Suspension
   - **Platform Analytics**, **AI Usage Monitoring**, User Reports Management, Feedback Management, and live tunable **AI Matching Weights**

6. **Support, Plans & Privacy (`#/support`)**
   - FAQ, Help Guides, Contact Us & Community Reviews, Subscription Plans (**100% Unlocked Free in Open Access Mode**), Dark / Light Mode, Multi-Language (`English`, `Urdu`, `Arabic`), In-App & Email Outbox Notifications, Consent Management, JSON Data Export & Account Deletion

---

## How to Push to GitHub & Make It Live (GitHub Pages)

```bash
git init
git add .
git commit -m "Initial commit: SkillMatch AI complete job matchmaking web app"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
git push -u origin main
```

Then on GitHub:
1. Open your repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. Within ~1 minute, your live app URL (`https://<YOUR-USERNAME>.github.io/<YOUR-REPO>/`) will be active!
