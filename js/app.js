// Application Shell, Hash Router, Dark/Light Mode, Multi-Language i18n, AI Career Copilot & Global Chrome
window.SkillMatchApp = (function () {
  function toast(message) {
    const stack = document.getElementById("sm-toast-stack");
    const el = document.createElement("div");
    el.className = "sm-toast";
    el.innerHTML = `<i class="fas fa-check-circle"></i> ${String(message).replace(/</g, "&lt;")}`;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 250);
    }, 3400);
  }

  function parseHash() {
    const raw = (location.hash || "#/home").replace(/^#\/?/, "");
    const [pathPart, queryPart] = raw.split("?");
    const segs = pathPart.split("/").filter(Boolean);
    const route = segs[0] || "home";
    const param = segs[1] || "";
    const query = {};
    if (queryPart) {
      new URLSearchParams(queryPart).forEach((v, k) => { query[k] = v; });
    }
    return { route, param, query };
  }

  function updateChrome() {
    const st = window.SkillMatchStore.getState();
    document.documentElement.setAttribute("data-theme", st.theme || "light");
    window.SkillMatchI18n.setLang(st.lang || "en");

    // Translate static i18n elements
    document.querySelectorAll("[data-i18n]").forEach(el => {
      el.textContent = window.SkillMatchI18n.t(el.dataset.i18n);
    });
    document.getElementById("sm-lang-select").value = st.lang || "en";

    const themeBtn = document.getElementById("sm-theme-toggle");
    themeBtn.innerHTML = st.theme === "dark"
      ? `<i class="fas fa-sun"></i> <span>Light</span>`
      : `<i class="fas fa-moon"></i> <span>Dark</span>`;

    // Active Role Switcher
    document.querySelectorAll("[data-role-switch]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.roleSwitch === st.currentUser.role);
    });
    document.getElementById("sm-active-user-pill").textContent = `${st.currentUser.name} (${st.currentUser.role.toUpperCase()})`;

    // Unread notifications count
    const unread = st.notifications.filter(n => !n.read).length;
    document.getElementById("sm-notif-count").textContent = unread;

    // Header Auth button state
    const authBtns = document.getElementById("sm-auth-header-btns");
    if (st.currentUser.authenticated) {
      authBtns.innerHTML = `
        <button type="button" class="btn head-btn1" onclick="SkillMatchExtras.openAuthModal('login')">${st.currentUser.role.toUpperCase()} Account</button>
        <button type="button" class="btn head-btn2" onclick="SkillMatchStore.logout();SkillMatchApp.rerender();">Logout</button>
      `;
    } else {
      authBtns.innerHTML = `
        <button type="button" class="btn head-btn1" onclick="SkillMatchExtras.openAuthModal('register')">Register</button>
        <button type="button" class="btn head-btn2" onclick="SkillMatchExtras.openAuthModal('login')">Login</button>
      `;
    }

    // Global Admin Banner
    const bannerEl = document.getElementById("sm-global-banner");
    if (st.settings.maintenanceBanner) {
      bannerEl.style.display = "block";
      bannerEl.textContent = st.settings.maintenanceBanner;
    } else {
      bannerEl.style.display = "none";
    }

    // Footer live stats
    const totalAI = Object.values(st.aiUsage).reduce((a, b) => a + b, 0);
    document.getElementById("ft-stat-candidates").textContent = (window.SKILLMATCH_CANDIDATES || []).length.toLocaleString();
    document.getElementById("ft-stat-jobs").textContent = st.jobs.filter(j => j.status === "Approved").length;
    document.getElementById("ft-stat-ai").textContent = totalAI.toLocaleString() + "+";
  }

  function renderRoute() {
    updateChrome();
    const { route, param, query } = parseHash();
    const main = document.getElementById("app-main");

    document.querySelectorAll("[data-route]").forEach(a => {
      const target = a.dataset.route;
      a.classList.toggle("active-nav", target === route || (route === "job" && target === "jobs"));
      a.classList.toggle("active", target === route || (route === "job" && target === "jobs"));
    });

    if (route === "home") window.SkillMatchPublic.renderHome(main);
    else if (route === "jobs") window.SkillMatchPublic.renderJobs(main, query);
    else if (route === "job") window.SkillMatchPublic.renderJobDetails(main, param);
    else if (route === "seeker") window.SkillMatchSeeker.render(main, query);
    else if (route === "ai-studio") window.SkillMatchAIStudio.render(main, query);
    else if (route === "recruiter") window.SkillMatchRecruiter.render(main, query);
    else if (route === "admin") window.SkillMatchAdmin.render(main, query);
    else if (route === "support") window.SkillMatchExtras.renderSupport(main, query);
    else window.SkillMatchPublic.renderHome(main);

    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function initCopilot() {
    const fab = document.getElementById("sm-copilot-fab");
    const drawer = document.getElementById("sm-copilot-drawer");
    const body = document.getElementById("sm-copilot-body");
    const close = document.getElementById("sm-copilot-close");
    const form = document.getElementById("sm-copilot-form");
    const input = document.getElementById("sm-copilot-input");

    function appendBubble(role, text, actionLabel, actionRoute) {
      const div = document.createElement("div");
      div.className = "sm-chat-bubble " + role;
      const html = String(text)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>");
      div.innerHTML = html;
      if (actionLabel && actionRoute) {
        const a = document.createElement("a");
        a.href = actionRoute;
        a.className = "sm-btn-primary sm-btn-sm mt-2";
        a.textContent = actionLabel;
        a.onclick = () => drawer.classList.remove("open");
        div.appendChild(document.createElement("br"));
        div.appendChild(a);
      }
      body.appendChild(div);
      body.scrollTop = body.scrollHeight;
    }

    appendBubble("ai", "Hi! I am **SkillMatch AI Copilot**. Ask me about top matching jobs, PKR salary predictions, skill gaps, or resume feedback!");

    function ask(q) {
      if (!q) return;
      appendBubble("user", q);
      window.SkillMatchStore.trackAI("chatTurns", 1);
      const ans = window.SkillMatchAI.answerCopilot(q, window.SkillMatchStore.getState());
      appendBubble("ai", ans.text, ans.actionLabel, ans.actionRoute);
    }

    fab.addEventListener("click", () => drawer.classList.toggle("open"));
    close.addEventListener("click", () => drawer.classList.remove("open"));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      input.value = "";
      ask(q);
    });
    document.querySelectorAll(".sm-copilot-prompt").forEach(btn => {
      btn.addEventListener("click", () => ask(btn.dataset.q));
    });
  }

  function init() {
    // Role Switcher
    document.querySelectorAll("[data-role-switch]").forEach(btn => {
      btn.addEventListener("click", () => {
        const role = btn.dataset.roleSwitch;
        window.SkillMatchStore.switchRole(role);
        toast(`Switched active role to ${role.toUpperCase()} (Unrestricted Mode)`);
        if (role === "recruiter") location.hash = "#/recruiter";
        else if (role === "admin") location.hash = "#/admin";
        else location.hash = "#/seeker";
      });
    });

    // Dark / Light Toggle
    document.getElementById("sm-theme-toggle").addEventListener("click", () => {
      const st = window.SkillMatchStore.getState();
      st.theme = st.theme === "dark" ? "light" : "dark";
      window.SkillMatchStore.notify();
      updateChrome();
    });

    // Multi-Language Select
    document.getElementById("sm-lang-select").addEventListener("change", (e) => {
      const st = window.SkillMatchStore.getState();
      st.lang = e.target.value;
      window.SkillMatchStore.notify();
      rerender();
    });

    // Notifications & Privacy buttons
    document.getElementById("sm-notif-btn").addEventListener("click", () => window.SkillMatchExtras.openNotificationsModal());
    document.getElementById("sm-privacy-btn").addEventListener("click", () => { location.hash = "#/support?tab=privacy"; });

    // Modal Backdrop close on outside click or ESC
    document.getElementById("sm-modal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "sm-modal-backdrop") window.SkillMatchExtras.closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") window.SkillMatchExtras.closeModal();
    });

    // Footer Newsletter local subscription
    document.getElementById("sm-footer-newsletter").addEventListener("submit", (e) => {
      e.preventDefault();
      const em = document.getElementById("sm-footer-email").value.trim();
      if (!em) return;
      window.SkillMatchStore.addNotification("alert", "Newsletter & Job Alert Subscribed", `Subscribed ${em} to weekly AI talent & job match summaries.`, "#/seeker?tab=alerts");
      window.SkillMatchStore.notify();
      document.getElementById("sm-footer-email").value = "";
      updateChrome();
      toast(`Subscribed ${em} locally! Preview saved in Alerts > Email Outbox.`);
    });

    window.addEventListener("hashchange", renderRoute);
    initCopilot();
    renderRoute();
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    toast,
    updateChrome,
    rerender: renderRoute
  };
})();
