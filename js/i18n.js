// Multi-language i18n dictionary (English, Urdu, Arabic) — Feature #115
window.SkillMatchI18n = {
  lang: "en",
  dict: {
    en: {
      dir: "ltr",
      langName: "English",
      nav_home: "Home",
      nav_jobs: "Find Jobs",
      nav_seeker: "Seeker Hub",
      nav_ai: "AI Studio",
      nav_recruiter: "Recruiter Hub",
      nav_admin: "Admin",
      nav_support: "Support",
      btn_register: "Register",
      btn_login: "Login",
      btn_logout: "Logout",
      hero_title: "Find Your AI-Matched Dream Career",
      hero_subtitle: "Explainable AI matchmaking powered by 1,000+ talent profiles, instant resume parsing, and zero restrictions.",
      search_placeholder: "Job title, skill, or ask AI (e.g. remote Python in Lahore)...",
      search_btn: "Find Job",
      cat_tag: "AI Talent Marketplace",
      cat_title: "Browse Top Sectors",
      cv_tag: "AI Resume Intelligence",
      cv_title: "Make a Difference with Your Smart Online Resume!",
      cv_btn: "Upload & Analyze CV",
      featured_tag: "Live AI Compatibility",
      featured_title: "Featured Matched Jobs",
      how_tag: "AI Matchmaking Flow",
      how_title: "How SkillMatch AI Works",
      unrestricted_badge: "Open Access Mode — All AI & Recruiter Features Unlocked"
    },
    ur: {
      dir: "rtl",
      langName: "اردو (Urdu)",
      nav_home: "ہوم",
      nav_jobs: "نوکریاں تلاش کریں",
      nav_seeker: "امیدوار ہب",
      nav_ai: "اے آئی اسٹوڈیو",
      nav_recruiter: "ریکروٹر ہب",
      nav_admin: "ایڈمن",
      nav_support: "مدد اور رابطہ",
      btn_register: "رجسٹر کریں",
      btn_login: "لاگ ان",
      btn_logout: "لاگ آؤٹ",
      hero_title: "اپنا AI میچڈ بہترین کیریئر تلاش کریں",
      hero_subtitle: "1,000 پروفائلز، اسمارٹ ریزیومے پارسنگ اور بغیر کسی پابندی کے مکمل جاب میچ میکنگ۔",
      search_placeholder: "نوکری کا عنوان، اسکل یا AI سے پوچھیں...",
      search_btn: "نوکری تلاش کریں",
      cat_tag: "اے آئی ٹیلنٹ مارکیٹ",
      cat_title: "نمایاں شعبے دیکھیں",
      cv_tag: "AI ریزیومے انٹیلیجنس",
      cv_title: "اپنے اسمارٹ آن لائن ریزیومے کے ساتھ فرق پیدا کریں!",
      cv_btn: "ریزیومے اپ لوڈ کریں",
      featured_tag: "لائیو AI مطابقت",
      featured_title: "نمایاں میچڈ نوکریاں",
      how_tag: "طریقہ کار",
      how_title: "SkillMatch AI کیسے کام کرتا ہے",
      unrestricted_badge: "مکمل رسائی — تمام AI اور ریکروٹر فیچرز مفت دستیاب ہیں"
    },
    ar: {
      dir: "rtl",
      langName: "العربية (Arabic)",
      nav_home: "الرئيسية",
      nav_jobs: "البحث عن وظائف",
      nav_seeker: "مركز الباحث",
      nav_ai: "استوديو الذكاء الاصطناعي",
      nav_recruiter: "مركز التوظيف",
      nav_admin: "الإدارة",
      nav_support: "الدعم",
      btn_register: "تسجيل",
      btn_login: "دخول",
      btn_logout: "خروج",
      hero_title: "ابحث عن وظيفتك المثالية بالذكاء الاصطناعي",
      hero_subtitle: "مطابقة ذكية مدعومة بـ 1,000 ملف مرشح وتحليل فوري للسيرة الذاتية دون أي قيود.",
      search_placeholder: "المسمى الوظيفي أو المهارة أو اسأل الذكاء الاصطناعي...",
      search_btn: "ابحث الآن",
      cat_tag: "سوق المواهب الذكي",
      cat_title: "تصفح أبرز القطاعات",
      cv_tag: "تحليل السيرة الذاتية",
      cv_title: "اصنع فرقاً بسيرتك الذاتية الذكية عبر الإنترنت!",
      cv_btn: "ارفع سيرتك الذاتية",
      featured_tag: "توافق فوري بالذكاء الاصطناعي",
      featured_title: "الوظائف الموصى بها",
      how_tag: "آلية العمل",
      how_title: "كيف يعمل SkillMatch AI",
      unrestricted_badge: "وصول مفتوح — جميع ميزات الذكاء الاصطناعي والتوظيف متاحة مجاناً"
    }
  },
  t(key) {
    const langDict = this.dict[this.lang] || this.dict.en;
    return langDict[key] || this.dict.en[key] || key;
  },
  setLang(code) {
    this.lang = this.dict[code] ? code : "en";
    document.documentElement.setAttribute("data-lang", this.lang);
    document.documentElement.setAttribute("dir", this.dict[this.lang].dir);
  }
};
