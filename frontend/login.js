document.getElementById('loginBtn').addEventListener('click', async () => {
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value;
  const notify = document.getElementById('notify');
  notify.textContent = '';
  if (!u || !p) { notify.textContent = 'Enter username and password'; return; }
  try {
    const res = await fetch('/api/login', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      credentials: 'same-origin',
      body: JSON.stringify({username: u, password: p})
    });
    const data = await res.json();
    if (!res.ok) {
      notify.textContent = data.error || 'Login failed';
      return;
    }
  // successful login — redirect to search so user can add/search immediately
  notify.textContent = 'Logged in as ' + data.username + ' (' + data.role + ')';
  setTimeout(() => { window.location.href = '/search'; }, 600);
  } catch (err) {
    notify.textContent = 'Network error';
  }
});
