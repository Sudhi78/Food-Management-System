/* ═══════════════════════════════════════════════════════════════
   auth.js — Session management & user authentication
   ═══════════════════════════════════════════════════════════════ */

const AUTH_KEY = 'fss_session';

const MOCK_USERS = [
  { id: 'u1', name: 'Alex Johnson', email: 'alex.johnson@fns.org', initials: 'AJ', provider: 'google', role: 'Admin' },
  { id: 'u2', name: 'Maria Chen',   email: 'maria.chen@fns.org',   initials: 'MC', provider: 'email',  role: 'Inspector' },
];

/**
 * Simulate Google OAuth sign-in.
 * Picks the first mock Google user and stores the session.
 */
function googleSignIn() {
  const user = MOCK_USERS[0];
  const session = {
    userId:   user.id,
    name:     user.name,
    email:    user.email,
    initials: user.initials,
    provider: user.provider,
    role:     user.role,
    loginAt:  Date.now(),
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  return session;
}

/**
 * Simulate email/password sign-in.
 * @param {string} email
 * @param {string} password
 * @returns {object|null} session object or null on failure
 */
function emailSignIn(email, password) {
  if (!email || !password) return null;
  const user = MOCK_USERS[1];
  const initials = email
    .split('@')[0]
    .split(/[.\-_]/)
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('');
  const session = {
    userId:   user.id,
    name:     email.split('@')[0].replace(/[.\-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    email:    email,
    initials: initials || email[0].toUpperCase(),
    provider: 'email',
    role:     user.role,
    loginAt:  Date.now(),
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  return session;
}

/**
 * Check if a valid session exists.
 * @returns {object|null}
 */
function getSession() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    // Sessions expire after 8 hours
    if (Date.now() - session.loginAt > 8 * 60 * 60 * 1000) {
      localStorage.removeItem(AUTH_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

/**
 * Protect a page. Redirect to login if no session.
 * @param {string} [loginPath='../index.html']
 */
function checkSession(loginPath = '../index.html') {
  const session = getSession();
  if (!session) {
    window.location.replace(loginPath);
    return null;
  }
  return session;
}

/**
 * Sign out: clear session and redirect to login.
 * @param {string} [loginPath='../index.html']
 */
function signOut(loginPath = '../index.html') {
  localStorage.removeItem(AUTH_KEY);
  window.location.replace(loginPath);
}

/**
 * Render the user account avatar + dropdown in the header.
 * Expects elements: #user-initials, #user-name, #user-email, #user-provider
 * and optional #account-dropdown, #avatar-btn
 */
function renderUserAccount(session) {
  if (!session) return;

  const initialsEl  = document.getElementById('user-initials');
  const nameEl      = document.getElementById('user-name');
  const emailEl     = document.getElementById('user-email');
  const providerEl  = document.getElementById('user-provider');
  const avatarBtn   = document.getElementById('avatar-btn');
  const dropdown    = document.getElementById('account-dropdown');
  const signOutBtn  = document.getElementById('signout-btn');

  if (initialsEl) initialsEl.textContent = session.initials;
  if (nameEl)     nameEl.textContent     = session.name;
  if (emailEl)    emailEl.textContent    = session.email;
  if (providerEl) providerEl.textContent = session.provider === 'google' ? 'G' : '@';

  if (avatarBtn && dropdown) {
    avatarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('open');
    });

    document.addEventListener('click', () => {
      dropdown.classList.remove('open');
    });

    dropdown.addEventListener('click', (e) => e.stopPropagation());
  }

  if (signOutBtn) {
    signOutBtn.addEventListener('click', () => signOut());
  }
}

/**
 * Get greeting based on current hour.
 */
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
