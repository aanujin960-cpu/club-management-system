// ===== Нийтлэг: theme, эрх (role), tab солих, modal, tab ачаалагч =====

async function checkAuth() {
    if (!Auth.getToken()) {
        Auth.logout();
        return false;
    }

    try {
        const result = await apiRequest("/profile/clubs");

        const club = result.clubs.find(
            c => String(c.id) === Auth.getClubId()
        );

        if (!club) {
            Auth.logout();
            return false;
        }

        sessionStorage.setItem("role", club.role);

        const pageRole = document.body.dataset.role;

        if (pageRole !== club.role) {
            window.location.replace(
                club.role === "leader"
                    ? "leader.html"
                    : "member.html"
            );

            return false;
        }

        return true;

    } catch (error) {
        Auth.logout();
        return false;
    }
}

function setTheme(isLight) {
  document.body.classList.toggle('light-mode', isLight);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = isLight ? '🌙' : '☀️';
  try { localStorage.setItem('clubTheme', isLight ? 'light' : 'dark'); } catch (err) { /* ignore */ }
}

function toggleTheme() {
  setTheme(!document.body.classList.contains('light-mode'));
}

(function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('clubTheme') || localStorage.getItem('leaderTheme'); } catch (err) { /* ignore */ }
  setTheme(saved === 'light');
})();

// State management
let currentRole = document.body.dataset.role || 'member';
const LEADER_TABS = ['reports', 'applications', 'budget', 'members'];

// Role switcher logic: member and leader have different permissions in the demo UI.
function switchRole(role) {
  if (role !== sessionStorage.getItem("role")) {
    return;
  }
  currentRole = role;
  const roleMemberBtn = document.getElementById('roleMemberBtn');
  const roleLeaderBtn = document.getElementById('roleLeaderBtn');
  const leaderMenuSection = document.getElementById('leaderMenuSection');
  const userRoleDisplay = document.getElementById('userRoleDisplay');

  const isLeader = role === 'leader';
  if (roleLeaderBtn && roleMemberBtn) {
    roleLeaderBtn.className = isLeader
      ? "flex-1 py-2 rounded-lg transition-all duration-200 text-center font-semibold bg-amber-500 text-slate-950 shadow"
      : "flex-1 py-2 rounded-lg transition-all duration-200 text-center text-slate-400 hover:text-white";
    roleMemberBtn.className = !isLeader
      ? "flex-1 py-2 rounded-lg transition-all duration-200 text-center font-semibold bg-blue-600 text-white shadow"
      : "flex-1 py-2 rounded-lg transition-all duration-200 text-center text-slate-400 hover:text-white";
  }
  const fixedRoleBadge = document.getElementById('fixedRoleBadge');
  if (fixedRoleBadge) {
    fixedRoleBadge.innerHTML = isLeader
      ? '<span class="text-amber-400"><i class="fa-solid fa-user-shield mr-2"></i>Ахлагчийн эрх</span>'
      : '<span class="text-blue-400"><i class="fa-solid fa-user mr-2"></i>Гишүүний эрх</span>';
  }

  leaderMenuSection?.classList.toggle('hidden', !isLeader);
  document.querySelectorAll('[data-role="leader"]').forEach(control => {
    control.classList.toggle('hidden', !isLeader);
  });
  document.getElementById('addAnnouncementBtn')?.classList.toggle('hidden', !isLeader);
  if (userRoleDisplay) userRoleDisplay.innerText = isLeader
    ? "Багийн ахлагч • Кодлох клуб"
    : "Гишүүн • Кодлох клуб";

  // If a member switches from leader mode while viewing a restricted page, return home.
  const currentActive = document.querySelector('.tab-content:not(.hidden)');
  if (!isLeader && currentActive && LEADER_TABS.map(t => 'tab-' + t).includes(currentActive.id)) {
    showTab('home');
  }
}

// Tab switching functionality

// ===== Tab switching =====

function showTab(tabId) {
  if (window.innerWidth < 1024) {
    closeSidebar();
}

    // Хэрэглэгчийн эрх шалгах
    if (
        currentRole !== "leader" &&
        LEADER_TABS.includes(tabId)
    ) {
        tabId = "home";
    }

    const activeTab = document.getElementById(
        `tab-${tabId}`
    );

    if (!activeTab) {
        console.error("Tab not found:", tabId);
        return;
    }

    // Бүх tab-ийг нуух
    document.querySelectorAll(".tab-content")
        .forEach(tab => {
            tab.classList.add("hidden");
        });

    // Сонгосон tab-ийг харуулах
    activeTab.classList.remove("hidden");

    // Sidebar товчнуудын өнгийг шинэчлэх
    document.querySelectorAll(".nav-item")
        .forEach(item => {
            item.className =
                "nav-item flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition";
        });

    const activeNav = document.getElementById(
        `nav-${tabId}`
    );

    if (activeNav) {
        activeNav.className = LEADER_TABS.includes(tabId)
            ? "nav-item flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-sm text-amber-400 bg-amber-500/10 border border-amber-500/20 transition"
            : "nav-item flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-sm text-blue-400 bg-blue-500/10 border border-blue-500/20 transition";
    }

    // Dashboard мэдээлэл шинэчлэх
    if (
        tabId === "home" &&
        typeof loadDashboard === "function"
    ) {
        loadDashboard();
    }
}

// Modal Handlers
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// ===== Табуудыг (HTML) болон modal-уудыг тусдаа файлаас ачаалах =====
// Табын HTML: tabs/<role>/<нэр>.html, хоёр хуудсанд нийтлэг бол tabs/shared/<нэр>.html
const SHARED_TABS = ['announcements', 'profile'];
// Табтай хамт ачаалагдах modal-ууд: modals/<нэр>.html
const TAB_MODALS = {
  calendar: ['schedule'],
  announcements: ['announcement'],
  reports: ['report'],
  budget: ['expense', 'income']
};

const appReadyCallbacks = [];
// Tab-ийн JS файл өөрийн эхлүүлэх функцийг энд бүртгүүлнэ (HTML ачаалагдсаны дараа ажиллана)
function onAppReady(fn) { appReadyCallbacks.push(fn); }

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ' → HTTP ' + res.status);
  return res.text();
}


async function bootApp() {
  if (!(await checkAuth())) return;

  const main = document.getElementById('tabContainer');
  const modalBox = document.getElementById('modalContainer');
  const role = sessionStorage.getItem('role');

  const tabs = (document.body.dataset.tabs || '')
    .split(',')
    .map(t => t.trim())
    .filter(Boolean);

  try {
    const tabHtml = await Promise.all(
      tabs.map(t =>
        fetchText(
          'tabs/' +
          (SHARED_TABS.includes(t) ? 'shared' : role) +
          '/' + t + '.html'
        )
      )
    );

    const modalNames = [
      ...new Set(
        tabs.flatMap(t => TAB_MODALS[t] || [])
      )
    ];

    const modalHtml = await Promise.all(
      modalNames.map(n =>
        fetchText('modals/' + n + '.html')
      )
    );

    main.innerHTML = tabHtml.join('\n');
    modalBox.innerHTML = modalHtml.join('\n');

  } catch (err) {
    main.textContent =
      'Tab ачаалахад алдаа гарлаа: ' + err.message;
    return;
  }

  switchRole(role);

  appReadyCallbacks.forEach(fn => fn());
}

document.addEventListener('DOMContentLoaded', bootApp);


// ===== Responsive Mobile Sidebar =====

// Sidebar нээх
function openSidebar() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const icon = document.getElementById("mobileMenuIcon");
    const button = document.getElementById("mobileMenuBtn");

    if (window.innerWidth >= 1024) return;

    sidebar?.classList.add("sidebar-open");
    overlay?.classList.add("active");

    document.body.classList.add("sidebar-active");

    if (icon) {
        icon.className = "fa-solid fa-xmark";
    }

    button?.setAttribute("aria-expanded", "true");
    button?.setAttribute("aria-label", "Цэс хаах");
}

// Sidebar хаах
function closeSidebar() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const icon = document.getElementById("mobileMenuIcon");
    const button = document.getElementById("mobileMenuBtn");

    sidebar?.classList.remove("sidebar-open");
    overlay?.classList.remove("active");

    document.body.classList.remove("sidebar-active");

    if (icon) {
        icon.className = "fa-solid fa-bars";
    }

    button?.setAttribute("aria-expanded", "false");
    button?.setAttribute("aria-label", "Цэс нээх");
}

// Sidebar нээх, хаах
function toggleSidebar() {
    const sidebar = document.getElementById("sidebar");

    if (sidebar?.classList.contains("sidebar-open")) {
        closeSidebar();
    } else {
        openSidebar();
    }
}

// ESC дарахад хаах
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeSidebar();
    }
});

// Дэлгэц томроход mobile горимыг цэвэрлэх
window.addEventListener("resize", () => {
    if (window.innerWidth >= 1024) {
        closeSidebar();
    }
});
