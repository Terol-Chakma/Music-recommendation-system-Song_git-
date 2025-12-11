/* ---------- Simple client-side auth (demo) ---------- */
/* Users stored in localStorage under key "songgit_users" as an object: { email: { name, mobile, email, password } } */
/* Session stored under "songgit_session": { email } */

function setMsg(elId, text, ok = true) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.style.color = ok ? '' : '#ff8a8a';
  el.textContent = text;
}

/* Toggle password visibility used on auth pages */
function togglePassword(inputId) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

/* Basic validators */
function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validMobile(mobile) {
  // simple check (10-15 digits)
  return /^\d{7,15}$/.test(mobile);
}

/* Sign Up handler for signup.html form */
function authSignUp(e) {
  e && e.preventDefault && e.preventDefault();

  const nameEl = document.getElementById('signup-name');
  const emailEl = document.getElementById('signup-email');
  const mobileEl = document.getElementById('signup-mobile'); // optional element - if page doesn't have, fallback below
  const pwdEl = document.getElementById('signup-password');
  const confirmEl = document.getElementById('signup-confirm');

  const name = nameEl ? nameEl.value.trim() : '';
  const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
  const mobile = mobileEl ? mobileEl.value.trim() : (document.getElementById('signup-mobile') ? '' : '');
  const pwd = pwdEl ? pwdEl.value : '';
  const confirm = confirmEl ? confirmEl.value : '';

  const msgId = 'signup-msg';

  if (!name || !email || !pwd || !confirm) {
    setMsg(msgId, 'Please fill required fields', false);
    return;
  }
  if (!validEmail(email)) {
    setMsg(msgId, 'Enter a valid email', false);
    return;
  }
  if (mobile && !validMobile(mobile)) {
    setMsg(msgId, 'Enter a valid mobile number (digits only)', false);
    return;
  }
  if (pwd.length < 6) {
    setMsg(msgId, 'Password must be at least 6 characters', false);
    return;
  }
  if (pwd !== confirm) {
    setMsg(msgId, 'Passwords do not match', false);
    return;
  }

  const usersJson = localStorage.getItem('songgit_users');
  const users = usersJson ? JSON.parse(usersJson) : {};

  if (users[email]) {
    setMsg(msgId, 'An account with this email already exists', false);
    return;
  }

  users[email] = { name, email, mobile, password: pwd };
  localStorage.setItem('songgit_users', JSON.stringify(users));

  // set session
  localStorage.setItem('songgit_session', JSON.stringify({ email }));

  setMsg(msgId, 'Account created. Redirecting...');
  setTimeout(() => { window.location.href = 'index.html'; }, 900);
}

/* Sign In handler for signin.html */
function authSignIn(e) {
  e && e.preventDefault && e.preventDefault();

  const emailEl = document.getElementById('signin-email');
  const pwdEl = document.getElementById('signin-password');
  const msgId = 'signin-msg';

  const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
  const pwd = pwdEl ? pwdEl.value : '';

  if (!email || !pwd) {
    setMsg(msgId, 'Please fill email and password', false);
    return;
  }
  if (!validEmail(email)) {
    setMsg(msgId, 'Enter valid email', false);
    return;
  }

  const usersJson = localStorage.getItem('songgit_users');
  const users = usersJson ? JSON.parse(usersJson) : {};
  const user = users[email];
  if (!user) {
    setMsg(msgId, 'No account found with this email', false);
    return;
  }
  if (user.password !== pwd) {
    setMsg(msgId, 'Incorrect password', false);
    return;
  }

  // set session
  localStorage.setItem('songgit_session', JSON.stringify({ email }));

  setMsg(msgId, 'Signed in. Redirecting...');
  setTimeout(() => { window.location.href = 'index.html'; }, 700);
}

/* Expose functions for inline HTML */
window.togglePassword = togglePassword;
window.authSignUp = authSignUp;
window.authSignIn = authSignIn;
