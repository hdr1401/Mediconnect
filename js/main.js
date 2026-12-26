const UI = {
  initTheme() {
    const saved = localStorage.getItem(DB_KEYS.THEME) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
  },
  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(DB_KEYS.THEME, next);
    window.dispatchEvent(new CustomEvent('themechange', { detail: next }));
  },
  toast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span><button style="background:none;border:none;color:#fff;cursor:pointer;font-size:1.1rem;" onclick="this.parentElement.remove()">&times;</button>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3800);
  },
  openModal(id) { document.getElementById(id)?.classList.add('active'); },
  closeModal(id) { document.getElementById(id)?.classList.remove('active'); },
  maskPhone(phone = '') {
    const clean = String(phone).replace(/\D/g, '');
    return clean.length < 4 ? '••••••' : `+91 ••••••${clean.slice(-4)}`;
  },
  formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return isNaN(d) ? dateStr : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  },
  getStatusBadge(status) {
    const map = {
      'Access Granted': 'badge-success', 'Active': 'badge-success', 'Normal': 'badge-success', 'Approved': 'badge-success',
      'Upcoming': 'badge-primary',
      'Awaiting Consent': 'badge-warning', 'Pending': 'badge-warning', 'On Leave': 'badge-warning',
      'Access Denied': 'badge-danger', 'Consent Revoked': 'badge-danger', 'Suspended': 'badge-danger', 'Rejected': 'badge-danger', 'Cancelled': 'badge-danger',
      'Consent Expired': 'badge-neutral', 'Access Not Requested': 'badge-neutral'
    };
    return `<span class="badge ${map[status] || 'badge-neutral'}">${status}</span>`;
  }
};

const NAV_CONFIG = {
  patient: [
    { id: 'overview', label: 'Overview', href: 'patient-dashboard.html', icon: 'layout-dashboard' },
    { id: 'medical-history', label: 'Medical History', href: 'medical-history.html', icon: 'file-text' },
    { id: 'prescriptions', label: 'Prescriptions', href: 'prescriptions.html', icon: 'pill' },
    { id: 'lab-reports', label: 'Lab Reports', href: 'lab-reports.html', icon: 'flask-conical' },
    { id: 'appointments', label: 'Appointments', href: 'appointments.html', icon: 'calendar' },
    { id: 'consent', label: 'Consent Management', href: 'consent-management.html', icon: 'shield-check' }
  ],
  hospital: [
    { id: 'overview', label: 'Overview', href: 'hospital-dashboard.html', icon: 'layout-dashboard' },
    { id: 'patient-search', label: 'Patient Search', href: 'patient-search.html', icon: 'search' },
    { id: 'add-record', label: 'Add Medical Record', href: 'add-medical-record.html', icon: 'file-plus' },
    { id: 'prescriptions', label: 'Prescriptions', href: 'hospital-prescriptions.html', icon: 'pill' },
    { id: 'doctors', label: 'Doctors Management', href: 'doctors.html', icon: 'stethoscope' },
    { id: 'staff', label: 'Staff Management', href: 'staff.html', icon: 'users' }
  ],
  admin: [
    { id: 'overview', label: 'Overview', href: 'admin-dashboard.html', icon: 'layout-dashboard' },
    { id: 'applications', label: 'Hospital Applications', href: 'hospital-applications.html', icon: 'building-2' },
    { id: 'hospitals', label: 'Registered Hospitals', href: 'manage-hospitals.html', icon: 'hospital' },
    { id: 'audit-logs', label: 'Audit Logs', href: 'audit-logs.html', icon: 'scroll-text' }
  ]
};

function initDashboardShell() {
  const shell = document.getElementById('app-shell');
  if (!shell) return;
  const requiredRole = shell.dataset.role;
  const activePage = shell.dataset.page;
  const session = Storage.getSession();

  if (!session || session.role !== requiredRole) {
    window.location.href = `${requiredRole}-login.html`;
    return;
  }

  const navItems = NAV_CONFIG[requiredRole] || [];
  const notifs = Storage.get(DB_KEYS.NOTIFICATIONS, []).filter(n => n.role === requiredRole && (!n.userId || n.userId === session.id));
  const unreadCount = notifs.filter(n => !n.read).length;

  const sidebarHTML = `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-brand">
        <a href="../index.html" class="brand-logo"><span class="brand-icon">+</span><span>MediConnect</span></a>
        <button class="btn-ghost btn-sm mobile-only" onclick="toggleSidebar()">✕</button>
      </div>
      <nav class="sidebar-nav">
        ${navItems.map(item => `<a href="${item.href}" class="nav-item ${item.id === activePage ? 'active' : ''}"><i data-lucide="${item.icon}"></i><span>${item.label}</span></a>`).join('')}
      </nav>
      <div class="sidebar-footer">
        <button class="nav-item logout-btn" onclick="logoutUser()"><i data-lucide="log-out"></i><span>Logout</span></button>
      </div>
    </aside>`;

  const topbarHTML = `
    <header class="topbar">
      <div class="topbar-left">
        <button class="btn-ghost btn-sm" onclick="toggleSidebar()" aria-label="Toggle Menu"><i data-lucide="menu"></i></button>
        <div>
          <h1 class="topbar-title">${shell.dataset.title || 'Dashboard'}</h1>
          ${session.role === 'patient' ? `<span class="badge badge-primary mono">${session.id}</span>` : ''}
        </div>
      </div>
      <div class="topbar-right">
        <button class="btn-ghost btn-sm" onclick="UI.toggleTheme()" title="Toggle Theme"><i data-lucide="sun-moon"></i></button>
        <div class="notif-wrapper">
          <button class="btn-ghost btn-sm notif-btn" onclick="toggleNotifDropdown()">
            <i data-lucide="bell"></i>
            ${unreadCount > 0 ? `<span class="notif-badge">${unreadCount}</span>` : ''}
          </button>
          <div class="notif-dropdown" id="notif-dropdown">
            <div class="notif-header"><strong>Notifications</strong><button class="btn-ghost btn-sm" onclick="markAllNotifsRead()">Mark all read</button></div>
            <div class="notif-list">
              ${notifs.length ? notifs.slice(0, 6).map(n => `<a href="${n.link}" class="notif-item ${n.read ? '' : 'unread'}"><div class="notif-title">${n.title}</div><div class="notif-msg">${n.message}</div></a>`).join('') : '<div class="notif-empty">No notifications yet.</div>'}
            </div>
          </div>
        </div>
        <div class="user-pill">
          <div class="avatar">${session.name.charAt(0).toUpperCase()}</div>
          <div class="user-meta"><span class="user-name">${session.name}</span><span class="user-role">${session.role.toUpperCase()}</span></div>
        </div>
      </div>
    </header>`;

  const mainContent = shell.innerHTML;
  shell.innerHTML = `${sidebarHTML}<div class="main-wrapper">${topbarHTML}<main class="page-content">${mainContent}</main></div>`;
  if (window.lucide) lucide.createIcons();
}

function toggleSidebar() { document.getElementById('sidebar')?.classList.toggle('open'); }
function toggleNotifDropdown() { document.getElementById('notif-dropdown')?.classList.toggle('open'); }
function markAllNotifsRead() {
  const session = Storage.getSession();
  const list = Storage.get(DB_KEYS.NOTIFICATIONS, []).map(n => n.role === session.role ? { ...n, read: true } : n);
  Storage.set(DB_KEYS.NOTIFICATIONS, list);
  window.location.reload();
}
function logoutUser() {
  const session = Storage.getSession();
  const role = session ? session.role : 'patient';
  Storage.clearSession();
  window.location.href = `${role}-login.html`;
}

document.addEventListener('DOMContentLoaded', () => {
  UI.initTheme();
  initDashboardShell();
  if (window.lucide) lucide.createIcons();
});
